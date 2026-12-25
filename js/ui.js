/* ================= TABS ================= */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    sfx.click();
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.site').forEach(s => s.classList.remove('active'));
    tab.classList.add('active');
    $('site-' + tab.dataset.site).classList.add('active');
    if (tab.dataset.site === 'studio') renderStudio();
    if (tab.dataset.site === 'amazon') renderAmazon();
    if (tab.dataset.site === 'locker') renderLocker();
    if (tab.dataset.site === 'x') renderX();
  });
});

/* ================= YOUTUBE NAV ================= */
let currentView = 'home';
document.querySelectorAll('.side-item[data-view]').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.side-item[data-view]').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    currentView = item.dataset.view;
    renderYT();
  });
});

function renderYT() {
  const main = $('ytMain');
  const ch = state.channel;
  const header = `
    <div class="banner">
      <div class="info">
        <div class="big-avatar">${ch.avatar}</div>
        <div class="ch-info">
          <div class="ch-name">${ch.name} ${ch.subs >= 100000 ? '<span class="verified">✔</span>' : ''} <span style="font-size:12px;background:#333;padding:2px 8px;border-radius:10px;color:#fbbf24">⭐ Ур. ${ch.level}</span> <span style="font-size:11px;background:#3a2a5c;padding:2px 8px;border-radius:10px;color:#c4a6ff">${state.titles[state.titles.length-1]}</span></div>
          <div class="ch-sub">${fmt(ch.subs)} подписчиков • ${fmt(ch.views)} просмотров • ${state.videos.length + state.shorts.length + state.podcasts.length} видео</div>
        </div>
        <div class="ch-actions"><button class="sec">🔔 Подписан</button></div>
      </div>
    </div>
    <div class="chnav">
      <div class="${currentView==='home'?'active':''}" data-v="home">Главная</div>
      <div class="${currentView==='videos'?'active':''}" data-v="videos">Видео</div>
      <div class="${currentView==='shorts'?'active':''}" data-v="shorts">Shorts</div>
      <div class="${currentView==='live'?'active':''}" data-v="live">Трансляции</div>
      <div class="${currentView==='podcasts'?'active':''}" data-v="podcasts">🎙 Подкасты</div>
    </div>`;
  let body = '';
  if (currentView === 'home') {
    const all = [...state.videos, ...state.shorts, ...state.podcasts].sort((a,b) => b.date - a.date);
    body = `<h3 style="margin-bottom:14px;font-size:16px">Последние видео</h3><div class="grid">${all.length ? all.map(videoCard).join('') : '<p style="color:#666">Пока нет видео. Нажмите «+ Создать»!</p>'}</div>`;
  } else if (currentView === 'videos') body = `<div class="grid">${state.videos.length ? state.videos.map(videoCard).join('') : '<p style="color:#666">Нет видео</p>'}</div>`;
  else if (currentView === 'shorts') body = renderShortsFeed();
  else if (currentView === 'live') body = renderLiveView();
  else if (currentView === 'podcasts') body = `<h3 style="margin-bottom:14px;font-size:16px">🎙 Подкасты</h3><div class="grid">${state.podcasts.length ? state.podcasts.map(videoCard).join('') : '<p style="color:#666">Нет подкастов.</p>'}</div>`;
  else if (currentView === 'community') body = renderCommunity();
  else if (currentView === 'inbox') body = renderInbox();
  else if (currentView === 'collab') body = renderCollabSection();
  else if (currentView === 'sponsor') body = renderSponsorSection();
  else if (currentView === 'trending') body = renderTrendingSection();
  else if (currentView === 'quests') body = renderQuests();
  else if (currentView === 'achievements') body = renderAchievements();
  else if (currentView === 'skills') body = renderSkills();
  else if (currentView === 'exchange') body = renderExchange();
  else if (currentView === 'clips') body = renderClips();
  else if (currentView === 'analytics') body = renderAnalyticsMini();
  else if (currentView === 'brand') body = renderBrand();
  else if (currentView === 'esports') body = renderEsports();
  else if (currentView === 'brandcollab') body = renderBrandCollabSection();
  else if (currentView === 'campaign') body = renderCampaign();
  else if (currentView === 'tournament') body = renderTournament();
  else if (currentView === 'tech') body = renderTech();
  else if (currentView === 'collection') body = renderCollection();
  else if (currentView === 'records') body = renderRecords();
  else if (currentView === 'titles') body = renderTitles();
  else if (currentView === 'fanclub') body = renderFanclub();
  else if (currentView === 'mods') body = renderMods();
  else if (currentView === 'log') body = renderLog();
  else if (currentView === 'servers') body = renderServers();
  else if (currentView === 'studio_upgrade') body = renderStudioUpgrade();
  else if (currentView === 'auction') body = renderAuction();
  else if (currentView === 'settings') body = renderSettingsPage();
  main.innerHTML = header + body;
  main.querySelectorAll('.chnav div').forEach(d => d.addEventListener('click', () => { currentView = d.dataset.v; renderYT(); }));
  main.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => openWatch(c.dataset.id)));
  bindYT();
}

function bindYT() {
  if (currentView === 'shorts') bindShorts();
  if (currentView === 'live') bindLiveView();
  if (currentView === 'community') bindCommunity();
  if (currentView === 'inbox') bindInbox();
  if (currentView === 'collab') bindCollab();
  if (currentView === 'sponsor') bindSponsor();
  if (currentView === 'trending') updateLeaderboard();
  if (currentView === 'skills') bindSkills();
  if (currentView === 'exchange') bindExchange();
  if (currentView === 'analytics') drawMiniChart();
  if (currentView === 'brand') bindBrand();
  if (currentView === 'esports') bindEsports();
  if (currentView === 'brandcollab') bindBrandCollabEvents();
  if (currentView === 'campaign') bindCampaign();
  if (currentView === 'tournament') bindTournament();
  if (currentView === 'tech') bindTech();
  if (currentView === 'fanclub') bindFanclub();
  if (currentView === 'mods') bindMods();
  if (currentView === 'servers') bindServers();
  if (currentView === 'studio_upgrade') bindStudioUpgrade();
  if (currentView === 'auction') bindAuction();
  if (currentView === 'settings') bindSettingsPage();
}

/* ================= VIDEO CARD ================= */
function renderCustomCover(v) {
  if (!v.cover) return '';
  const c = v.cover;
  return `<div class="custom-overlay">
    ${c.text ? `<div class="co-text" style="color:${c.textColor};font-size:${Math.round(c.textSize * 0.5)}px">${esc(c.text)}</div>` : ''}
    ${c.emoji ? `<div class="co-emoji">${c.emoji}</div>` : ''}
    ${c.arrow ? `<div class="co-arrow" style="right:8px;bottom:8px">${c.arrow}</div>` : ''}
  </div>`;
}
function videoCard(v) {
  return `<div class="card" data-id="${v.id}">
    <div class="thumb" style="background:${v.thumbBg}">
      ${v.cover ? renderCustomCover(v) : v.thumbIcon}
      ${v.isLive ? '<span class="live">LIVE</span>' : `<span class="dur">${v.dur}</span>`}
      ${v.viral ? '<span class="viral">🚀</span>' : ''}
      ${v.premiere ? '<span class="live" style="left:auto;right:8px;background:#a855f7">ПРЕМЬЕРА</span>' : ''}
      ${v.format === 'podcast' ? '<span class="live" style="background:#fbbf24;color:#0f0f0f;left:auto;right:60px">🎙 ПОДКАСТ</span>' : ''}
    </div>
    <h4>${v.title} ${v.series ? `<span style="font-size:11px;color:#aaa">• ${v.series}</span>` : ''}</h4>
    <div class="meta">${fmt(v.views)} просмотров • ${v.dateStr}${v.playlist ? ` • 📁 ${v.playlist}` : ''}</div>
  </div>`;
}
function renderShortsFeed() {
  if (!state.shorts.length) return '<p style="color:#666">Нет Shorts.</p>';
  return `<div class="shorts-view">${state.shorts.map(v => `
    <div class="short-card" data-id="${v.id}" style="background:${v.thumbBg}">
      ${v.cover ? renderCustomCover(v) : v.thumbIcon}
      <div class="s-stats">👁 ${fmt(v.views)}</div>
      <div class="s-cta">👆 Свайп для следующего</div>
      <div class="s-title">${v.title}</div>
    </div>`).join('')}</div>`;
}
function bindShorts() { document.querySelectorAll('.short-card').forEach(c => c.addEventListener('click', () => openWatch(c.dataset.id))); }

