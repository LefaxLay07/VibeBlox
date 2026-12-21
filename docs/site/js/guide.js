// The guide: its chapters are pages made by tools/build_site.py (guide.html, guide-<chapter>.html). This script adds the
// search, and sends the old addresses (guide.html#setup, still opened by the app) to the page of the chapter.
(function () {
  const G = window.GUIDE || [];
  const page = document.getElementById('gpage'), search = document.getElementById('gsearch'), toc = document.getElementById('gtoc');
  const file = c => c === G[0] ? 'guide.html' : `guide-${c.id}.html`;
  const here = location.pathname.split('/').pop() || 'guide.html';
  const asked = G.find(c => c.id === location.hash.slice(1));
  if (here === 'guide.html' && asked && asked !== G[0]) { location.replace(file(asked)); return; }

  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const T = {
    search: {en: 'Search', fr: 'Recherche', es: 'Búsqueda', ru: 'Поиск', zh: '搜索', ja: '検索'},
    results: n => L({en: `${n} result${n > 1 ? 's' : ''}`, fr: `${n} résultat${n > 1 ? 's' : ''}`, es: `${n} resultado${n > 1 ? 's' : ''}`, ru: `Найдено: ${n}`, zh: `${n} 个结果`, ja: `${n} 件の結果`}),
    none: {en: 'No results', fr: 'Aucun résultat', es: 'Sin resultados', ru: 'Ничего не найдено', zh: '没有结果', ja: '結果がありません'},
    for: q => L({en: `for “${q}”`, fr: `pour « ${q} »`, es: `para «${q}»`, ru: `по запросу «${q}»`, zh: `搜索“${q}”`, ja: `「${q}」の検索結果`}),
    other: {en: 'Try another word: “Studio”, “agent”, “phone”, “sync”…', fr: 'Essaie un autre mot : « Studio », « agent », « téléphone », « synchro »…',
      es: 'Prueba con otra palabra: «Studio», «agente», «móvil», «sincronización»…', ru: 'Попробуй другое слово: «Studio», «агент», «телефон», «синхронизация»…',
      zh: '换个词试试：“Studio”“代理”“手机”“同步”…', ja: '別の言葉で試してください：「Studio」「エージェント」「スマホ」「同期」…'}};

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
    toc.querySelectorAll('.on').forEach(a => a.classList.remove('on'));
    page.innerHTML = `<span class="eyebrow">${L(T.search)}</span><h2>${hits.length ? T.results(hits.length) : L(T.none)}</h2>
      <p class="intro">${T.for(esc(q))}</p>
      <div class="results">${hits.map(r => `<a href="${file(r.c)}#${r.c.id}-${r.k}"><b>${esc(r.c.title)} › ${esc(r.s.title)}</b><small>${mark(r.text)}</small></a>`).join('')}</div>
      ${hits.length ? '' : `<p class="muted">${L(T.other)}</p>`}`;
  }

  const chapter = page.innerHTML, on = toc.querySelector('.on');
  let typing;
  search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      const q = search.value.trim();
      if (q.length > 1) return results(q);
      page.innerHTML = chapter;
      if (on) on.classList.add('on');
    }, 120);
  });
  // A result of the chapter already open: back to its text, then down to the section.
  page.addEventListener('click', e => {
    const a = e.target.closest('.results a');
    if (!a || a.getAttribute('href').split('#')[0] !== here) return;
    e.preventDefault();
    search.value = '';
    page.innerHTML = chapter;
    if (on) on.classList.add('on');
    history.replaceState(null, '', a.getAttribute('href'));
    const h = document.getElementById(a.getAttribute('href').split('#')[1]);
    if (h) h.scrollIntoView({block: 'center'});
  });
})();
