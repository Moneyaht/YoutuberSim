/* ================= HOTKEYS ================= */
document.addEventListener('keydown', (e) => {
  if (!state.settings?.hotkeys) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const k = e.key.toLowerCase();
  if (k === 'c') { $('btnCreate')?.click(); e.preventDefault(); }
  else if (k === 's') { $('btnSleep')?.click(); e.preventDefault(); }
  else if (k === 'l') { currentView = 'live'; document.querySelectorAll('.side-item[data-view]').forEach(i => i.classList.toggle('active', i.dataset.view === 'live')); renderYT(); e.preventDefault(); }
  else if (k === '1') document.querySelector('.tab[data-site="yt"]')?.click();
  else if (k === '2') document.querySelector('.tab[data-site="studio"]')?.click();
  else if (k === '3') document.querySelector('.tab[data-site="amazon"]')?.click();
  else if (k === '4') document.querySelector('.tab[data-site="locker"]')?.click();
  else if (k === '5') document.querySelector('.tab[data-site="x"]')?.click();
  else if (k === 't') toggleTheme();
  else if (k === '?') { toast('Клавиши: C-создать, S-сон, L-стрим, 1-5-вкладки, T-тема', 'success'); }
});

/* ================= THEME ================= */
function toggleTheme() {
  document.body.classList.toggle('light');
  toast(document.body.classList.contains('light') ? '☀️ Светлая тема' : '🌙 Тёмная тема');
}

/* ================= SLEEP BUTTON ================= */
$('btnSleep')?.addEventListener('click', () => {
  state.channel.energy = Math.min(100, state.channel.energy + 50);
  updateEnergy(); toast('😴 +50 энергии!', 'success');
});

