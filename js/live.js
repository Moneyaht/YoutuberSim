/* ================= LIVE (YouTube Live style) ================= */
let liveTickInterval = null;
let liveChatInterval = null;
let liveReactionsInterval = null;
let livePaused = false;

function renderLiveView() {
  if (state.liveLobby) return renderLiveLobby();
  if (state.live) return renderActiveLive();
  return renderLiveHome();
}

function renderLiveHome() {
  const pastLives = state.liveHistory.slice(0, 6);
  return `
    <div class="live-lobby">
      <div class="ll-icon">🔴</div>
      <h3>Прямые трансляции</h3>
      <p>Начни стрим, общайся с чатом, получай донаты и реагируй на события в реальном времени!</p>
      <div class="ll-form">
        <button class="start-btn" id="openLobbyBtn">🔴 Начать стрим</button>
      </div>
    </div>
    ${pastLives.length ? `<div class="live-past-list"><h3>📹 Прошлые трансляции</h3><div class="grid">${pastLives.map(v => `
      <div class="card" data-id="${v.id}">
        <div class="thumb" style="background:${v.thumbBg}">${v.thumbIcon}<span class="dur">${v.dur}</span></div>
        <h4>${v.title}</h4>
        <div class="meta">${fmt(v.views)} просмотров • ${v.dateStr}</div>
      </div>`).join('')}</div></div>` : ''}`;
}

function renderLiveLobby() {
  return `
    <div class="live-lobby">
      <div class="ll-icon">🎬</div>
      <h3>Настройка стрима</h3>
      <p>Заполни информацию о будущем эфире</p>
      <div class="ll-form">
        <label>Название стрима</label>
        <input id="liveTitleInput" placeholder="ЭПИЧНЫЙ СТРИМ! КЛАТЧИ 1v3!!!" maxlength="60">
        <label>Категория</label>
        <select id="liveCatInput">
          <option value="Fortnite">Fortnite</option>
          <option value="Клатч 1v3">Клатч 1v3</option>
          <option value="Турнир FNCS">Турнир FNCS</option>
          <option value="Стройка 90с">Стройка 90с</option>
          <option value="Зомби-мод">Зомби-мод</option>
        </select>
        <label>Скин</label>
        <select id="liveSkinInput">
          <option value="">Без скина</option>
          ${state.skins.filter(s => s.owned).map(s => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join('')}
        </select>
        <button class="start-btn" id="startLiveBtn">🔴 Начать эфир</button>
        <button class="mbtn sec" id="cancelLobbyBtn">Отмена</button>
      </div>
    </div>`;
}

function bindLiveView() {
  if ($('openLobbyBtn')) $('openLobbyBtn').addEventListener('click', () => {
    if (state.channel.energy < 10) { toast('⚡ Мало энергии!', 'error'); return; }
    state.liveLobby = { title: '', category: 'Fortnite', skinId: '' };
    renderYT();
  });
  if ($('cancelLobbyBtn')) $('cancelLobbyBtn').addEventListener('click', () => { state.liveLobby = null; renderYT(); });
  if ($('startLiveBtn')) $('startLiveBtn').addEventListener('click', () => {
    const title = $('liveTitleInput').value.trim() || 'Прямой эфир';
    const category = $('liveCatInput').value;
    const skinId = $('liveSkinInput').value;
    if (state.channel.energy < 10) { toast('⚡ Мало энергии!', 'error'); return; }
    state.channel.energy -= 10; updateEnergy();
    state.liveLobby = null;
    startLiveStream(title, category, skinId);
  });
  if (state.live) bindActiveLive();
}

function startLiveStream(title, category, skinId) {
  const skin = state.skins.find(s => s.id === skinId);
  state.live = {
    id: 'live' + now(),
    title, category, skinId,
    startTime: now(),
    viewers: rand(50, 200),
    peakViewers: 0,
    donations: 0,
    donationCount: 0,
    likes: 0,
    chatMessages: [],
    topDonations: [],
    subscribersGained: 0,
    paused: false,
    skin: skin || null
  };
  const l = state.live;
  l.peakViewers = l.viewers;
  addLog('🔴', `Стрим начат: ${title}`);
  notify('🔴', `Стрим «${title}» запущен!`);
  autoTweet('live', { title });
  toast('🔴 Стрим запущен!', 'success');
  renderYT();
}

