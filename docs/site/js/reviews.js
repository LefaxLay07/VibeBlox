// Player and developer reviews. Put REAL reviews in REVIEWS (with the person's agreement):
//   {name: 'Nickname', role: 'Solo developer · tycoon', stars: 5, text: '…', used: 'Lead and delegation', date: '2026-12', lang: 'en'}
// (role, used and text may also be {en, fr, es, ru, zh, ja} objects; a plain text is shown as written, in every language)
// While REVIEWS is empty, EXAMPLES are shown, each clearly marked “Example”, and no average rating is shown.
// As soon as one real review exists, the examples disappear.
(function () {
  const L = window.VBL.L;
  const REVIEWS = [];

  // Example reviews: role, feature and text in six languages (js/lang.js).
  const EXAMPLES = [
    {stars: 5,
     role: {en: 'Solo developer · tycoon', fr: 'Développeur solo · tycoon', es: 'Desarrollador en solitario · tycoon', ru: 'Разработчик-одиночка · тайкун', zh: '独立开发者 · 大亨类', ja: '個人開発者 · タイクーン'},
     used: {en: 'Lead and delegation', fr: 'Chef et délégation', es: 'Jefe y delegación', ru: 'Руководитель и делегирование', zh: '主管与分派', ja: 'リーダーと割り振り'},
     text: {en: 'I give the mission to the lead, it splits the work between the agents and gives me a clear summary at the end. I spend my time deciding, not copying code around.',
       fr: 'Je donne la mission au chef, il répartit le travail entre les agents et me fait une synthèse claire à la fin. Je passe mon temps à décider, plus à recopier du code.',
       es: 'Le doy la misión al jefe, reparte el trabajo entre los agentes y al final me hace un resumen claro. Paso el tiempo decidiendo, no copiando código.',
       ru: 'Я даю задание руководителю, он распределяет работу между агентами и в конце присылает понятный итог. Я трачу время на решения, а не на копирование кода.',
       zh: '我把任务交给主管，他在代理之间分配工作，最后给我一份清晰的总结。我把时间花在做决定上，而不是复制粘贴代码。',
       ja: 'ミッションをリーダーに渡すと、エージェントに仕事を割り振って最後にわかりやすいまとめをくれます。コードを写す時間が、判断する時間に変わりました。'}},
    {stars: 5,
     role: {en: 'Team of 3 · simulator', fr: 'Petite équipe de 3 · simulateur', es: 'Equipo de 3 · simulador', ru: 'Команда из 3 человек · симулятор', zh: '3 人小团队 · 模拟类', ja: '3 人チーム · シミュレーター'},
     used: {en: 'Team sync', fr: 'Synchro d’équipe', es: 'Sincronización del equipo', ru: 'Командная синхронизация', zh: '团队同步', ja: 'チーム同期'},
     text: {en: 'GitHub sync and Team Create were our biggest headache. Now everyone opens the project and everything follows, even the goals and the weekly review.',
       fr: 'La synchro GitHub et Team Create, c’était notre plus gros casse-tête. Maintenant chacun ouvre le projet et tout suit, même les objectifs et le bilan de la semaine.',
       es: 'La sincronización con GitHub y Team Create era nuestro mayor quebradero de cabeza. Ahora cada uno abre el proyecto y todo se sincroniza, hasta los objetivos y el resumen semanal.',
       ru: 'Синхронизация с GitHub и Team Create были нашей главной головной болью. Теперь каждый открывает проект, и всё подтягивается само, даже цели и итоги недели.',
       zh: 'GitHub 同步和 Team Create 曾是我们最头疼的事。现在每个人打开项目，一切自动同步，连目标和每周总结都是。',
       ja: 'GitHub の同期と Team Create がいちばんの悩みでした。今は各自がプロジェクトを開くだけで、目標や週間レビューまで全部そろいます。'}},
    {stars: 4,
     role: {en: 'Developer · obby', fr: 'Développeuse · obby', es: 'Desarrolladora · obby', ru: 'Разработчица · обби', zh: '开发者 · 跑酷闯关', ja: '開発者 · アスレチック'},
     used: {en: 'Recorded Play tests', fr: 'Tests Play filmés', es: 'Pruebas Play grabadas', ru: 'Записанные Play-тесты', zh: '录像的 Play 测试', ja: '録画付き Play テスト'},
     text: {en: 'The agents really test in Studio, with real clicks, and I watch the test video in the Library. I’d just like even more camera settings.',
       fr: 'Les agents testent vraiment dans Studio, avec de vrais clics, et je regarde la vidéo du test dans la Bibliothèque. J’aimerais juste encore plus de réglages pour la caméra.',
       es: 'Los agentes prueban de verdad en Studio, con clics reales, y yo veo el vídeo de la prueba en la Biblioteca. Solo me gustaría tener aún más ajustes de cámara.',
       ru: 'Агенты действительно тестируют в Studio, настоящими кликами, а я смотрю видео теста в Библиотеке. Хотелось бы только побольше настроек камеры.',
       zh: '代理真的在 Studio 里用真实点击做测试，我在资源库里看测试视频。只希望相机设置能再多一些。',
       ja: 'エージェントが Studio で本物のクリックを使ってテストし、その動画をライブラリで見られます。カメラの設定がもう少し増えるとうれしいです。'}},
    {stars: 5,
     role: {en: 'Roblox group · 4 games', fr: 'Groupe Roblox · 4 jeux', es: 'Grupo de Roblox · 4 juegos', ru: 'Группа Roblox · 4 игры', zh: 'Roblox 群组 · 4 款游戏', ja: 'Roblox グループ · 4 ゲーム'},
     used: {en: 'All my games', fr: 'Tous mes jeux', es: 'Todos mis juegos', ru: 'Все мои игры', zh: '我的所有游戏', ja: 'すべてのゲーム'},
     text: {en: 'Seeing all our games on one page, with player reviews and a button to ask the lead why a number is dropping: we can’t do without it anymore.',
       fr: 'Voir tous nos jeux sur une seule page, avec les avis des joueurs et un bouton pour demander au chef pourquoi un chiffre baisse : on ne s’en passe plus.',
       es: 'Ver todos nuestros juegos en una sola página, con las opiniones de los jugadores y un botón para preguntarle al jefe por qué baja una cifra: ya no podemos prescindir de ello.',
       ru: 'Все наши игры на одной странице, с отзывами игроков и кнопкой, чтобы спросить руководителя, почему падает цифра: без этого мы уже не можем.',
       zh: '在一个页面上看到我们所有的游戏，有玩家评价，还有按钮可以问主管某个数字为什么下降：现在已经离不开了。',
       ja: '全ゲームを 1 ページで見られて、プレイヤーのレビューもあり、数字が下がった理由をリーダーに聞くボタンまである。もう手放せません。'}},
    {stars: 5,
     role: {en: 'Beginner · first game', fr: 'Débutant · premier jeu', es: 'Principiante · primer juego', ru: 'Новичок · первая игра', zh: '新手 · 第一款游戏', ja: '初心者 · はじめてのゲーム'},
     used: {en: 'Workshop', fr: 'Atelier', es: 'Taller', ru: 'Мастерская', zh: '工坊', ja: 'ワークショップ'},
     text: {en: 'The Workshop asks me questions before creating a model or an interface. For a beginner, it’s reassuring to see each step.',
       fr: 'L’Atelier me pose des questions avant de créer un modèle ou une interface. Pour quelqu’un qui débute, c’est rassurant de voir chaque étape.',
       es: 'El Taller me hace preguntas antes de crear un modelo o una interfaz. Para alguien que empieza, es tranquilizador ver cada paso.',
       ru: 'Мастерская задаёт мне вопросы, прежде чем создать модель или интерфейс. Новичку спокойнее, когда видишь каждый шаг.',
       zh: '工坊在制作模型或界面之前会先问我问题。对新手来说，能看到每一步很让人安心。',
       ja: 'ワークショップはモデルや UI を作る前に質問してくれます。初心者にとって、各ステップが見えるのは安心です。'}},
    {stars: 4,
     role: {en: 'Scripter · fighting game', fr: 'Scripteur · jeu de combat', es: 'Scripter · juego de lucha', ru: 'Скриптер · файтинг', zh: '脚本开发者 · 格斗游戏', ja: 'スクリプター · 対戦ゲーム'},
     used: {en: 'Local AI', fr: 'IA locale', es: 'IA local', ru: 'Локальный ИИ', zh: '本地 AI', ja: 'ローカル AI'},
     text: {en: 'I use my Claude subscription for code and the local AI for small tasks. Handy to mix both in the same team.',
       fr: 'J’utilise mon abonnement Claude pour le code et l’IA locale pour les petites tâches. Pratique de pouvoir mélanger les deux dans la même équipe.',
       es: 'Uso mi suscripción a Claude para el código y la IA local para las tareas pequeñas. Es práctico poder mezclar las dos en el mismo equipo.',
       ru: 'Подписку Claude использую для кода, а локальный ИИ — для мелких задач. Удобно смешивать их в одной команде.',
       zh: '我用 Claude 订阅写代码，用本地 AI 做小任务。能在同一个团队里混用两者很方便。',
       ja: 'コードは Claude の契約で、小さなタスクはローカル AI で。同じチームで両方を混ぜられるのが便利です。'}}];

  const T = {
    example: {en: 'Example', fr: 'Exemple', es: 'Ejemplo', ru: 'Пример', zh: '示例', ja: '例'},
    exampleReview: {en: 'Example review', fr: 'Avis d’exemple', es: 'Opinión de ejemplo', ru: 'Пример отзыва', zh: '示例评价', ja: 'レビューの例'},
    outOf: n => L({en: `${n} out of 5`, fr: `${n} sur 5`, es: `${n} de 5`, ru: `${n} из 5`, zh: `${n} 分（满分 5 分）`, ja: `5 点中 ${n} 点`}),
    count: n => L({en: `${n} review${n > 1 ? 's' : ''}`, fr: `${n} avis`, es: `${n} opinión${n > 1 ? 'es' : ''}`, ru: `Отзывов: ${n}`, zh: `${n} 条评价`, ja: `${n} 件のレビュー`}),
    early: {en: 'Early access', fr: 'Accès anticipé', es: 'Acceso anticipado', ru: 'Ранний доступ', zh: '抢先体验', ja: 'アーリーアクセス'},
    examples: {en: 'The reviews below are <b>examples</b>. Real reviews from the first creators will appear here.', fr: 'Les avis ci-dessous sont des <b>exemples</b>. Les vrais avis des premiers créateurs arriveront ici.',
      es: 'Las opiniones de abajo son <b>ejemplos</b>. Aquí aparecerán las opiniones reales de los primeros creadores.', ru: 'Отзывы ниже — <b>примеры</b>. Здесь появятся настоящие отзывы первых создателей.',
      zh: '下面的评价是<b>示例</b>。首批创作者的真实评价将显示在这里。', ja: '以下のレビューは<b>例</b>です。最初のクリエイターの本物のレビューがここに届きます。'},
    give: {en: '✍️ Leave a review', fr: '✍️ Donner mon avis', es: '✍️ Dejar mi opinión', ru: '✍️ Оставить отзыв', zh: '✍️ 写评价', ja: '✍️ レビューを書く'},
    title: {en: 'My review of VibeBlox', fr: 'Mon avis sur VibeBlox', es: 'Mi opinión sobre VibeBlox', ru: 'Мой отзыв о VibeBlox', zh: '我对 VibeBlox 的评价', ja: 'VibeBlox のレビュー'}};

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const stars = n => `<span class="stars" aria-label="${T.outOf(n)}">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const HUES = ['#f09b73', '#72d9df', '#bdafe3', '#a1c99b', '#f0c36d', '#e27a6c'];

  function card(r, i, example) {
    const who = example ? L(r.role) : r.name;
    const letter = (example ? '★' : (r.name || '?').trim()[0] || '?').toUpperCase();
    return `<figure class="card rv reveal d${i % 3}">
      ${example ? `<span class="ex">${L(T.example)}</span>` : ''}
      <div class="rtop">${stars(r.stars || 5)}${r.used ? `<span class="chip">${esc(L(r.used))}</span>` : ''}</div>
      <blockquote>${esc(L(r.text))}</blockquote>
      <figcaption><span class="av" style="background:${HUES[i % HUES.length]}">${esc(letter)}</span>
        <span><b>${esc(who)}</b>${example ? `<small>${L(T.exampleReview)}</small>` : `<small>${esc(L(r.role) || '')}${r.date ? ' · ' + esc(r.date) : ''}</small>`}</span></figcaption>
    </figure>`;
  }

  function render() {
    const box = document.querySelector('[data-reviews]');
    if (!box) return;
    const real = REVIEWS.length > 0;
    const list = real ? REVIEWS : EXAMPLES;
    const repo = (window.VB && VB.repo) || 'LefaxLay07/VibeBlox';
    const give = `https://github.com/${repo}/issues/new?title=${encodeURIComponent(L(T.title))}`;
    let summary;
    if (real) {
      const avg = REVIEWS.reduce((a, r) => a + (r.stars || 5), 0) / REVIEWS.length;
      summary = `<div class="rsum"><b>${avg.toLocaleString(window.VBL.locale, {maximumFractionDigits: 1})}</b>${stars(Math.round(avg))}<span>${T.count(REVIEWS.length)}</span></div>`;
    } else {
      summary = `<div class="rsum early"><span class="chip hot">${L(T.early)}</span><span>${L(T.examples)}</span></div>`;
    }
    box.innerHTML = `${summary}<div class="reviews">${list.map((r, i) => card(r, i, !real)).join('')}</div>
      <p class="rgive"><a class="btn" href="${give}" target="_blank" rel="noopener">${L(T.give)}</a></p>`;
    box.querySelectorAll('.reveal').forEach(el => requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 60)));
  }

  render();
  window.VBReviews = {REVIEWS};
})();
