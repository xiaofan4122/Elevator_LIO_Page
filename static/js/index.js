// In the review site's sandbox, native MP4 URLs play but don't support
// byte ranges. Load only the selected clip as a bundled, seekable asset.
const prepareClip = (() => {
  const split = new Set(["cross_validation", "m3dgr-elevator01-v7", "mall2-height", "campus1", "campus2", "community-2", "community-3", "hilti-exp01", "hilti-exp04", "hilti-exp05", "hilti-exp06", "hilti-exp11", "hilti-exp21", "hilti-site1-1", "hilti-site1-5", "m2dgr-lift-01", "m2dgr-lift-02", "m2dgr-lift-03", "m2dgr-lift-04", "mall1", "nufr-snell-3-to-2", "office1", "office2", "office3", "office4", "office5", "office6", "office7"]);
  const pending = new WeakMap();
  function loadPart(name, number, signal) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      function cleanup() {
        script.remove();
        signal.removeEventListener('abort', fail);
        clearTimeout(timer);
        delete script.mediaBytes;
      }
      function fail() {
        cleanup();
        reject(new Error('Using direct playback'));
      }
      const timer = setTimeout(fail, 24000);
      script.onerror = fail;
      script.onload = () => {
        try {
          if (!script.mediaBytes) throw new Error('Missing media');
          const raw = atob(script.mediaBytes);
          const bytes = new Uint8Array(raw.length);
          for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
          resolve(bytes);
        } catch (error) {
          reject(error);
        } finally {
          cleanup();
        }
      };
      signal.addEventListener('abort', fail, {once: true});
      script.src = 'static/media/' + name + '-' + number + '.js';
      document.head.append(script);
    });
  }
  async function load(video, signal) {
    const src = video.src || video.querySelector('source')?.src;
    if (!src || src.startsWith('blob:')) return;
    const name = src.split('/').pop().replace(/\.mp4$/, '');
    const jobs = [loadPart(name, 0, signal)];
    if (split.has(name)) jobs.push(loadPart(name, 1, signal));
    const parts = await Promise.all(jobs);
    if (!video.isConnected || signal.aborted) return;
    video.defaultPlaybackRate = video.playbackRate;
    video.src = URL.createObjectURL(new Blob(parts, {type: 'video/mp4'}));
  }
  return function prepare(video, signal = new AbortController().signal) {
    if (!pending.has(video)) {
      const ready = load(video, signal).catch(() => pending.delete(video));
      pending.set(video, ready);
    }
    return pending.get(video);
  };
})();

async function playVideoAt(video, seconds) {
  await prepareClip(video);
  if (!video.isConnected || video.closest('[hidden]')) return false;
  if (Number.isFinite(seconds)) video.currentTime = seconds;
  try {
    await video.play();
    return true;
  } catch {
    return false;
  }
}

