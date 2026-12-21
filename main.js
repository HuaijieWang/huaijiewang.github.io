(() => {
  'use strict';
  const root = document.documentElement;
  const get = id => document.getElementById(id);
  const zh = () => root.lang === 'zh-CN';
  const localized = (en, cn) => zh() ? cn : en;
  const theme = get('theme');
  const language = get('language');
  const menu = get('menu');
  const navigation = get('navigation');
  const links = [...navigation.querySelectorAll('a')];
  const sections = links.map(link => get(link.hash.slice(1)));
  const media = matchMedia('(prefers-color-scheme: dark)');
  const viewer = get('viewer');
  const big = get('big');
  const imageView = viewer.querySelector('.image-view');
  const citationView = viewer.querySelector('.citation-view');
  const citation = get('citation');
  const feedback = get('feedback');
  root.classList.add('enhanced');

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
  }
  function updateLabels() {
    const dark = root.dataset.theme === 'dark';
    theme.ariaLabel = dark ? localized('Light mode', '浅色模式') : localized('Dark mode', '深色模式');
    language.ariaLabel = localized('切换至中文', 'Switch to English');
    menu.ariaLabel = localized('Navigation menu', '导航菜单');
    viewer.querySelector('.close').ariaLabel = localized('Close', '关闭');
    get('navigation').ariaLabel = localized('Main', '主导航');
    document.title = localized('Huaijie Wang (王怀杰) · Xidian University', '王怀杰 Huaijie Wang · 西安电子科技大学');
    document.querySelectorAll('[data-zoom]').forEach(a => {
      const name = a.dataset.zoom;
      a.ariaLabel = localized('Enlarge ' + name + ' figure', '放大 ' + name + ' 框架图');
    });
  }
  if (!root.dataset.theme) root.dataset.theme = media.matches ? 'dark' : 'light';
  updateLabels();
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('hw-theme', root.dataset.theme);
    updateLabels();
  };
  language.onclick = () => {
    const section = sections.findLast(s => s.getBoundingClientRect().top <= 90);
    const y = section?.getBoundingClientRect().top;
    root.lang = zh() ? 'en' : 'zh-CN';
    save('hw-lang', root.lang);
    updateLabels();
    if (section && scrollY > 20) scrollBy(0, section.getBoundingClientRect().top - y);
    highlight();
  };

  function toggleNav(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => toggleNav(!navigation.classList.contains('open'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleNav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navigation.classList.contains('open')) {
      toggleNav(false);
      menu.focus();
    }
  });
  function highlight() {
    const nearEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    let active = 0;
    sections.forEach((s,i) => {
      if (s.getBoundingClientRect().top <= 105) active = i;
    });
    if (nearEnd) {
      const dest = sections.findIndex(s => '#' + s.id === location.hash);
      active = dest > 0 && sections[dest].getBoundingClientRect().top >= 0 ? dest : sections.length - 1;
    }
    links.forEach((a,i) => {
      if (active === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', highlight, {passive:true});
  addEventListener('resize', highlight);
  addEventListener('hashchange', highlight);
  highlight();

  function show(title, zoom) {
    viewer.classList.toggle('zoomed',zoom);
    get('viewer-title').textContent = title;
    imageView.hidden = !zoom;
    citationView.hidden = zoom;
    feedback.textContent = '';
    viewer.showModal();
    imageView.scrollLeft = 0;
  }
  document.querySelectorAll('[data-zoom]').forEach(a => {
    a.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      big.src = a.querySelector('img').src;
      big.alt = a.querySelector('img').alt;
      show(a.dataset.zoom + localized(' · Method overview',' · 方法框架'),true);
    };
  });
  document.querySelectorAll('[data-cite]').forEach(button => {
    button.onclick = () => {
      citation.textContent = get(button.dataset.cite + '-bib').content.textContent;
      show(button.getAttribute('aria-label'),false);
      citation.scrollTop = 0;
    };
  });
  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.onclick = e => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  };
  get('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      feedback.textContent = localized('Copied', '已复制');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citation);
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = localized('Selected. Use your device’s Copy command.', '已选中，请使用设备的复制功能。');
    }
  };
})();
