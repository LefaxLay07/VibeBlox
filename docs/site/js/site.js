// Shared behaviour of every page: navigation, language menu, footer, reveals, story, modal.
(function () {
  const VB = window.VB || {version: '', installer: '#'};
  const {L, LANGS, lang, flag, pageIn, choose, saved} = window.VBL;
  const page = document.body.dataset.page || '';
  const PAGES = [
    ['index.html', {en: 'Home', fr: 'Accueil', es: 'Inicio', ru: 'Главная', zh: '首页', ja: 'ホーム'}, 'home'],
    ['features.html', {en: 'Features', fr: 'Fonctionnalités', es: 'Funciones', ru: 'Возможности', zh: '功能', ja: '機能'}, 'features'],
    ['guide.html', {en: 'Guide', fr: 'Guide', es: 'Guía', ru: 'Руководство', zh: '指南', ja: 'ガイド'}, 'guide'],
    ['pricing.html', {en: 'Pricing', fr: 'Tarifs', es: 'Precios', ru: 'Цены', zh: '价格', ja: '料金'}, 'pricing'],
    ['download.html', {en: 'Download', fr: 'Télécharger', es: 'Descargar', ru: 'Скачать', zh: '下载', ja: 'ダウンロード'}, 'download']];
  const T = {
    nav: {en: 'Main navigation', fr: 'Navigation principale', es: 'Navegación principal', ru: 'Главное меню', zh: '主导航', ja: 'メインナビゲーション'},
    cta: {en: 'Try it free', fr: 'Essayer gratuitement', es: 'Pruébalo gratis', ru: 'Попробовать бесплатно', zh: '免费试用', ja: '無料で試す'},
    skip: {en: 'Skip to content', fr: 'Aller au contenu', es: 'Ir al contenido', ru: 'Перейти к содержимому', zh: '跳到正文', ja: '本文へ移動'},
    lang: {en: 'Language', fr: 'Langue', es: 'Idioma', ru: 'Язык', zh: '语言', ja: '言語'},
    close: {en: 'Close', fr: 'Fermer', es: 'Cerrar', ru: 'Закрыть', zh: '关闭', ja: '閉じる'},
    account: {en: 'Account', fr: 'Compte', es: 'Cuenta', ru: 'Аккаунт', zh: '账户', ja: 'アカウント'}};

  // ---- Navigation ----
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', L(T.nav));
  const here = LANGS.find(l => l.code === lang);
  nav.innerHTML = `<a class="brand" href="index.html"><img src="${VBL.root}assets/icone.png" alt="">VibeBlox</a>
    <div class="links">${PAGES.map(([h, t, k]) => `<a href="${h}" class="${k === page ? 'on' : ''}">${L(t)}</a>`).join('')}</div>
    <div class="langs">
      <button class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="${L(T.lang)}: ${here.name}">${flag(here.flag)}<span>${here.code.toUpperCase()}</span><i>▾</i></button>
      <div class="lang-menu" role="menu">${LANGS.map(l => `<a role="menuitem" href="${pageIn(l.code)}" data-lang="${l.code}" lang="${l.code}" class="${l.code === lang ? 'on' : ''}">${flag(l.flag)}<span>${l.name}</span>${l.code === lang ? '<b>✓</b>' : ''}</a>`).join('')}</div>
    </div>
    <a class="acct-link${page === 'account' ? ' on' : ''}" href="account.html" title="${L(T.account)}"><span aria-hidden="true">👤</span><span>${L(T.account)}</span></a>
    <a class="btn primary cta" href="download.html">${L(T.cta)}</a>
    <button class="burger" aria-label="Menu" aria-expanded="false"><span></span></button>`;
  document.body.prepend(nav);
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

  // ---- Footer ----
  const F = {
    pitch: {en: 'The HQ of your Roblox game: a team of AI agents that codes, builds, tests and ships with you.',
      fr: 'Le QG de ton jeu Roblox : une équipe d’agents IA qui code, construit, teste et publie avec toi.',
      es: 'El cuartel general de tu juego de Roblox: un equipo de agentes de IA que programa, construye, prueba y publica contigo.',
      ru: 'Штаб твоей игры в Roblox: команда ИИ-агентов, которая пишет код, строит, тестирует и публикует вместе с тобой.',
      zh: '你的 Roblox 游戏总部：一支 AI 智能体团队，和你一起编写代码、搭建、测试和发布。',
      ja: 'あなたの Roblox ゲームの本部。AI エージェントのチームが、コード・制作・テスト・公開を一緒に進めます。'},
    version: {en: 'Version', fr: 'Version', es: 'Versión', ru: 'Версия', zh: '版本', ja: 'バージョン'},
    product: {en: 'Product', fr: 'Produit', es: 'Producto', ru: 'Продукт', zh: '产品', ja: '製品'},
    whatsnew: {en: 'What’s new', fr: 'Nouveautés', es: 'Novedades', ru: 'Что нового', zh: '更新内容', ja: '新機能'},
    learn: {en: 'Learn', fr: 'Apprendre', es: 'Aprender', ru: 'Обучение', zh: '学习', ja: '使い方'},
    fullGuide: {en: 'Full guide', fr: 'Guide complet', es: 'Guía completa', ru: 'Полное руководство', zh: '完整指南', ja: '完全ガイド'},
    setup: {en: 'Set up a project', fr: 'Mettre en place un projet', es: 'Preparar un proyecto', ru: 'Настройка проекта', zh: '设置项目', ja: 'プロジェクトの準備'},
    agents: {en: 'Working with agents', fr: 'Utiliser les agents', es: 'Trabajar con los agentes', ru: 'Работа с агентами', zh: '使用智能体', ja: 'エージェントの使い方'},
    faq: {en: 'FAQ', fr: 'Questions fréquentes', es: 'Preguntas frecuentes', ru: 'Частые вопросы', zh: '常见问题', ja: 'よくある質問'},
    discover: {en: 'Discover', fr: 'Découvrir', es: 'Descubrir', ru: 'Узнать больше', zh: '探索', ja: 'もっと見る'},
    hq: {en: 'The 3D HQ', fr: 'Le QG 3D', es: 'El cuartel 3D', ru: '3D-штаб', zh: '3D 总部', ja: '3D 本部'},
    studio: {en: 'Tests in Studio', fr: 'Tests dans Studio', es: 'Pruebas en Studio', ru: 'Тесты в Studio', zh: 'Studio 内测试', ja: 'Studio でのテスト'},
    game: {en: 'My game', fr: 'Mon jeu', es: 'Mi juego', ru: 'Моя игра', zh: '我的游戏', ja: 'マイゲーム'},
    phone: {en: 'Phone app', fr: 'Appli téléphone', es: 'App para el móvil', ru: 'Приложение для телефона', zh: '手机应用', ja: 'スマホアプリ'},
    terms: {en: 'Terms of use', fr: 'Conditions d’utilisation', es: 'Condiciones de uso', ru: 'Условия использования', zh: '使用条款', ja: '利用規約'},
    sales: {en: 'Terms of sale', fr: 'Conditions de vente', es: 'Condiciones de venta', ru: 'Условия продажи', zh: '销售条款', ja: '販売条件'},
    privacy: {en: 'Privacy', fr: 'Confidentialité', es: 'Privacidad', ru: 'Конфиденциальность', zh: '隐私', ja: 'プライバシー'},
    notice: {en: 'Legal notice', fr: 'Mentions légales', es: 'Aviso legal', ru: 'Правовая информация', zh: '法律声明', ja: '法的表示'},
    made: {en: 'Made in France, with lots of bricks.', fr: 'Fait en France, avec beaucoup de briques.', es: 'Hecho en Francia, con muchos ladrillos.',
      ru: 'Сделано во Франции из множества кирпичиков.', zh: '法国制造，用了很多积木。', ja: 'フランス製、ブロックたっぷり。'},
    legal: {en: 'VibeBlox is not affiliated with Roblox Corporation. Roblox and Roblox Studio are trademarks of Roblox Corporation. Claude is a trademark of Anthropic; Codex and ChatGPT of OpenAI.',
      fr: 'VibeBlox n’est pas affilié à Roblox Corporation. Roblox et Roblox Studio sont des marques de Roblox Corporation. Claude est une marque d’Anthropic, Codex et ChatGPT d’OpenAI.',
      es: 'VibeBlox no está afiliado a Roblox Corporation. Roblox y Roblox Studio son marcas de Roblox Corporation. Claude es una marca de Anthropic; Codex y ChatGPT, de OpenAI.',
      ru: 'VibeBlox не связан с Roblox Corporation. Roblox и Roblox Studio — товарные знаки Roblox Corporation. Claude — товарный знак Anthropic, Codex и ChatGPT — OpenAI.',
      zh: 'VibeBlox 与 Roblox Corporation 无关联。Roblox 和 Roblox Studio 是 Roblox Corporation 的商标。Claude 是 Anthropic 的商标，Codex 和 ChatGPT 是 OpenAI 的商标。',
      ja: 'VibeBlox は Roblox Corporation とは提携していません。Roblox および Roblox Studio は Roblox Corporation の商標です。Claude は Anthropic の、Codex と ChatGPT は OpenAI の商標です。'}};
  const foot = document.createElement('footer');
  foot.innerHTML = `<div class="wrap"><div class="foot">
      <div><a class="brand" href="index.html" style="margin-bottom:14px"><img src="${VBL.root}assets/icone.png" alt="">VibeBlox</a>
        <p class="muted" style="max-width:320px;font-size:15px">${L(F.pitch)}</p>
        <span class="chip"><span class="ph working"></span> ${L(F.version)} ${VB.version} · Windows</span></div>
      <div><h4>${L(F.product)}</h4><a href="features.html">${L(PAGES[1][1])}</a><a href="pricing.html">${L(PAGES[3][1])}</a><a href="download.html">${L(PAGES[4][1])}</a><a href="download.html#whatsnew">${L(F.whatsnew)}</a></div>
      <div><h4>${L(F.learn)}</h4><a href="guide.html">${L(F.fullGuide)}</a><a href="guide.html#setup">${L(F.setup)}</a><a href="guide.html#agents">${L(F.agents)}</a><a href="pricing.html#faq">${L(F.faq)}</a></div>
      <div><h4>${L(F.discover)}</h4><a href="features.html#hq">${L(F.hq)}</a><a href="features.html#studio">${L(F.studio)}</a><a href="features.html#mygame">${L(F.game)}</a><a href="features.html#phone">${L(F.phone)}</a></div>
    </div>
    <div class="legal-links"><a href="account.html">${L(T.account)}</a><a href="terms.html">${L(F.terms)}</a><a href="sales.html">${L(F.sales)}</a><a href="privacy.html">${L(F.privacy)}</a><a href="legal.html">${L(F.notice)}</a></div>
    <div class="legal"><span>© ${new Date().getFullYear()} VibeBlox. ${L(F.made)}</span>
      <span>${L(F.legal)}</span></div></div>`;
  document.body.append(foot);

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
