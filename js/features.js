/* ================= NOTIFICATIONS ================= */
function notify(icon, text) {
  state.notifications.unshift({ icon, text, time: now() });
  if (state.notifications.length > 30) state.notifications.pop();
  updateBell();
}
function updateBell() { const b = $('notifBell'); if (b) b.textContent = '🔔 ' + state.notifications.length; }
$('notifBell').addEventListener('click', () => {
  const panel = $('notifPanel'); panel.classList.toggle('show');
  panel.innerHTML = state.notifications.length ? state.notifications.map(n => `
    <div class="notif-item"><span class="ic">${n.icon}</span><span>${n.text}</span><span class="tm">${Math.floor((now()-n.time)/1000)}с</span></div>`).join('') : '<div style="padding:20px;text-align:center;color:#666">Нет уведомлений</div>';
});

/* ================= LOG ================= */
function addLog(icon, text) {
  state.log.unshift({ icon, text, time: now() });
  if (state.log.length > 60) state.log.pop();
}
function renderLog() {
  return `<h3 style="font-size:18px;margin-bottom:14px">📜 Лог событий</h3>
    <div class="log-list">${state.log.length ? state.log.map(l => `
      <div class="log-item"><div class="li-ic">${l.icon}</div><div class="li-text">${esc(l.text)}</div><div class="li-time">${Math.floor((now()-l.time)/1000)}с</div></div>`).join('') : '<div style="padding:20px;text-align:center;color:#666">Событий пока нет</div>'}</div>`;
}

/* ================= XP / LEVEL ================= */
function addXP(amount) {
  state.channel.xp += amount;
  const need = state.channel.level * 500;
  if (state.channel.xp >= need) {
    state.channel.xp -= need; state.channel.level++;
    sfx.levelup(); confetti();
    toast(`🎉 Уровень ${state.channel.level}! +5% к доходу`, 'success');
    notify('🎉', `Новый уровень: ${state.channel.level}`);
    updateLevelUI(); updateXPBar();
    addLog('🎉', `Уровень ${state.channel.level}`);
  } else updateXPBar();
}
function updateLevelUI() { const el = $('levelPill'); if (el) el.textContent = '⭐ ' + state.channel.level; }
function updateXPBar() {
  const need = state.channel.level * 500;
  const pct = Math.min(100, state.channel.xp / need * 100);
  const fill = $('xpFill'); const txt = $('xpText');
  if (fill) fill.style.width = pct + '%';
  if (txt) txt.textContent = state.channel.xp + '/' + need;
}

/* ================= KARMA / REPUTATION ================= */
function addKarma(delta) {
  state.channel.reputation = Math.max(0, Math.min(100, state.channel.reputation + delta));
  if (delta > 0) toast(`✨ Репутация +${delta} (${state.channel.reputation})`, 'success');
  else if (delta < 0) toast(`💢 Репутация ${delta} (${state.channel.reputation})`, 'error');
}
function updateKarmaPill() {
  const el = $('karmaPill'); if (!el) return;
  const r = state.channel.reputation;
  el.textContent = (r >= 70 ? '😇' : r >= 40 ? '😐' : '😠') + ' ' + r;
  el.style.background = r >= 70 ? '#1a3a2a' : r >= 40 ? '#2a2a2a' : '#3a1a1a';
  el.style.color = r >= 70 ? '#7dffb0' : r >= 40 ? '#fbbf24' : '#ff6b6b';
}

/* ================= ACHIEVEMENTS ================= */
function checkAchievements() {
  const ch = state.channel;
  const allVids = state.videos.length + state.shorts.length;
  const map = {
    first1k: ch.subs >= 1000, vids5: allVids >= 5, views50k: ch.views >= 50000,
    streamer: state.lives.length > 0, rich: ch.vbucks >= 2000, subs10k: ch.subs >= 10000,
    top1: state.leaderboard.some(u => u.isMe && u.subs >= Math.max(...state.leaderboard.filter(x => !x.isMe).map(x => x.subs)))
  };
  state.achievements.forEach(a => {
    if (!a.done && map[a.id]) {
      a.done = true; ch.vbucks += a.reward;
      sfx.achievement(); confetti();
      toast(`🏆 Достижение: ${a.name}! +${a.reward}💎`, 'success');
      notify('🏆', `Достижение: ${a.name}`);
      addLog('🏆', `Достижение: ${a.name}`);
      updateVBucks();
    }
  });
}

