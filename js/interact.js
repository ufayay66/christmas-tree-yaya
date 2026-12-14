// 星钻圣诞树 · 交互控制、照片 360° 旋飞出入、钻石银河雨、音乐律动与精准手势对接
import { createStarlightScene } from './scene.js?v=58';
import { createGestureController } from './gestures.js?v=43';
import { loadPhotoNotes, savePhotoNote, loadWishes, saveWish, THEMES } from './config.js?v=58';
import { loadAllPhotos, saveUploadedFiles, clearUploadedPhotos } from './photoStore.js';

const $ = (id) => document.getElementById(id);
const container = $('canvas-container');
const toastEl = $('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
}

let currentPhotoIdx = -1;
let photoOpen = false;
let photoAnimTimer = null;

const app = createStarlightScene(container, (idx) => openPolaroid(idx), () => handleOpenGift());

// 启动时自动加载 photos/ 文件夹 + 浏览器本地导入的回忆照片（空相册也能优雅运行）
async function syncPhotos(silent = true) {
  const list = await loadAllPhotos();
  app.rebuildPhotos(list);
  const hasUploads = list.some((p) => p.source === 'upload');
  $('clearPhotosBtn').hidden = !hasUploads;
  if (!silent) showToast(`已挂上 ${list.length} 张回忆照片 ✦`);
}
syncPhotos(true);

$('photoFileInput').addEventListener('change', async (e) => {
  const added = await saveUploadedFiles(e.target.files);
  e.target.value = '';
  if (!added.length) return;
  await syncPhotos(true);
  showToast(`已添加 ${added.length} 张照片并保存在本机浏览器 ✦`);
});

$('clearPhotosBtn').addEventListener('click', async () => {
  if (photoOpen) closePolaroid();
  await clearUploadedPhotos();
  await syncPhotos(true);
  showToast('已清空网页导入的照片');
});

// 1. 鼠标/触控拖拽旋转与滚轮缩放
let dragging = false, moved = false, lastX = 0, lastY = 0;
container.addEventListener('pointerdown', (e) => {
  dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
  app.ctrl.targetRotY += dx * 0.0065;
  app.ctrl.targetRotX = Math.max(-0.42, Math.min(0.55, app.ctrl.targetRotX + dy * 0.0045));
  lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointerup', (e) => {
  if (dragging && !moved) app.hitTestPhoto(e.clientX, e.clientY);
  dragging = false;
});
container.addEventListener('wheel', (e) => {
  e.preventDefault();
  app.ctrl.targetZoom = Math.max(15, Math.min(40, app.ctrl.targetZoom + e.deltaY * 0.016));
}, { passive: false });

// 2. 主题、形态（圣诞树 / 礼物盒 / 散落星云）、重播与仪式
function syncShapeButtons() {
  document.querySelectorAll('#shapeGroup .pill').forEach((b) => b.classList.toggle('active', b.dataset.shape === app.activeShape));
  document.querySelectorAll('[data-shape-quick]').forEach((b) => b.classList.toggle('active', b.dataset.shapeQuick === app.activeScene));
}

function handleOpenGift() {
  if (!app.openGiftBox()) return;
  syncShapeButtons();
  showToast('礼物已打开 · 散开星云，回忆照片绽放 ✦');
}

function selectShape(shapeKey, label) {
  if (shapeKey === 'gift') {
    if (photoOpen) closePolaroid();
    if (app.activeScene === 'gift' && app.activeShape === 'nebula') {
      app.closeGiftBox();
      syncShapeButtons();
      if (label) showToast('星云收合，变回星钻礼物盒 ✦');
      return;
    }
    app.enterGiftScene(true);
    syncShapeButtons();
    showToast('星尘聚合成礼物盒 · 点击礼物或张开手掌打开 ✦');
    return;
  }
  app.setShape(shapeKey);
  syncShapeButtons();
  if (label) showToast(`形态变换：${label}`);
}

