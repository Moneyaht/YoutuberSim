/* ================= GLOBALS ================= */
const $ = id => document.getElementById(id);
const fmt = n => { if (n >= 1000000) return (n/1000000).toFixed(1) + 'M'; if (n >= 1000) return (n/1000).toFixed(1) + 'K'; return Math.floor(n).toString(); };
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const randFloat = (a,b) => a + Math.random()*(b-a);
const now = () => Date.now();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= SOUND ================= */
let audioCtx = null;
function beep(freq, dur, type = 'sine', vol = 0.08) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch(e) {}
}
const sfx = {
  click: () => beep(600, 0.05, 'square', 0.04),
  success: () => { beep(660, 0.08); setTimeout(() => beep(880, 0.12), 70); },
  donate: () => { beep(880, 0.08); setTimeout(() => beep(1100, 0.08), 80); setTimeout(() => beep(1320, 0.15), 160); },
  levelup: () => { [523, 659, 784, 1047].forEach((f,i) => setTimeout(() => beep(f, 0.15), i*100)); },
  achievement: () => { [784, 988, 1175].forEach((f,i) => setTimeout(() => beep(f, 0.2, 'triangle'), i*120)); },
  error: () => beep(180, 0.2, 'sawtooth', 0.06),
  login: () => { [523, 659, 784].forEach((f,i) => setTimeout(() => beep(f, 0.1, 'sine', 0.06), i*80)); },
  reset: () => { [784, 659, 523, 392].forEach((f,i) => setTimeout(() => beep(f, 0.15, 'triangle', 0.06), i*90)); },
  msg: () => { beep(880, 0.07); setTimeout(() => beep(1100, 0.1), 60); },
  angry: () => { beep(220, 0.15, 'sawtooth', 0.09); setTimeout(() => beep(180, 0.2, 'sawtooth', 0.09), 100); }
};
function toast(msg, type) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
  if (type === 'success') sfx.success();
  else if (type === 'error') sfx.error();
  else if (type === 'donate') sfx.donate();
  else if (type === 'msg') sfx.msg();
  else if (type === 'angry') sfx.angry();
}
function confetti() {
  for (let i = 0; i < 30; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = rand(0, 100) + 'vw';
    c.style.background = `hsl(${rand(0,360)},80%,60%)`;
    c.style.animationDelay = (Math.random() * 0.3) + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3000);
  }
}
function flashScreen() { const f = $('flash'); f.classList.add('show'); setTimeout(() => f.classList.remove('show'), 300); }

/* ================= ACCOUNTS ================= */
const accounts = [];
function hashPass(pass) { let h = 0; for (let i = 0; i < pass.length; i++) h = ((h << 5) - h) + pass.charCodeAt(i), h |= 0; return Math.abs(h).toString(36); }
function findAccount(login) { return accounts.find(a => a.login.toLowerCase() === login.toLowerCase()); }
function createAccount(login, pass, avatar) { const acc = { login, passHash: hashPass(pass), avatar, createdAt: now(), lastLogin: now(), channel: null }; accounts.push(acc); return acc; }