/* ================= QUESTS ================= */
function newQuests() {
  const pool = [
    { id: 'q_vid', text: 'Опубликуй видео', reward: 100, check: () => state.videos.length > 0, progress: () => Math.min(1, state.videos.length / 1) },
    { id: 'q_short', text: 'Опубликуй Shorts', reward: 80, check: () => state.shorts.length > 0, progress: () => Math.min(1, state.shorts.length / 1) },
    { id: 'q_live', text: 'Проведи стрим', reward: 150, check: () => state.lives.length > 0, progress: () => Math.min(1, state.lives.length / 1) },
    { id: 'q_pod', text: 'Запиши подкаст', reward: 180, check: () => state.podcasts.length > 0, progress: () => Math.min(1, state.podcasts.length / 1) },
    { id: 'q_collab', text: 'Выполни коллабу', reward: 120, check: () => state._collabDone, progress: () => state._collabDone ? 1 : 0 },
    { id: 'q_skin', text: 'Купи скин', reward: 200, check: () => state.skins.some(s => s.owned), progress: () => state.skins.some(s => s.owned) ? 1 : 0 },
    { id: 'q_upgrade', text: 'Купи апгрейд', reward: 150, check: () => state.upgrades.some(u => u.owned) || state.extraGoods.some(g => g.owned), progress: () => (state.upgrades.some(u => u.owned) || state.extraGoods.some(g => g.owned)) ? 1 : 0 },
    { id: 'q_post', text: 'Создай пост', reward: 90, check: () => state.posts.length > 0, progress: () => Math.min(1, state.posts.length / 1) },
    { id: 'q_tweet', text: 'Опубликуй твит', reward: 80, check: () => state.tweets.some(t => t.own), progress: () => state.tweets.some(t => t.own) ? 1 : 0 },
    { id: 'q_inbox', text: 'Ответь на сообщение', reward: 70, check: () => state.inbox.some(m => m.replied), progress: () => state.inbox.some(m => m.replied) ? 1 : 0 }
  ];
  state.quests = pool.sort(() => Math.random() - 0.5).slice(0, 3).map(q => ({ ...q, done: false }));
}
function checkQuests() {
  state.quests.forEach(q => {
    if (!q.done && q.check && q.check()) {
      q.done = true; state.channel.vbucks += q.reward;
      sfx.achievement();
      toast(`📋 Задание выполнено: ${q.text}! +${q.reward}💎`, 'success');
      notify('📋', `Задание: ${q.text}`);
      addLog('📋', `Задание: ${q.text}`);
      updateVBucks();
    }
  });
}

/* ================= UI UPDATES ================= */
function updateVBucks() {
  ['vbucksTop','vbucksStudio','vbucksAmazon','vbucksLocker','vbucksX'].forEach(id => { const el = $(id); if (el) el.textContent = '💎 ' + fmt(state.channel.vbucks); });
}
function updateEnergy() {
  const el = $('energyPill'); if (!el) return;
  el.textContent = '⚡ ' + Math.floor(state.channel.energy);
  el.classList.toggle('low', state.channel.energy < 20);
}
function updateAvatar() { $('avatarBtn').textContent = state.channel.avatar; }
function updateAllUI() {
  updateVBucks(); updateEnergy(); updateAvatar(); updateLevelUI(); updateXPBar(); updateBell(); updateKarmaPill();
}

/* ================= CAMPAIGN ================= */
function checkCampaign() {
  const c = state.campaign;
  if (c.step >= c.steps.length) return;
  const s = c.steps[c.step];
  if (s.check()) {
    state.channel.vbucks += s.reward;
    updateVBucks();
    toast(`🎯 Кампания: «${s.text}» выполнено! +${s.reward}💎`, 'success');
    addLog('🎯', `Кампания: ${s.text}`);
    notify('🎯', `Кампания: ${s.text}`);
    c.step++;
    confetti();
    if (c.step >= c.steps.length) {
      c.done = true;
      if (!state.titles.includes('Легенда YouTube')) state.titles.push('Легенда YouTube');
      toast('👑 КАМПАНИЯ ПРОЙДЕНА! Титул «Легенда YouTube»', 'success');
      notify('👑', 'Кампания пройдена!');
      confetti();
    }
  }
}
function renderCampaign() {
  const c = state.campaign;
  const progress = Math.round(c.step / c.steps.length * 100);
  return `<div class="campaign-hero">
      <h2>🎯 Кампания «Путь к славе»</h2>
      <p>Пройди ${c.steps.length} шагов и стань легендой YouTube!</p>
      <div class="hype-bar" style="margin-top:14px;background:rgba(0,0,0,.4);border:none">
        <span style="font-size:13px;font-weight:600">Прогресс: ${c.step}/${c.steps.length}</span>
        <div class="hb-fill"><div style="width:${progress}%"></div></div>
        <span style="font-size:13px;font-weight:700">${progress}%</span>
      </div>
    </div>
    <div class="campaign-steps">${c.steps.map((s, i) => `
      <div class="campaign-step ${i < c.step ? 'done' : i === c.step ? 'current' : ''}">
        <div class="cs-ic">${i < c.step ? '✅' : s.ic}</div>
        <div class="cs-body"><div class="cs-text">${s.text}</div><div class="cs-reward">+${s.reward}💎</div></div>
      </div>`).join('')}</div>
    ${c.done ? '<div style="text-align:center;padding:20px;font-size:16px;color:#fbbf24;margin-top:16px">👑 Кампания пройдена! Ты — Легенда YouTube!</div>' : ''}`;
}
function bindCampaign() {}

