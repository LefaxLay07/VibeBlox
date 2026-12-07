// Mock-ups of the VibeBlox window, drawn with the app's own look (tabs, panels, phases, glass), in six languages.
// <div data-mock="agents chef atelier library studio game" data-active="agents"></div> becomes a window
// whose section tabs switch the screens. data-mock="screen:library" draws one screen alone.
(function () {
  const {L, num, root} = window.VBL;
  const av = c => `<span class="av" style="--c:${c}"></span>`;
  const ph = s => `<span class="ph ${s}"></span>`;
  const T = {
    lead: {en: 'Lead', fr: 'Chef', es: 'Jefa', ru: 'Руководитель', zh: '主管', ja: 'リーダー'},
    uiDesigner: {en: 'UI designer', fr: 'Graphiste UI', es: 'Diseñador de UI', ru: 'UI-дизайнер', zh: 'UI 设计师', ja: 'UI デザイナー'},
    ask: {en: 'Add an egg shop with 3 rarities, and an opening animation 🥚', fr: 'Ajoute une boutique d’œufs avec 3 raretés, et une animation d’ouverture 🥚',
      es: 'Añade una tienda de huevos con 3 rarezas y una animación de apertura 🥚', ru: 'Добавь магазин яиц с 3 уровнями редкости и анимацию открытия 🥚',
      zh: '添加一个有 3 种稀有度的蛋商店，再加一个开蛋动画 🥚', ja: 'レアリティ 3 段階のタマゴショップと、開封アニメーションを追加して 🥚'},
    sheet: {en: 'Creates the object sheet', fr: 'Crée la fiche de l’objet', es: 'Crea la ficha del objeto', ru: 'Создаёт карточку объекта', zh: '创建物品档案', ja: 'オブジェクトシートを作成'},
    toGabin: {en: 'Hands the script to Gabin', fr: 'Confie le script à Gabin', es: 'Confía el script a Gabin', ru: 'Поручает скрипт Gabin', zh: '把脚本交给 Gabin', ja: 'スクリプトを Gabin に任せる'},
    toHugo: {en: 'Hands the interface to Hugo', fr: 'Confie l’interface à Hugo', es: 'Confía la interfaz a Hugo', ru: 'Поручает интерфейс Hugo', zh: '把界面交给 Hugo', ja: 'UI を Hugo に任せる'},
    split: {en: 'I split your request into 3 parts. I’ll send you a summary when everyone is done.', fr: 'J’ai découpé ta demande en 3 parties. Je te fais une synthèse quand tout le monde a fini.',
      es: 'He dividido tu petición en 3 partes. Te enviaré un resumen cuando todos hayan terminado.', ru: 'Я разделила твою просьбу на 3 части. Пришлю итог, когда все закончат.',
      zh: '我把你的需求拆成了 3 部分。大家都完成后我给你发总结。', ja: '依頼を 3 つに分けました。全員が終わったらまとめを送ります。'},
    write: n => L({en: `Write to ${n}…`, fr: `Écris à ${n}…`, es: `Escribe a ${n}…`, ru: `Написать ${n}…`, zh: `给 ${n} 发消息…`, ja: `${n} にメッセージ…`}),
    taskShop: {en: '[Task from Margaux] Server logic for the egg shop…', fr: '[Tâche confiée par Margaux] Logique serveur de la boutique d’œufs…', es: '[Tarea de Margaux] Lógica de servidor de la tienda de huevos…',
      ru: '[Задача от Margaux] Серверная логика магазина яиц…', zh: '[Margaux 分派的任务] 蛋商店的服务器逻辑…', ja: '[Margaux からのタスク] タマゴショップのサーバー処理…'},
    reads: {en: 'Reads EggService.luau', fr: 'Lit EggService.luau', es: 'Lee EggService.luau', ru: 'Читает EggService.luau', zh: '读取 EggService.luau', ja: 'EggService.luau を読む'},
    edits: {en: 'Edits EggService.luau', fr: 'Modifie EggService.luau', es: 'Modifica EggService.luau', ru: 'Изменяет EggService.luau', zh: '修改 EggService.luau', ja: 'EggService.luau を編集'},
    types: {en: 'Checks the Luau types', fr: 'Vérifie les types Luau', es: 'Revisa los tipos Luau', ru: 'Проверяет типы Luau', zh: '检查 Luau 类型', ja: 'Luau の型をチェック'},
    errors0: {en: '0 errors', fr: '0 erreur', es: '0 errores', ru: '0 ошибок', zh: '0 个错误', ja: 'エラー 0'},
    play: {en: 'Plays a test in Studio', fr: 'Joue un test dans Studio', es: 'Juega una prueba en Studio', ru: 'Проводит тест в Studio', zh: '在 Studio 中进行测试', ja: 'Studio でテストプレイ'},
    taskUi: {en: '[Task from Margaux] Shop interface, 3 rarity cards…', fr: '[Tâche confiée par Margaux] Interface de la boutique, 3 cartes de rareté…', es: '[Tarea de Margaux] Interfaz de la tienda, 3 tarjetas de rareza…',
      ru: '[Задача от Margaux] Интерфейс магазина, 3 карточки редкости…', zh: '[Margaux 分派的任务] 商店界面，3 张稀有度卡片…', ja: '[Margaux からのタスク] ショップの UI、レアリティカード 3 枚…'},
    bg: {en: 'Generates the background image', fr: 'Génère l’image de fond', es: 'Genera la imagen de fondo', ru: 'Генерирует фоновое изображение', zh: '生成背景图', ja: '背景画像を生成'},
    phoneUi: {en: 'Checks the interface on phone', fr: 'Vérifie l’interface sur téléphone', es: 'Revisa la interfaz en el móvil', ru: 'Проверяет интерфейс на телефоне', zh: '在手机上检查界面', ja: 'スマホで UI をチェック'},
    problems0: {en: '0 problems', fr: '0 problème', es: '0 problemas', ru: '0 проблем', zh: '0 个问题', ja: '問題 0 件'},
    waits: {en: 'Waiting for its turn in Studio (Gabin is using it)', fr: 'Attend son tour dans Studio (Gabin l’utilise)', es: 'Espera su turno en Studio (Gabin lo está usando)', ru: 'Ждёт очереди в Studio (сейчас там Gabin)', zh: '等待轮到它使用 Studio（Gabin 正在用）', ja: 'Studio の順番待ち（Gabin が使用中）'},
    tokens: {en: '🔢 184k tokens', fr: '🔢 184 k jetons', es: '🔢 184 k tokens', ru: '🔢 184 тыс. токенов', zh: '🔢 18.4 万令牌', ja: '🔢 18.4 万トークン'},
    reports: {en: '3 reports from the team', fr: '3 comptes rendus de l’équipe', es: '3 informes del equipo', ru: '3 отчёта от команды', zh: '团队的 3 份汇报', ja: 'チームからの報告 3 件'},
    allIn: {en: '✓ all received', fr: '✓ tous reçus', es: '✓ todos recibidos', ru: '✓ все получены', zh: '✓ 全部收到', ja: '✓ すべて受信'},
    rGabin: {en: 'Server-side shop, secure purchases, Play test OK', fr: 'Boutique côté serveur, achats sécurisés, test Play OK', es: 'Tienda en el servidor, compras seguras, prueba Play OK', ru: 'Магазин на сервере, безопасные покупки, Play-тест пройден', zh: '服务器端商店，购买安全，Play 测试通过', ja: 'サーバー側のショップ、安全な購入、Play テスト OK'},
    rHugo: {en: 'Interface approved on PC and phone', fr: 'Interface validée sur PC et téléphone', es: 'Interfaz aprobada en PC y móvil', ru: 'Интерфейс проверен на ПК и телефоне', zh: '界面已在电脑和手机上确认', ja: 'UI を PC とスマホで確認済み'},
    rLea: {en: 'Egg modeled in Blender, opening animation', fr: 'Œuf modélisé dans Blender, animation d’ouverture', es: 'Huevo modelado en Blender, animación de apertura', ru: 'Яйцо смоделировано в Blender, анимация открытия', zh: '在 Blender 中建好蛋模型，开蛋动画', ja: 'Blender でタマゴをモデリング、開封アニメーション'},
    summary: {en: '✓ Summary · what was done', fr: '✓ Synthèse · ce qui a été fait', es: '✓ Resumen · lo que se ha hecho', ru: '✓ Итог · что сделано', zh: '✓ 总结 · 已完成的工作', ja: '✓ まとめ · 完了した作業'},
    s1: {en: '<b>Egg shop</b>: 3 rarities (common 70%, rare 25%, legendary 5%), Robux checked on the server.', fr: '<b>Boutique d’œufs</b> : 3 raretés (commun 70 %, rare 25 %, légendaire 5 %), Robux vérifiés côté serveur.',
      es: '<b>Tienda de huevos</b>: 3 rarezas (común 70 %, raro 25 %, legendario 5 %), Robux verificados en el servidor.', ru: '<b>Магазин яиц</b>: 3 уровня редкости (обычное 70 %, редкое 25 %, легендарное 5 %), Robux проверяются на сервере.',
      zh: '<b>蛋商店</b>：3 种稀有度（普通 70%、稀有 25%、传说 5%），Robux 在服务器端校验。', ja: '<b>タマゴショップ</b>：レアリティ 3 段階（コモン 70%、レア 25%、レジェンダリー 5%）、Robux はサーバー側で確認。'},
    s2: {en: '<b>Interface</b>: cards animated on hover, tested on phone.', fr: '<b>Interface</b> : cartes animées au survol, testée sur téléphone.', es: '<b>Interfaz</b>: tarjetas animadas al pasar el ratón, probada en el móvil.',
      ru: '<b>Интерфейс</b>: карточки оживают при наведении, проверено на телефоне.', zh: '<b>界面</b>：卡片悬停时有动画，已在手机上测试。', ja: '<b>UI</b>：ホバーで動くカード、スマホでテスト済み。'},
    s3: {en: '<b>3D egg</b>: textured, opens in 1.2 s. Test video in Library › Videos.', fr: '<b>Œuf 3D</b> : texturé, s’ouvre en 1,2 s. Vidéo du test dans Bibliothèque › Vidéos.', es: '<b>Huevo 3D</b>: texturizado, se abre en 1,2 s. Vídeo de la prueba en Biblioteca › Vídeos.',
      ru: '<b>3D-яйцо</b>: с текстурами, открывается за 1,2 с. Видео теста в Библиотека › Видео.', zh: '<b>3D 蛋</b>：已贴图，1.2 秒打开。测试视频在“资源库 › 视频”。', ja: '<b>3D のタマゴ</b>：テクスチャ付き、1.2 秒で開く。テスト動画はライブラリ › 動画に。'},
    image: {en: '🖼 Image', fr: '🖼 Image', es: '🖼 Imagen', ru: '🖼 Изображение', zh: '🖼 图片', ja: '🖼 画像'},
    model: {en: '🧊 3D model', fr: '🧊 Modèle 3D', es: '🧊 Modelo 3D', ru: '🧊 3D-модель', zh: '🧊 3D 模型', ja: '🧊 3D モデル'},
    icon: {en: '🎟 Icon', fr: '🎟 Icône', es: '🎟 Icono', ru: '🎟 Иконка', zh: '🎟 图标', ja: '🎟 アイコン'},
    ui: {en: '📱 Interface', fr: '📱 Interface', es: '📱 Interfaz', ru: '📱 Интерфейс', zh: '📱 界面', ja: '📱 UI'},
    anim: {en: '🎬 Animation', fr: '🎬 Animation', es: '🎬 Animación', ru: '🎬 Анимация', zh: '🎬 动画', ja: '🎬 アニメーション'},
    sound: {en: '🔊 Sound', fr: '🔊 Son', es: '🔊 Sonido', ru: '🔊 Звук', zh: '🔊 音效', ja: '🔊 サウンド'},
    sword: {en: 'A fire sword for my dungeon game', fr: 'Une épée de feu pour mon jeu de donjon', es: 'Una espada de fuego para mi juego de mazmorras', ru: 'Огненный меч для моей игры-подземелья', zh: '给我的地牢游戏做一把火焰剑', ja: 'ダンジョンゲーム用の炎の剣'},
    style: {en: 'Style', fr: 'Style', es: 'Estilo', ru: 'Стиль', zh: '风格', ja: 'スタイル'},
    which: {en: 'Which style for the sword?', fr: 'Quel style pour l’épée ?', es: '¿Qué estilo para la espada?', ru: 'Какой стиль у меча?', zh: '剑要什么风格？', ja: '剣のスタイルは？'},
    o1: {en: 'Cartoon, round shapes', fr: 'Cartoon, formes rondes', es: 'Cartoon, formas redondeadas', ru: 'Мультяшный, округлые формы', zh: '卡通，圆润造型', ja: 'カートゥーン、丸い形'},
    o1s: {en: 'Like the rest of your game', fr: 'Comme le reste de ton jeu', es: 'Como el resto de tu juego', ru: 'Как остальная игра', zh: '和你游戏的其他部分一致', ja: 'ゲームのほかの部分と同じ'},
    o2: {en: 'Realistic, engraved blade', fr: 'Réaliste, lame gravée', es: 'Realista, hoja grabada', ru: 'Реалистичный, гравированный клинок', zh: '写实，刻纹剑刃', ja: 'リアル、彫刻入りの刃'},
    o2s: {en: 'More detail, heavier', fr: 'Plus de détails, plus lourd', es: 'Más detalles, más pesado', ru: 'Больше деталей, тяжелее', zh: '细节更多，文件更大', ja: '細部が多く、重め'},
    o3: {en: 'Low poly', fr: 'Low poly', es: 'Low poly', ru: 'Low poly', zh: '低多边形', ja: 'ローポリ'},
    o3s: {en: 'Visible facets, very light', fr: 'Facettes visibles, très léger', es: 'Facetas visibles, muy ligero', ru: 'Видимые грани, очень лёгкий', zh: '棱面可见，非常轻量', ja: '面が見える、とても軽い'},
    create: {en: 'Create', fr: 'Créer', es: 'Crear', ru: 'Создать', zh: '创作', ja: '作成'},
    skipQ: {en: 'Create without answering', fr: 'Créer sans répondre', es: 'Crear sin responder', ru: 'Создать без ответов', zh: '不回答直接创作', ja: '回答せずに作成'},
    builds: {en: 'Iris · Building the model in Blender', fr: 'Iris · Construit le modèle dans Blender', es: 'Iris · Construye el modelo en Blender', ru: 'Iris · Строит модель в Blender', zh: 'Iris · 正在 Blender 中建模', ja: 'Iris · Blender でモデル制作中'},
    objects: {en: '📦 Objects', fr: '📦 Objets', es: '📦 Objetos', ru: '📦 Объекты', zh: '📦 物品', ja: '📦 オブジェクト'},
    assets: {en: '🖼 Assets', fr: '🖼 Assets', es: '🖼 Assets', ru: '🖼 Ассеты', zh: '🖼 素材', ja: '🖼 アセット'},
    models: {en: '🧊 3D models', fr: '🧊 Modèles 3D', es: '🧊 Modelos 3D', ru: '🧊 3D-модели', zh: '🧊 3D 模型', ja: '🧊 3D モデル'},
    anims: {en: '🎬 Animations', fr: '🎬 Animations', es: '🎬 Animaciones', ru: '🎬 Анимации', zh: '🎬 动画', ja: '🎬 アニメーション'},
    sounds: {en: '🔊 Sounds', fr: '🔊 Sons', es: '🔊 Sonidos', ru: '🔊 Звуки', zh: '🔊 音效', ja: '🔊 サウンド'},
    uis: {en: '📱 Interfaces', fr: '📱 Interfaces', es: '📱 Interfaces', ru: '📱 Интерфейсы', zh: '📱 界面', ja: '📱 UI'},
    videos: {en: '🎥 Videos', fr: '🎥 Vidéos', es: '🎥 Vídeos', ru: '🎥 Видео', zh: '🎥 视频', ja: '🎥 動画'},
    isNew: {en: 'New', fr: 'Nouveau', es: 'Nuevo', ru: 'Новое', zh: '新', ja: 'NEW'},
    items: {en: ['Legendary egg', 'Fire sword', 'Chest', 'Shovel', 'Lantern', 'Rune stone', 'Barrel', 'Portal'], fr: ['Œuf légendaire', 'Épée de feu', 'Coffre', 'Pelle', 'Lanterne', 'Pierre runique', 'Tonneau', 'Portail'],
      es: ['Huevo legendario', 'Espada de fuego', 'Cofre', 'Pala', 'Farol', 'Piedra rúnica', 'Barril', 'Portal'], ru: ['Легендарное яйцо', 'Огненный меч', 'Сундук', 'Лопата', 'Фонарь', 'Рунный камень', 'Бочка', 'Портал'],
      zh: ['传说之蛋', '火焰剑', '宝箱', '铲子', '提灯', '符文石', '木桶', '传送门'], ja: ['レジェンダリーのタマゴ', '炎の剣', '宝箱', 'シャベル', 'ランタン', 'ルーンストーン', '樽', 'ポータル']},
    buy: {en: 'Buy 🥚', fr: 'Acheter 🥚', es: 'Comprar 🥚', ru: 'Купить 🥚', zh: '购买 🥚', ja: '購入 🥚'},
    testing: {en: 'VibeBlox · an agent is testing the game…', fr: 'VibeBlox · un agent teste le jeu…', es: 'VibeBlox · un agente está probando el juego…', ru: 'VibeBlox · агент тестирует игру…', zh: 'VibeBlox · 代理正在测试游戏…', ja: 'VibeBlox · エージェントがゲームをテスト中…'},
    tests: {en: '🎥 Gabin’s Play tests · 4 steps · 0:51', fr: '🎥 Tests Play de Gabin · 4 étapes · 0:51', es: '🎥 Pruebas Play de Gabin · 4 pasos · 0:51', ru: '🎥 Play-тесты Gabin · 4 шага · 0:51', zh: '🎥 Gabin 的 Play 测试 · 4 个步骤 · 0:51', ja: '🎥 Gabin の Play テスト · 4 ステップ · 0:51'},
    players7: {en: 'Players · 7 d', fr: 'Joueurs · 7 j', es: 'Jugadores · 7 d', ru: 'Игроки · 7 дн.', zh: '玩家 · 7 天', ja: 'プレイヤー · 7 日'},
    peak: {en: 'At once (peak)', fr: 'En même temps (pic)', es: 'A la vez (pico)', ru: 'Одновременно (пик)', zh: '同时在线（峰值）', ja: '同時接続（ピーク）'},
    d1: {en: 'D1 retention', fr: 'Retour J1', es: 'Retención D1', ru: 'Возврат D1', zh: '次日留存', ja: 'D1 リテンション'},
    pts: {en: '▲ 4 pts', fr: '▲ 4 pts', es: '▲ 4 pts', ru: '▲ 4 п.', zh: '▲ 4 个百分点', ja: '▲ 4 pt'},
    perDay: {en: 'Players per day', fr: 'Joueurs par jour', es: 'Jugadores por día', ru: 'Игроки в день', zh: '每日玩家', ja: '1 日のプレイヤー'},
    week: {en: 'this week', fr: 'cette semaine', es: 'esta semana', ru: 'эта неделя', zh: '本周', ja: '今週'},
    before: {en: 'week before', fr: 'semaine d’avant', es: 'semana anterior', ru: 'прошлая неделя', zh: '上周', ja: '先週'},
    v14: {en: 'v14 published', fr: 'v14 publiée', es: 'v14 publicada', ru: 'v14 опубликована', zh: 'v14 已发布', ja: 'v14 公開'},
    tabAgents: {en: 'Agents', fr: 'Agents', es: 'Agentes', ru: 'Агенты', zh: '代理', ja: 'エージェント'},
    tabChat: {en: 'Conversation', fr: 'Conversation', es: 'Conversación', ru: 'Разговор', zh: '对话', ja: '会話'},
    tabWorkshop: {en: 'Workshop', fr: 'Atelier', es: 'Taller', ru: 'Мастерская', zh: '工坊', ja: 'ワークショップ'},
    tabLibrary: {en: 'Library', fr: 'Bibliothèque', es: 'Biblioteca', ru: 'Библиотека', zh: '资源库', ja: 'ライブラリ'},
    tabStudio: {en: 'Studio tests', fr: 'Tests Studio', es: 'Pruebas Studio', ru: 'Тесты Studio', zh: 'Studio 测试', ja: 'Studio テスト'},
    tabGame: {en: 'My game', fr: 'Mon jeu', es: 'Mi juego', ru: 'Моя игра', zh: '我的游戏', ja: 'マイゲーム'},
    tabHq: {en: 'HQ', fr: 'QG', es: 'Cuartel', ru: 'Штаб', zh: '总部', ja: '本部'},
    home: {en: 'Home', fr: 'Accueil', es: 'Inicio', ru: 'Главная', zh: '首页', ja: 'ホーム'}};
  const pct = n => L({en: `${n}%`, fr: `${n} %`, es: `${n} %`, ru: `${n} %`, zh: `${n}%`, ja: `${n}%`});

  const SCREENS = {
    agents: {tab: T.tabAgents, html: () => `
      <div class="grid3">
        <div class="panel">
          <div class="panel-h">${av('#d97757')}${ph('thinking')}<b>Margaux</b><span class="role">${L(T.lead)}</span><span class="eng">⚙ Claude</span></div>
          <div class="chat">
            <div class="msg me">${L(T.ask)}<span class="t">21:04</span></div>
            <div class="tool">🧭 <span>${L(T.sheet)}</span> <span class="k">object_check</span></div>
            <div class="tool">📨 <span>${L(T.toGabin)}</span></div>
            <div class="tool">📨 <span>${L(T.toHugo)}</span></div>
            <div class="msg">${L(T.split)}<span class="t">21:05</span></div>
          </div>
          <div class="compose">${T.write('Margaux')} <span class="send">↑</span></div>
        </div>
        <div class="panel">
          <div class="panel-h">${av('#0d69ac')}${ph('working')}<b>Gabin</b><span class="role">Gameplay</span><span class="eng">⚙ Claude</span></div>
          <div class="chat">
            <div class="msg" style="font-size:11.5px;color:var(--muted)">${L(T.taskShop)}</div>
            <div class="tool">📄 <span>${L(T.reads)}</span></div>
            <div class="tool">✏️ <span>${L(T.edits)}</span></div>
            <div class="tool">🔎 <span>${L(T.types)}</span> <span class="k">${L(T.errors0)}</span></div>
            <div class="tool">${ph('working')} <span>${L(T.play)}</span></div>
          </div>
          <div class="compose">${T.write('Gabin')} <span class="send">↑</span></div>
        </div>
        <div class="panel">
          <div class="panel-h">${av('#8c7ae6')}${ph('paused')}<b>Hugo</b><span class="role">${L(T.uiDesigner)}</span><span class="eng">⚙ Codex</span></div>
          <div class="chat">
            <div class="msg" style="font-size:11.5px;color:var(--muted)">${L(T.taskUi)}</div>
            <div class="tool">🎨 <span>${L(T.bg)}</span></div>
            <div class="tool">📐 <span>${L(T.phoneUi)}</span> <span class="k">${L(T.problems0)}</span></div>
            <div class="tool" style="color:#f0c36d">❚❚ <span>${L(T.waits)}</span></div>
          </div>
          <div class="compose">${T.write('Hugo')} <span class="send">↑</span></div>
        </div>
      </div>`},

    chef: {tab: T.tabChat, html: () => `
      <div class="panel" style="height:100%">
        <div class="panel-h">${av('#d97757')}${ph('idle')}<b>Margaux</b><span class="role">${L(T.lead)} · Pelle Mania</span><span class="eng">${L(T.tokens)}</span></div>
        <div class="chat" style="gap:10px">
          <div class="msg me">${L(T.ask)}<span class="t">21:04</span></div>
          <details class="reports" open><summary>📋 <b>${L(T.reports)}</b> <span class="muted">· Gabin, Hugo, Léa</span><span class="ok">${L(T.allIn)}</span></summary>
            <div style="margin-top:8px;display:grid;gap:5px;font-size:12px;color:var(--muted)">
              <div>▸ <b style="color:var(--text)">Gabin</b> · ${L(T.rGabin)}</div>
              <div>▸ <b style="color:var(--text)">Hugo</b> · ${L(T.rHugo)}</div>
              <div>▸ <b style="color:var(--text)">Léa</b> · ${L(T.rLea)}</div>
            </div>
          </details>
          <div class="summary"><h5>${L(T.summary)}</h5>
            <ul><li>${L(T.s1)}</li><li>${L(T.s2)}</li><li>${L(T.s3)}</li></ul>
            <div class="shots"><i></i><i></i><i></i></div>
          </div>
        </div>
        <div class="compose">${T.write('Margaux')} 🎙 <span class="send">↑</span></div>
      </div>`},

    atelier: {tab: T.tabWorkshop, html: () => `
      <div style="display:grid;grid-template-columns:1.1fr .9fr;gap:10px;height:100%">
        <div style="display:flex;flex-direction:column;gap:9px;min-width:0">
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <span class="chip">${L(T.image)}</span><span class="chip hot">${L(T.model)}</span><span class="chip">${L(T.icon)}</span><span class="chip">${L(T.ui)}</span><span class="chip">${L(T.anim)}</span><span class="chip">${L(T.sound)}</span>
          </div>
          <div class="msg me" style="max-width:100%">${L(T.sword)}</div>
          <div class="ask" data-ask>
            <span class="hd">${L(T.style)}</span>
            <div style="font-weight:600">${L(T.which)}</div>
            <div class="opt sel"><span class="r"></span><div>${L(T.o1)}<small>${L(T.o1s)}</small></div></div>
            <div class="opt"><span class="r"></span><div>${L(T.o2)}<small>${L(T.o2s)}</small></div></div>
            <div class="opt"><span class="r"></span><div>${L(T.o3)}<small>${L(T.o3s)}</small></div></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn small primary">${L(T.create)}</span><span class="btn small">${L(T.skipQ)}</span></div>
        </div>
        <div class="panel" style="align-items:center;justify-content:center;gap:16px;background:radial-gradient(circle at 50% 60%,#2d2621,#151311)">
          <div class="cube" style="width:70px;height:70px"><i style="transform:translateZ(35px)"></i><i style="transform:rotateY(90deg) translateZ(35px)"></i><i style="transform:rotateY(180deg) translateZ(35px)"></i><i style="transform:rotateY(-90deg) translateZ(35px)"></i><i style="transform:rotateX(90deg) translateZ(35px)"></i><i style="transform:rotateX(-90deg) translateZ(35px)"></i></div>
          <div style="font-size:12px;color:var(--muted);display:flex;gap:7px;align-items:center;text-align:center">${ph('working')} ${L(T.builds)}</div>
        </div>
      </div>`},

    library: {tab: T.tabLibrary, plus: 3, html: () => `
      <div class="libtabs"><span>${L(T.objects)}</span><span>${L(T.assets)}</span><span class="on">${L(T.models)}<span class="plus">+2</span></span><span>${L(T.anims)}</span><span>${L(T.sounds)}<span class="plus">+1</span></span><span>${L(T.uis)}</span><span>${L(T.videos)}</span></div>
      <div class="tiles">
        ${L(T.items).map((n, i) => `
        <div class="tile"><div class="pic">${i < 2 ? `<span class="new">${L(T.isNew)}</span>` : ''}<div style="filter:hue-rotate(${i * 38}deg) saturate(${i % 3 ? 1.1 : 1})"><div class="cube" style="animation-delay:-${i * .9}s"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div>
        <div class="cap"><span>${n}</span><small>.blend</small></div></div>`).join('')}
      </div>`},

    studio: {tab: T.tabStudio, html: () => `
      <div style="display:grid;grid-template-columns:1.2fr .8fr;gap:10px;height:100%">
        <div>
          <div class="video"><div class="sky"></div><div class="player"></div><div class="btnbuy">${L(T.buy)}</div><div class="cursor"></div>
            <div class="rec"><i></i> ${L(T.testing)}</div></div>
          <div class="frames"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div style="margin-top:8px;font-size:11.5px;color:var(--faint)">${L(T.tests)}</div>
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

    game: {tab: T.tabGame, html: () => `
      <div class="kpis">
        <div class="kpi"><small>${L(T.players7)}</small><b data-count="12480">${num(12480)}</b> <span class="up">▲ ${pct(18)}</span></div>
        <div class="kpi"><small>${L(T.peak)}</small><b data-count="214">${num(214)}</b> <span class="up">▲ ${pct(9)}</span></div>
        <div class="kpi"><small>${L(T.d1)}</small><b>${pct(31)}</b> <span class="up">${L(T.pts)}</span></div>
        <div class="kpi"><small>Robux</small><b data-count="48210">${num(48210)}</b> <span class="down">▼ ${pct(3)}</span></div>
      </div>
      <div class="chart"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted)"><span>${L(T.perDay)}</span><span><span style="color:var(--orange)">●</span> ${L(T.week)} &nbsp;<span style="color:var(--lilac)">●</span> ${L(T.before)}</span></div>
        <svg viewBox="0 0 600 200" preserveAspectRatio="none"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f09b73" stop-opacity=".35"/><stop offset="1" stop-color="#f09b73" stop-opacity="0"/></linearGradient></defs>
          <path class="area" d="M0,150 C60,140 90,120 150,118 S240,90 300,80 S390,98 450,60 S540,30 600,26 L600,200 L0,200Z"/>
          <path class="line2" d="M0,165 C60,160 90,150 150,148 S240,128 300,124 S390,130 450,112 S540,96 600,92"/>
          <path class="line" d="M0,150 C60,140 90,120 150,118 S240,90 300,80 S390,98 450,60 S540,30 600,26"/>
        </svg>
        <div style="position:absolute;right:16px;top:44px;font-size:11px;padding:2px 8px;border-radius:999px;border:1px dashed var(--orange);color:var(--orange)">${L(T.v14)}</div>
      </div>`},

    qg: {tab: T.tabHq, html: () => `
      <div class="qgmini" data-qgmini>
        <div style="position:absolute;inset:auto 0 0 0;height:55%;background:repeating-linear-gradient(90deg,#9a9a9e 0 22px,#a3a2a5 22px 44px)"></div>
      </div>`}
  };

  function windowHTML(keys, active) {
    const tabs = keys.map(k => `<span data-s="${k}" class="${k === active ? 'on' : ''}">${L(SCREENS[k].tab)}${SCREENS[k].plus ? `<span class="plus">+${SCREENS[k].plus}</span>` : ''}</span>`).join('');
    const screens = keys.map(k => `<div class="screen ${k === active ? 'on' : ''}" data-s="${k}">${SCREENS[k].html()}</div>`).join('');
    return `<div class="window">
      <div class="win-title"><img src="${root}assets/favicon.png" alt=""> Pelle Mania · VibeBlox<span class="ctl"><i>—</i><i>▢</i><i>✕</i></span></div>
      <div class="win-bar">
        <div class="capsule">
          <span class="ptab"><span class="ic" style="background:#7a6af0">⌂</span>${L(T.home)}</span>
          <span class="ptab on"><span class="ic" style="background:linear-gradient(135deg,#c8541a,#f5cd30)">P</span>Pelle Mania<span class="cnt"><span class="ph working" style="width:7px;height:7px"></span>2/4</span><span class="x">✕</span></span>
          <span class="ptab"><span class="ic" style="background:linear-gradient(135deg,#18a9a7,#8fc6ee)">G</span>Gem Rush Tycoon<span class="cnt">0/3</span></span>
        </div>
        <div class="right"><span class="ring" style="--p:42%" title="Claude"></span><span class="ring" style="--p:18%" title="ChatGPT"></span><span class="bell">🔔<b>2</b></span></div>
      </div>
      <div class="win-sections">${tabs}</div>
      <div class="win-body">${screens}</div>
    </div>`;
  }

  function wire(rootEl) {
    rootEl.querySelectorAll('.win-sections [data-s]').forEach(t => t.addEventListener('click', () => show(rootEl, t.dataset.s)));
    rootEl.querySelectorAll('[data-ask] .opt').forEach(o => o.addEventListener('click', () => {
      o.parentElement.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === o));
    }));
  }

  function show(rootEl, key) {
    rootEl.querySelectorAll('.win-sections [data-s]').forEach(t => t.classList.toggle('on', t.dataset.s === key));
    rootEl.querySelectorAll('.screen').forEach(s => {
      const on = s.dataset.s === key;
      if (on && !s.classList.contains('on')) {  // replay the chart and the counters
        s.querySelectorAll('path.line,path.line2').forEach(p => { p.style.animation = 'none'; p.getBoundingClientRect(); p.style.animation = ''; });
        s.querySelectorAll('[data-count]').forEach(countUp);
      }
      s.classList.toggle('on', on);
    });
  }

  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), fmt = n => num(Math.round(n));
    const step = t => { const k = Math.min(1, (t - t0) / 1300); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function render(el) {
    const spec = el.dataset.mock;
    if (spec.startsWith('screen:')) {
      const k = spec.slice(7);
      el.innerHTML = `<div class="window"><div class="win-body" style="height:auto"><div class="screen on" style="position:relative">${SCREENS[k].html()}</div></div></div>`;
    } else {
      const keys = spec.split(/\s+/);
      el.innerHTML = windowHTML(keys, el.dataset.active || keys[0]);
    }
    wire(el);
  }

  window.VBMock = {render, show, windowHTML, SCREENS, countUp};
  document.querySelectorAll('[data-mock]').forEach(render);
})();
