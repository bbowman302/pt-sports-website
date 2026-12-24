# Scans ../videos/ (outside the repo) — or ./videos/ if present inside — for golf, baseball, and football
# and regenerates data/videos.js. Works on Windows PowerShell 5.1+ with zero extra installs.

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$ParentVideosDir = Join-Path (Split-Path -Parent $Root) "videos"
$LocalVideosDir = Join-Path $Root "videos"

if (Test-Path $ParentVideosDir) {
    $VideosRoot = $ParentVideosDir
} else {
    $VideosRoot = $LocalVideosDir
}

$Categories = @("golf", "baseball", "football")
$VideoExts = @(".mp4", ".webm", ".mov", ".m4v", ".ogg")
$ThumbExts = @(".jpg", ".jpeg", ".png", ".webp")

function ConvertTo-DisplayTitle {
    param([string]$BaseName)

    # Strip leading YYYY-MM-DD_ or YYYYMMDD- date prefix if present
    $clean = $BaseName -replace '^\d{4}[-_]?\d{2}[-_]?\d{2}[-_\s]+', ''
    # Replace underscores, hyphens, and dots with spaces
    $clean = $clean -replace '[_\-\.]+', ' '
    $clean = $clean.Trim()
    if ([string]::IsNullOrWhiteSpace($clean)) { return $BaseName }

    # Title-case words that are all-lowercase while preserving ALL-CAPS acronyms (e.g. NFL, QB, HR)
    $words = $clean -split '\s+' | ForEach-Object {
        if ($_ -cmatch '^[A-Z0-9]{2,}$') { $_ }
        elseif ($_ -cmatch '[A-Z]') { $_ }
        else { (Get-Culture).TextInfo.ToTitleCase($_) }
    }
    return ($words -join ' ')
}

function ConvertTo-Slug {
    param([string]$Text)
    $slug = $Text.ToLowerInvariant() -replace '[^a-z0-9]+', '-'
    return $slug.Trim('-')
}

