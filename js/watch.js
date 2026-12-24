/* ==========================================================================
   SIDELINE — Dedicated Video Player Page Controller
   ========================================================================== */

(function () {
  "use strict";

  const app = window.SidelineApp;
  if (!app) return;

  function resolveBackTarget(fromParam, video) {
    const allowedPages = {
      "index.html": { href: "index.html", label: "Back to Home" },
      "golf.html": { href: "golf.html", label: "Back to Golf" },
      "baseball.html": { href: "baseball.html", label: "Back to Baseball" },
      "football.html": { href: "football.html", label: "Back to Football" }
    };

    if (fromParam && allowedPages[fromParam]) {
      return allowedPages[fromParam];
    }

    // Check same-origin referrer if available
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin) {
          const refFile = refUrl.pathname.split("/").pop() || "index.html";
          if (allowedPages[refFile]) return allowedPages[refFile];
        }
      } catch (_) {}
    }

    if (video && app.SPORTS[video.category]) {
      const s = app.SPORTS[video.category];
      return { href: s.page, label: "Back to " + s.name };
    }

    return allowedPages["index.html"];
  }

  function goBack(target) {
    // Prefer real browser history when coming from inside our own site
    // so scroll position and filters are preserved seamlessly.
    let sameOriginReferrer = false;
    if (document.referrer) {
      try {
        const ref = new URL(document.referrer);
        sameOriginReferrer = ref.origin === window.location.origin && !ref.pathname.endsWith("watch.html");
      } catch (_) {
        // file:// URLs may have empty origin in some browsers; check filename
        sameOriginReferrer = !document.referrer.endsWith("watch.html");
      }
    }

    if (sameOriginReferrer && window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.href = target.href;
  }

  function initWatchPage() {
    const params = new URLSearchParams(window.location.search);
    const videoId = params.get("v") || "";
    const fromParam = params.get("from") || "";
    const directSrc = params.get("src") || "";

    const realVideos = app.getRealVideos();
    const allowSample = params.get("preview") === "1" || (realVideos.length === 0 && app.isPreviewEnabled());
    const catalog = allowSample && realVideos.length === 0 ? app.SAMPLE_VIDEOS.slice() : realVideos;

    let video = catalog.find(function (v) { return v.id === videoId; });
    if (!video && allowSample) {
      video = app.SAMPLE_VIDEOS.find(function (v) { return v.id === videoId; });
    }
    if (!video && directSrc) {
      video = {
        id: "direct",
        category: app.SPORTS[params.get("cat")] ? params.get("cat") : "golf",
        title: params.get("title") || "Now Playing",
        src: directSrc,
        thumbnail: params.get("thumb") || "",
        date: "",
        duration: "",
        description: "",
        isSample: false
      };
    }

    // If this video isn't in data/videos.js yet (e.g., newly uploaded to R2),
    // wait for the live /api/videos response before showing "Video Not Found".
    if (!video && videoId && typeof app.loadLibrary === "function" && !window.__sidelineWatchRetried) {
      window.__sidelineWatchRetried = true;
      app.loadLibrary().then(function () {
        initWatchPage();
      });
      return;
    }

    const backTarget = resolveBackTarget(fromParam, video);
    const activeSport = video && app.SPORTS[video.category] ? video.category : "home";

    // Apply sport theme accent to body
    document.body.className = "watch-page theme-" + activeSport;
    app.renderNav(activeSport);
    app.renderFooter();

    // Wire Back Arrow button
    const backBtn = document.getElementById("back-btn");
    const backLabel = document.getElementById("back-label");
    if (backLabel) backLabel.textContent = backTarget.label;
    if (backBtn) {
      backBtn.href = backTarget.href;
      backBtn.setAttribute("aria-label", backTarget.label);
      backBtn.addEventListener("click", function (e) {
        e.preventDefault();
        goBack(backTarget);
      });
    }

    const playerShell = document.getElementById("player-shell");
    const titleEl = document.getElementById("watch-title");
    const catPill = document.getElementById("watch-category-pill");
    const metaEl = document.getElementById("watch-meta");
    const descEl = document.getElementById("watch-description");
    const prevBtn = document.getElementById("prev-video-btn");
    const nextBtn = document.getElementById("next-video-btn");
    const castBtn = document.getElementById("cast-btn");
    const playerFsBtn = document.getElementById("player-fullscreen-btn");
    const upNextGrid = document.getElementById("up-next-grid");
    const upNextSubtitle = document.getElementById("up-next-subtitle");

    if (!video) {
      document.title = "Video Not Found — Sideline Sports";
      if (playerShell) {
        playerShell.innerHTML =
          '<div class="player-sample-slate" style="background-image:url(\'assets/home-banner.svg\')">' +
            '<div class="player-sample-inner">' +
              '<h2>Video Not Found</h2>' +
              '<p>This video could not be found in <code>data/videos.js</code>. Use the back arrow above to return to your library.</p>' +
            '</div>' +
          '</div>';
      }
      if (titleEl) titleEl.textContent = "Video Not Found";
      if (prevBtn) prevBtn.style.display = "none";
      if (nextBtn) nextBtn.style.display = "none";
      if (castBtn) castBtn.style.display = "none";
      if (playerFsBtn) playerFsBtn.style.display = "none";
      return;
    }

    const sport = app.SPORTS[video.category] || app.SPORTS.golf;
    document.title = video.title + " — " + sport.name + " | Sideline Sports";

    if (catPill) catPill.textContent = sport.name;
    if (titleEl) titleEl.textContent = video.title;

    const metaParts = [];
    if (video.date) metaParts.push(app.formatDate(video.date));
    if (video.duration) metaParts.push(video.duration);
    if (video.isSample) metaParts.push("Sample Preview");
    if (metaEl) {
      metaEl.innerHTML = metaParts.map(app.escapeHtml).join('<span class="video-meta-dot"></span>');
    }

    if (descEl) {
      descEl.textContent = video.description || "";
      descEl.style.display = video.description ? "block" : "none";
    }

    // Build same-category queue for Prev / Next / Up Next
    const queueSource = video.isSample
      ? app.SAMPLE_VIDEOS.filter(function (v) { return v.category === video.category; })
      : app.sortVideos(realVideos.filter(function (v) { return v.category === video.category; }), "newest");

    const currentIdx = queueSource.findIndex(function (v) { return v.id === video.id; });
    let prevVideo = currentIdx > 0 ? queueSource[currentIdx - 1] : null;
    let nextVideo = currentIdx >= 0 && currentIdx < queueSource.length - 1 ? queueSource[currentIdx + 1] : null;

    if (prevBtn) {
      if (prevVideo) {
        prevBtn.href = app.buildWatchUrl(prevVideo, fromParam || sport.page);
        prevBtn.style.display = "inline-flex";
      } else {
        prevBtn.style.display = "none";
      }
    }

    if (nextBtn) {
      if (nextVideo) {
        nextBtn.href = app.buildWatchUrl(nextVideo, fromParam || sport.page);
        nextBtn.style.display = "inline-flex";
      } else {
        nextBtn.style.display = "none";
      }
    }

    // Render Player
    let videoEl = null;
    if (video.isSample) {
      if (playerShell) {
        playerShell.innerHTML =
          '<div class="player-sample-slate" style="background-image:url(\'' + sport.banner + '\')">' +
            '<div class="player-sample-inner">' +
              '<div class="player-sample-icon">' + app.ICONS.play + '</div>' +
              '<h2>' + app.escapeHtml(video.title) + '</h2>' +
              '<p>This is a sample preview card showing the player layout and <strong>' + app.escapeHtml(backTarget.label) + '</strong> button. Drop your own video into <code>' + app.escapeHtml(sport.folder) + '/</code> and run <code>update-videos.bat</code> to stream real video here.</p>' +
            '</div>' +
          '</div>';
      }
      if (castBtn) castBtn.style.display = "none";
      if (playerFsBtn) {
        playerFsBtn.addEventListener("click", app.toggleFullscreen);
      }
    } else {
      videoEl = document.createElement("video");
      videoEl.className = "player-video";
      videoEl.id = "main-player";
      videoEl.controls = true;
      videoEl.playsInline = true;
      videoEl.autoplay = true;
      videoEl.preload = "metadata";
      videoEl.setAttribute("x-webkit-airplay", "allow");
      if (video.thumbnail) {
        videoEl.poster = app.resolveThumbUrl ? app.resolveThumbUrl(video.thumbnail) : app.safeMediaPath(video.thumbnail);
      }
      videoEl.src = app.resolveVideoUrl ? app.resolveVideoUrl(video.src) : app.safeMediaPath(video.src);

      if (playerShell) {
        playerShell.innerHTML = "";
        playerShell.appendChild(videoEl);
      }

      // Auto-fill duration in metadata line once loaded
      videoEl.addEventListener("loadedmetadata", function () {
        if (!video.duration && Number.isFinite(videoEl.duration) && metaEl) {
          const parts = [];
          if (video.date) parts.push(app.formatDate(video.date));
          parts.push(app.formatDuration(videoEl.duration));
          metaEl.innerHTML = parts.map(app.escapeHtml).join('<span class="video-meta-dot"></span>');
        }
      }, { once: true });

      // Friendly playback error fallback
      videoEl.addEventListener("error", function () {
        if (playerShell) {
          playerShell.innerHTML =
            '<div class="player-sample-slate" style="background-image:url(\'' + sport.banner + '\')">' +
              '<div class="player-sample-inner">' +
                '<h2>Unable to Play Video</h2>' +
                '<p>Could not load <code>' + app.escapeHtml(video.src) + '</code>. Make sure the file exists in that folder and uses a browser-friendly format such as <code>.mp4</code> (H.264/AAC) or <code>.webm</code>.</p>' +
              '</div>' +
            '</div>';
        }
      }, { once: true });

      // Handle autoplay block gracefully
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          // Autoplay blocked by browser policy; user can click play.
        });
      }

      // Fullscreen button targets the video shell
      if (playerFsBtn) {
        playerFsBtn.addEventListener("click", function () {
          if (!document.fullscreenElement) {
            if (playerShell && playerShell.requestFullscreen) {
              playerShell.requestFullscreen().catch(function () { app.toggleFullscreen(); });
            } else {
              app.toggleFullscreen();
            }
          } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
          }
        });
      }

      // Remote Playback / Cast button (Chromecast, AirPlay, etc.)
      if (castBtn) {
        if (videoEl.remote && typeof videoEl.remote.prompt === "function") {
          castBtn.style.display = "inline-flex";
          castBtn.addEventListener("click", function () {
            videoEl.remote.prompt().catch(function () {
              app.showToast("Use your browser's Cast or AirPlay menu to send to TV.");
            });
          });
        } else {
          castBtn.style.display = "inline-flex";
          castBtn.addEventListener("click", function () {
            app.showToast("Tip: Open your browser menu (⋮) and choose Cast, or use AirPlay on Safari.");
          });
        }
      }
    }

    // Keyboard & TV remote shortcuts
    document.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        goBack(backTarget);
        return;
      }

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        if (playerFsBtn) playerFsBtn.click();
        else app.toggleFullscreen();
        return;
      }

      if ((e.key === "n" || e.key === "N") && nextVideo) {
        e.preventDefault();
        window.location.href = app.buildWatchUrl(nextVideo, fromParam || sport.page);
        return;
      }

      if ((e.key === "p" || e.key === "P") && prevVideo) {
        e.preventDefault();
        window.location.href = app.buildWatchUrl(prevVideo, fromParam || sport.page);
        return;
      }

      if (!videoEl) return;

      if (e.key === " " || e.key === "k" || e.key === "K") {
        // Only intercept space if not focused on a button or link
        if (e.key === " " && (tag === "button" || tag === "a")) return;
        e.preventDefault();
        if (videoEl.paused) videoEl.play().catch(function () {});
        else videoEl.pause();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        videoEl.currentTime = Math.min(videoEl.duration || Infinity, videoEl.currentTime + 10);
        app.showToast("+10s");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        videoEl.currentTime = Math.max(0, videoEl.currentTime - 10);
        app.showToast("-10s");
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        videoEl.muted = !videoEl.muted;
        app.showToast(videoEl.muted ? "Muted" : "Unmuted");
      }
    });

    function renderQueue(sourceList) {
      const q = video.isSample
        ? app.SAMPLE_VIDEOS.filter(function (v) { return v.category === video.category; })
        : app.sortVideos(sourceList.filter(function (v) { return v.category === video.category; }), "newest");

      const cIdx = q.findIndex(function (v) { return v.id === video.id; });
      const prevV = cIdx > 0 ? q[cIdx - 1] : null;
      const nextV = cIdx >= 0 && cIdx < q.length - 1 ? q[cIdx + 1] : null;

      if (prevBtn) {
        if (prevV) {
          prevBtn.href = app.buildWatchUrl(prevV, fromParam || sport.page);
          prevBtn.style.display = "inline-flex";
        } else {
          prevBtn.style.display = "none";
        }
      }

      if (nextBtn) {
        if (nextV) {
          nextBtn.href = app.buildWatchUrl(nextV, fromParam || sport.page);
          nextBtn.style.display = "inline-flex";
        } else {
          nextBtn.style.display = "none";
        }
      }

      if (upNextGrid) {
        const others = q.filter(function (v) { return v.id !== video.id; });
        const section = document.getElementById("up-next-section");
        upNextGrid.innerHTML = "";
        if (others.length === 0) {
          if (section) section.style.display = "none";
        } else {
          if (section) section.style.display = "";
          if (upNextSubtitle) {
            upNextSubtitle.textContent = "More from " + sport.name;
          }
          others.slice(0, 8).forEach(function (v) {
            upNextGrid.appendChild(app.createVideoCard(v, {
              showSportBadge: false,
              showSportMeta: false,
              fromPage: fromParam || sport.page
            }));
          });
        }
      }
      return { prevVideo: prevV, nextVideo: nextV };
    }

    // Render "Up Next" 4-column shelf immediately, then refresh if live R2 has updates
    renderQueue(realVideos);
    if (typeof app.loadLibrary === "function") {
      app.loadLibrary().then(function (result) {
        if (result && result.changed) {
          const updatedQueue = renderQueue(app.getRealVideos());
          prevVideo = updatedQueue.prevVideo;
          nextVideo = updatedQueue.nextVideo;
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initWatchPage);
})();