/* ================= AVATAR SETTINGS ================= */
$('avatarBtn')?.addEventListener('click', () => {
  const modal = $('modalContent');
  const acc = findAccount(state._currentLogin);
  const createdStr = acc ? new Date(acc.createdAt).toLocaleString('ru-RU') : '—';
  modal.innerHTML = `
    <h3>⚙️ Настройки аккаунта</h3>
    <div style="background:#121212;border-radius:10px;padding:12px;margin-bottom:14px;font-size:13px;line-height:1.8">
      <b style="color:#3ea6ff">👤 Ник:</b> ${state._currentLogin || state.channel.name}<br>
      <b style="color:#3ea6ff">📅 Дата регистрации:</b> ${createdStr}<br>
      <b style="color:#3ea6ff">📹 Всего видео:</b> ${state.videos.length + state.shorts.length + state.lives.length + state.podcasts.length}<br>
      <b style="color:#3ea6ff">⭐ Уровень:</b> ${state.channel.level}<br>
      <b style="color:#3ea6ff">💎 V-Bucks:</b> ${state.channel.vbucks}<br>
      <b style="color:#3ea6ff">🏆 Титулы:</b> ${state.titles.join(', ')}
    </div>
    <label>Название канала</label>
    <input id="setName" value="${state.channel.name}" maxlength="30">
    <label>Эмодзи-аватарка</label>
    <input id="setAvatar" value="${state.channel.avatar}" maxlength="4">
    <button class="mbtn" id="saveSettings">💾 Сохранить</button>
    <button class="mbtn sec" id="changePassBtn">🔑 Сменить пароль</button>
    <button class="mbtn sec" id="toggleThemeBtn">🌓 Сменить тему</button>
    <button class="mbtn sec" id="prestigeBtn">🌟 Престиж (1M сабов)</button>
    <button class="mbtn danger" id="resetBtn">🗑 Сбросить прогресс</button>
    <button class="mbtn sec" id="deleteAccBtn">❌ Удалить аккаунт</button>
    <button class="mbtn sec" id="logoutBtn">🚪 Выйти</button>
    <button class="mbtn sec" id="closeSettings">Закрыть</button>`;
  $('modalBg').classList.add('show');
  $('closeSettings').addEventListener('click', () => $('modalBg').classList.remove('show'));
  $('saveSettings').addEventListener('click', () => {
    state.channel.name = $('setName').value.trim() || state.channel.name;
    state.channel.avatar = $('setAvatar').value.trim() || state.channel.avatar;
    updateAvatar();
    if (acc) { acc.avatar = state.channel.avatar; saveAccountProgress(acc); }
    $('modalBg').classList.remove('show');
    toast('✅ Настройки сохранены', 'success'); renderYT(); renderX();
  });
  $('changePassBtn').addEventListener('click', () => {
    const m = $('modalContent');
    m.innerHTML = `<h3>🔑 Смена пароля</h3>
      <label>Старый пароль</label><input id="oldPass" type="password">
      <label>Новый пароль</label><input id="newPass" type="password">
      <label>Подтвердите</label><input id="newPass2" type="password">
      <button class="mbtn" id="savePass">Сменить</button>
      <button class="mbtn sec" id="cancelPass">Отмена</button>`;
    $('cancelPass').addEventListener('click', () => $('modalBg').classList.remove('show'));
    $('savePass').addEventListener('click', () => {
      const oldP = $('oldPass').value, newP = $('newPass').value, newP2 = $('newPass2').value;
      if (!acc || acc.passHash !== hashPass(oldP)) { toast('❌ Старый пароль неверен', 'error'); sfx.error(); return; }
      if (newP.length < 4) { toast('❌ Минимум 4 символа', 'error'); sfx.error(); return; }
      if (newP !== newP2) { toast('❌ Не совпадают', 'error'); sfx.error(); return; }
      acc.passHash = hashPass(newP); $('modalBg').classList.remove('show');
      toast('✅ Пароль изменён', 'success');
    });
  });
  $('toggleThemeBtn').addEventListener('click', () => { toggleTheme(); $('modalBg').classList.remove('show'); });
  $('prestigeBtn').addEventListener('click', () => { $('modalBg').classList.remove('show'); prestige(); });
  $('resetBtn').addEventListener('click', () => { $('modalBg').classList.remove('show'); openResetModal(); });
  $('deleteAccBtn').addEventListener('click', () => {
    if (!confirm('Удалить аккаунт? Необратимо.')) return;
    const idx = accounts.findIndex(a => a.login === state._currentLogin);
    if (idx >= 0) accounts.splice(idx, 1);
    $('modalBg').classList.remove('show'); logout();
    toast('❌ Аккаунт удалён', 'success');
  });
  $('logoutBtn').addEventListener('click', () => {
    if (acc) saveAccountProgress(acc);
    $('modalBg').classList.remove('show'); logout();
  });
});

/* ================= LOGOUT ================= */
function logout() {
  if (state.live) {
    clearInterval(liveTickInterval);
    clearInterval(liveChatInterval);
    clearInterval(liveReactionsInterval);
    state.live = null;
  }
  state._currentLogin = null;
  $('authScreen').classList.remove('hidden');
  $('loginPass').value = '';
  renderSavedAccounts(); switchAuth('login');
  toast('🚪 Вы вышли из аккаунта', 'success');
}