(() => {
  'use strict';

  document.documentElement.classList.add('js-enabled');
  const progressBar = document.getElementById('reading-progress');
  const siteNav = document.getElementById('site-nav');
  const scrollTopBtn = document.getElementById('scroll-to-top');
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));

  // 0. Bilingual (EN / 中文) switcher
  const i18n = window.ELEVATOR_I18N;
  if (i18n) {
    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        i18n.apply(btn.dataset.lang);
      });
    });
    i18n.apply(i18n.getInitialLang());
  }

  // 1. Reading progress bar, sticky nav elevation & scroll-to-top visibility
  let scrollTicking = false;
  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (siteNav) {
      siteNav.classList.toggle('is-scrolled', scrollY > 12);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', scrollY > 420);
    }

    // Active section scroll-spy
    const offset = 130;
    let activeId = '';
    for (const link of navLinks) {
      const id = link.dataset.section;
      const section = document.getElementById(id);
      if (section && section.offsetTop - offset <= scrollY) {
        activeId = id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Mobile navigation toggle
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      navToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Interactive scene/dataset table filter pills
  document.querySelectorAll('.filter-pills[data-filter-table]').forEach((group) => {
    const tableId = group.dataset.filterTable;
    const table = document.getElementById(tableId);
    if (!table) return;

    const buttons = Array.from(group.querySelectorAll('.filter-pill'));
    const bodies = Array.from(table.querySelectorAll('tbody[data-group]'));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        bodies.forEach((tbody) => {
          const match = selected === 'all' || tbody.dataset.group === selected;
          tbody.hidden = !match;
        });
      });
    });
  });

  // 4. Full-resolution figure lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocused = null;

  function openLightbox(imgEl, captionText, isDark) {
    if (!lightbox || !lightboxImg || !imgEl) return;
    lastFocused = document.activeElement;
    lightboxImg.src = imgEl.currentSrc || imgEl.src;
    lightboxImg.alt = imgEl.alt || '';
    lightboxImg.classList.toggle('is-dark-img', Boolean(isDark));
    if (lightboxCaption) {
      lightboxCaption.textContent = captionText || imgEl.alt || '';
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('.zoomable').forEach((trigger) => {
    const activate = () => {
      const img = trigger.querySelector('img');
      const isDark = trigger.classList.contains('dark-image-wrap');
      const useZh = window.ELEVATOR_I18N && window.ELEVATOR_I18N.current === 'zh';
      const cap = (useZh && trigger.dataset.captionZh) ? trigger.dataset.captionZh : trigger.dataset.caption;
      openLightbox(img, cap, isDark);
    };

    trigger.addEventListener('click', activate);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  document.querySelectorAll('[data-zoom-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const img = document.getElementById(btn.dataset.zoomTarget);
      if (!img) return;
      const parent = img.closest('.zoomable');
      const useZh = window.ELEVATOR_I18N && window.ELEVATOR_I18N.current === 'zh';
      const cap = parent ? ((useZh && parent.dataset.captionZh) ? parent.dataset.captionZh : parent.dataset.caption) : img.alt;
      openLightbox(img, cap, false);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  });

  // 5. Subtle scroll-reveal animations
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));

    // Immediately reveal target section elements on anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        const id = anchor.getAttribute('href').slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        target.querySelectorAll('.reveal').forEach((el) => {
          el.classList.add('is-visible');
          observer.unobserve(el);
        });
      });
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 6. Interactive Closed-Loop Validation Video Studio
  const valVideo = document.getElementById('val-video');
  if (valVideo) valVideo.controls = false;
  const chapterBtns = Array.from(document.querySelectorAll('#val-chapters .chapter-card'));
  const valCallout = document.getElementById('val-callout');
  const valHud = document.getElementById('val-hud');
  const valHudBadge = document.getElementById('val-hud-badge');
  const valHudStep = document.getElementById('val-hud-step');
  const valHudText = document.getElementById('val-hud-text');
  const valPlayBtn = document.getElementById('val-play-btn');
  const valCenterPlay = document.getElementById('val-center-play');
  const valFsBtn = document.getElementById('val-fs-btn');
  const valStudio = document.getElementById('val-studio');
  const valPlayLabel = document.getElementById('val-play-label');
  const valTimecode = document.getElementById('val-timecode');
  const valPlayhead = document.getElementById('val-playhead');
  const valTimeline = document.getElementById('val-timeline');
  const valHudToggle = document.getElementById('val-hud-toggle');
  const speedBtns = Array.from(document.querySelectorAll('.speed-btn[data-speed]'));

  if (valVideo && chapterBtns.length > 0) {
    const FALLBACK_DURATION = 129.45;

    function getActiveDict() {
      const api = window.ELEVATOR_I18N;
      if (!api) return null;
      return api.translations[api.current] || api.translations.en;
    }

    function getHudCues() {
      const dict = getActiveDict();
      return (dict && dict.hudCues) ? dict.hudCues : [];
    }

    function formatTime(sec) {
      const s = Math.max(0, Math.floor(sec || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function getDuration() {
      return Number.isFinite(valVideo.duration) && valVideo.duration > 0 ? valVideo.duration : FALLBACK_DURATION;
    }

    function syncPlayState() {
      const isPaused = valVideo.paused;
      const dict = getActiveDict();
      const playText = (dict && dict.studio_play) ? dict.studio_play : 'Play';
      const pauseText = (dict && dict.studio_pause) ? dict.studio_pause : 'Pause';
      if (valPlayBtn) {
        const playIcon = valPlayBtn.querySelector('.icon-play');
        const pauseIcon = valPlayBtn.querySelector('.icon-pause');
        if (playIcon) playIcon.toggleAttribute('hidden', !isPaused);
        if (pauseIcon) pauseIcon.toggleAttribute('hidden', isPaused);
        if (valPlayLabel) valPlayLabel.textContent = isPaused ? playText : pauseText;
      }
      if (valCenterPlay) {
        valCenterPlay.classList.toggle('is-hidden', !isPaused);
      }
    }

    function togglePlay() {
      if (valVideo.paused) {
        playVideoAt(valVideo);
      } else {
        valVideo.pause();
      }
    }

    function syncValidationUI() {
      const t = valVideo.currentTime || 0;
      const dur = getDuration();
      const pct = Math.min(100, Math.max(0, (t / dur) * 100));

      if (valTimecode) {
        valTimecode.textContent = `${formatTime(t)} / ${formatTime(dur)}`;
      }
      if (valPlayhead) {
        valPlayhead.style.left = `${pct}%`;
      }
      if (valTimeline) {
        valTimeline.setAttribute('aria-valuemax', String(Math.round(dur)));
        valTimeline.setAttribute('aria-valuenow', String(Math.round(t)));
      }

      // Highlight active chapter card & update progress fill
      chapterBtns.forEach((btn) => {
        const start = parseFloat(btn.dataset.start);
        const end = parseFloat(btn.dataset.end);
        const active = t >= start && (t < end || (end >= 130 && t >= start));
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));

        const fill = btn.querySelector('.chapter-bar-fill');
        if (fill) {
          if (t < start) {
            fill.style.width = '0%';
          } else if (t >= end) {
            fill.style.width = '100%';
          } else {
            const localPct = Math.min(100, Math.max(0, ((t - start) / Math.max(1, end - start)) * 100));
            fill.style.width = `${localPct}%`;
          }
        }
      });

      // Sync live HUD annotation callout
      const cues = getHudCues();
      const cue = cues.find((c) => t >= c.start && t < c.end) || cues[0];
      if (cue && valCallout) {
        valCallout.dataset.tone = cue.tone;
        if (valHudBadge) valHudBadge.textContent = cue.badge;
        if (valHudStep) valHudStep.textContent = cue.stage;
        if (valHudText) valHudText.textContent = cue.text;
      }
    }

    function seekAndPlay(seconds) {
      const target = Math.min(getDuration(), Math.max(0, seconds));
      playVideoAt(valVideo, target);
    }

    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        seekAndPlay(parseFloat(btn.dataset.start) || 0);
      });
    });

    if (valPlayBtn) {
      valPlayBtn.addEventListener('click', togglePlay);
    }
    if (valCenterPlay) {
      valCenterPlay.addEventListener('click', togglePlay);
    }
    valVideo.addEventListener('click', togglePlay);

    if (valFsBtn && valStudio) {
      valFsBtn.addEventListener('click', () => {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else if (valStudio.requestFullscreen) {
          valStudio.requestFullscreen().catch(() => {});
        }
      });
    }

    speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const rate = parseFloat(btn.dataset.speed) || 1;
        valVideo.playbackRate = rate;
        speedBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    if (valHudToggle && valHud) {
      valHudToggle.addEventListener('click', () => {
        const isHidden = valHud.classList.toggle('is-hidden');
        valHudToggle.classList.toggle('is-toggled', !isHidden);
        valHudToggle.setAttribute('aria-pressed', String(!isHidden));
      });
    }

    if (valTimeline) {
      const seekFromEvent = (clientX) => {
        const track = valTimeline.querySelector('.timeline-track');
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        seekAndPlay(ratio * getDuration());
      };

      let dragging = false;
      valTimeline.addEventListener('pointerdown', (e) => {
        dragging = true;
        valTimeline.setPointerCapture(e.pointerId);
        seekFromEvent(e.clientX);
      });
      valTimeline.addEventListener('pointermove', (e) => {
        if (dragging) seekFromEvent(e.clientX);
      });
      valTimeline.addEventListener('pointerup', () => {
        dragging = false;
      });
      valTimeline.addEventListener('pointercancel', () => {
        dragging = false;
      });
      valTimeline.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          seekAndPlay((valVideo.currentTime || 0) + 5);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          seekAndPlay((valVideo.currentTime || 0) - 5);
        }
      });
    }

    valVideo.addEventListener('timeupdate', syncValidationUI);
    valVideo.addEventListener('seeked', syncValidationUI);
    valVideo.addEventListener('loadedmetadata', syncValidationUI);
    valVideo.addEventListener('play', syncPlayState);
    valVideo.addEventListener('pause', syncPlayState);
    valVideo.addEventListener('ended', syncPlayState);

    window.addEventListener('elevator:langchange', () => {
      syncPlayState();
      syncValidationUI();
    });

    syncPlayState();
    syncValidationUI();
  }
})();
