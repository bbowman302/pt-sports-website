/**
 * Cloudflare Worker with Static Assets — /api/videos
 *
 * Reads videos directly from your bound R2 bucket (golf/, baseball/, football/)
 * so newly uploaded videos appear on the site automatically.
 *
 * All other routes are served directly from Cloudflare Static Assets.
 *
 * Required R2 binding (variable name):
 *   VIDEOS_BUCKET  ->  your media.pt-sports.app R2 bucket
 *
 * Optional Environment Variable:
 *   MEDIA_BASE_URL (defaults to "https://media.pt-sports.app")
 *
 * If VIDEOS_BUCKET is not bound (or when running locally without Wrangler),
 * the frontend automatically falls back to data/videos.js.
 */

const CATEGORIES = ["golf", "baseball", "football"];
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogg"]);
const THUMB_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
const DEFAULT_MEDIA_BASE_URL = "https://media.pt-sports.app";

function getExtension(name) {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx).toLowerCase();
}

function getBaseName(name) {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? name : name.slice(0, idx);
}

function toDisplayTitle(baseName) {
  // Strip leading YYYY-MM-DD_ or YYYYMMDD- date prefix if present
  let clean = baseName.replace(/^\d{4}[-_]?\d{2}[-_]?\d{2}[-_\s]+/, "");
  clean = clean.replace(/[_\-.]+/g, " ").trim();
  if (!clean) return baseName;

  return clean
    .split(/\s+/)
    .map((word) => {
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      if (/[A-Z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function encodeKey(key) {
  return key
    .replace(/^\/+/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

async function listAllObjects(bucket, prefix) {
  const all = [];
  let cursor;
  do {
    const res = await bucket.list({ prefix, cursor, limit: 1000 });
    if (Array.isArray(res.objects)) {
      all.push(...res.objects);
    }
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  return all;
}

function jsonResponse(payload, status = 200, cacheControl = "public, max-age=60, s-maxage=60") {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function handleVideosApi(env) {
  const bucket = env && env.VIDEOS_BUCKET;

  if (!bucket || typeof bucket.list !== "function") {
    return jsonResponse(
      {
        source: "missing-binding",
        error: "VIDEOS_BUCKET R2 binding is not configured.",
        videos: []
      },
      503,
      "no-store"
    );
  }

  const mediaBaseUrl = (env.MEDIA_BASE_URL || DEFAULT_MEDIA_BASE_URL).trim().replace(/\/+$/, "");

  try {
    const videos = [];

    for (const category of CATEGORIES) {
      const objects = await listAllObjects(bucket, `${category}/`);
      const thumbMap = new Map();
      const videoObjects = [];

      for (const obj of objects) {
        const key = obj.key || "";
        const fileName = key.split("/").pop() || "";
        if (!fileName || fileName.startsWith(".")) continue;
        if (key.endsWith("/")) continue;

        const ext = getExtension(fileName);
        if (VIDEO_EXTS.has(ext)) {
          videoObjects.push({ key, fileName, uploaded: obj.uploaded });
        } else if (THUMB_EXTS.includes(ext)) {
          const base = getBaseName(fileName).toLowerCase();
          const dir = key.slice(0, key.length - fileName.length).toLowerCase();
          thumbMap.set(`${dir}${base}`, key);
          if (dir === `${category}/thumbnails/`) {
            thumbMap.set(`__thumb__:${base}`, key);
          }
        }
      }

      for (const item of videoObjects) {
        const baseName = getBaseName(item.fileName);
        const lowerBase = baseName.toLowerCase();
        const dir = item.key.slice(0, item.key.length - item.fileName.length).toLowerCase();

        const thumbKey =
          thumbMap.get(`${dir}${lowerBase}`) ||
          thumbMap.get(`__thumb__:${lowerBase}`) ||
          "";

        const uploadedDate = item.uploaded
          ? new Date(item.uploaded).toISOString().slice(0, 10)
          : "";

        videos.push({
          id: toSlug(`${category}-${baseName}`) || `${category}-video`,
          category,
          title: toDisplayTitle(baseName),
          src: `${mediaBaseUrl}/${encodeKey(item.key)}`,
          thumbnail: thumbKey ? `${mediaBaseUrl}/${encodeKey(thumbKey)}` : "",
          date: uploadedDate,
          duration: "",
          description: ""
        });
      }
    }

    videos.sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));

    return jsonResponse({
      source: "r2",
      updatedAt: new Date().toISOString(),
      mediaBaseUrl,
      videos
    });
  } catch (err) {
    console.error(JSON.stringify({ event: "r2_list_failed", message: err && err.message ? err.message : String(err) }));
    return jsonResponse(
      {
        source: "error",
        error: err && err.message ? err.message : "Failed to list R2 objects.",
        videos: []
      },
      500,
      "no-store"
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/videos" && (request.method === "GET" || request.method === "HEAD")) {
      const response = await handleVideosApi(env);
      return request.method === "HEAD"
        ? new Response(null, { status: response.status, headers: response.headers })
        : response;
    }

    if (url.pathname === "/api/videos") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD" }
      });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  }
};
