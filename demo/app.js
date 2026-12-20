/* 大足区水文监测预警平台 · Demo 交互 */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const nowHM = () => new Date().toTimeString().slice(0, 5);
const nowHMS = () => new Date().toTimeString().slice(0, 8);

const state = {
  view: 'map',
  selectedPoint: 'P001',
  mapFilter: 'all',
  mapSearch: '',
  warnings: WARNINGS,
  currentWarningId: null,
  sound: true,
  voice: true,
  video: { split: 4, auto: false, interval: 10, selected: POINTS.slice(0, 9).map(p => p.id), offset: 0, timer: null },
  statsTab: 'warning',
  teamId: 'T1',
  points: POINTS,
  drawerPointId: null,
  judgeTimer: null,
  judgeStart: 0,
  mobilePhotoCount: 0,
  mobileSubmitted: false
};

/* API 联调模式：通过 ?api=http://localhost:8080 启用，未启用时保持本地演示 */
const API = {
  base: (new URLSearchParams(location.search).get('api') || '').replace(/\/+$/, ''),
  token: '',
  enabled: false
};

const STATUS_META = {
  pending: { label: '待研判', cls: 'tag-orange' },  waiting: { label: '待反馈', cls: 'tag-yellow' },
  fed: { label: '已反馈', cls: 'tag-green' },
  closed: { label: '已闭环', cls: 'tag-teal' },
  false: { label: '误报完结', cls: 'tag-gray' }
};
const POINT_STATUS = {
  normal: { label: '正常', cls: 'tag-blue' },
  alert: { label: '预警中', cls: 'tag-red' },
  offline: { label: '离线', cls: 'tag-gray' }
};
const fmtStatus = s => STATUS_META[s] || { label: s, cls: 'tag-gray' };

/* ---------------- 通用 UI ---------------- */
function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  $('#toast-wrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; }, 2600);
  setTimeout(() => el.remove(), 2950);
}

let modalConfirm = null;
function openModal({ title, sub = '', body = '', confirmText = '确定', cancelText = '取消', hideCancel = false, onConfirm = null }) {
  $('#modalTitle').textContent = title;
  $('#modalSub').textContent = sub;
  $('#modalBody').innerHTML = body;
  const foot = $('#modalFoot');
  foot.innerHTML = `${hideCancel ? '' : `<button class="btn btn-ghost" data-modal-cancel>${cancelText}</button>`}
    <button class="btn btn-primary" data-modal-ok>${confirmText}</button>`;
  modalConfirm = onConfirm;
  $('#modalOverlay').classList.add('open');
}
function closeModal() {
  $('#modalOverlay').classList.remove('open');
  modalConfirm = null;
}
$('#modalClose').addEventListener('click', closeModal);
$('#modalOverlay').addEventListener('click', e => { if (e.target.id === 'modalOverlay') closeModal(); });
$('#modalOverlay').addEventListener('click', e => {
  if (e.target.closest('[data-modal-cancel]')) closeModal();
  if (e.target.closest('[data-modal-ok]')) {
    const fn = modalConfirm;
    closeModal();
    if (fn) fn();
  }
});

/* 摄像头画面 */
function camHTML(name, opts = {}) {
  const { rain = false, offline = false } = opts;
  if (offline) {
    return `<div class="cam offline"><div class="cam-offline-msg">
      <svg width="24" height="24"><use href="#ico-camera"/></svg>
      <span>设备离线 · 最后画面 08:41:06</span></div></div>`;
  }
  return `<div class="cam ${rain ? 'rain' : ''}">
    <div class="cam-scene">
      <div class="sun"></div>
      <svg class="ridge far" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 100 60 46 120 76 190 30 260 70 330 40 400 78V100Z"/></svg>
      <svg class="ridge" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 100 70 62 140 88 210 52 290 84 350 58 400 82V100Z"/></svg>
      <div class="bank"></div>
      <div class="water"></div>
      <div class="gauge"></div>
    </div>
    <div class="cam-scan"></div>
    <div class="cam-rain"></div>
    <div class="cam-hud">
      <span class="cam-tag"><i class="rec"></i>LIVE · 1080P</span>
      <div class="cam-name"><span>${esc(name)}</span><span class="q">球机 · ${nowHMS()}</span></div>
    </div>
  </div>`;
}

/* PTZ：所有云台按钮统一委托 */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-ptz]');
  if (btn) {
    const wrap = btn.closest('.cam-wrap');
    let cam = wrap ? wrap.querySelector('.cam') : null;
    if (!cam) cam = $('#videoGrid .cam');
    if (cam) ptzAction(cam, btn.dataset.ptz);
    return;
  }
  const preset = e.target.closest('[data-preset]');
  if (preset) {
    const wrap = preset.closest('.cam-wrap');
    let cam = wrap ? wrap.querySelector('.cam') : $('#videoGrid .cam');
    if (cam) ptzPreset(cam, preset.dataset.preset);
  }
});
function ptzAction(cam, act) {
  let z = +(cam.dataset.zoom || 1), x = +(cam.dataset.px || 0), y = +(cam.dataset.py || 0);
  if (act === 'left') x = clamp(x + 7, -28, 28);
  if (act === 'right') x = clamp(x - 7, -28, 28);
  if (act === 'up') y = clamp(y + 5, -20, 20);
  if (act === 'down') y = clamp(y - 5, -20, 20);
  if (act === 'zoom-in') z = clamp(z + 0.2, 1, 2.4);
  if (act === 'zoom-out') z = clamp(z - 0.2, 1, 2.4);
  if (act === 'home') { x = 0; y = 0; z = 1; }
  applyCam(cam, x, y, z);
  if (act === 'home') toast('云台已一键归位', 'ok');
}
function ptzPreset(cam, n) {
  const map = { '1': [-10, 6, 1.7], '2': [13, -5, 1.35], '3': [-18, 1, 1.5] };
  const v = map[n] || [0, 0, 1];
  applyCam(cam, v[0], v[1], v[2]);
  toast(`已调用预置位 ${n}`, 'ok');
}
function applyCam(cam, x, y, z) {
  cam.dataset.px = x; cam.dataset.py = y; cam.dataset.zoom = z;
  const scene = cam.querySelector('.cam-scene');
  if (scene) scene.style.transform = `translate(${x}%, ${y}%) scale(${z})`;
}

/* ---------------- 路由 ---------------- */
function showView(name) {
  state.view = name;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  const main = $('main');
  if (main) main.scrollTop = 0;
  if (name === 'detail') renderDetail();
  if (name === 'video') { renderVideo(); setAutoPoll(state.video.auto); }
  if (name === 'warnings') renderWarnings();
  if (name === 'points') renderPointTable();
  if (name === 'team') renderTeams();
  if (name === 'stats') renderStats();
  if (name === 'judge') startJudgeCountdown();
  else stopJudgeCountdown();
  if (name !== 'video') { clearInterval(state.video.timer); state.video.timer = null; }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-view]');
  if (t && !t.closest('.nav')) showView(t.dataset.view);
});
$$('#mainNav .nav-btn').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));