/* ================= TOURNAMENT ================= */
let tournamentState = null;
function renderTournament() {
  const t = state.tournaments;
  if (tournamentState) {
    return `<div class="tournament-box">
        <div class="tb-icon">🏆</div>
        <h3>Турнир Fortnite</h3>
        <p>3 раунда 1v1 против сильных ботов. Приз до 1100💎!</p>
      </div>
      <div id="tourRounds">${tournamentState.rounds.map((r, i) => `
        <div class="tournament-round ${r === 'win' ? 'win' : r === 'lose' ? 'lose' : ''}">
          <div class="tr-ic">${r === 'win' ? '🏆' : r === 'lose' ? '😤' : '⚔️'}</div>
          <div class="tr-body"><div class="tr-title">Раунд ${i+1}</div><div class="tr-sub">${r === 'win' ? 'Победа!' : r === 'lose' ? 'Поражение' : 'Ожидание'}</div></div>
        </div>`).join('')}</div>
      ${tournamentState.rounds.length < 3 ? '<button class="mbtn" id="playRound">Играть следующий раунд</button>' : '<button class="mbtn sec" id="tourEnd">Забрать приз и закрыть</button>'}`;
  }
  return `<div class="tournament-box">
      <div class="tb-icon">🏆</div>
      <h3>Турнир Fortnite</h3>
      <p>3 раунда 1v1 против сильных ботов. Победа даёт приз до 1100💎 и титул!</p>
      <p style="color:#aaa;font-size:12px">Победы: ${t.wins} • Участий: ${t.played}</p>
      <button id="startTour">Начать турнир</button>
    </div>`;
}
function bindTournament() {
  if (tournamentState) {
    if ($('playRound')) $('playRound').addEventListener('click', () => {
      const win = Math.random() < 0.55;
      tournamentState.rounds.push(win ? 'win' : 'lose');
      if (win) { sfx.success(); toast(`🏆 Раунд ${tournamentState.rounds.length} выигран!`, 'success'); }
      else { sfx.error(); toast(`😤 Раунд ${tournamentState.rounds.length} проигран`, 'error'); }
      renderYT();
    });
    if ($('tourEnd')) $('tourEnd').addEventListener('click', () => {
      const wins = tournamentState.rounds.filter(r => r === 'win').length;
      const prize = wins * 200 + (wins === 3 ? 500 : 0);
      state.channel.vbucks += prize;
      state.tournaments.wins += wins; state.tournaments.played++;
      updateVBucks();
      toast(`🏆 Турнир: ${wins}/3 побед, +${prize}💎`, 'success');
      addLog('🏆', `Турнир: ${wins}/3 побед (+${prize}💎)`);
      if (wins === 3) { confetti(); state.titles.push('Чемпион турнира'); }
      tournamentState = null;
      checkCampaign(); renderYT();
    });
    return;
  }
  $('startTour')?.addEventListener('click', () => {
    tournamentState = { rounds: [] };
    toast('🏆 Турнир начался!', 'success');
    renderYT();
  });
}

/* ================= TECH TREE ================= */
function renderTech() {
  return `<h3 style="font-size:18px;margin-bottom:14px">🔬 Дерево технологий</h3>
    <div class="tech-grid">${state.tech.map(t => `
      <div class="tech-card ${t.researched ? 'researched' : ''}">
        <div class="tc-ic">${t.icon}</div>
        <h4>${t.name}</h4>
        <div class="tc-desc">${t.desc}</div>
        <div class="tc-cost">${t.researched ? '✓ Изучено' : `💎 ${t.cost}`}</div>
        <button data-tech="${t.id}" ${t.researched || state.channel.vbucks < t.cost ? 'disabled' : ''}>${t.researched ? '✓' : 'Изучить'}</button>
      </div>`).join('')}</div>`;
}
function bindTech() {
  document.querySelectorAll('[data-tech]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = state.tech.find(x => x.id === btn.dataset.tech);
      if (!t || t.researched) return;
      if (state.channel.vbucks < t.cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= t.cost; t.researched = true;
      updateVBucks(); toast(`🔬 Изучено: ${t.name}!`, 'success');
      notify('🔬', `Технология: ${t.name}`); addLog('🔬', `Изучено: ${t.name}`);
      renderYT();
    });
  });
}

/* ================= COLLECTION ================= */
function checkCollection() {
  state.skins.forEach(s => { if (s.owned && !state.collection.viewed.includes(s.id)) state.collection.viewed.push(s.id); });
}
function renderCollection() {
  const total = state.skins.length;
  const owned = state.skins.filter(s => s.owned).length;
  return `<h3 style="font-size:18px;margin-bottom:14px">🎒 Коллекция скинов (${owned}/${total})</h3>
    <div class="collection-grid">${state.skins.map(s => `
      <div class="collection-card ${s.owned ? 'owned' : ''}">
        <div class="col-ic">${s.icon}</div>
        <div class="col-name">${s.name}</div>
        <div class="col-status">${s.owned ? '✓ В коллекции' : `Цена: ${s.price}💎`}</div>
      </div>`).join('')}</div>`;
}

/* ================= RECORDS ================= */
function updateRecords(v) {
  const r = state.records;
  if (v.views > r.bestVideo) { r.bestVideo = v.views; addLog('🏅', `Рекорд: ${fmt(v.views)} просмотров`); }
  if (v.income > r.biggestDonate) r.biggestDonate = v.income;
}
function renderRecords() {
  const r = state.records;
  const bestVid = [...state.videos, ...state.shorts].sort((a,b) => b.views - a.views)[0];
  return `<h3 style="font-size:18px;margin-bottom:14px">📊 Рекорды канала</h3>
    <div class="records-grid">
      <div class="record-card"><div class="rc-ic">👁</div><div class="rc-val">${fmt(r.bestVideo)}</div><div class="rc-lbl">Лучшее видео</div>${bestVid ? `<div class="rc-sub">«${bestVid.title.slice(0,25)}»</div>` : ''}</div>
      <div class="record-card"><div class="rc-ic">🔴</div><div class="rc-val">${fmt(r.bestStream)}</div><div class="rc-lbl">Лучший стрим</div></div>
      <div class="record-card"><div class="rc-ic">💰</div><div class="rc-val">${fmt(r.biggestDonate)}💎</div><div class="rc-lbl">Макс. доход</div></div>
      <div class="record-card"><div class="rc-ic">🏆</div><div class="rc-val">${state.tournaments.wins}</div><div class="rc-lbl">Побед в турнирах</div></div>
    </div>`;
}