/* ================= WATCH ================= */
function openWatch(id) {
  const all = [...state.videos, ...state.shorts, ...state.lives, ...state.podcasts];
  const v = all.find(x => x.id === id); if (!v) return;
  const main = $('ytMain');
  main.innerHTML = `
    <div class="watch">
      <div class="player" style="background:${v.thumbBg}">
        ${v.cover ? renderCustomCover(v) : v.thumbIcon}
        <div class="progress"><div class="bar"></div></div>
        <div class="ctrl"><span>▶</span><span>0:00 / ${v.dur}</span><div style="flex:1"></div><span>🔊</span><span>⚙️</span><span>⛶</span></div>
      </div>
      <h2>${v.title} ${v.viral ? '<span style="font-size:12px;background:#f00;padding:2px 8px;border-radius:6px">🚀 ВИРАЛЬНОЕ</span>' : ''} ${v.series ? `<span style="font-size:12px;color:#aaa">${v.series}</span>` : ''} ${v.format === 'podcast' ? '<span class="podcast-badge">🎙 ПОДКАСТ</span>' : ''}</h2>
      <div class="stats">
        <span>👁 ${fmt(v.views)} просмотров</span><span>•</span><span>${v.dateStr}</span>
        <div style="flex:1"></div>
        <button class="wbtn" id="likeBtn">👍 ${fmt(v.likes)}</button>
        <button class="wbtn" id="dislikeBtn">👎</button>
        <button class="wbtn" id="promoteBtn">🚀 Продвинуть 100💎</button>
        <button class="wbtn" id="clipBtn">🎬 Создать клип</button>
        <button class="wbtn dark" id="backBtn">← Назад</button>
      </div>
      <div class="desc-box"><b style="color:#fff">Описание:</b> Эпичный геймплей Fortnite! Скин: ${v.thumbIcon}.<br>
      ${v.playlist ? `📁 Плейлист: <b>${v.playlist}</b><br>` : ''}
      ${v.tag ? `<span style="color:#3ea6ff">#${v.tag}</span><br>` : ''}
      Не забудьте подписаться на канал <b>${state.channel.name}</b>! 🔔</div>
      <h3 style="font-size:16px;margin:16px 0 10px">💬 Комментарии (${v.comments.length})</h3>
      <div id="commentsList"></div>
      <div class="reply-box"><input id="newComment" placeholder="Написать комментарий..."><button id="sendComment">➤</button></div>
    </div>`;
  renderComments(v);
  $('likeBtn').addEventListener('click', () => {
    if ($('likeBtn').classList.contains('liked')) return;
    $('likeBtn').classList.add('liked');
    v.likes += rand(10, 100);
    $('likeBtn').textContent = '👍 ' + fmt(v.likes);
    toast('❤️ Лайк поставлен!');
  });
  $('dislikeBtn').addEventListener('click', () => toast('👎 Дизлайк...'));
  $('promoteBtn').addEventListener('click', () => {
    if (state.channel.vbucks < 100) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
    state.channel.vbucks -= 100;
    const bonus = rand(500, 3000);
    v.views += bonus; state.channel.views += bonus;
    updateVBucks();
    toast(`🚀 Ролик продвинут! +${fmt(bonus)} просмотров`, 'success');
    $('likeBtn').previousElementSibling.textContent = '👁 ' + fmt(v.views) + ' просмотров';
  });
  $('clipBtn').addEventListener('click', () => {
    const clip = { id: 'c' + now(), title: v.title.slice(0, 30) + '...', views: rand(500, 5000), bg: v.thumbBg, icon: v.thumbIcon };
    state.clips.unshift(clip);
    toast('🎬 Клип создан!', 'success'); notify('🎬', 'Новый клип создан');
  });
  $('backBtn').addEventListener('click', () => renderYT());
  $('sendComment').addEventListener('click', () => {
    const txt = $('newComment').value.trim(); if (!txt) return;
    v.comments.unshift({ user: state.channel.name, text: txt, replies: [], isAuthor: true });
    $('newComment').value = ''; renderComments(v);
  });
}
function renderComments(v) {
  const list = $('commentsList'); if (!list) return;
  list.innerHTML = v.comments.map((c, i) => `
    <div class="comment ${c.isHater ? 'hater' : ''}">
      <div class="c-av ${c.isHater ? 'hater-av' : ''}" data-user="${c.user}">${c.isAuthor ? state.channel.avatar : c.isHater ? '👿' : '👤'}</div>
      <div class="c-body">
        <div class="name ${c.isHater ? 'hater-name' : ''}" data-user="${c.user}">${c.user} ${c.isAuthor ? '<span style="color:#3ea6ff">✔ автор</span>' : c.isHater ? '<span style="color:#e74c3c;font-size:10px;background:rgba(231,76,60,.2);padding:1px 6px;border-radius:6px">ХЕЙТЕР</span>' : ''}</div>
        <div class="text">${c.text}</div>
        ${c.replies.map(r => `<div class="c-reply">↪ ${r}</div>`).join('')}
        <div class="reply-box"><input placeholder="Ответить..." data-ci="${i}"><button data-ci="${i}">➤</button></div>
      </div>
    </div>`).join('');
  list.querySelectorAll('.reply-box button').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = btn.previousElementSibling; const txt = inp.value.trim(); if (!txt) return;
      const c = v.comments[+btn.dataset.ci];
      c.replies.push(state.channel.name + ': ' + txt);
      if (c.isHater && Math.random() < 0.3) {
        c.text = 'Ладно, ты меня переубедил! Сорян 🙏'; c.isHater = false;
        state.channel.reputation = Math.min(100, state.channel.reputation + 3);
        toast('✨ Хейтер переубеждён! Репутация +3', 'success');
      }
      renderComments(v);
    });
  });
  list.querySelectorAll('[data-user]').forEach(el => el.addEventListener('click', () => showViewerProfile(el.dataset.user)));
}
function showViewerProfile(name) {
  if (!name) return;
  if (!state.viewerProfile[name]) state.viewerProfile[name] = { name, icon: '👤', subs: rand(10, 5000), joined: rand(1, 365), badges: [], loyal: rand(10, 100) };
  const p = state.viewerProfile[name]; const isHater = state.haterNames.includes(name);
  const modal = $('modalContent');
  modal.innerHTML = `
    <h3>👤 Профиль ${isHater ? 'хейтера' : 'зрителя'}</h3>
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">
      <div style="width:64px;height:64px;border-radius:50%;background:${isHater ? '#3a1a1a' : '#333'};display:flex;align-items:center;justify-content:center;font-size:32px;border:2px solid ${isHater ? '#e74c3c' : '#444'}">${isHater ? '👿' : p.icon}</div>
      <div><div style="font-size:18px;font-weight:700;color:${isHater ? '#ff6b6b' : '#fff'}">${p.name}</div>
      <div style="font-size:13px;color:#aaa">${fmt(p.subs)} подписчиков • на платформе ${p.joined} дн.</div></div>
    </div>
    <button class="mbtn sec" id="closeProfile">Закрыть</button>`;
  $('modalBg').classList.add('show');
  $('closeProfile').addEventListener('click', () => $('modalBg').classList.remove('show'));
}

/* ================= CREATE MODAL ================= */
let coverEditorState = { bg: 'gradient', bgColor: '#1b2838', bgColor2: '#3a1c71', text: '', textColor: '#ffffff', textSize: 32, emoji: '', arrow: '' };
$('btnCreate').addEventListener('click', () => {
  const ownedSkins = state.skins.filter(s => s.owned);
  const modal = $('modalContent');
  modal.innerHTML = `
    <h3>🎬 Создать контент</h3>
    <label>Заголовок <button id="genTitle" style="float:right;background:#333;border:none;color:#3ea6ff;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:11px">🎲 Шаблон</button></label>
    <input id="mTitle" placeholder="ЭПИЧНЫЙ КЛАТЧ 1v3?! НЕВЕРОЯТНО!!!" maxlength="80">
    <div class="row">
      <div><label>Формат</label><select id="mFormat">
        <option value="video">Видео 16:9</option>
        <option value="short">Shorts</option>
        <option value="live">Live-трансляция</option>
        <option value="premiere">Премьера</option>
        <option value="podcast">🎙 Подкаст / Аудио</option>
      </select></div>
      <div><label>Скин</label><select id="mSkin"><option value="">Без скина</option>${ownedSkins.map(s => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join('')}</select></div>
    </div>
    <div class="row">
      <div><label>Серия</label><select id="mSeries"><option value="">Без серии</option><option>Часть 1</option><option>Часть 2</option><option>Часть 3</option></select></div>
      <div><label>Плейлист</label><select id="mPlaylist"><option value="">Без плейлиста</option><option>Fortnite Highlights</option><option>Гайды</option><option>Стримы</option><option>Подкасты</option></select></div>
    </div>
    <label>Стиль превью <button id="openCoverEditor" style="float:right;background:#3a2a5c;border:none;color:#c4a6ff;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:11px">🎨 Редактор обложек</button></label>
    <select id="mThumb"><option value="🔥">🔥 Огненное</option><option value="😱">😱 Шоковое</option><option value="💀">💀 Хардкор</option><option value="🎯">🎯 Точное</option><option value="🤯">🤯 Безумное</option><option value="⚡">⚡ Энергичное</option></select>
    <div class="row">
      <div><label>Монетизация</label><select id="mMonet"><option value="0">Без рекламы</option><option value="1">С рекламой (×2 доход, -лайки)</option></select></div>
      <div><label>Теги</label><select id="mTags"><option value="">Без тегов</option><option value="fortnite">#fortnite</option><option value="clutch">#clutch</option><option value="stream">#stream</option><option value="guide">#guide</option><option value="podcast">#podcast</option></select></div>
    </div>
    <div style="background:#121212;border-radius:8px;padding:10px;margin-top:14px;font-size:12px;color:#aaa">
      <b style="color:#fbbf24">🔥 Тренд дня:</b> ${state.trend}<br>
      <b style="color:#3ea6ff">📅 Сезон ${state.season.number}:</b> ${state.season.theme} (${state.season.bonus})
    </div>
    <button class="mbtn" id="mSubmit">Опубликовать</button>
    <button class="mbtn sec" id="mCancel">Отмена</button>`;
  $('modalBg').classList.add('show');
  $('genTitle').addEventListener('click', () => { $('mTitle').value = pick(state.titleTemplates); });
  $('mCancel').addEventListener('click', () => $('modalBg').classList.remove('show'));
  $('openCoverEditor').addEventListener('click', () => openCoverEditorModal());
  $('mSubmit').addEventListener('click', publishContent);
});

function openCoverEditorModal() {
  const modal = $('modalContent');
  modal.innerHTML = `<h3>🎨 Редактор обложек</h3>${renderCoverEditor()}
    <button class="mbtn" id="ceSave">💾 Сохранить обложку</button>
    <button class="mbtn sec" id="ceReset">🔄 Сбросить</button>
    <button class="mbtn sec" id="ceBack">← Назад к созданию</button>`;
  bindCoverEditor();
  $('ceSave').addEventListener('click', () => {
    const c = coverEditorState;
    if (!c.text && !c.emoji && !c.arrow) { toast('Добавьте текст, эмодзи или стрелку', 'error'); return; }
    toast('✅ Обложка сохранена!', 'success');
    $('modalBg').classList.remove('show');
  });
  $('ceReset').addEventListener('click', () => {
    coverEditorState = { bg: 'gradient', bgColor: '#1b2838', bgColor2: '#3a1c71', text: '', textColor: '#ffffff', textSize: 32, emoji: '', arrow: '' };
    openCoverEditorModal();
  });
  $('ceBack').addEventListener('click', () => { $('modalBg').classList.remove('show'); setTimeout(() => $('btnCreate').click(), 50); });
}
function renderCoverEditor() {
  const c = coverEditorState;
  const bgStyle = c.bg === 'solid' ? c.bgColor : c.bg === 'gradient' ? `linear-gradient(135deg, ${c.bgColor}, ${c.bgColor2})` : c.bg === 'dark' ? '#000000' : `linear-gradient(135deg, #ff6b6b, #feca57)`;
  return `<div class="cover-editor">
    <div class="cover-preview" id="coverPreview" style="background:${bgStyle}">
      ${c.emoji ? `<div class="ce-layer" style="font-size:48px;position:absolute">${c.emoji}</div>` : ''}
      ${c.text ? `<div class="ce-layer" style="position:absolute;z-index:2"><div class="ce-text" style="color:${c.textColor};font-size:${c.textSize}px">${esc(c.text)}</div></div>` : ''}
      ${c.arrow ? `<div class="ce-layer" style="position:absolute;right:12px;bottom:12px;font-size:36px">${c.arrow}</div>` : ''}
    </div>
    <div class="cover-controls">
      <div class="cc-row">
        <div><label>Фон</label><select id="ceBg">
          <option value="gradient" ${c.bg === 'gradient' ? 'selected' : ''}>Градиент</option>
          <option value="solid" ${c.bg === 'solid' ? 'selected' : ''}>Однотонный</option>
          <option value="dark" ${c.bg === 'dark' ? 'selected' : ''}>Тёмный</option>
          <option value="bright" ${c.bg === 'bright' ? 'selected' : ''}>Яркий</option>
        </select></div>
        <div><label>Цвет 1</label><input type="color" id="ceColor1" value="${c.bgColor}" style="width:100%;height:36px;background:#1c1c1c;border:1px solid #303030;border-radius:8px;cursor:pointer"></div>
        <div><label>Цвет 2</label><input type="color" id="ceColor2" value="${c.bgColor2}" style="width:100%;height:36px;background:#1c1c1c;border:1px solid #303030;border-radius:8px;cursor:pointer"></div>
      </div>
      <div><label>Текст на обложке</label><input type="text" id="ceText" placeholder="КРУТОЙ РОЛИК" value="${esc(c.text)}" maxlength="30"></div>
      <div class="cc-row">
        <div><label>Цвет текста</label><input type="color" id="ceTextColor" value="${c.textColor}" style="width:100%;height:36px;background:#1c1c1c;border:1px solid #303030;border-radius:8px;cursor:pointer"></div>
        <div><label>Размер: <span id="ceTextSizeVal">${c.textSize}</span></label><input type="range" id="ceTextSize" min="16" max="72" value="${c.textSize}"></div>
      </div>
      <div class="cc-row">
        <div><label>Эмодзи</label><select id="ceEmoji">
          <option value="">Без эмодзи</option>
          <option value="🔥" ${c.emoji === '🔥' ? 'selected' : ''}>🔥</option>
          <option value="😱" ${c.emoji === '😱' ? 'selected' : ''}>😱</option>
          <option value="💀" ${c.emoji === '💀' ? 'selected' : ''}>💀</option>
          <option value="🤯" ${c.emoji === '🤯' ? 'selected' : ''}>🤯</option>
          <option value="⚡" ${c.emoji === '⚡' ? 'selected' : ''}>⚡</option>
        </select></div>
        <div><label>Стрелка</label><select id="ceArrow">
          <option value="">Без стрелки</option>
          <option value="➡️" ${c.arrow === '➡️' ? 'selected' : ''}>➡️</option>
          <option value="⬅️" ${c.arrow === '⬅️' ? 'selected' : ''}>⬅️</option>
          <option value="⬆️" ${c.arrow === '⬆️' ? 'selected' : ''}>⬆️</option>
          <option value="⬇️" ${c.arrow === '⬇️' ? 'selected' : ''}>⬇️</option>
        </select></div>
      </div>
    </div>
  </div>`;
}
function bindCoverEditor() {
  const preview = $('coverPreview'); if (!preview) return;
  const update = () => {
    const c = coverEditorState;
    c.bg = $('ceBg').value; c.bgColor = $('ceColor1').value; c.bgColor2 = $('ceColor2').value;
    c.text = $('ceText').value; c.textColor = $('ceTextColor').value;
    c.textSize = +$('ceTextSize').value; $('ceTextSizeVal').textContent = c.textSize;
    c.emoji = $('ceEmoji').value; c.arrow = $('ceArrow').value;
    const bgStyle = c.bg === 'solid' ? c.bgColor : c.bg === 'gradient' ? `linear-gradient(135deg, ${c.bgColor}, ${c.bgColor2})` : c.bg === 'dark' ? '#000000' : `linear-gradient(135deg, #ff6b6b, #feca57)`;
    preview.style.background = bgStyle;
    preview.innerHTML = `
      ${c.emoji ? `<div class="ce-layer" style="font-size:48px;position:absolute">${c.emoji}</div>` : ''}
      ${c.text ? `<div class="ce-layer" style="position:absolute;z-index:2"><div class="ce-text" style="color:${c.textColor};font-size:${c.textSize}px">${esc(c.text)}</div></div>` : ''}
      ${c.arrow ? `<div class="ce-layer" style="position:absolute;right:12px;bottom:12px;font-size:36px">${c.arrow}</div>` : ''}`;
  };
  ['ceBg','ceColor1','ceColor2','ceText','ceTextColor','ceTextSize','ceEmoji','ceArrow'].forEach(id => {
    const el = $(id); if (!el) return;
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
}

/* ================= PUBLISH CONTENT ================= */
function publishContent() {
  const title = $('mTitle').value.trim() || 'Новое видео';
  const format = $('mFormat').value; const skinId = $('mSkin').value; const thumbIcon = $('mThumb').value;
  const series = $('mSeries').value; const playlist = $('mPlaylist').value;
  const monet = $('mMonet').value === '1'; const tag = $('mTags').value;
  if (state.channel.energy < 10) { toast('⚡ Мало энергии! Поспите.', 'error'); return; }
  state.channel.energy -= 10; updateEnergy();
  const skin = state.skins.find(s => s.id === skinId);
  const hasCaps = /[A-ZА-Я]{2,}/.test(title); const hasPunct = /[?!]/.test(title);
  let ctr = 0.08;
  if (hasCaps) ctr += 0.04; if (hasPunct) ctr += 0.03;
  if (skin) ctr *= skin.ctr;
  if (state.trend && title.toLowerCase().includes(state.trend.toLowerCase())) ctr += 0.05;
  if (state.upgrades.find(u => u.id === 'monitor').owned) ctr *= 1.1;
  ctr *= (1 + state.skills.find(s => s.id === 'marketing').lvl * 0.05);
  if (state.brand.active) ctr *= 1.1;
  if (coverEditorState.text || coverEditorState.emoji) ctr *= 1.15;
  ctr = Math.min(ctr, 0.55);
  const viral = Math.random() < 0.15;
  const baseViews = state.channel.subs * randFloat(0.4, 0.9) + state.channel.views * 0.01;
  let mult = 1;
  if (state.upgrades.find(u => u.id === 'mic').owned) mult *= 1.1;
  if (state.upgrades.find(u => u.id === 'capture').owned) mult *= 1.15;
  if (state.upgrades.find(u => u.id === 'pc').owned) mult *= 1.25;
  if (state.tech.find(t => t.id === 'ai')?.researched) mult *= 1.2;
  if (state.tech.find(t => t.id === 'editing')?.researched) mult *= 1.1;
  if (viral) mult *= randFloat(2.5, 4);
  mult *= (1 + state.skills.find(s => s.id === 'marketing').lvl * 0.05);
  if (state.season.number > 1) mult *= 1.2;
  if (format === 'podcast') mult *= 1.3;
  if (format === 'doc') mult *= 1.4;
  const views = Math.floor(baseViews * (ctr / 0.08) * mult * randFloat(0.8, 1.2));
  let likes = Math.floor(views * randFloat(0.05, 0.12));
  if (monet) likes = Math.floor(likes * 0.7);
  if (format === 'podcast') likes = Math.floor(likes * 1.2);
  const newSubs = Math.floor(views * randFloat(0.01, 0.03) * (1 + state.skills.find(s => s.id === 'charisma').lvl * 0.03));
  let incomeMult = 1;
  if (state.upgrades.find(u => u.id === 'editor').owned) incomeMult *= 1.2;
  if (state.upgrades.find(u => u.id === 'author').owned) incomeMult *= 1.3;
  incomeMult *= (1 + (state.channel.level - 1) * 0.05);
  incomeMult *= (1 + state.skills.find(s => s.id === 'edit').lvl * 0.05);
  if (monet) incomeMult *= 2;
  if (series) incomeMult *= 1.15;
  if (format === 'podcast') incomeMult *= 1.25;
  let income = Math.floor(views * 0.01 * incomeMult * randFloat(0.8, 1.3));
  if (state.taxRegistered) income = Math.floor(income * 0.95);
  const watchTime = Math.floor(views * randFloat(1.5, 4.5) * (format === 'podcast' ? 1.5 : 1));
  const bgs = [
    `linear-gradient(135deg, hsl(${rand(0,360)},70%,30%), hsl(${rand(0,360)},70%,20%))`,
    `linear-gradient(135deg, #ff6b6b, #feca57)`,
    `linear-gradient(135deg, #667eea, #764ba2)`,
    `linear-gradient(135deg, #a8ff78, #78ffd6)`
  ];
  const hasCover = coverEditorState.text || coverEditorState.emoji || coverEditorState.arrow;
  const vid = {
    id: 'v' + now() + Math.random().toString(36).slice(2,6),
    title, format, views, likes, newSubs, income, watchTime, ctr, viral, series, playlist, monet, tag,
    dur: format === 'short' ? '0:45' : format === 'live' ? 'LIVE' : format === 'podcast' ? rand(15,45) + ':' + String(rand(0,59)).padStart(2,'0') : rand(3,15) + ':' + String(rand(0,59)).padStart(2,'0'),
    date: now(), dateStr: 'только что',
    thumbIcon, thumbBg: bgs[rand(0,3)],
    cover: hasCover ? { ...coverEditorState } : null,
    isLive: format === 'live', premiere: format === 'premiere',
    comments: generateComments()
  };
  coverEditorState = { bg: 'gradient', bgColor: '#1b2838', bgColor2: '#3a1c71', text: '', textColor: '#ffffff', textSize: 32, emoji: '', arrow: '' };
  if (format === 'video' || format === 'premiere') state.videos.unshift(vid);
  else if (format === 'short') state.shorts.unshift(vid);
  else if (format === 'podcast') state.podcasts.unshift(vid);
  else state.lives.unshift(vid);
  state.channel.views += views; state.channel.totalViews += views;
  state.channel.likes += likes; state.channel.subs += newSubs;
  state.channel.watchTime += watchTime; state.channel.vbucks += income;
  state.channel.hype = Math.min(100, state.channel.hype + 15);
  addXP(Math.floor(views / 100) + 10 + (format === 'podcast' ? 30 : 0));
  updateRecords({ views, income });
  updateVBucks(); updateLevelUI();
  $('modalBg').classList.remove('show');
  if (viral) {
    toast(`🚀 ВИРАЛЬНЫЙ РОЛИК! +${fmt(views)} просмотров!`, 'success'); confetti();
    notify('🚀', `Видео «${title}» стало виральным!`);
    autoTweet('viral', { title, views });
  } else {
    toast(`✅ Опубликовано! +${fmt(views)} просмотров, +${fmt(newSubs)} подписчиков, +${income}💎`, 'success');
    autoTweet('newvideo', { title, views });
  }
  if (state.brand.active) brandIncome('video');
  if (state.fanclub.active) fanclubIncome();
  if (state.studioUpgrade.level > 0) studioUpgradeIncome();
  addLog('🎬', `Опубликовано: ${title} (${fmt(views)} просм.)`);
  notify('🎬', `Опубликовано: ${title}`);
  checkAchievements(); checkQuests(); checkCampaign();
  renderYT();
}
function generateComments() {
  const comments = []; const count = rand(2, 5);
  for (let i = 0; i < count; i++) {
    const isHater = Math.random() < 0.35;
    if (isHater) comments.push({ user: pick(state.haterNames), text: pick(state.haterComments), replies: [], isHater: true });
    else comments.push({ user: pick(['GamerX','ProKiller','NoobMaster','FortniteFan','L33T','SniperPro','ClixFan']), text: pick(state.commentsPool), replies: [] });
  }
  return comments;
}

/* ================= COMMUNITY ================= */
function renderCommunity() {
  if (!state.posts.length) {
    state.posts.push({ id: 'p1', text: 'Какой контент хотите видеть дальше? Голосуйте!', poll: ['Клатчи', 'Гайды', 'Стримы'], votes: [5, 3, 2], myVote: null, likes: 45, liked: false });
  }
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <h3 style="font-size:18px">💬 Сообщество</h3>
      <button class="community-new-btn" id="newPostBtn">+ Новый пост</button>
    </div>
    <div id="postsList">${state.posts.map(p => `
      <div class="community-post" data-pid="${p.id}">
        <div class="post-head">
          <div class="pav">${state.channel.avatar}</div>
          <div><div class="pname">${state.channel.name}</div><div class="ptime">только что</div></div>
        </div>
        <div class="post-text">${p.text}</div>
        ${p.poll ? `<div class="poll">${p.poll.map((opt, i) => {
          const total = p.votes.reduce((s, v) => s + v, 0) || 1;
          const pct = Math.round(p.votes[i] / total * 100);
          return `<div class="poll-opt ${p.myVote === i ? 'voted' : ''}" data-opt="${i}">
            <div class="bar" style="width:${pct}%"></div>
            <div class="ptxt"><span>${opt}</span><span>${pct}%</span></div>
          </div>`;
        }).join('')}</div>` : ''}
        <div class="post-actions">
          <button class="${p.liked ? 'liked' : ''}" data-like="${p.id}">👍 ${p.likes}</button>
          <button>💬 Комментировать</button>
          <button>↗ Поделиться</button>
        </div>
      </div>`).join('')}</div>`;
}
function bindCommunity() {
  $('newPostBtn')?.addEventListener('click', () => {
    const modal = $('modalContent');
    modal.innerHTML = `<h3>📝 Новый пост</h3>
      <label>Текст поста</label><textarea id="postText" placeholder="Что нового, зрители?"></textarea>
      <label>Опрос (через запятую)</label><input id="postPoll" placeholder="Клатчи, Гайды, Стримы">
      <button class="mbtn" id="postSubmit">Опубликовать</button>
      <button class="mbtn sec" id="postCancel">Отмена</button>`;
    $('modalBg').classList.add('show');
    $('postCancel').addEventListener('click', () => $('modalBg').classList.remove('show'));
    $('postSubmit').addEventListener('click', () => {
      const text = $('postText').value.trim() || 'Новый пост!';
      const pollStr = $('postPoll').value.trim();
      const poll = pollStr ? pollStr.split(',').map(s => s.trim()).filter(Boolean) : null;
      state.posts.unshift({ id: 'p' + now(), text, poll, votes: poll ? poll.map(() => 0) : null, myVote: null, likes: 0, liked: false });
      $('modalBg').classList.remove('show');
      toast('📝 Пост опубликован!', 'success'); notify('📝', 'Новый пост');
      checkQuests(); renderYT();
    });
  });
  document.querySelectorAll('.poll-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      const post = state.posts.find(p => p.id === opt.closest('.community-post').dataset.pid);
      if (!post || post.myVote !== null) return;
      const idx = +opt.dataset.opt; post.myVote = idx; post.votes[idx]++;
      toast('🗳 Голос учтён!', 'success'); renderYT();
    });
  });
  document.querySelectorAll('[data-like]').forEach(btn => {
    btn.addEventListener('click', () => {
      const post = state.posts.find(p => p.id === btn.dataset.like);
      if (post) { post.likes++; post.liked = true; renderYT(); }
    });
  });
}

/* ================= INBOX ================= */
function generateInbox() {
  if (state.inbox.length) return;
  const msgs = [
    { user: 'GamerX', text: 'Привет! Когда следующий стрим? Очень жду!' },
    { user: 'ProKiller', text: 'Твой последний ролик — топ! Сделай гайд по стройке!' },
    { user: 'NoobMaster', text: 'Помоги новичку, как быстро строить?' },
    { user: 'MrGamerPro', text: 'Йо, давай коллаб? У меня 100k сабов! 💎' },
    { user: 'FortniteFan', text: 'Подписался на канал! Жду новый контент 🔥' },
    { user: 'L33T', text: 'Скин Сирена Нуар — имба! Где купить?' }
  ];
  state.inbox = msgs.map((m, i) => ({
    id: 'm' + i, user: m.user, icon: pick(['👤','🎮','🔥','⚡','👑','💎']),
    messages: [{ from: 'them', text: m.text, time: now() - rand(1000, 100000) }],
    unread: true, replied: false, mood: 'neutral', blockUntil: 0
  }));
}
function renderInbox() {
  generateInbox();
  const active = state._activeDialog || state.inbox[0]?.id;
  const dlg = state.inbox.find(m => m.id === active);
  const isBlocked = dlg && dlg.blockUntil > now();
  const blockLeft = isBlocked ? Math.ceil((dlg.blockUntil - now()) / 1000) : 0;
  return `
    <h3 style="font-size:18px;margin-bottom:14px">✉️ Личные сообщения</h3>
    <div class="inbox-wrap">
      <div class="inbox-list">
        ${state.inbox.map(m => `
          <div class="inbox-item ${m.id === active ? 'active' : ''}" data-mid="${m.id}">
            <div class="iav">${m.icon}</div>
            <div class="iinfo"><div class="iname">${m.user}</div><div class="iprev">${m.messages[m.messages.length-1].text.slice(0, 30)}...</div></div>
            ${m.unread ? '<div class="iunread">1</div>' : ''}
          </div>`).join('')}
      </div>
      <div class="inbox-chat">
        ${dlg ? `
          <div class="inbox-header">
            <span>${dlg.icon} ${dlg.user}</span>
            <span class="inbox-mood ${dlg.mood}">${dlg.mood === 'neutral' ? '😊 Нейтрально' : dlg.mood === 'annoyed' ? '😒 Раздражён' : '😡 Враждебен'}</span>
          </div>
          <div class="inbox-messages" id="inboxMessages">
            ${dlg.messages.map(m => `<div class="inbox-bubble ${m.from === 'me' ? 'me' : m.mood === 'hostile' ? 'angry' : 'them'}">${esc(m.text)}</div>`).join('')}
          </div>
          ${isBlocked ? `<div class="inbox-blocked">🚫 ${dlg.user} заблокировал тебя на ${blockLeft} сек.<button id="inboxApologize">🙏 Извиниться</button></div>` : `
          <div class="inbox-input"><input id="inboxInput" placeholder="Написать сообщение..."><button id="inboxSend">➤</button></div>`}
        ` : '<div style="padding:40px;text-align:center;color:#666">Выберите диалог</div>'}
      </div>
    </div>`;
}
function bindInbox() {
  document.querySelectorAll('.inbox-item').forEach(item => {
    item.addEventListener('click', () => {
      state._activeDialog = item.dataset.mid;
      const dlg = state.inbox.find(m => m.id === item.dataset.mid);
      if (dlg) dlg.unread = false;
      renderYT();
    });
  });
  const input = $('inboxInput'); const send = $('inboxSend');
  if (send && input) {
    const doSend = () => {
      const txt = input.value.trim(); if (!txt) return;
      const dlg = state.inbox.find(m => m.id === state._activeDialog); if (!dlg) return;
      if (dlg.blockUntil > now()) { toast(`🚫 Заблокирован ещё на ${Math.ceil((dlg.blockUntil - now()) / 1000)} сек`, 'error'); return; }
      dlg.messages.push({ from: 'me', text: txt, time: now() });
      dlg.replied = true;
      input.value = '';
      const tone = analyzeTone(txt);
      if (tone.verdict === 'insult') { sfx.angry(); toast('😡 Собеседник оскорбился!', 'angry'); }
      setTimeout(() => {
        const reply = generateReply(txt, dlg.user, dlg.mood);
        dlg.mood = reply.mood;
        dlg.messages.push({ from: 'them', text: reply.text, time: now(), mood: reply.mood });
        if (reply.block > 0) { dlg.blockUntil = now() + reply.block * 1000; toast(`🚫 ${dlg.user} заблокировал тебя на ${reply.block} сек`, 'error'); }
        if (reply.rep > 0) {
          state.channel.reputation = Math.min(100, state.channel.reputation + reply.rep);
          const bonus = rand(5, 30); state.channel.vbucks += bonus; updateVBucks();
          sfx.msg(); toast(`✉️ Ответ от ${dlg.user}! +${bonus}💎, репутация +${reply.rep}`, 'success');
        } else if (reply.rep < 0) {
          state.channel.reputation = Math.max(0, state.channel.reputation + reply.rep);
          toast(`✉️ ${dlg.user} недоволен! Репутация ${reply.rep}`, 'angry');
        } else { sfx.msg(); toast(`✉️ ${dlg.user} ответил`, 'msg'); }
        notify('✉️', `Ответ от ${dlg.user}`);
        checkQuests();
        if (state._activeDialog === dlg.id) renderYT();
      }, 1500 + Math.random() * 2000);
      renderYT();
    };
    send.addEventListener('click', doSend);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') doSend(); });
  }
  $('inboxApologize')?.addEventListener('click', () => {
    const dlg = state.inbox.find(m => m.id === state._activeDialog); if (!dlg) return;
    dlg.blockUntil = 0; dlg.mood = 'neutral';
    dlg.messages.push({ from: 'me', text: 'Извини, погорячился. Давай нормально общаться 🙏', time: now() });
    state.channel.reputation = Math.min(100, state.channel.reputation + 3);
    toast('🙏 Ты извинился. Репутация +3', 'success');
    setTimeout(() => { dlg.messages.push({ from: 'them', text: 'Ладно, ок. Без обид.', time: now() }); if (state._activeDialog === dlg.id) renderYT(); }, 1500);
    renderYT();
  });
  const box = $('inboxMessages'); if (box) box.scrollTop = box.scrollHeight;
}

/* ================= COLLAB / SPONSOR / TRENDING ================= */
function renderCollabSection() {
  const collabs = [
    { id: 'mrsavage', name: 'MrSavage', icon: '🦁', subs: 850000, cost: 500 },
    { id: 'clix', name: 'Clix', icon: '⚡', subs: 720000, cost: 700 },
    { id: 'rubius', name: 'Rubius', icon: '🐐', subs: 540000, cost: 600 },
    { id: 'ninja', name: 'Ninja', icon: '🥷', subs: 610000, cost: 900 }
  ];
  return `<h3 style="margin-bottom:14px;font-size:18px">🤝 Коллаборации (1v1)</h3><div class="collab-grid">${collabs.map(c => `
    <div class="collab-card">
      <div class="cicon">${c.icon}</div>
      <h4>${c.name}</h4>
      <div class="csub">${fmt(c.subs)} подписчиков</div>
      <div class="cost">Стоимость: ${c.cost}💎</div>
      <button data-collab="${c.id}" data-cost="${c.cost}" ${state.channel.subs < 5000 ? 'disabled' : ''}>${state.channel.subs < 5000 ? 'Нужно 5K сабов' : 'Вызвать на 1v1'}</button>
    </div>`).join('')}</div>`;
}
function bindCollab() {
  document.querySelectorAll('[data-collab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cost = +btn.dataset.cost;
      if (state.channel.vbucks < cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= cost; updateVBucks();
      const win = Math.random() < 0.6;
      const bonusSubs = rand(2000, 8000) * (1 + state.skills.find(s => s.id === 'charisma').lvl * 0.03);
      const bonusViews = rand(10000, 40000);
      state._collabDone = true;
      if (win) { state.channel.subs += Math.floor(bonusSubs); state.channel.views += bonusViews; toast(`🏆 Победа в 1v1! +${fmt(bonusSubs)} подписчиков`, 'success'); confetti(); }
      else { state.channel.subs += Math.floor(bonusSubs/3); toast('😤 Поражение... но контент вышел!'); }
      addXP(50); checkAchievements(); checkQuests(); checkCampaign(); renderYT();
    });
  });
}
function renderSponsorSection() {
  const sponsors = [
    { name: 'Epic Games', icon: '🎮', minSubs: 5000, reward: 800 },
    { name: 'GFuel', icon: '🥤', minSubs: 10000, reward: 1200 },
    { name: 'Secretlab', icon: '💺', minSubs: 25000, reward: 2000 },
    { name: 'Logitech G', icon: '🖱️', minSubs: 50000, reward: 3500 }
  ];
  return `<h3 style="margin-bottom:14px;font-size:18px">💼 Спонсорские контракты</h3><div class="collab-grid">${sponsors.map(s => `
    <div class="collab-card">
      <div class="cicon">${s.icon}</div>
      <h4>${s.name}</h4>
      <div class="csub">Требуется: ${fmt(s.minSubs)} подписчиков</div>
      <div class="cost">Награда: ${s.reward}💎</div>
      <button data-sponsor="${s.name}" data-reward="${s.reward}" data-minsubs="${s.minSubs}" ${state.channel.subs < s.minSubs ? 'disabled' : ''}>${state.channel.subs < s.minSubs ? 'Мало подписчиков' : 'Подписать контракт'}</button>
    </div>`).join('')}</div>`;
}
function bindSponsor() {
  document.querySelectorAll('[data-sponsor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const reward = +btn.dataset.reward;
      state.channel.vbucks += reward; updateVBucks();
      toast(`💼 Контракт с ${btn.dataset.sponsor} подписан! +${reward} V-Bucks`, 'success');
      notify('💼', `Контракт: ${btn.dataset.sponsor}`);
      addLog('💼', `Контракт с ${btn.dataset.sponsor} (+${reward}💎)`);
      renderYT();
    });
  });
}
function renderTrendingSection() {
  return `<h3 style="margin-bottom:14px;font-size:18px">🔥 В тренде (Топ-10)</h3><div class="leaderboard" id="leaderboard"></div>`;
}
function updateLeaderboard() {
  const lb = state.leaderboard; const me = lb.find(u => u.isMe);
  me.subs = state.channel.subs; me.name = state.channel.name; me.icon = state.channel.avatar;
  const sorted = [...lb].sort((a,b) => b.subs - a.subs);
  const el = $('leaderboard'); if (!el) return;
  el.innerHTML = sorted.map((u, i) => `
    <div class="lb-row ${u.isMe ? 'me' : ''}">
      <div class="lb-rank ${i < 3 ? 'top' : ''}">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i+1)}</div>
      <div class="lb-avatar">${u.icon}</div>
      <div class="lb-name">${u.name} ${u.isMe ? '<span style="color:#3ea6ff;font-size:11px">(вы)</span>' : ''}</div>
      <div class="lb-subs">${fmt(u.subs)} подписчиков</div>
    </div>`).join('');
}

/* ================= QUESTS / ACH / SKILLS / EXCHANGE / CLIPS / ANALYTICS ================= */
function renderQuests() {
  if (!state.quests.length) newQuests();
  return `<h3 style="font-size:18px;margin-bottom:14px">📋 Ежедневные задания</h3>
    ${state.quests.map(q => {
      const progress = q.progress ? q.progress() : (q.done ? 1 : 0);
      const pct = Math.round(progress * 100);
      return `<div class="quest ${q.done ? 'done' : ''}">
        <div class="qic">${q.done ? '✅' : '📋'}</div>
        <div class="qbody">
          <div class="qtext">${q.text}</div>
          <div class="qreward">Награда: +${q.reward}💎 ${q.done ? '• Выполнено' : '• Прогресс: ' + pct + '%'}</div>
          ${!q.done ? `<div class="quest-progress"><div style="width:${pct}%"></div></div>` : ''}
        </div>
      </div>`;
    }).join('')}`;
}
function renderAchievements() {
  const doneCount = state.achievements.filter(a => a.done).length;
  return `<h3 style="font-size:18px;margin-bottom:14px">🏅 Достижения <span style="font-size:13px;color:#aaa;font-weight:400">(${doneCount}/${state.achievements.length})</span></h3>
    <div class="ach-grid">${state.achievements.map(a => `
      <div class="ach ${a.done ? 'done' : ''}">
        <div class="aic">${a.done ? '🏆' : '🔒'}</div>
        <div class="abody"><div class="aname">${a.name}</div><div class="adesc">${a.desc}</div><div class="areward">${a.done ? '✓ Получено' : '+' + a.reward + '💎'}</div></div>
      </div>`).join('')}</div>`;
}
function renderSkills() {
  return `<h3 style="font-size:18px;margin-bottom:14px">🌳 Дерево навыков</h3>
    <div class="skill-tree">${state.skills.map(s => {
      const cost = s.cost * (s.lvl + 1); const canBuy = s.lvl < s.max && state.channel.vbucks >= cost;
      return `<div class="skill">
        <div class="sicon">${s.icon}</div>
        <h4>${s.name}</h4>
        <div class="desc">${s.desc}</div>
        <div class="lvl">Уровень: ${s.lvl} / ${s.max}</div>
        <div class="lvl-bars">${Array.from({length: s.max}, (_, i) => `<div class="${i < s.lvl ? 'filled' : ''}"></div>`).join('')}</div>
        <button data-skill="${s.id}" ${!canBuy ? 'disabled' : ''}>${s.lvl >= s.max ? '✓ Максимум' : `Улучшить (${cost}💎)`}</button>
      </div>`;
    }).join('')}</div>`;
}
function bindSkills() {
  document.querySelectorAll('[data-skill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = state.skills.find(x => x.id === btn.dataset.skill);
      if (!s || s.lvl >= s.max) return;
      const cost = s.cost * (s.lvl + 1);
      if (state.channel.vbucks < cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= cost; s.lvl++; updateVBucks();
      toast(`🌳 Навык «${s.name}» улучшен до ур. ${s.lvl}!`, 'success'); renderYT();
    });
  });
}
function renderExchange() {
  const ex = state.exchange;
  return `<h3 style="font-size:18px;margin-bottom:14px">💱 Биржа V-Bucks</h3>
    <div class="exchange-card" style="background:linear-gradient(135deg,#1a3a5c,#2a1a5c);border-radius:14px;padding:18px;margin-bottom:16px">
      <h3 style="font-size:16px;margin-bottom:8px">Текущий курс</h3>
      <div style="font-size:26px;font-weight:700;margin:6px 0;color:${ex.rate >= 1 ? '#2ecc71' : '#e74c3c'}">1 💎 = ${ex.rate.toFixed(3)} $</div>
      <div style="font-size:12px;opacity:.8">Курс меняется каждые 10 секунд.</div>
    </div>
    <div class="kpi-row">
      <div class="kpi blue"><div class="v">${state.channel.vbucks}</div><div class="l">Ваши V-Bucks</div></div>
      <div class="kpi green"><div class="v">${ex.history.length ? Math.min(...ex.history).toFixed(2) : '1.00'}</div><div class="l">Мин. курс</div></div>
      <div class="kpi orange"><div class="v">${ex.history.length ? Math.max(...ex.history).toFixed(2) : '1.00'}</div><div class="l">Макс. курс</div></div>
    </div>
    <div class="canvas-wrap"><h3>График курса</h3><canvas id="exchangeChart" width="900" height="200" style="width:100%;max-width:900px"></canvas></div>
    <div style="display:flex;gap:12px;margin-top:12px">
      <button class="wbtn" id="sellVB" style="flex:1">Продать 100💎</button>
      <button class="wbtn" id="buyVB" style="flex:1">Купить 100💎</button>
    </div>`;
}
function bindExchange() {
  drawExchangeChart();
  $('sellVB').addEventListener('click', () => {
    if (state.channel.vbucks < 100) { toast('💎 Недостаточно', 'error'); return; }
    state.channel.vbucks -= 100;
    const profit = Math.floor(100 * state.exchange.rate);
    state.channel.vbucks += profit; updateVBucks();
    toast(`💱 Продано 100💎 → +${profit}💎`, 'success'); renderYT();
  });
  $('buyVB').addEventListener('click', () => {
    if (state.channel.vbucks < 100) { toast('💎 Недостаточно', 'error'); return; }
    state.channel.vbucks -= 100;
    const bonus = Math.floor(100 / state.exchange.rate);
    state.channel.vbucks += bonus; updateVBucks();
    toast(`💱 Куплено по курсу → +${bonus}💎`, 'success'); renderYT();
  });
}
function drawExchangeChart() {
  const c = $('exchangeChart'); if (!c) return;
  const ctx = c.getContext('2d'); const w = c.width, h = c.height;
  ctx.clearRect(0,0,w,h);
  const pts = state.exchange.history.slice(-30); if (pts.length < 2) return;
  const max = Math.max(...pts), min = Math.min(...pts); const range = max - min || 1;
  ctx.strokeStyle = '#3ea6ff'; ctx.lineWidth = 2; ctx.beginPath();
  pts.forEach((p, i) => { const x = 40 + i * (w-60) / (pts.length-1); const y = h - 20 - ((p - min) / range) * (h-40); i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
  ctx.stroke();
  ctx.fillStyle = '#666'; ctx.font = '11px sans-serif';
  ctx.fillText(min.toFixed(2), 5, h-10); ctx.fillText(max.toFixed(2), 5, 20);
}
function renderClips() {
  if (!state.clips.length) return '<p style="color:#666">Клипов пока нет.</p>';
  return `<h3 style="font-size:18px;margin-bottom:14px">🎬 Клипы</h3>
    <div class="clip-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px">${state.clips.map(c => `
      <div style="background:#1c1c1c;border:1px solid #2a2a2a;border-radius:10px;padding:10px">
        <div style="aspect-ratio:16/9;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:8px;background:${c.bg}">${c.icon}</div>
        <div style="font-size:12px;font-weight:600;margin-bottom:4px">${c.title}</div>
        <div style="font-size:11px;color:#aaa">👁 ${fmt(c.views)}</div>
      </div>`).join('')}</div>`;
}
function renderAnalyticsMini() {
  return `<h3 style="margin-bottom:14px;font-size:18px">📊 Краткая аналитика</h3>
    <div class="kpi-row">
      <div class="kpi blue"><div class="ico">👥</div><div class="v">${fmt(state.channel.subs)}</div><div class="l">Подписчики</div></div>
      <div class="kpi green"><div class="ico">👁</div><div class="v">${fmt(state.channel.views)}</div><div class="l">Просмотры</div></div>
      <div class="kpi orange"><div class="ico">👍</div><div class="v">${fmt(state.channel.likes)}</div><div class="l">Лайки</div></div>
      <div class="kpi purple"><div class="ico">⏱</div><div class="v">${fmt(state.channel.watchTime)}ч</div><div class="l">Время просмотра</div></div>
    </div>
    <div class="canvas-wrap"><h3>Рост просмотров</h3><canvas id="miniChart" width="900" height="240" style="width:100%;max-width:900px"></canvas></div>`;
}
function drawMiniChart() {
  const c = $('miniChart'); if (!c) return;
  const ctx = c.getContext('2d'); const w = c.width, h = c.height;
  ctx.clearRect(0,0,w,h); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const y = 30 + i * (h-60)/4; ctx.beginPath(); ctx.moveTo(50,y); ctx.lineTo(w-20,y); ctx.stroke(); }
  const vids = [...state.videos, ...state.shorts].slice(0, 12).reverse();
  const pts = vids.length ? vids.map(v => v.views) : [0];
  const max = Math.max(...pts, 100);
  ctx.strokeStyle = '#3ea6ff'; ctx.lineWidth = 2.5; ctx.beginPath();
  pts.forEach((p,i) => { const x = 50 + (pts.length === 1 ? 0 : i * (w-90)/(pts.length-1)); const y = h - 30 - (p / max) * (h-60); i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
  ctx.stroke();
  ctx.fillStyle = 'rgba(62,166,255,0.15)'; ctx.lineTo(w-20, h-30); ctx.lineTo(50, h-30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3ea6ff'; pts.forEach((p,i) => { const x = 50 + (pts.length === 1 ? 0 : i * (w-90)/(pts.length-1)); const y = h - 30 - (p / max) * (h-60); ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); });
}

/* ================= STUDIO ================= */
document.querySelectorAll('.studio-nav div').forEach(d => {
  d.addEventListener('click', () => {
    document.querySelectorAll('.studio-nav div').forEach(x => x.classList.remove('active'));
    d.classList.add('active'); state.studioTab = d.dataset.st; renderStudio();
  });
});
document.querySelectorAll('.studio-side .side-item').forEach(d => {
  d.addEventListener('click', () => {
    document.querySelectorAll('.studio-side .side-item').forEach(x => x.classList.remove('active'));
    d.classList.add('active'); state.studioTab = d.dataset.st; renderStudio();
  });
});
function renderStudio() {
  const tab = state.studioTab || 'dashboard';
  document.querySelectorAll('.studio-nav div').forEach(d => d.classList.toggle('active', d.dataset.st === tab));
  document.querySelectorAll('.studio-side .side-item').forEach(d => d.classList.toggle('active', d.dataset.st === tab));
  const main = $('studioMain');
  if (tab === 'dashboard') main.innerHTML = renderStudioDashboard();
  else if (tab === 'content') main.innerHTML = renderStudioContent();
  else if (tab === 'analytics') main.innerHTML = renderStudioAnalytics();
  else if (tab === 'comments') main.innerHTML = renderStudioComments();
  if (tab === 'dashboard') drawStudioChart('dashChart');
  if (tab === 'analytics') drawStudioChart('analyticsChart');
}
function renderStudioDashboard() {
  const ch = state.channel;
  return `<div class="studio-title">Панель канала</div>
    <div class="studio-sub">Обзор вашего канала и последних показателей</div>
    <div class="kpi-row">
      <div class="kpi blue"><div class="ico">👥</div><div class="v">${fmt(ch.subs)}</div><div class="l">Подписчики</div><div class="delta">↑ +${fmt(rand(50, 500))}</div></div>
      <div class="kpi green"><div class="ico">👁</div><div class="v">${fmt(ch.views)}</div><div class="l">Просмотры</div><div class="delta">↑ +${fmt(rand(1000, 20000))}</div></div>
      <div class="kpi orange"><div class="ico">⏱</div><div class="v">${fmt(ch.watchTime)}ч</div><div class="l">Время просмотра</div></div>
      <div class="kpi purple"><div class="ico">💎</div><div class="v">${fmt(ch.vbucks)}</div><div class="l">V-Bucks</div></div>
    </div>
    <div class="canvas-wrap"><h3>📈 Просмотры</h3><canvas id="dashChart" width="900" height="240" style="width:100%;max-width:900px"></canvas></div>
    <div class="canvas-wrap"><h3>🎬 Последние видео</h3>
      <table class="studio-table"><thead><tr><th>Видео</th><th>Статус</th><th>Просмотры</th><th>Лайки</th><th>CTR</th></tr></thead>
      <tbody>${[...state.videos, ...state.shorts].slice(0,6).map(v => `
        <tr><td><div class="vt"><div class="vthumb" style="background:${v.thumbBg}">${v.cover ? renderCustomCover(v) : v.thumbIcon}</div><div><div class="vtitle">${v.title}</div><div class="vsub">${v.dateStr}</div></div></div></td>
        <td><span class="badge ${v.isLive?'live':v.premiere?'prem':'pub'}">${v.isLive?'LIVE':v.premiere?'Премьера':'Опубликовано'}</span></td>
        <td>${fmt(v.views)}</td><td>${fmt(v.likes)}</td><td>${(v.ctr*100).toFixed(1)}%</td></tr>`).join('') || '<tr><td colspan="5" style="color:#666;padding:20px">Нет видео</td></tr>'}</tbody></table>
    </div>`;
}
function renderStudioContent() {
  const all = [...state.videos, ...state.shorts, ...state.lives, ...state.podcasts];
  return `<div class="studio-title">Контент канала</div>
    <div class="studio-sub">Все ваши видео, Shorts, подкасты и трансляции</div>
    <div class="canvas-wrap" style="padding:0;overflow:hidden">
      <table class="studio-table"><thead><tr><th>Видео</th><th>Формат</th><th>Статус</th><th>Просмотры</th><th>Лайки</th><th>Доход</th><th>Дата</th></tr></thead>
      <tbody>${all.length ? all.map(v => `
        <tr><td><div class="vt"><div class="vthumb" style="background:${v.thumbBg}">${v.thumbIcon}</div><div class="vtitle">${v.title}</div></div></td>
        <td>${v.format === 'short' ? '⚡ Shorts' : v.format === 'live' ? '🔴 Live' : v.format === 'podcast' ? '🎙 Подкаст' : v.premiere ? '🎬 Премьера' : '📹 Видео'}</td>
        <td><span class="badge ${v.isLive?'live':'pub'}">${v.isLive?'LIVE':'Опубликовано'}</span></td>
        <td>${fmt(v.views)}</td><td>${fmt(v.likes)}</td><td style="color:#2ecc71">+${v.income}💎</td><td style="color:#aaa">${v.dateStr}</td></tr>`).join('') : '<tr><td colspan="7" style="color:#666;padding:20px">Нет контента</td></tr>'}</tbody></table>
    </div>`;
}
function renderStudioAnalytics() {
  const ch = state.channel; const all = [...state.videos, ...state.shorts];
  const avgViews = all.length ? Math.floor(all.reduce((s,v) => s + v.views, 0) / all.length) : 0;
  const avgCtr = all.length ? (all.reduce((s,v) => s + v.ctr, 0) / all.length * 100).toFixed(1) : '0.0';
  return `<div class="studio-title">Аналитика</div>
    <div class="studio-sub">Подробная статистика канала</div>
    <div class="kpi-row">
      <div class="kpi blue"><div class="ico">👁</div><div class="v">${fmt(avgViews)}</div><div class="l">Средние просмотры</div></div>
      <div class="kpi green"><div class="ico">🎯</div><div class="v">${avgCtr}%</div><div class="l">Средний CTR</div></div>
      <div class="kpi orange"><div class="ico">⏱</div><div class="v">${fmt(ch.watchTime)}ч</div><div class="l">Время просмотра</div></div>
      <div class="kpi purple"><div class="ico">📹</div><div class="v">${all.length}</div><div class="l">Всего видео</div></div>
    </div>
    <div class="canvas-wrap"><h3>📈 Динамика просмотров</h3><canvas id="analyticsChart" width="900" height="260" style="width:100%;max-width:900px"></canvas></div>
    <div class="analytics-grid">
      <div class="canvas-wrap"><h3>🏆 Топ видео</h3>
        <table class="studio-table"><thead><tr><th>Видео</th><th>Просмотры</th></tr></thead>
        <tbody>${[...all].sort((a,b) => b.views - a.views).slice(0,5).map(v => `<tr><td><div class="vt"><div class="vthumb" style="background:${v.thumbBg}">${v.thumbIcon}</div><div class="vtitle">${v.title}</div></div></td><td>${fmt(v.views)}</td></tr>`).join('') || '<tr><td colspan="2" style="color:#666">Нет данных</td></tr>'}</tbody></table>
      </div>
      <div class="canvas-wrap"><h3>📊 Распределение контента</h3>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          ${[['📹 Видео','#3ea6ff', state.videos.length],['⚡ Shorts','#2ecc71', state.shorts.length],['🎙 Подкасты','#fbbf24', state.podcasts.length],['🔴 Live','#f00', state.lives.length]].map(([label, color, count]) => `
            <div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>${label}</span><span>${count}</span></div>
            <div style="height:8px;background:#2a2a2a;border-radius:4px;overflow:hidden"><div style="height:100%;background:${color};width:${all.length ? count/all.length*100 : 0}%"></div></div></div>`).join('')}
        </div>
      </div>
    </div>`;
}
function renderStudioComments() {
  const allComments = [];
  [...state.videos, ...state.shorts, ...state.lives, ...state.podcasts].forEach(v => { v.comments.forEach(c => allComments.push({ ...c, video: v })); });
  return `<div class="studio-title">Комментарии</div>
    <div class="studio-sub">Все комментарии к вашим видео</div>
    <div class="canvas-wrap" style="padding:0;overflow:hidden">
      <table class="studio-table"><thead><tr><th>Автор</th><th>Комментарий</th><th>Видео</th><th>Ответы</th></tr></thead>
      <tbody>${allComments.length ? allComments.slice(0,20).map(c => `<tr><td><b style="color:${c.isHater?'#e74c3c':'inherit'}">${c.user}${c.isHater?' 👿':''}</b></td><td style="max-width:300px">${c.text}</td><td style="max-width:200px;color:#aaa">${c.video.title}</td><td>${c.replies.length}</td></tr>`).join('') : '<tr><td colspan="4" style="color:#666;padding:20px">Нет комментариев</td></tr>'}</tbody></table>
    </div>`;
}
function drawStudioChart(canvasId) {
  const c = $(canvasId); if (!c) return;
  const ctx = c.getContext('2d'); const w = c.width, h = c.height;
  ctx.clearRect(0,0,w,h); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const y = 30 + i * (h-60)/4; ctx.beginPath(); ctx.moveTo(50,y); ctx.lineTo(w-20,y); ctx.stroke(); }
  const vids = [...state.videos, ...state.shorts].slice(0, 12).reverse();
  const pts = vids.length ? vids.map(v => v.views) : [0];
  const max = Math.max(...pts, 100);
  ctx.strokeStyle = '#3ea6ff'; ctx.lineWidth = 2.5; ctx.beginPath();
  pts.forEach((p,i) => { const x = 50 + (pts.length === 1 ? 0 : i * (w-90)/(pts.length-1)); const y = h - 30 - (p / max) * (h-60); i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
  ctx.stroke();
  ctx.fillStyle = 'rgba(62,166,255,0.15)'; ctx.lineTo(w-20, h-30); ctx.lineTo(50, h-30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3ea6ff'; pts.forEach((p,i) => { const x = 50 + (pts.length === 1 ? 0 : i * (w-90)/(pts.length-1)); const y = h - 30 - (p / max) * (h-60); ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill(); });
}

/* ================= AMAZON ================= */
function renderAmazon() {
  const allGoods = [...state.upgrades, ...state.extraGoods];
  const total = state.cart.reduce((s, id) => { const g = allGoods.find(x => x.id === id); if (!g) return s; return s + Math.floor(g.price * (1 - (g.discount || 0) / 100)); }, 0);
  $('amazonMain').innerHTML = `
    <h2>🛒 Апгрейды для стримера</h2>
    <div class="amaz-toolbar">
      <select id="amzFilter"><option value="all">Все категории</option><option value="upgrade">🎥 Оборудование</option><option value="extra">🏠 Студия</option><option value="owned">✓ Купленные</option></select>
      <select id="amzSort"><option value="default">По умолчанию</option><option value="price-asc">Цена ↑</option><option value="price-desc">Цена ↓</option><option value="rating">Рейтинг</option><option value="discount">Скидки</option></select>
      <input id="amzSearch2" placeholder="🔍 Поиск..." style="flex:1;min-width:160px">
      <div style="background:#fff;border-radius:10px;padding:8px 14px;font-size:13px;color:#0f1111;font-weight:600">🛒 Корзина: ${state.cart.length} шт. • ${total}💎</div>
    </div>
    ${state.cart.length ? `<div class="amaz-cart"><h3>🛒 Ваша корзина</h3>${state.cart.map(id => { const g = allGoods.find(x => x.id === id); if (!g) return ''; const p = Math.floor(g.price * (1 - (g.discount || 0) / 100)); return `<div class="cart-item"><div class="cicon">${g.icon}</div><div class="cinfo"><div>${g.name}</div><div style="font-size:11px;color:#565959">${g.desc}</div></div><div class="cprice">${p}💎</div><button class="cremove" data-remove="${id}">✕</button></div>`; }).join('')}<div class="cart-total"><span>Итого:</span><span>${total}💎</span></div><button class="mbtn" id="checkoutBtn" style="margin-top:10px">💳 Оформить заказ</button></div>` : ''}
    <div class="bundle"><h3>🔥 Часто покупают вместе</h3>
      <div class="bundle-row">
        <span class="bicon">🎤</span><span>Микрофон</span><span class="plus">+</span>
        <span class="bicon">🖥️</span><span>Монитор</span><span class="plus">+</span>
        <span class="bicon">💺</span><span>Кресло</span>
        <span class="bprice">1600💎 <small style="text-decoration:line-through;color:#565959">1700💎</small></span>
        <button class="wbtn" id="bundleBuy" style="background:#febd69;color:#131921;border-color:#febd69">Купить набор</button>
      </div>
    </div>
    <div class="section-title">📦 Товары</div>
    <div class="prod-grid" id="prodGrid"></div>
    <div class="section-title">⭐ Отзывы покупателей</div>
    <div id="reviewsBlock"></div>`;
  renderAmazonProducts(allGoods); renderAmazonReviews();
  $('amzFilter').addEventListener('change', () => renderAmazonProducts(allGoods));
  $('amzSort').addEventListener('change', () => renderAmazonProducts(allGoods));
  $('amzSearch2').addEventListener('input', () => renderAmazonProducts(allGoods));
  document.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', () => { state.cart = state.cart.filter(x => x !== b.dataset.remove); renderAmazon(); }));
  if ($('checkoutBtn')) $('checkoutBtn').addEventListener('click', () => {
    const cartGoods = state.cart.map(id => allGoods.find(x => x.id === id)).filter(Boolean);
    const totalCost = cartGoods.reduce((s, g) => s + Math.floor(g.price * (1 - (g.discount || 0) / 100)), 0);
    if (state.channel.vbucks < totalCost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
    state.channel.vbucks -= totalCost;
    cartGoods.forEach(g => g.owned = true);
    state.cart = []; updateVBucks();
    toast(`✅ Заказ оформлен! -${totalCost}💎`, 'success');
    notify('🛒', `Куплено товаров: ${cartGoods.length}`);
    addLog('🛒', `Заказ на ${totalCost}💎 (${cartGoods.length} шт.)`);
    checkQuests(); renderAmazon();
  });
  if ($('bundleBuy')) $('bundleBuy').addEventListener('click', () => {
    const ids = ['mic', 'monitor', 'chair']; const goods = ids.map(id => allGoods.find(x => x.id === id)).filter(Boolean);
    if (goods.some(g => g.owned)) { toast('Некоторые товары уже куплены', 'error'); return; }
    if (state.channel.vbucks < 1600) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
    state.channel.vbucks -= 1600; goods.forEach(g => g.owned = true); updateVBucks();
    toast('🔥 Набор куплен! -1600💎', 'success'); notify('🛒', 'Куплен набор');
    checkQuests(); renderAmazon();
  });
  $('amzSearch').addEventListener('input', () => renderAmazonProducts(allGoods));
}
function renderAmazonProducts(allGoods) {
  const filter = $('amzFilter')?.value || 'all'; const sort = $('amzSort')?.value || 'default';
  const q = ($('amzSearch2')?.value || $('amzSearch')?.value || '').toLowerCase();
  let list = allGoods.slice();
  if (filter === 'upgrade') list = list.filter(g => state.upgrades.includes(g));
  else if (filter === 'extra') list = list.filter(g => state.extraGoods.includes(g));
  else if (filter === 'owned') list = list.filter(g => g.owned);
  if (q) list = list.filter(g => g.name.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q));
  if (sort === 'price-asc') list.sort((a,b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a,b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a,b) => (b.rating || 4) - (a.rating || 4));
  else if (sort === 'discount') list.sort((a,b) => (b.discount || 0) - (a.discount || 0));
  const grid = $('prodGrid'); if (!grid) return;
  grid.innerHTML = list.map(u => {
    const p = Math.floor(u.price * (1 - (u.discount || 0) / 100));
    return `<div class="prod">
      ${u.discount ? `<div class="discount">-${u.discount}%</div>` : ''}
      <div class="badge-amz">Amazon's Choice</div>
      <div class="picon">${u.icon}</div>
      <div class="prime">prime</div>
      <h4>${u.name}</h4>
      <div class="stars">${'★'.repeat(Math.round(u.rating || 4.5))}${'☆'.repeat(5 - Math.round(u.rating || 4.5))} <span class="num">(${u.rating || 4.5}) • ${u.reviews || 100} отзывов</span></div>
      <div class="desc">${u.desc}</div>
      <div class="delivery">🚚 Доставка: завтра • Бесплатно с Prime</div>
      <div class="price">${p} 💎 ${u.discount ? `<span class="old">${u.price}💎</span>` : ''} <small>V-Bucks</small></div>
      <div class="reviews">📝 ${u.reviews || 100} оценок</div>
      <button data-add="${u.id}" class="${u.owned ? 'owned' : ''}">${u.owned ? '✓ Куплено' : 'Добавить в корзину'}</button>
    </div>`;
  }).join('') || '<div style="padding:30px;text-align:center;color:#565959">Товары не найдены</div>';
  grid.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = allGoods.find(x => x.id === btn.dataset.add);
      if (!g || g.owned) return;
      if (state.cart.includes(g.id)) { toast('Уже в корзине', 'error'); return; }
      state.cart.push(g.id); toast(`🛒 ${g.name} добавлен в корзину`, 'success'); renderAmazon();
    });
  });
}
function renderAmazonReviews() {
  const reviews = [
    { name: 'GamerX', icon: '😎', stars: 5, text: 'Офигенный микрофон! Качество записи на высоте.', help: '128 человек нашли это полезным' },
    { name: 'ProKiller', icon: '🔥', stars: 4, text: 'Хорошая карта захвата, но немного греется.', help: '45 человек нашли это полезным' },
    { name: 'NoobMaster', icon: '👤', stars: 5, text: 'Монитор 240Hz — это что-то!', help: '89 человек нашли это полезным' },
    { name: 'L33T', icon: '💎', stars: 5, text: 'ПК 360 FPS — мечта!', help: '234 человека нашли это полезным' }
  ];
  const el = $('reviewsBlock'); if (!el) return;
  el.innerHTML = reviews.map(r => `
    <div class="review-item">
      <div class="rhead"><div class="ravatar">${r.icon}</div><div class="rname">${r.name}</div><div class="rstars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div></div>
      <div class="rtext">${r.text}</div>
      <div class="rhelp">👍 ${r.help}</div>
    </div>`).join('');
}

/* ================= LOCKER ================= */
function renderLocker() {
  $('lockerMain').innerHTML = `
    <h2 style="margin-bottom:14px;font-size:20px">🎮 Магазин скинов Fortnite</h2>
    <div class="locker-grid">${state.skins.map(s => `
      <div class="skin-card">
        <div class="sicon">${s.icon}</div>
        <h4>${s.name}</h4>
        <div class="desc">${s.desc}</div>
        <div class="ctr">CTR ×${s.ctr}</div>
        <div class="price">${s.price} 💎</div>
        <button data-skin="${s.id}" class="${s.owned ? 'owned' : ''}">${s.owned ? '✓ В шкафчике' : 'Купить'}</button>
      </div>`).join('')}</div>`;
  document.querySelectorAll('[data-skin]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = state.skins.find(x => x.id === btn.dataset.skin);
      if (!s || s.owned) return;
      if (state.channel.vbucks < s.price) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= s.price; s.owned = true;
      updateVBucks(); toast(`✅ Куплено: ${s.name}!`, 'success');
      notify('🎮', `Скин: ${s.name}`); addLog('🎮', `Куплен скин: ${s.name}`);
      checkQuests(); checkCollection(); renderLocker();
    });
  });
}

/* ================= X ================= */
function renderX() {
  $('xAvatar').textContent = state.channel.avatar;
  renderXTrends(); renderXWhoToFollow(); renderXFeed(); bindXCompose();
}
function renderXFeed() {
  const list = $('xFeedList'); if (!list) return;
  if (!state.tweets.length) { list.innerHTML = '<div style="padding:40px;text-align:center;color:#71767b">Пока нет твитов.</div>'; return; }
  list.innerHTML = state.tweets.slice(0, 30).map(t => `
    <div class="x-tweet ${t.own ? 'own' : ''}" data-tid="${t.id}">
      <div class="x-avatar">${t.avatar}</div>
      <div class="x-tweet-body">
        <div class="x-tweet-head">
          <span class="x-tweet-name">${t.name}</span>
          ${t.verified ? '<span class="x-tweet-verified">✔</span>' : ''}
          <span class="x-tweet-handle">@${t.handle}</span>
          <span class="x-tweet-time">${t.timeStr}</span>
        </div>
        <div class="x-tweet-text">${formatTweetText(t.text)}</div>
        <div class="x-tweet-actions">
          <button data-action="reply" data-tid="${t.id}">💬 ${t.replies || 0}</button>
          <button class="repost ${t.reposted ? 'reposted' : ''}" data-action="repost" data-tid="${t.id}">🔁 ${t.reposts || 0}</button>
          <button class="like ${t.liked ? 'liked' : ''}" data-action="like" data-tid="${t.id}">❤️ ${t.likes || 0}</button>
        </div>
      </div>
    </div>`).join('');
  list.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = state.tweets.find(x => x.id === btn.dataset.tid); if (!t) return;
      const act = btn.dataset.action;
      if (act === 'like') { if (t.liked) return; t.liked = true; t.likes = (t.likes || 0) + 1; sfx.click(); }
      else if (act === 'repost') { if (t.reposted) return; t.reposted = true; t.reposts = (t.reposts || 0) + 1; sfx.success(); state.channel.reputation = Math.min(100, state.channel.reputation + 1); toast('🔁 Репост! Репутация +1', 'success'); }
      else if (act === 'reply') {
        const modal = $('modalContent');
        modal.innerHTML = `<h3>💬 Ответить ${t.name}</h3><textarea id="xReplyText" placeholder="Ваш ответ..." style="min-height:80px"></textarea><button class="mbtn" id="xReplySend">Ответить</button><button class="mbtn sec" id="xReplyCancel">Отмена</button>`;
        $('modalBg').classList.add('show');
        $('xReplyCancel').addEventListener('click', () => $('modalBg').classList.remove('show'));
        $('xReplySend').addEventListener('click', () => {
          const txt = $('xReplyText').value.trim(); if (!txt) return;
          t.replies = (t.replies || 0) + 1;
          state.tweets.unshift({ id: 't' + now(), name: state.channel.name, handle: state.channel.name.toLowerCase(), avatar: state.channel.avatar, text: '@' + t.handle + ' ' + txt, own: true, likes: 0, reposts: 0, replies: 0, liked: false, reposted: false, timeStr: 'только что' });
          state.channel.vbucks += rand(5, 25);
          state.channel.reputation = Math.min(100, state.channel.reputation + 2);
          updateVBucks(); $('modalBg').classList.remove('show');
          toast('💬 Ответ опубликован! +репутация', 'success'); renderXFeed();
        });
      }
      renderXFeed();
    });
  });
}
function formatTweetText(text) {
  return text.replace(/#(\w+)/g, '<span class="x-hashtag">#$1</span>').replace(/@(\w+)/g, '<span class="x-mention">@$1</span>');
}
function bindXCompose() {
  $('xPostBtn').addEventListener('click', () => {
    const txt = $('xPostText').value.trim();
    if (!txt) { toast('Введите текст твита', 'error'); return; }
    const tweet = { id: 't' + now(), name: state.channel.name, handle: state.channel.name.toLowerCase(), avatar: state.channel.avatar, text: txt, own: true, likes: 0, reposts: 0, replies: 0, liked: false, reposted: false, timeStr: 'только что' };
    state.tweets.unshift(tweet);
    $('xPostText').value = '';
    const newFollowers = rand(20, 200); const newViews = rand(1000, 8000);
    state.channel.subs += newFollowers; state.channel.views += newViews;
    state.channel.vbucks += rand(5, 30);
    updateVBucks();
    toast(`🐦 Твит опубликован! +${fmt(newFollowers)} подписчиков, +${fmt(newViews)} просмотров`, 'success');
    notify('🐦', 'Новый твит в X');
    addLog('🐦', `Твит: «${txt.slice(0, 30)}...»`);
    setTimeout(() => autoCommunityReact(tweet), rand(2000, 5000));
    checkQuests(); renderX();
  });
  document.querySelectorAll('[data-xattach]').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.xattach; const textEl = $('xPostText');
      if (type === 'video') { const latest = state.videos[0]; textEl.value = latest ? `🎬 Новое видео: «${latest.title}»! 🔥 #Fortnite` : '🎬 Новое видео! #Fortnite'; }
      else if (type === '1v1') textEl.value = `⚔️ Вызываю на 1v1! @clix @MrSavage #Fortnite #1v1`;
      else if (type === 'comment') textEl.value = `💬 Байт на коммент: напишите свой смешной момент из Fortnite! #Fortnite`;
      else if (type === 'poll') textEl.value = `📊 Опрос: какой контент хотите видеть? #Fortnite #опрос`;
      textEl.focus();
    });
  });
}
function autoCommunityReact(tweet) {
  const reactors = [
    { name: 'Clix', handle: 'clix', icon: '⚡', verified: true, replies: ['Ого, круто!', 'Погнали коллаб?', 'Согласен! 🔥', 'Заценю!'] },
    { name: 'MrSavage', handle: 'MrSavage', icon: '🦁', verified: true, replies: ['Nice!', 'Good game', 'Let\'s 1v1!', '🔥🔥🔥'] },
    { name: 'Rubius', handle: 'Rubius', icon: '🐐', verified: true, replies: ['Jaja, круто!', 'Погнали!', 'Epic!', '🔥'] },
    { name: 'FortniteFan', handle: 'fortnitefan', icon: '🎮', verified: false, replies: ['Крутой контент!', 'Подписался!', 'Ждём стрим!', 'Топ!'] }
  ];
  const reactor = pick(reactors); const reply = pick(reactor.replies);
  state.tweets.unshift({ id: 't' + now() + Math.random().toString(36).slice(2,5), name: reactor.name, handle: reactor.handle, avatar: reactor.icon, text: `@${state.channel.name.toLowerCase()} ${reply}`, own: false, verified: reactor.verified, likes: rand(50, 500), reposts: rand(10, 100), replies: rand(1, 20), liked: false, reposted: false, timeStr: 'только что' });
  notify('🐦', `${reactor.name} ответил на ваш твит!`);
  toast(`🐦 ${reactor.name} ответил на ваш твит!`, 'success');
  renderXFeed();
}
function renderXTrends() {
  const el = $('xTrendsList'); if (!el) return;
  el.innerHTML = state.xTrends.map(t => `<div class="x-trend-item"><div class="x-trend-cat">${t.cat}</div><div class="x-trend-name">${t.name}</div><div class="x-trend-count">${t.count}</div></div>`).join('');
}
function renderXWhoToFollow() {
  const el = $('xWhoToFollow'); if (!el) return;
  el.innerHTML = state.xWhoToFollow.map(w => `<div class="x-follow-item"><div class="x-follow-av">${w.icon}</div><div class="x-follow-info"><div class="x-follow-name">${w.name}</div><div class="x-follow-handle">@${w.handle}</div></div><button class="${w.following ? 'following' : ''}" data-follow="${w.handle}">${w.following ? 'Читаю' : 'Читать'}</button></div>`).join('');
  el.querySelectorAll('[data-follow]').forEach(btn => {
    btn.addEventListener('click', () => {
      const w = state.xWhoToFollow.find(x => x.handle === btn.dataset.follow); if (!w) return;
      w.following = !w.following;
      if (w.following) { state.channel.subs += rand(50, 300); toast(`✅ Вы подписались на @${w.handle}!`, 'success'); }
      renderXWhoToFollow();
    });
  });
}
function autoTweet(type, data) {
  const tweet = { id: 't' + now(), name: state.channel.name, handle: state.channel.name.toLowerCase(), avatar: state.channel.avatar, text: '', own: true, likes: 0, reposts: 0, replies: 0, liked: false, reposted: false, timeStr: 'только что' };
  if (type === 'viral') tweet.text = `🚀 МОЁ ВИДЕО «${data.title}» СТАЛО ВИРАЛЬНЫМ! +${fmt(data.views)} просмотров! 🔥 #Fortnite #viral`;
  else if (type === 'newvideo') tweet.text = `🎬 Новое видео: «${data.title}»! #Fortnite`;
  else if (type === 'live') tweet.text = `🔴 Я в эфире! Заходите на стрим! #Fortnite #стрим`;
  else if (type === 'subs') tweet.text = `🎉 У меня ${fmt(data.subs)} подписчиков! Спасибо всем! #Fortnite`;
  else if (type === 'brandevent') tweet.text = `🎉 Коллаборация с ${data.name}! Следите за анонсами! #Fortnite`;
  state.tweets.unshift(tweet);
  setTimeout(() => autoCommunityReact(tweet), rand(3000, 7000));
}