function setRowLabel(el, text) {
  const lbl = el?.querySelector('.row-label');
  if (lbl) lbl.textContent = text;
  else if (el) el.textContent = text;
}

const THEME_ORDER = ['silver', 'emerald'];
const SHAPE_ORDER = [
  { key: 'tree', label: '星钻圣诞树' },
  { key: 'nebula', label: '散落星云' },
];

function selectTheme(themeKey, silent = false) {
  if (!THEMES[themeKey]) return;
  document.querySelectorAll('#themeGroup .pill').forEach((b) => b.classList.toggle('active', b.dataset.theme === themeKey));
  app.setTheme(themeKey);
  app.emitCelebrationBurst();
  if (!silent) showToast(`已切换星海主题：${THEMES[themeKey].name}`);
}

function cycleNextTheme(silent = false) {
  const curIdx = THEME_ORDER.indexOf(app.activeTheme);
  const nextKey = THEME_ORDER[(curIdx + 1) % THEME_ORDER.length];
  selectTheme(nextKey, silent);
}

function cycleNextShape(silent = false) {
  const curIdx = SHAPE_ORDER.findIndex((s) => s.key === app.activeShape);
  const next = SHAPE_ORDER[(curIdx + 1) % SHAPE_ORDER.length];
  selectShape(next.key, silent ? '' : next.label);
}

$('themeGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-theme]');
  if (!btn) return;
  selectTheme(btn.dataset.theme);
});
$('shapeGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shape]');
  if (btn) {
    const name = btn.querySelector('.pill-text')?.textContent || btn.textContent.trim();
    selectShape(btn.dataset.shape, name);
  }
});
$('bottomBar').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shape-quick]');
  if (btn) selectShape(btn.dataset.shapeQuick, btn.title);
});

function triggerReplay() {
  if (photoOpen) closePolaroid();
  if (app.activeScene === 'gift') {
    app.enterGiftScene(true);
    syncShapeButtons();
    showToast('星尘重新聚合成礼物盒 · 点击礼物打开 ✦');
    return;
  }
  app.replayIntro();
  syncShapeButtons();
  showToast('银河缓缓绽开，领航星盘旋点亮圣诞树 ✦');
}
$('replayBtn').addEventListener('click', triggerReplay);
$('replayDockBtn').addEventListener('click', triggerReplay);

function triggerRain() {
  app.triggerDiamondRain();
  showToast('天降钻石银河雨');
}
function triggerAurora() {
  app.triggerAuroraRise();
  showToast('地起极光星潮，扶摇直上夜空');
}
function triggerSantaShow() {
  app.triggerSanta();
  showToast('星光雪橇已启程，正飞越夜空洒下礼物');
}
$('rainBtn').addEventListener('click', triggerRain);
$('auroraBtn').addEventListener('click', triggerAurora);
$('santaBtn').addEventListener('click', triggerSantaShow);

let photosShown = true;
$('togglePhotosBtn').addEventListener('click', () => {
  photosShown = !photosShown;
  app.setPhotosVisible(photosShown);
  $('togglePhotosBtn').classList.toggle('active', photosShown);
  showToast(photosShown ? '记忆星片已挂上树梢' : '已收起照片，静赏星钻圣诞树');
});

function setDockOpen(open) {
  $('controlDock').classList.toggle('ui-hidden', !open);
  $('toggleUiBtn').classList.toggle('hidden-tab', open);
}
$('toggleUiBtn').addEventListener('click', () => setDockOpen(true));
$('closeDockBtn').addEventListener('click', () => setDockOpen(false));
function toggleUi() {
  const isClosed = $('controlDock').classList.contains('ui-hidden');
  setDockOpen(isClosed);
}

// 3. 无反光拍立得双面浮层：正转 360° 飞到眼前 / 反转 360° 挂回树梢 / 顺切不卡死
const photoModal = $('photoModal');
const polaroidStage = $('polaroidStage');
const polaroidCard = $('polaroidCard');
const polaroidImg = $('polaroidImg');
const polaroidBgImg = $('polaroidBgImg');
const noteInput = $('photoNoteInput');