/* ================= TITLES ================= */
const ALL_TITLES = [
  { name: 'Новичок', desc: 'Стартовый титул', req: () => true },
  { name: 'Блогер', desc: '5 000 подписчиков', req: () => state.channel.subs >= 5000 },
  { name: 'Топ-стример', desc: '25 000 подписчиков', req: () => state.channel.subs >= 25000 },
  { name: 'Легенда YouTube', desc: '1 000 000 подписчиков', req: () => state.channel.subs >= 1000000 },
  { name: 'Чемпион турнира', desc: 'Победить в турнире 3/3', req: () => state.tournaments.wins >= 3 },
  { name: 'Миллионер', desc: 'Накопить 10 000 V-Bucks', req: () => state.channel.vbucks >= 10000 }
];
function renderTitles() {
  ALL_TITLES.forEach(t => { if (t.req() && !state.titles.includes(t.name)) state.titles.push(t.name); });
  return `<h3 style="font-size:18px;margin-bottom:14px">👑 Титулы</h3>
    ${ALL_TITLES.map(t => {
      const owned = state.titles.includes(t.name);
      return `<div class="title-card ${owned ? 'owned' : ''}">
        <div class="tc-ic">${owned ? '👑' : '🔒'}</div>
        <div><div class="tc-name">${t.name}</div><div class="tc-desc">${t.desc}</div></div>
        ${owned ? '<div class="tc-status">✓ Получено</div>' : ''}
      </div>`;
    }).join('')}`;
}

/* ================= FANCLUB ================= */
function fanclubIncome() {
  if (!state.fanclub.active) return;
  const income = Math.max(1, Math.floor(state.channel.subs * 0.0005));
  state.channel.vbucks += income;
  state.fanclub.totalIncome += income;
  updateVBucks();
}
function renderFanclub() {
  const fc = state.fanclub;
  return `<h3 style="font-size:18px;margin-bottom:14px">⭐ Фан-клуб</h3>
    <div class="fanclub-card">
      <h3>💎 Эксклюзивный фан-клуб</h3>
      <div class="fc-price">500 💎 / месяц</div>
      <div class="fc-perks">✅ Ранний доступ к видео<br>✅ Эксклюзивные эмодзи<br>✅ Личные ответы<br>✅ +10% к донатам<br>✅ Пассивный доход каждые 15 сек</div>
      <button id="fanclubBtn">${fc.active ? '✓ Активен' : 'Подписаться за 500💎'}</button>
    </div>
    ${fc.active ? `<div class="canvas-wrap"><h3>📊 Статистика фан-клуба</h3>
      <div class="kpi-row">
        <div class="kpi blue"><div class="v">${Math.floor(state.channel.subs * 0.02)}</div><div class="l">Участников</div></div>
        <div class="kpi green"><div class="v">${fc.totalIncome}💎</div><div class="l">Всего дохода</div></div>
        <div class="kpi orange"><div class="v">+10%</div><div class="l">К донатам</div></div>
      </div></div>` : ''}`;
}
function bindFanclub() {
  $('fanclubBtn')?.addEventListener('click', () => {
    if (state.fanclub.active) { toast('Фан-клуб уже активен!', 'error'); return; }
    if (state.channel.vbucks < 500) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
    state.channel.vbucks -= 500; state.fanclub.active = true;
    updateVBucks(); toast('⭐ Фан-клуб активирован!', 'success');
    notify('⭐', 'Фан-клуб активирован'); addLog('⭐', 'Фан-клуб активирован'); confetti(); renderYT();
  });
}

/* ================= MODERATORS ================= */
function renderMods() {
  const mods = state.mods;
  return `<h3 style="font-size:18px;margin-bottom:14px">🛡 Модераторы</h3>
    ${mods.length ? mods.map(m => `
      <div class="mod-card">
        <div class="mc-av">${m.icon}</div>
        <div class="mc-info"><div class="mc-name">${m.name}</div><div class="mc-desc">${m.desc}</div></div>
        <button class="fire" data-fire="${m.name}">Уволить</button>
      </div>`).join('') : '<div style="padding:20px;text-align:center;color:#666">Нет модераторов</div>'}
    <div class="canvas-wrap" style="margin-top:16px">
      <h3>Нанять модератора</h3>
      <p style="font-size:13px;color:#aaa;margin-bottom:12px">Модератор автоматически банит токсичных в чате и повышает репутацию. Стоимость: 500💎/мес.</p>
      <button class="mbtn" id="hireMod" ${state.channel.vbucks < 500 || state.mods.length >= 3 ? 'disabled' : ''}>Нанять модератора (500💎)</button>
    </div>`;
}
function bindMods() {
  document.querySelectorAll('[data-fire]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mods = state.mods.filter(m => m.name !== btn.dataset.fire);
      toast('Модератор уволен', 'success'); renderYT();
    });
  });
  $('hireMod')?.addEventListener('click', () => {
    if (state.channel.vbucks < 500) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
    const names = ['ModMaster', 'GuardianX', 'ShieldPro', 'AntiToxic', 'CleanChat'];
    const icons = ['🛡', '👮', '🦸', '🤖', '⚔️'];
    const newMod = { name: pick(names) + rand(1, 99), icon: pick(icons), desc: 'Автоматический бан токсиков • +2 репутации/мин' };
    state.channel.vbucks -= 500; state.mods.push(newMod);
    updateVBucks(); toast(`🛡 Нанят модератор ${newMod.name}`, 'success');
    addLog('🛡', `Нанят модератор: ${newMod.name}`);
    renderYT();
  });
}
function modsTick() {
  if (state.mods.length === 0) return;
  state.mods.forEach(m => {
    state.channel.reputation = Math.min(100, state.channel.reputation + 2);
  });
  updateKarmaPill();
}