/* ================= RESET MODAL ================= */
function openResetModal() {
  if (now() < state._resetCooldown) { const left = Math.ceil((state._resetCooldown - now()) / 1000); toast(`⏳ Кулдаун: ещё ${left} сек`, 'error'); return; }
  const modal = $('modalContent');
  modal.innerHTML = `
    <h3>🗑 Сброс прогресса</h3>
    <p style="color:#aaa;font-size:13px;margin-bottom:14px">Выберите, что сбросить. Необратимо!</p>
    <div class="reset-option" data-mode="all"><div class="ric">💥</div><div class="rbody"><div class="rtitle">Сбросить всё</div><div class="rdesc">Полный вайп</div></div></div>
    <div class="reset-option" data-mode="content"><div class="ric">🎬</div><div class="rbody"><div class="rtitle">Только контент</div><div class="rdesc">Видео, Shorts, стримы, подкасты</div></div></div>
    <div class="reset-option" data-mode="economy"><div class="ric">💰</div><div class="rbody"><div class="rtitle">Только экономика</div><div class="rdesc">V-Bucks, скины, апгрейды</div></div></div>
    <button class="mbtn sec" id="resetExportBtn">💾 Экспорт сохранения</button>
    <button class="mbtn sec" id="resetCancel">Отмена</button>`;
  $('modalBg').classList.add('show');
  $('resetCancel').addEventListener('click', () => $('modalBg').classList.remove('show'));
  $('resetExportBtn').addEventListener('click', exportSave);
  modal.querySelectorAll('.reset-option').forEach(opt => opt.addEventListener('click', () => confirmReset(opt.dataset.mode)));
}
function confirmReset(mode) {
  const modal = $('modalContent');
  const names = { all: 'всё', content: 'контент', economy: 'экономику' };
  modal.innerHTML = `
    <h3>⚠️ Подтверждение</h3>
    <p style="color:#aaa;font-size:13px;margin-bottom:14px">Сбросить <b style="color:#e74c3c">${names[mode]}</b>. Введите <b>УДАЛИТЬ</b>:</p>
    <input id="resetConfirmInput" placeholder="УДАЛИТЬ" style="text-align:center;font-size:16px;letter-spacing:2px">
    <button class="mbtn danger" id="resetConfirmBtn">Сбросить</button>
    <button class="mbtn sec" id="resetBackBtn">Назад</button>`;
  $('resetConfirmInput').focus();
  $('resetBackBtn').addEventListener('click', openResetModal);
  $('resetConfirmBtn').addEventListener('click', () => {
    if ($('resetConfirmInput').value.trim().toUpperCase() !== 'УДАЛИТЬ') { toast('❌ Введите УДАЛИТЬ', 'error'); sfx.error(); return; }
    doReset(mode);
  });
}
function doReset(mode) {
  flashScreen(); sfx.reset();
  if (mode === 'all') {
    state.channel = { name: state._currentLogin || 'FortnitePro', avatar: state.channel.avatar, subs: 0, views: 0, likes: 0, vbucks: 0, energy: 100, totalViews: 0, watchTime: 0, xp: 0, level: 1, reputation: 100, credit: 0, hype: 0 };
    state.videos = []; state.shorts = []; state.lives = []; state.podcasts = []; state.clips = []; state.posts = []; state.inbox = []; state.cart = [];
    state.skins.forEach(s => s.owned = false);
    state.upgrades.forEach(u => u.owned = false);
    state.extraGoods.forEach(g => g.owned = false);
    state.skills.forEach(s => s.lvl = 0);
    state.achievements.forEach(a => a.done = false);
    state.quests = []; newQuests();
    state.leaderboard.forEach(u => { if (u.isMe) u.subs = 0; });
    state.exchange = { rate: 1, history: [1], timer: 0 };
    state.season = { number: 1, timeLeft: 300, theme: 'Клатч-сезон', bonus: 'x1.2 к просмотрам' };
    state.tweets = []; state.brand = { owned: [], markup: 'medium', active: false, totalIncome: 0 };
    state.esports = { holdings: {}, assets: initEsportsAssets() };
    state.brandEvents = initBrandEvents();
    state.campaign = initCampaign();
    state.tournaments = { wins: 0, played: 0 };
    state.tech = initTech();
    state.collection = { viewed: [] };
    state.records = { bestVideo: 0, bestStream: 0, biggestDonate: 0, bestDay: 0 };
    state.titles = ['Новичок'];
    state.fanclub = { active: false, members: 0, totalIncome: 0 };
    state.mods = []; state.log = [];
    state.servers = { current: 'ru', owned: ['ru'] };
    state.studioUpgrade = { level: 0, income: 0 };
    state.auction = { lots: [] };
    state.dailyReward = { lastClaim: 0, streak: 0 };
    state.taxRegistered = false; state.creditRating = 50;
  } else if (mode === 'content') {
    state.videos = []; state.shorts = []; state.lives = []; state.podcasts = []; state.clips = []; state.posts = []; state.tweets = [];
  } else if (mode === 'economy') {
    state.channel.vbucks = 0; state.channel.credit = 0;
    state.skins.forEach(s => s.owned = false);
    state.upgrades.forEach(u => u.owned = false);
    state.extraGoods.forEach(g => g.owned = false);
    state.cart = [];
    state.brand = { owned: [], markup: 'medium', active: false, totalIncome: 0 };
    state.esports.holdings = {};
    state.esports.assets.forEach(a => a.owned = 0);
  }
  const acc = findAccount(state._currentLogin);
  if (acc) saveAccountProgress(acc);
  state._resetCooldown = now() + 10000;
  $('modalBg').classList.remove('show');
  updateAllUI();
  toast(`🗑 Сброшено: ${mode === 'all' ? 'всё' : mode === 'content' ? 'контент' : 'экономика'}`, 'success');
  notify('🗑', `Прогресс сброшен (${mode})`);
  addLog('🗑', `Сброс: ${mode}`);
  renderYT(); renderX();
}
function exportSave() {
  const data = JSON.stringify(state);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'fortnite_youtube_save.json'; a.click();
  URL.revokeObjectURL(url);
  toast('💾 Сохранение экспортировано', 'success');
}