function refreshNotePreview(id) {
  const notes = loadPhotoNotes();
  const txt = (notes[id] || '').trim();
  const hintEl = document.querySelector('.polaroid-hint');
  if (hintEl) {
    hintEl.textContent = txt ? `✎ 「${txt.slice(0, 14)}${txt.length > 14 ? '…' : ''}」` : '轻点照片翻面写手记';
  }
}

function fillPolaroidContent(idx) {
  const item = app.photos[idx];
  polaroidCard.classList.remove('flipped');
  $('flipPhotoBtn').textContent = '↻ 翻面写手记';
  polaroidImg.onerror = () => {
    polaroidImg.onerror = null;
    polaroidImg.src = item.fallbackUrl;
    if (polaroidBgImg) polaroidBgImg.src = item.fallbackUrl;
  };
  polaroidImg.src = item.url;
  if (polaroidBgImg) polaroidBgImg.src = item.url;
  $('polaroidTitle').textContent = `✦ ${item.title}`;
  const notes = loadPhotoNotes();
  noteInput.value = notes[item.id] || '';
  $('noteSavedTip').textContent = notes[item.id] ? '已从本机读取 ✓' : '写完自动保存在本机';
  refreshNotePreview(item.id);
}

function setFlyOrigin(idx) {
  const { dx, dy } = app.getPhotoScreenOffset(idx);
  polaroidStage.style.setProperty('--fly-x', `${dx.toFixed(1)}px`);
  polaroidStage.style.setProperty('--fly-y', `${dy.toFixed(1)}px`);
}

function openPolaroid(idx) {
  if (!app.photos.length) {
    setDockOpen(true);
    showToast('树上还没有照片，点右侧「＋ 添加回忆照片」马上挂上去 ✦');
    return;
  }
  clearTimeout(photoAnimTimer);
  const nextIdx = (idx + app.photos.length) % app.photos.length;

  // 若已在看照片，平滑正面切入下一张（不翻面、不露背面）
  if (photoOpen && !photoModal.hidden) {
    currentPhotoIdx = nextIdx;
    app.setPhotoHiddenIndex(nextIdx);
    polaroidStage.classList.remove('entering', 'leaving', 'switching-in');
    polaroidStage.classList.add('switching');
    photoAnimTimer = setTimeout(() => {
      fillPolaroidContent(nextIdx);
      setFlyOrigin(nextIdx);
      polaroidStage.classList.remove('switching');
      polaroidStage.classList.add('switching-in');
      void polaroidStage.offsetWidth;
      requestAnimationFrame(() => polaroidStage.classList.remove('switching-in'));
    }, 180);
    return;
  }

  currentPhotoIdx = nextIdx;
  photoOpen = true;
  fillPolaroidContent(nextIdx);
  setFlyOrigin(nextIdx);
  app.setPhotoHiddenIndex(nextIdx);

  polaroidStage.classList.remove('leaving', 'switching');
  polaroidStage.classList.add('entering');
  photoModal.hidden = false;
  photoModal.classList.remove('open');
  void polaroidStage.offsetWidth;

  requestAnimationFrame(() => {
    photoModal.classList.add('open');
    polaroidStage.classList.remove('entering');
  });
}

function closePolaroid() {
  if (!photoOpen) return;
  clearTimeout(photoAnimTimer);
  photoOpen = false;
  polaroidCard.classList.remove('flipped');
  // 实时追踪此刻树上对应星片的最新屏幕位置，反方向 360° 精准挂回原位
  setFlyOrigin(currentPhotoIdx);
  polaroidStage.classList.remove('entering', 'switching');
  polaroidStage.classList.add('leaving');
  photoModal.classList.remove('open');

  photoAnimTimer = setTimeout(() => {
    photoModal.hidden = true;
    polaroidStage.classList.remove('leaving');
    app.setPhotoHiddenIndex(-1);
  }, 600);
}

