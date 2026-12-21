// The idea generator: a genre, a world and a twist drawn at random (what is kept stays), the sheet below.
// Its texts come from i18n/ideas.json, built into js/ideas/<lang>.js; the first idea is already in the page.
(function () {
  const D = window.IDEAS, box = document.getElementById('gen');
  if (!D || !box) return;
  const $ = id => document.getElementById(id);
  const parts = {genre: D.genres, world: D.worlds, twist: D.twists};
  const sel = {genre: $('g-genre'), world: $('g-world'), twist: $('g-twist')};
  const sheet = $('g-sheet'), said = $('g-said');
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const pickOf = k => parts[k].find(x => x.id === sel[k].value) || parts[k][0];
  const now = () => ({genre: pickOf('genre'), world: pickOf('world'), twist: pickOf('twist')});
  const code = () => [sel.genre.value, sel.world.value, sel.twist.value].join('-');

  function draw() {
    const {genre, world, twist} = now();
    // Same markup as sheet() in tools/build_site.py.
    sheet.innerHTML = `<h2>${esc(genre.name)}</h2><p class="pitch">${esc(world.t)}${D.dot}<em>${esc(twist.t)}${D.dot}</em></p><dl>${
      D.fields.map(([k, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(genre[k])}</dd></div>`).join('')}</dl>`;
  }
  function roll() {
    for (const k of Object.keys(parts)) {
      if (box.querySelector(`[data-part="${k}"] .keep input`).checked) continue;
      const before = sel[k].value;
      do sel[k].value = parts[k][Math.floor(Math.random() * parts[k].length)].id; while (sel[k].value === before);
    }
    changed();
  }
  function changed() { said.textContent = ''; history.replaceState(null, '', '#' + code()); draw(); }
  function fromHash() {
    const [g, w, t] = location.hash.slice(1).split('-');
    const known = (k, id) => parts[k].some(x => x.id === id);
    if (!(known('genre', g) && known('world', w) && known('twist', t))) return false;
    sel.genre.value = g; sel.world.value = w; sel.twist.value = t;
    draw();
    return true;
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); said.textContent = D.copied; } catch (e) { said.textContent = D.refused; }
  }
  $('g-roll').addEventListener('click', roll);
  Object.values(sel).forEach(s => s.addEventListener('change', changed));
  $('g-copy').addEventListener('click', () => {
    const {genre, world, twist} = now();
    copy([`# ${genre.name}`, `${world.t}${D.dot}${twist.t}${D.dot}`, '', ...D.fields.map(([k, label]) => `- ${label}: ${genre[k]}`), '', location.href.split('#')[0] + '#' + code()].join('\n'));
  });
  $('g-link').addEventListener('click', () => copy(location.href.split('#')[0] + '#' + code()));
  addEventListener('hashchange', fromHash);
  fromHash();
})();