/* 时钟 */
function tickClock() {
  const d = new Date();
  $('#clockTime').textContent = d.toTimeString().slice(0, 8);
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  $('#clockDate').textContent = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week}`;
}
tickClock(); setInterval(tickClock, 1000);

/* 提示音 */
function beep() {
  if (!state.sound) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.setValueAtTime(660, ctx.currentTime + 0.18);
    g.gain.setValueAtTime(0.07, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.5);
  } catch (err) { /* ignore */ }
}
$('#soundBtn').addEventListener('click', function () {
  state.sound = !state.sound;
  this.classList.toggle('on', state.sound);
  this.classList.toggle('off', !state.sound);
  $('#soundIcon').setAttribute('href', state.sound ? '#ico-volume' : '#ico-mute');
  toast(state.sound ? '预警提示音已开启' : '预警提示音已关闭', state.sound ? 'ok' : 'warn');
  if (state.sound) beep();
});

/* 语音播报（浏览器 TTS） */
const speech = window.speechSynthesis;
const speechOK = () => !!(speech && window.SpeechSynthesisUtterance);
function pickZhVoice() {
  if (!speechOK()) return null;
  const voices = speech.getVoices() || [];
  return voices.find(v => /^zh[-_]CN/i.test(v.lang) && /Xiaoxiao|Huihui|Yunxi|Kangkang|Yaoyao|Ting|Chinese|中文/i.test(v.name))
    || voices.find(v => /^zh/i.test(v.lang)) || null;
}
function speakText(text) {
  if (!state.voice) return false;
  if (!speechOK()) { toast('当前浏览器不支持语音播报', 'warn'); return false; }
  try {
    speech.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = 0.95; u.pitch = 1; u.volume = 1;
    u.onstart = () => { if (state.voice) $('#voiceLabel').textContent = '播报中…'; };
    u.onend = () => syncVoiceControl();
    u.onerror = () => syncVoiceControl();
    const v = pickZhVoice();
    if (v) u.voice = v;
    speech.speak(u);
    return true;
  } catch (err) { return false; }
}
function speakWarning(w) {
  if (!w) return false;
  const raw = String(w.value || '');
  const valuePart = raw.replace(/（[^）]*）/g, '').trim();
  const threshold = (raw.match(/阈值\s*([\d.]+)/) || [])[1];
  let text = `预警提醒。${w.town}${w.point}发生${w.type}。当前${valuePart}`;
  if (threshold) text += `，阈值${threshold}`;
  text += '。请立即进入平台研判处置。';
  text = text.replace(/mm\/h/gi, '毫米每小时').replace(/\bmm\b/gi, '毫米').replace(/\bm\b/gi, '米');
  return speakText(text);
}
function syncVoiceControl() {
  const btn = $('#voiceBtn');
  btn.classList.toggle('on', state.voice);
  btn.classList.toggle('off', !state.voice);
  $('#voiceIcon').setAttribute('href', state.voice ? '#ico-volume' : '#ico-mute');
  $('#voiceLabel').textContent = state.voice ? '语音播报 开' : '语音播报 关';
}
$('#voiceBtn').addEventListener('click', () => {
  state.voice = !state.voice;
  if (!state.voice) { try { speech.cancel(); } catch (err) { /* ignore */ } }
  syncVoiceControl();
  toast(state.voice ? '预警语音播报已开启' : '预警语音播报已关闭', state.voice ? 'ok' : 'warn');
  if (state.voice) speakText('预警语音播报已开启。');
});
$('#detailVoiceBtn').addEventListener('click', () => {
  const list = state.warnings.filter(x => x.pointId === state.selectedPoint);
  const w = list.find(x => x.status === 'pending' || x.status === 'waiting') || list[0];
  if (!w) { toast('当前点位暂无预警记录', 'warn'); return; }
  if (!speechOK()) { toast('当前浏览器不支持语音播报', 'warn'); return; }
  state.voice = true; syncVoiceControl();
  speakWarning(w);
});
if (!speechOK()) {
  state.voice = false;
  $('#voiceBtn').disabled = true;
  $('#voiceLabel').textContent = '语音播报不可用';
} else {
  syncVoiceControl();
}

/* ---------------- 地图 ---------------- */
const mapT = { x: 0, y: 0, k: 1 };
const mapWorld = $('#mapWorld');
const mapSvg = $('#regionMap');

function renderMarkers() {
  const layer = $('#pointsLayer');
  layer.innerHTML = state.points.map(p => `
    <g class="marker ${p.status === 'alert' ? 'alert' : ''} ${p.status === 'offline' ? 'offline' : ''} ${p.id === state.selectedPoint ? 'sel' : ''}" data-id="${p.id}" transform="translate(${p.x},${p.y})">
      ${p.status === 'alert' ? '<circle class="pulse" r="10"></circle>' : ''}
      <circle class="halo" r="13"></circle>
      <circle class="dot" r="6"></circle>
      <circle class="core" r="2.2"></circle>
      <text class="m-label" y="-16">${esc(p.name)}</text>
    </g>`).join('');
  applyMapFilter();
}
function applyMapFilter() {
  const q = state.mapSearch.trim();
  $$('#pointsLayer .marker').forEach(g => {
    const p = state.points.find(x => x.id === g.dataset.id);
    let dim = false;
    if (state.mapFilter !== 'all' && p.status !== state.mapFilter) dim = true;
    if (q && !(p.name.includes(q) || p.town.includes(q) || p.id.toLowerCase().includes(q.toLowerCase()))) dim = true;
    g.classList.toggle('dim', dim);
  });
}
function applyMap() {
  mapWorld.setAttribute('transform', `translate(${mapT.x} ${mapT.y}) scale(${mapT.k})`);
}

function selectPoint(id, opts = {}) {
  const p = state.points.find(x => x.id === id);
  if (!p) return;
  state.selectedPoint = id;
  $$('#pointsLayer .marker').forEach(g => g.classList.toggle('sel', g.dataset.id === id));

  $('#selName').textContent = p.name;
  $('#selMeta').textContent = `${p.town} · ${p.type} · ${p.id}`;
  const st = POINT_STATUS[p.status];
  $('#selStatus').textContent = st.label;
  $('#selStatus').className = 'tag ' + st.cls;
  $('#selStatus').style.background = p.status === 'alert' ? '' : '';
  $('#selRain').textContent = p.status === 'offline' ? '--' : p.rain.toFixed(1);
  $('#selRainSub').textContent = p.status === 'offline' ? '设备离线' : `1h 累计 ${p.rain1h.toFixed(1)}mm`;
  const hasLevel = p.type !== '雨量站';
  $('#selLevel').textContent = hasLevel ? (p.status === 'offline' ? '--' : p.level.toFixed(2)) : '--';
  $('#selLevelSub').textContent = hasLevel ? `阈值 ${p.limit.toFixed(2)}m${p.level > p.limit ? ' · 超限' : ' · 正常'}` : '该点位无水位设备';
  $('#selLevelCell').classList.toggle('over', hasLevel && p.level > p.limit);
  $('#selPressure').textContent = hasLevel ? (p.status === 'offline' ? '--' : p.pressure) : '--';
  $('#selPressureSub').textContent = p.status === 'offline' ? '设备离线，最后更新 ' + p.updated : `${p.devices} · 均在线`;
  $('#selOwner').textContent = p.owner;
  $('#selPhone').textContent = p.phone;
  $('#selTeam').textContent = p.team;
  $('#selUpdated').textContent = p.updated;
  $('#selCam').innerHTML = camHTML(p.name, { rain: p.status === 'alert', offline: p.status === 'offline' });

  if (opts.popup !== false) showPointPopup(p);
}
function showPointPopup(p) {
  const pop = $('#mapPopup');
  const st = POINT_STATUS[p.status];
  const hasLevel = p.type !== '雨量站';
  const over = hasLevel && p.level > p.limit;
  pop.innerHTML = `
    <div class="mp-head">
      <div>
        <div class="mp-title">${p.status === 'alert' ? '<i class="mini-dot"></i>' : ''}${esc(p.name)}</div>
        <div class="mp-meta">${p.town} · ${p.type} · ${p.id} · 更新 ${p.updated}</div>
      </div>
      <button class="mp-close" data-close-popup>✕</button>
    </div>
    <div class="mp-body">
      <div class="mp-data">
        <div class="mp-cell"><span>实时雨量</span><strong>${p.status === 'offline' ? '--' : p.rain.toFixed(1)}</strong><em>mm/h</em></div>
        <div class="mp-cell ${over ? 'over' : ''}"><span>实时水位</span><strong>${hasLevel ? (p.status === 'offline' ? '--' : p.level.toFixed(2)) : '--'}</strong><em>m</em></div>
        <div class="mp-cell"><span>水压</span><strong>${hasLevel && p.status !== 'offline' ? p.pressure : '--'}</strong><em>kPa</em></div>
      </div>
      <div class="mp-cam">${camHTML(p.name, { rain: p.status === 'alert', offline: p.status === 'offline' })}</div>
      <div class="mp-owner"><span>负责人 ${esc(p.owner)} · ${p.phone}</span><span>${esc(p.team)}</span></div>
      <div class="mp-actions">
        <button class="btn btn-primary btn-sm" data-view="detail">查看详情</button>
        <button class="btn btn-dark btn-sm" data-view="video">实时视频</button>
      </div>
    </div>`;
  pop.classList.remove('hidden');
  const marker = $(`#pointsLayer .marker[data-id="${p.id}"] .dot`);
  const stage = $('#mapStage').getBoundingClientRect();
  if (!marker) return;
  const r = marker.getBoundingClientRect();
  let left = r.left - stage.left + 18;
  let top = r.top - stage.top - 30;
  left = clamp(left, 12, stage.width - 318);
  top = clamp(top, 66, stage.height - 330);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
}
$('#pointsLayer').addEventListener('click', e => {
  const g = e.target.closest('.marker');
  if (!g) return;
  if (e.target.classList.contains('label')) return;
  selectPoint(g.dataset.id);
});
mapSvg.addEventListener('click', e => {
  if (e.target.closest('.marker')) return;
  if (mapDragMoved) return;
  $('#mapPopup').classList.add('hidden');
});
document.addEventListener('click', e => {
  if (e.target.closest('[data-close-popup]')) $('#mapPopup').classList.add('hidden');
});

/* 地图拖拽 / 缩放 */
let dragging = false, dragStart = null, mapDragMoved = false;
mapSvg.addEventListener('pointerdown', e => {
  if (e.target.closest('.marker')) return;
  dragging = true; mapDragMoved = false;
  dragStart = { x: e.clientX, y: e.clientY, tx: mapT.x, ty: mapT.y };
  mapSvg.classList.add('dragging');
  mapSvg.setPointerCapture(e.pointerId);
});
mapSvg.addEventListener('pointermove', e => {
  if (!dragging) return;
  const rect = mapSvg.getBoundingClientRect();
  const dx = (e.clientX - dragStart.x) / rect.width * 1000;
  const dy = (e.clientY - dragStart.y) / rect.height * 660;
  if (Math.abs(dx) + Math.abs(dy) > 3) mapDragMoved = true;
  mapT.x = dragStart.tx + dx;
  mapT.y = dragStart.ty + dy;
  applyMap();
  if (mapDragMoved) $('#mapPopup').classList.add('hidden');
});
mapSvg.addEventListener('pointerup', () => {
  dragging = false;
  mapSvg.classList.remove('dragging');
  setTimeout(() => { mapDragMoved = false; }, 60);
});
mapSvg.addEventListener('wheel', e => {
  e.preventDefault();
  const rect = mapSvg.getBoundingClientRect();
  const mx = (e.clientX - rect.left) / rect.width * 1000;
  const my = (e.clientY - rect.top) / rect.height * 660;
  const factor = e.deltaY < 0 ? 1.12 : 0.9;
  const k2 = clamp(mapT.k * factor, 0.7, 3.2);
  mapT.x = mx - (mx - mapT.x) * (k2 / mapT.k);
  mapT.y = my - (my - mapT.y) * (k2 / mapT.k);
  mapT.k = k2;
  applyMap();
  $('#mapPopup').classList.add('hidden');
}, { passive: false });

$$('.map-zoom button').forEach(btn => {
  btn.addEventListener('click', () => {
    const act = btn.dataset.zoom;
    if (act === 'reset') { mapT.x = 0; mapT.y = 0; mapT.k = 1; }
    if (act === 'in') mapT.k = clamp(mapT.k * 1.25, 0.7, 3.2);
    if (act === 'out') mapT.k = clamp(mapT.k / 1.25, 0.7, 3.2);
    applyMap();
    $('#mapPopup').classList.add('hidden');
  });
});

/* 搜索与筛选 */
$('#mapSearch').addEventListener('input', e => {
  state.mapSearch = e.target.value;
  applyMapFilter();
});
$('#mapSearch').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const q = state.mapSearch.trim();
  const hit = state.points.find(p => p.name.includes(q) || p.town.includes(q));
  if (hit) { selectPoint(hit.id); toast('已定位至 ' + hit.name, 'ok'); }
  else toast('未找到匹配点位', 'warn');
});
$$('#mapFilter .chip').forEach(c => c.addEventListener('click', () => {
  $$('#mapFilter .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active');
  state.mapFilter = c.dataset.filter;
  applyMapFilter();
}));