function nextSequentialPhoto() {
  if (!app.photos.length) {
    setDockOpen(true);
    showToast('树上还没有照片，点右侧「＋ 添加回忆照片」就能挂满圣诞树 ✦');
    return;
  }
  const next = currentPhotoIdx < 0 ? 0 : (currentPhotoIdx + 1) % app.photos.length;
  openPolaroid(next);
}

$('randomPhotoBtn').addEventListener('click', nextSequentialPhoto);
$('quickPhotoBtn').addEventListener('click', nextSequentialPhoto);
function flipToBack() {
  polaroidCard.classList.add('flipped');
  $('flipPhotoBtn').textContent = '↻ 翻回照片';
  setTimeout(() => noteInput.focus(), 380);
}
function flipToFront() {
  polaroidCard.classList.remove('flipped');
  $('flipPhotoBtn').textContent = '↻ 翻面写手记';
  noteInput.blur();
}

$('prevPhotoBtn').addEventListener('click', () => openPolaroid(currentPhotoIdx - 1));
$('nextPhotoBtn').addEventListener('click', () => openPolaroid(currentPhotoIdx + 1));
$('flipPhotoBtn').addEventListener('click', () => {
  if (polaroidCard.classList.contains('flipped')) flipToFront();
  else flipToBack();
});
$('fitPhotoBtn').addEventListener('click', () => {
  const isContain = $('polaroidWindow').classList.toggle('fit-contain');
  $('fitPhotoBtn').textContent = isContain ? '⤢ 满框铺满' : '⤢ 完整图';
});
$('polaroidWindow').addEventListener('click', flipToBack);
$('closePhotoBtn').addEventListener('click', closePolaroid);
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) closePolaroid(); });

noteInput.addEventListener('input', () => {
  if (currentPhotoIdx < 0) return;
  const item = app.photos[currentPhotoIdx];
  savePhotoNote(item.id, noteInput.value);
  $('noteSavedTip').textContent = '已自动保存 ✓';
  refreshNotePreview(item.id);
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'h') toggleUi();
  if (k === 'r') triggerReplay();
  if (e.key === 'Escape') { closePolaroid(); $('wishModal').hidden = true; $('blessingModal').hidden = true; $('gestureGuideModal').hidden = true; }
  if (photoOpen && e.key === 'ArrowRight') openPolaroid(currentPhotoIdx + 1);
  if (photoOpen && e.key === 'ArrowLeft') openPolaroid(currentPhotoIdx - 1);
});

// 4. 放飞许愿星与碎钻烟花
const wishModal = $('wishModal');
function renderWishes() {
  const list = loadWishes();
  $('wishWall').innerHTML = list.length
    ? list.map((w) => `<div class="wish-item">★ ${w.text.replace(/</g, '&lt;')} <span style="opacity:.5">· ${w.at}</span></div>`).join('')
    : '<div class="wish-item" style="opacity:.55">还没有心愿，写下第一颗许愿星吧</div>';
}
$('wishBtn').addEventListener('click', () => { renderWishes(); wishModal.hidden = false; $('wishInput').focus(); });
$('wishCancelBtn').addEventListener('click', () => { wishModal.hidden = true; });
wishModal.addEventListener('click', (e) => { if (e.target === wishModal) wishModal.hidden = true; });
$('wishSendBtn').addEventListener('click', () => {
  const txt = $('wishInput').value.trim();
  if (!txt) { showToast('先写一句小心愿呀'); return; }
  saveWish(txt);
  $('wishInput').value = '';
  wishModal.hidden = true;
  app.launchWishStar();
  showToast('许愿星已放飞，正盘旋飞向树顶 ★');
});
$('fireworkBtn').addEventListener('click', () => {
  app.spawnFirework();
  setTimeout(() => app.spawnFirework(), 260);
  setTimeout(() => app.spawnFirework(), 560);
  showToast('两侧多色碎钻烟花绽放 ✺');
});