function saveAccountProgress(acc) {
  acc.channel = JSON.parse(JSON.stringify(state.channel));
  acc.videos = JSON.parse(JSON.stringify(state.videos));
  acc.shorts = JSON.parse(JSON.stringify(state.shorts));
  acc.lives = JSON.parse(JSON.stringify(state.lives));
  acc.podcasts = JSON.parse(JSON.stringify(state.podcasts));
  acc.clips = JSON.parse(JSON.stringify(state.clips));
  acc.posts = JSON.parse(JSON.stringify(state.posts));
  acc.inbox = JSON.parse(JSON.stringify(state.inbox));
  acc.skins = JSON.parse(JSON.stringify(state.skins));
  acc.upgrades = JSON.parse(JSON.stringify(state.upgrades));
  acc.extraGoods = JSON.parse(JSON.stringify(state.extraGoods));
  acc.skills = JSON.parse(JSON.stringify(state.skills));
  acc.achievements = JSON.parse(JSON.stringify(state.achievements));
  acc.quests = JSON.parse(JSON.stringify(state.quests));
  acc.leaderboard = JSON.parse(JSON.stringify(state.leaderboard));
  acc.exchange = JSON.parse(JSON.stringify(state.exchange));
  acc.season = JSON.parse(JSON.stringify(state.season));
  acc.cart = JSON.parse(JSON.stringify(state.cart));
  acc.tweets = JSON.parse(JSON.stringify(state.tweets));
  acc.brand = JSON.parse(JSON.stringify(state.brand));
  acc.esports = JSON.parse(JSON.stringify(state.esports));
  acc.brandEvents = JSON.parse(JSON.stringify(state.brandEvents));
  acc.campaign = JSON.parse(JSON.stringify(state.campaign));
  acc.tournaments = JSON.parse(JSON.stringify(state.tournaments));
  acc.tech = JSON.parse(JSON.stringify(state.tech));
  acc.collection = JSON.parse(JSON.stringify(state.collection));
  acc.records = JSON.parse(JSON.stringify(state.records));
  acc.titles = JSON.parse(JSON.stringify(state.titles));
  acc.fanclub = JSON.parse(JSON.stringify(state.fanclub));
  acc.mods = JSON.parse(JSON.stringify(state.mods));
  acc.log = JSON.parse(JSON.stringify(state.log));
  acc.servers = JSON.parse(JSON.stringify(state.servers));
  acc.studioUpgrade = JSON.parse(JSON.stringify(state.studioUpgrade));
  acc.auction = JSON.parse(JSON.stringify(state.auction));
  acc.dailyReward = JSON.parse(JSON.stringify(state.dailyReward));
  acc.onboardingDone = state.onboardingDone;
  acc.settings = JSON.parse(JSON.stringify(state.settings));
  acc.taxRegistered = state.taxRegistered;
  acc.creditRating = state.creditRating;
  acc.lastLogin = now();
}
function loadAccountProgress(acc) {
  state.channel = JSON.parse(JSON.stringify(acc.channel));
  state.videos = JSON.parse(JSON.stringify(acc.videos || []));
  state.shorts = JSON.parse(JSON.stringify(acc.shorts || []));
  state.lives = JSON.parse(JSON.stringify(acc.lives || []));
  state.podcasts = JSON.parse(JSON.stringify(acc.podcasts || []));
  state.clips = JSON.parse(JSON.stringify(acc.clips || []));
  state.posts = JSON.parse(JSON.stringify(acc.posts || []));
  state.inbox = JSON.parse(JSON.stringify(acc.inbox || []));
  state.skins = JSON.parse(JSON.stringify(acc.skins || state.skins));
  state.upgrades = JSON.parse(JSON.stringify(acc.upgrades || state.upgrades));
  state.extraGoods = JSON.parse(JSON.stringify(acc.extraGoods || state.extraGoods));
  state.skills = JSON.parse(JSON.stringify(acc.skills || state.skills));
  state.achievements = JSON.parse(JSON.stringify(acc.achievements || state.achievements));
  state.quests = JSON.parse(JSON.stringify(acc.quests || []));
  state.leaderboard = JSON.parse(JSON.stringify(acc.leaderboard || state.leaderboard));
  state.exchange = JSON.parse(JSON.stringify(acc.exchange || { rate: 1, history: [1], timer: 0 }));
  state.season = JSON.parse(JSON.stringify(acc.season || { number: 1, timeLeft: 300, theme: 'Клатч-сезон', bonus: 'x1.2 к просмотрам' }));
  state.cart = JSON.parse(JSON.stringify(acc.cart || []));
  state.tweets = JSON.parse(JSON.stringify(acc.tweets || []));
  state.brand = JSON.parse(JSON.stringify(acc.brand || { owned: [], markup: 'medium', active: false, totalIncome: 0 }));
  state.esports = JSON.parse(JSON.stringify(acc.esports || { holdings: {}, assets: initEsportsAssets() }));
  state.brandEvents = JSON.parse(JSON.stringify(acc.brandEvents || initBrandEvents()));
  state.campaign = JSON.parse(JSON.stringify(acc.campaign || initCampaign()));
  state.tournaments = JSON.parse(JSON.stringify(acc.tournaments || { wins: 0, played: 0 }));
  state.tech = JSON.parse(JSON.stringify(acc.tech || initTech()));
  state.collection = JSON.parse(JSON.stringify(acc.collection || { viewed: [] }));
  state.records = JSON.parse(JSON.stringify(acc.records || { bestVideo: 0, bestStream: 0, biggestDonate: 0, bestDay: 0 }));
  state.titles = JSON.parse(JSON.stringify(acc.titles || ['Новичок']));
  state.fanclub = JSON.parse(JSON.stringify(acc.fanclub || { active: false, members: 0, totalIncome: 0 }));
  state.mods = JSON.parse(JSON.stringify(acc.mods || []));
  state.log = JSON.parse(JSON.stringify(acc.log || []));
  state.servers = JSON.parse(JSON.stringify(acc.servers || { current: 'ru', owned: ['ru'] }));
  state.studioUpgrade = JSON.parse(JSON.stringify(acc.studioUpgrade || { level: 0, income: 0 }));
  state.auction = JSON.parse(JSON.stringify(acc.auction || { lots: [] }));
  state.dailyReward = JSON.parse(JSON.stringify(acc.dailyReward || { lastClaim: 0, streak: 0 }));
  state.onboardingDone = acc.onboardingDone || false;
  state.settings = JSON.parse(JSON.stringify(acc.settings || defaultSettings()));
  state.taxRegistered = acc.taxRegistered || false;
  state.creditRating = acc.creditRating || 50;
  state._currentLogin = acc.login;
}

