// The Admin page: every VibeBlox account with its licence, for an administrator only (server/README.md step 6).
// It uses the session of the account page (localStorage "vb-session") and the functions of the Supabase project
// (server/supabase.sql): is_admin, admin_list, admin_set_plan, and for licence keys admin_make_keys, admin_keys and
// admin_revoke_key. The database refuses them to any other account:
// this page only draws what the server allows, it guards nothing by itself.
(function () {
  const CFG = window.VB_ACCOUNT || {};
  const BASE = (CFG.url || '').replace(/\/+$/, '');
  const KEY = CFG.anon_key || '';
  const STORE = 'vb-session';
  const box = document.getElementById('admin');
  if (!box) return;

  const T = {
    soon: {en: 'Accounts are not open yet: there is nothing to manage.', fr: 'Les comptes ne sont pas encore ouverts : rien à gérer.',
      es: 'Las cuentas aún no están abiertas: no hay nada que gestionar.', ru: 'Аккаунты ещё не открыты: управлять нечем.',
      zh: '账户尚未开放：暂无可管理的内容。', ja: 'アカウントはまだ開始していないため、管理するものはありません。'},
    signIn: {en: 'Sign in first on the account page, with the address of an administrator.', fr: 'Connecte-toi d’abord sur la page Compte, avec l’adresse d’un administrateur.',
      es: 'Inicia sesión primero en la página Cuenta, con la dirección de un administrador.', ru: 'Сначала войди на странице «Аккаунт» с адресом администратора.',
      zh: '请先在账户页面用管理员邮箱登录。', ja: 'まずアカウントページで管理者のアドレスでログインしてください。'},
    toAccount: {en: 'Go to the account page', fr: 'Aller à la page Compte', es: 'Ir a la página Cuenta', ru: 'Перейти на страницу аккаунта', zh: '前往账户页面', ja: 'アカウントページへ'},
    notAdmin: {en: 'This account is not an administrator.', fr: 'Ce compte n’est pas administrateur.', es: 'Esta cuenta no es administradora.',
      ru: 'Этот аккаунт не является администратором.', zh: '此账户不是管理员。', ja: 'このアカウントは管理者ではありません。'},
    search: {en: 'Search by e-mail', fr: 'Chercher par adresse e-mail', es: 'Buscar por correo', ru: 'Поиск по e-mail', zh: '按邮箱搜索', ja: 'メールで検索'},
    count: {en: '{0} accounts', fr: '{0} comptes', es: '{0} cuentas', ru: 'Аккаунтов: {0}', zh: '{0} 个账户', ja: '{0} 件のアカウント'},
    created: {en: 'Created {0}', fr: 'Créé le {0}', es: 'Creada el {0}', ru: 'Создан {0}', zh: '创建于 {0}', ja: '{0} 作成'},
    seen: {en: 'last sign-in {0}', fr: 'dernière connexion {0}', es: 'último acceso {0}', ru: 'последний вход {0}', zh: '最近登录 {0}', ja: '最終ログイン {0}'},
    never: {en: 'never signed in', fr: 'jamais connecté', es: 'nunca ha entrado', ru: 'ни разу не входил', zh: '从未登录', ja: '未ログイン'},
    admin: {en: 'administrator', fr: 'administrateur', es: 'administrador', ru: 'администратор', zh: '管理员', ja: '管理者'},
    plan: {en: 'Plan', fr: 'Formule', es: 'Plan', ru: 'Тариф', zh: '方案', ja: 'プラン'},
    none: {en: 'No plan', fr: 'Aucune formule', es: 'Ningún plan', ru: 'Нет тарифа', zh: '无方案', ja: 'プランなし'},
    ends: {en: 'End date', fr: 'Date de fin', es: 'Fecha de fin', ru: 'Дата окончания', zh: '到期日', ja: '終了日'},
    noEnd: {en: 'No end', fr: 'Sans fin', es: 'Sin fin', ru: 'Бессрочно', zh: '无期限', ja: '期限なし'},
    ended: {en: 'ended', fr: 'terminée', es: 'terminado', ru: 'закончился', zh: '已结束', ja: '終了'},
    note: {en: 'Note shown in the app', fr: 'Note affichée dans le logiciel', es: 'Nota mostrada en la aplicación', ru: 'Заметка в программе', zh: '软件中显示的备注', ja: 'アプリに表示するメモ'},
    save: {en: 'Save', fr: 'Enregistrer', es: 'Guardar', ru: 'Сохранить', zh: '保存', ja: '保存'},
    saved: {en: 'Saved ✓', fr: 'Enregistré ✓', es: 'Guardado ✓', ru: 'Сохранено ✓', zh: '已保存 ✓', ja: '保存しました ✓'},
    days14: {en: '+14 days', fr: '+14 jours', es: '+14 días', ru: '+14 дней', zh: '+14 天', ja: '+14 日'},
    month: {en: '+1 month', fr: '+1 mois', es: '+1 mes', ru: '+1 месяц', zh: '+1 个月', ja: '+1 か月'},
    year: {en: '+1 year', fr: '+1 an', es: '+1 año', ru: '+1 год', zh: '+1 年', ja: '+1 年'},
    devHint: {en: 'Developer: everything unlocked, and the app lets this account choose which plan to simulate (tests).',
      fr: 'Développeur : tout est débloqué, et le logiciel laisse ce compte choisir la formule simulée (tests).',
      es: 'Desarrollador: todo desbloqueado, y la aplicación deja elegir a esta cuenta el plan simulado (pruebas).',
      ru: 'Разработчик: всё открыто, и программа позволяет этому аккаунту выбрать имитируемый тариф (для тестов).',
      zh: '开发者：全部解锁，且软件允许此账户选择要模拟的方案（测试用）。',
      ja: '開発者：すべて解放され、アプリでシミュレートするプランを選べます（テスト用）。'},
    more: {en: 'Only the 500 newest accounts are shown: search to find the others.', fr: 'Seuls les 500 comptes les plus récents sont affichés : cherche pour trouver les autres.',
      es: 'Solo se muestran las 500 cuentas más recientes: busca para encontrar las demás.', ru: 'Показаны только 500 новейших аккаунтов: используй поиск для остальных.',
      zh: '仅显示最新的 500 个账户：请搜索查找其他账户。', ja: '最新の 500 件のみ表示しています。ほかは検索してください。'},
    empty: {en: 'No account matches.', fr: 'Aucun compte ne correspond.', es: 'Ninguna cuenta coincide.', ru: 'Нет подходящих аккаунтов.', zh: '没有匹配的账户。', ja: '該当するアカウントはありません。'},
    offline: {en: 'The account server cannot be reached. Check your connection.', fr: 'Le serveur des comptes ne répond pas. Vérifie ta connexion.',
      es: 'No se puede contactar con el servidor de cuentas. Revisa tu conexión.', ru: 'Сервер аккаунтов не отвечает. Проверь подключение.',
      zh: '无法连接账户服务器，请检查网络。', ja: 'アカウントサーバーに接続できません。接続を確認してください。'},
    refused: {en: 'The server refused ({0}).', fr: 'Le serveur a refusé ({0}).', es: 'El servidor lo ha rechazado ({0}).', ru: 'Сервер отказал ({0}).', zh: '服务器拒绝了请求（{0}）。', ja: 'サーバーが拒否しました（{0}）。'},
    missing: {en: 'The admin functions are missing on the server: run server/supabase.sql again in the SQL editor.',
      fr: 'Les fonctions d’administration manquent sur le serveur : relance server/supabase.sql dans le SQL Editor.',
      es: 'Faltan las funciones de administración en el servidor: vuelve a ejecutar server/supabase.sql en el editor SQL.',
      ru: 'На сервере нет функций администрирования: снова запусти server/supabase.sql в SQL-редакторе.',
      zh: '服务器缺少管理函数：请在 SQL 编辑器中重新运行 server/supabase.sql。', ja: 'サーバーに管理用関数がありません。SQL エディタで server/supabase.sql を再実行してください。'}};
  Object.assign(T, {
    tabAccounts: {en: 'Accounts', fr: 'Comptes', es: 'Cuentas', ru: 'Аккаунты', zh: '账户', ja: 'アカウント'},
    tabKeys: {en: 'Licence keys', fr: 'Clés de licence', es: 'Claves de licencia', ru: 'Лицензионные ключи', zh: '许可证密钥', ja: 'ライセンスキー'},
    makeTitle: {en: 'Make keys', fr: 'Générer des clés', es: 'Generar claves', ru: 'Создать ключи', zh: '生成密钥', ja: 'キーを作成'},
    makeHint: {en: 'Each key gives its plan to the first account that types it (Settings › General in the app, or the account page of the site). Free: no payment is asked.',
      fr: 'Chaque clé donne sa formule au premier compte qui la tape (Paramètres › Général dans le logiciel, ou la page Compte du site). Gratuit : aucun paiement n’est demandé.',
      es: 'Cada clave da su plan a la primera cuenta que la escriba (Ajustes › General en la aplicación, o la página Cuenta del sitio). Gratis: no se pide ningún pago.',
      ru: 'Каждый ключ даёт свой тариф первому аккаунту, который его введёт (Настройки › Общие в программе или страница аккаунта на сайте). Бесплатно: оплата не требуется.',
      zh: '每个密钥会把其方案授予第一个输入它的账户（软件中的“设置 › 常规”，或网站的账户页面）。免费：无需付款。',
      ja: '各キーは最初に入力したアカウントにそのプランを付与します（アプリの「設定 › 一般」またはサイトのアカウントページ）。無料：支払いは不要です。'},
    howMany: {en: 'How many', fr: 'Combien', es: 'Cuántas', ru: 'Сколько', zh: '数量', ja: '数'},
    length: {en: 'Length', fr: 'Durée', es: 'Duración', ru: 'Срок', zh: '时长', ja: '期間'},
    d14: {en: '14 days', fr: '14 jours', es: '14 días', ru: '14 дней', zh: '14 天', ja: '14 日'},
    d30: {en: '1 month (30 days)', fr: '1 mois (30 jours)', es: '1 mes (30 días)', ru: '1 месяц (30 дней)', zh: '1 个月（30 天）', ja: '1 か月（30 日）'},
    d365: {en: '1 year (365 days)', fr: '1 an (365 jours)', es: '1 año (365 días)', ru: '1 год (365 дней)', zh: '1 年（365 天）', ja: '1 年（365 日）'},
    dOther: {en: 'Other number of days…', fr: 'Autre nombre de jours…', es: 'Otro número de días…', ru: 'Другое число дней…', zh: '其他天数…', ja: 'その他の日数…'},
    daysField: {en: 'Days', fr: 'Jours', es: 'Días', ru: 'Дней', zh: '天数', ja: '日数'},
    keyNote: {en: 'Note (who it is for)', fr: 'Note (pour qui)', es: 'Nota (para quién)', ru: 'Заметка (для кого)', zh: '备注（给谁）', ja: 'メモ（誰向け）'},
    make: {en: 'Make', fr: 'Générer', es: 'Generar', ru: 'Создать', zh: '生成', ja: '作成'},
    made: {en: '{0} new keys: send each one to one person.', fr: '{0} nouvelles clés : envoie chacune à une seule personne.',
      es: '{0} claves nuevas: envía cada una a una sola persona.', ru: 'Новых ключей: {0}. Отправь каждый только одному человеку.',
      zh: '{0} 个新密钥：每个只发给一个人。', ja: '新しいキー {0} 件：それぞれ 1 人だけに送ってください。'},
    copyAll: {en: 'Copy all', fr: 'Tout copier', es: 'Copiar todo', ru: 'Скопировать все', zh: '全部复制', ja: 'すべてコピー'},
    copied: {en: 'Copied ✓', fr: 'Copié ✓', es: 'Copiado ✓', ru: 'Скопировано ✓', zh: '已复制 ✓', ja: 'コピーしました ✓'},
    keySearch: {en: 'Search a key, a note or an e-mail', fr: 'Chercher une clé, une note ou une adresse', es: 'Buscar una clave, una nota o un correo',
      ru: 'Поиск по ключу, заметке или e-mail', zh: '搜索密钥、备注或邮箱', ja: 'キー・メモ・メールで検索'},
    keyCount: {en: '{0} keys', fr: '{0} clés', es: '{0} claves', ru: 'Ключей: {0}', zh: '{0} 个密钥', ja: '{0} 件のキー'},
    free: {en: 'free', fr: 'libre', es: 'libre', ru: 'свободен', zh: '未使用', ja: '未使用'},
    used: {en: 'used', fr: 'utilisée', es: 'usada', ru: 'использован', zh: '已使用', ja: '使用済み'},
    cancelled: {en: 'cancelled', fr: 'annulée', es: 'anulada', ru: 'отменён', zh: '已作废', ja: '取り消し'},
    noMail: {en: '(no email · key)', fr: '(sans e-mail · clé)', es: '(sin correo · clave)', ru: '(без почты · ключ)', zh: '（无邮箱 · 密钥）', ja: '（メールなし・キー）'},
    usedBy: {en: 'Used by {0} on {1}', fr: 'Utilisée par {0} le {1}', es: 'Usada por {0} el {1}', ru: 'Использован {0}, {1}', zh: '{0} 于 {1} 使用', ja: '{0} が {1} に使用'},
    cancelledOn: {en: 'Cancelled on {0}', fr: 'Annulée le {0}', es: 'Anulada el {0}', ru: 'Отменён {0}', zh: '于 {0} 作废', ja: '{0} に取り消し'},
    madeOn: {en: 'made {0}', fr: 'créée le {0}', es: 'creada el {0}', ru: 'создан {0}', zh: '创建于 {0}', ja: '{0} 作成'},
    daysN: {en: '{0} days', fr: '{0} jours', es: '{0} días', ru: '{0} дн.', zh: '{0} 天', ja: '{0} 日'},
    cancel: {en: 'Cancel the key', fr: 'Annuler la clé', es: 'Anular la clave', ru: 'Отменить ключ', zh: '作废密钥', ja: 'キーを取り消す'},
    sure: {en: 'Cancel it? Click again', fr: 'L’annuler ? Clique encore', es: '¿Anularla? Haz clic otra vez', ru: 'Отменить? Нажми ещё раз', zh: '确定作废？再点一次', ja: '取り消しますか？もう一度クリック'},
    noKeys: {en: 'No key yet.', fr: 'Aucune clé pour l’instant.', es: 'Aún no hay claves.', ru: 'Ключей пока нет.', zh: '暂无密钥。', ja: 'キーはまだありません。'},
    copyOne: {en: 'Copy', fr: 'Copier', es: 'Copiar', ru: 'Копировать', zh: '复制', ja: 'コピー'}});
  const PLANS = [['essai', {en: 'Trial', fr: 'Essai', es: 'Prueba', ru: 'Пробный', zh: '试用', ja: '体験版'}, '🧪'],
    ['createur', {en: 'Creator', fr: 'Créateur', es: 'Creador', ru: 'Создатель', zh: '创作者', ja: 'クリエイター'}, '🧱'],
    ['studio', {en: 'Studio', fr: 'Studio', es: 'Studio', ru: 'Студия', zh: '工作室', ja: 'スタジオ'}, '🏢'],
    ['groupe', {en: 'Group', fr: 'Groupe', es: 'Grupo', ru: 'Группа', zh: '群组', ja: 'グループ'}, '👑'],
    ['dev', {en: 'Developer', fr: 'Développeur', es: 'Desarrollador', ru: 'Разработчик', zh: '开发者', ja: '開発者'}, '🛠️']];

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fill = (s, ...a) => s.replace(/\{(\d)\}/g, (m, i) => a[i]);
  const day = iso => new Date(iso).toLocaleDateString(VBL.locale, {day: 'numeric', month: 'short', year: 'numeric'});
  // A date of the <input type="date"> (local day) ↔ the end of that day, in ISO for the server.
  const toInput = iso => { if (!iso) return ''; const d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const fromInput = v => v ? new Date(v + 'T23:59:59').toISOString() : null;

  let rows = [], query = '', edits = {}, notes = {}, failure = '', timer = 0, loaded = false;
  // Licence keys: the list, its search, the form of « Make », the keys just made, the key armed for cancelling.
  let view = location.hash === '#keys' ? 'keys' : 'accounts';
  let keys = [], kquery = '', kfail = '', made = [], armed = '', armedAt = 0, copiedAt = 0, kloaded = false;
  const form = {plan: 'createur', days: '30', other: '90', count: '1', note: ''};
  // VBX + 16 letters → VBX-XXXX-XXXX-XXXX-XXXX (the way it is sent and typed).
  const pretty = c => String(c || '').replace(/^VBX(.{4})(.{4})(.{4})(.{4})$/, 'VBX-$1-$2-$3-$4');

  // ---- The session of the account page ----
  function session() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
  class Fail extends Error {}
  async function call(method, path, body, token) {
    let res;
    try {
      res = await fetch(BASE + path, {method, headers: Object.assign({apikey: KEY, 'Content-Type': 'application/json'},
        token ? {Authorization: 'Bearer ' + token} : {}), body: body == null ? undefined : JSON.stringify(body)});
    } catch (e) { throw new Fail(L(T.offline)); }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const code = String((data && data.code) || '');
      const f = new Fail(code === 'PGRST202' || res.status === 404 ? L(T.missing) : code === '42501' ? L(T.notAdmin) : fill(L(T.refused), res.status));
      f.status = res.status; throw f;
    }
    return data;
  }
  async function token() {
    const s = session();
    if (!s) return null;
    if (s.expires - Date.now() / 1000 > 60) return s.access;
    try {
      const got = await call('POST', '/auth/v1/token?grant_type=refresh_token', {refresh_token: s.refresh});
      const kept = {access: got.access_token, refresh: got.refresh_token,
        expires: Number(got.expires_at) || (Date.now() / 1000 + (Number(got.expires_in) || 3600)), email: s.email};
      try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch (e) { /* private mode */ }
      return kept.access;
    } catch (e) {
      if (e.status && e.status < 500) { try { localStorage.removeItem(STORE); } catch (x) { /* private mode */ } return null; }
      throw e;
    }
  }

  // ---- Drawing ----
  function message(text, link) {
    box.innerHTML = `<div class="card acct"><p class="muted">${esc(text)}</p>${link ? `<div class="row"><a class="btn primary" href="account.html">${L(T.toAccount)}</a></div>` : ''}</div>`;
  }
  function edit(r) { return edits[r.user_id] || (edits[r.user_id] = {plan: r.plan || 'essai', ends: toInput(r.ends_at), note: r.note || ''}); }
  function rowHtml(r) {
    const e = edit(r), n = notes[r.user_id];
    const over = r.ends_at && new Date(r.ends_at) < Date.now();
    const plan = PLANS.find(p => p[0] === r.plan);
    return `<div class="card adm-row" data-id="${esc(r.user_id)}">
      <div class="adm-who"><b>${r.email ? esc(r.email) : L(T.noMail)}</b>${r.is_admin ? ` <span class="adm-tag">${L(T.admin)}</span>` : ''}
        <span class="faint">${fill(L(T.created), day(r.created_at))} · ${r.last_sign_in_at ? fill(L(T.seen), day(r.last_sign_in_at)) : L(T.never)}</span>
        <span class="adm-now">${plan ? plan[2] + ' ' + esc(L(plan[1])) : L(T.none)}${r.ends_at ? ' · ' + day(r.ends_at) + (over ? ' (' + L(T.ended) + ')' : '') : ''}${r.note ? ' · ' + esc(r.note) : ''}</span></div>
      <div class="adm-edit">
        <label class="fld"><span>${L(T.plan)}</span><select data-k="plan">${PLANS.map(([id, name, ic]) =>
          `<option value="${id}"${id === e.plan ? ' selected' : ''}>${ic} ${esc(L(name))}</option>`).join('')}</select></label>
        <label class="fld"><span>${L(T.ends)}</span><input type="date" data-k="ends" value="${esc(e.ends)}"></label>
        <div class="adm-quick"><button class="btn small" data-add="14">${L(T.days14)}</button><button class="btn small" data-add="m1">${L(T.month)}</button>
          <button class="btn small" data-add="y1">${L(T.year)}</button><button class="btn small ghost" data-add="none">${L(T.noEnd)}</button></div>
        <label class="fld adm-note"><span>${L(T.note)}</span><input data-k="note" maxlength="200" value="${esc(e.note)}"></label>
        <button class="btn primary" data-save>${L(T.save)}</button>
      </div>
      ${e.plan === 'dev' ? `<p class="faint adm-hint">${L(T.devHint)}</p>` : ''}
      ${n ? `<p class="acct-note${n.bad ? ' bad' : ''}" role="status">${esc(n.text)}</p>` : ''}
    </div>`;
  }
  function list() {
    const counts = {};
    rows.forEach(r => { counts[r.plan || ''] = (counts[r.plan || ''] || 0) + 1; });
    const sums = PLANS.filter(([id]) => counts[id]).map(([id, name, ic]) => `${ic} ${esc(L(name))} ${counts[id]}`).join(' · ');
    return `<div class="adm-bar"><label class="fld adm-search"><span>${L(T.search)}</span><input id="q" type="search" value="${esc(query)}" autocomplete="off"></label>
      <p class="muted">${fill(L(T.count), rows.length)}${sums ? ' · ' + sums : ''}</p></div>
      ${failure ? `<p class="acct-note bad" role="status">${esc(failure)}</p>` : ''}
      ${rows.length ? rows.map(rowHtml).join('') : `<div class="card acct"><p class="muted">${L(T.empty)}</p></div>`}
      ${rows.length >= 500 ? `<p class="faint">${L(T.more)}</p>` : ''}`;
  }
  function tabs() {
    return `<div class="adm-tabs" role="tablist">${[['accounts', T.tabAccounts, '👤'], ['keys', T.tabKeys, '🔑']].map(([id, name, ic]) =>
      `<button class="btn small${view === id ? ' primary' : ' ghost'}" role="tab" aria-selected="${view === id}" data-view="${id}">${ic} ${L(name)}</button>`).join('')}</div>`;
  }
  function planName(id) { const p = PLANS.find(x => x[0] === id); return p ? p[2] + ' ' + esc(L(p[1])) : esc(id); }
  function keyRow(k) {
    const state = k.revoked_at ? 'cancelled' : k.used_at ? 'used' : 'free';
    const sure = armed === k.code && Date.now() - armedAt < 4000;
    return `<div class="adm-key ${state}" data-code="${esc(k.code)}">
      <code>${esc(pretty(k.code))}</code>
      <span class="adm-state">${L(T[state])}</span>
      <span>${planName(k.plan)} · ${k.days ? fill(L(T.daysN), k.days) : L(T.noEnd)}</span>
      <span class="faint">${k.used_at ? fill(L(T.usedBy), (k.used_email ? esc(k.used_email) : L(T.noMail)), day(k.used_at)) : k.revoked_at ? fill(L(T.cancelledOn), day(k.revoked_at))
        : fill(L(T.madeOn), day(k.made_at))}${k.note ? ' · ' + esc(k.note) : ''}</span>
      <span class="adm-acts">${state === 'free' ? `<button class="btn small ghost" data-copy>${L(T.copyOne)}</button>
        <button class="btn small${sure ? ' danger' : ' ghost'}" data-revoke>${L(sure ? T.sure : T.cancel)}</button>` : ''}</span>
    </div>`;
  }
  function keysView() {
    const days = [['14', T.d14], ['30', T.d30], ['365', T.d365], ['', T.noEnd], ['other', T.dOther]];
    const counts = {free: 0, used: 0, cancelled: 0};
    keys.forEach(k => { counts[k.revoked_at ? 'cancelled' : k.used_at ? 'used' : 'free']++; });
    const fresh = Date.now() - copiedAt < 1800;
    return `<div class="card adm-row adm-make">
        <h3>${L(T.makeTitle)}</h3><p class="faint">${L(T.makeHint)}</p>
        <div class="adm-edit">
          <label class="fld"><span>${L(T.plan)}</span><select data-m="plan">${PLANS.filter(p => p[0] !== 'essai').concat(PLANS.filter(p => p[0] === 'essai')).map(([id, name, ic]) =>
            `<option value="${id}"${id === form.plan ? ' selected' : ''}>${ic} ${esc(L(name))}</option>`).join('')}</select></label>
          <label class="fld"><span>${L(T.length)}</span><select data-m="days">${days.map(([v, n]) =>
            `<option value="${v}"${v === form.days ? ' selected' : ''}>${esc(L(n))}</option>`).join('')}</select></label>
          ${form.days === 'other' ? `<label class="fld adm-small"><span>${L(T.daysField)}</span><input data-m="other" type="number" min="1" max="3650" value="${esc(form.other)}"></label>` : ''}
          <label class="fld adm-small"><span>${L(T.howMany)}</span><input data-m="count" type="number" min="1" max="100" value="${esc(form.count)}"></label>
          <label class="fld adm-note"><span>${L(T.keyNote)}</span><input data-m="note" maxlength="200" value="${esc(form.note)}"></label>
          <button class="btn primary" data-make>🔑 ${L(T.make)}</button>
        </div>
        ${made.length ? `<div class="adm-made"><p class="acct-note" role="status">${fill(L(T.made), made.length)}</p>
          <textarea readonly rows="${Math.min(made.length, 8)}" spellcheck="false">${esc(made.map(pretty).join('\n'))}</textarea>
          <div><button class="btn small${fresh ? '' : ' primary'}" data-copyall>${L(fresh ? T.copied : T.copyAll)}</button></div></div>` : ''}
      </div>
      <div class="adm-bar"><label class="fld adm-search"><span>${L(T.keySearch)}</span><input id="kq" type="search" value="${esc(kquery)}" autocomplete="off"></label>
        <p class="muted">${fill(L(T.keyCount), keys.length)}${keys.length ? ` · ${L(T.free)} ${counts.free} · ${L(T.used)} ${counts.used} · ${L(T.cancelled)} ${counts.cancelled}` : ''}</p></div>
      ${kfail ? `<p class="acct-note bad" role="status">${esc(kfail)}</p>` : ''}
      ${keys.length ? `<div class="card adm-keys">${keys.map(keyRow).join('')}</div>` : kloaded ? `<div class="card acct"><p class="muted">${L(T.noKeys)}</p></div>` : ''}`;
  }
  function paint() {
    const focus = document.activeElement, id = focus && focus.closest && focus.closest('[data-id]'), key = focus && focus.dataset && focus.dataset.k;
    const own = focus && focus.id, m = focus && focus.dataset && focus.dataset.m, at = focus && focus.selectionStart;
    box.innerHTML = tabs() + (view === 'keys' ? keysView() : list());
    const again = own ? box.querySelector('#' + own) : m ? box.querySelector(`[data-m="${m}"]`)
      : id && key ? box.querySelector(`[data-id="${id.dataset.id}"] [data-k="${key}"]`) : null;
    if (again) { again.focus(); try { if (at != null) again.setSelectionRange(at, at); } catch (e) { /* date or number input */ } }
  }

  // ---- Loading and saving ----
  async function load() {
    try {
      const t = await token();
      if (!t) return message(L(T.signIn), true);
      rows = await call('POST', '/rest/v1/rpc/admin_list', {search: query.trim()}, t) || [];
      failure = ''; loaded = true;
    } catch (e) { failure = e.message; }
    paint();
  }
  async function loadKeys() {
    try {
      const t = await token();
      if (!t) return message(L(T.signIn), true);
      keys = await call('POST', '/rest/v1/rpc/admin_keys', {search: kquery.trim()}, t) || [];
      kfail = ''; kloaded = true;
    } catch (e) { kfail = e.message; }
    paint();
  }
  async function makeKeys() {
    const days = form.days === 'other' ? Math.round(Number(form.other)) : form.days ? Number(form.days) : null;
    const count = Math.round(Number(form.count));
    try {
      const got = await call('POST', '/rest/v1/rpc/admin_make_keys', {new_plan: form.plan, how_many: Math.max(1, Math.min(100, count || 1)),
        new_days: days == null ? null : Math.max(1, Math.min(3650, days || 1)), new_note: form.note.trim()}, await token()) || [];
      // A set of text comes back as ["VBX…"] or [{"admin_make_keys": "VBX…"}] depending on the PostgREST version.
      made = got.map(x => x && typeof x === 'object' ? Object.values(x)[0] : x).filter(Boolean);
      await loadKeys();
    } catch (e) { kfail = e.message; paint(); }
  }
  async function revoke(code) {
    try {
      await call('POST', '/rest/v1/rpc/admin_revoke_key', {target_code: code}, await token());
      armed = ''; await loadKeys();
    } catch (e) { kfail = e.message; paint(); }
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const t = box.querySelector('.adm-made textarea'); if (t) { t.select(); try { return document.execCommand('copy'); } catch (x) { /* nothing */ } }
      return false;
    }
  }
  function shift(r, how) {
    const e = edit(r);
    if (how === 'none') { e.ends = ''; return; }
    const base = e.ends ? new Date(e.ends + 'T12:00:00') : new Date();
    const from = base < Date.now() ? new Date() : base;
    if (how === '14') from.setDate(from.getDate() + 14);
    else if (how === 'm1') from.setMonth(from.getMonth() + 1);
    else from.setFullYear(from.getFullYear() + 1);
    e.ends = toInput(from.toISOString());
  }
  async function save(r) {
    const e = edit(r);
    try {
      await call('POST', '/rest/v1/rpc/admin_set_plan', {target: r.user_id, new_plan: e.plan, new_ends: fromInput(e.ends), new_note: e.note.trim()}, await token());
      notes[r.user_id] = {text: L(T.saved)};
      delete edits[r.user_id];
      await load();
    } catch (x) { notes[r.user_id] = {text: x.message, bad: true}; paint(); }
  }

  box.addEventListener('input', ev => {
    const el = ev.target;
    if (el.id === 'q') { query = el.value; clearTimeout(timer); timer = setTimeout(load, 300); return; }
    if (el.id === 'kq') { kquery = el.value; clearTimeout(timer); timer = setTimeout(loadKeys, 300); return; }
    if (el.dataset.m) { form[el.dataset.m] = el.value; if (el.dataset.m === 'days') paint(); return; }
    const card = el.closest('[data-id]'), r = card && rows.find(x => x.user_id === card.dataset.id);
    if (r && el.dataset.k) { edit(r)[el.dataset.k] = el.value; if (el.dataset.k === 'plan') paint(); }
  });
  box.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.view) {
      view = b.dataset.view; history.replaceState(null, '', view === 'keys' ? '#keys' : location.pathname + location.search);
      paint(); if (view === 'keys' && !kloaded) loadKeys(); else if (view === 'accounts' && !loaded) load(); return;
    }
    if (b.hasAttribute('data-make')) { makeKeys(); return; }
    if (b.hasAttribute('data-copyall')) { copy(made.map(pretty).join('\n')).then(ok => { if (ok) { copiedAt = Date.now(); paint(); setTimeout(paint, 1900); } }); return; }
    const kr = b.closest('[data-code]');
    if (kr && b.hasAttribute('data-copy')) { copy(pretty(kr.dataset.code)).then(ok => { if (ok) { b.textContent = L(T.copied); } }); return; }
    if (kr && b.hasAttribute('data-revoke')) {
      if (armed === kr.dataset.code && Date.now() - armedAt < 4000) revoke(kr.dataset.code);
      else { armed = kr.dataset.code; armedAt = Date.now(); paint(); setTimeout(paint, 4100); }
      return;
    }
    const card = b.closest('[data-id]'), r = card && rows.find(x => x.user_id === card.dataset.id);
    if (!r) return;
    if (b.dataset.add) { shift(r, b.dataset.add); paint(); }
    else if (b.hasAttribute('data-save')) save(r);
  });

  (async function start() {
    if (!BASE || !KEY) return message(L(T.soon), false);
    try {
      const t = await token();
      if (!t) return message(L(T.signIn), true);
      if (await call('POST', '/rest/v1/rpc/is_admin', {}, t) !== true) return message(L(T.notAdmin), false);
    } catch (e) { return message(e.message, e.status === 401); }
    if (view === 'keys') { paint(); loadKeys(); } else load();
  })();
})();