/* ================= SERVERS ================= */
const ALL_SERVERS = [
  { id: 'ru', name: '🇷🇺 Россия', desc: 'Стандартный сервер', bonus: 'Без бонусов', mult: 1 },
  { id: 'us', name: '🇺🇸 США', desc: 'Больше аудитории', bonus: '×1.5 к доходу', mult: 1.5, cost: 2000 },
  { id: 'eu', name: '🇪🇺 Европа', desc: 'Лучше для стримов', bonus: '×1.3 к подписчикам', mult: 1.3, cost: 1500 },
  { id: 'asia', name: '🇯🇵 Азия', desc: 'Огромный рынок', bonus: '×1.4 к просмотрам', mult: 1.4, cost: 3000 }
];
function renderServers() {
  return `<h3 style="font-size:18px;margin-bottom:14px">🌍 Серверы</h3>
    ${ALL_SERVERS.map(s => {
      const owned = state.servers.owned.includes(s.id);
      const current = state.servers.current === s.id;
      return `<div class="server-card ${current ? 'current' : ''}">
        <div class="sc-ic">${s.name.split(' ')[0]}</div>
        <h4>${s.name}</h4>
        <div class="sc-desc">${s.desc}</div>
        <div class="sc-bonus">${s.bonus}</div>
        <button data-server="${s.id}" ${current || (!owned && state.channel.vbucks < s.cost) ? 'disabled' : ''}>${current ? '✓ Текущий' : owned ? 'Перейти' : `Купить за ${s.cost}💎`}</button>
      </div>`;
    }).join('')}`;
}
function bindServers() {
  document.querySelectorAll('[data-server]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = ALL_SERVERS.find(x => x.id === btn.dataset.server); if (!s) return;
      const owned = state.servers.owned.includes(s.id);
      if (!owned) {
        if (state.channel.vbucks < s.cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
        state.channel.vbucks -= s.cost;
        state.servers.owned.push(s.id);
        updateVBucks();
      }
      state.servers.current = s.id;
      toast(`🌍 Переезд на ${s.name}! ${s.bonus}`, 'success');
      addLog('🌍', `Переезд на ${s.name}`);
      checkCampaign(); renderYT();
    });
  });
}

/* ================= STUDIO UPGRADE ================= */
const STUDIO_LEVELS = [
  { level: 0, name: 'Гараж', icon: '🚗', income: 5, desc: 'Начальный уровень', cost: 0 },
  { level: 1, name: 'Комната', icon: '🚪', income: 15, desc: 'Уютная комната', cost: 1000 },
  { level: 2, name: 'Студия', icon: '🏢', income: 40, desc: 'Профессиональная студия', cost: 3000 },
  { level: 3, name: 'Дом', icon: '🏰', income: 100, desc: 'Роскошный дом', cost: 8000 }
];
function studioUpgradeIncome() {
  const lvl = STUDIO_LEVELS[state.studioUpgrade.level];
  if (!lvl) return;
  const income = Math.floor(lvl.income * (state.servers.current === 'us' ? 1.5 : 1));
  state.channel.vbucks += income;
  state.studioUpgrade.income += income;
  updateVBucks();
}
function renderStudioUpgrade() {
  return `<h3 style="font-size:18px;margin-bottom:14px">🏠 Апгрейд студии</h3>
    <div class="studio-upgrade-grid">${STUDIO_LEVELS.map(lvl => {
      const owned = state.studioUpgrade.level >= lvl.level;
      const current = state.studioUpgrade.level === lvl.level;
      return `<div class="studio-upgrade-card ${current ? 'current' : ''} ${owned ? 'owned' : ''}">
        <div class="su-ic">${lvl.icon}</div>
        <h4>${lvl.name}</h4>
        <div class="su-desc">${lvl.desc}</div>
        <div class="su-income">+${lvl.income}💎 / 15 сек</div>
        <button data-studio-up="${lvl.level}" ${owned || state.channel.vbucks < lvl.cost ? 'disabled' : ''}>${current ? '✓ Текущий' : owned ? 'Пройдено' : `Купить за ${lvl.cost}💎`}</button>
      </div>`;
    }).join('')}</div>
    <div class="canvas-wrap"><h3>💰 Доход со студии</h3><div class="big-val">${state.studioUpgrade.income}💎</div>
    <div class="small">Каждые 15 секунд студия приносит пассивный доход в зависимости от уровня.</div></div>`;
}
function bindStudioUpgrade() {
  document.querySelectorAll('[data-studio-up]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lvl = +btn.dataset.studioUp;
      const lvlData = STUDIO_LEVELS.find(x => x.level === lvl); if (!lvlData) return;
      if (state.studioUpgrade.level >= lvl) return;
      if (state.channel.vbucks < lvlData.cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= lvlData.cost;
      state.studioUpgrade.level = lvl;
      updateVBucks(); toast(`🏠 Студия улучшена: ${lvlData.name}!`, 'success');
      notify('🏠', `Студия: ${lvlData.name}`); addLog('🏠', `Студия улучшена: ${lvlData.name}`);
      confetti(); renderYT();
    });
  });
}