function renderActiveLive() {
  const l = state.live;
  const ch = state.channel;
  const elapsed = Math.floor((now() - l.startTime) / 1000);
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const timer = `${mins}:${String(secs).padStart(2, '0')}`;
  return `
    <div class="live-watch">
      <div>
        <div class="live-player-wrap">
          <div class="live-player-inner" id="livePlayerInner" style="background:${l.skin ? 'linear-gradient(135deg,#1b2838,#3a1c71)' : 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)'}">
            ${l.skin ? l.skin.icon : '🎮'}
          </div>
          <div class="live-player-overlay-top">
            <div class="live-badge">LIVE</div>
            <div class="viewers-badge">👁 <span id="liveViewers">${fmt(l.viewers)}</span></div>
            <div class="donation-badge">💰 <span id="liveDonations">${l.donations}</span>💎</div>
          </div>
          <div class="live-player-overlay-bottom" id="liveReactions"></div>
          <div class="live-player-controls">
            <button class="play-btn" id="livePauseBtn">${l.paused ? '▶' : '⏸'}</button>
            <span class="time">${timer}</span>
            <div class="spacer"></div>
            <span class="quality">1080p</span>
            <button id="liveMuteBtn">🔊</button>
            <button id="liveSettingsBtn">⚙️</button>
            <button id="liveFullscreenBtn">⛶</button>
          </div>
          ${l.paused ? `<div class="live-paused-overlay" id="livePausedOverlay"><div class="pi">⏸</div><div class="pt">Трансляция на паузе</div><div class="ps">Нажмите, чтобы продолжить</div></div>` : ''}
        </div>
        <div class="live-info-bar">
          <div class="avatar-circle">${ch.avatar}</div>
          <div><div class="ch-name">${ch.name} ${ch.subs >= 100000 ? '✔' : ''}</div><div class="ch-subs">${fmt(ch.subs)} подписчиков</div></div>
          <div class="spacer"></div>
          <button class="sub-btn" id="liveSubBtn">🔔 Подписаться</button>
          <button class="donate-btn" id="liveDonateBtn">💰 Задонатить</button>
        </div>
        <div class="live-title">${l.title} <span style="font-size:12px;color:#aaa">• ${l.category}</span></div>
        <div class="live-desc">🔴 Прямой эфир! Играем в Fortnite, общаемся с чатом, отвечаем на донаты. Не забудьте подписаться!</div>
        <div class="live-stats-row">
          <span>👁 <span class="val">${fmt(l.viewers)}</span> зрителей</span>
          <span>💰 <span class="val">${l.donations}</span>💎 донатов</span>
          <span>⏱ <span class="val">${timer}</span> в эфире</span>
          <span>👍 <span class="val" id="liveLikes">${l.likes}</span> лайков</span>
        </div>
        <div class="live-actions">
          <button class="primary" id="liveClutchBtn">🎯 Клатч 1v3</button>
          <button id="liveChatBtn">💬 Пообщаться с чатом</button>
          <button id="liveDonateBtn2">💰 Запросить донат</button>
          <button id="liveModBtn">🛡 Модерация</button>
          <button class="danger" id="liveStopBtn">⏹ Остановить стрим</button>
        </div>
      </div>
      <div class="live-chat-panel">
        <div class="live-chat-header">💬 Чат стрима <span style="color:#f00;font-size:11px;margin-left:auto">● LIVE</span></div>
        <div class="live-chat-tabs">
          <div class="active" data-tab="chat">Чат</div>
          <div data-tab="donations">Топ донатов</div>
        </div>
        <div class="live-chat-feed" id="liveChatFeed">
          ${l.chatMessages.slice(-50).map(m => m.html).join('')}
        </div>
        <div class="live-chat-input">
          <input id="liveChatInput" placeholder="Написать в чат...">
          <button id="liveChatSend">➤</button>
        </div>
      </div>
    </div>
    ${l.paused ? '' : ''}
    <div id="liveEndScreen"></div>`;
}

