(() => {
  const section = document.getElementById('replays');
  if (!section) return;

  // Each entry is [fragment, display name, duration, optional media basename].
  const library = {
  "Our recordings": {
    "Mall": [
      [
        "mall2",
        "Mall2",
        48,
        "mall2-height"
      ],
      [
        "mall1",
        "Mall1",
        37
      ]
    ],
    "Campus": [
      [
        "campus1",
        "Campus1",
        38
      ],
      [
        "campus2",
        "Campus2",
        38
      ],
      [
        "campus3",
        "Campus3",
        37
      ],
      [
        "campus4",
        "Campus4",
        36
      ]
    ],
    "Dormitory": [
      [
        "dormitory1",
        "Dormitory1",
        36
      ],
      [
        "dormitory2",
        "Dormitory2",
        37
      ],
      [
        "dormitory3",
        "Dormitory3",
        36
      ],
      [
        "dormitory4",
        "Dormitory4",
        37
      ]
    ],
    "Office": [
      [
        "office1",
        "Office1",
        34
      ],
      [
        "office2",
        "Office2",
        30
      ],
      [
        "office3",
        "Office3",
        36
      ],
      [
        "office4",
        "Office4",
        35
      ],
      [
        "office5",
        "Office5",
        34
      ],
      [
        "office6",
        "Office6",
        37
      ],
      [
        "office7",
        "Office7",
        38
      ],
      [
        "office8",
        "Office8",
        39
      ],
      [
        "office9",
        "Office9",
        36
      ],
      [
        "office10",
        "Office10",
        33
      ]
    ]
  },
  "Public datasets": {
    "M3DGR": [
      [
        "m3dgr",
        "Elevator01",
        80,
        "m3dgr-elevator01-v7"
      ]
    ],
    "M2DGR": [
      [
        "m2dgr-lift-01",
        "Lift 01",
        22
      ],
      [
        "m2dgr-lift-02",
        "Lift 02",
        22
      ],
      [
        "m2dgr-lift-03",
        "Lift 03",
        21
      ],
      [
        "m2dgr-lift-04",
        "Lift 04",
        22
      ]
    ],
    "NUFR-M3F": [
      [
        "nufr-isec-1-to-4",
        "ISEC 1 → 4",
        22
      ],
      [
        "nufr-isec-2-to-5",
        "ISEC 2 → 5",
        19
      ],
      [
        "nufr-isec-4-to-2",
        "ISEC 4 → 2",
        19
      ],
      [
        "nufr-isec-5-to-1",
        "ISEC 5 → 1",
        21
      ],
      [
        "nufr-snell-1-to-3",
        "Snell 1 → 3",
        19
      ],
      [
        "nufr-snell-2-to-1",
        "Snell 2 → 1",
        19
      ],
      [
        "nufr-snell-3-to-2",
        "Snell 3 → 2",
        19
      ]
    ],
    "Hilti 2022": [
      [
        "hilti-exp01",
        "Exp 01",
        22
      ],
      [
        "hilti-exp02",
        "Exp 02",
        22
      ],
      [
        "hilti-exp03",
        "Exp 03",
        21
      ],
      [
        "hilti-exp04",
        "Exp 04",
        21
      ],
      [
        "hilti-exp05",
        "Exp 05",
        21
      ],
      [
        "hilti-exp06",
        "Exp 06",
        22
      ],
      [
        "hilti-exp07",
        "Exp 07",
        22
      ],
      [
        "hilti-exp09",
        "Exp 09",
        22
      ],
      [
        "hilti-exp11",
        "Exp 11",
        22
      ],
      [
        "hilti-exp14",
        "Exp 14",
        21
      ],
      [
        "hilti-exp15",
        "Exp 15",
        22
      ],
      [
        "hilti-exp21",
        "Exp 21",
        22
      ]
    ],
    "Hilti 2023": [
      [
        "hilti-site1-1",
        "Site 1 · Handheld 1",
        22
      ],
      [
        "hilti-site1-2",
        "Site 1 · Handheld 2",
        22
      ],
      [
        "hilti-site1-3",
        "Site 1 · Handheld 3",
        22
      ],
      [
        "hilti-site1-5",
        "Site 1 · Handheld 5",
        21
      ],
      [
        "hilti-site3-1",
        "Site 3 · Handheld 1",
        19
      ],
      [
        "hilti-site3-2",
        "Site 3 · Handheld 2",
        21
      ],
      [
        "hilti-site3-3",
        "Site 3 · Handheld 3",
        22
      ],
      [
        "hilti-site3-4",
        "Site 3 · Handheld 4",
        21
      ]
    ]
  },
  "Community": {
    "@编程猫小渐": [
      [
        "community-2",
        "2 floors",
        33
      ],
      [
        "community-3",
        "3 floors",
        34
      ]
    ]
  }
};
  const chapters = {
    mall2: [[4,'Boarding'], [7,'First ascent'], [25,'High point'], [41,'Exit']],
    m3dgr: [[14,'Descent'], [20,'Zero-state update'], [45,'Lap drift'], [49,'Ascent'],
            [51,'Zero-state update'], [67,'Maps'], [69,'Map zoom'], [74,'Floors and endpoint']]
  };
  const sources = section.querySelector('.replay-sources');
  const list = section.querySelector('.replay-list');
  const contact = list.querySelector('.replay-contact');
  const screen = section.querySelector('.replay-screen');
  const playButton = section.querySelector('.replay-play');
  playButton.hidden = false;
  playButton.addEventListener('click', () => playSelected());
  screen.addEventListener('play', event => {
    event.target.controls = true;
    playButton.hidden = true;
  }, true);
  const menu = section.querySelector('.replay-chapters select');
  const items = new Map();
  const last = new Map();
  let active;

  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let loading;
  let request = 0;

  // Local previews can lack byte ranges. Read the response incrementally:
  // the embedded browser can fail on a large response.blob() in one pass.
  async function loadLocal(video, signal) {
    const response = await fetch(video.src, {cache: 'no-store', signal});
    if (response.status !== 200) throw new Error('Video unavailable');
    const reader = response.body.getReader();
    const chunks = [];
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    if (signal.aborted || !video.isConnected) return;
    const data = new Blob(chunks, {type: 'video/mp4'});
    video.src = URL.createObjectURL(data);
  }

  function stopLoading() {
    loading?.controller.abort();
    loading = null;
    playButton.removeAttribute('aria-busy');
  }

  async function playSelected(seconds) {
    const video = screen.querySelector('video');
    const id = ++request;
    if (video.poster !== active.opener.href) video.poster = active.opener.href;
    try {
      if (localPreview && !video.src.startsWith('blob:')) {
        if (!loading) {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 30000);
          const ready = loadLocal(video, controller.signal).finally(() => clearTimeout(timer));
          loading = {controller, ready};
          playButton.setAttribute('aria-busy', 'true');
        }
        await loading.ready;
        if (id !== request || !video.isConnected) return;
        stopLoading();
      }
      video.controls = true;
      playButton.hidden = true;
      if (Number.isFinite(seconds)) video.currentTime = seconds;
      await video.play();
    } catch (error) {
      if (id !== request || !video.isConnected) return;
      stopLoading();
      if (error.name !== 'AbortError') console.warn('Replay could not start', error);
      // A pause or a second seek can interrupt play(). Never cover usable controls.
      if (!video.controls || video.error || error.name === 'NotAllowedError') {
        video.controls = false;
        playButton.hidden = false;
      }
    }
  }

  function timestamp(s) {
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  const zhText = {
    'Our recordings': '自采数据', 'Public datasets': '公开数据集', Community: '社区',
    'Contribute a dataset': '联系我，贡献数据集',
    Mall: '商场', Campus: '校园', Office: '办公楼', Dormitory: '宿舍', 'Additional sequences': '补充序列',
    Chapters: '章节', Boarding: '进入电梯', 'First ascent': '首次上行', 'High point': '最高点', Exit: '走出电梯',
    Descent: '下行', 'Zero-state update': '零状态更新', 'Lap drift': '绕行高度漂移',
    Ascent: '上行', Maps: '地图', 'Map zoom': '放大地图', 'Floors and endpoint': '楼层与终点'
  };
  function labelFor(text) {
    return document.documentElement.lang.startsWith('zh') && Object.hasOwn(zhText, text) ? zhText[text] : text;
  }
  function showChapters(id) {
    const cues = chapters[id] || [];
    menu.replaceChildren(new Option(labelFor('Chapters'), ''), ...cues.map(([at, label]) =>
      new Option(timestamp(at) + '   ' + labelFor(label), String(at))));
    menu.parentElement.hidden = !cues.length;
  }
  window.addEventListener('elevator:langchange', () => {
    if (contact) contact.querySelector('strong').textContent = labelFor('Contribute a dataset');
    for (const btn of sources.children) btn.firstChild.textContent = labelFor(btn.dataset.source);
    for (const heading of list.querySelectorAll('h3')) heading.textContent = labelFor(heading.dataset.group);
    showChapters(list.querySelector('[aria-current]')?.dataset.sequence);
  });
  function showSource(source) {
    const rows = [];
    for (const [group, records] of Object.entries(library[source])) {
      const heading = document.createElement('h3');
      heading.dataset.group = group;
      heading.textContent = labelFor(group);
      rows.push(heading);
      for (const [id] of records) {
        const item = items.get(id);
        const row = document.createElement('button');
        row.type = 'button';
        row.dataset.sequence = id;
        const thumb = document.createElement('img');
        thumb.src = item.thumbnail;
        thumb.alt = '';
        thumb.width = 160;
        thumb.height = 90;
        thumb.loading = 'lazy';
        const duration = document.createElement('time');
        duration.dateTime = 'PT' + item.seconds + 'S';
        duration.textContent = timestamp(item.seconds);
        row.append(thumb, item.name, duration);
        // Fetch only a small still on intent, without preloading a video per row.
        const warm = () => {
          if (!item.preview) {
            item.preview = new Image();
            item.preview.src = item.opener.href;
          }
        };
        row.addEventListener('pointerenter', warm, {once: true});
        row.addEventListener('focus', warm, {once: true});
        row.addEventListener('click', () => select(id, true, true));
        rows.push(row);
      }
    }
    if (source === 'Community' && contact) {
      contact.querySelector('strong').textContent = labelFor('Contribute a dataset');
      rows.push(contact);
    }
    list.replaceChildren(...rows);
    for (const button of sources.children) {
      button.setAttribute('aria-pressed', String(button.dataset.source === source));
    }
  }

  function select(id, updateHash = false, play = false) {
    const item = items.get(id);
    if (!item) return;
    if (active !== item) {
      ++request;
      stopLoading();
      let video = screen.querySelector('video');
      video.pause();
      if (active?.source !== item.source) showSource(item.source);
      list.querySelector('[aria-current]')?.removeAttribute('aria-current');
      const row = list.querySelector('[data-sequence="' + id + '"]');
      row.setAttribute('aria-current', 'true');
      const rowTop = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (rowTop < 32 || rowTop + row.offsetHeight > list.clientHeight) {
        list.scrollTop += rowTop - 34;
      }
      // A separate media element keeps pending chapter seeks tied to the original clip.
      if (active || id !== 'mall2') {
        const next = document.createElement('video');
        next.width = 1280;
        next.height = 720;
        next.preload = 'none';
        next.playsInline = true;
        next.defaultMuted = next.muted = true;
        // Only the two featured clips have curated covers for their idle state.
        next.poster = !play && item.cover ? item.cover : item.opener.href;
        next.src = item.video;
        video.replaceWith(next);
        if (video.src.startsWith('blob:')) URL.revokeObjectURL(video.src);
        video.removeAttribute('src');
        video.load();
        video = next;
      }
      playButton.hidden = false;
      playButton.setAttribute('aria-label', 'Play ' + item.group + ' · ' + item.name);
      video.controls = false;
      video.setAttribute('aria-label', item.group + ' · ' + item.name);
      showChapters(id);
      active = item;
      last.set(item.source, id);
    }
    if (updateHash) {
      const url = new URL(location.href);
      url.searchParams.delete('video');
      url.hash = id;
      history.replaceState(history.state, '', url);
    }
    if (play) playSelected();
  }

  for (const [source, groups] of Object.entries(library)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.source = source;
    let count = 0;
    for (const [group, records] of Object.entries(groups)) {
      for (const [id, name, seconds, base = 'replays/' + id] of records) {
        if (!count) last.set(source, id);
        count++;
        const thumbnail = 'static/images/' + base + '.jpg';
        items.set(id, {
          source, group, name, seconds, thumbnail,
          cover: id === 'mall2' || id === 'm3dgr' ? thumbnail : null,
          opener: new URL('static/images/openers/' + id + '.webp', document.baseURI),
          video: 'static/videos/' + base + '.mp4'
        });
      }
    }
    const total = document.createElement('span');
    total.textContent = count;
    button.append(labelFor(source), total);
    button.addEventListener('click', () => select(last.get(source), true));
    sources.append(button);
  }

  menu.addEventListener('change', () => {
    if (!menu.value) return;
    playSelected(Number(menu.value));
    menu.selectedIndex = 0;
  });
  // README links have a real section anchor even before scripts run.
  // Keep the existing #mall2, #m3dgr and other shared clip links working.
  function followLink(initial = false) {
    const hash = location.hash.slice(1);
    const linked = initial && (hash === 'replays' || !hash)
      ? new URLSearchParams(location.search).get('video') : null;
    const id = linked || hash;
    if (!items.has(id)) return false;
    select(id, false, Boolean(linked));
    document.querySelector('.teaser-stage video')?.pause();
    section.scrollIntoView({block:'start', behavior:'instant'});
    return true;
  }
  window.addEventListener('hashchange', () => followLink());
  // cover.js collapses the abstract above us. Wait for all deferred scripts
  // so the scroll position also works in browsers without scroll anchoring.
  document.addEventListener('DOMContentLoaded', () => {
    if (!followLink(true)) select('mall2');
  }, {once:true});
  document.addEventListener('play', event => {
    if (event.target.tagName !== 'VIDEO' || event.target.classList.contains('cloud-film')) return;
    document.querySelectorAll('video:not(.cloud-film)').forEach(video => {
      if (video !== event.target) video.pause();
    });
  }, true);
})();