/* ================= AUCTION ================= */
function generateAuctionLot() {
  const skin = pick(state.skins.filter(s => !s.owned) || state.skins);
  const basePrice = Math.floor(skin.price * randFloat(0.5, 1.5));
  state.auction.lots.push({
    id: 'lot' + now(),
    skinId: skin.id, name: skin.name, icon: skin.icon,
    price: basePrice, timer: rand(60, 180),
    bidder: pick(['GamerX', 'ProKiller', 'NoobMaster', 'L33T'])
  });
  if (state.auction.lots.length > 4) state.auction.lots.shift();
}
function renderAuction() {
  if (state.auction.lots.length === 0) generateAuctionLot();
  return `<h3 style="font-size:18px;margin-bottom:14px">🔨 Аукцион скинов</h3>
    <div class="auction-grid">${state.auction.lots.map(l => `
      <div class="auction-card">
        <div class="aic">${l.icon}</div>
        <h4>${l.name}</h4>
        <div class="abid">Ставка: ${l.price}💎 (${l.bidder})</div>
        <div class="atimer">⏱ Осталось: ${l.timer} сек</div>
        <button data-bid="${l.id}" ${state.channel.vbucks < l.price + 50 ? 'disabled' : ''}>Ставка ${l.price + 50}💎</button>
      </div>`).join('')}</div>
    <div class="canvas-wrap"><p style="font-size:13px;color:#aaa">🔨 Новые лоты появляются каждые 30 секунд. Ставка перебивает предыдущую. Если лот истечёт — вы получите скин!</p></div>`;
}
function bindAuction() {
  document.querySelectorAll('[data-bid]').forEach(btn => {
    btn.addEventListener('click', () => {
      const l = state.auction.lots.find(x => x.id === btn.dataset.bid); if (!l) return;
      const newPrice = l.price + 50;
      if (state.channel.vbucks < newPrice) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= newPrice;
      l.price = newPrice; l.bidder = state.channel.name;
      updateVBucks(); toast(`🔨 Ставка ${newPrice}💎!`, 'success'); renderYT();
    });
  });
}
function auctionTick() {
  state.auction.lots.forEach(l => {
    l.timer--;
    if (l.timer <= 0) {
      if (l.bidder === state.channel.name) {
        const skin = state.skins.find(s => s.id === l.skinId);
        if (skin && !skin.owned) { skin.owned = true; toast(`🔨 Вы выиграли ${skin.name}!`, 'success'); confetti(); }
      }
      state.auction.lots = state.auction.lots.filter(x => x.id !== l.id);
    }
  });
  if (Math.random() < 0.2 && state.auction.lots.length < 4) generateAuctionLot();
}

/* ================= DAILY REWARD ================= */
function checkDailyReward() {
  const last = state.dailyReward.lastClaim;
  const daysPassed = Math.floor((now() - last) / 86400000);
  if (last === 0 || daysPassed >= 1) {
    state.dailyReward.streak = (last === 0) ? 1 : Math.min(7, state.dailyReward.streak + 1);
    const bonus = 50 + state.dailyReward.streak * 25;
    state.channel.vbucks += bonus;
    state.channel.energy = Math.min(100, state.channel.energy + 30);
    state.dailyReward.lastClaim = now();
    updateVBucks(); updateEnergy();
    toast(`🎁 Ежедневная награда! +${bonus}💎, +30⚡ (серия: ${state.dailyReward.streak}/7)`, 'success');
    addLog('🎁', `Ежедневная награда: +${bonus}💎`);
    notify('🎁', `Награда дня: +${bonus}💎`);
  }
}

/* ================= HYPE ================= */
function hypeTick() {
  state.channel.hype = Math.max(0, state.channel.hype - 2);
}
function updateHypeBar() {
  const el = $('hypeBar'); if (!el) return;
  const h = state.channel.hype;
  if (h > 70) el.innerHTML = `<span>🔥 Хайп: ${h}%</span><div class="hb-fill"><div style="width:${h}%"></div></div><span style="color:#ff6b6b">×1.5 к просмотрам</span>`;
  else if (h > 30) el.innerHTML = `<span>⚡ Хайп: ${h}%</span><div class="hb-fill"><div style="width:${h}%"></div></div><span style="color:#fbbf24">×1.2 к просмотрам</span>`;
  else el.innerHTML = `<span>😴 Хайп: ${h}%</span><div class="hb-fill"><div style="width:${h}%"></div></div><span>Без бонуса</span>`;
}

/* ================= ENERGY / TIREDNESS ================= */
function checkEnergyEffects() {
  if (state.channel.energy < 20 && now() - state._lastEnergyWarn > 30000) {
    state._lastEnergyWarn = now();
    toast('😴 Ты устал! Просмотры падают на 30%, риск скандала растёт', 'error');
    addLog('😴', 'Усталость: энергия < 20');
  }
}