// 4b. 夜空烟花祝福语（输入文字 → 多发礼花升空绽放成细腻烟花字持续 6 秒，伴随满天烟花）
const blessingModal = $('blessingModal');
const blessingInput = $('blessingInput');
function fireBlessing() {
  const txt = blessingInput.value.replace(/\r\n?/g, '\n');
  if (!txt.replace(/\s+/g, '')) { showToast('先输入一句祝福语吧'); blessingInput.focus(); return; }
  blessingModal.hidden = true;
  setDockOpen(false);
  if (photoOpen) closePolaroid();
  app.launchBlessingFirework(txt);
}
function openBlessingModal() {
  blessingModal.hidden = false;
  blessingInput.focus();
  blessingInput.select();
}
$('blessingBtn').addEventListener('click', openBlessingModal);
$('quickBlessingBtn').addEventListener('click', openBlessingModal);
$('blessingCancelBtn').addEventListener('click', () => { blessingModal.hidden = true; });
blessingModal.addEventListener('click', (e) => { if (e.target === blessingModal) blessingModal.hidden = true; });
$('blessingSendBtn').addEventListener('click', fireBlessing);
blessingInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    fireBlessing();
  }
});
$('blessingPresets').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-text]');
  if (!chip) return;
  blessingInput.value = chip.dataset.text;
  blessingInput.focus();
});

// 5. 音乐律动（三合一：八音盒 / 联动网易云外放实时收音 / 捕获网页内录音频 / 本地音频）
let audioCtx = null, analyser = null, audioEl = null, liveStream = null, liveSource = null;
let audioMode = 'off'; // 'off' | 'box' | 'file' | 'mic' | 'tab'
let boxTimer = null;

const BOX_NOTES = [
  [523.25, 261.63], [659.25, 0], [783.99, 329.63], [659.25, 0],
  [880.0, 349.23], [783.99, 0], [659.25, 329.63], [587.33, 293.66],
  [523.25, 261.63], [587.33, 0], [659.25, 329.63], [783.99, 0],
  [1046.5, 392.0], [880.0, 0], [783.99, 329.63], [659.25, 261.63],
];
let noteIdx = 0;
const simEnergy = { bass: 0, mid: 0, treble: 0 };

async function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
}

function stopAllAudio() {
  clearInterval(boxTimer);
  if (audioEl) audioEl.pause();
  if (liveSource) { try { liveSource.disconnect(); } catch {} liveSource = null; }
  if (liveStream) { liveStream.getTracks().forEach((t) => t.stop()); liveStream = null; }
  audioMode = 'off';
  simEnergy.bass = simEnergy.mid = simEnergy.treble = 0;
  setRowLabel($('musicBtn'), '八音盒律动');
  $('musicBtn').classList.remove('active');
  setRowLabel($('liveListenBtn'), '外放收音联动');
  $('liveListenBtn').classList.remove('active');
  setRowLabel($('tabAudioBtn'), '捕获网页音频');
  $('tabAudioBtn').classList.remove('active');
}

function strikeTone(freq, vol, dur, type = 'sine') {
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0008, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(vol, audioCtx.currentTime + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0005, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur + 0.03);
}

function playBoxNote() {
  if (audioMode !== 'box' || !audioCtx) return;
  const [mel, bass] = BOX_NOTES[noteIdx++ % BOX_NOTES.length];
  strikeTone(mel, 0.08, 1.05, 'sine');
  strikeTone(mel * 2, 0.018, 0.55, 'triangle');
  if (bass > 0) { strikeTone(bass, 0.065, 1.2, 'sine'); simEnergy.bass = 1.0; }
  else simEnergy.bass = Math.max(simEnergy.bass, 0.45);
  simEnergy.mid = 0.88; simEnergy.treble = 0.95;
}

