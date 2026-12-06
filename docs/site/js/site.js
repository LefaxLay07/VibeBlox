// Shared behaviour of every page: navigation, footer, reveals, story, pricing.
(function () {
  const VB = window.VB || {version: '', installer: '#'};
  const page = document.body.dataset.page || '';
  const PAGES = [['index.html', 'Accueil', 'home'], ['fonctionnalites.html', 'Fonctionnalités', 'features'],
                 ['guide.html', 'Guide', 'guide'], ['tarifs.html', 'Tarifs', 'pricing'], ['telecharger.html', 'Télécharger', 'download']];

  // ---- Navigation ----
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Navigation principale');
  nav.innerHTML = `<a class="brand" href="index.html"><img src="assets/icone.png" alt="">VibeBlox</a>
    <div class="links">${PAGES.map(([h, t, k]) => `<a href="${h}" class="${k === page ? 'on' : ''}">${t}</a>`).join('')}</div>
    <a class="btn primary cta" href="telecharger.html">Essayer gratuitement</a>
    <button class="burger" aria-label="Menu" aria-expanded="false"><span></span></button>`;
  document.body.prepend(nav);
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#main'; skip.textContent = 'Aller au contenu';
  document.body.prepend(skip);
  nav.querySelector('.burger').addEventListener('click', e => {
    const open = nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', open);
  });
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  // ---- Footer ----
  const foot = document.createElement('footer');
  foot.innerHTML = `<div class="wrap"><div class="foot">
      <div><a class="brand" href="index.html" style="margin-bottom:14px"><img src="assets/icone.png" alt="">VibeBlox</a>
        <p class="muted" style="max-width:320px;font-size:15px">Le QG de ton jeu Roblox : une équipe d’agents IA qui code, construit, teste et publie avec toi.</p>
        <span class="chip"><span class="ph working"></span> Version ${VB.version} · Windows</span></div>
      <div><h4>Produit</h4><a href="fonctionnalites.html">Fonctionnalités</a><a href="tarifs.html">Tarifs</a><a href="telecharger.html">Télécharger</a><a href="telecharger.html#nouveautes">Nouveautés</a></div>
      <div><h4>Apprendre</h4><a href="guide.html">Guide complet</a><a href="guide.html#setup">Mettre en place un projet</a><a href="guide.html#agents">Utiliser les agents</a><a href="tarifs.html#faq">Questions fréquentes</a></div>
      <div><h4>Découvrir</h4><a href="fonctionnalites.html#qg">Le QG 3D</a><a href="fonctionnalites.html#studio">Tests dans Studio</a><a href="fonctionnalites.html#monjeu">Mon jeu</a><a href="fonctionnalites.html#telephone">Appli téléphone</a></div>
    </div>
    <div class="legal"><span>© ${new Date().getFullYear()} VibeBlox. Fait en France, avec beaucoup de briques.</span>
      <span>VibeBlox n’est pas affilié à Roblox Corporation. Roblox et Roblox Studio sont des marques de Roblox Corporation. Claude est une marque d’Anthropic, Codex et ChatGPT d’OpenAI.</span></div></div>`;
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
      m.innerHTML = '<div class="card" style="position:relative"><button class="close" aria-label="Fermer">✕</button><div class="in"></div></div>';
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