/* ================= RANDOM EVENTS ================= */
function randomEvent() {
  const events = [
    { icon: '💻', text: 'DDoS-атака на стрим!', effect: () => { if (state.live) { state.live.viewers = Math.floor(state.live.viewers * 0.5); toast('💻 DDoS! Зрители −50%', 'error'); } } },
    { icon: '🌊', text: 'Вирусный челлендж!', effect: () => { const v = pick(state.videos); if (v) { const bonus = rand(3000, 15000); v.views += bonus; state.channel.views += bonus; v.viral = true; toast(`🌊 Челлендж подхватил «${v.title}»! +${fmt(bonus)}`, 'success'); } } },
    { icon: '⚠️', text: 'Сбой YouTube!', effect: () => { state.channel.views = Math.floor(state.channel.views * 0.95); toast('⚠️ Сбой YouTube! Просмотры −5%', 'error'); } },
    { icon: '😡', text: 'Хейтерский рейд!', effect: () => { addKarma(-10); toast('😡 Рейд хейтеров! Репутация −10', 'error'); } },
    { icon: '🎁', text: 'Подарок от фаната!', effect: () => { const d = rand(50, 200); state.channel.vbucks += d; updateVBucks(); toast(`🎁 Подарок от фаната! +${d}💎`, 'success'); } },
    { icon: '🔥', text: 'Тренд дня изменился!', effect: () => { newTrend(); toast(`🔥 Новый тренд: ${state.trend}`, 'success'); } },
    { icon: '👑', text: 'MrGamerPro зашёл на канал!', effect: () => { const d = rand(100, 400); state.channel.vbucks += d; updateVBucks(); toast(`👑 MrGamerPro зашёл! +${d}💎`, 'donate'); } },
    { icon: '🎬', text: 'Мем-формат залетел!', effect: () => { const v = pick(state.videos); if (v) { v.views += rand(5000, 20000); state.channel.views += 5000; toast(`🎬 Мем-формат подхватило комьюнити!`, 'success'); } } }
  ];
  const ev = pick(events);
  ev.effect();
  addLog(ev.icon, ev.text);
  notify(ev.icon, ev.text);
  setTimeout(randomEvent, rand(30000, 60000));
}

/* ================= HATERS ================= */
function haterAttack() {
  const name = pick(state.haterNames);
  addLog('😡', `Хейтер ${name} в чате`);
  notify('😡', `Хейтер ${name} пишет гадости!`);
  addKarma(-3);
  setTimeout(haterAttack, rand(40000, 80000));
}

/* ================= SCANDAL ================= */
function scandalEvent() {
  if (state.channel.energy < 30 && Math.random() < 0.4) {
    addKarma(-8);
    const loss = Math.floor(state.channel.subs * 0.02);
    state.channel.subs = Math.max(0, state.channel.subs - loss);
    toast(`💢 Скандал! −${fmt(loss)} подписчиков, репутация −8`, 'error');
    addLog('💢', `Скандал: −${fmt(loss)} сабов`);
    notify('💢', 'Скандал на канале!');
  }
  setTimeout(scandalEvent, rand(60000, 120000));
}

/* ================= PASSIVE INCOME ================= */
function passiveTick() {
  let income = 0;
  state.upgrades.forEach(u => { if (u.owned) income += 2; });
  income += state.channel.subs >= 10000 ? 5 : 0;
  income += state.skills.find(s => s.id === 'edit').lvl * 2;
  if (state.titles.includes('Блогер')) income += 3;
  if (income > 0) { state.channel.vbucks += income; updateVBucks(); }
  setTimeout(passiveTick, 10000);
}

/* ================= BOSS STREAMERS ================= */
function bossStreamerEvent() {
  if (Math.random() < 0.3 && state.videos.length > 0) {
    const boss = pick(['MrSavage', 'Clix', 'Ninja', 'Rubius']);
    const v = pick(state.videos);
    const bossViews = rand(20000, 60000);
    if (bossViews > v.views) {
      toast(`😤 ${boss} выпустил контр-видео! ${fmt(bossViews)} просмотров`, 'error');
      addLog('⚔️', `${boss} выпустил контр-видео (${fmt(bossViews)})`);
    } else {
      toast(`🏆 Ты побил ${boss} по просмотрам!`, 'success');
      addKarma(+3);
    }
  }
  setTimeout(bossStreamerEvent, rand(90000, 180000));
}

/* ================= DIVERSIFICATION ================= */
function renderDiversification() { return ''; } // placeholder

/* ================= INIT FEATURES ================= */
function initFeatures() {
  setTimeout(randomEvent, 25000);
  setTimeout(haterAttack, 45000);
  setTimeout(passiveTick, 10000);
  setTimeout(scandalEvent, 60000);
  setTimeout(bossStreamerEvent, 90000);
  setInterval(() => {
    checkAchievements(); checkQuests(); checkCampaign(); checkEnergyEffects();
  }, 5000);
  setInterval(() => {
    if (state.fanclub.active) fanclubIncome();
    if (state.studioUpgrade.level > 0) studioUpgradeIncome();
    if (state.mods.length > 0) modsTick();
  }, 15000);
  setInterval(() => {
    hypeTick(); updateHypeBar();
    if (state.live) { /* live tick handled elsewhere */ }
  }, 5000);
  setInterval(() => { auctionTick(); }, 1000);
  setInterval(() => {
    if (state.channel.energy < 100) { state.channel.energy = Math.min(100, state.channel.energy + 1); updateEnergy(); }
  }, 3000);
  setInterval(() => { updateKarmaPill(); }, 2000);
}