/* ================= AUTH ================= */
let authMode = 'login'; let regAvatar = '😎'; let captchaCells = []; let captchaSelected = [];
function initAuth() {
  $('authScreen').classList.remove('hidden');
  $('tabLogin').addEventListener('click', () => switchAuth('login'));
  $('tabRegister').addEventListener('click', () => switchAuth('register'));
  $('btnLogin').addEventListener('click', doLogin);
  $('btnRegister').addEventListener('click', doRegister);
  $('btnGuest').addEventListener('click', doGuest);
  $('forgotPass').addEventListener('click', doForgot);
  document.querySelectorAll('.toggle-pw').forEach(b => {
    b.addEventListener('click', () => { const t = $(b.dataset.target); t.type = t.type === 'password' ? 'text' : 'password'; });
  });
  $('regPass').addEventListener('input', updateStrength);
  document.querySelectorAll('#regAvatars button:not(.dice)').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#regAvatars button').forEach(x => x.classList.remove('selected'));
      b.classList.add('selected'); regAvatar = b.dataset.av;
    });
  });
  $('diceAvatar').addEventListener('click', () => {
    const avs = ['😎','🔥','🎮','⚡','🦁','🥷','💎','👑','🌟','🎯','🧙','🐉'];
    regAvatar = pick(avs);
    document.querySelectorAll('#regAvatars button').forEach(x => x.classList.toggle('selected', x.dataset.av === regAvatar));
    toast('🎲 Аватарка: ' + regAvatar);
  });
  $('captchaConfirm').addEventListener('click', checkCaptcha);
  renderSavedAccounts();
}
function switchAuth(mode) {
  authMode = mode;
  $('tabLogin').classList.toggle('active', mode === 'login');
  $('tabRegister').classList.toggle('active', mode === 'register');
  $('loginForm').style.display = mode === 'login' ? 'block' : 'none';
  $('registerForm').style.display = mode === 'register' ? 'block' : 'none';
  $('authTitle').textContent = mode === 'login' ? 'Вход в аккаунт' : 'Создание аккаунта';
  $('authSub').textContent = mode === 'login' ? 'Введите ник и пароль' : 'Придумайте ник и пароль';
  hideError();
}
function showError(msg) { const e = $('authError'); e.textContent = msg; e.classList.add('show'); }
function hideError() { $('authError').classList.remove('show'); }
function updateStrength() {
  const p = $('regPass').value; let score = 0;
  if (p.length >= 4) score++; if (p.length >= 8) score++;
  if (/[A-ZА-Я]/.test(p)) score++; if (/\d/.test(p)) score++;
  const bars = $('regStrength').children;
  for (let i = 0; i < 4; i++) { bars[i].className = ''; if (i < score) bars[i].classList.add('s' + Math.max(1, score)); }
}
function validateNick(nick) { return /^[A-Za-zА-Яа-я0-9_]{3,20}$/.test(nick); }
function doLogin() {
  hideError();
  const login = $('loginName').value.trim(); const pass = $('loginPass').value;
  if (!login || !pass) { showError('Введите ник и пароль'); sfx.error(); return; }
  const acc = findAccount(login);
  if (!acc) { showError('Аккаунт не найден. Зарегистрируйтесь!'); sfx.error(); return; }
  if (acc.passHash !== hashPass(pass)) {
    state._loginAttempts++; showError('Неверный пароль'); sfx.error();
    $('loginPass').classList.add('error'); setTimeout(() => $('loginPass').classList.remove('error'), 400);
    if (state._loginAttempts >= 3) showCaptcha();
    return;
  }
  state._loginAttempts = 0;
  startLoading(() => {
    loadAccountProgress(acc);
    $('authScreen').classList.add('hidden'); sfx.login();
    toast(`👋 С возвращением, ${acc.login}!`, 'success');
    updateAllUI(); renderYT(); renderX();
    startGameTicks();
    if (!state.onboardingDone) showOnboarding(0);
  });
}
function doRegister() {
  hideError();
  const login = $('regName').value.trim(); const pass = $('regPass').value; const pass2 = $('regPass2').value;
  if (!validateNick(login)) { showError('Ник: 3–20 символов, буквы/цифры/_, без пробелов'); sfx.error(); return; }
  if (findAccount(login)) { showError('Такой ник уже занят'); sfx.error(); return; }
  if (pass.length < 4) { showError('Пароль минимум 4 символа'); sfx.error(); return; }
  if (pass !== pass2) { showError('Пароли не совпадают'); sfx.error(); return; }
  const acc = createAccount(login, pass, regAvatar);
  state.channel = { name: login, avatar: regAvatar, subs: 0, views: 0, likes: 0, vbucks: 700, energy: 100, totalViews: 0, watchTime: 0, xp: 0, level: 1, reputation: 100, credit: 0, hype: 0 };
  state.videos = []; state.shorts = []; state.lives = []; state.podcasts = []; state.clips = []; state.posts = []; state.inbox = []; state.cart = [];
  state.skins.forEach(s => s.owned = false);
  state.upgrades.forEach(u => u.owned = false);
  state.extraGoods.forEach(g => g.owned = false);
  state.skills.forEach(s => s.lvl = 0);
  state.achievements.forEach(a => a.done = false);
  newQuests();
  state.leaderboard.forEach(u => { if (u.isMe) { u.name = login; u.icon = regAvatar; u.subs = 0; } });
  state.tweets = []; state.brand = { owned: [], markup: 'medium', active: false, totalIncome: 0 };
  state.esports = { holdings: {}, assets: initEsportsAssets() };
  state.brandEvents = initBrandEvents();
  state.campaign = initCampaign();
  state.tech = initTech();
  state.titles = ['Новичок'];
  state.servers = { current: 'ru', owned: ['ru'] };
  state.studioUpgrade = { level: 0, income: 0 };
  state.auction = { lots: [] };
  state.dailyReward = { lastClaim: 0, streak: 0 };
  state._currentLogin = acc.login;
  saveAccountProgress(acc);
  startLoading(() => {
    $('authScreen').classList.add('hidden'); sfx.login(); confetti();
    toast(`🎉 Добро пожаловать, ${login}! +200💎`, 'success');
    updateAllUI(); renderYT(); renderX();
    startGameTicks();
    if (!state.onboardingDone) showOnboarding(0);
  });
}
function doGuest() {
  const login = 'Guest_' + rand(1000, 9999);
  const acc = createAccount(login, 'guest', '👤');
  loadAccountProgress(acc);
  $('authScreen').classList.add('hidden'); sfx.login();
  toast(`👤 Гостевой вход: ${login}`, 'success');
  updateAllUI(); renderYT(); renderX();
  startGameTicks();
}
function doForgot() {
  const login = $('loginName').value.trim();
  if (!login) { toast('Введите ник', 'error'); return; }
  const acc = findAccount(login);
  if (!acc) { toast('Аккаунт не найден', 'error'); return; }
  toast(`🔑 Подсказка: ваш пароль — ${login}123 (шутка)`, 'success');
}
function renderSavedAccounts() {
  const list = $('authAccountsList');
  if (accounts.length === 0) { $('authAccounts').style.display = 'none'; return; }
  $('authAccounts').style.display = 'block';
  list.innerHTML = accounts.map(a => `
    <div class="auth-acc" data-login="${a.login}">
      <div class="aav">${a.avatar || '👤'}</div>
      <div><div class="aname">${a.login}</div><div class="asub">${a.channel ? fmt(a.channel.subs) + ' подписчиков' : 'Новый аккаунт'}</div></div>
      <div class="arrow">→</div>
    </div>`).join('');
  list.querySelectorAll('.auth-acc').forEach(el => {
    el.addEventListener('click', () => { $('loginName').value = el.dataset.login; $('loginPass').focus(); });
  });
}
function showCaptcha() {
  const box = $('captchaBox'); box.classList.add('show');
  const grid = $('captchaGrid');
  const icons = ['🦙','🐐','🦙','🐑','🦙','🐄','🐖','🦙','🐓'];
  grid.innerHTML = icons.map((ic, i) => `<div class="captcha-cell" data-i="${i}">${ic}</div>`).join('');
  captchaCells = icons; captchaSelected = [];
  grid.querySelectorAll('.captcha-cell').forEach(c => {
    c.addEventListener('click', () => {
      const i = +c.dataset.i;
      if (captchaSelected.includes(i)) { captchaSelected = captchaSelected.filter(x => x !== i); c.classList.remove('selected'); }
      else { captchaSelected.push(i); c.classList.add('selected'); }
    });
  });
}
function checkCaptcha() {
  const correct = captchaCells.map((ic, i) => ic === '🦙' ? i : -1).filter(i => i >= 0);
  const ok = correct.length === captchaSelected.length && correct.every(i => captchaSelected.includes(i));
  if (ok) { $('captchaBox').classList.remove('show'); state._loginAttempts = 0; toast('✅ Капча пройдена!', 'success'); }
  else { sfx.error(); toast('❌ Неправильно', 'error'); captchaSelected = []; document.querySelectorAll('.captcha-cell').forEach(c => c.classList.remove('selected')); }
}
function startLoading(cb) {
  $('loadingScreen').classList.remove('hidden');
  const bar = $('loadingBar'); let p = 0;
  const iv = setInterval(() => {
    p += 10; bar.style.width = p + '%';
    if (p >= 100) { clearInterval(iv); setTimeout(() => { $('loadingScreen').classList.add('hidden'); cb(); }, 150); }
  }, 80);
}