$('musicBtn').addEventListener('click', async () => {
  if (audioMode === 'box' || audioMode === 'file') { stopAllAudio(); return; }
  await ensureAudioCtx();
  stopAllAudio();
  if (audioEl) {
    audioMode = 'file';
    await audioEl.play();
    setRowLabel($('musicBtn'), '本地音乐律动');
    $('musicBtn').classList.add('active');
    showToast('外围银河海浪正随本地音乐律动');
  } else {
    audioMode = 'box';
    playBoxNote();
    boxTimer = setInterval(playBoxNote, 560);
    setRowLabel($('musicBtn'), '八音盒律动');
    $('musicBtn').classList.add('active');
    showToast('八音盒已开启，外围银河正随旋律起伏');
  }
});

// 联动网易云 / QQ音乐等任意正在外放的播放器（高保真关闭降噪收音）
$('liveListenBtn').addEventListener('click', async () => {
  if (audioMode === 'mic') { stopAllAudio(); showToast('已关闭外放听歌律动'); return; }
  try {
    await ensureAudioCtx();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    stopAllAudio();
    liveStream = stream;
    liveSource = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    liveSource.connect(analyser);
    audioMode = 'mic';
    setRowLabel($('liveListenBtn'), '外放收音联动');
    $('liveListenBtn').classList.add('active');
    showToast('正在收音外放旋律，播放音乐即可联动律动');
  } catch {
    showToast('未获麦克风授权，请在浏览器弹窗点允许');
  }
});

// 戴耳机听网页版网易云/歌厅音乐时：纯数字捕获浏览器标签页音频
$('tabAudioBtn').addEventListener('click', async () => {
  if (audioMode === 'tab') { stopAllAudio(); showToast('已停止捕获网页音频'); return; }
  try {
    await ensureAudioCtx();
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    stream.getVideoTracks().forEach((t) => t.stop());
    if (!stream.getAudioTracks().length) {
      showToast('请在弹窗里勾选「共享音频」，或改用外放联动 🎙');
      return;
    }
    stopAllAudio();
    liveStream = stream;
    liveSource = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    liveSource.connect(analyser);
    audioMode = 'tab';
    setRowLabel($('tabAudioBtn'), '网页音频捕获');
    $('tabAudioBtn').classList.add('active');
    stream.getAudioTracks()[0].addEventListener('ended', stopAllAudio);
    showToast('已直连音乐标签页，佩戴耳机也能精准律动');
  } catch {
    showToast('已取消捕获，外放听歌可开启「外放收音联动」');
  }
});

$('musicFileInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  await ensureAudioCtx();
  stopAllAudio();
  if (audioEl) { audioEl.pause(); URL.revokeObjectURL(audioEl.src); }
  audioEl = new Audio(URL.createObjectURL(file));
  audioEl.loop = true;
  const src = audioCtx.createMediaElementSource(audioEl);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.72;
  src.connect(analyser); analyser.connect(audioCtx.destination);
  await audioEl.play();
  audioMode = 'file';
  setRowLabel($('musicBtn'), '本地音乐律动');
  $('musicBtn').classList.add('active');
  showToast(`已载入：${file.name}`);
});

const freqData = new Uint8Array(128);
(function tickBeat() {
  requestAnimationFrame(tickBeat);
  if (document.hidden) return;
  if (audioMode === 'off' && app.ctrl.beat < 0.001 && app.ctrl.bass < 0.001) return;
  let tBass = 0, tMid = 0, tTreble = 0;
  if ((audioMode === 'file' || audioMode === 'mic' || audioMode === 'tab') && analyser) {
    analyser.getByteFrequencyData(freqData);
    let bSum = 0, mSum = 0, hSum = 0;
    for (let i = 0; i < 7; i++) bSum += freqData[i];
    for (let i = 7; i < 28; i++) mSum += freqData[i];
    for (let i = 28; i < 68; i++) hSum += freqData[i];
    const gainBoost = audioMode === 'mic' ? 1.55 : 1.0;
    tBass = Math.min(1.25, Math.pow((bSum / (7 * 255)) * gainBoost, 1.1) * 1.7);
    tMid = Math.min(1.15, (mSum / (21 * 255)) * 1.6 * gainBoost);
    tTreble = Math.min(1.15, (hSum / (40 * 255)) * 1.8 * gainBoost);
  } else if (audioMode === 'box') {
    simEnergy.bass *= 0.945;
    simEnergy.mid *= 0.955;
    simEnergy.treble *= 0.93;
    tBass = simEnergy.bass;
    tMid = simEnergy.mid;
    tTreble = simEnergy.treble;
  }
  app.ctrl.bass += (tBass - app.ctrl.bass) * 0.22;
  app.ctrl.mid += (tMid - app.ctrl.mid) * 0.2;
  app.ctrl.treble += (tTreble - app.ctrl.treble) * 0.24;
  app.ctrl.beat = Math.min(1.1, app.ctrl.bass * 0.65 + app.ctrl.treble * 0.35);
})();