/* ================= TIMERS ================= */
function startTimers() {
  setTimeout(newTrend, 60000);
  setTimeout(algorithmWave, 30000);
  setTimeout(competitorsTick, 15000);
  setTimeout(exchangeTick, 10000);
  setTimeout(esportsTick, 4000);
  setTimeout(seasonTick, 1000);
  setInterval(() => {
    if (state._currentLogin) { const acc = findAccount(state._currentLogin); if (acc) saveAccountProgress(acc); }
  }, 5000);
  checkDailyReward();
}

/* ================= ALGORITHM / COMPETITORS / EXCHANGE / ESPORTS / SEASON ================= */
function algorithmWave() {
  if (state.videos.length === 0) return;
  const v = pick(state.videos);
  const viral = Math.random() < 0.3;
  if (viral) {
    const bonus = rand(5000, 30000);
    v.views += bonus; state.channel.views += bonus; v.viral = true;
    toast(`🚀 Алгоритм подхватил «${v.title}»! +${fmt(bonus)} просмотров`, 'success');
    notify('🚀', `Видео «${v.title}» в тренде!`); confetti();
    addLog('🚀', `Видео «${v.title}» стало виральным`);
  } else {
    const drop = Math.floor(v.views * 0.1);
    v.views = Math.max(0, v.views - drop);
    toast(`📉 Видео «${v.title}» упало в тенях`, 'error');
  }
  setTimeout(algorithmWave, rand(45000, 90000));
}
function competitorsTick() {
  state.competitors.forEach(c => {
    c.subs += rand(c.growth, c.growth * 3);
    const lb = state.leaderboard.find(u => u.name === c.name);
    if (lb) lb.subs = c.subs;
  });
  setTimeout(competitorsTick, 15000);
}
function exchangeTick() {
  const ex = state.exchange;
  const change = (Math.random() - 0.5) * 0.3;
  ex.rate = Math.max(0.5, Math.min(2, ex.rate + change));
  ex.history.push(ex.rate);
  if (ex.history.length > 50) ex.history.shift();
  setTimeout(exchangeTick, 10000);
}
function esportsTick() {
  state.esports.assets.forEach(a => {
    const change = (Math.random() - 0.48) * 0.12;
    a.price = Math.max(10, a.price * (1 + change));
    a.history.push(a.price);
    if (a.history.length > 50) a.history.shift();
  });
  if (currentView === 'esports') {
    drawEsportsCharts();
    state.esports.assets.forEach(a => {
      const card = document.querySelector(`.es-card[data-es="${a.id}"]`);
      if (card) {
        const priceEl = card.querySelector('.es-price');
        const changeEl = card.querySelector('.es-change');
        if (priceEl) priceEl.textContent = a.price.toFixed(1) + '💎';
        const prev = a.history.length > 1 ? a.history[a.history.length - 2] : a.price;
        const ch = ((a.price - prev) / prev * 100);
        if (changeEl) { changeEl.className = 'es-change ' + (ch >= 0 ? 'up' : 'down'); changeEl.textContent = (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch).toFixed(2) + '%'; }
      }
    });
  }
  setTimeout(esportsTick, 4000);
}
function seasonTick() {
  state.season.timeLeft--;
  if (state.season.timeLeft <= 0) {
    state.season.number++; state.season.timeLeft = 300;
    const themes = ['Клатч-сезон', 'Сезон стройки', 'Зомби-сезон', 'Турнирный сезон', 'Аниме-сезон'];
    state.season.theme = pick(themes);
    state.season.bonus = 'x' + (1 + state.season.number * 0.2).toFixed(1) + ' к просмотрам';
    state.channel.vbucks += 300; updateVBucks();
    toast(`🎉 Новый сезон ${state.season.number}: ${state.season.theme}! +300💎`, 'success');
    notify('📅', `Сезон ${state.season.number}: ${state.season.theme}`); confetti();
    addLog('📅', `Новый сезон: ${state.season.theme}`);
  }
  setTimeout(seasonTick, 1000);
}
function newTrend() {
  const trends = ['Клатч 1v3', 'Изи победа', 'Новый сезон', 'Секретный скин', 'Турнир FNCS', 'Стройка 90с', 'Рекорд урона', 'Зомби-мод'];
  state.trend = pick(trends);
  setTimeout(newTrend, 60000);
}

/* ================= PRESTIGE ================= */
function prestige() {
  if (state.channel.subs < 1000000) { toast('Нужно 1M подписчиков', 'error'); return; }
  if (!confirm('Престиж сбросит прогресс, но даст +5000💎 и титул «Престиж». Продолжить?')) return;
  state.channel.subs = 1000; state.channel.views = 0; state.channel.likes = 0;
  state.channel.vbucks += 5000; state.channel.level = 1; state.channel.xp = 0;
  state.videos = []; state.shorts = []; state.lives = []; state.podcasts = [];
  state.achievements.find(a => a.id === 'prestige').done = true;
  if (!state.titles.includes('Престиж')) state.titles.push('Престиж');
  updateAllUI();
  toast('🌟 Престиж! Канал перезапущен с бонусом', 'success'); confetti(); renderYT();
}