/* ================= BRAND ================= */
function renderBrand() {
  const unlocked = state.channel.subs >= 5000 || state.brand.active || state.tech.find(t => t.id === 'merch')?.researched;
  if (!unlocked) {
    return `<div class="brand-hero"><h2>👕 Мой Бренд</h2><p>Запусти собственную линейку мерча и зарабатывай пассивно!</p></div>
      <div class="brand-locked">
        <div class="lock-ic">🔒</div>
        <h3>Бренд пока недоступен</h3>
        <p>Чтобы открыть раздел, нужно набрать 5 000 подписчиков, инвестировать 3 000 V-Bucks или исследовать «Мерч-магазин» в дереве технологий.</p>
        <div class="lock-req"><span>👥 ${fmt(state.channel.subs)} / 5 000</span><span>или</span><span>💎 3 000</span></div>
        <button class="mbtn" id="investBrand" ${state.channel.vbucks < 3000 ? 'disabled' : ''}>💎 Инвестировать 3000 V-Bucks</button>
      </div>`;
  }
  const items = [
    { id: 'stickers', name: 'Накладки на стики PS4', icon: '🎮', cost: 500, baseIncome: 20, desc: 'Кастомные накладки с логотипом канала' },
    { id: 'mats', name: 'Киберспортивные коврики', icon: '🖱️', cost: 700, baseIncome: 30, desc: 'Большие коврики с дизайном Fortnite' },
    { id: 'hoodie', name: 'Худи с логотипом канала', icon: '🧥', cost: 1000, baseIncome: 50, desc: 'Тёплые худи с фирменным лого' },
    { id: 'gamepads', name: 'Лимитированные геймпады', icon: '🎮', cost: 1500, baseIncome: 80, desc: 'Эксклюзивные геймпады с автографом' }
  ];
  const markupMult = state.brand.markup === 'low' ? 0.7 : state.brand.markup === 'premium' ? 1.8 : 1.2;
  const markupName = state.brand.markup === 'low' ? 'Низкая (быстрые продажи)' : state.brand.markup === 'premium' ? 'Премиум (высокая маржа)' : 'Средняя (баланс)';
  return `<div class="brand-hero">
      <h2>👕 Мой Бренд (Creator Merch & Gear)</h2>
      <p>Собственная линейка товаров. Пассивный доход после каждого видео/стрима!</p>
      <div class="brand-status">${state.brand.active ? '✅ Бренд активен' : '⚡ Не активен'} • Наценка: ${markupName} • Доход: ${state.brand.totalIncome}💎</div>
    </div>
    <div class="brand-grid">${items.map(it => {
      const owned = state.brand.owned.includes(it.id);
      const margin = Math.floor(it.baseIncome * markupMult);
      return `<div class="brand-item ${owned ? 'owned' : ''}">
        <div class="bic">${it.icon}</div>
        <h4>${it.name}</h4>
        <div class="bdesc">${it.desc}</div>
        <div class="bmargin">+${margin}💎 за релиз</div>
        <div class="bcost">Запуск: ${it.cost}💎</div>
        <button data-brand="${it.id}" ${owned ? 'disabled' : ''}>${owned ? '✓ Запущено' : 'Запустить'}</button>
      </div>`;
    }).join('')}</div>
    <div class="brand-settings"><h3>⚙️ Настройки бренда</h3><label>Наценка</label>
      <div class="markup-options">
        <button data-markup="low" class="${state.brand.markup === 'low' ? 'active' : ''}">Низкая</button>
        <button data-markup="medium" class="${state.brand.markup === 'medium' ? 'active' : ''}">Средняя</button>
        <button data-markup="premium" class="${state.brand.markup === 'premium' ? 'active' : ''}">Премиум</button>
      </div>
    </div>
    <div class="brand-income"><h3>💰 Пассивный доход</h3><div class="big-val">${state.brand.totalIncome}💎</div>
      <div class="small">Доход начисляется после каждого нового видео или стрима.<br>Чем больше товаров и выше наценка — тем больше прибыль.</div>
    </div>`;
}
function bindBrand() {
  const unlocked = state.channel.subs >= 5000 || state.brand.active || state.tech.find(t => t.id === 'merch')?.researched;
  if (!unlocked) {
    $('investBrand')?.addEventListener('click', () => {
      if (state.channel.vbucks < 3000) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= 3000; state.brand.active = true; updateVBucks();
      toast('🎉 Бренд запущен! -3000💎', 'success'); notify('👕', 'Бренд запущен'); addLog('👕', 'Бренд запущен'); renderYT();
    });
    return;
  }
  document.querySelectorAll('[data-brand]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.brand; const items = { stickers: 500, mats: 700, hoodie: 1000, gamepads: 1500 };
      const cost = items[id]; if (!cost) return;
      if (state.channel.vbucks < cost) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= cost; state.brand.owned.push(id); state.brand.active = true;
      updateVBucks(); toast('✅ Товар запущен!', 'success');
      notify('👕', 'Новый товар бренда'); addLog('👕', `Товар бренда: ${id}`); renderYT();
    });
  });
  document.querySelectorAll('[data-markup]').forEach(btn => {
    btn.addEventListener('click', () => { state.brand.markup = btn.dataset.markup; toast(`💼 Наценка: ${btn.textContent}`, 'success'); renderYT(); });
  });
}