// 6. 手势互动图鉴弹窗、摄像头小框图标高亮与轻量手势控制器（屏幕无多余弹窗/准星干扰）
const guideModal = $('gestureGuideModal');
const camChips = Array.from(document.querySelectorAll('#camHints .cam-chip'));
const openGuide = () => { guideModal.hidden = false; };
const closeGuide = () => { guideModal.hidden = true; };
$('gestureGuideBtn').addEventListener('click', openGuide);
$('camGuideBtn').addEventListener('click', openGuide);
$('closeGuideBtn').addEventListener('click', closeGuide);
guideModal.addEventListener('click', (e) => { if (e.target === guideModal) closeGuide(); });

function highlightCamChip(poseKey) {
  camChips.forEach((chip) => chip.classList.toggle('active', chip.dataset.pose === poseKey));
}

const quickGestureBtn = $('quickGestureBtn');
if (quickGestureBtn) {
  quickGestureBtn.addEventListener('click', () => $('gestureBtn').click());
}

createGestureController({
  video: $('webcam'),
  camBox: $('camBox'),
  gestureBtn: $('gestureBtn'),
  onToast: showToast,
  onToggleChange: (active) => {
    app.setGesturePerfMode(active);
    if (quickGestureBtn) quickGestureBtn.classList.toggle('active', active);
    if (!active) highlightCamChip('');
  },
  onActiveGesture: highlightCamChip,
  handlers: {
    isPhotoOpen: () => photoOpen,
    isTypingPaused: () => polaroidCard.classList.contains('flipped') || !wishModal.hidden || !blessingModal.hidden || !guideModal.hidden,
    onPalmSteer: (dRotY, dRotX = 0) => {
      app.ctrl.targetRotY += dRotY;
      if (dRotX) {
        app.ctrl.targetRotX = Math.max(-0.42, Math.min(0.55, app.ctrl.targetRotX + dRotX));
      }
    },
    // 比耶（✌️ 剪刀手）：打开照片 → 再比关闭 → 再比打开下一张（循环，绝不翻面）
    onPhotoNext: () => {
      if (!app.photos.length) {
        setDockOpen(true);
        showToast('树上还没有照片，先点击右侧「添加照片」挂上回忆吧');
        return;
      }
      if (photoOpen) closePolaroid();
      else nextSequentialPhoto();
    },
    onClosePhoto: closePolaroid,
    // 握拳：圣诞树场景下聚拢圣诞树；礼物盒场景下变回礼物盒
    onGatherTree: () => {
      if (app.activeScene === 'gift') {
        if (app.activeShape !== 'gift') {
          app.closeGiftBox();
          syncShapeButtons();
        }
      } else {
        selectShape('tree');
      }
    },
    // 五指张开：礼物盒场景下直接打开礼物散开星云并展现照片；圣诞树场景下散开星云
    onScatterNebula: () => {
      if (app.activeShape === 'gift') handleOpenGift();
      else selectShape('nebula');
    },
    onSanta: () => app.triggerSanta(),
    onFirework: () => {
      app.spawnFirework();
      setTimeout(() => app.spawnFirework(), 260);
      setTimeout(() => app.spawnFirework(), 540);
    },
  },
});
