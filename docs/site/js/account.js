// The account page: sign-in by e-mail without a password (a link, or the 6-digit code of the same e-mail), the
// plan of the account, sign-out, export of the data and deletion of the account (RGPD articles 15, 17 and 20).
// It speaks to the Supabase project of VibeBlox (js/account-config.js, written by tools/build_site.py from
// src/account.json): Auth for the session, PostgREST for the licence row. The session stays in localStorage
// (strictly necessary to stay signed in: no cookie, no tracker).
(function () {
  const CFG = window.VB_ACCOUNT || {};
  const BASE = (CFG.url || '').replace(/\/+$/, '');
  const KEY = CFG.anon_key || '';
  const TERMS = CFG.terms || '';
  const STORE = 'vb-session';
  const box = document.getElementById('account');
  if (!box) return;

  const T = {
    soon: {en: 'Accounts open soon', fr: 'Les comptes ouvrent bientôt', es: 'Las cuentas abren pronto', ru: 'Аккаунты скоро откроются', zh: '账户即将开放', ja: 'アカウントはまもなく開始'},
    soonText: {en: 'During the early access, VibeBlox is free and needs no account. Download it and start right away.',
      fr: 'Pendant l’accès anticipé, VibeBlox est gratuit et sans compte. Télécharge-le et commence tout de suite.',
      es: 'Durante el acceso anticipado, VibeBlox es gratis y no necesita cuenta. Descárgalo y empieza ya.',
      ru: 'Во время раннего доступа VibeBlox бесплатен и работает без аккаунта. Скачай его и начинай.',
      zh: '抢先体验期间，VibeBlox 免费且无需账户。下载后即可开始。',
      ja: 'アーリーアクセス中は無料で、アカウントも不要です。ダウンロードしてすぐに始めましょう。'},
    download: {en: 'Download VibeBlox', fr: 'Télécharger VibeBlox', es: 'Descargar VibeBlox', ru: 'Скачать VibeBlox', zh: '下载 VibeBlox', ja: 'VibeBlox をダウンロード'},
    signIn: {en: 'Sign in or create your account', fr: 'Connecte-toi ou crée ton compte', es: 'Inicia sesión o crea tu cuenta', ru: 'Войди или создай аккаунт', zh: '登录或创建账户', ja: 'ログインまたはアカウント作成'},
    signInText: {en: 'No password: write your e-mail address, we send you a sign-in link (and a code for the app). A new address gets the 14-day trial.',
      fr: 'Pas de mot de passe : écris ton adresse e-mail, on t’envoie un lien de connexion (et un code pour le logiciel). Une nouvelle adresse reçoit l’essai de 14 jours.',
      es: 'Sin contraseña: escribe tu correo y te enviamos un enlace de acceso (y un código para la aplicación). Una dirección nueva recibe la prueba de 14 días.',
      ru: 'Без пароля: укажи e-mail, и мы пришлём ссылку для входа (и код для программы). Новый адрес получает 14 дней пробного периода.',
      zh: '无需密码：填写邮箱，我们会发送登录链接（以及软件用的验证码）。新邮箱可获得 14 天试用。',
      ja: 'パスワード不要：メールアドレスを入力すると、ログインリンク（とアプリ用のコード）が届きます。新しいアドレスには 14 日間の体験版が付きます。'},
    email: {en: 'E-mail address', fr: 'Adresse e-mail', es: 'Correo electrónico', ru: 'Адрес e-mail', zh: '邮箱地址', ja: 'メールアドレス'},
    accept: {en: 'I accept the <a href="terms.html">terms of use</a> and the <a href="privacy.html">privacy policy</a> of VibeBlox.',
      fr: 'J’accepte les <a href="terms.html">conditions générales d’utilisation</a> et la <a href="privacy.html">politique de confidentialité</a> de VibeBlox.',
      es: 'Acepto las <a href="terms.html">condiciones de uso</a> y la <a href="privacy.html">política de privacidad</a> de VibeBlox.',
      ru: 'Я принимаю <a href="terms.html">условия использования</a> и <a href="privacy.html">политику конфиденциальности</a> VibeBlox.',
      zh: '我接受 VibeBlox 的<a href="terms.html">使用条款</a>和<a href="privacy.html">隐私政策</a>。',
      ja: 'VibeBlox の<a href="terms.html">利用規約</a>と<a href="privacy.html">プライバシーポリシー</a>に同意します。'},
    send: {en: 'Send me a sign-in link', fr: 'Recevoir un lien de connexion', es: 'Enviarme un enlace de acceso', ru: 'Прислать ссылку для входа', zh: '发送登录链接', ja: 'ログインリンクを送る'},
    badEmail: {en: 'Write a valid e-mail address.', fr: 'Écris une adresse e-mail valide.', es: 'Escribe un correo válido.', ru: 'Укажи правильный e-mail.', zh: '请填写有效的邮箱地址。', ja: '有効なメールアドレスを入力してください。'},
    mustAccept: {en: 'Accept the terms of use and the privacy policy to continue.', fr: 'Accepte les conditions d’utilisation et la politique de confidentialité pour continuer.',
      es: 'Acepta las condiciones de uso y la política de privacidad para continuar.', ru: 'Чтобы продолжить, прими условия использования и политику конфиденциальности.',
      zh: '请先接受使用条款和隐私政策。', ja: '続けるには利用規約とプライバシーポリシーに同意してください。'},
    sent: {en: 'Check your inbox', fr: 'Regarde ta boîte mail', es: 'Revisa tu correo', ru: 'Проверь почту', zh: '请查收邮件', ja: 'メールを確認してください'},
    sentText: {en: 'We sent an e-mail to <b>{0}</b>. Click its link to sign in here, or type its code below. Nothing after a few minutes? Look in your spam folder.',
      fr: 'On a envoyé un e-mail à <b>{0}</b>. Clique sur son lien pour te connecter ici, ou tape son code ci-dessous. Rien au bout de quelques minutes ? Regarde dans les indésirables.',
      es: 'Enviamos un correo a <b>{0}</b>. Haz clic en su enlace para entrar aquí o escribe su código abajo. ¿Nada tras unos minutos? Mira en la carpeta de spam.',
      ru: 'Мы отправили письмо на <b>{0}</b>. Нажми на ссылку в нём, чтобы войти здесь, или введи код ниже. Ничего нет через несколько минут? Проверь папку «Спам».',
      zh: '我们已向 <b>{0}</b> 发送邮件。点击其中的链接即可在此登录，或在下方输入验证码。几分钟后仍未收到？请查看垃圾邮件。',
      ja: '<b>{0}</b> にメールを送りました。リンクをクリックしてここでログインするか、下にコードを入力してください。数分たっても届かない場合は迷惑メールを確認してください。'},
    code: {en: 'Code from the e-mail', fr: 'Code de l’e-mail', es: 'Código del correo', ru: 'Код из письма', zh: '邮件中的验证码', ja: 'メールのコード'},
    verify: {en: 'Sign in', fr: 'Me connecter', es: 'Entrar', ru: 'Войти', zh: '登录', ja: 'ログイン'},
    other: {en: 'Use another address', fr: 'Utiliser une autre adresse', es: 'Usar otra dirección', ru: 'Другой адрес', zh: '换一个邮箱', ja: '別のアドレスを使う'},
    badCode: {en: 'The code is the 6 digits of the e-mail.', fr: 'Le code, ce sont les 6 chiffres de l’e-mail.', es: 'El código son las 6 cifras del correo.', ru: 'Код — это 6 цифр из письма.', zh: '验证码是邮件中的 6 位数字。', ja: 'コードはメールに記載の 6 桁の数字です。'},
    hello: {en: 'Your account', fr: 'Ton compte', es: 'Tu cuenta', ru: 'Твой аккаунт', zh: '你的账户', ja: 'あなたのアカウント'},
    plan: {en: 'Plan', fr: 'Formule', es: 'Plan', ru: 'Тариф', zh: '方案', ja: 'プラン'},
    noPlan: {en: 'No plan', fr: 'Aucune formule', es: 'Ningún plan', ru: 'Нет тарифа', zh: '无方案', ja: 'プランなし'},
    noEnd: {en: 'No end date', fr: 'Sans date de fin', es: 'Sin fecha de fin', ru: 'Бессрочно', zh: '无到期日', ja: '期限なし'},
    endsOn: {en: 'Until {0} · {1} days left', fr: 'Jusqu’au {0} · encore {1} jours', es: 'Hasta el {0} · quedan {1} días', ru: 'До {0} · осталось дней: {1}', zh: '有效期至 {0} · 剩余 {1} 天', ja: '{0} まで · 残り {1} 日'},
    ended: {en: 'Ended on {0}', fr: 'Terminée le {0}', es: 'Terminó el {0}', ru: 'Закончился {0}', zh: '已于 {0} 结束', ja: '{0} に終了'},
    appHint: {en: 'In VibeBlox: Settings › General › VibeBlox account. Write the same address: the app receives a code.',
      fr: 'Dans VibeBlox : Paramètres › Général › Compte VibeBlox. Écris la même adresse : le logiciel reçoit un code.',
      es: 'En VibeBlox: Ajustes › General › Cuenta de VibeBlox. Escribe la misma dirección: la aplicación recibe un código.',
      ru: 'В VibeBlox: Настройки › Общие › Аккаунт VibeBlox. Укажи тот же адрес — программа получит код.',
      zh: '在 VibeBlox 中：设置 › 常规 › VibeBlox 账户。填写同一邮箱，软件会收到验证码。',
      ja: 'VibeBlox で：設定 › 一般 › VibeBlox アカウント。同じアドレスを入力すると、アプリにコードが届きます。'},
    change: {en: 'Change plan', fr: 'Changer de formule', es: 'Cambiar de plan', ru: 'Сменить тариф', zh: '更换方案', ja: 'プランを変更'},
    out: {en: 'Sign out', fr: 'Se déconnecter', es: 'Cerrar sesión', ru: 'Выйти', zh: '退出登录', ja: 'ログアウト'},
    data: {en: 'Your data', fr: 'Tes données', es: 'Tus datos', ru: 'Твои данные', zh: '你的数据', ja: 'あなたのデータ'},
    dataText: {en: 'Your account holds your e-mail address, your plan and the date you accepted the terms. Your projects never leave your PC.',
      fr: 'Ton compte contient ton adresse e-mail, ta formule et la date d’acceptation des conditions. Tes projets ne quittent jamais ton PC.',
      es: 'Tu cuenta guarda tu correo, tu plan y la fecha en que aceptaste las condiciones. Tus proyectos nunca salen de tu PC.',
      ru: 'В аккаунте хранятся твой e-mail, тариф и дата принятия условий. Твои проекты никогда не покидают твой ПК.',
      zh: '你的账户只保存邮箱地址、方案和接受条款的日期。你的项目永远不会离开你的电脑。',
      ja: 'アカウントにはメールアドレス、プラン、規約に同意した日付だけが保存されます。プロジェクトが PC の外に出ることはありません。'},
    export: {en: 'Download my data', fr: 'Télécharger mes données', es: 'Descargar mis datos', ru: 'Скачать мои данные', zh: '下载我的数据', ja: 'データをダウンロード'},
    del: {en: 'Delete my account', fr: 'Supprimer mon compte', es: 'Eliminar mi cuenta', ru: 'Удалить аккаунт', zh: '删除我的账户', ja: 'アカウントを削除'},
    delSure: {en: 'Click again to delete for good', fr: 'Clique encore pour supprimer définitivement', es: 'Haz clic otra vez para eliminarla del todo', ru: 'Нажми ещё раз, чтобы удалить навсегда', zh: '再次点击以永久删除', ja: 'もう一度クリックで完全に削除'},
    delText: {en: 'Your account and your licence are erased at once. A plan bought is lost. Your projects on your PC are not touched.',
      fr: 'Ton compte et ta licence sont effacés tout de suite. Une formule achetée est perdue. Tes projets sur ton PC ne sont pas touchés.',
      es: 'Tu cuenta y tu licencia se borran al instante. Un plan comprado se pierde. Tus proyectos en tu PC no se tocan.',
      ru: 'Аккаунт и лицензия стираются сразу. Купленный тариф пропадёт. Проекты на твоём ПК не затрагиваются.',
      zh: '你的账户和许可证会立即被删除，已购买的方案也会失效。你电脑上的项目不受影响。',
      ja: 'アカウントとライセンスはすぐに消去されます。購入したプランも失われます。PC 上のプロジェクトには影響しません。'},
    deleted: {en: 'Your account is deleted.', fr: 'Ton compte est supprimé.', es: 'Tu cuenta se ha eliminado.', ru: 'Аккаунт удалён.', zh: '你的账户已删除。', ja: 'アカウントを削除しました。'},
    expired: {en: 'This link no longer works (or it was already used). Ask for a new one.', fr: 'Ce lien ne marche plus (ou il a déjà servi). Demande un nouveau lien.',
      es: 'Este enlace ya no funciona (o ya se usó). Pide uno nuevo.', ru: 'Ссылка больше не работает (или уже использована). Запроси новую.',
      zh: '此链接已失效（或已被使用）。请重新获取。', ja: 'このリンクは無効です（または使用済みです）。新しいリンクを請求してください。'},
    tooMany: {en: 'Too many requests: wait a minute, then try again.', fr: 'Trop de demandes : attends une minute, puis réessaie.', es: 'Demasiadas solicitudes: espera un minuto y vuelve a intentarlo.',
      ru: 'Слишком много запросов: подожди минуту и попробуй снова.', zh: '请求过多：请稍等一分钟再试。', ja: 'リクエストが多すぎます。1 分待ってから再試行してください。'},
    offline: {en: 'The account server cannot be reached. Check your connection.', fr: 'Le serveur des comptes ne répond pas. Vérifie ta connexion.',
      es: 'No se puede contactar con el servidor de cuentas. Revisa tu conexión.', ru: 'Сервер аккаунтов не отвечает. Проверь подключение.',
      zh: '无法连接账户服务器，请检查网络。', ja: 'アカウントサーバーに接続できません。接続を確認してください。'},
    refused: {en: 'The account server refused ({0}).', fr: 'Le serveur des comptes a refusé ({0}).', es: 'El servidor de cuentas lo ha rechazado ({0}).',
      ru: 'Сервер аккаунтов отказал ({0}).', zh: '账户服务器拒绝了请求（{0}）。', ja: 'アカウントサーバーが拒否しました（{0}）。'},
    closed: {en: 'New sign-ups are closed for now.', fr: 'Les nouvelles inscriptions sont fermées pour le moment.', es: 'Los nuevos registros están cerrados por ahora.',
      ru: 'Регистрация новых аккаунтов пока закрыта.', zh: '暂不开放新注册。', ja: '現在、新規登録は受け付けていません。'}};
  const PLAN = {essai: {en: 'Trial', fr: 'Essai', es: 'Prueba', ru: 'Пробный', zh: '试用', ja: '体験版', icon: '🧪'},
    createur: {en: 'Creator', fr: 'Créateur', es: 'Creador', ru: 'Создатель', zh: '创作者', ja: 'クリエイター', icon: '🧱'},
    studio: {en: 'Studio', fr: 'Studio', es: 'Studio', ru: 'Студия', zh: '工作室', ja: 'スタジオ', icon: '🏢'},
    groupe: {en: 'Group', fr: 'Groupe', es: 'Grupo', ru: 'Группа', zh: '群组', ja: 'グループ', icon: '👑'},
    dev: {en: 'Developer', fr: 'Développeur', es: 'Desarrollador', ru: 'Разработчик', zh: '开发者', ja: '開発者', icon: '🛠️'}};
  const ADMIN = {title: {en: 'Administration', fr: 'Administration', es: 'Administración', ru: 'Администрирование', zh: '管理', ja: '管理'},
    text: {en: 'You are an administrator: give a plan to any account, extend a trial, make free licence keys, follow the sign-ups.',
      fr: 'Tu es administrateur : donne une formule à un compte, prolonge un essai, génère des clés de licence gratuites, suis les inscriptions.',
      es: 'Eres administrador: asigna un plan a una cuenta, prolonga una prueba, genera claves de licencia gratuitas, sigue los registros.',
      ru: 'Ты администратор: назначай тарифы, продлевай пробный период, создавай бесплатные лицензионные ключи, следи за регистрациями.',
      zh: '你是管理员：可为账户分配方案、延长试用、生成免费许可证密钥、查看注册情况。', ja: 'あなたは管理者です。プランの付与、体験版の延長、無料ライセンスキーの作成、登録状況の確認ができます。'},
    open: {en: 'Manage accounts', fr: 'Gérer les comptes', es: 'Gestionar cuentas', ru: 'Управлять аккаунтами', zh: '管理账户', ja: 'アカウントを管理'}};

  // A licence key given by VibeBlox (VBX-XXXX-XXXX-XXXX-XXXX): rpc/redeem_key checks it and applies its plan.
  const KEYT = {title: {en: 'I have a licence key', fr: 'J’ai une clé de licence', es: 'Tengo una clave de licencia', ru: 'У меня есть лицензионный ключ',
      zh: '我有许可证密钥', ja: 'ライセンスキーを持っている'},
    text: {en: 'Type the key you were given: its plan applies to this account at once, and the app reads it with Refresh.',
      fr: 'Tape la clé qu’on t’a donnée : sa formule s’applique tout de suite à ce compte, et le logiciel la lit avec Actualiser.',
      es: 'Escribe la clave que te dieron: su plan se aplica al instante a esta cuenta, y la aplicación lo lee con Actualizar.',
      ru: 'Введи полученный ключ: его тариф сразу применится к этому аккаунту, а программа прочитает его по кнопке «Обновить».',
      zh: '输入你收到的密钥：其方案会立即应用到此账户，软件点击“刷新”即可读取。',
      ja: '受け取ったキーを入力してください。そのプランがすぐにこのアカウントに適用され、アプリは「更新」で読み込みます。'},
    inApp: {en: 'No email needed: in VibeBlox, open Settings › General › I have a key and type it there. The key then stays with VibeBlox on that PC.',
      fr: 'Pas besoin d’e-mail : dans VibeBlox, ouvre Paramètres › Général › J’ai une clé et tape-la. La clé reste alors liée à VibeBlox sur ce PC.',
      es: 'No hace falta correo: en VibeBlox, abre Ajustes › General › Tengo una clave y escríbela. La clave queda ligada a VibeBlox en ese PC.',
      ru: 'Почта не нужна: в VibeBlox откройте Настройки › Общие › У меня есть ключ и введите его. Ключ останется привязан к VibeBlox на этом ПК.',
      zh: '无需邮箱：在 VibeBlox 中打开 设置 › 常规 › 我有密钥，并输入密钥。密钥将绑定到这台电脑上的 VibeBlox。',
      ja: 'メール不要：VibeBlox で 設定 › 一般 › キーを持っている を開いて入力してください。キーはその PC の VibeBlox に紐づきます。'},
    field: {en: 'Licence key', fr: 'Clé de licence', es: 'Clave de licencia', ru: 'Лицензионный ключ', zh: '许可证密钥', ja: 'ライセンスキー'},
    use: {en: 'Use the key', fr: 'Utiliser la clé', es: 'Usar la clave', ru: 'Применить ключ', zh: '使用密钥', ja: 'キーを使う'},
    shape: {en: 'A VibeBlox key looks like VBX-XXXX-XXXX-XXXX-XXXX.', fr: 'Une clé VibeBlox ressemble à VBX-XXXX-XXXX-XXXX-XXXX.',
      es: 'Una clave de VibeBlox tiene la forma VBX-XXXX-XXXX-XXXX-XXXX.', ru: 'Ключ VibeBlox выглядит так: VBX-XXXX-XXXX-XXXX-XXXX.',
      zh: 'VibeBlox 密钥的格式为 VBX-XXXX-XXXX-XXXX-XXXX。', ja: 'VibeBlox のキーは VBX-XXXX-XXXX-XXXX-XXXX の形式です。'},
    invalid: {en: 'This key does not exist or was cancelled. Check that it is copied in full.',
      fr: 'Cette clé n’existe pas ou a été annulée. Vérifie qu’elle est recopiée en entier.',
      es: 'Esta clave no existe o fue anulada. Comprueba que está copiada entera.', ru: 'Такого ключа нет или он отменён. Проверь, что он скопирован целиком.',
      zh: '此密钥不存在或已作废。请检查是否完整复制。', ja: 'このキーは存在しないか、取り消されています。すべて正しく入力されているか確認してください。'},
    used: {en: 'This key was already used by another account.', fr: 'Cette clé a déjà été utilisée par un autre compte.',
      es: 'Esta clave ya la usó otra cuenta.', ru: 'Этот ключ уже использован другим аккаунтом.', zh: '此密钥已被其他账户使用。', ja: 'このキーは別のアカウントで使用済みです。'},
    lower: {en: 'Your plan is already above this key, or already has no end: keep the key for someone else.',
      fr: 'Ta formule est déjà au-dessus de cette clé, ou dure déjà sans fin : garde la clé pour quelqu’un d’autre.',
      es: 'Tu plan ya es superior a esta clave, o ya no tiene fin: guarda la clave para otra persona.',
      ru: 'Твой тариф уже выше этого ключа или бессрочный: сохрани ключ для кого-нибудь другого.',
      zh: '你的方案已高于此密钥，或已无期限：请把密钥留给别人。', ja: '現在のプランはこのキーより上位か、すでに無期限です。キーは他の人のために取っておいてください。'},
    tries: {en: 'Too many wrong keys in an hour: try again later.', fr: 'Trop de clés fausses en une heure : réessaie plus tard.',
      es: 'Demasiadas claves erróneas en una hora: inténtalo más tarde.', ru: 'Слишком много неверных ключей за час: попробуй позже.',
      zh: '一小时内输入错误密钥次数过多：请稍后再试。', ja: '1 時間に間違ったキーが多すぎます。しばらくしてから再試行してください。'},
    missing: {en: 'The account server does not know keys yet.', fr: 'Le serveur des comptes ne connaît pas encore les clés.',
      es: 'El servidor de cuentas aún no admite claves.', ru: 'Сервер аккаунтов пока не поддерживает ключи.', zh: '账户服务器尚不支持密钥。', ja: 'アカウントサーバーはまだキーに対応していません。'},
    again: {en: 'This key is already yours: {0}.', fr: 'Cette clé est déjà la tienne : {0}.', es: 'Esta clave ya es tuya: {0}.',
      ru: 'Этот ключ уже твой: {0}.', zh: '此密钥已归你所有：{0}。', ja: 'このキーはすでにあなたのものです：{0}。'},
    ok: {en: 'Key accepted ✓ {0}', fr: 'Clé acceptée ✓ {0}', es: 'Clave aceptada ✓ {0}', ru: 'Ключ принят ✓ {0}', zh: '密钥已接受 ✓ {0}', ja: 'キーを受け付けました ✓ {0}'}};
  const KEY_SHAPE = /^(VBX)?[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{16}$/;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fill = (s, ...a) => s.replace(/\{(\d)\}/g, (m, i) => a[i]);
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let draft = {email: '', accepted: false, sentTo: '', code: '', note: '', bad: false, deleting: 0, key: '', keyNote: '', keyBad: false};

  // ---- The session ----
  function session() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
  function keep(s) {
    if (!s || !s.access_token || !s.refresh_token) return null;
    const kept = {access: s.access_token, refresh: s.refresh_token,
      expires: Number(s.expires_at) || (Date.now() / 1000 + (Number(s.expires_in) || 3600)),
      email: (s.user && s.user.email) || (session() || {}).email || ''};
    try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch (e) { /* private mode: signed in for this visit */ }
    return kept;
  }
  function forget() { try { localStorage.removeItem(STORE); } catch (e) { /* private mode */ } }

  class Fail extends Error {}
  function explain(status, body) {
    const code = String((body && (body.error_code || body.code || body.error)) || '').toLowerCase();
    if (status === 429 || code.includes('rate')) return L(T.tooMany);
    if (code.includes('expired') || code === 'invalid_grant' || code.includes('otp')) return L(T.expired);
    if (code.includes('signup_disabled')) return L(T.closed);
    if (code.includes('email_address_invalid') || code === 'validation_failed') return L(T.badEmail);
    return fill(L(T.refused), status);
  }
  async function call(method, path, body, token, query) {
    let res;
    try {
      res = await fetch(BASE + path + (query ? '?' + new URLSearchParams(query) : ''), {method,
        headers: Object.assign({apikey: KEY, 'Content-Type': 'application/json'}, token ? {Authorization: 'Bearer ' + token} : {}),
        body: body == null ? undefined : JSON.stringify(body)});
    } catch (e) { throw new Fail(L(T.offline)); }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) { const f = new Fail(explain(res.status, data)); f.status = res.status; throw f; }
    return data;
  }
  async function token() {
    let s = session();
    if (!s) return null;
    if (s.expires - Date.now() / 1000 > 60) return s.access;
    try {
      s = keep(await call('POST', '/auth/v1/token', {refresh_token: s.refresh}, null, {grant_type: 'refresh_token'}));
      return s && s.access;
    } catch (e) {
      if (e.status && e.status < 500) { forget(); return null; }
      throw e;
    }
  }

  // ---- What the sign-in link brings back (#access_token=…, or #error=…) ----
  function fromLink() {
    const h = new URLSearchParams(location.hash.replace(/^#/, '')), q = new URLSearchParams(location.search);
    const clean = () => history.replaceState(null, '', location.pathname);
    // account.html?key=VBX-… (a link sent with the key): the field is filled in, nothing is used without a click.
    if (q.get('key')) { draft.key = q.get('key').slice(0, 40); history.replaceState(null, '', location.pathname + location.hash); }
    if (h.get('access_token')) {
      keep({access_token: h.get('access_token'), refresh_token: h.get('refresh_token'),
        expires_at: h.get('expires_at'), expires_in: h.get('expires_in')});
      clean();
    } else if (h.get('error') || q.get('error')) {
      draft.note = L(T.expired); draft.bad = true;
      clean();
    }
  }

  // ---- Drawing ----
  const lockSvg = '<span class="i" aria-hidden="true">✉️</span>';
  function soon() {
    box.innerHTML = `<div class="card acct"><h2>${L(T.soon)}</h2><p class="muted">${L(T.soonText)}</p>
      <a class="btn primary big" href="download.html">⬇ ${L(T.download)}</a></div>`;
  }
  function note() { return draft.note ? `<p class="acct-note${draft.bad ? ' bad' : ''}" role="status">${esc(draft.note)}</p>` : ''; }
  function signedOut() {
    if (draft.sentTo) {
      box.innerHTML = `<form class="card acct" id="f-code" novalidate>${lockSvg}<h2>${L(T.sent)}</h2>
        <p class="muted">${fill(L(T.sentText), esc(draft.sentTo))}</p>
        <label class="fld"><span>${L(T.code)}</span><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" value="${esc(draft.code)}"></label>
        ${note()}
        <div class="row"><button class="btn primary" type="submit">${L(T.verify)}</button>
          <button class="btn ghost" type="button" id="other">${L(T.other)}</button></div></form>`;
      const code = box.querySelector('#code');
      code.addEventListener('input', () => { draft.code = code.value; });
      box.querySelector('#other').addEventListener('click', () => { draft = Object.assign(draft, {sentTo: '', code: '', note: ''}); draw(); });
      box.querySelector('#f-code').addEventListener('submit', e => { e.preventDefault(); verify(); });
      return;
    }
    box.innerHTML = `<form class="card acct" id="f-mail" novalidate>${lockSvg}<h2>${L(T.signIn)}</h2>
      <p class="muted">${L(T.signInText)}</p>
      <label class="fld"><span>${L(T.email)}</span><input id="mail" type="email" autocomplete="email" value="${esc(draft.email)}" required></label>
      <label class="check"><input id="ok" type="checkbox" ${draft.accepted ? 'checked' : ''}><span>${L(T.accept)}</span></label>
      ${note()}
      <button class="btn primary big" type="submit">${L(T.send)}</button></form>
      <div class="card acct"><h3>🔑 ${L(KEYT.title)}</h3><p class="muted">${L(KEYT.inApp)}</p></div>`;
    const mail = box.querySelector('#mail'), ok = box.querySelector('#ok');
    mail.addEventListener('input', () => { draft.email = mail.value; });
    ok.addEventListener('change', () => { draft.accepted = ok.checked; });
    box.querySelector('#f-mail').addEventListener('submit', e => { e.preventDefault(); send(); });
  }
  function day(iso) { return new Date(iso).toLocaleDateString(VBL.locale, {day: 'numeric', month: 'long', year: 'numeric'}); }
  function signedIn(user, lic, admin) {
    const p = lic && PLAN[lic.plan];
    let when = '';
    if (lic && lic.ends_at) {
      const left = Math.ceil((new Date(lic.ends_at) - Date.now()) / 86400000);
      when = left > 0 ? fill(L(T.endsOn), day(lic.ends_at), left) : fill(L(T.ended), day(lic.ends_at));
    } else if (lic) when = L(T.noEnd);
    box.innerHTML = `<div class="card acct">
        <h2>${L(T.hello)}</h2><p class="muted">${esc(user.email || '')}</p>
        <div class="plan-now"><span class="pi">${p ? p.icon : '—'}</span><div><span class="faint">${L(T.plan)}</span>
          <b>${p ? esc(L(p)) : L(T.noPlan)}</b><span class="muted">${esc(when)}</span>${lic && lic.note ? `<span class="faint">${esc(lic.note)}</span>` : ''}</div></div>
        <p class="faint" style="font-size:14px">${L(T.appHint)}</p>
        ${note()}
        <div class="row"><a class="btn primary" href="pricing.html">${L(T.change)}</a><a class="btn" href="download.html">⬇ ${L(T.download)}</a>
          <button class="btn ghost" id="out">${L(T.out)}</button></div></div>
      <form class="card acct" id="f-key" novalidate><h3>🔑 ${L(KEYT.title)}</h3><p class="muted">${L(KEYT.text)}</p>
        <div class="row acct-key"><label class="fld"><span>${L(KEYT.field)}</span><input id="key" autocomplete="off" spellcheck="false" maxlength="40"
          placeholder="VBX-XXXX-XXXX-XXXX-XXXX" value="${esc(draft.key)}"></label>
          <button class="btn primary" type="submit">${L(KEYT.use)}</button></div>
        ${draft.keyNote ? `<p class="acct-note${draft.keyBad ? ' bad' : ''}" role="status">${esc(draft.keyNote)}</p>` : ''}</form>
      <div class="card acct">
        <h3>${L(T.data)}</h3><p class="muted">${L(T.dataText)} <a href="privacy.html">→</a></p>
        <div class="row"><button class="btn" id="export">${L(T.export)}</button>
          <button class="btn danger" id="del">${draft.deleting > Date.now() ? L(T.delSure) : L(T.del)}</button></div>
        <p class="faint" style="font-size:13.5px;margin:12px 0 0">${L(T.delText)}</p></div>
      ${admin ? `<div class="card acct"><h3>🛠️ ${L(ADMIN.title)}</h3><p class="muted">${L(ADMIN.text)}</p>
        <div class="row"><a class="btn primary" href="admin.html">${L(ADMIN.open)}</a></div></div>` : ''}`;
    box.querySelector('#out').addEventListener('click', signOut);
    const key = box.querySelector('#key');
    key.addEventListener('input', () => { draft.key = key.value; });
    box.querySelector('#f-key').addEventListener('submit', e => { e.preventDefault(); redeem(); });
    box.querySelector('#export').addEventListener('click', () => exportData(user, lic));
    box.querySelector('#del').addEventListener('click', remove);
  }
  async function draw() {
    if (!BASE || !KEY) return soon();
    let t = null;
    try { t = await token(); } catch (e) { draft.note = e.message; draft.bad = true; }
    if (!t) return signedOut();
    try {
      const user = await call('GET', '/auth/v1/user', null, t);
      const rows = await call('GET', '/rest/v1/licences', null, t, {select: 'plan,ends_at,note,updated_at'});
      let admin = false;
      try { admin = await call('POST', '/rest/v1/rpc/is_admin', {}, t) === true; } catch (e) { /* functions not installed yet */ }
      signedIn(user, (rows || [])[0] || null, admin);
    } catch (e) {
      if (e.status === 401 || e.status === 403) { forget(); return signedOut(); }
      draft.note = e.message; draft.bad = true;
      signedOut();
    }
  }

  // ---- Actions ----
  async function send() {
    const email = draft.email.trim().toLowerCase();
    if (!EMAIL.test(email)) { draft.note = L(T.badEmail); draft.bad = true; return draw(); }
    if (!draft.accepted) { draft.note = L(T.mustAccept); draft.bad = true; return draw(); }
    try {
      await call('POST', '/auth/v1/otp', {email, create_user: true,
        data: {terms: TERMS, terms_at: new Date().toISOString().slice(0, 19) + 'Z', lang: VBL.lang, from: 'site'}},
      null, {redirect_to: location.origin + location.pathname});
      draft = Object.assign(draft, {sentTo: email, note: '', bad: false, code: ''});
    } catch (e) { draft.note = e.message; draft.bad = true; }
    draw();
  }
  async function verify() {
    const code = draft.code.replace(/\s/g, '');
    if (!/^\d{6,10}$/.test(code)) { draft.note = L(T.badCode); draft.bad = true; return draw(); }
    try {
      keep(await call('POST', '/auth/v1/verify', {type: 'email', email: draft.sentTo, token: code}));
      draft = Object.assign(draft, {sentTo: '', code: '', note: '', bad: false});
    } catch (e) { draft.note = e.message; draft.bad = true; }
    draw();
  }
  function planText(plan, ends) {
    const p = PLAN[plan], name = p ? p.icon + ' ' + L(p) : plan;
    return ends ? name + ' · ' + fill(L(T.endsOn), day(ends), Math.max(0, Math.ceil((new Date(ends) - Date.now()) / 86400000))) : name + ' · ' + L(T.noEnd);
  }
  async function redeem() {
    const code = draft.key.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!KEY_SHAPE.test(code)) { draft.keyNote = L(KEYT.shape); draft.keyBad = true; return draw(); }
    try {
      const got = await call('POST', '/rest/v1/rpc/redeem_key', {key_code: code}, await token()) || {};
      if (got.ok) {
        draft.keyNote = fill(L(got.again ? KEYT.again : KEYT.ok), planText(got.plan, got.ends_at)); draft.keyBad = false;
        if (!got.again) draft.key = '';
      } else {
        draft.keyNote = got.error === 'signin' ? L(T.signIn) : L(KEYT[got.error] || KEYT.invalid); draft.keyBad = true;
      }
    } catch (e) { draft.keyNote = e.status === 404 ? L(KEYT.missing) : e.message; draft.keyBad = true; }
    draw();
  }
  async function signOut() {
    const s = session();
    try { if (s) await call('POST', '/auth/v1/logout', null, await token()); } catch (e) { /* signed out here anyway */ }
    forget(); draft.note = ''; draw();
  }
  function exportData(user, lic) {
    const data = {exported_at: new Date().toISOString(), account: {id: user.id, email: user.email, created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at, accepted_terms: (user.user_metadata || {}).terms || null,
      accepted_at: (user.user_metadata || {}).terms_at || null, language: (user.user_metadata || {}).lang || null},
    licence: lic};
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
    a.download = 'vibeblox-account.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function remove() {
    if (draft.deleting < Date.now()) { draft.deleting = Date.now() + 4000; draw(); setTimeout(() => { if (draft.deleting && draft.deleting < Date.now()) draw(); }, 4100); return; }
    try {
      await call('POST', '/rest/v1/rpc/delete_me', {}, await token());
      forget(); draft = {email: '', accepted: false, sentTo: '', code: '', note: L(T.deleted), bad: false, deleting: 0};
    } catch (e) { draft.note = e.message; draft.bad = true; draft.deleting = 0; }
    draw();
  }

  fromLink();
  draw();
  // The link of the e-mail opened in a tab already on this page only changes the #: read it there too.
  addEventListener('hashchange', () => {
    if (!/access_token|error/.test(location.hash)) return;
    draft = Object.assign(draft, {sentTo: '', code: ''});
    fromLink(); draw();
  });
})();
