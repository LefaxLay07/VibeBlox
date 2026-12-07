// The in-app guide (src/guide_text.py, built into js/guide/<lang>.js) as pages: chapters on the left, search, previous / next.
(function () {
  const G = window.GUIDE || [];
  const toc = document.getElementById('gtoc'), page = document.getElementById('gpage'), search = document.getElementById('gsearch');
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const T = {
    chapter: (i, n) => L({en: `Chapter ${i} of ${n}`, fr: `Chapitre ${i} sur ${n}`, es: `Capítulo ${i} de ${n}`, ru: `Глава ${i} из ${n}`, zh: `第 ${i} 章，共 ${n} 章`, ja: `第 ${i} 章 / 全 ${n} 章`}),
    search: {en: 'Search', fr: 'Recherche', es: 'Búsqueda', ru: 'Поиск', zh: '搜索', ja: '検索'},
    results: n => L({en: `${n} result${n > 1 ? 's' : ''}`, fr: `${n} résultat${n > 1 ? 's' : ''}`, es: `${n} resultado${n > 1 ? 's' : ''}`, ru: `Найдено: ${n}`, zh: `${n} 个结果`, ja: `${n} 件の結果`}),
    none: {en: 'No results', fr: 'Aucun résultat', es: 'Sin resultados', ru: 'Ничего не найдено', zh: '没有结果', ja: '結果がありません'},
    for: q => L({en: `for “${q}”`, fr: `pour « ${q} »`, es: `para «${q}»`, ru: `по запросу «${q}»`, zh: `搜索“${q}”`, ja: `「${q}」の検索結果`}),
    other: {en: 'Try another word: “Studio”, “agent”, “phone”, “sync”…', fr: 'Essaie un autre mot : « Studio », « agent », « téléphone », « synchro »…',
      es: 'Prueba con otra palabra: «Studio», «agente», «móvil», «sincronización»…', ru: 'Попробуй другое слово: «Studio», «агент», «телефон», «синхронизация»…',
      zh: '换个词试试：“Studio”“代理”“手机”“同步”…', ja: '別の言葉で試してください：「Studio」「エージェント」「スマホ」「同期」…'},
    download: {en: 'Download VibeBlox →', fr: 'Télécharger VibeBlox →', es: 'Descargar VibeBlox →', ru: 'Скачать VibeBlox →', zh: '下载 VibeBlox →', ja: 'VibeBlox をダウンロード →'}};
  const ICONS = {home: '🏠', folder: '📁', terminal: '🤖', hq: '🧭', settings: '⚙️', play: '🎮', library: '📚', chart: '📈', phone: '📱', chat: '📣', help: '🛟', info: 'ⓘ'};

  // Small inline formatting: `code`, file names and paths stay readable.
  const fmt = s => esc(s).replace(/(\b[\w.-]+\.(?:json|luau|lua|rbxl|blend|glb|md|cmd)\b)/g, '<code class="k">$1</code>');

  function block(b) {
    if (typeof b === 'string') return `<p>${fmt(b)}</p>`;
    if (Array.isArray(b)) return `<ul>${b.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`;
    if (b.tip) return `<div class="tip"><div>${fmt(b.tip)}</div></div>`;
    if (b.warn) return `<div class="warn"><div>${fmt(b.warn)}</div></div>`;
    return '';
  }

  toc.innerHTML = G.map((c, i) => `<a href="#${c.id}" data-id="${c.id}"><span class="n">${ICONS[c.icon] || i + 1}</span>${esc(c.title)}</a>`).join('');

  function show(id, focus) {
    const i = Math.max(0, G.findIndex(c => c.id === id));
    const c = G[i], prev = G[i - 1], next = G[i + 1];
    toc.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.id === c.id));
    page.innerHTML = `<span class="eyebrow">${T.chapter(i + 1, G.length)}</span><h2>${esc(c.title)}</h2>
      <p class="intro">${fmt(c.intro)}</p>
      ${c.sections.map((s, k) => `<h3 id="${c.id}-${k}">${esc(s.title)}</h3>${s.blocks.map(block).join('')}`).join('')}
      <div class="gnav">${prev ? `<a class="btn" href="#${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="btn primary" href="#${next.id}">${esc(next.title)} →</a>` : `<a class="btn primary" href="download.html">${L(T.download)}</a>`}</div>`;
    if (focus) page.closest('.guide').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  }

  // Search: every paragraph, bullet and tip, without accents.
  const index = [];
  G.forEach(c => c.sections.forEach((s, k) => s.blocks.forEach(b => {
    const parts = typeof b === 'string' ? [b] : Array.isArray(b) ? b : [b.tip || b.warn];
    parts.forEach(text => index.push({c, s, k, text}));
  })));

  function results(q) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const hits = index.filter(r => { const t = fold(r.s.title + ' ' + r.text); return words.every(w => t.includes(w)); }).slice(0, 30);
    const mark = s => { let h = esc(s); for (const w of words) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>'); return h; };
    toc.querySelectorAll('a').forEach(a => a.classList.remove('on'));
    page.innerHTML = `<span class="eyebrow">${L(T.search)}</span><h2>${hits.length ? T.results(hits.length) : L(T.none)}</h2>
      <p class="intro">${T.for(esc(q))}</p>
      <div class="results">${hits.map(r => `<a href="#${r.c.id}" data-k="${r.k}"><b>${esc(r.c.title)} › ${esc(r.s.title)}</b><small>${mark(r.text)}</small></a>`).join('')}</div>
      ${hits.length ? '' : `<p class="muted">${L(T.other)}</p>`}`;
  }

  let typing;
  search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => { const q = search.value.trim(); if (q.length > 1) results(q); else show(location.hash.slice(1)); }, 120);
  });
  page.addEventListener('click', e => {
    const a = e.target.closest('.results a');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    search.value = '';
    history.replaceState(null, '', '#' + id);
    show(id, false);
    const h = document.getElementById(id + '-' + a.dataset.k);
    if (h) h.scrollIntoView({block: 'center'});
  });
  addEventListener('hashchange', () => { search.value = ''; show(location.hash.slice(1), true); });
  show(location.hash.slice(1), false);
  if (location.hash) setTimeout(() => page.closest('.guide').scrollIntoView({block: 'start'}), 60);
})();