/* ================= STATE ================= */
function initEsportsAssets() {
  return [
    { id: 'fncs', name: 'FNCS Tournament', ticker: 'FNCS', icon: '🏆', price: 100, history: [100], owned: 0 },
    { id: 'liquid', name: 'Team Liquid', ticker: 'TL', icon: '🐴', price: 250, history: [250], owned: 0 },
    { id: 'falcons', name: 'Team Falcons', ticker: 'FLCN', icon: '🦅', price: 180, history: [180], owned: 0 },
    { id: 'fortnite', name: 'Индекс Fortnite', ticker: 'FN', icon: '🎮', price: 150, history: [150], owned: 0 },
    { id: 'epic', name: 'Epic Games', ticker: 'EPIC', icon: '💎', price: 320, history: [320], owned: 0 }
  ];
}
function initBrandEvents() {
  return [
    { id: 'epic', name: 'Epic Games', icon: '🎮', title: 'Коллаб с Epic Games', desc: 'Epic Games предлагает совместный ивент: эксклюзивный скин по твоему заказу. Нужно 15K подписчиков.', reqSubs: 15000, reward: 1500, rewardSubs: 5000, done: false, claimed: false },
    { id: 'gfuel', name: 'GFuel', icon: '🥤', title: 'Энергетик GFuel', desc: 'GFuel хочет спонсировать твой канал. Нужно 8K подписчиков.', reqSubs: 8000, reward: 800, rewardSubs: 2000, done: false, claimed: false },
    { id: 'secretlab', name: 'Secretlab', icon: '💺', title: 'Кресло Secretlab', desc: 'Secretlab дарит кресло и спонсирует стрим. Нужно 25K подписчиков.', reqSubs: 25000, reward: 2000, rewardSubs: 8000, done: false, claimed: false },
    { id: 'logitech', name: 'Logitech G', icon: '🖱️', title: 'Лимитка Logitech G', desc: 'Logitech G выпускает лимитированную мышку с твоим логотипом. Нужно 50K подписчиков.', reqSubs: 50000, reward: 3500, rewardSubs: 15000, done: false, claimed: false }
  ];
}
function initCampaign() {
  return { step: 0, steps: [
    { text: 'Набери 5 000 подписчиков', check: () => state.channel.subs >= 5000, reward: 300, ic: '👥' },
    { text: 'Опубликуй 3 видео', check: () => state.videos.length >= 3, reward: 200, ic: '🎬' },
    { text: 'Проведи первый стрим', check: () => state.lives.length >= 1, reward: 250, ic: '🔴' },
    { text: 'Выиграй турнир', check: () => state.tournaments.wins >= 1, reward: 400, ic: '🏆' },
    { text: 'Запусти бренд', check: () => state.brand.active, reward: 300, ic: '👕' },
    { text: 'Набери 25 000 подписчиков', check: () => state.channel.subs >= 25000, reward: 600, ic: '👥' },
    { text: 'Купи ПК 360 FPS', check: () => state.upgrades.find(u => u.id === 'pc')?.owned, reward: 500, ic: '🖲️' },
    { text: 'Займи Топ-1 в трендах', check: () => state.leaderboard.some(u => u.isMe && u.subs >= Math.max(...state.leaderboard.filter(x => !x.isMe).map(x => x.subs))), reward: 1000, ic: '🥇' },
    { text: 'Набери 100 000 подписчиков', check: () => state.channel.subs >= 100000, reward: 1500, ic: '💯' },
    { text: 'Стань легендой YouTube', check: () => state.channel.subs >= 1000000, reward: 5000, ic: '👑' }
  ], done: false };
}
function initTech() {
  return [
    { id: 'podcast', name: 'Подкасты', icon: '🎙', desc: 'Открывает формат «Подкаст»', cost: 500, researched: true },
    { id: 'doc', name: 'Документалки', icon: '📽', desc: 'Длинные видео 30+ мин (×1.5 к времени просмотра)', cost: 1000, researched: false },
    { id: 'merch', name: 'Мерч-магазин', icon: '👕', desc: 'Открывает «Мой Бренд» без 5K сабов', cost: 1500, researched: false },
    { id: 'editing', name: 'Про-монтаж', icon: '✂️', desc: '+15% к доходу с видео', cost: 2000, researched: false },
    { id: 'ai', name: 'AI-помощник', icon: '🤖', desc: '+20% к просмотрам', cost: 3000, researched: false },
    { id: 'vpn', name: 'VPN-серверы', icon: '🌍', desc: 'Открывает переезд на серверы', cost: 2500, researched: false }
  ];
}
function defaultSettings() {
  return { music: false, cursor: false, autoTheme: false, hotkeys: true };
}
const state = {
  channel: { name: 'FortnitePro', avatar: '😎', subs: 1200, views: 45000, likes: 3200, vbucks: 500, energy: 100, totalViews: 45000, watchTime: 12400, xp: 0, level: 1, reputation: 100, credit: 0, hype: 0 },
  videos: [], shorts: [], lives: [], podcasts: [], clips: [], posts: [], inbox: [],
  cart: [],
  skins: [
    { id: 'siren', name: 'Сирена Нуар + Ледоруб', icon: '🖤', desc: 'Тёмный стиль, +CTR', ctr: 1.15, price: 800, owned: false },
    { id: 'clix', name: 'Clix + Бэкпак FNCS', icon: '⚡', desc: 'Киберспортивный вайб', ctr: 1.25, price: 1200, owned: false },
    { id: 'mrsavage', name: 'MrSavage + Айрон', icon: '🦁', desc: 'Про-скин', ctr: 1.2, price: 1000, owned: false },
    { id: 'agent', name: 'Двойной агент Молчанка', icon: '🕵️', desc: 'Секретный агент', ctr: 1.1, price: 600, owned: false },
    { id: 'kasane', name: 'Касанэ Тето', icon: '🌸', desc: 'Аниме-стиль', ctr: 1.18, price: 900, owned: false },
    { id: 'aspen', name: 'Осина + Деревяшка из StW', icon: '🪵', desc: 'Ретро-скин', ctr: 1.12, price: 700, owned: false }
  ],
  upgrades: [
    { id: 'mic', name: 'Микрофон Blue Yeti', icon: '🎤', price: 300, desc: '+10% к просмотрам', owned: false, rating: 4.8, reviews: 1243, discount: 0 },
    { id: 'capture', name: 'Карта захвата для PS4', icon: '📹', price: 500, desc: '+15% к просмотрам', owned: false, rating: 4.6, reviews: 876, discount: 0 },
    { id: 'monitor', name: 'Монитор 240Hz', icon: '🖥️', price: 700, desc: '+10% к CTR', owned: false, rating: 4.9, reviews: 2104, discount: 0 },
    { id: 'editor', name: 'Монтажёр', icon: '✂️', price: 1000, desc: '+20% к доходам', owned: false, rating: 4.7, reviews: 654, discount: 0 },
    { id: 'pc', name: 'ПК 360 FPS', icon: '🖲️', price: 1500, desc: '+25% к просмотрам', owned: false, rating: 5.0, reviews: 3456, discount: 0 },
    { id: 'author', name: 'Код Автора', icon: '🏷️', price: 800, desc: '+30% к V-Bucks с видео', owned: false, rating: 4.5, reviews: 432, discount: 0 }
  ],
  extraGoods: [
    { id: 'chair', name: 'Игровое кресло Secretlab', icon: '💺', price: 600, desc: '+5% к энергии', owned: false, rating: 4.8, reviews: 987, discount: 15 },
    { id: 'cam', name: 'Веб-камера Logitech Brio', icon: '📷', price: 400, desc: '+5% к подписчикам', owned: false, rating: 4.7, reviews: 654, discount: 0 },
    { id: 'light', name: 'Кольцевая лампа', icon: '💡', price: 250, desc: '+3% к CTR', owned: false, rating: 4.6, reviews: 321, discount: 10 },
    { id: 'green', name: 'Зелёный экран', icon: '🟩', price: 350, desc: '+5% к доходам', owned: false, rating: 4.4, reviews: 210, discount: 0 },
    { id: 'sound', name: 'Акустика Dolby', icon: '🔊', price: 450, desc: '+5% к донатам', owned: false, rating: 4.8, reviews: 543, discount: 0 },
    { id: 'desk', name: 'Стол с подсветкой', icon: '🪑', price: 300, desc: '+3% к просмотрам', owned: false, rating: 4.5, reviews: 198, discount: 0 }
  ],
  skills: [
    { id: 'edit', name: 'Монтаж', icon: '✂️', desc: '+5% к доходу за уровень', lvl: 0, max: 5, cost: 150 },
    { id: 'marketing', name: 'Маркетинг', icon: '📢', desc: '+5% к просмотрам за уровень', lvl: 0, max: 5, cost: 150 },
    { id: 'streaming', name: 'Стриминг', icon: '🔴', desc: '+10% к донатам за уровень', lvl: 0, max: 5, cost: 200 },
    { id: 'charisma', name: 'Харизма', icon: '💫', desc: '+3% к подписчикам за уровень', lvl: 0, max: 5, cost: 180 }
  ],
  trend: 'Клатч 1v3',
  live: null,
  liveLobby: null,
  liveHistory: [],
  studioTab: 'dashboard',
  notifications: [],
  achievements: [
    { id: 'first1k', name: 'Первая тысяча', desc: 'Набрать 1 000 подписчиков', reward: 100, done: false },
    { id: 'vids5', name: 'Контент-мейкер', desc: 'Опубликовать 5 видео', reward: 150, done: false },
    { id: 'views50k', name: 'Полтинник', desc: '50 000 просмотров', reward: 200, done: false },
    { id: 'streamer', name: 'В эфире', desc: 'Провести первый стрим', reward: 120, done: false },
    { id: 'top1', name: 'Топ-1', desc: 'Занять 1 место в трендах', reward: 500, done: false },
    { id: 'rich', name: 'Богач', desc: 'Накопить 2 000 V-Bucks', reward: 250, done: false },
    { id: 'subs10k', name: 'Десять тысяч', desc: '10 000 подписчиков', reward: 300, done: false },
    { id: 'prestige', name: 'Престиж', desc: 'Перезапустить канал', reward: 1000, done: false }
  ],
  quests: [],
  leaderboard: [
    { name: 'MrSavage', subs: 850000, icon: '🦁' },
    { name: 'Clix', subs: 720000, icon: '⚡' },
    { name: 'Ninja', subs: 610000, icon: '🥷' },
    { name: 'Rubius', subs: 540000, icon: '🐐' },
    { name: 'FortnitePro', subs: 1200, icon: '😎', isMe: true },
    { name: 'SypherPK', subs: 430000, icon: '🎮' },
    { name: 'Timofey', subs: 380000, icon: '🎯' },
    { name: 'EugenBro', subs: 320000, icon: '🎪' },
    { name: 'T2x2', subs: 290000, icon: '🎲' },
    { name: 'Buster', subs: 250000, icon: '🎸' }
  ],
  competitors: [
    { name: 'MrSavage', icon: '🦁', subs: 850000, growth: 50 },
    { name: 'Clix', icon: '⚡', subs: 720000, growth: 45 },
    { name: 'Ninja', icon: '🥷', subs: 610000, growth: 40 },
    { name: 'Rubius', icon: '🐐', subs: 540000, growth: 35 }
  ],
  exchange: { rate: 1, history: [1], timer: 0 },
  season: { number: 1, timeLeft: 300, theme: 'Клатч-сезон', bonus: 'x1.2 к просмотрам' },
  commentsPool: [
    'Крутой ролик! 🔥', 'Когда следующий стрим?', 'Скин просто топ!', 'Изи катка!', 'Лайк за контент!',
    'Подписка!', 'Сделай гайд по стройке!', 'Ты лучший!', 'Это было эпично!', 'Клатч 1v3 шикарен!'
  ],
  haterNames: ['ToxicKing','HaterPro','NoobHater','FlameBot','CringeLord','SaltMine','RageQuitter','BadVibes','TrollFace','DislikeBot','CryBaby','ToxicAvenger'],
  haterComments: [
    'Это видео — полный отстой! 👎', 'Скучно, даже досматривать не стал', 'Кликбейт! Контента ноль',
    'Ты вообще играть умеешь?', 'Скин ужасный, как и ролик', 'Отписка, надоел',
    'Монтаж кринж, автор не умеет', 'Лучше бы не снимал', 'Верни время, потраченное на это'
  ],
  streamUsers: [
    'GamerX', 'ProKiller', 'NoobMaster', 'FortniteFan', 'L33T', 'SniperPro', 'ClixFan', 'BuilderPro',
    'StormChaser', 'DefaultDancer', 'TiltedTower', 'RustLord', 'DriftKing', 'LootLlama', 'ShadowOps',
    'ZeroPoint', 'VictoryRoyale', 'PumpShotgun', 'EditGod', 'CrankMaster', 'GliderGuy', 'BushCamper',
    'RebootCard', 'SlurpJuice', 'MidasTouch', 'RavenSkin', 'PeelyFan', 'FishStick', 'Meowscles', 'KitFan',
    'SkyeFan', 'BrutusBoss', 'AuraQueen', 'CrystalKing', 'GoldDigger', 'TrophyHunter', 'ZoneWarrior',
    'HotDrop', 'MythicMan', 'HarvestHero', 'V-BucksHunter', 'PixelPirate', 'TurboBuild', 'ClutchKing'
  ],
  mrGamerMessages: [
    'Йо, это MrGamerPro! Крутой стрим! 🔥', 'Я тут! Погнали катку? 🎮', 'Этот скин — топ! Откуда? 👀',
    'Лови донат, братан! 💎', 'Ты лучший стример на платформе! 🏆', 'Клатч был просто космос! 🚀',
    'Подписался на канал! 🔔', 'Давай коллаб? У меня 100k сабов!', 'Чат, вы видели этот занос?! 😱'
  ],
  viewerProfile: {},
  titleTemplates: [
    'Я НЕ ВЕРИЛ ЧТО ЭТО РАБОТАЕТ...', '100 ДНЕЙ В FORTNITE', 'САМЫЙ СЛОЖНЫЙ ЧЕЛЛЕНДЖ',
    'ЭПИЧНЫЙ КЛАТЧ 1v3?!', 'НОВЫЙ РЕКОРД! 😱', 'ТОП-1 ИГРОК МИРА??', 'ЭТОТ СКИН ИМБА!',
    'НЕВЕРОЯТНАЯ ПОБЕДА!', 'СТРОЙКА 90С ЗА 3 СЕКУНДЫ', 'ЛУЧШИЙ МОМЕНТ СЕЗОНА'
  ],
  hotkeysEnabled: true,
  _currentLogin: null,
  _resetCooldown: 0,
  _loginAttempts: 0,
  tweets: [],
  xTrends: [
    { cat: 'Тренд в России', name: '#Fortnite', count: '125K твитов' },
    { cat: 'Киберспорт', name: 'FNCS Major', count: '89K твитов' },
    { cat: 'Тренд', name: 'MrSavage', count: '45K твитов' },
    { cat: 'Тренд', name: 'Clix 1v1', count: '32K твитов' },
    { cat: 'Тренд', name: 'Новый сезон', count: '28K твитов' }
  ],
  xWhoToFollow: [
    { name: 'Clix', handle: '@clix', icon: '⚡', following: false },
    { name: 'MrSavage', handle: '@MrSavage', icon: '🦁', following: false },
    { name: 'Rubius', handle: '@Rubius', icon: '🐐', following: false },
    { name: 'Ninja', handle: '@Ninja', icon: '🥷', following: false }
  ],
  brand: { owned: [], markup: 'medium', active: false, totalIncome: 0 },
  esports: { holdings: {}, assets: initEsportsAssets() },
  brandEvents: initBrandEvents(),
  campaign: initCampaign(),
  tournaments: { wins: 0, played: 0 },
  tech: initTech(),
  collection: { viewed: [] },
  records: { bestVideo: 0, bestStream: 0, biggestDonate: 0, bestDay: 0 },
  titles: ['Новичок'],
  fanclub: { active: false, members: 0, totalIncome: 0 },
  mods: [],
  log: [],
  servers: { current: 'ru', owned: ['ru'] },
  studioUpgrade: { level: 0, income: 0 },
  auction: { lots: [] },
  dailyReward: { lastClaim: 0, streak: 0 },
  onboardingDone: false,
  settings: defaultSettings(),
  taxRegistered: false,
  creditRating: 50,
  _lastEnergyWarn: 0,
  _audioEl: null,
  _musicInterval: null
};