function bindActiveLive() {
  const l = state.live;
  if (!l) return;
  $('livePauseBtn')?.addEventListener('click', toggleLivePause);
  $('livePausedOverlay')?.addEventListener('click', toggleLivePause);
  $('liveStopBtn')?.addEventListener('click', stopLiveStream);
  $('liveClutchBtn')?.addEventListener('click', liveClutchAction);
  $('liveChatBtn')?.addEventListener('click', liveChatAction);
  $('liveDonateBtn')?.addEventListener('click', liveDonateAction);
  $('liveDonateBtn2')?.addEventListener('click', liveRequestDonate);
  $('liveModBtn')?.addEventListener('click', liveModAction);
  $('liveSubBtn')?.addEventListener('click', () => {
    state.channel.subs += rand(10, 50);
    toast('🔔 Подписка оформлена!', 'success'); renderYT();
  });
  $('liveMuteBtn')?.addEventListener('click', () => toast('🔊 Звук переключён'));
  $('liveSettingsBtn')?.addEventListener('click', () => toast('⚙️ Качество: 1080p, 60fps'));
  $('liveFullscreenBtn')?.addEventListener('click', () => {
    const el = $('livePlayerInner')?.parentElement;
    if (el && el.requestFullscreen) el.requestFullscreen();
  });
  $('liveChatSend')?.addEventListener('click', liveSendChatMessage);
  $('liveChatInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') liveSendChatMessage(); });
  document.querySelectorAll('.live-chat-tabs div').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.live-chat-tabs div').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderLiveChatFeed(tab.dataset.tab);
    });
  });
  startLiveTicks();
}

function toggleLivePause() {
  if (!state.live) return;
  state.live.paused = !state.live.paused;
  if (state.live.paused) {
    clearInterval(liveTickInterval);
    clearInterval(liveChatInterval);
    clearInterval(liveReactionsInterval);
  } else {
    startLiveTicks();
  }
  renderYT();
}

