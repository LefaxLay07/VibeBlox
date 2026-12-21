// Shared behaviour of every page: navigation, language menu, footer, reveals, story, modal.
(function () {
  const VB = window.VB || {version: '', installer: '#'};
  const {L, LANGS, lang, flag, pageIn, choose, saved} = window.VBL;
  const page = document.body.dataset.page || '';
  const T = {
    skip: {en: 'Skip to content', fr: 'Aller au contenu', es: 'Ir al contenido', ru: 'Перейти к содержимому', zh: '跳到正文', ja: '本文へ移動'},
    lang: {en: 'Language', fr: 'Langue', es: 'Idioma', ru: 'Язык', zh: '语言', ja: '言語'},
    close: {en: 'Close', fr: 'Fermer', es: 'Cerrar', ru: 'Закрыть', zh: '关闭', ja: '閉じる'}};

  // ---- Navigation: its links are in the page (pages/_nav.html), so that search engines read them; the language menu
  // and the burger are added here ----
  const nav = document.querySelector('.nav');
  const here = LANGS.find(l => l.code === lang);
  nav.querySelectorAll('[data-k]').forEach(a => { if (a.dataset.k === page) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); } });
  if (page === 'account') nav.querySelector('.acct-link').classList.add('on');
  nav.querySelector('.links').insertAdjacentHTML('afterend', `<div class="langs">
      <button class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="${L(T.lang)}: ${here.name}">${flag(here.flag)}<span>${here.code.toUpperCase()}</span><i>▾</i></button>
      <div class="lang-menu" role="menu">${LANGS.map(l => `<a role="menuitem" href="${pageIn(l.code)}" data-lang="${l.code}" lang="${l.code}" class="${l.code === lang ? 'on' : ''}">${flag(l.flag)}<span>${l.name}</span>${l.code === lang ? '<b>✓</b>' : ''}</a>`).join('')}</div>
    </div>`);
  nav.insertAdjacentHTML('beforeend', '<button class="burger" aria-label="Menu" aria-expanded="false"><span></span></button>');
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#main'; skip.textContent = L(T.skip);
  document.body.prepend(skip);
  nav.querySelector('.burger').addEventListener('click', e => {
    const open = nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', open);
  });
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  // ---- Language menu: the same page in another language; the choice is remembered ----
  const langs = nav.querySelector('.langs'), langBtn = langs.querySelector('.lang-btn');
  const openLangs = open => { langs.classList.toggle('open', open); langBtn.setAttribute('aria-expanded', open); };
  langBtn.addEventListener('click', e => { e.stopPropagation(); openLangs(!langs.classList.contains('open')); });
  document.addEventListener('click', e => { if (!langs.contains(e.target)) openLangs(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') openLangs(false); });
  langs.querySelectorAll('[data-lang]').forEach(a => a.addEventListener('click', () => choose(a.dataset.lang)));
  addEventListener('hashchange', () => langs.querySelectorAll('[data-lang]').forEach(a => { a.href = pageIn(a.dataset.lang); }));

  // ---- On the English pages, offer the visitor's own language once ----
  const HINT = {
    fr: ['Ce site existe aussi en français.', 'Voir en français'],
    es: ['Este sitio también está en español.', 'Ver en español'],
    ru: ['Этот сайт есть и на русском.', 'Открыть на русском'],
    zh: ['本网站也有中文版。', '查看中文版'],
    ja: ['このサイトは日本語でもご覧いただけます。', '日本語で見る']};
  const wanted = (navigator.languages || [navigator.language || '']).map(x => (x || '').slice(0, 2).toLowerCase()).find(c => LANGS.some(l => l.code === c));
  let hinted = null;
  try { hinted = localStorage.getItem('vb-lang-hint'); } catch (e) { /* private mode */ }
  if (lang === 'en' && !saved() && !hinted && wanted && HINT[wanted]) {
    const l = LANGS.find(x => x.code === wanted);
    const hint = document.createElement('div');
    hint.className = 'lang-hint';
    hint.lang = wanted;
    hint.innerHTML = `${flag(l.flag)}<span>${HINT[wanted][0]}</span><a class="btn small primary" href="${pageIn(wanted)}">${HINT[wanted][1]}</a><button aria-label="Close">✕</button>`;
    hint.querySelector('a').addEventListener('click', () => choose(wanted));
    hint.querySelector('button').addEventListener('click', () => {
      try { localStorage.setItem('vb-lang-hint', 'no'); } catch (e) { /* private mode */ }
      hint.classList.remove('in'); setTimeout(() => hint.remove(), 300);
    });
    document.body.append(hint);
    setTimeout(() => hint.classList.add('in'), 900);
  }

  // ---- Links to the real installer and version ----
  document.querySelectorAll('[data-installer]').forEach(a => { a.href = VB.installer; });
  document.querySelectorAll('[data-version]').forEach(e => { e.textContent = VB.version; });

  // ---- Reveal on scroll ----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(el => window.VBMock && VBMock.countUp(el));
      if (e.target.matches('.drawable')) e.target.classList.add('drawn');
      io.unobserve(e.target);
    }
  }), {threshold: .15, rootMargin: '0px 0px -40px'});
  document.querySelectorAll('.reveal,.drawable').forEach(el => io.observe(el));

  // ---- Spotlight that follows the mouse ----
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.spot');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', (e.clientX - r.left) + 'px');
    card.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });

  // ---- Story: the sticky window follows the step being read ----
  const story = document.querySelector('[data-story]');
  if (story && window.VBMock) {
    const win = story.querySelector('.sticky [data-mock]');
    const steps = [...story.querySelectorAll('.step')];
    // On a phone the window is not sticky: each step gets its own copy of its screen.
    steps.forEach(s => {
      const shot = s.querySelector('.mobile-shot');
      if (shot) { shot.dataset.mock = win.dataset.mock; shot.dataset.active = s.dataset.s; VBMock.render(shot); }
    });
    const sio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      steps.forEach(s => s.classList.toggle('on', s === e.target));
      VBMock.show(win, e.target.dataset.s);
    }), {rootMargin: '-45% 0px -45% 0px'});
    steps.forEach(s => sio.observe(s));
  }

  // ---- Modal ----
  window.vbModal = function (html) {
    let m = document.querySelector('.modal');
    if (!m) {
      m = document.createElement('div');
      m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = `<div class="card" style="position:relative"><button class="close" aria-label="${L(T.close)}">✕</button><div class="in"></div></div>`;
      document.body.append(m);
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('.close')) m.classList.remove('open'); });
      addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    }
    m.querySelector('.in').innerHTML = html;
    m.querySelectorAll('[data-installer]').forEach(a => { a.href = VB.installer; });
    requestAnimationFrame(() => m.classList.add('open'));
    m.querySelector('.close').focus();
  };
})();
