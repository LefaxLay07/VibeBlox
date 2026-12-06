// Mock-ups of the VibeBlox window, drawn with the app's own look (tabs, panels, phases, glass).
// <div data-mock="agents chef atelier library studio game" data-active="agents"></div> becomes a window
// whose section tabs switch the screens. data-mock="screen:library" draws one screen alone.
(function () {
  const av = (c, skin) => `<span class="av" style="--c:${c}"></span>`;
  const ph = s => `<span class="ph ${s}"></span>`;

  const SCREENS = {
    agents: {tab: 'Agents', html: `
      <div class="grid3">
        <div class="panel">
          <div class="panel-h">${av('#d97757')}${ph('thinking')}<b>Margaux</b><span class="role">Chef</span><span class="eng">⚙ Claude</span></div>
          <div class="chat">
            <div class="msg me">Ajoute une boutique d’œufs avec 3 raretés, et une animation d’ouverture 🥚<span class="t">21:04</span></div>
            <div class="tool">🧭 <span>Crée la fiche de l’objet</span> <span class="k">object_check</span></div>
            <div class="tool">📨 <span>Confie le script à Gabin</span></div>
            <div class="tool">📨 <span>Confie l’interface à Hugo</span></div>
            <div class="msg">J’ai découpé ta demande en 3 parties. Je te fais une synthèse quand tout le monde a fini.<span class="t">21:05</span></div>
          </div>
          <div class="compose">Écris à Margaux… <span class="send">↑</span></div>
        </div>
        <div class="panel">
          <div class="panel-h">${av('#0d69ac')}${ph('working')}<b>Gabin</b><span class="role">Gameplay</span><span class="eng">⚙ Claude</span></div>
          <div class="chat">
            <div class="msg" style="font-size:11.5px;color:var(--muted)">[Tâche confiée par Margaux] Logique serveur de la boutique d’œufs…</div>
            <div class="tool">📄 <span>Lit EggService.luau</span></div>
            <div class="tool">✏️ <span>Modifie EggService.luau</span></div>
            <div class="tool">🔎 <span>Vérifie les types Luau</span> <span class="k">0 erreur</span></div>
            <div class="tool">${ph('working')} <span>Joue un test dans Studio</span></div>
          </div>
          <div class="compose">Écris à Gabin… <span class="send">↑</span></div>
        </div>
        <div class="panel">
          <div class="panel-h">${av('#8c7ae6')}${ph('paused')}<b>Hugo</b><span class="role">Graphiste UI</span><span class="eng">⚙ Codex</span></div>
          <div class="chat">
            <div class="msg" style="font-size:11.5px;color:var(--muted)">[Tâche confiée par Margaux] Interface de la boutique, 3 cartes de rareté…</div>
            <div class="tool">🎨 <span>Génère l’image de fond</span></div>
            <div class="tool">📐 <span>Vérifie l’interface sur téléphone</span> <span class="k">0 problème</span></div>
            <div class="tool" style="color:#f0c36d">❚❚ <span>Attend son tour dans Studio (Gabin l’utilise)</span></div>
          </div>
          <div class="compose">Écris à Hugo… <span class="send">↑</span></div>
        </div>
      </div>`},

    chef: {tab: 'Conversation', html: `
      <div class="panel" style="height:100%">
        <div class="panel-h">${av('#d97757')}${ph('idle')}<b>Margaux</b><span class="role">Chef · Throw to Dig</span><span class="eng">🔢 184 k jetons</span></div>
        <div class="chat" style="gap:10px">
          <div class="msg me">Ajoute une boutique d’œufs avec 3 raretés, et une animation d’ouverture 🥚<span class="t">21:04</span></div>
          <details class="reports" open><summary>📋 <b>3 comptes rendus de l’équipe</b> <span class="muted">· Gabin, Hugo, Léa</span><span class="ok">✓ tous reçus</span></summary>
            <div style="margin-top:8px;display:grid;gap:5px;font-size:12px;color:var(--muted)">
              <div>▸ <b style="color:var(--text)">Gabin</b> · Boutique côté serveur, achats sécurisés, test Play OK</div>
              <div>▸ <b style="color:var(--text)">Hugo</b> · Interface validée sur PC et téléphone</div>
              <div>▸ <b style="color:var(--text)">Léa</b> · Œuf modélisé dans Blender, animation d’ouverture</div>
            </div>
          </details>
          <div class="summary"><h5>✓ Synthèse · ce qui a été fait</h5>
            <ul><li><b>Boutique d’œufs</b> : 3 raretés (commun 70 %, rare 25 %, légendaire 5 %), Robux vérifiés côté serveur.</li>
            <li><b>Interface</b> : cartes animées au survol, testée sur téléphone.</li>
            <li><b>Œuf 3D</b> : texturé, s’ouvre en 1,2 s. Vidéo du test dans Bibliothèque › Vidéos.</li></ul>
            <div class="shots"><i></i><i></i><i></i></div>
          </div>
        </div>
        <div class="compose">Écris à Margaux… 🎙 <span class="send">↑</span></div>
      </div>`},

    atelier: {tab: 'Atelier', html: `
      <div style="display:grid;grid-template-columns:1.1fr .9fr;gap:10px;height:100%">
        <div style="display:flex;flex-direction:column;gap:9px;min-width:0">
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <span class="chip">🖼 Image</span><span class="chip hot">🧊 Modèle 3D</span><span class="chip">🎟 Icône</span><span class="chip">📱 Interface</span><span class="chip">🎬 Animation</span><span class="chip">🔊 Son</span>
          </div>
          <div class="msg me" style="max-width:100%">Une épée de feu pour mon jeu de donjon</div>
          <div class="ask" data-ask>
            <span class="hd">Style</span>
            <div style="font-weight:600">Quel style pour l’épée ?</div>
            <div class="opt sel"><span class="r"></span><div>Cartoon, formes rondes<small>Comme le reste de ton jeu</small></div></div>
            <div class="opt"><span class="r"></span><div>Réaliste, lame gravée<small>Plus de détails, plus lourd</small></div></div>
            <div class="opt"><span class="r"></span><div>Low poly<small>Facettes visibles, très léger</small></div></div>
          </div>
          <div style="display:flex;gap:8px"><span class="btn small primary">Créer</span><span class="btn small">Créer sans répondre</span></div>
        </div>
        <div class="panel" style="align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 60%,#2d2621,#151311)">
          <div class="cube" style="width:70px;height:70px"><i style="transform:translateZ(35px)"></i><i style="transform:rotateY(90deg) translateZ(35px)"></i><i style="transform:rotateY(180deg) translateZ(35px)"></i><i style="transform:rotateY(-90deg) translateZ(35px)"></i><i style="transform:rotateX(90deg) translateZ(35px)"></i><i style="transform:rotateX(-90deg) translateZ(35px)"></i></div>
          <div style="font-size:12px;color:var(--muted);display:flex;gap:7px;align-items:center">${ph('working')} Iris · Construit le modèle dans Blender</div>
        </div>
      </div>`},

    library: {tab: 'Bibliothèque', plus: 3, html: `
      <div class="libtabs"><span>📦 Objets</span><span>🖼 Assets</span><span class="on">🧊 Modèles 3D<span class="plus">+2</span></span><span>🎬 Animations</span><span>🔊 Sons<span class="plus">+1</span></span><span>📱 Interfaces</span><span>🎥 Vidéos</span></div>
      <div class="tiles">
        ${['Œuf légendaire', 'Épée de feu', 'Coffre', 'Pelle', 'Lanterne', 'Pierre runique', 'Tonneau', 'Portail'].map((n, i) => `
        <div class="tile"><div class="pic">${i < 2 ? '<span class="new">Nouveau</span>' : ''}<div style="filter:hue-rotate(${i * 38}deg) saturate(${i % 3 ? 1.1 : 1})"><div class="cube" style="animation-delay:-${i * .9}s"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div>
        <div class="cap"><span>${n}</span><small>.blend</small></div></div>`).join('')}
      </div>`},

    studio: {tab: 'Tests Studio', html: `
      <div style="display:grid;grid-template-columns:1.2fr .8fr;gap:10px;height:100%">
        <div>
          <div class="video"><div class="sky"></div><div class="player"></div><div class="btnbuy">Acheter 🥚</div><div class="cursor"></div>
            <div class="rec"><i></i> VibeBlox · un agent teste le jeu…</div></div>
          <div class="frames"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div style="margin-top:8px;font-size:11.5px;color:var(--faint)">🎥 Tests Play de Gabin · 4 étapes · 0:51</div>
        </div>
        <div class="report">
          <div><span class="k">studio_play</span> · 4 steps</div>
          <div>1 · screen → 12 buttons</div>
          <div>2 · <span class="c">click</span> Shop.Buy</div>
          <div>&nbsp;&nbsp;→ RemoteEvent BuyEgg (server)</div>
          <div>&nbsp;&nbsp;→ text "100" → "70"</div>
          <div>3 · <span class="c">key</span> W 1.5 s · WalkAnim</div>
          <div>4 · <span class="c">walk</span> Workspace.Hatchery</div>
          <div>&nbsp;&nbsp;→ reached in 3.3 s</div>
          <div class="ok">TO FIX: 0 · to look at: 0</div>
        </div>
      </div>`},

    game: {tab: 'Mon jeu', html: `
      <div class="kpis">
        <div class="kpi"><small>Joueurs · 7 j</small><b data-count="12480">12 480</b> <span class="up">▲ 18 %</span></div>
        <div class="kpi"><small>En même temps (pic)</small><b data-count="214">214</b> <span class="up">▲ 9 %</span></div>
        <div class="kpi"><small>Retour J1</small><b>31 %</b> <span class="up">▲ 4 pts</span></div>
        <div class="kpi"><small>Robux</small><b data-count="48210">48 210</b> <span class="down">▼ 3 %</span></div>
      </div>
      <div class="chart"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)"><span>Joueurs par jour</span><span><span style="color:var(--orange)">●</span> cette semaine &nbsp;<span style="color:var(--lilac)">●</span> semaine d’avant</span></div>
        <svg viewBox="0 0 600 200" preserveAspectRatio="none"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f09b73" stop-opacity=".35"/><stop offset="1" stop-color="#f09b73" stop-opacity="0"/></linearGradient></defs>
          <path class="area" d="M0,150 C60,140 90,120 150,118 S240,90 300,80 S390,98 450,60 S540,30 600,26 L600,200 L0,200Z"/>
          <path class="line2" d="M0,165 C60,160 90,150 150,148 S240,128 300,124 S390,130 450,112 S540,96 600,92"/>
          <path class="line" d="M0,150 C60,140 90,120 150,118 S240,90 300,80 S390,98 450,60 S540,30 600,26"/>
        </svg>
        <div style="position:absolute;right:16px;top:44px;font-size:11px;padding:2px 8px;border-radius:999px;border:1px dashed var(--orange);color:var(--orange)">v14 publiée</div>
      </div>`},

    qg: {tab: 'QG', html: `
      <div class="qgmini" data-qgmini>
        <div style="position:absolute;inset:auto 0 0 0;height:55%;background:repeating-linear-gradient(90deg,#9a9a9e 0 22px,#a3a2a5 22px 44px)"></div>
      </div>`}
  };

  function windowHTML(keys, active) {
    const tabs = keys.map(k => `<span data-s="${k}" class="${k === active ? 'on' : ''}">${SCREENS[k].tab}${SCREENS[k].plus ? `<span class="plus">+${SCREENS[k].plus}</span>` : ''}</span>`).join('');
    const screens = keys.map(k => `<div class="screen ${k === active ? 'on' : ''}" data-s="${k}">${SCREENS[k].html}</div>`).join('');
    return `<div class="window">
      <div class="win-title"><img src="assets/favicon.png" alt=""> Throw to Dig · VibeBlox<span class="ctl"><i>—</i><i>▢</i><i>✕</i></span></div>
      <div class="win-bar">
        <div class="capsule">
          <span class="ptab"><span class="ic" style="background:#7a6af0">⌂</span>Accueil</span>
          <span class="ptab on"><span class="ic" style="background:linear-gradient(135deg,#c8541a,#f5cd30)">T</span>Throw to Dig<span class="cnt"><span class="ph working" style="width:7px;height:7px"></span>2/4</span><span class="x">✕</span></span>
          <span class="ptab"><span class="ic" style="background:linear-gradient(135deg,#18a9a7,#8fc6ee)">C</span>Gem Rush Tycoon<span class="cnt">0/3</span></span>
        </div>
        <div class="right"><span class="ring" style="--p:42%" title="Claude"></span><span class="ring" style="--p:18%" title="ChatGPT"></span><span class="bell">🔔<b>2</b></span></div>
      </div>
      <div class="win-sections">${tabs}</div>
      <div class="win-body">${screens}</div>
    </div>`;
  }

  function wire(root) {
    root.querySelectorAll('.win-sections [data-s]').forEach(t => t.addEventListener('click', () => show(root, t.dataset.s)));
    root.querySelectorAll('[data-ask] .opt').forEach(o => o.addEventListener('click', () => {
      o.parentElement.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o));
    }));
  }

  function show(root, key) {
    root.querySelectorAll('.win-sections [data-s]').forEach(t => t.classList.toggle('on', t.dataset.s === key));
    root.querySelectorAll('.screen').forEach(s => {
      const on = s.dataset.s === key;
      if (on && !s.classList.contains('on')) {  // replay the chart and the counters
        s.querySelectorAll('path.line,path.line2').forEach(p => { p.style.animation = 'none'; p.getBoundingClientRect(); p.style.animation = ''; });
        s.querySelectorAll('[data-count]').forEach(countUp);
      }
      s.classList.toggle('on', on);
    });
  }

  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), fmt = n => Math.round(n).toLocaleString('fr-FR');
    const step = t => { const k = Math.min(1, (t - t0) / 1300); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function render(el) {
    const spec = el.dataset.mock;
    if (spec.startsWith('screen:')) {
      const k = spec.slice(7);
      el.innerHTML = `<div class="window"><div class="win-body" style="height:auto"><div class="screen on" style="position:relative">${SCREENS[k].html}</div></div></div>`;
    } else {
      const keys = spec.split(/\s+/);
      el.innerHTML = windowHTML(keys, el.dataset.active || keys[0]);
    }
    wire(el);
  }

  window.VBMock = {render, show, windowHTML, SCREENS, countUp};
  document.querySelectorAll('[data-mock]').forEach(render);
})();