function startLiveTicks() {
  clearInterval(liveTickInterval);
  clearInterval(liveChatInterval);
  clearInterval(liveReactionsInterval);
  const l = state.live; if (!l || l.paused) return;
  liveTickInterval = setInterval(() => {
    if (!state.live || state.live.paused) return;
    const l = state.live;
    l.viewers += rand(1, 15);
    if (l.viewers > l.peakViewers) l.peakViewers = l.viewers;
    state.channel.views += rand(20, 120);
    const viewersEl = $('liveViewers'); if (viewersEl) viewersEl.textContent = fmt(l.viewers);
    const statEl = document.querySelector('.live-stats-row .val'); if (statEl) statEl.textContent = fmt(l.viewers);
  }, 2000);
  liveChatInterval = setInterval(() => {
    if (!state.live || state.live.paused) return;
    const l = state.live;
    const names = state.streamUsers;
    const randType = Math.random();
    if (randType < 0.15) {
      const msg = pick(state.mrGamerMessages);
      addLiveChat(`<span class="vip">👑 MrGamerPro:</span> <span style="color:#fff">${msg}</span>`, 'vip');
      if (Math.random() < 0.5) {
        const don = rand(100, 500);
        state.channel.vbucks += don; l.donations += don; l.donationCount++;
        l.topDonations.unshift({ user: 'MrGamerPro', amount: don, time: now() });
        l.topDonations = l.topDonations.slice(0, 10);
        updateVBucks(); sfx.donate();
        addLiveChat(`<span class="vip">👑 MrGamerPro</span> <span class="d">💰 донатит:</span> <span style="color:#fbbf24;font-weight:700">+${don} V-Bucks!</span>`, 'vip');
        toast(`👑 MrGamerPro задонатил ${don}💎!`, 'donate');
        addLog('💰', `Донат от MrGamerPro: +${don}💎`);
      }
    } else if (randType < 0.30) {
      addLiveChat(`<span class="hater">👿 ${pick(state.haterNames)}:</span> <span style="color:#ff6b6b">${pick(state.haterComments)}</span>`, 'hater');
    } else if (randType < 0.45) {
      addLiveChat(`<span class="u" data-u="${pick(names)}">${pick(names)}:</span> <span style="color:#ccc">${pick(state.commentsPool)}</span>`);
    } else if (randType < 0.55) {
      addLiveChat(`<span class="member">⭐ ФАН-КЛУБ</span><span class="u" data-u="${pick(names)}">${pick(names)}:</span> <span style="color:#fbbf24">Подписался на фан-клуб!</span>`);
      state.channel.reputation = Math.min(100, state.channel.reputation + 1);
    } else if (randType < 0.65) {
      const don = rand(5, 100);
      state.channel.vbucks += don; l.donations += don; l.donationCount++;
      l.topDonations.unshift({ user: pick(names), amount: don, time: now() });
      l.topDonations = l.topDonations.slice(0, 10);
      updateVBucks(); sfx.donate();
      addLiveChat(`<span class="d">💰 Донат от ${pick(names)}:</span> <span style="color:#fbbf24">+${don} V-Bucks</span>`);
    } else {
      addLiveChat(`<span class="u" data-u="${pick(names)}">${pick(names)}:</span> <span style="color:#ccc">${pick(state.commentsPool)}</span>`);
    }
    const donEl = $('liveDonations'); if (donEl) donEl.textContent = l.donations;
  }, 1500);
  liveReactionsInterval = setInterval(() => {
    if (!state.live || state.live.paused) return;
    spawnReaction();
  }, 1200);
}
function spawnReaction() {
  const el = $('liveReactions'); if (!el) return;
  const emojis = ['❤️', '🔥', '😱', '💯', '👍', '😂', '🎉', '🚀'];
  const r = document.createElement('div');
  r.className = 'reaction';
  r.textContent = pick(emojis);
  r.style.left = rand(5, 90) + '%';
  r.style.bottom = '10px';
  el.appendChild(r);
  setTimeout(() => r.remove(), 3000);
}
function addLiveChat(html, type) {
  if (!state.live) return;
  const l = state.live;
  l.chatMessages.push({ html: `<div class="chat-msg ${type === 'vip' ? 'vip-msg' : type === 'hater' ? 'hater-msg' : ''}">${html}</div>` });
  if (l.chatMessages.length > 100) l.chatMessages.shift();
  const feed = $('liveChatFeed'); if (!feed) return;
  const div = document.createElement('div');
  div.className = 'chat-msg' + (type === 'vip' ? ' vip-msg' : type === 'hater' ? ' hater-msg' : '');
  div.innerHTML = html;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
  div.querySelectorAll('[data-u]').forEach(el => el.addEventListener('click', () => showViewerProfile(el.dataset.u)));
}
function liveSendChatMessage() {
  const input = $('liveChatInput'); if (!input) return;
  const txt = input.value.trim(); if (!txt) return;
  addLiveChat(`<span class="u" style="color:#3ea6ff">${state.channel.name} (вы):</span> <span style="color:#fff">${esc(txt)}</span>`);
  input.value = '';
  const bonus = rand(1, 10);
  state.channel.vbucks += bonus; updateVBucks();
}
function liveClutchAction() {
  const l = state.live; if (!l) return;
  const bonus = rand(100, 600);
  addLiveChat(`<span class="u" style="color:#fbbf24">🎯 Система:</span> <span style="color:#fbbf24">Клатч 1v3 затащен! +${bonus} зрителей</span>`);
  l.viewers += bonus; state.channel.views += bonus;
  const don = rand(10, 80); state.channel.vbucks += don; l.donations += don; l.donationCount++;
  l.topDonations.unshift({ user: 'Случайный зритель', amount: don, time: now() });
  l.topDonations = l.topDonations.slice(0, 10);
  updateVBucks(); sfx.donate();
  addLiveChat(`<span class="d">💰 Донат:</span> <span style="color:#fbbf24">+${don} V-Bucks за клатч!</span>`);
  spawnReaction(); spawnReaction(); spawnReaction();
}
function liveChatAction() {
  const l = state.live; if (!l) return;
  addLiveChat(`<span class="u" style="color:#3ea6ff">${state.channel.name}:</span> <span style="color:#fff">Всем привет! Спасибо, что смотрите!</span>`);
  const don = rand(5, 50); state.channel.vbucks += don; l.donations += don; l.donationCount++;
  updateVBucks(); sfx.donate();
  addLiveChat(`<span class="d">💰 Донат:</span> <span style="color:#fbbf24">+${don} V-Bucks</span>`);
}
function liveDonateAction() {
  const l = state.live; if (!l) return;
  const don = rand(50, 300); state.channel.vbucks += don; l.donations += don; l.donationCount++;
  l.topDonations.unshift({ user: pick(state.streamUsers), amount: don, time: now() });
  l.topDonations = l.topDonations.slice(0, 10);
  updateVBucks(); sfx.donate();
  addLiveChat(`<span class="d">💰 Крупный донат от ${pick(state.streamUsers)}:</span> <span style="color:#fbbf24">+${don} V-Bucks</span>`);
}
function liveRequestDonate() {
  const l = state.live; if (!l) return;
  const don = rand(30, 150); state.channel.vbucks += don; l.donations += don; l.donationCount++;
  l.topDonations.unshift({ user: pick(state.streamUsers), amount: don, time: now() });
  l.topDonations = l.topDonations.slice(0, 10);
  updateVBucks(); sfx.donate();
  addLiveChat(`<span class="d">💰 Запрошенный донат от ${pick(state.streamUsers)}:</span> <span style="color:#fbbf24">+${don} V-Bucks</span>`);
  toast(`💰 +${don}💎 от зрителя!`, 'donate');
}
function liveModAction() {
  const l = state.live; if (!l) return;
  state.channel.reputation = Math.min(100, state.channel.reputation + 2);
  addLiveChat(`<span class="u" style="color:#2ecc71">🛡 Модерация:</span> <span style="color:#2ecc71">Токсичный зритель забанен. Репутация +2</span>`);
  notify('🛡', 'Токсичный зритель забанен');
}
function renderLiveChatFeed(tab) {
  const feed = $('liveChatFeed'); if (!feed) return;
  const l = state.live; if (!l) return;
  if (tab === 'chat') {
    feed.innerHTML = l.chatMessages.slice(-50).map(m => m.html).join('');
  } else {
    feed.innerHTML = l.topDonations.length ? l.topDonations.map((d, i) => `
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #222;font-size:13px">
        <span><b>${i+1}. ${d.user}</b></span>
        <span style="color:#fbbf24;font-weight:700">+${d.amount}💎</span>
      </div>`).join('') : '<div style="padding:20px;text-align:center;color:#666">Донатов пока не было</div>';
  }
}
function stopLiveStream() {
  if (!state.live) return;
  clearInterval(liveTickInterval);
  clearInterval(liveChatInterval);
  clearInterval(liveReactionsInterval);
  const l = state.live;
  const duration = Math.floor((now() - l.startTime) / 1000);
  const mins = Math.floor(duration / 60);
  const secs = duration % 60;
  const video = {
    id: l.id, title: l.title, format: 'live', views: l.viewers, likes: l.likes, newSubs: l.subscribersGained,
    income: l.donations, watchTime: Math.floor(duration * 0.3), ctr: 0.1, viral: false,
    dur: `${mins}:${String(secs).padStart(2, '0')}`,
    date: now(), dateStr: 'только что',
    thumbIcon: '🔴', thumbBg: 'linear-gradient(135deg,#3a1a1a,#1a1a1a)',
    isLive: false, premiere: false,
    comments: generateComments()
  };
  state.lives.unshift(video);
  state.liveHistory.unshift(video);
  if (state.liveHistory.length > 20) state.liveHistory.pop();
  state.records.bestStream = Math.max(state.records.bestStream, l.viewers);
  addLog('🔴', `Стрим завершён: ${l.title} (${fmt(l.viewers)} зрителей, ${l.donations}💎)`);
  const endScreen = $('liveEndScreen');
  if (endScreen) {
    endScreen.innerHTML = `
      <div class="live-end-screen">
        <h3>🔴 Стрим завершён!</h3>
        <div class="stats">
          <div class="stat"><div class="v">${fmt(l.viewers)}</div><div class="l">Зрителей</div></div>
          <div class="stat"><div class="v">${fmt(l.peakViewers)}</div><div class="l">Пик</div></div>
          <div class="stat"><div class="v">${l.donations}💎</div><div class="l">Донатов</div></div>
          <div class="stat"><div class="v">${mins}:${String(secs).padStart(2, '0')}</div><div class="l">Длительность</div></div>
          <div class="stat"><div class="v">${l.donationCount}</div><div class="l">Донат-транзакций</div></div>
          <div class="stat"><div class="v">${l.likes}</div><div class="l">Лайков</div></div>
        </div>
        <button class="mbtn" id="liveBackToHome">← Вернуться к трансляциям</button>
      </div>`;
    $('liveBackToHome')?.addEventListener('click', () => { state.live = null; renderYT(); });
  }
  state.live = null;
  toast('⏹ Стрим завершён!', 'success');
  if (state.brand.active) brandIncome('live');
  updateAllUI();
}