/* 预警动态 */
function renderFeed() {
  const list = state.warnings.slice(0, 5);
  $('#alertFeed').innerHTML = list.map(w => {
    const st = fmtStatus(w.status);
    return `<button class="feed-item" data-feed="${w.id}">
      <span class="fi-time">${w.time.slice(11, 16)}</span>
      <span class="fi-main"><span class="fi-name">${esc(w.point)}</span><span class="fi-type">${esc(w.type)} · ${esc(w.town)}</span></span>
      <span class="tag ${st.cls}" style="height:20px;font-size:10.5px">${st.label}</span>
    </button>`;
  }).join('');
}
$('#alertFeed').addEventListener('click', e => {
  const item = e.target.closest('[data-feed]');
  if (!item) return;
  const w = state.warnings.find(x => x.id === item.dataset.feed);
  if (!w) return;
  selectPoint(w.pointId);
  toast(`已定位 ${w.point} · ${w.type}`, 'warn');
});

function refreshCounts() {
  const pending = state.warnings.filter(w => w.status === 'pending').length;
  $('#navAlertCount').textContent = pending;
  $('#navAlertBadge').textContent = pending;
  $('#statAlert').textContent = state.points.filter(p => p.status === 'alert').length;
  $('#kpiPending').innerHTML = `${pending}<small>条</small>`;
}

/* 模拟预警推送 */
let simIndex = 0;
$('#simulateBtn').addEventListener('click', () => {
  if (API.enabled) { simulateViaApi(); return; }
  const candidates = ['P016', 'P009', 'P006', 'P024'];
  const pid = candidates[simIndex % candidates.length]; simIndex++;
  const p = state.points.find(x => x.id === pid);
  p.status = 'alert';
  p.rain = +(58 + Math.random() * 16).toFixed(1);
  p.rain1h = +(Math.max(30, p.rain - 12)).toFixed(1);
  p.level = +(p.limit + 0.25).toFixed(2);
  p.updated = nowHMS();
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const localDate = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const localTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const wid = 'YJ' + localDate + String(Math.floor(Math.random() * 900) + 100);
  const warning = {
    id: wid, time: localTime, point: p.name, pointId: p.id, town: p.town,
    type: '雨量超限', value: `${p.rain.toFixed(1)} mm/h（阈值 50.0 mm/h）`, judge: '—', notify: '待通知', feedback: '—',
    status: 'pending', overdue: false, device: 'RG-0' + Math.floor(Math.random() * 90 + 10) + ' 翻斗式雨量计',
    raw: { warningId: wid, pointCode: p.id, warningType: 'RAIN_OVER', warningValue: p.rain, threshold: 50, deviceCode: 'RG-0088', pushTime: new Date().toISOString(), vendor: '重庆水文感知平台' }
  };
  state.warnings.unshift(warning);
  renderMarkers(); refreshCounts(); renderFeed(); renderWarnings();
  selectPoint(p.id);
  beep();
  speakWarning(warning);
  toast(`接收厂家平台预警：${p.name} 雨量超限`, 'error');
});