function Get-RelativeVideoPath {
    param([string]$FullPath)
    $rel = $FullPath.Substring($VideosRoot.Length).TrimStart('\', '/')
    return ("videos/" + ($rel -replace '\\', '/'))
}

function Get-RepoRelativePath {
    param([string]$FullPath)
    $rel = $FullPath.Substring($Root.Length).TrimStart('\', '/')
    return ($rel -replace '\\', '/')
}

$entries = @()

Write-Host "Scanning videos folder: $VideosRoot" -ForegroundColor Cyan

foreach ($cat in $Categories) {
    $catDir = Join-Path $VideosRoot $cat
    if (-not (Test-Path $catDir)) {
        continue
    }

    $files = Get-ChildItem -Path $catDir -File -Recurse | Where-Object {
        (-not $_.Name.StartsWith('.')) -and ($VideoExts -contains $_.Extension.ToLowerInvariant())
    } | Sort-Object -Property LastWriteTime -Descending

    foreach ($file in $files) {
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($file.Name)
        $thumbRel = ""

        # 1. Prefer thumbnails stored inside the repo (thumbnails/<sport>/<name>.jpg) for Cloudflare Pages
        $repoThumbDir = Join-Path (Join-Path $Root "thumbnails") $cat
        if (Test-Path $repoThumbDir) {
            foreach ($ext in $ThumbExts) {
                $candidate = Join-Path $repoThumbDir ($baseName + $ext)
                if (Test-Path $candidate) {
                    $thumbRel = Get-RepoRelativePath $candidate
                    break
                }
            }
        }

        # 2. Otherwise check next to the video or in its thumbnails/ subfolder
        if (-not $thumbRel) {
            $searchDirs = @($file.DirectoryName, (Join-Path $catDir "thumbnails"))
            foreach ($dir in $searchDirs) {
                if (-not (Test-Path $dir)) { continue }
                foreach ($ext in $ThumbExts) {
                    $candidate = Join-Path $dir ($baseName + $ext)
                    if (Test-Path $candidate) {
                        $thumbRel = Get-RelativeVideoPath $candidate
                        break
                    }
                }
                if ($thumbRel) { break }
            }
        }

        $relVideo = Get-RelativeVideoPath $file.FullName
        $idSlug = ConvertTo-Slug ($cat + "-" + $baseName)
        if (-not $idSlug) { $idSlug = $cat + "-video" }

        $entries += [ordered]@{
            id          = $idSlug
            category    = $cat
            title       = ConvertTo-DisplayTitle $baseName
            src         = $relVideo
            thumbnail   = $thumbRel
            date        = $file.LastWriteTime.ToString("yyyy-MM-dd")
            duration    = ""
            description = ""
        }
    }
}

$dataDir = Join-Path $Root "data"
if (-not (Test-Path $dataDir)) {
    New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
}

$outputPath = Join-Path $dataDir "videos.js"

# Preserve existing mediaBaseUrl / mediaStripPrefix / thumbBaseUrl settings when regenerating
$mediaBaseUrl = ""
$mediaStripPrefix = ""
$thumbBaseUrl = ""
if (Test-Path $outputPath) {
    $existingText = Get-Content -Path $outputPath -Raw
    if ($existingText -match '"mediaBaseUrl"\s*:\s*"([^"]*)"') {
        $mediaBaseUrl = $Matches[1]
    }
    if ($existingText -match '"mediaStripPrefix"\s*:\s*"([^"]*)"') {
        $mediaStripPrefix = $Matches[1]
    }
    if ($existingText -match '"thumbBaseUrl"\s*:\s*"([^"]*)"') {
        $thumbBaseUrl = $Matches[1]
    }
}

$updatedStamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss")
$payload = [ordered]@{
    updatedAt        = $updatedStamp
    mediaBaseUrl     = $mediaBaseUrl
    mediaStripPrefix = $mediaStripPrefix
    thumbBaseUrl     = $thumbBaseUrl
    videos           = @($entries)
}

$json = $payload | ConvertTo-Json -Depth 5
# Ensure videos is always an array even when 0 or 1 item is present
if ($entries.Count -eq 0) {
    $safeMedia = ($mediaBaseUrl | ConvertTo-Json)
    $safeStrip = ($mediaStripPrefix | ConvertTo-Json)
    $safeThumb = ($thumbBaseUrl | ConvertTo-Json)
    $json = "{`n  `"updatedAt`": `"$updatedStamp`",`n  `"mediaBaseUrl`": $safeMedia,`n  `"mediaStripPrefix`": $safeStrip,`n  `"thumbBaseUrl`": $safeThumb,`n  `"videos`": []`n}"
} elseif ($entries.Count -eq 1) {
    $safeMedia = ($mediaBaseUrl | ConvertTo-Json)
    $safeStrip = ($mediaStripPrefix | ConvertTo-Json)
    $safeThumb = ($thumbBaseUrl | ConvertTo-Json)
    $singleJson = $entries[0] | ConvertTo-Json -Depth 4
    $json = "{`n  `"updatedAt`": `"$updatedStamp`",`n  `"mediaBaseUrl`": $safeMedia,`n  `"mediaStripPrefix`": $safeStrip,`n  `"thumbBaseUrl`": $safeThumb,`n  `"videos`": [`n$singleJson`n  ]`n}"
}

$header = @"
/**
 * SIDELINE Video Library Manifest
 * Auto-generated by update-videos.bat ($((Get-Date).ToString("yyyy-MM-dd HH:mm:ss")))
 * You can also edit titles, dates, durations, or descriptions directly here.
 *
 * mediaBaseUrl     : Base URL for R2/CDN videos (e.g. "https://media.pt-sports.app").
 *                    Leave "" to play videos from your local videos/ folder.
 * mediaStripPrefix : Prefix removed when building R2 URLs (e.g. "videos/" maps
 *                    "videos/football/game.mp4" -> ".../football/game.mp4").
 * thumbBaseUrl     : Base URL for thumbnails. Leave "" to serve thumbnails from Pages.
 */

window.SPORTS_LIBRARY = 
"@

$content = $header + $json + ";`n"
[System.IO.File]::WriteAllText($outputPath, $content, (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "Updated data/videos.js successfully!" -ForegroundColor Green
Write-Host "Found $($entries.Count) video(s):" -ForegroundColor Cyan
foreach ($cat in $Categories) {
    $cnt = @($entries | Where-Object { $_.category -eq $cat }).Count
    Write-Host ("  - {0}: {1}" -f $cat.ToUpper(), $cnt)
}
if ($entries.Count -eq 0) {
    Write-Host ""
    Write-Host "Tip: Drop .mp4, .webm, .mov, or .m4v files into videos/golf, videos/baseball, or videos/football." -ForegroundColor Yellow
}
