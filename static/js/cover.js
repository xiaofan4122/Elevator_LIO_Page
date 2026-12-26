(() => {
  const hero = document.querySelector('.hero-section');
  const film = hero.querySelector('.cloud-film');
  const controls = hero.querySelector('.scene-controls');
  const toggle = controls.querySelector('.scene-toggle');
  const scenes = [['campus3', 'Campus 3'], ['campus1', 'Campus 1'], ['office9', 'Office 9']];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let motion = !reduced.matches;
  let visible = false;

  function sync() {
    const run = motion && visible && !document.hidden;
    if (run) {
      if (!film.hasAttribute('src')) film.src = 'static/cover/' + scenes[current][0] + '.mp4';
      film.play().catch(error => {
        if (error.name !== 'AbortError') {
          motion = false;
          sync();
        }
      });
    } else {
      film.pause();
    }
    toggle.classList.toggle('stopped', !motion);
    const zh = document.documentElement.lang.startsWith('zh');
    toggle.setAttribute('aria-label', motion ? (zh ? '暂停' : 'Pause motion') : (zh ? '播放' : 'Play motion'));
    controls.firstElementChild.setAttribute('aria-label', zh ? '上一场景' : 'Previous view');
    controls.lastElementChild.setAttribute('aria-label', zh ? '下一场景' : 'Next view');
  }
  function switchScene(delta) {
    current = (current + delta + scenes.length) % scenes.length;
    const [id, title] = scenes[current];
    film.pause();
    film.removeAttribute('src');
    film.poster = 'static/cover/' + id + '.webp';
    film.load();
    hero.querySelector('.scene-number').textContent = String(current + 1).padStart(2, '0');
    hero.querySelector('.scene-name').textContent = title;
    sync();
  }
  controls.hidden = false;
  controls.querySelector('.scene-prev').onclick = () => switchScene(-1);
  controls.querySelector('.scene-next').onclick = () => switchScene(1);
  toggle.onclick = () => { motion = !motion; sync(); };
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('elevator:langchange', sync);
  reduced.addEventListener('change', () => { motion = !reduced.matches; sync(); });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold: 0.05}).observe(hero);
})();
