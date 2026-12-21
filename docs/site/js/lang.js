// The language of the page and the helpers every script uses to speak it.
// Pages are built in each language by tools/build_site.py (English at the root, the others in fr/, es/, ru/, zh/, ja/);
// scripts pick their texts with L({en: '…', fr: '…', es: '…', ru: '…', zh: '…', ja: '…'}).
(function () {
  const LANGS = [
    {code: 'en', name: 'English', flag: 'gb', locale: 'en-US'},
    {code: 'fr', name: 'Français', flag: 'fr', locale: 'fr-FR'},
    {code: 'es', name: 'Español', flag: 'es', locale: 'es-ES'},
    {code: 'ru', name: 'Русский', flag: 'ru', locale: 'ru-RU'},
    {code: 'zh', name: '中文', flag: 'cn', locale: 'zh-CN'},
    {code: 'ja', name: '日本語', flag: 'jp', locale: 'ja-JP'}];
  const code = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  const lang = LANGS.find(l => l.code === code) || LANGS[0];
  const locale = lang.locale;

  // A text in the page's language, English when a language is missing. A plain string is returned as it is.
  const L = o => (o == null || typeof o !== 'object') ? o : (o[lang.code] != null ? o[lang.code] : o.en);

  const num = (n, digits) => Number(n).toLocaleString(locale, digits == null ? {} : {minimumFractionDigits: digits, maximumFractionDigits: digits});

  // Euros as the language writes them: "€49.99" in English, "49,99 €" in French.
  const euroFormat = n => new Intl.NumberFormat(locale, {style: 'currency', currency: 'EUR',
    minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
  const euro = n => euroFormat(n).format(n);
  // The big price of a plan card: the cents and the € sign small, on the baseline.
  function bigEuro(n) {
    const parts = euroFormat(n).formatToParts(n);
    const cur = parts.findIndex(p => p.type === 'currency'), firstNum = parts.findIndex(p => p.type === 'integer');
    let out = '', cents = '';
    for (const p of parts) {
      if (p.type === 'currency') out += `<small class="cur${cur < firstNum ? ' pre' : ''}">${p.value}</small>`;
      else if (p.type === 'decimal' || p.type === 'fraction') cents += p.value;
      else if (p.type === 'literal') { if (cents) { out += `<small class="cents">${cents}</small>`; cents = ''; } }
      else out += p.value;
      if (p.type === 'fraction' && cents) { out += `<small class="cents">${cents}</small>`; cents = ''; }
    }
    return out;
  }

  // Small flags drawn in SVG (Windows does not draw flag emoji).
  let uid = 0;
  function star(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.382 : r;
      pts.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2));
    }
    return `<polygon points="${pts.join(' ')}" fill="#ffde00"/>`;
  }
  function flag(kind) {
    const k = 'vbf' + (++uid);
    const svg = inner => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true" focusable="false">${inner}</svg>`;
    switch (kind) {
      case 'gb': return svg(`<clipPath id="${k}"><path d="M15,10h15v10zv10h-15zh-15v-10zv-10h15z"/></clipPath>
        <rect width="30" height="20" fill="#012169"/><path d="M0,0L30,20M30,0L0,20" stroke="#fff" stroke-width="4"/>
        <path d="M0,0L30,20M30,0L0,20" clip-path="url(#${k})" stroke="#c8102e" stroke-width="2.4"/>
        <path d="M15,0v20M0,10h30" stroke="#fff" stroke-width="6.6"/><path d="M15,0v20M0,10h30" stroke="#c8102e" stroke-width="4"/>`);
      case 'fr': return svg('<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>');
      case 'es': return svg('<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>');
      case 'ru': return svg('<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039a6"/><rect y="13.33" width="30" height="6.67" fill="#d52b1e"/>');
      case 'cn': return svg('<rect width="30" height="20" fill="#de2910"/>' + star(5, 5, 3) + star(10, 2, 1, .9) + star(12, 4, 1, 1.4) + star(12, 7, 1, 0) + star(10, 9, 1, .4));
      case 'jp': return svg('<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>');
    }
    return '';
  }

  // The same page in another language (English at the root, the others in their folder).
  const root = lang.code === 'en' ? '' : '../';
  function pageIn(code, keepHash) {
    const file = (location.pathname.split('/').pop() || '').replace(/^index\.html$/, '');   // the home page is the folder itself
    return (root + (code === 'en' ? '' : code + '/') + file || './') + (keepHash === false ? '' : location.hash);
  }
  function choose(code) { try { localStorage.setItem('vb-lang', code); } catch (e) { /* private mode */ } }
  function saved() { try { return localStorage.getItem('vb-lang'); } catch (e) { return null; } }

  window.VBL = {LANGS, lang: lang.code, locale, root, L, num, euro, bigEuro, flag, pageIn, choose, saved};
  window.L = L;
})();