/* ================= ESPORTS ================= */
function renderEsports() {
  const es = state.esports;
  const totalValue = es.assets.reduce((s, a) => s + (a.owned * a.price), 0);
  const totalInvested = es.assets.reduce((s, a) => s + (a.owned * (a.avgBuy || a.price)), 0);
  const pl = totalValue - totalInvested;
  return `<div class="esports-hero">
      <h2>📈 Киберспортивная Биржа</h2>
      <p>Покупай и продавай доли активов. Котировки меняются каждые несколько секунд!</p>
      <div class="es-stats">
        <span>💎 Ваши V-Bucks: <b>${fmt(state.channel.vbucks)}</b></span>
        <span>📊 Портфель: <b>${fmt(totalValue)}💎</b></span>
        <span>📈 P/L: <b style="color:${pl >= 0 ? '#2ecc71' : '#e74c3c'}">${pl >= 0 ? '+' : ''}${fmt(pl)}💎</b></span>
      </div>
    </div>
    <div class="esports-grid">${es.assets.map(a => {
      const prev = a.history.length > 1 ? a.history[a.history.length - 2] : a.price;
      const change = ((a.price - prev) / prev * 100);
      return `<div class="es-card" data-es="${a.id}">
        <div class="es-head"><div class="es-ic">${a.icon}</div><div class="es-name">${a.name}</div><div class="es-ticker">${a.ticker}</div></div>
        <div class="es-price">${a.price.toFixed(1)}💎</div>
        <div class="es-change ${change >= 0 ? 'up' : 'down'}">${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}%</div>
        <canvas id="esChart-${a.id}" width="260" height="70"></canvas>
        <div class="es-owned">В портфеле: ${a.owned} долей ${a.owned > 0 ? `(ср. ${(a.avgBuy || a.price).toFixed(1)}💎)` : ''}</div>
        <div class="es-actions">
          <button data-buy="${a.id}" ${state.channel.vbucks < a.price ? 'disabled' : ''}>Купить 1</button>
          <button class="sell" data-sell="${a.id}" ${a.owned < 1 ? 'disabled' : ''}>Продать 1</button>
        </div>
      </div>`;
    }).join('')}</div>
    <div class="es-portfolio"><h3>💼 Ваш портфель</h3>
      ${totalValue > 0 ? `<div class="es-holdings">${es.assets.filter(a => a.owned > 0).map(a => {
        const val = a.owned * a.price; const inv = a.owned * (a.avgBuy || a.price); const pl2 = val - inv;
        return `<div class="es-holding"><div class="es-h-name">${a.icon} ${a.name}</div><div class="es-h-val">${a.owned} долей = ${fmt(val)}💎</div><div class="es-h-pl ${pl2 >= 0 ? 'up' : 'down'}">${pl2 >= 0 ? '+' : ''}${fmt(pl2)}💎 (${inv > 0 ? (pl2 / inv * 100).toFixed(1) : 0}%)</div></div>`;
      }).join('')}</div>` : '<div style="padding:20px;text-align:center;color:#666">Портфель пуст.</div>'}
    </div>`;
}
function bindEsports() {
  drawEsportsCharts();
  document.querySelectorAll('[data-buy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = state.esports.assets.find(x => x.id === btn.dataset.buy); if (!a) return;
      if (state.channel.vbucks < a.price) { toast('💎 Недостаточно V-Bucks', 'error'); return; }
      state.channel.vbucks -= a.price;
      const totalCost = (a.avgBuy || 0) * a.owned + a.price;
      a.owned++; a.avgBuy = totalCost / a.owned;
      updateVBucks(); toast(`📈 Куплено 1 доля ${a.name}`, 'success'); renderYT();
    });
  });
  document.querySelectorAll('[data-sell]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = state.esports.assets.find(x => x.id === btn.dataset.sell); if (!a || a.owned < 1) return;
      state.channel.vbucks += a.price; a.owned--;
      if (a.owned === 0) a.avgBuy = 0;
      updateVBucks(); toast(`📉 Продано 1 доля ${a.name}`, 'success'); renderYT();
    });
  });
}
function drawEsportsCharts() {
  state.esports.assets.forEach(a => {
    const c = $('esChart-' + a.id); if (!c) return;
    const ctx = c.getContext('2d'); const w = c.width, h = c.height;
    ctx.clearRect(0,0,w,h);
    const pts = a.history.slice(-30); if (pts.length < 2) return;
    const max = Math.max(...pts), min = Math.min(...pts); const range = max - min || 1;
    ctx.strokeStyle = a.history[a.history.length - 1] >= a.history[0] ? '#2ecc71' : '#e74c3c';
    ctx.lineWidth = 2; ctx.beginPath();
    pts.forEach((p, i) => { const x = 4 + i * (w-8) / (pts.length-1); const y = h - 4 - ((p - min) / range) * (h-8); i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
    ctx.stroke();
  });
}

/* ================= BRAND COLLAB EVENTS ================= */
function renderBrandCollabSection() {
  return `<h3 style="font-size:18px;margin-bottom:14px">🎮 Коллаборации с брендами</h3>
    ${state.brandEvents.map(ev => {
      const unlocked = state.channel.subs >= ev.reqSubs;
      return `<div class="brand-event">
        <div class="be-head"><div class="be-ic">${ev.icon}</div><div class="be-title"><div class="be-name">${ev.name}</div><div class="be-sub">${ev.title}</div></div></div>
        <div class="be-desc">${ev.desc}</div>
        <div class="be-rewards"><span>💎 +${ev.reward} V-Bucks</span><span>👥 +${fmt(ev.rewardSubs)} подписчиков</span></div>
        <button data-brandevent="${ev.id}" ${!unlocked || ev.claimed ? 'disabled' : ''}>${ev.claimed ? '✓ Участие принято' : unlocked ? 'Принять участие' : `Нужно ${fmt(ev.reqSubs)} сабов (у вас ${fmt(state.channel.subs)})`}</button>
      </div>`;
    }).join('')}`;
}
function bindBrandCollabEvents() {
  document.querySelectorAll('[data-brandevent]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = state.brandEvents.find(x => x.id === btn.dataset.brandevent);
      if (!ev || ev.claimed) return;
      if (state.channel.subs < ev.reqSubs) { toast('❌ Недостаточно подписчиков', 'error'); return; }
      ev.claimed = true;
      state.channel.vbucks += ev.reward;
      state.channel.subs += ev.rewardSubs;
      state.channel.views += ev.rewardSubs * 10;
      updateVBucks(); sfx.achievement(); confetti();
      toast(`🎉 Коллаб с ${ev.name}! +${ev.reward}💎, +${fmt(ev.rewardSubs)} сабов`, 'success');
      notify('🎮', `Коллаборация: ${ev.name}`);
      addLog('🎮', `Коллаборация с ${ev.name}`);
      autoTweet('brandevent', { name: ev.name });
      checkAchievements(); checkQuests(); checkCampaign(); renderYT();
    });
  });
}