// Plans and prices: the one place to change them. `once` is the permanent access, `monthly` the subscription.
// Payment is not open yet: paid buttons explain it and lead to the free trial.
(function () {
  const PLANS = [
    {id: 'essai', name: 'Essai', icon: '🧪', for: 'Pour découvrir VibeBlox sur ton propre projet.', once: 0, monthly: 0,
     note: {once: '14 jours, toutes les fonctions', monthly: '14 jours, toutes les fonctions'}, cta: 'Commencer l’essai', free: true,
     list: ['Toutes les fonctions pendant 14 jours', 'Projets et agents illimités', 'Sans carte bancaire', 'Tes réglages gardés si tu continues']},
    {id: 'createur', name: 'Créateur', icon: '🧱', for: 'Pour un développeur seul qui veut aller beaucoup plus vite.', once: 49, monthly: 9.99,
     cta: 'Choisir Créateur',
     list: ['1 PC', 'Projets et agents illimités', 'QG 3D, chef et délégation', 'Atelier et Bibliothèque complète', 'Tests Play filmés dans Studio', 'Mon jeu : statistiques de tes jeux', 'Dictée vocale et IA locale']},
    {id: 'studio', name: 'Studio', icon: '🏢', best: true, for: 'Pour une petite équipe qui publie et suit plusieurs jeux.', once: 119, monthly: 24.99,
     cta: 'Choisir Studio',
     list: ['<b>Tout Créateur, plus :</b>', '3 PC', 'Synchro d’équipe (GitHub, Team Create)', 'Tous mes jeux, objectifs et bilan de la semaine', 'Appli téléphone et notifications', 'Annonces Discord validées par l’équipe']},
    {id: 'groupe', name: 'Groupe', icon: '👑', for: 'Pour un groupe Roblox avec plusieurs jeux et une communauté.', once: 299, monthly: 54.99,
     cta: 'Choisir Groupe',
     list: ['<b>Tout Studio, plus :</b>', '10 PC', 'Plusieurs serveurs Discord', 'Facture au nom du groupe', 'Support prioritaire', 'Nouveautés en avant-première']}];

  // Comparison table: [label, essai, createur, studio, groupe]; true, false, or a short text. A string alone is a group title.
  const NO_AI = '<span class="no">Non</span>';
  const COMPARE = [
    'Intelligence artificielle',
    ['IA fournie par VibeBlox', NO_AI, NO_AI, NO_AI, NO_AI],
    ['Avec ton abonnement Claude (Claude Code)', true, true, true, true],
    ['Avec ton abonnement ChatGPT (Codex)', true, true, true, true],
    ['IA locale gratuite sur ta carte graphique', true, true, true, true],
    'Ton équipe d’agents',
    ['QG 3D, profils et avatars', true, true, true, true],
    ['Chef qui délègue, synthèse finale', true, true, true, true],
    ['Mode agent unique', true, true, true, true],
    ['Dictée vocale', true, true, true, true],
    'Créer et tester',
    ['Atelier : images, 3D, interfaces, sons', true, true, true, true],
    ['Bibliothèque et labo d’interfaces', true, true, true, true],
    ['Tests Play dans Studio, filmés', true, true, true, true],
    ['Graphify et Notes', true, true, true, true],
    'Suivre tes jeux',
    ['Mon jeu : joueurs, rétention, Robux, avis', true, true, true, true],
    ['Tous mes jeux et « Pourquoi ? » au chef', true, false, true, true],
    ['Objectifs et bilan de la semaine partagés', true, false, true, true],
    ['Statistiques sur l’appli téléphone', true, false, true, true],
    'Travailler à plusieurs',
    ['Nombre de PC', '1', '1', '3', '10'],
    ['Synchro d’équipe GitHub, Team Create', true, false, true, true],
    ['Appli téléphone : tâches et réponses', true, false, true, true],
    ['Annonces Discord validées', true, false, '1 serveur', 'Illimité'],
    'Le reste',
    ['Mises à jour en un clic', true, true, true, true],
    ['Support', 'Guide', 'E-mail', 'E-mail', 'Prioritaire']];

  let mode = 'once';
  // Plain text (table, buy window) and the big card price, whose cents are small.
  const euro = n => n.toLocaleString('fr-FR', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + ' €';
  const bigEuro = n => {
    const whole = Math.floor(n), cents = Math.round((n - whole) * 100);
    return `${whole.toLocaleString('fr-FR')}${cents ? `<small class="cents">,${String(cents).padStart(2, '0')}</small>` : ''}<small class="cur">€</small>`;
  };

  function priceHTML(p) {
    if (p.free) return `<div class="price"><b>0<small class="cur">€</small></b></div><div class="price-note">${p.note[mode]}</div>`;
    const v = mode === 'once' ? p.once : p.monthly;
    const unit = mode === 'once' ? 'une fois' : '/ mois';
    const note = mode === 'once' ? 'Accès permanent · mises à jour incluses' : `Sans engagement · ou ${euro(p.once)} une fois`;
    return `<div class="price"><b class="swap">${bigEuro(v)}</b><span>${unit}</span></div><div class="price-note">${note}</div>`;
  }

  function planHTML(p, i) {
    return `<div class="card plan spot reveal d${i} ${p.best ? 'best' : ''}">
      ${p.best ? '<span class="ribbon">Le plus choisi</span>' : ''}
      <h3><span>${p.icon}</span>${p.name}</h3>
      <div class="for">${p.for}</div>
      <div data-price="${p.id}">${priceHTML(p)}</div>
      <div class="ai">🔌 IA non incluse · tes abonnements</div>
      <ul>${p.list.map(x => `<li class="${x.startsWith('<b>') ? 'head' : ''}">${x}</li>`).join('')}</ul>
      ${p.free ? `<a class="btn ${p.best ? 'primary' : ''}" href="telecharger.html">${p.cta}</a>`
               : `<button class="btn ${p.best ? 'primary' : ''}" data-buy="${p.id}">${p.cta}</button>`}
    </div>`;
  }

  function renderPlans() {
    document.querySelectorAll('[data-plans]').forEach(box => {
      box.innerHTML = PLANS.map(planHTML).join('');
      box.querySelectorAll('.reveal').forEach(el => requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 60)));
    });
  }

  function refreshPrices() {
    for (const p of PLANS) {
      document.querySelectorAll(`[data-price="${p.id}"]`).forEach(el => { el.innerHTML = priceHTML(p); });
      document.querySelectorAll(`[data-cmp-price="${p.id}"]`).forEach(el => {
        el.textContent = p.free ? 'Gratuit' : mode === 'once' ? euro(p.once) + ' une fois' : euro(p.monthly) + ' / mois';
      });
    }
  }

  function renderCompare() {
    const box = document.querySelector('[data-compare]');
    if (!box) return;
    const cell = (v, i) => {
      const cls = `pc p${i}${PLANS[i].best ? ' hl' : ''}`;
      const html = v === true ? '<span class="y" aria-label="inclus">✓</span>' : v === false ? '<span class="n" aria-label="non inclus"></span>'
        : v.startsWith('<') ? v : `<span class="txt">${v}</span>`;
      return `<td class="${cls}">${html}</td>`;
    };
    const head = (p, i) => {
      const price = p.free ? 'Gratuit' : mode === 'once' ? euro(p.once) + ' une fois' : euro(p.monthly) + ' / mois';
      return `<th class="pc p${i}${p.best ? ' hl' : ''}" scope="col"><b>${p.name}</b><span data-cmp-price="${p.id}">${price}</span></th>`;
    };
    box.innerHTML = `<div class="cmp">
      <div class="cmp-pick" role="tablist" aria-label="Formule affichée">${PLANS.map((p, i) => `<button data-show="${i}" class="${p.best ? 'on' : ''}">${p.name}</button>`).join('')}</div>
      <div class="tablewrap card"><table class="compare" data-show="${PLANS.findIndex(p => p.best)}">
      <colgroup><col class="label">${PLANS.map((p, i) => `<col class="pc p${i}">`).join('')}</colgroup>
      <thead><tr><th scope="col">Inclus</th>${PLANS.map(head).join('')}</tr></thead>
      <tbody>${COMPARE.map(r => typeof r === 'string' ? `<tr class="group"><td colspan="${PLANS.length + 1}">${r}</td></tr>`
        : `<tr><td>${r[0]}</td>${r.slice(1).map(cell).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    box.querySelectorAll('.cmp-pick button').forEach(b => b.addEventListener('click', () => {
      box.querySelector('.compare').dataset.show = b.dataset.show;
      box.querySelectorAll('.cmp-pick button').forEach(x => x.classList.toggle('on', x === b));
    }));
  }

  function wireBilling() {
    const bar = document.querySelector('[data-billing]');
    if (!bar) return;
    const knob = bar.querySelector('.knob'), buttons = [...bar.querySelectorAll('button')];
    const place = () => {
      const on = buttons.find(b => b.dataset.mode === mode);
      knob.style.left = on.offsetLeft + 'px'; knob.style.width = on.offsetWidth + 'px';
      buttons.forEach(b => { b.classList.toggle('on', b === on); b.setAttribute('aria-pressed', b === on); });
    };
    buttons.forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; place(); refreshPrices(); }));
    place(); addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-buy]');
    if (!b || !window.vbModal) return;
    const p = PLANS.find(x => x.id === b.dataset.buy);
    const price = mode === 'once' ? `${euro(p.once)} une fois` : `${euro(p.monthly)} par mois`;
    vbModal(`<div style="font-size:40px;margin-bottom:8px">${p.icon}</div>
      <h3>${p.name} · ${price}</h3>
      <p class="muted">Le paiement ouvre très bientôt. Rappel : ce prix ne comprend aucune IA, tes agents utilisent ton propre abonnement Claude ou ChatGPT, ou l’IA locale gratuite. En attendant, VibeBlox est en <b style="color:var(--text)">accès anticipé gratuit</b> : télécharge-le, toutes les fonctions sont là.</p>
      <p class="muted" style="font-size:14px">Quand le paiement ouvrira, tu choisiras ta formule directement dans Paramètres, sans réinstaller : tes projets, tes agents et tes réglages restent.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn primary" href="telecharger.html">Télécharger gratuitement</a><a class="btn" data-installer href="#">Lien direct (3 Ko)</a></div>`);
  });

  renderPlans(); renderCompare(); wireBilling();
  window.VBPlans = {PLANS};
})();