/* ---------------- 点位详情 ---------------- */
function renderDetail() {
  const p = state.points.find(x => x.id === state.selectedPoint) || state.points[0];
  $('#dtName').textContent = p.name;
  $('#dtMeta').textContent = `${p.id} · ${p.town} · ${p.type}`;
  $('#dtOwner').textContent = p.owner;
  $('#dtPhone').textContent = p.phone;
  $('#dtTeam').textContent = p.team;
  const st = POINT_STATUS[p.status];
  $('#dtStatus').textContent = st.label;
  $('#dtRain').textContent = p.status === 'offline' ? '--' : p.rain.toFixed(1);
  $('#dtRainSub').textContent = p.status === 'offline' ? '设备离线 · 最后更新 ' + p.updated : `1h 累计 ${p.rain1h.toFixed(1)}mm · 24h 累计 ${p.rain24.toFixed(1)}mm`;
  const hasLevel = p.type !== '雨量站';
  const over = hasLevel && p.level > p.limit;
  $('#dtLevel').textContent = hasLevel ? (p.status === 'offline' ? '--' : p.level.toFixed(2)) : '--';
  $('#dtLevelSub').textContent = hasLevel ? `预警阈值 ${p.limit.toFixed(2)}m ${over ? '· 超限 ' + (p.level - p.limit).toFixed(2) + 'm' : '· 正常'}` : '该点位无水位设备';
  const levelCard = $('#dtLevelCard');
  levelCard.classList.toggle('alert-card', over);
  const levelTag = levelCard.querySelector('.dc-label .tag');
  levelTag.textContent = hasLevel ? (over ? '超阈值' : '正常') : '无设备';
  levelTag.className = 'tag ' + (hasLevel ? (over ? 'tag-orange' : 'tag-green') : 'tag-gray');
  $('#dtPressure').textContent = hasLevel && p.status !== 'offline' ? p.pressure : '--';
  $('#dtUpdated').textContent = '最后更新 ' + p.updated;
  $('#detailCam').outerHTML = camHTML(p.name, { rain: p.status === 'alert', offline: p.status === 'offline' }).replace('<div class="cam ', '<div id="detailCam" class="cam ');
  renderDetailTrend('24h');
  const rows = state.warnings.filter(w => w.point === p.name);
  $('#detailHistory').innerHTML = rows.length ? rows.map(w => {
    const s = fmtStatus(w.status);
    return `<tr><td class="link-id">${w.id}</td><td>${w.time}</td><td>${w.type}</td><td>${w.value}</td><td>${w.judge}</td>
      <td><span class="tag ${s.cls}">${s.label}</span></td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#9bacc0;padding:22px">暂无预警记录</td></tr>';
}
$('#detailTrendTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-range]');
  if (!b) return;
  $$('#detailTrendTabs .tab-btn').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  renderDetailTrend(b.dataset.range);
});
function seedRand(str) {
  let s = 0; for (let i = 0; i < str.length; i++) s += str.charCodeAt(i) * (i + 3);
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function renderDetailTrend(range) {
  const p = state.points.find(x => x.id === state.selectedPoint) || state.points[0];
  const n = range === '24h' ? 24 : 7;
  const rnd = seedRand(p.id + range);
  const labels = range === '24h'
    ? Array.from({ length: n }, (_, i) => `${String((i + 9) % 24).padStart(2, '0')}:00`)
    : ['11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03'];
  let lv = p.level - (range === '24h' ? 0.18 : 0.32);
  const levelData = Array.from({ length: n }, () => {
    lv += (rnd() - 0.38) * (range === '24h' ? 0.075 : 0.16);
    return +lv.toFixed(2);
  });
  const rainData = Array.from({ length: n }, () => +(Math.max(0, p.rain * (0.2 + rnd()))).toFixed(1));
  $('#detailTrend').innerHTML = `<div class="chart-legend" style="padding:0 8px 6px">
      <span><i style="background:#2b8bf0"></i>水位（m）</span>
      <span><i style="background:#22c8dc"></i>雨量（mm/h）</span>
      <span style="color:#9bacc0">双轴示意</span>
    </div>` + lineChart({
    labels, series: [
      { name: '水位', color: '#2b8bf0', data: levelData, area: true },
      { name: '雨量', color: '#22c8dc', data: rainData }
    ], height: 236, normalize: true, minZero: false, unit: ''
  });
}

/* ---------------- 图表 ---------------- */
let chartSeq = 0;
function lineChart({ labels, series, height = 250, normalize = false, minZero = true, unit = '' }) {
  const width = 760, pad = { l: 46, r: 18, t: 18, b: 30 };
  const w = width - pad.l - pad.r, h = height - pad.t - pad.b;
  const ranges = series.map(s => {
    const mn = Math.min(...s.data), mx = Math.max(...s.data);
    return { mn, mx };
  });
  const rawMin = Math.min(...ranges.map(r => r.mn));
  const rawMax = Math.max(...ranges.map(r => r.mx));
  const span = (rawMax - rawMin) || Math.abs(rawMax) || 1;
  const axisMin = minZero ? 0 : rawMin - span * 0.18;
  const axisMax = rawMax + span * 0.18;
  const labelMin = normalize ? ranges[0].mn - ((ranges[0].mx - ranges[0].mn) || 1) * 0.18 : axisMin;
  const labelMax = normalize ? ranges[0].mx + ((ranges[0].mx - ranges[0].mn) || 1) * 0.18 : axisMax;
  const prec = (labelMax - labelMin) < 1 ? 2 : (labelMax - labelMin) < 10 ? 1 : 0;
  const xAt = i => pad.l + (labels.length === 1 ? w / 2 : i * w / (labels.length - 1));
  const yAt = (v, si) => {
    if (normalize) {
      const r = ranges[si];
      const d = (r.mx - r.mn) || 1;
      return pad.t + h * 0.94 - ((v - r.mn) / d) * h * 0.84;
    }
    return pad.t + h - ((v - axisMin) / (axisMax - axisMin)) * h;
  };
  let out = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="width:100%;height:${height}px">`;
  out += `<defs>`;
  series.forEach((s, i) => {
    out += `<linearGradient id="lg${chartSeq}_${i}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s.color}" stop-opacity=".26"/>
      <stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`;
  });
  out += `</defs>`;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (h * i) / 4;
    out += `<line x1="${pad.l}" y1="${y}" x2="${width - pad.r}" y2="${y}" stroke="#eef3f9" stroke-width="1"/>`;
    out += `<text x="${pad.l - 9}" y="${y + 3.5}" text-anchor="end" font-size="10" fill="#9bacc0">${(labelMax - ((labelMax - labelMin) * i) / 4).toFixed(prec)}</text>`;
  }
  labels.forEach((lb, i) => {
    const step = Math.ceil(labels.length / 8);
    if (i % step !== 0 && i !== labels.length - 1) return;
    out += `<text x="${xAt(i)}" y="${height - 9}" text-anchor="middle" font-size="10" fill="#9bacc0">${lb}</text>`;
  });
  series.forEach((s, si) => {
    const pts = s.data.map((v, i) => `${xAt(i)},${yAt(v, si)}`).join(' ');
    if (s.area) {
      out += `<polygon points="${pad.l},${pad.t + h} ${pts} ${width - pad.r},${pad.t + h}" fill="url(#lg${chartSeq}_${si})"/>`;
    }
    out += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.data.forEach((v, i) => {
      if (i === s.data.length - 1) {
        out += `<circle cx="${xAt(i)}" cy="${yAt(v, si)}" r="4" fill="#fff" stroke="${s.color}" stroke-width="2.2"/>`;
      }
    });
  });
  if (unit) out += `<text x="${pad.l}" y="${pad.t - 4}" font-size="10" fill="#9bacc0">${unit}</text>`;
  out += '</svg>';
  chartSeq++;
  return out;
}
function donutChart(data, centerLabel = '') {
  const size = 168, r = 60, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  let arcs = '';
  data.forEach(d => {
    const len = (d.value / total) * C;
    arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.color}" stroke-width="22"
      stroke-dasharray="${len - 2} ${C - len + 2}" stroke-dashoffset="${-acc}" transform="rotate(-90 ${cx} ${cy})"/>`;
    acc += len;
  });
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f1f6fb" stroke-width="22"/>
    ${arcs}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="700" fill="#102a45">${total}</text>
    <text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="10" fill="#9bacc0">${centerLabel}</text>
  </svg>`;
}

/* ---------------- 视频轮播 ---------------- */
function renderVideo() {
  const v = state.video;
  const ids = v.selected.map(id => state.points.find(p => p.id === id)).filter(Boolean);
  const grid = $('#videoGrid');
  grid.className = 'vgrid split-' + v.split;
  $$('#splitSeg button').forEach(b => b.classList.toggle('active', +b.dataset.split === v.split));
  if (!ids.length) {
    grid.innerHTML = `<div class="vtile"><div class="empty-tile">暂无视频 · 请在右侧勾选点位</div></div>`;
  } else {
    const count = Math.min(v.split, ids.length);
    let html = '';
    for (let i = 0; i < v.split; i++) {
      if (i < count) {
        const p = ids[(v.offset + i) % ids.length];
        html += `<div class="vtile" data-stream="${p.id}">${camHTML(p.name, { rain: p.status === 'alert', offline: p.status === 'offline' })}</div>`;
      } else {
        html += `<div class="vtile"><div class="empty-tile">暂无视频</div></div>`;
      }
    }
    grid.innerHTML = html;
  }
  $('#videoPtz').style.display = v.split === 1 ? 'block' : 'none';
  $('#pollHint').textContent = `已选 ${v.selected.length} 个点位 · ${v.auto ? '自动轮播中' : '手动模式'} · 预加载已开启`;
  $('#videoPointList').innerHTML = state.points.slice(0, 12).map(p => `
    <label class="pl-item"><input type="checkbox" value="${p.id}" ${v.selected.includes(p.id) ? 'checked' : ''}>
      <span>${esc(p.name)}</span><em>${p.status === 'offline' ? '离线' : p.town}</em></label>`).join('');
}
$('#splitSeg').addEventListener('click', e => {
  const b = e.target.closest('[data-split]');
  if (!b) return;
  state.video.split = +b.dataset.split;
  state.video.offset = 0;
  renderVideo();
  if (state.video.auto) setAutoPoll(true);
});
$('#autoPoll').addEventListener('change', e => {
  state.video.auto = e.target.checked;
  setAutoPoll(state.video.auto);
  renderVideo();
  toast(state.video.auto ? `自动轮播已开启，每 ${state.video.interval} 秒切换` : '自动轮播已关闭', state.video.auto ? 'ok' : 'warn');
});
$('#pollInterval').addEventListener('change', e => {
  state.video.interval = +e.target.value;
  if (state.video.auto) setAutoPoll(true);
});
function setAutoPoll(on) {
  clearInterval(state.video.timer);
  state.video.timer = null;
  if (on && state.view === 'video' && state.video.selected.length > state.video.split) {
    state.video.timer = setInterval(() => {
      state.video.offset = (state.video.offset + state.video.split) % state.video.selected.length;
      renderVideo();
    }, state.video.interval * 1000);
  }
}
$('#videoGrid').addEventListener('click', e => {
  const tile = e.target.closest('[data-stream]');
  if (!tile) return;
  const idx = state.video.selected.indexOf(tile.dataset.stream);
  if (idx >= 0) state.video.offset = idx;
  state.video.split = 1;
  renderVideo();
  toast('已放大为单屏播放，可使用云台控制', 'ok');
});
$('#videoPointList').addEventListener('change', e => {
  const cb = e.target.closest('input[type=checkbox]');
  if (!cb) return;
  if (cb.checked) {
    if (!state.video.selected.includes(cb.value)) state.video.selected.push(cb.value);
  } else {
    state.video.selected = state.video.selected.filter(x => x !== cb.value);
    if (!state.video.selected.length) {
      toast('至少保留一个轮播点位', 'warn');
      cb.checked = true;
      state.video.selected.push(cb.value);
      return;
    }
  }
  state.video.offset = 0;
  renderVideo();
  if (state.video.auto) setAutoPoll(true);
});
document.addEventListener('click', e => {
  if (e.target.closest('[data-pl-all]')) {
    state.video.selected = state.points.slice(0, 12).map(p => p.id);
    state.video.offset = 0;
    renderVideo();
    toast('已全选 12 个轮播点位', 'ok');
  }
  if (e.target.closest('[data-pl-none]')) {
    state.video.selected = [];
    state.video.offset = 0;
    state.video.auto = false;
    $('#autoPoll').checked = false;
    renderVideo();
    toast('已清空轮播点位', 'warn');
  }
});

/* ---------------- 预警列表 ---------------- */
function renderWarnings() {
  const fs = $('#fStatus').value, ft = $('#fType').value, q = $('#fSearch').value.trim();
  const rows = state.warnings.filter(w =>
    (fs === 'all' || w.status === fs) &&
    (ft === 'all' || w.type === ft) &&
    (!q || w.id.includes(q) || w.point.includes(q) || w.town.includes(q))
  );
  $('#warnCountLabel').textContent = `共 ${rows.length} 条预警工单`;
  $('#warningRows').innerHTML = rows.length ? rows.map(w => {
    const s = fmtStatus(w.status);
    const actions = [];
    if (w.status === 'pending') actions.push(`<button class="btn-link" data-judge="${w.id}">研判</button>`);
    if (w.status === 'waiting') actions.push(`<button class="btn-link" data-urge="${w.id}">催办</button>`);
    actions.push(`<button class="btn-link" data-wdetail="${w.id}">详情</button>`);
    return `<tr class="${w.overdue ? 'row-overdue' : ''}" data-wrow="${w.id}">
      <td class="link-id">${w.id}</td>
      <td><span class="tnum">${w.time}</span></td>
      <td><b style="font-weight:500">${esc(w.point)}</b><span class="cell-sub">${w.town}</span></td>
      <td>${w.type}</td>
      <td>${w.value}</td>
      <td>${w.judge}</td>
      <td><span class="cell-sub" style="margin:0">${w.notify}</span></td>
      <td>${w.feedback}</td>
      <td><span class="tag ${s.cls}">${s.label}</span>${w.overdue ? '<span class="tag tag-red" style="margin-left:4px">超时</span>' : ''}</td>
      <td><div class="table-actions">${actions.join('')}</div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="10" style="text-align:center;color:#9bacc0;padding:34px">暂无预警记录</td></tr>`;
}
$('#fStatus').addEventListener('change', renderWarnings);
$('#fType').addEventListener('change', renderWarnings);
$('#fSearch').addEventListener('input', renderWarnings);

$('#warningRows').addEventListener('click', e => {
  const judge = e.target.closest('[data-judge]');
  if (judge) { openJudge(judge.dataset.judge); return; }
  const urge = e.target.closest('[data-urge]');
  if (urge) {
    const w = state.warnings.find(x => x.id === urge.dataset.urge);
    openModal({
      title: '预警催办', sub: w.point + ' · ' + w.type,
      body: `<div>该预警确认后 <b>${w.overdue ? '已超过 2 小时' : '尚未反馈'}</b>，将再次向点位负责人发送短信与 AI 语音呼叫。</div>
        <div class="confirm-summary">
          <div><span>负责人</span><b>${esc(w.point)} 点位负责人</b></div>
          <div><span>通知方式</span><b>短信 + AI 机器人呼叫</b></div>
          <div><span>发送记录</span><b>将追加至工单通知记录</b></div>
        </div>`,
      confirmText: '确认催办',
      onConfirm: () => {
        w.notify = '已催办 · 短信已送达';
        w.overdue = false;
        renderWarnings();
        toast('催办已发送：短信 + AI 语音呼叫', 'ok');
      }
    });
    return;
  }
  const detail = e.target.closest('[data-wdetail]');
  if (detail) showWarningDetail(detail.dataset.wdetail);
});
function showWarningDetail(id) {
  const w = state.warnings.find(x => x.id === id);
  if (!w) return;
  const steps = [
    ['接收预警', w.time.slice(11), '厂家平台推送 · ' + w.device],
    ['地图告警', w.time.slice(11), '点位闪烁 + 提示音 · 自动生成工单'],
    ['人工研判', w.status === 'pending' ? '待处理' : '—', w.judge === '—' ? '等待值班人员研判' : '研判结论：' + w.judge],
    ['通知下发', '—', w.notify],
    ['现场核查', '—', w.feedback === '—' ? '等待负责人反馈' : '负责人反馈：' + w.feedback],
    ['闭环归档', w.status === 'closed' || w.status === 'false' ? '已完成' : '—', w.status === 'closed' ? '处置完成，记录留存可查' : w.status === 'false' ? '误报完结' : '待管理人员确认']
  ];
  openModal({
    title: '预警处置记录',
    sub: `${w.id} · ${w.point} · ${w.type}`,
    body: `<div class="detail-timeline">${steps.map(s => `
      <div class="tl-item"><div class="tl-time">${s[1]}</div><div class="tl-dot"></div>
        <div class="tl-text"><b>${s[0]}</b><small>${esc(s[2])}</small></div></div>`).join('')}</div>`,
    confirmText: '关闭',
    hideCancel: true
  });
}
$('#exportWarnings').addEventListener('click', () => {
  const rows = [['预警编号', '预警时间', '点位', '街镇', '预警类型', '预警值', '研判结果', '通知状态', '反馈状态', '当前状态']];
  state.warnings.forEach(w => rows.push([w.id, w.time, w.point, w.town, w.type, w.value, w.judge, w.notify, w.feedback, fmtStatus(w.status).label]));
  downloadCSV('大足区预警工单_20261203.csv', rows);
});

/* ---------------- 研判 ---------------- */
function openJudge(id) {
  const w = state.warnings.find(x => x.id === id) || state.warnings.find(x => x.status === 'pending');
  if (!w) { toast('当前没有待研判预警', 'warn'); return; }
  if (w.status !== 'pending') {
    toast('该预警已完成研判，仅可查看详情', 'warn');
    showWarningDetail(w.id);
    return;
  }
  state.currentWarningId = w.id;
  const p = state.points.find(x => x.id === w.pointId) || state.points[0];
  $('#judgeId').textContent = w.id;
  $('#judgeTime').textContent = w.time + ':08';
  $('#judgePoint').textContent = `${w.town} · ${w.point}`;
  $('#judgeType').textContent = w.type;
  $('#judgeValue').textContent = w.value;
  $('#judgeDevice').textContent = w.device + ' · 厂家平台推送';
  const raw = w.raw || {};
  const json = JSON.stringify(raw, null, 2)
    .replace(/</g, '&lt;')
    .replace(/"([^"]+)":/g, '<span class="k">"$1"</span>:');
  $('#judgeRaw').innerHTML = json;
  $('#judgeRain').textContent = p.rain.toFixed(1);
  $('#judgeRainSub').textContent = `1h 累计 ${p.rain1h.toFixed(1)}mm`;
  $('#judgeLevel').textContent = p.type === '雨量站' ? '--' : p.level.toFixed(2);
  $('#judgeLevelSub').textContent = p.type === '雨量站' ? '无水位设备' : `${p.level > p.limit ? '超阈值' : '阈值'} ${p.limit.toFixed(2)}m`;
  $('#judgeUpdated').textContent = '数据更新 ' + p.updated;
  $('#judgeCam').outerHTML = camHTML(p.name, { rain: p.status === 'alert', offline: p.status === 'offline' }).replace('<div class="cam ', '<div id="judgeCam" class="cam ');
  $('#judgeNote').value = '';
  $('#judgeCount').textContent = '0';
  syncJudgeNote();
  $$('input[name=judgeResult]').forEach(r => r.checked = false);
  $('#judgeStatusTag').textContent = '待研判';
  $('#judgeStatusTag').className = 'tag tag-orange';
  $('#judgeSub').textContent = '结合点位实时数据与视频画面进行人工比对，研判结果提交后不可修改';

  const rnd = seedRand(p.id + 'judge');
  const labels = Array.from({ length: 12 }, (_, i) => `${String((i * 2) % 24).padStart(2, '0')}:00`);
  const data = Array.from({ length: 12 }, () => +(p.level + (rnd() - 0.5) * 0.5).toFixed(2));
  $('#judgeTrend').innerHTML = lineChart({
    labels, series: [{ name: '水位', color: '#e8890f', data, area: true }], height: 168, minZero: false
  });
  showView('judge');
}
function startJudgeCountdown() {
  stopJudgeCountdown();
  let sec = 4 * 60 + 32;
  const upd = () => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    const el = $('#judgeCountdown');
    el.textContent = `研判倒计时 ${m}:${s}`;
    el.className = sec < 60 ? 'tag tag-red' : 'tag tag-orange';
    sec = Math.max(0, sec - 1);
  };
  upd();
  state.judgeTimer = setInterval(upd, 1000);
}
function stopJudgeCountdown() {
  if (state.judgeTimer) clearInterval(state.judgeTimer);
  state.judgeTimer = null;
}
$('#judgeNote').addEventListener('input', e => {
  $('#judgeCount').textContent = e.target.value.length;
});
function syncJudgeNote() {
  const chosen = $('input[name=judgeResult]:checked');
  const isFalse = chosen && chosen.value === 'false';
  $('#judgeNoteWrap').style.display = isFalse ? 'none' : '';
  $('#judgeNoteHint').style.display = isFalse ? 'block' : 'none';
}
$$('input[name=judgeResult]').forEach(r => r.addEventListener('change', syncJudgeNote));
$('#judgeSubmitBtn').addEventListener('click', () => {
  const w = state.warnings.find(x => x.id === state.currentWarningId);
  if (!w) return;
  const chosen = $('input[name=judgeResult]:checked');
  const note = $('#judgeNote').value.trim();
  if (!chosen) { toast('请选择研判结论', 'warn'); return; }
  const isReal = chosen.value === 'true';
  if (isReal && note.length < 5) { toast('预警真实时请填写至少 5 个字的研判意见', 'warn'); return; }
  openModal({
    title: '确认提交研判结论',
    sub: '提交后研判记录不可修改，请确认信息无误',
    body: `<div class="confirm-summary">
      <div><span>预警编号</span><b>${w.id}</b></div>
      <div><span>预警点位</span><b>${esc(w.town)} · ${esc(w.point)}</b></div>
      <div><span>研判结论</span><b style="color:${isReal ? '#e5384a' : '#1667d9'}">${isReal ? '预警真实' : '预警不真实（误报）'}</b></div>
      <div><span>后续动作</span><b>${isReal ? '短信 + AI语音呼叫通知负责人' : '直接完结该条预警'}</b></div>
      ${isReal
        ? `<div><span>研判意见</span><b style="max-width:250px;text-align:right">${esc(note)}</b></div>`
        : '<div><span>研判意见</span><b>无需填写</b></div>'}
    </div><div style="margin-top:10px;font-size:12px;color:#7b90a7">${isReal ? '通知将发送至点位负责人，并全程回写发送结果。' : '该工单状态将置为「误报完结」。'}</div>`,
    confirmText: '确认提交',
    onConfirm: async () => {
      if (API.enabled) {
        try {
          await apiCall(`/api/v1/warnings/${encodeURIComponent(w.id)}/judge`, {
            method: 'POST',
            body: JSON.stringify({ result: isReal ? 'real' : 'false', note: isReal ? note : null })
          });
          await refreshFromApi();
          toast(isReal ? '研判已提交 · 短信与 AI 呼叫已下发' : '研判已提交 · 该预警已误报完结', isReal ? 'ok' : 'warn');
          showView('warnings');
        } catch (err) {
          toast('研判提交失败：' + err.message, 'error');
        }
        return;
      }
      if (isReal) {
        w.status = 'waiting'; w.judge = '真实'; w.notify = '短信已送达 · AI呼叫中'; w.feedback = '—';
      } else {
        w.status = 'false'; w.judge = '误报'; w.notify = '未发送'; w.feedback = '—';
        const p = state.points.find(x => x.id === w.pointId);
        if (p) p.status = 'normal';
      }
      renderWarnings(); refreshCounts(); renderFeed(); renderMarkers();
      toast(isReal ? '研判已提交 · 短信与 AI 呼叫已下发' : '研判已提交 · 该预警已误报完结', isReal ? 'ok' : 'warn');
      showView('warnings');
    }
  });
});

/* ---------------- 点位管理 ---------------- */
function renderPointTable() {
  const q = $('#pointSearch').value.trim();
  const town = $('#pointTown').value;
  const st = $('#pointStatus').value;
  const rows = state.points.filter(p =>
    (!q || p.name.includes(q) || p.id.toLowerCase().includes(q.toLowerCase())) &&
    (town === 'all' || p.town === town) &&
    (st === 'all' || p.status === st)
  );
  $('#pointCount').textContent = `共 ${rows.length} 个点位（演示）`;
  $('#pointRows').innerHTML = rows.length ? rows.map(p => {
    const s = POINT_STATUS[p.status];
    return `<tr>
      <td class="link-id">${p.id}</td>
      <td><b style="font-weight:500">${esc(p.name)}</b></td>
      <td>${p.town}</td>
      <td>${p.type}</td>
      <td>${esc(p.owner)}</td>
      <td>${p.phone}</td>
      <td>${esc(p.team)}</td>
      <td>${p.devices.split(' · ').length} 台</td>
      <td><span class="tag ${s.cls}">${s.label}</span></td>
      <td><div class="table-actions">
        <button class="btn-link" data-pt-edit="${p.id}">编辑</button>
        <button class="btn-link" data-pt-off="${p.id}">${p.status === 'offline' ? '启用' : '停用'}</button>
        <button class="btn-link danger" data-pt-del="${p.id}">删除</button>
      </div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="10" style="text-align:center;color:#9bacc0;padding:34px">暂无点位数</td></tr>`;
}
['#pointSearch', '#pointTown', '#pointStatus'].forEach(sel => {
  $(sel).addEventListener('input', renderPointTable);
  $(sel).addEventListener('change', renderPointTable);
});
$('#pointRows').addEventListener('click', e => {
  const edit = e.target.closest('[data-pt-edit]');
  if (edit) { openDrawer(edit.dataset.ptEdit); return; }
  const off = e.target.closest('[data-pt-off]');
  if (off) {
    const p = state.points.find(x => x.id === off.dataset.ptOff);
    if (!p) return;
    p.status = p.status === 'offline' ? 'normal' : 'offline';
    renderPointTable(); renderMarkers(); refreshCounts(); renderFeed();
    toast(`${p.name} 已${p.status === 'offline' ? '停用，地图隐藏该点位' : '恢复启用'}`, p.status === 'offline' ? 'warn' : 'ok');
    return;
  }
  const del = e.target.closest('[data-pt-del]');
  if (del) {
    const p = state.points.find(x => x.id === del.dataset.ptDel);
    const active = state.warnings.some(w => w.pointId === p.id && (w.status === 'pending' || w.status === 'waiting'));
    if (active) { toast('该点位存在进行中的预警工单，禁止删除', 'error'); return; }
    openModal({
      title: '删除点位', sub: p.name + ' · ' + p.id,
      body: '<div>删除后该点位的设备关联、负责人绑定与历史数据入口将一并移除，且不可恢复。</div>',
      confirmText: '确认删除',
      onConfirm: () => {
        state.points = state.points.filter(x => x.id !== p.id);
        if (state.selectedPoint === p.id) state.selectedPoint = state.points[0].id;
        renderPointTable(); renderMarkers(); selectPoint(state.selectedPoint, { popup: false });
        toast('点位已删除', 'warn');
      }
    });
  }
});

function openDrawer(id = null) {
  state.drawerPointId = id;
  const p = id ? state.points.find(x => x.id === id) : null;
  $('#drawerTitle').textContent = p ? '编辑点位 · ' + p.name : '新增点位';
  $('#pfName').value = p ? p.name : '';
  $('#pfCode').value = p ? p.id : '';
  $('#pfType').value = p ? p.type : '水库';
  $('#pfTown').value = p ? p.town : '宝顶镇';
  $('#pfLng').value = '105.7' + Math.floor(Math.random() * 900 + 100);
  $('#pfLat').value = '29.7' + Math.floor(Math.random() * 900 + 100);
  $('#pfOwner').value = p ? p.owner : '';
  $('#pfPhone').value = p ? p.phone : '';
  $('#pfTeam').value = p ? p.team : '宝顶镇防汛巡护队';
  $('#pfRainLimit').value = '50';
  $('#pfLevelLimit').value = p ? p.limit.toFixed(2) : '42.00';
  $('#drawerOverlay').classList.add('open');
  $('#pointDrawer').classList.add('open');
}
function closeDrawer() {
  $('#drawerOverlay').classList.remove('open');
  $('#pointDrawer').classList.remove('open');
}
$('#addPointBtn').addEventListener('click', () => openDrawer());
$('#drawerClose').addEventListener('click', closeDrawer);
$('#drawerCancel').addEventListener('click', closeDrawer);
$('#drawerOverlay').addEventListener('click', closeDrawer);
$('#mapPick').addEventListener('click', function (e) {
  const r = this.getBoundingClientRect();
  const pin = this.querySelector('.pin');
  pin.style.left = clamp((e.clientX - r.left) / r.width * 100, 4, 94) + '%';
  pin.style.top = clamp((e.clientY - r.top) / r.height * 100, 8, 88) + '%';
  toast('已选取点位位置（演示）', 'ok');
});
$('#drawerSave').addEventListener('click', () => {
  const name = $('#pfName').value.trim();
  const code = $('#pfCode').value.trim();
  if (!name) { toast('请填写点位名称', 'warn'); return; }
  if (!code) { toast('请填写点位编号', 'warn'); return; }
  const dup = state.points.some(p => p.id === code && p.id !== state.drawerPointId);
  if (dup) { toast('点位编号已存在，请重新填写', 'error'); return; }
  const levelLimit = parseFloat($('#pfLevelLimit').value) || 42;
  const isEdit = !!state.drawerPointId;
  if (isEdit) {
    const p = state.points.find(x => x.id === state.drawerPointId);
    p.name = name; p.id = code; p.type = $('#pfType').value; p.town = $('#pfTown').value;
    p.owner = $('#pfOwner').value || '待指定'; p.phone = $('#pfPhone').value || '—';
    p.team = $('#pfTeam').value; p.limit = levelLimit;
  } else {
    state.points.push({
      id: code, code, name, town: $('#pfTown').value, type: $('#pfType').value,
      x: 330 + Math.random() * 380, y: 220 + Math.random() * 260, status: 'normal',
      rain: 6.4, rain1h: 3.8, rain24: 22.6, level: levelLimit - 1.8, limit: levelLimit, pressure: 280,
      owner: $('#pfOwner').value || '待指定', phone: $('#pfPhone').value || '—', team: $('#pfTeam').value,
      devices: '雨量计 · 水位计 · 球机', updated: nowHMS()
    });
  }
  closeDrawer();
  renderPointTable(); renderMarkers(); refreshCounts();
  toast(isEdit ? '点位信息已更新' : '点位新增成功，已同步至 GIS 地图', 'ok');
});
$('#importPoints').addEventListener('click', () => {
  downloadCSV('点位批量导入模板.csv', [
    ['点位编号', '点位名称', '类型', '所属街镇', '经度', '纬度', '负责人', '联系电话', '管理队伍', '雨量阈值', '水位阈值'],
    ['P031', '示例水库', '水库', '宝顶镇', '105.7201', '29.7012', '张示例', '13800000000', '宝顶镇防汛巡护队', '50', '42.00']
  ]);
  toast('导入模板已下载，填写后上传即可校验导入', 'ok');
});

/* ---------------- 人员队伍 ---------------- */
function renderTeams() {
  $('#teamList').innerHTML = TEAMS.map(t => `
    <div class="team-item ${t.id === state.teamId ? 'active' : ''}" data-team="${t.id}">
      <h4>${esc(t.name)} <span class="cnt">${t.count} 人</span></h4>
      <p>${esc(t.unit)}</p>
      <div class="team-meta"><span>负责人 ${esc(t.leader)}</span><span>关联 ${t.points} 个点位</span></div>
    </div>`).join('');
  renderPersons();
}
$('#teamList').addEventListener('click', e => {
  const item = e.target.closest('[data-team]');
  if (!item) return;
  state.teamId = item.dataset.team;
  renderTeams();
});
function renderPersons() {
  const team = TEAMS.find(t => t.id === state.teamId);
  const rows = PERSONS.filter(p => p.team === team.name);
  $('#personPanelTitle').textContent = team.name + ' · 人员列表';
  $('#personCount').textContent = `共 ${rows.length} 人`;
  $('#personRows').innerHTML = rows.length ? rows.map((p, i) => `
    <tr>
      <td><div style="display:flex;align-items:center;gap:8px"><span class="avatar" style="width:26px;height:26px;font-size:11px">${esc(p.name[0])}</span>${esc(p.name)}</div></td>
      <td>${p.role}</td><td>${p.phone}</td>
      <td>${esc(p.points)}</td>
      <td>${esc(p.team)}</td>
      <td><span class="tag ${p.status === '正常' ? 'tag-green' : 'tag-gray'}">${p.status}</span></td>
      <td><div class="table-actions">
        <button class="btn-link" data-person-edit="${i}">编辑</button>
        <button class="btn-link ${p.status === '正常' ? 'danger' : ''}" data-person-toggle="${i}">${p.status === '正常' ? '停用' : '启用'}</button>
      </div></td>
    </tr>`).join('') : `<tr><td colspan="7" style="text-align:center;color:#9bacc0;padding:30px">该队伍暂无人员</td></tr>`;
}
$('#personRows').addEventListener('click', e => {
  const edit = e.target.closest('[data-person-edit]');
  if (edit) { toast('演示环境：人员信息编辑表单已省略', 'warn'); return; }
  const tog = e.target.closest('[data-person-toggle]');
  if (tog) {
    const team = TEAMS.find(t => t.id === state.teamId);
    const rows = PERSONS.filter(p => p.team === team.name);
    const p = rows[+tog.dataset.personToggle];
    p.status = p.status === '正常' ? '停用' : '正常';
    renderPersons();
    toast(`${p.name} 账号已${p.status === '正常' ? '启用' : '停用，不再接收预警通知'}`, p.status === '正常' ? 'ok' : 'warn');
  }
});
$('#addPersonBtn').addEventListener('click', () => {
  const team = TEAMS.find(t => t.id === state.teamId);
  openModal({
    title: '新增人员',
    sub: '人员将与所选队伍绑定，并作为预警通知对象',
    body: `<div class="form-grid">
      <div class="form-field"><label>姓名<i>*</i></label><input class="input" id="npName" placeholder="请输入姓名"></div>
      <div class="form-field"><label>手机号<i>*</i></label><input class="input" id="npPhone" placeholder="11 位手机号"></div>
      <div class="form-field wide"><label>所属队伍</label><select class="select" id="npTeam">
        ${TEAMS.map(t => `<option ${t.id === team.id ? 'selected' : ''}>${t.name}</option>`).join('')}
      </select></div>
    </div>`,
    confirmText: '保存',
    onConfirm: () => {
      const name = ($('#npName')?.value || '').trim();
      const phone = ($('#npPhone')?.value || '').trim();
      if (!name) { toast('请填写姓名', 'warn'); return; }
      if (!/^1\d{10}$/.test(phone)) { toast('手机号格式不正确', 'warn'); return; }
      PERSONS.push({
        name, role: '点位负责人', phone: phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
        points: '待绑定', team: $('#npTeam').value, status: '正常'
      });
      state.teamId = (TEAMS.find(t => t.name === $('#npTeam')?.value) || TEAMS[0]).id;
      renderTeams();
      toast('人员新增成功，预警通知实时生效', 'ok');
    }
  });
});
$('#addTeamBtn').addEventListener('click', () => {
  openModal({
    title: '新增管理队伍', sub: '队伍用于现场核查与应急处置',
    body: `<div class="form-grid">
      <div class="form-field wide"><label>队伍名称<i>*</i></label><input class="input" id="ntName" placeholder="如：宝顶镇防汛巡护队"></div>
      <div class="form-field"><label>所属单位</label><input class="input" id="ntUnit" placeholder="所属街镇 / 单位"></div>
      <div class="form-field"><label>负责人</label><input class="input" id="ntLeader" placeholder="姓名"></div>
    </div>`,
    confirmText: '创建队伍',
    onConfirm: () => {
      const name = ($('#ntName')?.value || '').trim();
      if (!name) { toast('请填写队伍名称', 'warn'); return; }
      TEAMS.push({ id: 'T' + (TEAMS.length + 1), name, unit: $('#ntUnit').value || '待填写', leader: $('#ntLeader').value || '待指定', count: 0, points: 0 });
      renderTeams();
      toast('队伍创建成功', 'ok');
    }
  });
});

/* ---------------- 统计分析 ---------------- */
const STATS = {
  warning: {
    kpis: [
      { label: '预警总数', value: '186', unit: '条', foot: '较上期 +12.4%' },
      { label: '真实预警', value: '143', unit: '条', foot: '占比 76.9%' },
      { label: '误报预警', value: '43', unit: '条', foot: '误报率 23.1%', cls: 'warn' },
      { label: '预警闭环率', value: '92.6', unit: '%', foot: '目标 ≥ 95%', cls: 'ok' },
      { label: '平均研判响应', value: '3.2', unit: '分钟', foot: '目标 ≤ 5 分钟' },
      { label: '平均现场反馈', value: '48', unit: '分钟', foot: '较上期 -6 分钟', cls: 'ok' },
      { label: '短信发送成功率', value: '99.4', unit: '%', foot: '发送 1352 条' },
      { label: 'AI 呼叫接通率', value: '87.6', unit: '%', foot: '呼叫 864 次' }
    ],
    line: {
      title: '预警趋势（近 7 天）',
      labels: ['11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03'],
      series: [
        { name: '预警总数', color: '#2b8bf0', data: [21, 26, 24, 31, 28, 36, 20], area: true },
        { name: '真实预警', color: '#22c8dc', data: [16, 21, 18, 24, 22, 28, 14] }
      ]
    },
    donut: { title: '预警类型占比', data: [{ name: '水位超限', value: 96, color: '#2b8bf0' }, { name: '雨量超限', value: 64, color: '#22c8dc' }, { name: '设备离线', value: 26, color: '#f0a75a' }], center: '预警总数' },
    bars: { title: '点位预警频次 TOP 8', data: [{ name: '响水滩', v: 14 }, { name: '化龙水库', v: 12 }, { name: '高坪水库', v: 11 }, { name: '龙水湖', v: 10 }, { name: '跃进水库', v: 9 }, { name: '珠溪雨量站', v: 8 }, { name: '宝顶山塘', v: 7 }, { name: '石马河', v: 6 }] },
    table: [
      { name: '预警研判及时率', value: '96.8%', target: '≥ 95%', status: '达标' },
      { name: '预警误报率', value: '23.1%', target: '≤ 20%', status: '待改善' },
      { name: '现场反馈率', value: '95.4%', target: '≥ 95%', status: '达标' },
      { name: '预警闭环率', value: '92.6%', target: '≥ 95%', status: '待提升' },
      { name: '设备在线率', value: '98.4%', target: '≥ 98%', status: '达标' },
      { name: '数据上报及时率', value: '99.2%', target: '≥ 99%', status: '达标' }
    ]
  },
  monitor: {
    kpis: [
      { label: '累计降雨量', value: '286.4', unit: 'mm', foot: '全区平均 · 近 7 天' },
      { label: '最大 1h 雨强', value: '68.4', unit: 'mm/h', foot: '响水滩 · 12-03 08:40', cls: 'danger' },
      { label: '平均水位', value: '3.42', unit: 'm', foot: '河道站点均值' },
      { label: '超阈值点次', value: '12', unit: '次', foot: '涉及 6 个点位', cls: 'warn' },
      { label: '数据上报总量', value: '128.6', unit: '万条', foot: '雨量 / 水位 / 状态' },
      { label: '数据完整率', value: '99.7', unit: '%', foot: '缺失自动补传' },
      { label: '视频在线路数', value: '76', unit: '路', foot: '共接入 78 路' },
      { label: '平均上报延迟', value: '8', unit: '秒', foot: '目标 ≤ 60 秒', cls: 'ok' }
    ],
    line: {
      title: '降雨与水位趋势（近 7 天）',
      labels: ['11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03'],
      series: [
        { name: '日降雨量(mm)', color: '#22c8dc', data: [12, 8, 21, 36, 18, 42, 26], area: true },
        { name: '平均水位(m)', color: '#2b8bf0', data: [3.1, 3.0, 3.4, 3.8, 3.5, 4.1, 3.9] }
      ]
    },
    donut: { title: '数据构成', data: [{ name: '雨量数据', value: 52, color: '#22c8dc' }, { name: '水位数据', value: 33, color: '#2b8bf0' }, { name: '设备状态', value: 15, color: '#f0a75a' }], center: '数据占比' },
    bars: { title: '累计雨量 TOP 8', data: [{ name: '响水滩', v: 92.6 }, { name: '化龙水库', v: 66.8 }, { name: '宝顶山塘', v: 52.4 }, { name: '龙水湖', v: 48.8 }, { name: '邮亭雨量站', v: 44.6 }, { name: '玉滩水库', v: 41.2 }, { name: '珠溪雨量站', v: 40.2 }, { name: '双路雨量站', v: 39.4 }], unit: 'mm' },
    table: [
      { name: '监测数据上报及时率', value: '99.2%', target: '≥ 99%', status: '达标' },
      { name: '数据完整率', value: '99.7%', target: '≥ 99%', status: '达标' },
      { name: '视频加载时长', value: '2.1s', target: '≤ 3s', status: '达标' },
      { name: '雨量计在线率', value: '98.6%', target: '≥ 98%', status: '达标' },
      { name: '水位计在线率', value: '98.1%', target: '≥ 98%', status: '达标' },
      { name: '数据断连次数', value: '3 次', target: '≤ 5 次', status: '达标' }
    ]
  },
  notify: {
    kpis: [
      { label: '短信发送量', value: '1352', unit: '条', foot: '成功率 99.4%' },
      { label: 'AI 呼叫量', value: '864', unit: '次', foot: '接通率 87.6%' },
      { label: '订阅消息推送量', value: '1120', unit: '条', foot: '送达率 99.1%' },
      { label: '平均触达时长', value: '8', unit: '秒', foot: '短信 + 呼叫并行' },
      { label: '通知失败数', value: '8', unit: '条', foot: '均已人工重发', cls: 'warn' },
      { label: '催办次数', value: '32', unit: '次', foot: '超时工单自动提醒' },
      { label: '通知覆盖人数', value: '96', unit: '人', foot: '点位负责人 + 队伍' },
      { label: '通知成功率', value: '99.4', unit: '%', foot: '目标 ≥ 99%', cls: 'ok' }
    ],
    line: {
      title: '通知发送趋势（近 7 天）',
      labels: ['11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03'],
      series: [
        { name: '短信', color: '#2b8bf0', data: [168, 186, 172, 214, 196, 232, 184], area: true },
        { name: 'AI 呼叫', color: '#22c8dc', data: [102, 118, 110, 138, 126, 148, 122] }
      ]
    },
    donut: { title: '通知渠道占比', data: [{ name: '短信', value: 1352, color: '#2b8bf0' }, { name: 'AI 语音', value: 864, color: '#22c8dc' }, { name: '微信订阅消息', value: 1120, color: '#f0a75a' }], center: '通知总量' },
    bars: { title: '通知渠道成功率', data: [{ name: '短信网关', v: 99.4 }, { name: 'AI 外呼', v: 98.8 }, { name: '订阅消息', v: 99.1 }, { name: '重发通道', v: 100 }], unit: '%' },
    table: [
      { name: '短信发送成功率', value: '99.4%', target: '≥ 99%', status: '达标' },
      { name: 'AI 呼叫接通率', value: '87.6%', target: '≥ 85%', status: '达标' },
      { name: '通知平均触达', value: '8s', target: '≤ 30s', status: '达标' },
      { name: '失败自动重发率', value: '100%', target: '100%', status: '达标' },
      { name: '通知记录完整率', value: '100%', target: '100%', status: '达标' }
    ]
  },
  device: {
    kpis: [
      { label: '设备总数', value: '246', unit: '台', foot: '雨量计 / 水位计 / 摄像头' },
      { label: '在线设备', value: '242', unit: '台', foot: '在线率 98.4%', cls: 'ok' },
      { label: '离线设备', value: '4', unit: '台', foot: '高坪水库、龙滩子水库等', cls: 'danger' },
      { label: '设备在线率', value: '98.4', unit: '%', foot: '目标 ≥ 98%', cls: 'ok' },
      { label: '平均离线时长', value: '26', unit: '分钟', foot: '自动生成离线工单' },
      { label: '故障工单', value: '3', unit: '单', foot: '处理中 1 单' },
      { label: '视频在线', value: '76', unit: '路', foot: '共 78 路' },
      { label: '数据中断次数', value: '0', unit: '次', foot: '链路稳定', cls: 'ok' }
    ],
    line: {
      title: '设备在线率趋势（近 7 天）',
      labels: ['11-27', '11-28', '11-29', '11-30', '12-01', '12-02', '12-03'],
      series: [
        { name: '在线率(%)', color: '#2b8bf0', data: [98.8, 98.6, 99.0, 98.2, 98.5, 98.1, 98.4], area: true }
      ]
    },
    donut: { title: '设备类型分布', data: [{ name: '雨量计', value: 82, color: '#22c8dc' }, { name: '水位计', value: 86, color: '#2b8bf0' }, { name: '摄像头', value: 78, color: '#f0a75a' }], center: '设备总数' },
    bars: { title: '离线时长 TOP（分钟）', data: [{ name: '龙滩子水库', v: 46 }, { name: '高坪水库', v: 33 }, { name: '三驱水库', v: 12 }, { name: '雍溪水库', v: 8 }], unit: 'min' },
    table: [
      { name: '设备在线率', value: '98.4%', target: '≥ 98%', status: '达标' },
      { name: '数据上报及时率', value: '99.2%', target: '≥ 99%', status: '达标' },
      { name: '离线告警平均处理', value: '26min', target: '≤ 60min', status: '达标' },
      { name: '设备故障重复率', value: '4.1%', target: '≤ 5%', status: '达标' },
      { name: '视频可用率', value: '97.4%', target: '≥ 98%', status: '待提升' }
    ]
  }
};
$('#statTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  $$('#statTabs button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  state.statsTab = b.dataset.tab;
  renderStats();
});
$('#statRange').addEventListener('click', e => {
  const b = e.target.closest('[data-range]');
  if (!b) return;
  $$('#statRange button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  renderStats();
  toast('统计范围已切换为「' + b.textContent + '」', 'ok');
});
function renderStats() {
  const cfg = STATS[state.statsTab];
  $('#statKpis').innerHTML = cfg.kpis.map(k => `
    <div class="kpi">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value ${k.cls || ''}">${k.value}<small>${k.unit}</small></div>
      <div class="kpi-foot">${k.foot}</div>
    </div>`).join('');
  $('#statLineTitle').textContent = cfg.line.title;
  $('#statLineLegend').innerHTML = cfg.line.series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('');
  $('#statLine').innerHTML = lineChart({ labels: cfg.line.labels, series: cfg.line.series, height: 252 });
  $('#statDonutTitle').textContent = cfg.donut.title;
  $('#statDonut').innerHTML = donutChart(cfg.donut.data, cfg.donut.center);
  const total = cfg.donut.data.reduce((s, d) => s + d.value, 0);
  $('#statDonutLegend').innerHTML = cfg.donut.data.map(d => `
    <div class="dl-row"><span class="dl-name"><i style="background:${d.color}"></i>${d.name}</span>
      <b>${d.value}<span style="color:#9bacc0;font-weight:400;font-size:10.5px"> · ${((d.value / total) * 100).toFixed(1)}%</span></b></div>`).join('');
  $('#statBarsTitle').textContent = cfg.bars.title;
  const max = Math.max(...cfg.bars.data.map(d => d.v));
  $('#statBars').innerHTML = cfg.bars.data.map(d => `
    <div class="bar-row"><span>${d.name}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${(d.v / max) * 100}%"></span></span>
      <b>${d.v}</b></div>`).join('');
  $('#statTable').innerHTML = cfg.table.map(r => `
    <tr><td>${r.name}</td><td class="num">${r.value}</td><td class="num">${r.target}</td>
      <td><span class="tag ${r.status === '达标' ? 'tag-green' : r.status === '待改善' ? 'tag-orange' : 'tag-yellow'}">${r.status}</span></td></tr>`).join('');
}
$('#statExport').addEventListener('click', () => {
  const cfg = STATS[state.statsTab];
  const rows = [['指标', '本期值', '目标', '状态']];
  cfg.table.forEach(r => rows.push([r.name, r.value, r.target, r.status]));
  downloadCSV('大足区统计报表_' + state.statsTab + '.csv', rows);
  toast('报表已生成并开始下载', 'ok');
});

/* ---------------- 微信小程序端 ---------------- */
function renderMobile() {
  const msgs = [
    { point: '化龙水库', type: '水位超限', time: '09:12', status: 'pending', sub: '当前水位 42.80m，超阈值 0.80m', unread: true },
    { point: '宝顶山塘', type: '雨量超限', time: '09:04', status: 'pending', sub: '当前雨量 56.8mm/h，请核查山塘水位', unread: true },
    { point: '化龙水库', type: '水位超限', time: '昨天 22:41', status: 'waiting', sub: '已确认真实，等待现场核查反馈', unread: false },
    { point: '龙水湖', type: '设备离线', time: '昨天 16:20', status: 'fed', sub: '您已提交反馈：无险情', unread: false }
  ];
  $('#mobileMsgs').innerHTML = msgs.map(m => {
    const s = fmtStatus(m.status);
    return `<div class="p-msg ${m.unread ? 'unread' : ''}" data-pmsg="${m.point}">
      <div class="pm-top"><h4>${m.unread ? '<i class="p-redot"></i>' : ''}${m.point}</h4><span class="pm-time">${m.time}</span></div>
      <p>${m.type} · ${m.sub}</p>
      <div class="pm-foot"><span class="tag ${s.cls}">${s.label}</span><span>查看详情 ›</span></div>
    </div>`;
  }).join('');

  const pts = ['P001', 'P009', 'P006', 'P004'].map(id => state.points.find(p => p.id === id)).filter(Boolean);
  $('#mobilePoints').innerHTML = pts.map(p => {
    const s = POINT_STATUS[p.status];
    return `<div class="p-point-card">
      <h4>${p.name}<span class="tag ${s.cls}" style="height:19px;font-size:10px">${s.label}</span></h4>
      <div class="meta">
        <span>雨量 <b>${p.status === 'offline' ? '--' : p.rain.toFixed(1)}<i>mm/h</i></b></span>
        <span>水位 <b>${p.type === '雨量站' || p.status === 'offline' ? '--' : p.level.toFixed(2)}<i>m</i></b></span>
        <span>${p.type}</span>
      </div>
    </div>`;
  }).join('');
}
$('#mobileMsgs').addEventListener('click', e => {
  const item = e.target.closest('[data-pmsg]');
  if (!item) return;
  $('#detailPhone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast('已打开 ' + item.dataset.pmsg + ' 预警详情（小程序端）', 'ok');
});
$('#mobileLogin').addEventListener('click', () => {
  toast('微信登录成功，已进入预警消息页', 'ok');
  $('#msgPhone').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
$('#mobileAltLogin').addEventListener('click', () => toast('演示环境：验证码登录入口已省略', 'warn'));
$('#wxSubManage').addEventListener('click', () => toast('订阅消息设置（演示）：已开启预警通知订阅', 'ok'));
$('#pOpts').addEventListener('click', e => {
  const b = e.target.closest('.p-opt');
  if (!b) return;
  $$('#pOpts .p-opt').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
});
$('#addPhoto').addEventListener('click', () => {
  if (state.mobilePhotoCount >= 3) { toast('演示最多上传 3 张照片', 'warn'); return; }
  state.mobilePhotoCount++;
  const el = document.createElement('div');
  el.className = 'p-photo filled';
  el.textContent = '现场照片 ' + state.mobilePhotoCount;
  $('#pPhotos').insertBefore(el, $('#addPhoto'));
});
$('#pSubmit').addEventListener('click', () => {
  if (state.mobileSubmitted) { toast('该预警已反馈', 'warn'); return; }
  const note = $('#pNote').value.trim();
  if (note.length < 4) { toast('请填写现场情况描述', 'warn'); return; }
  const opt = $('#pOpts .p-opt.active')?.dataset.opt || '险情属实';
  openModal({
    title: '确认提交现场反馈',
    sub: '提交后平台将实时更新该预警工单状态',
    body: `<div class="confirm-summary">
      <div><span>预警点位</span><b>化龙水库</b></div>
      <div><span>核查结论</span><b>${esc(opt)}</b></div>
      <div><span>现场描述</span><b style="max-width:240px;text-align:right">${esc(note)}</b></div>
      <div><span>现场照片</span><b>${state.mobilePhotoCount} 张</b></div>
    </div>`,
    confirmText: '确认提交',
    onConfirm: () => {
      state.mobileSubmitted = true;
      $('#feedbackCard').style.display = 'none';
      $('#pSuccess').classList.add('show');
      const w = state.warnings.find(x => x.id === 'YJ202612030012');
      if (w) {
        w.status = 'fed'; w.feedback = opt;
        renderWarnings(); refreshCounts(); renderFeed();
      }
      toast('现场反馈已提交，平台工单状态已更新为「已反馈」', 'ok');
    }
  });
});

/* ---------------- 工具：CSV 下载 ---------------- */
function downloadCSV(filename, rows) {
  const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* ---------------- API 联调模式 ---------------- */
async function apiCall(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(API.token ? { Authorization: 'Bearer ' + API.token } : {}),
    ...(options.headers || {})
  };
  const response = await fetch(API.base + path, { ...options, headers });
  let body = {};
  try { body = await response.json(); } catch (err) { /* ignore */ }
  if (!response.ok || body.code !== 0) {
    throw new Error(body.message || `请求失败（${response.status}）`);
  }
  return body.data;
}

async function initApiMode() {
  if (!API.base) return;
  try {
    const login = await apiCall('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    API.token = login.token;
    const data = await apiCall('/api/v1/bootstrap');
    applyApiData(data);
    API.enabled = true;
    toast('已连接后端 API，当前展示数据库数据', 'ok');
  } catch (err) {
    console.warn('API 联调失败，继续使用本地演示数据', err);
    toast('后端未连接，继续使用本地演示数据', 'warn');
  }
}

function applyApiData(data) {
  const points = (data.points || []).map(p => ({ ...p, code: p.id }));
  const warnings = (data.warnings || []).map(w => {
    const threshold = (String(w.value || '').match(/阈值\s*([\d.]+)/) || [])[1];
    return {
      ...w,
      raw: w.raw || {
        warningId: w.id,
        pointCode: w.pointId,
        warningType: w.type,
        warningValue: parseFloat(String(w.value || '0')),
        threshold: threshold ? Number(threshold) : null,
        deviceCode: w.device,
        pushTime: w.createdAt,
        vendor: '重庆水文感知平台'
      }
    };
  });

  if (points.length) {
    POINTS.splice(0, POINTS.length, ...points);
    state.points = POINTS;
  }
  if (warnings.length) {
    WARNINGS.splice(0, WARNINGS.length, ...warnings);
    state.warnings = WARNINGS;
  }

  const current = state.selectedPoint;
  state.selectedPoint = points.some(p => p.id === current) ? current : (points[0] ? points[0].id : current);
  renderMarkers();
  refreshCounts();
  renderFeed();
  renderWarnings();
  renderPointTable();
  if (state.view === 'map' || state.view === 'detail') selectPoint(state.selectedPoint);
}

async function refreshFromApi() {
  const data = await apiCall('/api/v1/bootstrap');
  applyApiData(data);
}

async function simulateViaApi() {
  try {
    const warning = await apiCall('/api/v1/warnings/simulate', { method: 'POST' });
    await refreshFromApi();
    if (warning && warning.pointId) selectPoint(warning.pointId);
    beep();
    speakWarning(warning);
    toast(`后端已生成预警：${warning.point} ${warning.type}`, 'error');
  } catch (err) {
    toast('模拟预警失败：' + err.message, 'error');
  }
}

/* ---------------- 初始化 ---------------- */
renderMarkers();
applyMap();
refreshCounts();
renderFeed();
selectPoint('P001');
renderWarnings();
renderPointTable();
renderTeams();
renderVideo();
renderStats();
renderMobile();
initApiMode();
// 支持通过地址栏 hash 直达页面，便于演示与截图
const routeNames = ['map', 'video', 'warnings', 'points', 'team', 'stats', 'mobile', 'detail'];
function applyHash() {
  const h = location.hash.replace('#', '');
  if (routeNames.includes(h)) showView(h);
  else if (h === 'judge') {
    const pending = state.warnings.find(w => w.status === 'pending');
    openJudge(pending ? pending.id : state.warnings[0].id);
  }
}
window.addEventListener('hashchange', applyHash);
applyHash();
setInterval(() => {
  // 模拟数据刷新：轻微波动当前时间显示
  const p = state.points.find(x => x.id === state.selectedPoint);
  if (p && state.view === 'map' && p.status !== 'offline') {
    const t = nowHMS();
    $('#selUpdated').textContent = t;
    const el = $('.cam-name .q');
    if (el) el.textContent = '球机 · ' + t;
  }
}, 15000);