/* ================= ONBOARDING ================= */
const ONBOARDING_STEPS = [
  { title: '👋 Добро пожаловать!', text: 'Ты — начинающий YouTube-блогер по Fortnite. Твоя цель — набрать миллион подписчиков и стать легендой!' },
  { title: '🎬 Создавай контент', text: 'Нажимай «+ Создать» в шапке YouTube. Выбирай формат, скин, обложку. Чем круче заголовок и превью — тем выше CTR!' },
  { title: '🔴 Стримы', text: 'Во вкладке «Трансляции» запускай прямые эфиры. Общайся с чатом, принимай донаты, реагируй на события!' },
  { title: '💼 Бизнес', text: 'В сайдбаре есть «Мой Бренд», «Киберспорт-Биржа», «Аукцион», «Студия». Развивай бизнес и зарабатывай пассивно!' },
  { title: '🎯 Кампания и титулы', text: 'Проходи Кампанию, зарабатывай титулы, исследуй Дерево технологий. Удачи!' }
];
function showOnboarding(step) {
  const el = $('onboarding'); if (!el) return;
  if (step >= ONBOARDING_STEPS.length) { el.classList.remove('show'); state.onboardingDone = true; return; }
  const s = ONBOARDING_STEPS[step];
  el.innerHTML = `<div class="onboarding-box">
    <div class="ob-step">Шаг ${step+1} из ${ONBOARDING_STEPS.length}</div>
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    <div class="ob-btns">
      <button class="skip" id="obSkip">Пропустить</button>
      <button class="next" id="obNext">${step === ONBOARDING_STEPS.length - 1 ? 'Начать!' : 'Далее →'}</button>
    </div>
  </div>`;
  el.classList.add('show');
  $('obSkip').addEventListener('click', () => { el.classList.remove('show'); state.onboardingDone = true; });
  $('obNext').addEventListener('click', () => showOnboarding(step + 1));
}

