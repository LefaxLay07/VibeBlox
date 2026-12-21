// Plans and prices: the one place to change them. `once` is the lifetime license, `monthly` the subscription.
// Payment is not open yet: paid buttons explain it and lead to the free trial. Texts in six languages (js/lang.js).
(function () {
  const {L, euro, bigEuro} = window.VBL;
  const PLANS = [
    {id: 'essai', icon: '🧪', once: 0, monthly: 0, free: true,
     name: {en: 'Trial', fr: 'Essai', es: 'Prueba', ru: 'Пробный', zh: '试用', ja: '体験版'},
     for: {en: 'To try VibeBlox on your own project.', fr: 'Pour découvrir VibeBlox sur ton propre projet.', es: 'Para descubrir VibeBlox con tu propio proyecto.',
       ru: 'Чтобы попробовать VibeBlox на своём проекте.', zh: '在你自己的项目上体验 VibeBlox。', ja: '自分のプロジェクトで VibeBlox を試すために。'},
     note: {en: '14 days, no credit card', fr: '14 jours, sans carte bancaire', es: '14 días, sin tarjeta', ru: '14 дней, без банковской карты', zh: '14 天，无需银行卡', ja: '14 日間、クレジットカード不要'},
     cta: {en: 'Start the trial', fr: 'Commencer l’essai', es: 'Empezar la prueba', ru: 'Начать пробный период', zh: '开始试用', ja: '体験を始める'},
     list: [
       {en: '<b>Everything in Creator for 14 days, except:</b>', fr: '<b>Tout Créateur pendant 14 jours, sauf :</b>', es: '<b>Todo lo de Creador durante 14 días, salvo:</b>', ru: '<b>Всё из «Создателя» на 14 дней, кроме:</b>', zh: '<b>14 天内享有创作者全部功能，除了：</b>', ja: '<b>14 日間クリエイターのすべて。ただし：</b>'},
       {en: '1 project, 2 agents at once', fr: '1 projet, 2 agents en même temps', es: '1 proyecto, 2 agentes a la vez', ru: '1 проект, 2 агента одновременно', zh: '1 个项目，同时 2 个代理', ja: 'プロジェクト 1 つ、同時に 2 エージェント'},
       {en: 'Lead, Workshop, Blender, recorded Play tests, full My game: all there', fr: 'Chef, Atelier, Blender, tests Play filmés, Mon jeu complet : tout y est', es: 'Jefe, Taller, Blender, pruebas Play grabadas, Mi juego completo: todo incluido', ru: 'Руководитель, Мастерская, Blender, Play-тесты с видео, полная «Моя игра»: всё есть', zh: '主管、工坊、Blender、录像的 Play 测试、完整的“我的游戏”：全都有', ja: 'リーダー、ワークショップ、Blender、録画付き Play テスト、マイゲーム全機能：すべて使えます'},
       {en: 'Your projects and settings kept if you continue', fr: 'Tes projets et réglages gardés si tu continues', es: 'Tus proyectos y ajustes se conservan si continúas', ru: 'Проекты и настройки сохраняются, если продолжишь', zh: '继续使用时保留你的项目和设置', ja: '続ける場合はプロジェクトと設定をそのまま'}]},
    {id: 'createur', icon: '🧱', once: 49, monthly: 9.99,
     name: {en: 'Creator', fr: 'Créateur', es: 'Creador', ru: 'Создатель', zh: '创作者', ja: 'クリエイター'},
     for: {en: 'For a solo developer who wants to go much faster.', fr: 'Pour un développeur seul qui veut aller beaucoup plus vite.', es: 'Para un desarrollador en solitario que quiere ir mucho más rápido.',
       ru: 'Для разработчика-одиночки, который хочет двигаться гораздо быстрее.', zh: '给想大幅提速的独立开发者。', ja: 'もっと速く進みたい個人開発者に。'},
     cta: {en: 'Choose Creator', fr: 'Choisir Créateur', es: 'Elegir Creador', ru: 'Выбрать «Создатель»', zh: '选择创作者', ja: 'クリエイターを選ぶ'},
     list: [
       {en: '<b>Everything in the Trial, with no time limit:</b>', fr: '<b>Tout l’Essai, sans limite de temps :</b>', es: '<b>Todo lo de Prueba, sin límite de tiempo:</b>', ru: '<b>Всё из «Пробного», без ограничения по времени:</b>', zh: '<b>包含试用版全部功能，不限时间：</b>', ja: '<b>体験版のすべてを期限なしで：</b>'},
       {en: 'Unlimited projects, 6 agents at once', fr: 'Projets illimités, 6 agents en même temps', es: 'Proyectos ilimitados, 6 agentes a la vez', ru: 'Неограниченно проектов, 6 агентов одновременно', zh: '项目不限，同时 6 个代理', ja: 'プロジェクト無制限、同時に 6 エージェント'},
       {en: 'Lead who delegates, customizable HQ', fr: 'Chef qui délègue, QG personnalisable', es: 'Jefe que delega, cuartel personalizable', ru: 'Руководитель распределяет задачи, штаб можно настроить', zh: '会分派任务的主管，可自定义的总部', ja: '仕事を割り振るリーダー、カスタマイズできる本部'},
       {en: 'Unlimited Workshop, full Library, Blender', fr: 'Atelier illimité, Bibliothèque complète, Blender', es: 'Taller ilimitado, Biblioteca completa, Blender', ru: 'Безлимитная Мастерская, полная Библиотека, Blender', zh: '工坊不限量、完整资源库、Blender', ja: 'ワークショップ無制限、ライブラリ全機能、Blender'},
       {en: 'Unlimited, recorded Play tests', fr: 'Tests Play illimités et filmés', es: 'Pruebas Play ilimitadas y grabadas', ru: 'Безлимитные Play-тесты с видеозаписью', zh: 'Play 测试不限次数且录像', ja: 'Play テスト無制限・録画付き'},
       {en: 'Full My game over 90 days, “Why?” to the lead', fr: 'Mon jeu complet sur 90 jours, « Pourquoi ? » au chef', es: 'Mi juego completo en 90 días, «¿Por qué?» al jefe', ru: 'Полная «Моя игра» за 90 дней, «Почему?» руководителю', zh: '完整的“我的游戏”（90 天），向主管问“为什么？”', ja: 'マイゲーム全機能（90 日）、リーダーへの「なぜ？」'},
       {en: 'Graphify, Notes, Fast dictation', fr: 'Graphify, Notes, dictée Rapide', es: 'Graphify, Notas, dictado Rápido', ru: 'Graphify, Заметки, быстрая диктовка', zh: 'Graphify、笔记、快速听写', ja: 'Graphify、ノート、高速音声入力'}]},
    {id: 'studio', icon: '🏢', best: true, once: 119, monthly: 24.99,
     name: {en: 'Studio', fr: 'Studio', es: 'Studio', ru: 'Студия', zh: '工作室', ja: 'スタジオ'},
     for: {en: 'For a small team that ships and tracks several games.', fr: 'Pour une petite équipe qui publie et suit plusieurs jeux.', es: 'Para un equipo pequeño que publica y sigue varios juegos.',
       ru: 'Для небольшой команды, которая выпускает и ведёт несколько игр.', zh: '给发布并运营多款游戏的小团队。', ja: '複数のゲームを公開・運営する小さなチームに。'},
     cta: {en: 'Choose Studio', fr: 'Choisir Studio', es: 'Elegir Studio', ru: 'Выбрать «Студию»', zh: '选择工作室', ja: 'スタジオを選ぶ'},
     list: [
       {en: '<b>Everything in Creator, plus:</b>', fr: '<b>Tout Créateur, plus :</b>', es: '<b>Todo lo de Creador, y además:</b>', ru: '<b>Всё из «Создателя», плюс:</b>', zh: '<b>包含创作者全部功能，另加：</b>', ja: '<b>クリエイターのすべてに加えて：</b>'},
       {en: '15 agents at once', fr: '15 agents en même temps', es: '15 agentes a la vez', ru: '15 агентов одновременно', zh: '同时 15 个代理', ja: '同時に 15 エージェント'},
       {en: 'Accurate dictation (long sentences, English words)', fr: 'Dictée Précis (phrases longues, mots anglais)', es: 'Dictado Preciso (frases largas, palabras en inglés)', ru: 'Точная диктовка (длинные фразы, английские слова)', zh: '精准听写（长句、英文单词）', ja: '高精度の音声入力（長い文、英単語）'},
       {en: 'Test game → Online game: compare, publish, roll back', fr: 'Jeu de test → jeu Online : comparer, publier, revenir en arrière', es: 'Juego de prueba → juego Online: comparar, publicar, volver atrás', ru: 'Тестовая игра → онлайн-игра: сравнение, публикация, откат', zh: '测试游戏 → 正式游戏：对比、发布、回滚', ja: 'テスト用ゲーム → 本番ゲーム：比較、公開、ロールバック'},
       {en: 'Team sync (GitHub, Team Create)', fr: 'Synchro d’équipe (GitHub, Team Create)', es: 'Sincronización del equipo (GitHub, Team Create)', ru: 'Командная синхронизация (GitHub, Team Create)', zh: '团队同步（GitHub、Team Create）', ja: 'チーム同期（GitHub、Team Create）'},
       {en: 'My games, lifetime history, competitors', fr: 'Tous mes jeux, depuis le début, concurrents', es: 'Todos mis juegos, desde el principio, competidores', ru: 'Все мои игры, вся история, конкуренты', zh: '我的所有游戏，完整历史，竞品', ja: 'すべてのゲーム、全期間、競合'},
       {en: 'Shared goals and weekly review', fr: 'Objectifs et bilan de la semaine partagés', es: 'Objetivos y resumen semanal compartidos', ru: 'Общие цели и итоги недели', zh: '共享的目标和每周总结', ja: '共有の目標と週間レビュー'},
       {en: 'Phone app', fr: 'Appli téléphone', es: 'App para el móvil', ru: 'Приложение для телефона', zh: '手机应用', ja: 'スマホアプリ'},
       {en: 'Discord announcements (1 server), image batches', fr: 'Annonces Discord (1 serveur), lots d’images', es: 'Anuncios de Discord (1 servidor), lotes de imágenes', ru: 'Анонсы в Discord (1 сервер), пакеты изображений', zh: 'Discord 公告（1 个服务器）、批量出图', ja: 'Discord 告知（1 サーバー）、画像の一括生成'}]},
    {id: 'groupe', icon: '👑', once: 249, monthly: 44.99,
     name: {en: 'Group', fr: 'Groupe', es: 'Grupo', ru: 'Группа', zh: '群组', ja: 'グループ'},
     for: {en: 'For a Roblox group with several games and a community.', fr: 'Pour un groupe Roblox avec plusieurs jeux et une communauté.', es: 'Para un grupo de Roblox con varios juegos y una comunidad.',
       ru: 'Для группы Roblox с несколькими играми и сообществом.', zh: '给拥有多款游戏和社区的 Roblox 群组。', ja: '複数のゲームとコミュニティを持つ Roblox グループに。'},
     cta: {en: 'Choose Group', fr: 'Choisir Groupe', es: 'Elegir Grupo', ru: 'Выбрать «Группу»', zh: '选择群组', ja: 'グループを選ぶ'},
     list: [
       {en: '<b>Everything in Studio, plus:</b>', fr: '<b>Tout Studio, plus :</b>', es: '<b>Todo lo de Studio, y además:</b>', ru: '<b>Всё из «Студии», плюс:</b>', zh: '<b>包含工作室全部功能，另加：</b>', ja: '<b>スタジオのすべてに加えて：</b>'},
       {en: 'Unlimited agents', fr: 'Agents illimités', es: 'Agentes ilimitados', ru: 'Неограниченно агентов', zh: '代理不限', ja: 'エージェント無制限'},
       {en: 'Unlimited Discord servers and Discord agent', fr: 'Serveurs Discord illimités et agent Discord', es: 'Servidores de Discord ilimitados y agente de Discord', ru: 'Неограниченно серверов Discord и Discord-агент', zh: 'Discord 服务器不限，Discord 代理', ja: 'Discord サーバー無制限と Discord エージェント'},
       {en: 'Offline history of your stats', fr: 'Historique hors ligne de tes statistiques', es: 'Historial sin conexión de tus estadísticas', ru: 'Офлайн-история статистики', zh: '离线保存的数据历史', ja: '統計のオフライン履歴'},
       {en: 'Several live readers on the same game', fr: 'Plusieurs lecteurs en temps réel sur le même jeu', es: 'Varios lectores en tiempo real del mismo juego', ru: 'Несколько читателей в реальном времени для одной игры', zh: '同一游戏可有多个实时读取者', ja: '同じゲームを複数人でリアルタイムに読み取り'},
       {en: 'Invoice in the group’s name, priority support', fr: 'Facture au nom du groupe, support prioritaire', es: 'Factura a nombre del grupo, soporte prioritario', ru: 'Счёт на имя группы, приоритетная поддержка', zh: '以群组名义开票、优先支持', ja: 'グループ名義の請求書、優先サポート'},
       {en: 'Early access to new features', fr: 'Nouveautés en avant-première', es: 'Novedades en primicia', ru: 'Ранний доступ к новинкам', zh: '抢先体验新功能', ja: '新機能を先行体験'}]}];

  // Comparison table: [label, trial, creator, studio, group]; true, false, or a short text. A text alone is a group title.
  // Each plan has everything of the one before it (ABONNEMENTS.md at the root of the project).
  const NO = {en: 'No', fr: 'Non', es: 'No', ru: 'Нет', zh: '否', ja: 'なし'};
  const NO_AI = () => `<span class="no">${L(NO)}</span>`;
  const UNL = {en: 'Unlimited', fr: 'Illimité', es: 'Ilimitado', ru: 'Без ограничений', zh: '不限', ja: '無制限'};
  const UNLS = {en: 'Unlimited', fr: 'Illimités', es: 'Ilimitadas', ru: 'Без ограничений', zh: '不限', ja: '無制限'};
  const CUSTOM = {en: 'Customizable', fr: 'Personnalisable', es: 'Personalizable', ru: 'Настраиваемый', zh: '可自定义', ja: 'カスタマイズ可'};
  const FAST = {en: 'Fast', fr: 'Rapide', es: 'Rápido', ru: 'Быстрая', zh: '快速', ja: '高速'};
  const BOTH = {en: 'Fast + Accurate', fr: 'Rapide + Précis', es: 'Rápido + Preciso', ru: 'Быстрая + точная', zh: '快速 + 精准', ja: '高速 + 高精度'};
  const FULL = {en: 'Full', fr: 'Complète', es: 'Completa', ru: 'Полная', zh: '完整', ja: 'すべて'};
  const SINCE = {en: 'Since the start', fr: 'Depuis le début', es: 'Desde el principio', ru: 'С самого начала', zh: '全部历史', ja: '全期間'};
  const NOLIM = {en: 'No limit', fr: 'Sans limite', es: 'Sin límite', ru: 'Без ограничений', zh: '不限时', ja: '無期限'};
  const D90 = {en: '90 days', fr: '90 jours', es: '90 días', ru: '90 дней', zh: '90 天', ja: '90 日'};
  const EMAIL = {en: 'E-mail', fr: 'E-mail', es: 'E-mail', ru: 'E-mail', zh: '邮件', ja: 'メール'};
  const COMPARE = [
    {en: 'Artificial intelligence', fr: 'Intelligence artificielle', es: 'Inteligencia artificial', ru: 'Искусственный интеллект', zh: '人工智能', ja: '人工知能'},
    [{en: 'AI provided by VibeBlox', fr: 'IA fournie par VibeBlox', es: 'IA incluida por VibeBlox', ru: 'ИИ от VibeBlox', zh: 'VibeBlox 提供的 AI', ja: 'VibeBlox が提供する AI'}, NO_AI, NO_AI, NO_AI, NO_AI],
    [{en: 'With your Claude (Claude Code) or ChatGPT (Codex) subscription', fr: 'Avec ton abonnement Claude (Claude Code) ou ChatGPT (Codex)', es: 'Con tu suscripción a Claude (Claude Code) o ChatGPT (Codex)', ru: 'С твоей подпиской Claude (Claude Code) или ChatGPT (Codex)', zh: '使用你的 Claude（Claude Code）或 ChatGPT（Codex）订阅', ja: 'あなたの Claude（Claude Code）または ChatGPT（Codex）の契約で'}, true, true, true, true],
    [{en: 'Free local AI on your graphics card', fr: 'IA locale gratuite sur ta carte graphique', es: 'IA local gratuita en tu tarjeta gráfica', ru: 'Бесплатный локальный ИИ на твоей видеокарте', zh: '在你显卡上运行的免费本地 AI', ja: 'グラフィックカードで動く無料のローカル AI'}, true, true, true, true],
    {en: 'Your team of agents', fr: 'Ton équipe d’agents', es: 'Tu equipo de agentes', ru: 'Твоя команда агентов', zh: '你的代理团队', ja: 'エージェントのチーム'},
    [{en: 'Agents at once, all projects together', fr: 'Agents en même temps, tous projets confondus', es: 'Agentes a la vez, sumando todos los proyectos', ru: 'Агентов одновременно, во всех проектах вместе', zh: '同时运行的代理（所有项目合计）', ja: '同時に動くエージェント（全プロジェクト合計）'}, '2', '6', '15', UNL],
    [{en: 'Open projects', fr: 'Projets ouverts', es: 'Proyectos abiertos', ru: 'Открытых проектов', zh: '同时打开的项目', ja: '開けるプロジェクト'}, '1', UNL, UNL, UNL],
    [{en: 'Conversation, multiple-choice questions, single-agent mode', fr: 'Conversation, questions à choix, mode agent unique', es: 'Conversación, preguntas de opción múltiple, modo de agente único', ru: 'Разговор, вопросы с вариантами, режим одного агента', zh: '对话、选择题、单代理模式', ja: '会話、選択式の質問、単独エージェントモード'}, true, true, true, true],
    [{en: 'Lead who delegates, summary, profiles and teams', fr: 'Chef qui délègue, synthèse, profils et pôles', es: 'Jefe que delega, resumen, perfiles y equipos', ru: 'Руководитель, итоги, профили и отделы', zh: '分派任务的主管、总结、档案与小组', ja: '割り振るリーダー、まとめ、プロフィールとチーム'}, true, true, true, true],
    [{en: '3D HQ', fr: 'QG 3D', es: 'Cuartel 3D', ru: '3D-штаб', zh: '3D 总部', ja: '3D 本部'}, CUSTOM, CUSTOM, CUSTOM, CUSTOM],
    [{en: 'Voice dictation', fr: 'Dictée vocale', es: 'Dictado por voz', ru: 'Голосовая диктовка', zh: '语音听写', ja: '音声入力'}, FAST, FAST, BOTH, BOTH],
    'Studio',
    [{en: 'Plugin, built-in file sync (no Rojo), Run tests', fr: 'Plugin, synchro des fichiers intégrée (sans Rojo), tests Run', es: 'Plugin, sincronización de archivos integrada (sin Rojo), pruebas Run', ru: 'Плагин, встроенная синхронизация файлов (без Rojo), Run-тесты', zh: '插件、内置文件同步（无需 Rojo）、Run 测试', ja: 'プラグイン、内蔵のファイル同期（Rojo 不要）、Run テスト'}, true, true, true, true],
    [{en: 'Play tests like a player', fr: 'Tests Play comme un joueur', es: 'Pruebas Play como un jugador', ru: 'Play-тесты как игрок', zh: '像玩家一样的 Play 测试', ja: 'プレイヤーのような Play テスト'}, UNLS, UNLS, UNLS, UNLS],
    [{en: 'Test videos', fr: 'Vidéos des tests', es: 'Vídeos de las pruebas', ru: 'Видео тестов', zh: '测试视频', ja: 'テスト動画'}, true, true, true, true],
    [{en: 'One Studio shared by the team (queue)', fr: 'Un Studio partagé par l’équipe (file d’attente)', es: 'Un Studio compartido por el equipo (cola)', ru: 'Один Studio на всю команду (очередь)', zh: '团队共用一个 Studio（排队）', ja: 'チームで共有する Studio（順番待ち）'}, false, false, true, true],
    {en: 'Publish', fr: 'Publier', es: 'Publicar', ru: 'Публикация', zh: '发布', ja: '公開'},
    [{en: 'Test game and Online game: compare, check, publish, roll back', fr: 'Jeu de test et jeu Online : comparer, vérifier, publier, revenir en arrière', es: 'Juego de prueba y juego Online: comparar, verificar, publicar, volver atrás', ru: 'Тестовая и онлайн-игра: сравнение, проверка, публикация, откат', zh: '测试游戏与正式游戏：对比、检查、发布、回滚', ja: 'テスト用と本番のゲーム：比較、チェック、公開、ロールバック'}, false, false, true, true],
    {en: 'Create', fr: 'Créer', es: 'Crear', ru: 'Создание', zh: '创作', ja: '制作'},
    [{en: 'Roblox trends, niches and game ideas (with your own AI)', fr: 'Tendances Roblox, niches et idées de jeu (avec ton IA)', es: 'Tendencias de Roblox, nichos e ideas de juego (con tu IA)', ru: 'Тренды Roblox, ниши и идеи для игр (с твоим ИИ)', zh: 'Roblox 趋势、细分领域和游戏创意（使用你自己的 AI）', ja: 'Roblox のトレンド、ニッチ、ゲームのアイデア（自分の AI を使用）'}, true, true, true, true],
    [{en: 'Workshop: images, 3D, interfaces, sounds', fr: 'Atelier : images, 3D, interfaces, sons', es: 'Taller: imágenes, 3D, interfaces, sonidos', ru: 'Мастерская: изображения, 3D, интерфейсы, звуки', zh: '工坊：图片、3D、界面、音效', ja: 'ワークショップ：画像、3D、UI、サウンド'}, UNL, UNL, UNL, UNL],
    [{en: 'Library', fr: 'Bibliothèque', es: 'Biblioteca', ru: 'Библиотека', zh: '资源库', ja: 'ライブラリ'}, FULL, FULL, FULL, FULL],
    [{en: '3D models in Blender, interface lab', fr: 'Modèles 3D dans Blender, labo d’interfaces', es: 'Modelos 3D en Blender, laboratorio de interfaces', ru: '3D-модели в Blender, лаборатория интерфейсов', zh: 'Blender 3D 模型、界面实验室', ja: 'Blender の 3D モデル、UI ラボ'}, true, true, true, true],
    [{en: 'Graphify, Notes (Obsidian), Luau checks', fr: 'Graphify, Notes (Obsidian), vérification Luau', es: 'Graphify, Notas (Obsidian), verificación Luau', ru: 'Graphify, Заметки (Obsidian), проверка Luau', zh: 'Graphify、笔记（Obsidian）、Luau 检查', ja: 'Graphify、メモ（Obsidian）、Luau チェック'}, true, true, true, true],
    [{en: 'Image batches in the style of similar games', fr: 'Lots d’images dans le style des jeux proches', es: 'Lotes de imágenes al estilo de juegos similares', ru: 'Пакеты изображений в стиле похожих игр', zh: '按相似游戏风格批量出图', ja: '似たゲームのスタイルで画像を一括生成'}, false, false, true, true],
    {en: 'Track your games', fr: 'Suivre tes jeux', es: 'Seguir tus juegos', ru: 'Отслеживание игр', zh: '跟踪你的游戏', ja: 'ゲームを追う'},
    [{en: 'My game: longest period', fr: 'Mon jeu : période la plus longue', es: 'Mi juego: periodo más largo', ru: 'Моя игра: самый длинный период', zh: '我的游戏：最长时间范围', ja: 'マイゲーム：最長の期間'}, D90, D90, SINCE, SINCE],
    [{en: 'Full My game and “Why?” to the lead', fr: 'Mon jeu complet et « Pourquoi ? » au chef', es: 'Mi juego completo y «¿Por qué?» al jefe', ru: 'Полная «Моя игра» и «Почему?» руководителю', zh: '完整的“我的游戏”及向主管问“为什么？”', ja: 'マイゲーム全機能とリーダーへの「なぜ？」'}, true, true, true, true],
    [{en: 'My games, sorted reviews, money earned, competitors', fr: 'Tous mes jeux, avis triés, argent gagné, concurrents', es: 'Todos mis juegos, opiniones ordenadas, dinero ganado, competidores', ru: 'Все мои игры, разобранные отзывы, заработок, конкуренты', zh: '我的所有游戏、评价分类、收入、竞品', ja: 'すべてのゲーム、整理されたレビュー、収益、競合'}, false, false, true, true],
    [{en: 'Shared goals and weekly review', fr: 'Objectifs et bilan de la semaine partagés', es: 'Objetivos y resumen semanal compartidos', ru: 'Общие цели и итоги недели', zh: '共享的目标和每周总结', ja: '共有の目標と週間レビュー'}, false, false, true, true],
    [{en: 'Offline history, several live readers', fr: 'Historique hors ligne, plusieurs lecteurs en temps réel', es: 'Historial sin conexión, varios lectores en tiempo real', ru: 'История без подключения, несколько читателей в реальном времени', zh: '离线历史，多个实时读取者', ja: 'オフライン履歴、複数のリアルタイム読み取り'}, false, false, false, true],
    {en: 'Working together', fr: 'Travailler à plusieurs', es: 'Trabajar en equipo', ru: 'Работа вместе', zh: '多人协作', ja: 'みんなで作る'},
    [{en: 'GitHub team sync, Team Create', fr: 'Synchro d’équipe GitHub, Team Create', es: 'Sincronización del equipo con GitHub, Team Create', ru: 'Синхронизация команды через GitHub, Team Create', zh: 'GitHub 团队同步、Team Create', ja: 'GitHub のチーム同期、Team Create'}, false, false, true, true],
    [{en: 'Phone app: tasks, answers, stats', fr: 'Appli téléphone : tâches, réponses, statistiques', es: 'App para el móvil: tareas, respuestas, estadísticas', ru: 'Приложение для телефона: задачи, ответы, статистика', zh: '手机应用：任务、回复、数据', ja: 'スマホアプリ：タスク、返信、統計'}, false, false, true, true],
    [{en: 'Approved Discord announcements', fr: 'Annonces Discord validées', es: 'Anuncios de Discord aprobados', ru: 'Анонсы в Discord с одобрением', zh: '经审核的 Discord 公告', ja: '承認制の Discord 告知'}, false, false, {en: '1 server', fr: '1 serveur', es: '1 servidor', ru: '1 сервер', zh: '1 个服务器', ja: '1 サーバー'}, UNL],
    {en: 'The rest', fr: 'Le reste', es: 'El resto', ru: 'Остальное', zh: '其他', ja: 'その他'},
    [{en: 'How long', fr: 'Durée', es: 'Duración', ru: 'Срок', zh: '使用期限', ja: '利用期間'}, {en: '14 days', fr: '14 jours', es: '14 días', ru: '14 дней', zh: '14 天', ja: '14 日'}, NOLIM, NOLIM, NOLIM],
    [{en: 'Six languages, text size, docked or separate panels', fr: 'Six langues, taille du texte, panneaux ancrés ou détachés', es: 'Seis idiomas, tamaño del texto, paneles acoplados o separados', ru: 'Шесть языков, размер текста, закреплённые или отдельные панели', zh: '六种语言、文字大小、停靠或独立面板', ja: '6 言語、文字サイズ、ドッキング・分離できるパネル'}, true, true, true, true],
    [{en: 'Main color, background tint, glass, color per project', fr: 'Couleur principale, teinte du fond, verre, couleur par projet', es: 'Color principal, tono del fondo, cristal, color por proyecto', ru: 'Основной цвет, оттенок фона, стекло, цвет проекта', zh: '主色、背景色调、玻璃效果、按项目配色', ja: 'メインカラー、背景の色合い、ガラス、プロジェクトごとの色'}, true, true, true, true],
    [{en: 'One-click updates', fr: 'Mises à jour en un clic', es: 'Actualizaciones con un clic', ru: 'Обновления в один клик', zh: '一键更新', ja: 'ワンクリック更新'}, true, true, true, true],
    [{en: 'Support', fr: 'Support', es: 'Soporte', ru: 'Поддержка', zh: '支持', ja: 'サポート'}, EMAIL, EMAIL, EMAIL, {en: 'Priority', fr: 'Prioritaire', es: 'Prioritario', ru: 'Приоритетная', zh: '优先', ja: '優先'}],
    [{en: 'Invoice in the group’s name, early access', fr: 'Facture au nom du groupe, avant-première', es: 'Factura a nombre del grupo, primicias', ru: 'Счёт на имя группы, ранний доступ', zh: '以群组名义开票、抢先体验', ja: 'グループ名義の請求書、先行体験'}, false, false, false, true]];

  const T = {
    once: {en: 'one-time', fr: 'une fois', es: 'pago único', ru: 'один раз', zh: '一次性', ja: '買い切り'},
    month: {en: '/ month', fr: '/ mois', es: '/ mes', ru: '/ мес.', zh: '/ 月', ja: '/ 月'},
    perMonth: {en: 'per month', fr: 'par mois', es: 'al mes', ru: 'в месяц', zh: '每月', ja: '月額'},
    lifetime: {en: 'Lifetime license · updates included', fr: 'Accès permanent · mises à jour incluses', es: 'Acceso permanente · actualizaciones incluidas', ru: 'Бессрочный доступ · обновления включены', zh: '永久授权 · 含更新', ja: '永久ライセンス · アップデート込み'},
    noCommit: p => L({en: `No commitment · or ${p} one-time`, fr: `Sans engagement · ou ${p} une fois`, es: `Sin permanencia · o ${p} pago único`, ru: `Без обязательств · или ${p} один раз`, zh: `随时可取消 · 或一次性 ${p}`, ja: `縛りなし · または買い切り ${p}`}),
    best: {en: 'Most popular', fr: 'Le plus choisi', es: 'El más elegido', ru: 'Самый популярный', zh: '最受欢迎', ja: 'いちばん人気'},
    noAi: {en: '🔌 AI not included · your subscriptions', fr: '🔌 IA non incluse · tes abonnements', es: '🔌 IA no incluida · tus suscripciones', ru: '🔌 ИИ не входит · твои подписки', zh: '🔌 不含 AI · 用你自己的订阅', ja: '🔌 AI は含まれません · あなたの契約で'},
    free: {en: 'Free', fr: 'Gratuit', es: 'Gratis', ru: 'Бесплатно', zh: '免费', ja: '無料'},
    included: {en: 'included', fr: 'inclus', es: 'incluido', ru: 'входит', zh: '包含', ja: '含まれる'},
    excluded: {en: 'not included', fr: 'non inclus', es: 'no incluido', ru: 'не входит', zh: '不包含', ja: '含まれない'},
    inPlan: {en: 'Included', fr: 'Inclus', es: 'Incluido', ru: 'Что входит', zh: '包含内容', ja: '内容'},
    shown: {en: 'Plan shown', fr: 'Formule affichée', es: 'Plan mostrado', ru: 'Показанный тариф', zh: '显示的方案', ja: '表示中のプラン'},
    modal: {en: 'Payment opens very soon. Reminder: this price includes no AI, your agents use your own Claude or ChatGPT subscription, or the free local AI. In the meantime, VibeBlox is in <b style="color:var(--text)">free early access</b>: download it, every feature is there.',
      fr: 'Le paiement ouvre très bientôt. Rappel : ce prix ne comprend aucune IA, tes agents utilisent ton propre abonnement Claude ou ChatGPT, ou l’IA locale gratuite. En attendant, VibeBlox est en <b style="color:var(--text)">accès anticipé gratuit</b> : télécharge-le, toutes les fonctions sont là.',
      es: 'El pago se abre muy pronto. Recuerda: este precio no incluye ninguna IA; tus agentes usan tu propia suscripción a Claude o a ChatGPT, o la IA local gratuita. Mientras tanto, VibeBlox está en <b style="color:var(--text)">acceso anticipado gratuito</b>: descárgalo, todas las funciones están ahí.',
      ru: 'Оплата откроется совсем скоро. Напоминаем: в эту цену не входит ИИ, агенты используют твою собственную подписку Claude или ChatGPT либо бесплатный локальный ИИ. А пока VibeBlox в <b style="color:var(--text)">бесплатном раннем доступе</b>: скачивай, все функции уже на месте.',
      zh: '付费功能即将开放。提醒：此价格不含任何 AI，你的代理使用你自己的 Claude 或 ChatGPT 订阅，或免费的本地 AI。在此之前，VibeBlox 处于<b style="color:var(--text)">免费抢先体验</b>阶段：下载即可使用全部功能。',
      ja: 'お支払いはまもなく開始します。この価格に AI は含まれず、エージェントはあなた自身の Claude / ChatGPT の契約か無料のローカル AI を使います。それまでは VibeBlox は<b style="color:var(--text)">無料のアーリーアクセス</b>中です。ダウンロードすれば全機能を使えます。'},
    later: {en: 'When payment opens, you’ll choose your plan right in Settings, without reinstalling: your projects, agents and settings stay.',
      fr: 'Quand le paiement ouvrira, tu choisiras ta formule directement dans Paramètres, sans réinstaller : tes projets, tes agents et tes réglages restent.',
      es: 'Cuando se abra el pago, elegirás tu plan directamente en Ajustes, sin reinstalar: tus proyectos, agentes y ajustes se mantienen.',
      ru: 'Когда откроется оплата, ты выберешь тариф прямо в Настройках, без переустановки: проекты, агенты и настройки останутся.',
      zh: '付费开放后，你可以直接在设置中选择方案，无需重新安装：项目、代理和设置都会保留。',
      ja: 'お支払い開始後は、再インストールせずに設定から直接プランを選べます。プロジェクト、エージェント、設定はそのままです。'},
    dlFree: {en: 'Download for free', fr: 'Télécharger gratuitement', es: 'Descargar gratis', ru: 'Скачать бесплатно', zh: '免费下载', ja: '無料でダウンロード'},
    direct: {en: 'Direct link (3 KB)', fr: 'Lien direct (3 Ko)', es: 'Enlace directo (3 KB)', ru: 'Прямая ссылка (3 КБ)', zh: '直接链接（3 KB）', ja: '直接リンク（3 KB）'}};

  let mode = 'monthly';
  const short = p => p.free ? L(T.free) : mode === 'once' ? `${euro(p.once)} ${L(T.once)}` : `${euro(p.monthly)} ${L(T.month)}`;

  function priceHTML(p) {
    if (p.free) return `<div class="price"><b>${bigEuro(0)}</b></div><div class="price-note">${L(p.note)}</div>`;
    const v = mode === 'once' ? p.once : p.monthly;
    const unit = mode === 'once' ? L(T.once) : L(T.month);
    const note = mode === 'once' ? L(T.lifetime) : T.noCommit(euro(p.once));
    return `<div class="price"><b class="swap">${bigEuro(v)}</b><span>${unit}</span></div><div class="price-note">${note}</div>`;
  }

  function planHTML(p, i) {
    return `<div class="card plan spot reveal d${i} ${p.best ? 'best' : ''}">
      ${p.best ? `<span class="ribbon">${L(T.best)}</span>` : ''}
      <h3><span>${p.icon}</span>${L(p.name)}</h3>
      <div class="for">${L(p.for)}</div>
      <div data-price="${p.id}">${priceHTML(p)}</div>
      <div class="ai">${L(T.noAi)}</div>
      <ul>${p.list.map(x => L(x)).map(x => `<li class="${x.startsWith('<b>') ? 'head' : ''}">${x}</li>`).join('')}</ul>
      ${p.free ? `<a class="btn ${p.best ? 'primary' : ''}" href="download.html">${L(p.cta)}</a>`
               : `<button class="btn ${p.best ? 'primary' : ''}" data-buy="${p.id}">${L(p.cta)}</button>`}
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
      document.querySelectorAll(`[data-cmp-price="${p.id}"]`).forEach(el => { el.textContent = short(p); });
    }
  }

  function renderCompare() {
    const box = document.querySelector('[data-compare]');
    if (!box) return;
    const cell = (v, i) => {
      const cls = `pc p${i}${PLANS[i].best ? ' hl' : ''}`;
      if (typeof v === 'function') v = v();
      const html = v === true ? `<span class="y" aria-label="${L(T.included)}">✓</span>` : v === false ? `<span class="n" aria-label="${L(T.excluded)}"></span>`
        : `<span class="txt">${L(v)}</span>`;
      return `<td class="${cls}">${typeof v === 'string' && v.startsWith('<') ? v : html}</td>`;
    };
    const head = (p, i) => `<th class="pc p${i}${p.best ? ' hl' : ''}" scope="col"><b>${L(p.name)}</b><span data-cmp-price="${p.id}">${short(p)}</span></th>`;
    box.innerHTML = `<div class="cmp">
      <div class="cmp-pick" role="tablist" aria-label="${L(T.shown)}">${PLANS.map((p, i) => `<button data-show="${i}" class="${p.best ? 'on' : ''}">${L(p.name)}</button>`).join('')}</div>
      <div class="tablewrap card"><table class="compare" data-show="${PLANS.findIndex(p => p.best)}">
      <colgroup><col class="label">${PLANS.map((p, i) => `<col class="pc p${i}">`).join('')}</colgroup>
      <thead><tr><th scope="col">${L(T.inPlan)}</th>${PLANS.map(head).join('')}</tr></thead>
      <tbody>${COMPARE.map(r => !Array.isArray(r) ? `<tr class="group"><td colspan="${PLANS.length + 1}">${L(r)}</td></tr>`
        : `<tr><td>${L(r[0])}</td>${r.slice(1).map(cell).join('')}</tr>`).join('')}</tbody></table></div></div>`;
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
    const price = mode === 'once' ? `${euro(p.once)} ${L(T.once)}` : `${euro(p.monthly)} ${L(T.perMonth)}`;
    vbModal(`<div style="font-size:40px;margin-bottom:8px">${p.icon}</div>
      <h3>${L(p.name)} · ${price}</h3>
      <p class="muted">${L(T.modal)}</p>
      <p class="muted" style="font-size:14px">${L(T.later)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn primary" href="download.html">${L(T.dlFree)}</a><a class="btn" data-installer href="#">${L(T.direct)}</a></div>`);
  });

  renderPlans(); renderCompare(); wireBilling();
  window.VBPlans = {PLANS};
})();
