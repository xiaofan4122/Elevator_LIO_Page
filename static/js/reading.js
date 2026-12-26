// Align nearby figures in the direction of travel. Avoid snapping back to
// the current figure when the reader makes a small wheel or trackpad step.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.site-nav');
  const nested = '.replay-list,.mobile-nav,.lightbox,select,textarea,.table-scroll,[role="slider"]';
  const groups = [
    ['#abstract', 'start'],
    ['#replays > .container', 'center', '.replay-screen'],
    ['#validation > .container', 'center', '#val-studio'],
    ['#dataset .gallery-card', 'center', '#dataset-overview-img'],
    ['#mapping .dark-showcase', 'center', '.dark-figure'],
    ['#results > .container:not(:has(details[open]))', 'center'],
    ['#method .section-header', 'start'],
    ['#method details[open] .split-card-media, #modules .module-stage', 'center']
  ];
  let pinned = null, lastWheel = 0, touch = null, touching = false, settle = 0;

  function nextStop(direction, distance) {
    const top = nav.getBoundingClientRect().bottom;
    const available = innerHeight - top;
    if (available < 505 || reduce.matches || document.fullscreenElement ||
        document.body.style.overflow === 'hidden') return null;
    let nearest = null;
    function consider(el, align) {
      const r = el.getBoundingClientRect();
      if (!r.height || (align === 'center' && r.height > available)) return;
      const space = align === 'center' ? (available - r.height) / 2 :
        (el.id === 'abstract' ? 0 : 24);
      const delta = (r.top - top - space) * direction;
      if (delta > 3 && delta <= distance && (!nearest || delta < nearest.delta)) {
        nearest = {delta, y:scrollY + direction * delta};
      }
    }
    for (const [selector,align,fallback] of groups) {
      for (const el of document.querySelectorAll(selector)) {
        if (fallback && el.getBoundingClientRect().height > available) {
          for (const part of el.querySelectorAll(fallback)) consider(part,'center');
        } else consider(el,align);
      }
    }
    if (direction < 0 && scrollY > 3 && scrollY <= distance && !nearest) return 0;
    return nearest?.y ?? null;
  }

  window.addEventListener('wheel', e => {
    cancelTouch();
    if (e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey ||
        !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest(nested)) return;
    const now = performance.now(), gap = now - lastWheel;
    lastWheel = now;
    const direction = Math.sign(e.deltaY);
    // Absorb only the tail of the same gesture. A fresh step releases the stop.
    if (pinned && pinned.direction === direction && gap < 115 && now - pinned.at < 520) {
      e.preventDefault();
      return;
    }
    pinned = null;
    const travel = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    const y = nextStop(direction, travel + Math.min(115,travel*.85));
    if (y === null) return;
    e.preventDefault();
    pinned = {direction,at:now};
    window.scrollTo({top:y,behavior:'smooth'});
  }, {passive:false});

  // Let touch scrolling and momentum finish before a small forward correction.
  function cancelTouch() {
    clearTimeout(settle);
    touch = null;
    touching = false;
  }
  function settleTouch() {
    if (touch === null || touching) return;
    clearTimeout(settle);
    settle = setTimeout(() => {
      const move = scrollY - touch;
      touch = null;
      if (Math.abs(move) < 15) return;
      const y = nextStop(Math.sign(move), Math.min(125,innerHeight*.16));
      if (y !== null) window.scrollTo({top:y,behavior:'smooth'});
    }, 130);
  }
  window.addEventListener('touchstart', e => {
    cancelTouch();
    if (e.touches.length !== 1 || e.target.closest(nested)) return;
    touching = true;
    touch = scrollY;
  }, {passive:true});
  window.addEventListener('touchend', () => {
    touching = false;
    settleTouch();
  }, {passive:true});
  window.addEventListener('scroll', settleTouch, {passive:true});
  for (const input of ['touchcancel','pointerdown','keydown']) {
    window.addEventListener(input, cancelTouch, {passive:true});
  }
})();
