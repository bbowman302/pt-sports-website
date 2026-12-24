/* ==========================================================================
   SIDELINE — Shared App Core (Library, Cards, Nav, TV Remote Navigation)
   ========================================================================== */

(function () {
  "use strict";

  const SPORTS = {
    golf: {
      id: "golf",
      name: "Golf",
      page: "golf.html",
      folder: "videos/golf",
      banner: "assets/golf-banner.svg",
      eyebrow: "Golf Channel",
      tagline: "Tee shots, approach play, putting greens, and full-round highlights."
    },
    baseball: {
      id: "baseball",
      name: "Baseball",
      page: "baseball.html",
      folder: "videos/baseball",
      banner: "assets/baseball-banner.svg",
      eyebrow: "Baseball Channel",
      tagline: "At-bats, bullpen sessions, defensive gems, and game-day recaps."
    },
    football: {
      id: "football",
      name: "Football",
      page: "football.html",
      folder: "videos/football",
      banner: "assets/football-banner.svg",
      eyebrow: "Football Channel",
      tagline: "Drives, red-zone plays, practice tape, and Friday night highlights."
    }
  };

  const SAMPLE_VIDEOS = [
    // Golf samples (4 columns)
    { id: "sample-golf-1", category: "golf", title: "Front Nine Opening Drive", date: "2026-12-18", duration: "04:12", description: "Sample layout card — drop your own .mp4 into videos/golf/ and run update-videos.bat.", isSample: true },
    { id: "sample-golf-2", category: "golf", title: "Par 3 Iron Shot Replay", date: "2026-12-14", duration: "01:48", description: "Sample layout card — drop your own .mp4 into videos/golf/ and run update-videos.bat.", isSample: true },
    { id: "sample-golf-3", category: "golf", title: "Putting Green Drill Session", date: "2026-12-10", duration: "08:25", description: "Sample layout card — drop your own .mp4 into videos/golf/ and run update-videos.bat.", isSample: true },
    { id: "sample-golf-4", category: "golf", title: "Twilight Back Nine Recap", date: "2026-12-06", duration: "12:04", description: "Sample layout card — drop your own .mp4 into videos/golf/ and run update-videos.bat.", isSample: true },

    // Baseball samples (4 columns)
    { id: "sample-baseball-1", category: "baseball", title: "Batting Practice Slow-Mo", date: "2026-12-17", duration: "03:36", description: "Sample layout card — drop your own .mp4 into videos/baseball/ and run update-videos.bat.", isSample: true },
    { id: "sample-baseball-2", category: "baseball", title: "Bottom of the 7th Rally", date: "2026-12-13", duration: "06:51", description: "Sample layout card — drop your own .mp4 into videos/baseball/ and run update-videos.bat.", isSample: true },
    { id: "sample-baseball-3", category: "baseball", title: "Bullpen Fastball Mechanics", date: "2026-12-09", duration: "05:18", description: "Sample layout card — drop your own .mp4 into videos/baseball/ and run update-videos.bat.", isSample: true },
    { id: "sample-baseball-4", category: "baseball", title: "Infield Double Play Cut", date: "2026-12-05", duration: "02:14", description: "Sample layout card — drop your own .mp4 into videos/baseball/ and run update-videos.bat.", isSample: true },

    // Football samples (4 columns)
    { id: "sample-football-1", category: "football", title: "4th Quarter Game-Winning Drive", date: "2026-12-16", duration: "07:42", description: "Sample layout card — drop your own .mp4 into videos/football/ and run update-videos.bat.", isSample: true },
    { id: "sample-football-2", category: "football", title: "Red Zone Passing Tape", date: "2026-12-12", duration: "04:55", description: "Sample layout card — drop your own .mp4 into videos/football/ and run update-videos.bat.", isSample: true },
    { id: "sample-football-3", category: "football", title: "Goal Line Defensive Stand", date: "2026-12-08", duration: "03:27", description: "Sample layout card — drop your own .mp4 into videos/football/ and run update-videos.bat.", isSample: true },
    { id: "sample-football-4", category: "football", title: "Full Game Highlights", date: "2026-12-04", duration: "15:10", description: "Sample layout card — drop your own .mp4 into videos/football/ and run update-videos.bat.", isSample: true }
  ];

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72c0 .84.91 1.36 1.63.93l11.02-6.86a1.08 1.08 0 0 0 0-1.86L9.63 4.21A1.09 1.09 0 0 0 8 5.14z"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    fullscreen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
    exitFullscreen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>',
    folderVideo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><polygon points="10 11 15 14 10 17 10 11" fill="currentColor" stroke="none"/></svg>',
    brand: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8V4z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  /* -------------------- Helpers -------------------- */

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function encodeRelativePath(path) {
    return path
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .split("/")
      .map(function (segment) { return encodeURIComponent(segment); })
      .join("/");
  }

  function safeMediaPath(path, baseUrl, stripPrefix) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    let normalized = path.replace(/\\/g, "/").replace(/^\/+/, "");
    const base = (baseUrl || "").trim().replace(/\/+$/, "");
    if (base && stripPrefix) {
      const prefix = String(stripPrefix).replace(/\\/g, "/").replace(/^\/+/, "");
      if (prefix && normalized.toLowerCase().startsWith(prefix.toLowerCase())) {
        normalized = normalized.slice(prefix.length);
      }
    }
    const encoded = encodeRelativePath(normalized);
    return base ? base + "/" + encoded : encoded;
  }

  function resolveVideoUrl(path) {
    const lib = window.SPORTS_LIBRARY;
    const base = lib && typeof lib.mediaBaseUrl === "string" ? lib.mediaBaseUrl : "";
    const stripPrefix = lib && typeof lib.mediaStripPrefix === "string" ? lib.mediaStripPrefix : "";
    return safeMediaPath(path, base, stripPrefix);
  }

  function resolveThumbUrl(path) {
    const lib = window.SPORTS_LIBRARY;
    const base = lib && typeof lib.thumbBaseUrl === "string" ? lib.thumbBaseUrl : "";
    const stripPrefix = lib && typeof lib.mediaStripPrefix === "string" ? lib.mediaStripPrefix : "";
    return safeMediaPath(path, base, stripPrefix);
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "";
    const total = Math.floor(seconds);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = function (n) { return String(n).padStart(2, "0"); };
    return hrs > 0 ? hrs + ":" + pad(mins) + ":" + pad(secs) : mins + ":" + pad(secs);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const parsed = new Date(dateStr.length === 10 ? dateStr + "T12:00:00" : dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function formatVideoCount(count) {
    return count === 1 ? "1 Video" : count + " Videos";
  }

  function isPreviewEnabled() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "1") {
      try { sessionStorage.setItem("sideline_preview", "1"); } catch (_) {}
      return true;
    }
    if (params.get("preview") === "0") {
      try { sessionStorage.removeItem("sideline_preview"); } catch (_) {}
      return false;
    }
    try { return sessionStorage.getItem("sideline_preview") === "1"; } catch (_) { return false; }
  }

  function setPreviewEnabled(enabled) {
    try {
      if (enabled) sessionStorage.setItem("sideline_preview", "1");
      else sessionStorage.removeItem("sideline_preview");
    } catch (_) {}
  }

  const LIVE_CACHE_KEY = "sideline_r2_videos_v1";
  const LIVE_CACHE_TTL_MS = 60 * 1000;
  let activeVideosOverride = null;
  let librarySource = "manifest";
  let libraryPromise = null;

  function normalizeVideoList(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (v) {
      return v && v.src && v.category && SPORTS[String(v.category).toLowerCase()];
    }).map(function (v, idx) {
      const cat = String(v.category).toLowerCase();
      return {
        id: v.id || (cat + "-" + idx + "-" + String(v.title || v.src).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")),
        category: cat,
        title: v.title || "Untitled Video",
        src: v.src,
        thumbnail: v.thumbnail || "",
        date: v.date || "",
        duration: v.duration || "",
        description: v.description || "",
        isSample: false
      };
    });
  }

  function getManifestVideos() {
    const lib = window.SPORTS_LIBRARY;
    if (!lib || !Array.isArray(lib.videos)) return [];
    return normalizeVideoList(lib.videos);
  }

  function fileKeyFromSrc(src) {
    if (!src) return "";
    try {
      const clean = String(src).split("?")[0].split("#")[0];
      return decodeURIComponent(clean.split("/").pop() || "").toLowerCase();
    } catch (_) {
      return String(src).split("/").pop().toLowerCase();
    }
  }

  function mergeWithManifest(r2Videos) {
    const manifest = getManifestVideos();
    const byId = {};
    const byFile = {};
    manifest.forEach(function (v) {
      byId[v.id] = v;
      const f = fileKeyFromSrc(v.src);
      if (f) byFile[v.category + "/" + f] = v;
    });

    return r2Videos.map(function (rv) {
      const override = byId[rv.id] || byFile[rv.category + "/" + fileKeyFromSrc(rv.src)];
      if (!override) return rv;
      return {
        id: rv.id,
        category: rv.category,
        title: override.title || rv.title,
        src: rv.src,
        // Prefer local Pages thumbnail if explicitly configured in data/videos.js
        thumbnail: override.thumbnail || rv.thumbnail || "",
        date: rv.date || override.date || "",
        duration: override.duration || rv.duration || "",
        description: override.description || rv.description || "",
        isSample: false
      };
    });
  }

  function readCachedR2Videos() {
    try {
      const raw = sessionStorage.getItem(LIVE_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.videos) || !parsed.ts) return null;
      if (Date.now() - parsed.ts > LIVE_CACHE_TTL_MS) return null;
      return normalizeVideoList(parsed.videos);
    } catch (_) {
      return null;
    }
  }

  function writeCachedR2Videos(videos) {
    try {
      sessionStorage.setItem(LIVE_CACHE_KEY, JSON.stringify({ ts: Date.now(), videos: videos }));
    } catch (_) {}
  }

  function signatureOf(list) {
    return list.map(function (v) {
      return v.id + "|" + v.src + "|" + v.thumbnail + "|" + v.title;
    }).join("||");
  }

  function loadLibrary() {
    if (libraryPromise) return libraryPromise;

    // Live /api/videos endpoint only works when served over HTTP(S) (e.g. Cloudflare Pages)
    if (!/^https?:$/i.test(window.location.protocol)) {
      libraryPromise = Promise.resolve({ source: "manifest", videos: getManifestVideos(), changed: false });
      return libraryPromise;
    }

    const cached = readCachedR2Videos();
    if (cached && cached.length > 0) {
      const prevSig = signatureOf(getRealVideos());
      activeVideosOverride = mergeWithManifest(cached);
      librarySource = "r2";
      libraryPromise = Promise.resolve({
        source: "r2",
        videos: activeVideosOverride,
        changed: signatureOf(activeVideosOverride) !== prevSig
      });
      return libraryPromise;
    }

    libraryPromise = fetch("api/videos", {
      headers: { Accept: "application/json" }
    })
      .then(function (res) {
        if (!res.ok) throw new Error("API unavailable (" + res.status + ")");
        return res.json();
      })
      .then(function (data) {
        if (!data || data.source !== "r2" || !Array.isArray(data.videos)) {
          throw new Error("Fallback to manifest");
        }
        const normalized = normalizeVideoList(data.videos);
        if (normalized.length === 0) {
          return { source: "manifest", videos: getManifestVideos(), changed: false };
        }
        writeCachedR2Videos(normalized);
        const prevSig = signatureOf(getRealVideos());
        activeVideosOverride = mergeWithManifest(normalized);
        librarySource = "r2";
        return {
          source: "r2",
          videos: activeVideosOverride,
          changed: signatureOf(activeVideosOverride) !== prevSig
        };
      })
      .catch(function () {
        // Silent fallback to data/videos.js (e.g., local server or R2 binding not set yet)
        return { source: "manifest", videos: getManifestVideos(), changed: false };
      });

    return libraryPromise;
  }

  function getRealVideos() {
    if (activeVideosOverride && activeVideosOverride.length > 0) {
      return activeVideosOverride.slice();
    }
    return getManifestVideos();
  }

  function getLibrarySource() {
    return librarySource;
  }

  function getAllVideos(options) {
    const allowSample = options && options.allowSample;
    const real = getRealVideos();
    if (real.length > 0) return real;
    if (allowSample && isPreviewEnabled()) return SAMPLE_VIDEOS.slice();
    return [];
  }

  function getCategoryVideos(category, options) {
    return getAllVideos(options).filter(function (v) { return v.category === category; });
  }

  function sortVideos(list, mode) {
    const copy = list.slice();
    if (mode === "title") {
      copy.sort(function (a, b) { return a.title.localeCompare(b.title, undefined, { numeric: true }); });
    } else if (mode === "oldest") {
      copy.sort(function (a, b) { return (a.date || "").localeCompare(b.date || ""); });
    } else {
      // newest first
      copy.sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    }
    return copy;
  }

  function getCurrentPageName() {
    const parts = window.location.pathname.split("/");
    const last = parts[parts.length - 1];
    return last || "index.html";
  }

  function buildWatchUrl(video, fromPage) {
    const params = new URLSearchParams();
    params.set("v", video.id);
    if (video.isSample) params.set("preview", "1");
    params.set("from", fromPage || getCurrentPageName());
    return "watch.html?" + params.toString();
  }

  /* -------------------- Shared Chrome (Nav, Footer, Clock, Toast) -------------------- */

  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("app-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "app-toast";
      el.className = "app-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  }

  function renderNav(activeKey) {
    const host = document.getElementById("app-header");
    if (!host) return;

    const links = [
      { key: "home", label: "Home", href: "index.html" },
      { key: "golf", label: "Golf", href: "golf.html" },
      { key: "baseball", label: "Baseball", href: "baseball.html" },
      { key: "football", label: "Football", href: "football.html" }
    ];

    host.className = "app-nav";
    host.innerHTML =
      '<a href="index.html" class="nav-brand" aria-label="Sideline Sports Home">' +
        '<span class="brand-mark">' + ICONS.brand + '</span>' +
        '<span class="brand-text">' +
          '<span class="brand-name">Sideline</span>' +
          '<span class="brand-sub">Sports Network</span>' +
        '</span>' +
      '</a>' +
      '<nav class="nav-links" aria-label="Sports categories">' +
        links.map(function (item) {
          const isActive = item.key === activeKey;
          return '<a href="' + item.href + '" class="nav-link' + (isActive ? ' active' : '') + '" data-sport="' + item.key + '"' + (isActive ? ' aria-current="page"' : '') + '>' +
            (item.key !== "home" ? '<span class="nav-dot" aria-hidden="true"></span>' : '') +
            '<span>' + item.label + '</span>' +
          '</a>';
        }).join("") +
      '</nav>' +
      '<div class="nav-utils">' +
        '<span class="nav-clock" id="nav-clock" aria-label="Current time"></span>' +
        '<button type="button" class="icon-btn" id="fullscreen-btn" title="Toggle Fullscreen (F)" aria-label="Toggle Fullscreen">' +
          ICONS.fullscreen +
        '</button>' +
      '</div>';

    // Scroll shadow
    window.addEventListener("scroll", function () {
      host.classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });

    // Live TV clock
    const clockEl = document.getElementById("nav-clock");
    function updateClock() {
      if (!clockEl) return;
      clockEl.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }
    updateClock();
    setInterval(updateClock, 15000);

    // Fullscreen button
    const fsBtn = document.getElementById("fullscreen-btn");
    if (fsBtn) {
      fsBtn.addEventListener("click", toggleFullscreen);
      document.addEventListener("fullscreenchange", function () {
        const inFs = Boolean(document.fullscreenElement);
        fsBtn.innerHTML = inFs ? ICONS.exitFullscreen : ICONS.fullscreen;
        fsBtn.title = inFs ? "Exit Fullscreen (F)" : "Toggle Fullscreen (F)";
      });
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {
          showToast("Fullscreen is unavailable in this browser.");
        });
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function renderFooter() {
    const host = document.getElementById("app-footer");
    if (!host) return;
    host.className = "app-footer";
    host.innerHTML =
      '<span>Sideline Sports &mdash; Drop videos into <code>videos/</code> and run <code>update-videos.bat</code></span>' +
      '<div class="footer-links">' +
        '<a href="index.html">Home</a>' +
        '<a href="golf.html">Golf</a>' +
        '<a href="baseball.html">Baseball</a>' +
        '<a href="football.html">Football</a>' +
      '</div>';
  }

  /* -------------------- Video Card Renderer -------------------- */

  function createVideoCard(video, options) {
    const opts = options || {};
    const sport = SPORTS[video.category] || SPORTS.golf;
    const card = document.createElement("a");
    card.className = "video-card";
    card.href = buildWatchUrl(video, opts.fromPage);
    card.setAttribute("data-sport", video.category);
    card.setAttribute("data-nav-item", "true");
    card.setAttribute("aria-label", video.title + " — " + sport.name);

    const hasThumb = Boolean(video.thumbnail);
    const mediaHtml = hasThumb
      ? '<img class="video-thumb-img" src="' + escapeHtml(resolveThumbUrl(video.thumbnail)) + '" alt="' + escapeHtml(video.title) + '" loading="lazy" />'
      : '<img class="video-thumb-fallback" src="' + escapeHtml(sport.banner) + '" alt="" aria-hidden="true" />' +
        (video.src ? '<video class="video-thumb-preview" src="' + escapeHtml(resolveVideoUrl(video.src)) + '" preload="metadata" muted playsinline aria-hidden="true"></video>' : '');

    const metaParts = [];
    if (opts.showSportMeta) metaParts.push(sport.name);
    if (video.date) metaParts.push(formatDate(video.date));
    if (video.isSample) metaParts.push("Preview Card");

    card.innerHTML =
      '<div class="video-thumb">' +
        mediaHtml +
        '<div class="video-thumb-overlay"></div>' +
        '<div class="video-play-btn"><span class="video-play-circle">' + ICONS.play + '</span></div>' +
        (opts.showSportBadge ? '<span class="video-badge-sport">' + escapeHtml(sport.name) + '</span>' : '') +
        (video.isSample ? '<span class="video-badge-sample">Sample</span>' : '') +
        '<span class="video-duration">' + escapeHtml(video.duration || "") + '</span>' +
      '</div>' +
      '<div class="video-info">' +
        '<h3 class="video-title">' + escapeHtml(video.title) + '</h3>' +
        (metaParts.length
          ? '<div class="video-meta">' + metaParts.map(escapeHtml).join('<span class="video-meta-dot"></span>') + '</div>'
          : '') +
      '</div>';

    // If custom thumbnail fails, gracefully swap in sport artwork
    const imgEl = card.querySelector(".video-thumb-img");
    if (imgEl) {
      imgEl.addEventListener("error", function () {
        imgEl.src = sport.banner;
        imgEl.className = "video-thumb-fallback";
      }, { once: true });
    }

    // If using auto video-frame preview, jump to 25% of the video before revealing it
    const vidEl = card.querySelector(".video-thumb-preview");
    const durEl = card.querySelector(".video-duration");
    if (vidEl) {
      let didSeekToPreview = false;
      const revealFrame = function () {
        vidEl.classList.add("ready");
      };

      vidEl.addEventListener("loadedmetadata", function () {
        if (Number.isFinite(vidEl.duration) && vidEl.duration > 0) {
          if (durEl && !video.duration) {
            durEl.textContent = formatDuration(vidEl.duration);
          }
          const targetTime = vidEl.duration > 1
            ? Math.min(vidEl.duration - 0.1, Math.max(1, vidEl.duration * 0.25))
            : vidEl.duration * 0.25;
          didSeekToPreview = true;
          try {
            vidEl.addEventListener("seeked", revealFrame, { once: true });
            vidEl.currentTime = targetTime;
          } catch (_) {
            revealFrame();
          }
        }
      }, { once: true });

      vidEl.addEventListener("loadeddata", function () {
        if (!didSeekToPreview) {
          revealFrame();
        }
      }, { once: true });

      vidEl.addEventListener("error", function () {
        vidEl.remove();
      }, { once: true });
    }

    return card;
  }

  /* -------------------- Empty State Renderer -------------------- */

  function renderEmptyState(container, category, onPreviewToggle) {
    const sport = category ? SPORTS[category] : null;
    const folderPath = sport ? sport.folder + "/" : "videos/golf/, videos/baseball/, videos/football/";
    const heading = sport ? "No " + sport.name + " Videos Yet" : "Your Video Library Is Ready";
    const copy = sport
      ? "Drop your " + sport.name.toLowerCase() + " video files into the folder below and they will appear here in a crisp 4-column showcase ready for desktop or TV."
      : "Add video files into any sport folder to light up your home feed and category channels in a sleek 4-column streaming layout.";

    container.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-icon">' + ICONS.folderVideo + '</div>' +
        '<h3 class="empty-title">' + escapeHtml(heading) + '</h3>' +
        '<p class="empty-text">' + escapeHtml(copy) + '</p>' +
        '<div class="empty-steps">' +
          '<div class="empty-step">' +
            '<div class="empty-step-num">Step 1 &bull; Add Videos</div>' +
            '<p>Copy <code>.mp4</code>, <code>.webm</code>, <code>.mov</code>, or <code>.m4v</code> files into <code>' + escapeHtml(folderPath) + '</code>.</p>' +
          '</div>' +
          '<div class="empty-step">' +
            '<div class="empty-step-num">Step 2 &bull; Refresh Index</div>' +
            '<p>Double-click <code>update-videos.bat</code> to automatically rebuild <code>data/videos.js</code> with titles and thumbnails.</p>' +
          '</div>' +
          '<div class="empty-step">' +
            '<div class="empty-step-num">Step 3 &bull; Drop &amp; Play</div>' +
            '<p>Upload the whole folder to any web server (or open locally) and cast straight to your TV.</p>' +
          '</div>' +
        '</div>' +
        '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary" id="preview-layout-btn">' + ICONS.eye + '<span>Preview 4-Column Layout</span></button>' +
        '</div>' +
      '</div>';

    const btn = document.getElementById("preview-layout-btn");
    if (btn && typeof onPreviewToggle === "function") {
      btn.addEventListener("click", function () {
        setPreviewEnabled(true);
        onPreviewToggle(true);
      });
    }
  }

  function renderPreviewBanner(container, onExitPreview) {
    container.innerHTML =
      '<div class="preview-banner" role="note">' +
        '<span><strong>Sample Layout Preview:</strong> Showing placeholder cards so you can test the 4-column TV grid and player page before adding videos.</span>' +
        '<button type="button" class="btn btn-secondary" id="exit-preview-btn">Hide Samples</button>' +
      '</div>';

    const exitBtn = document.getElementById("exit-preview-btn");
    if (exitBtn && typeof onExitPreview === "function") {
      exitBtn.addEventListener("click", function () {
        setPreviewEnabled(false);
        onExitPreview(false);
      });
    }
  }

  /* -------------------- TV / Keyboard Spatial Navigation -------------------- */

  function setupKeyboardNavigation(pageType) {
    document.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (pageType === "watch") return; // watch.js handles player keys

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;

      const items = Array.prototype.slice.call(
        document.querySelectorAll('[data-nav-item="true"], .nav-link, .channel-card')
      ).filter(function (el) {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });

      if (!items.length) return;
      const active = document.activeElement;
      const currentIdx = items.indexOf(active);

      if (currentIdx === -1) {
        e.preventDefault();
        const firstCard = document.querySelector(".video-card, .channel-card") || items[0];
        firstCard.focus();
        return;
      }

      const currentRect = active.getBoundingClientRect();
      const cx = currentRect.left + currentRect.width / 2;
      const cy = currentRect.top + currentRect.height / 2;

      let best = null;
      let bestScore = Infinity;

      items.forEach(function (el) {
        if (el === active) return;
        const r = el.getBoundingClientRect();
        const ex = r.left + r.width / 2;
        const ey = r.top + r.height / 2;
        const dx = ex - cx;
        const dy = ey - cy;

        let valid = false;
        let primary = 0;
        let cross = 0;

        if (e.key === "ArrowRight" && dx > 12) { valid = true; primary = dx; cross = Math.abs(dy); }
        else if (e.key === "ArrowLeft" && dx < -12) { valid = true; primary = -dx; cross = Math.abs(dy); }
        else if (e.key === "ArrowDown" && dy > 12) { valid = true; primary = dy; cross = Math.abs(dx); }
        else if (e.key === "ArrowUp" && dy < -12) { valid = true; primary = -dy; cross = Math.abs(dx); }

        if (!valid) return;
        const score = primary + cross * 2.4;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      });

      if (best) {
        e.preventDefault();
        best.focus({ preventScroll: false });
        best.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  /* -------------------- Page Initializers -------------------- */

  function initHomePage() {
    renderNav("home");
    renderFooter();
    setupKeyboardNavigation("home");

    const countPill = document.getElementById("home-total-pill");
    const channelsHost = document.getElementById("channels-grid");
    const recentHost = document.getElementById("recent-grid");
    const previewHost = document.getElementById("preview-banner-host");
    const recentSubtitle = document.getElementById("recent-subtitle");

    function paint() {
      const realVideos = getRealVideos();
      const usingSample = realVideos.length === 0 && isPreviewEnabled();
      const videos = usingSample ? SAMPLE_VIDEOS.slice() : realVideos;

      if (countPill) {
        countPill.textContent = usingSample
          ? "Preview Mode • 12 Sample Clips"
          : formatVideoCount(realVideos.length) + " Across 3 Sports";
      }

      if (channelsHost) {
        channelsHost.innerHTML = ["golf", "baseball", "football"].map(function (key) {
          const s = SPORTS[key];
          const count = videos.filter(function (v) { return v.category === key; }).length;
          return (
            '<a href="' + s.page + '" class="channel-card" data-sport="' + key + '">' +
              '<img src="' + s.banner + '" alt="" aria-hidden="true" />' +
              '<div class="channel-card-content">' +
                '<div>' +
                  '<span class="channel-label">' + escapeHtml(s.eyebrow) + '</span>' +
                  '<h2 class="channel-title">' + escapeHtml(s.name) + '</h2>' +
                  '<div class="channel-meta">' + (usingSample ? count + " sample clips" : (count > 0 ? formatVideoCount(count) : "Ready for videos")) + '</div>' +
                '</div>' +
                '<span class="channel-arrow" aria-hidden="true">' + ICONS.arrowRight + '</span>' +
              '</div>' +
            '</a>'
          );
        }).join("");
      }

      if (previewHost) {
        if (usingSample) renderPreviewBanner(previewHost, paint);
        else previewHost.innerHTML = "";
      }

      if (recentHost) {
        recentHost.innerHTML = "";
        if (videos.length === 0) {
          if (recentSubtitle) recentSubtitle.textContent = "Drop files in videos/golf, videos/baseball, or videos/football to start streaming.";
          recentHost.classList.remove("video-grid");
          renderEmptyState(recentHost, null, paint);
        } else {
          if (recentSubtitle) recentSubtitle.textContent = usingSample ? "Sample cards previewing the 4-column TV shelf." : "Latest clips from Golf, Baseball, and Football.";
          recentHost.classList.add("video-grid");
          const latest = sortVideos(videos, "newest").slice(0, 8);
          latest.forEach(function (v) {
            recentHost.appendChild(createVideoCard(v, {
              showSportBadge: true,
              showSportMeta: true,
              fromPage: "index.html"
            }));
          });
        }
      }
    }

    paint();
    loadLibrary().then(function (result) {
      if (result && result.changed) paint();
    });
  }

  function initCategoryPage(category) {
    const sport = SPORTS[category];
    if (!sport) return;

    renderNav(category);
    renderFooter();
    setupKeyboardNavigation("category");

    const countPill = document.getElementById("category-count-pill");
    const gridHost = document.getElementById("video-grid");
    const previewHost = document.getElementById("preview-banner-host");
    const searchInput = document.getElementById("search-input");
    const sortSelect = document.getElementById("sort-select");
    const controlsWrap = document.getElementById("category-controls");
    const subtitleEl = document.getElementById("category-subtitle");

    let query = "";
    let sortMode = "newest";

    function paint() {
      const realVideos = getCategoryVideos(category, { allowSample: false });
      const usingSample = realVideos.length === 0 && isPreviewEnabled();
      const baseList = usingSample ? SAMPLE_VIDEOS.filter(function (v) { return v.category === category; }) : realVideos;

      if (countPill) {
        countPill.textContent = usingSample
          ? "Preview Mode • " + baseList.length + " Samples"
          : formatVideoCount(realVideos.length);
      }

      if (controlsWrap) {
        controlsWrap.style.display = baseList.length > 0 ? "flex" : "none";
      }

      if (previewHost) {
        if (usingSample) renderPreviewBanner(previewHost, paint);
        else previewHost.innerHTML = "";
      }

      if (!gridHost) return;
      gridHost.innerHTML = "";

      if (baseList.length === 0) {
        gridHost.classList.remove("video-grid");
        if (subtitleEl) subtitleEl.textContent = "Folder: " + sport.folder + "/";
        renderEmptyState(gridHost, category, paint);
        return;
      }

      let filtered = baseList;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        filtered = baseList.filter(function (v) {
          return v.title.toLowerCase().includes(q) || (v.description || "").toLowerCase().includes(q);
        });
      }

      const sorted = sortVideos(filtered, sortMode);

      if (subtitleEl) {
        subtitleEl.textContent = filtered.length === baseList.length
          ? "4-column grid • Select any thumbnail to watch"
          : "Showing " + filtered.length + " of " + baseList.length + " videos";
      }

      if (sorted.length === 0) {
        gridHost.classList.remove("video-grid");
        gridHost.innerHTML =
          '<div class="empty-state">' +
            '<h3 class="empty-title">No Matching Videos</h3>' +
            '<p class="empty-text">No ' + escapeHtml(sport.name.toLowerCase()) + ' videos matched &ldquo;' + escapeHtml(query) + '&rdquo;.</p>' +
            '<button type="button" class="btn btn-secondary" id="clear-search-btn">Clear Search</button>' +
          '</div>';
        const clearBtn = document.getElementById("clear-search-btn");
        if (clearBtn) {
          clearBtn.addEventListener("click", function () {
            query = "";
            if (searchInput) searchInput.value = "";
            paint();
          });
        }
        return;
      }

      gridHost.classList.add("video-grid");
      sorted.forEach(function (v) {
        gridHost.appendChild(createVideoCard(v, {
          showSportBadge: false,
          showSportMeta: false,
          fromPage: sport.page
        }));
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        query = searchInput.value;
        paint();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        sortMode = sortSelect.value;
        paint();
      });
    }

    paint();
    loadLibrary().then(function (result) {
      if (result && result.changed) paint();
    });
  }

  /* -------------------- Expose API -------------------- */

  window.SidelineApp = {
    SPORTS: SPORTS,
    SAMPLE_VIDEOS: SAMPLE_VIDEOS,
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    safeMediaPath: safeMediaPath,
    resolveVideoUrl: resolveVideoUrl,
    resolveThumbUrl: resolveThumbUrl,
    formatDuration: formatDuration,
    formatDate: formatDate,
    isPreviewEnabled: isPreviewEnabled,
    getRealVideos: getRealVideos,
    getManifestVideos: getManifestVideos,
    getLibrarySource: getLibrarySource,
    loadLibrary: loadLibrary,
    getAllVideos: getAllVideos,
    getCategoryVideos: getCategoryVideos,
    sortVideos: sortVideos,
    buildWatchUrl: buildWatchUrl,
    renderNav: renderNav,
    renderFooter: renderFooter,
    createVideoCard: createVideoCard,
    toggleFullscreen: toggleFullscreen,
    showToast: showToast,
    initHomePage: initHomePage,
    initCategoryPage: initCategoryPage
  };

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "home") initHomePage();
    else if (page === "golf" || page === "baseball" || page === "football") initCategoryPage(page);
  });
})();