/* ================= GAME TICKS ================= */
let gameTicksStarted = false;
function startGameTicks() {
  if (gameTicksStarted) return;
  gameTicksStarted = true;
  if (!state.quests.length) newQuests();
  initFeatures();
  startTimers();
}

/* ================= SETTINGS PAGE ================= */
function renderSettingsPage() {
  const s = state.settings;
  return `<h3 style="font-size:18px;margin-bottom:14px">⚙️ Настройки</h3>
    <div class="settings-card">
      <h3>🎵 Звук и музыка</h3>
      <div class="sc-row"><div><div class="sc-name">Фоновая музыка</div><div class="sc-desc">Генеративная мелодия (Web Audio)</div></div><button id="toggleMusic">${s.music ? '✓ Вкл' : 'Выкл'}</button></div>
      <div class="sc-row"><div><div class="sc-name">Звуки интерфейса</div><div class="sc-desc">Клики, донаты, левелапы</div></div><button id="toggleSfx">${s.hotkeys ? '✓ Вкл' : 'Выкл'}</button></div>
    </div>
    <div class="settings-card">
      <h3>⌨️ Горячие клавиши</h3>
      <div class="sc-row"><div><div class="sc-name">Включить хоткеи</div><div class="sc-desc">C — создать, S — сон, L — стрим, 1–5 — вкладки, T — тема</div></div><button id="toggleHotkeys">${s.hotkeys ? '✓ Вкл' : 'Выкл'}</button></div>
    </div>
    <div class="settings-card">
      <h3>💾 Данные</h3>
      <div class="sc-row"><div><div class="sc-name">Экспорт сохранения</div><div class="sc-desc">Скачать JSON-файл</div></div><button id="exportBtn">💾 Экспорт</button></div>
      <div class="sc-row"><div><div class="sc-name">Сброс прогресса</div><div class="sc-desc">Необратимо</div></div><button class="danger" id="resetBtn2">🗑 Сбросить</button></div>
    </div>`;
}
function bindSettingsPage() {
  $('toggleMusic')?.addEventListener('click', () => { state.settings.music = !state.settings.music; toast(state.settings.music ? '🎵 Музыка вкл' : '🔇 Музыка выкл'); renderYT(); });
  $('toggleSfx')?.addEventListener('click', () => { toast('🔊 Звуки интерфейса переключены'); });
  $('toggleHotkeys')?.addEventListener('click', () => { state.settings.hotkeys = !state.settings.hotkeys; toast(`⌨️ Хоткеи: ${state.settings.hotkeys ? 'вкл' : 'выкл'}`); renderYT(); });
  $('exportBtn')?.addEventListener('click', exportSave);
  $('resetBtn2')?.addEventListener('click', openResetModal);
}

/* ================= RENDER X on init ================= */
function initX() {
  renderX();
}

/* ================= INIT ================= */
function init() {
  initAuth();
  updateAllUI();
  $('ytLogo')?.addEventListener('click', () => { currentView = 'home'; renderYT(); });
}
init();