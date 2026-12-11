// 星钻圣诞树 · 领航星碎钻火花、天降钻石银河雨、地起极光星潮升空、超大三层五彩碎钻烟花与许愿星
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, RIBBON_TURNS, ribbonRadiusAt, THEMES } from './config.js?v=22';

const GEM_SPARK_VERT = `
  attribute float aLife;
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vLife;
  varying float vTwinkle;
  void main() {
    vColor = color;
    vLife = clamp(aLife, 0.0, 1.0);
    vTwinkle = 0.5 + 0.5 * sin(uTime * 9.0 + aPhase);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pop = sin(min(1.0, vLife * 1.45) * 1.5707);
    gl_PointSize = vLife > 0.01 ? clamp(aSize * (0.68 + 0.56 * vTwinkle) * pop * uPixelRatio * (26.0 / max(1.0, -mv.z)), 1.3, 18.0) : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const GEM_SPARK_FRAG = `
  varying vec3 vColor;
  varying float vLife;
  varying float vTwinkle;
  void main() {
    if (vLife < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 40.0);
    float cH = exp(-abs(uv.y) * 42.0) * exp(-abs(uv.x) * 6.4);
    float cV = exp(-abs(uv.x) * 42.0) * exp(-abs(uv.y) * 6.4);
    float shape = clamp(core + (cH + cV) * (0.58 + 0.52 * vTwinkle), 0.0, 1.0);
    vec3 col = mix(vColor, vec3(1.0), clamp(core * 0.55 + vTwinkle * 0.22, 0.0, 0.92));
    gl_FragColor = vec4(col, shape * pow(vLife, 0.72));
  }
`;

// 祝福语烟花细腻色盘（真烟花丝绒香槟金、浅粉金、冰青蓝、淡紫银与暖白星点，柔和不刺眼）
const BLESSING_COLORS = ['#fff5df', '#ffdf94', '#ffd078', '#ffbfd6', '#a8e6ff', '#d9c4ff', '#ffe8b8'];

// 3D 祝福语细腻烟花着色器（多发礼花弹依次升空 → 原地炸开成轻盈细腻星火字 → 6 秒微风缓坠闪烁 → 柳絮星尘消散）
const BLESSING_VERT = `
  attribute vec3 aTarget;
  attribute float aSize;
  attribute float aPhase;
  attribute float aDelay;
  uniform float uTime;
  uniform float uElapsed;
  uniform float uDuration;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;
  varying float vGlint;

  void main() {
    vColor = color;
    float t = uElapsed;
    // aDelay 存储该字所属礼花弹的起爆时刻（0.62 ~ 0.96s 左向右波浪式依次炸开）
    float burstStart = aDelay;
    if (t < burstStart || t > burstStart + uDuration + 1.35) {
      vAlpha = 0.0;
      gl_PointSize = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    float localT = t - burstStart;
    // 0.0 ~ 0.78s：空气阻力物理炸裂减速，由该字中心的礼花弹核自然散开成轻盈烟花点阵
    float expandP = clamp(localT / 0.78, 0.0, 1.0);
    float easeOut = 1.0 - pow(1.0 - expandP, 3.6);
    vec3 radial = aTarget - position;
    // 轻微烟花微膨胀，避免死板定格
    float breathe = 1.0 + smoothstep(0.4, 1.0, expandP) * (localT * 0.014);
    vec3 pos = position + radial * easeOut * breathe;

    // 真实高空烟花物理：缓慢轻柔重力下坠 + 高空微风轻拂 + 颗粒细微扰动
    float settle = smoothstep(0.35, 1.0, expandP);
    float driftT = max(0.0, localT - 0.35);
    float gentleFall = driftT * (0.095 + fract(aPhase * 3.7) * 0.055);
    float breeze = sin(uTime * 1.15 + aPhase * 0.7 + pos.x * 0.25) * (0.04 + driftT * 0.028);
    pos.y -= gentleFall * settle;
    pos.x += breeze * settle;
    pos.z += cos(uTime * 1.3 + aPhase * 1.9) * 0.05 * settle;

    // 尾声（第 4.7 秒起至第 6.4 秒）：如真烟花柳丝余烬般轻盈加速飘落并渐熄
    float dissolveStart = max(1.5, uDuration - 1.25);
    float dissP = clamp((localT - dissolveStart) / 1.85, 0.0, 1.0);
    float dissEase = dissP * dissP;
    pos.y -= dissEase * (2.35 + fract(aPhase * 7.3) * 1.85);
    pos.x += sin(aPhase * 9.3 + uTime * 1.4) * dissEase * 0.65;

    // 炸开瞬间微闪 → 持续细腻星火明灭闪烁（裂变火药感）→ 优雅熄灭
    float popIn = smoothstep(0.0, 0.14, expandP);
    float fadeOut = 1.0 - smoothstep(0.05, 1.0, dissP);
    float sparkWave = 0.5 + 0.5 * sin(uTime * (5.8 + fract(aPhase * 5.1) * 6.5) + aPhase * 6.2831);
    float crackle = pow(max(0.0, sin(uTime * (8.5 + fract(aPhase * 2.9) * 5.0) + aPhase * 13.0)), 12.0);
    vTwinkle = 0.42 + 0.58 * sparkWave;
    vGlint = crackle;

    float burstFlash = exp(-localT * 4.2) * 0.45;
    vAlpha = popIn * fadeOut * clamp(0.68 + 0.28 * sparkWave + crackle * 0.35 + burstFlash, 0.0, 1.0);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float sz = (aSize + burstFlash * 1.6) * (0.86 + 0.32 * sparkWave + crackle * 0.42) * uPixelRatio;
    gl_PointSize = vAlpha > 0.01 ? clamp(sz * (25.0 / max(1.0, -mv.z)), 1.65, 9.6) : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const BLESSING_FRAG = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;
  varying float vGlint;
  void main() {
    if (vAlpha < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    // 清晰细腻的烟花针尖火芯 + 轻柔微晕 + 闪烁星芒十字（精致通透、一眼清晰且绝不糊成块）
    float core = exp(-d * d * 42.0);
    float halo = exp(-d * d * 12.0) * 0.32;
    float cH = exp(-abs(uv.y) * 48.0) * exp(-abs(uv.x) * 7.2);
    float cV = exp(-abs(uv.x) * 48.0) * exp(-abs(uv.y) * 7.2);
    float star = (cH + cV) * (0.28 + 0.68 * vGlint);
    float shape = clamp(core + halo + star, 0.0, 1.0);
    vec3 col = mix(vColor, vec3(1.0, 0.98, 0.92), clamp(core * 0.48 + vGlint * 0.35, 0.0, 0.82)) * (1.22 + 0.38 * vTwinkle + 0.42 * vGlint);
    gl_FragColor = vec4(col, shape * vAlpha * 0.94);
  }
`;

// 将任意中英文祝福语采样为轻盈细腻的烟花星尘点阵，严格遵循用户是否手动换行，同时计算各礼花弹的起爆节点
function sampleBlessingTextPoints(rawText, maxPoints = 4400) {
  const lines = (rawText || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (!lines.length) return { points: [], shells: [] };

  const lineCount = lines.length;
  const cw = 1600;
  const fontFamily = '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif';

  // 先测量最长一行，确保不手动换行时无论多长都严格单行完整绘制不裁边
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  const maxChars = Math.max(...lines.map((l) => l.length));
  let fontSize = Math.max(46, Math.min(118, Math.floor(1080 / Math.max(4, maxChars * 1.05))));
  mctx.font = `500 ${fontSize}px ${fontFamily}`;
  const maxPxW = Math.max(...lines.map((l) => mctx.measureText(l).width));
  if (maxPxW > cw - 120) {
    fontSize = Math.max(32, Math.floor(fontSize * ((cw - 120) / maxPxW)));
  }

  const lineGap = fontSize * 1.32;
  const ch = Math.max(220, Math.ceil(lineCount * lineGap + 96));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, cw, ch);

  // 优雅清瘦的衬线/宋体笔锋（既有清晰筋骨又保留高级优雅，告别僵硬粗黑灯牌）
  ctx.font = `500 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  const startY = ch / 2 - ((lineCount - 1) * lineGap) / 2;
  for (let i = 0; i < lineCount; i++) {
    ctx.fillText(lines[i], cw / 2, startY + i * lineGap);
  }

  const img = ctx.getImageData(0, 0, cw, ch).data;
  let minX = cw, maxX = 0, minY = ch, maxY = 0;
  const rawPts = [];
  const step = 2;
  for (let y = 0; y < ch; y += step) {
    for (let x = 0; x < cw; x += step) {
      const a = img[(y * cw + x) * 4 + 3];
      if (a > 105) {
        rawPts.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (!rawPts.length) return { points: [], shells: [] };

  const totalRaw = rawPts.length / 2;
  const stride = Math.max(1, totalRaw / maxPoints);
  const spanX = Math.max(100, maxX - minX);
  const spanY = Math.max(50, maxY - minY);
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  // 单行保持宽屏大气一字排开；多行按实际行数自适应高度避免溢出夜空
  const maxW = lineCount === 1 ? 17.6 : 15.6;
  const targetW = Math.min(maxW, Math.max(7.8, maxChars * 1.92));
  const maxH = lineCount === 1 ? 3.25 : Math.min(6.4, 2.2 + lineCount * 1.38);
  const scale = Math.min(targetW / spanX, maxH / spanY);
  const worldW = spanX * scale;

  // 按字数规划 2~4 发依次升空的礼花弹起爆中心，让文字真正是从烟花里绽放出来的
  const nonSpaceCount = lines.join('').replace(/\s/g, '').length;
  const shellCount = Math.max(2, Math.min(4, nonSpaceCount));
  const shells = [];
  for (let s = 0; s < shellCount; s++) {
    const u = shellCount === 1 ? 0.5 : (s + 0.5) / shellCount;
    const sx = (u - 0.5) * worldW;
    const sy = (Math.random() - 0.5) * Math.min(1.1, 0.28 + (lineCount - 1) * 0.4);
    const burstTime = 0.62 + s * 0.085;
    shells.push({
      x: sx,
      y: sy,
      z: (Math.random() - 0.5) * 0.22,
      launchX: sx * 0.32 + (Math.random() - 0.5) * 0.6,
      burstTime,
      burstDone: false,
      hueColor: BLESSING_COLORS[s % BLESSING_COLORS.length],
    });
  }

  const points = [];
  for (let i = 0; i < totalRaw; i += stride) {
    const idx = Math.floor(i) * 2;
    const isHaloDust = Math.random() < 0.14;
    const spread = isHaloDust ? 0.16 : 0.042;
    const x = (rawPts[idx] - cx) * scale + (Math.random() - 0.5) * spread;
    const y = -(rawPts[idx + 1] - cy) * scale + (Math.random() - 0.5) * spread;
    const z = (Math.random() - 0.5) * (isHaloDust ? 0.42 : 0.20);

    // 绑定到水平距离最近的礼花弹核
    let bestShell = 0, bestDist = Infinity;
    for (let s = 0; s < shells.length; s++) {
      const d = Math.abs(x - shells[s].x);
      if (d < bestDist) { bestDist = d; bestShell = s; }
    }
    points.push({ x, y, z, shellIdx: bestShell, isHaloDust });
  }
  return { points, shells };
}

// 四套主题通用的五颜六色高定三层碎钻烟花色盘（丰满绚丽、层次分明）
const RAINBOW_FIREWORKS = [
  {
    outer: ['#ff5c9d', '#ffae52', '#ffe875', '#68f5d0', '#5ec8ff', '#c285ff'],
    mid: ['#ff9ed4', '#ffd978', '#87e8ff', '#d4a6ff'],
    core: ['#ffffff', '#fff2bd', '#ffd1eb'],
  },
  {
    outer: ['#5ec8ff', '#c285ff', '#ff64a8', '#ffbb5c', '#73ffd6'],
    mid: ['#ffe875', '#ff99cc', '#82d4ff', '#b5f5ec'],
    core: ['#ffffff', '#ffe6a8', '#d9f4ff'],
  },
  {
    outer: ['#ff70a6', '#ffd166', '#6cf5c2', '#6ea8ff', '#d58cff', '#ff9770'],
    mid: ['#fff099', '#ffaad5', '#96e6ff', '#c8b6ff'],
    core: ['#ffffff', '#fff7d1', '#ffd6f0'],
  },
];

// 右滑「地起极光星潮升空」梦幻极光流光色盘
const AURORA_COLORS = ['#6ef7d8', '#68c8ff', '#b99cff', '#ff9ed8', '#e8f9ff', '#ffffff'];

function createSparkPool(parent, maxCount, dpr) {
  const pos = new Float32Array(maxCount * 3);
  const vel = new Float32Array(maxCount * 3);
  const col = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount);
  const maxLife = new Float32Array(maxCount);
  const size = new Float32Array(maxCount);
  const phase = Float32Array.from({ length: maxCount }, () => Math.random() * Math.PI * 2);
  let cursor = 0;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: GEM_SPARK_VERT, fragmentShader: GEM_SPARK_FRAG,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: dpr } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;
  geo.setDrawRange(0, 0);
  parent.add(points);

  let activeCount = 0;
  let spawnDirty = false;
  const tmpC = new THREE.Color();
  function spawnOne(x, y, z, vx, vy, vz, hex, sz, dur) {
    const idx = cursor;
    cursor = (cursor + 1) % maxCount;
    const i3 = idx * 3;
    if (life[idx] <= 0) activeCount++;
    pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
    vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
    tmpC.set(hex);
    col[i3] = tmpC.r; col[i3 + 1] = tmpC.g; col[i3 + 2] = tmpC.b;
    size[idx] = sz; maxLife[idx] = dur; life[idx] = 1.0;
    spawnDirty = true;
    points.visible = true;
  }

  function step(dt, elapsed, gravity, drag) {
    if (activeCount <= 0) {
      if (points.visible) {
        points.visible = false;
        geo.setDrawRange(0, 0);
      }
      return;
    }
    mat.uniforms.uTime.value = elapsed;
    let alive = 0;
    let maxIdx = 0;
    for (let i = 0; i < maxCount; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt / (maxLife[i] || 1);
      if (life[i] <= 0) {
        life[i] = 0;
        continue;
      }
      alive++;
      maxIdx = i;
      const i3 = i * 3;
      vel[i3] *= drag;
      vel[i3 + 1] = vel[i3 + 1] * drag - dt * gravity;
      vel[i3 + 2] *= drag;
      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;
    }
    activeCount = alive;
    geo.setDrawRange(0, alive > 0 ? maxIdx + 1 : 0);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aLife.needsUpdate = true;
    if (spawnDirty) {
      geo.attributes.color.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      spawnDirty = false;
    }
    if (alive === 0) points.visible = false;
  }

  function clear() {
    life.fill(0);
    activeCount = 0;
    spawnDirty = false;
    points.visible = false;
    geo.setDrawRange(0, 0);
    geo.attributes.aLife.needsUpdate = true;
  }
  return { spawnOne, step, clear };
}

export function createStarEffects(root, scene, starTex) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
  let activeThemeKey = 'silver';

  // 1. 领航星主体 + 碎钻炸裂火花池
  const leadSpriteMat = new THREE.SpriteMaterial({
    map: starTex, color: 0xffffff, transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const leadSprite = new THREE.Sprite(leadSpriteMat);
  leadSprite.scale.set(2.4, 2.4, 1);
  root.add(leadSprite);

  const leadPool = createSparkPool(root, 900, dpr);

  function emitSparkBurst(x, y, z, count, speedMul = 1.0, upward = 0.0) {
    const palette = THEMES[activeThemeKey].treeColors;
    for (let k = 0; k < count; k++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = (0.45 + Math.random() * 1.85) * speedMul;
      leadPool.spawnOne(
        x + (Math.random() - 0.5) * 0.14, y + (Math.random() - 0.5) * 0.14, z + (Math.random() - 0.5) * 0.14,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp * 0.85 + upward, Math.sin(v) * Math.sin(u) * sp,
        palette[Math.floor(Math.random() * palette.length)], 2.4 + Math.random() * 4.8, 0.65 + Math.random() * 0.9
      );
    }
  }

  function resetTrail() { leadPool.clear(); leadSprite.visible = false; fwShowRemaining = 0; fwShowTimer = 0; }

  function updateLeadStar(p, visible, fadeOut, emitNow) {
    leadSprite.visible = visible;
    if (!visible) return;
    const t = Math.max(0, Math.min(1, p));
    const h = Math.pow(t, 0.96) * 0.995;
    const y = TREE_BASE_Y - 0.08 + h * (TREE_HEIGHT + 0.52);
    const r = ribbonRadiusAt(h);
    const angle = t * Math.PI * 2 * RIBBON_TURNS + 0.35;
    const x = Math.cos(angle) * r, z = Math.sin(angle) * r;
    leadSprite.position.set(x, y, z);
    leadSpriteMat.opacity = fadeOut;
    leadSprite.scale.setScalar(1.9 + 0.7 * Math.sin(h * Math.PI));
    if (emitNow) emitSparkBurst(x, y, z, 9, 0.95, 0.22);
  }

  // 2. 单指左滑：天降「碎钻银河流星雨」（星沙长尾）
  const METEOR_COUNT = 26;
  const meteors = Array.from({ length: METEOR_COUNT }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, active: false, wait: 0 }));
  const rainPool = createSparkPool(scene, 3600, dpr);
  let rainRemaining = 0;

  function respawnMeteor(m, staggered = false) {
    m.x = -8 + Math.random() * 34; m.y = 14 + Math.random() * 14; m.z = -14 + Math.random() * 22;
    const sp = 0.72 + Math.random() * 0.55;
    m.vx = -6.2 * sp; m.vy = -8.6 * sp;
    m.wait = staggered ? Math.random() * 2.4 : Math.random() * 0.5;
    m.active = true;
  }
  function triggerDiamondRain(duration = 8.0) {
    rainRemaining = Math.max(rainRemaining, duration);
    meteors.forEach((m) => { if (!m.active) respawnMeteor(m, true); });
  }

  // 3. 单指右滑：地起「极光星潮升空」（24 股璀璨极光碎钻螺旋扶摇直上夜空，与左滑天地对偶！）
  const STREAM_COUNT = 24;
  const streams = Array.from({ length: STREAM_COUNT }, () => ({
    angle: 0, radius: 7, y: TREE_BASE_Y, vy: 5.5, omega: 0.9, colorIdx: 0, active: false, wait: 0,
  }));
  let auroraRemaining = 0;

  function respawnStream(st, staggered = false) {
    st.angle = Math.random() * Math.PI * 2;
    st.radius = 4.6 + Math.random() * 10.5;
    st.y = TREE_BASE_Y - 0.1;
    st.vy = 4.6 + Math.random() * 3.8;
    st.omega = (0.7 + Math.random() * 0.85) * (Math.random() < 0.5 ? 1 : -1);
    st.colorIdx = Math.floor(Math.random() * AURORA_COLORS.length);
    st.wait = staggered ? Math.random() * 2.0 : Math.random() * 0.45;
    st.active = true;
  }
  function triggerAuroraRise(duration = 7.5) {
    auroraRemaining = Math.max(auroraRemaining, duration);
    streams.forEach((st) => { if (!st.active) respawnStream(st, true); });
  }

  // 魔法指尖星尘：单指隔空划动时在 3D 空间实时洒下主题碎钻微光
  function emitWandSpark(x, y, z) {
    const palette = THEMES[activeThemeKey].treeColors;
    rainPool.spawnOne(x, y, z, (Math.random() - 0.5) * 0.45, 0.25 + Math.random() * 0.4, (Math.random() - 0.5) * 0.45, '#ffffff', 6.2, 0.36);
    for (let k = 0; k < 4; k++) {
      rainPool.spawnOne(
        x + (Math.random() - 0.5) * 0.36, y + (Math.random() - 0.5) * 0.36, z + (Math.random() - 0.5) * 0.36,
        (Math.random() - 0.5) * 1.4, (Math.random() - 0.3) * 1.2, (Math.random() - 0.5) * 1.2,
        palette[Math.floor(Math.random() * palette.length)], 2.2 + Math.random() * 3.4, 0.55 + Math.random() * 0.65
      );
    }
  }

  // 4. 丰满层层叠叠「五颜六色三层高定碎钻牡丹烟花」（动态裁剪绘制范围，闲置零开销）
  const fwPool = createSparkPool(scene, 7500, dpr);
  let fwSideToggle = -1;
  let fwShowRemaining = 0;
  let fwShowTimer = 0;

  function triggerFireworkShow(duration = 5.2) {
    fwShowRemaining = Math.max(fwShowRemaining, duration);
    fwShowTimer = 0.42;
    spawnFirework();
    setTimeout(() => { if (fwShowRemaining > 0) spawnFirework(); }, 220);
  }

  function spawnFirework(customOrigin) {
    let o = customOrigin;
    if (!o) {
      fwSideToggle = -fwSideToggle;
      const sideX = fwSideToggle * (9.5 + Math.random() * 6.5);
      o = new THREE.Vector3(sideX, 5.2 + Math.random() * 6.8, -4.5 + Math.random() * 5.5);
    }
    const pal = RAINBOW_FIREWORKS[Math.floor(Math.random() * RAINBOW_FIREWORKS.length)];

    // 第一层：超大丰满五彩外牡丹花冠（240 颗，长滞空优雅飘坠 3.6~5.0s）
    for (let i = 0; i < 240; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 6.2 + Math.random() * 4.0;
      const col = pal.outer[Math.floor((u / (Math.PI * 2)) * pal.outer.length) % pal.outer.length];
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 1.3, Math.sin(v) * Math.sin(u) * sp,
        col, 4.4 + Math.random() * 5.2, 3.6 + Math.random() * 1.4
      );
    }
    // 第二层：饱满撞色中花冠（170 颗，滞空 3.0~4.2s）
    for (let i = 0; i < 170; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 3.6 + Math.random() * 2.6;
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 0.85, Math.sin(v) * Math.sin(u) * sp,
        pal.mid[i % pal.mid.length], 3.8 + Math.random() * 4.2, 3.0 + Math.random() * 1.2
      );
    }
    // 第三层：密镶璀璨星钻花心 + 细碎流苏星花（110 颗，滞空 2.4~3.5s）
    for (let i = 0; i < 110; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 1.4 + Math.random() * 2.1;
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 0.45, Math.sin(v) * Math.sin(u) * sp,
        pal.core[i % pal.core.length], 3.2 + Math.random() * 4.0, 2.4 + Math.random() * 1.1
      );
    }
  }

  // 5. 许愿流星
  const wishMeteors = [];
  function launchWishStar(themeKey) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: starTex, color: THEMES[themeKey].starTint, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    sp.scale.set(1.5, 1.5, 1);
    root.add(sp);
    wishMeteors.push({ mesh: sp, t: 0 });
  }

  // 6. 3D 祝福语细腻烟花文字系统（多发礼花弹齐升 → 炸裂化字 → 持续 6 秒微风星火与满天烟花共舞 → 柳絮消散）
  const MAX_BLESSING_PTS = 4400;
  const blessGroup = new THREE.Group();
  blessGroup.position.set(0, 8.2, 6.8);
  blessGroup.visible = false;
  scene.add(blessGroup);

  const bStart = new Float32Array(MAX_BLESSING_PTS * 3);
  const bTarget = new Float32Array(MAX_BLESSING_PTS * 3);
  const bColor = new Float32Array(MAX_BLESSING_PTS * 3);
  const bSize = new Float32Array(MAX_BLESSING_PTS);
  const bPhase = new Float32Array(MAX_BLESSING_PTS);
  const bDelay = new Float32Array(MAX_BLESSING_PTS);

  const blessGeo = new THREE.BufferGeometry();
  blessGeo.setAttribute('position', new THREE.BufferAttribute(bStart, 3));
  blessGeo.setAttribute('aTarget', new THREE.BufferAttribute(bTarget, 3));
  blessGeo.setAttribute('color', new THREE.BufferAttribute(bColor, 3));
  blessGeo.setAttribute('aSize', new THREE.BufferAttribute(bSize, 1));
  blessGeo.setAttribute('aPhase', new THREE.BufferAttribute(bPhase, 1));
  blessGeo.setAttribute('aDelay', new THREE.BufferAttribute(bDelay, 1));
  blessGeo.setDrawRange(0, 0);

  const blessMat = new THREE.ShaderMaterial({
    vertexShader: BLESSING_VERT,
    fragmentShader: BLESSING_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uElapsed: { value: 99 },
      uDuration: { value: 6.0 },
      uPixelRatio: { value: dpr },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
  });
  const blessPoints = new THREE.Points(blessGeo, blessMat);
  blessGroup.add(blessPoints);

  let blessActive = false;
  let blessElapsed = 0;
  let blessDuration = 6.0;
  let blessShells = [];
  let blessEmberTimer = 0;
  let blessFwTimer = 0;
  let blessPointsCache = [];
  const blessTmpVec = new THREE.Vector3();

  function launchBlessingFirework(text, duration = 6.0) {
    const sampled = sampleBlessingTextPoints(text, MAX_BLESSING_PTS);
    const pts = sampled.points;
    if (!pts.length) return false;
    blessPointsCache = pts;
    blessShells = sampled.shells;
    const count = Math.min(pts.length, MAX_BLESSING_PTS);
    const tmpC = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const p = pts[i];
      const sh = blessShells[p.shellIdx] || blessShells[0];
      // 每颗粒子都从所属礼花弹的炸裂点核迸发出来
      bStart[i3] = sh.x + (Math.random() - 0.5) * 0.24;
      bStart[i3 + 1] = sh.y + (Math.random() - 0.5) * 0.24;
      bStart[i3 + 2] = sh.z + (Math.random() - 0.5) * 0.24;

      bTarget[i3] = p.x;
      bTarget[i3 + 1] = p.y;
      bTarget[i3 + 2] = p.z;

      const hex = Math.random() < 0.45 ? sh.hueColor : BLESSING_COLORS[Math.floor(Math.random() * BLESSING_COLORS.length)];
      tmpC.set(hex);
      bColor[i3] = tmpC.r;
      bColor[i3 + 1] = tmpC.g;
      bColor[i3 + 2] = tmpC.b;

      // 细腻星火点阵分布：70% 清晰细尘 + 22% 璀璨星点 + 8% 闪烁碎钻星芒
      const r = Math.random();
      if (p.isHaloDust) {
        bSize[i] = 1.4 + Math.random() * 1.2;
      } else if (r < 0.70) {
        bSize[i] = 1.9 + Math.random() * 1.2;
      } else if (r < 0.92) {
        bSize[i] = 2.9 + Math.random() * 1.0;
      } else {
        bSize[i] = 3.9 + Math.random() * 1.1;
      }
      bPhase[i] = Math.random() * Math.PI * 2;
      bDelay[i] = sh.burstTime + (Math.random() - 0.5) * 0.05;
    }

    blessGeo.attributes.position.needsUpdate = true;
    blessGeo.attributes.aTarget.needsUpdate = true;
    blessGeo.attributes.color.needsUpdate = true;
    blessGeo.attributes.aSize.needsUpdate = true;
    blessGeo.attributes.aPhase.needsUpdate = true;
    blessGeo.attributes.aDelay.needsUpdate = true;
    blessGeo.setDrawRange(0, count);

    blessActive = true;
    blessElapsed = 0;
    blessDuration = duration;
    blessEmberTimer = 0;
    blessFwTimer = 0.25;
    blessMat.uniforms.uElapsed.value = 0;
    blessMat.uniforms.uDuration.value = duration;
    blessGroup.visible = true;
    return true;
  }

  function updateTransients(dt, elapsed, camQuat) {
    leadPool.step(dt, elapsed, 1.45, 0.975);
    rainPool.step(dt, elapsed, 0.55, 0.968);
    fwPool.step(dt, elapsed, 1.55, 0.968);

    // 推动 3D 祝福语多发礼花升空、细腻炸裂成字、6 秒持续满天烟花伴舞与柳絮消散
    if (blessActive) {
      blessElapsed += dt;
      blessMat.uniforms.uTime.value = elapsed;
      blessMat.uniforms.uElapsed.value = blessElapsed;
      if (camQuat) blessGroup.quaternion.copy(camQuat);

      const maxBurstTime = blessShells.length ? blessShells[blessShells.length - 1].burstTime : 0.75;

      // 阶段一：每一发字弹自带纤细金丝尾迹从树梢下方曲线直冲各自的高空起爆点
      for (let s = 0; s < blessShells.length; s++) {
        const sh = blessShells[s];
        if (blessElapsed < sh.burstTime) {
          const rp = Math.max(0, blessElapsed / sh.burstTime);
          const easeY = 1.0 - Math.pow(1.0 - rp, 2.2);
          const localX = sh.launchX + (sh.x - sh.launchX) * rp + Math.sin(rp * Math.PI) * (s % 2 === 0 ? 0.35 : -0.35);
          const localY = -10.5 + (sh.y + 10.5) * easeY;
          blessTmpVec.set(localX, localY, sh.z).applyQuaternion(blessGroup.quaternion).add(blessGroup.position);

          rainPool.spawnOne(
            blessTmpVec.x, blessTmpVec.y, blessTmpVec.z,
            (Math.random() - 0.5) * 0.35, -1.1, (Math.random() - 0.5) * 0.35,
            '#fff4d6', 4.4, 0.16
          );
          for (let k = 0; k < 2; k++) {
            rainPool.spawnOne(
              blessTmpVec.x + (Math.random() - 0.5) * 0.12,
              blessTmpVec.y + (Math.random() - 0.5) * 0.12,
              blessTmpVec.z + (Math.random() - 0.5) * 0.12,
              (Math.random() - 0.5) * 0.75, -1.5 - Math.random() * 0.9, (Math.random() - 0.5) * 0.75,
              sh.hueColor, 1.6 + Math.random() * 1.9, 0.42 + Math.random() * 0.32
            );
          }
        } else if (!sh.burstDone) {
          sh.burstDone = true;
          // 抵达起爆点瞬间：爆开一团轻盈丝绒星爆火花，与烟花文字丝滑衔接
          blessTmpVec.set(sh.x, sh.y, sh.z).applyQuaternion(blessGroup.quaternion).add(blessGroup.position);
          for (let k = 0; k < 34; k++) {
            const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
            const sp = 1.4 + Math.random() * 2.8;
            fwPool.spawnOne(
              blessTmpVec.x, blessTmpVec.y, blessTmpVec.z,
              Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 0.35, Math.sin(v) * Math.sin(u) * sp,
              k % 3 === 0 ? '#fff6e0' : sh.hueColor, 2.0 + Math.random() * 2.4, 0.85 + Math.random() * 0.75
            );
          }
          if (s === 0 || s === blessShells.length - 1) spawnFirework();
        }
      }

      // 阶段二：祝福语在夜空中存在期间（6 秒内），两侧及高空持续轮番绽放细腻多色烟花
      if (blessElapsed >= 0.62 && blessElapsed <= maxBurstTime + blessDuration - 0.35) {
        blessFwTimer -= dt;
        if (blessFwTimer <= 0) {
          spawnFirework();
          blessFwTimer = 0.58 + Math.random() * 0.24;
        }
      }

      // 阶段三：6 秒闪烁悬停期间，文字笔画持续飘落丝绒般细腻的金色火星余烬
      if (blessElapsed >= 0.75 && blessElapsed < maxBurstTime + blessDuration - 0.25 && blessPointsCache.length) {
        blessEmberTimer += dt;
        if (blessEmberTimer >= 0.042) {
          blessEmberTimer = 0;
          for (let k = 0; k < 5; k++) {
            const p = blessPointsCache[Math.floor(Math.random() * blessPointsCache.length)];
            const driftY = Math.max(0, blessElapsed - 1.0) * 0.11;
            blessTmpVec.set(p.x, p.y - driftY, p.z).applyQuaternion(blessGroup.quaternion).add(blessGroup.position);
            rainPool.spawnOne(
              blessTmpVec.x, blessTmpVec.y, blessTmpVec.z,
              (Math.random() - 0.5) * 0.42, -0.58 - Math.random() * 0.72, (Math.random() - 0.5) * 0.42,
              BLESSING_COLORS[Math.floor(Math.random() * BLESSING_COLORS.length)],
              1.3 + Math.random() * 1.7, 0.78 + Math.random() * 0.75
            );
          }
        }
      }

      if (blessElapsed > maxBurstTime + blessDuration + 1.5) {
        blessActive = false;
        blessGroup.visible = false;
      }
    }

    // 推动点亮落定后的 5 秒持续盛大烟花礼赞
    if (fwShowRemaining > 0) {
      fwShowRemaining = Math.max(0, fwShowRemaining - dt);
      fwShowTimer -= dt;
      if (fwShowTimer <= 0 && fwShowRemaining > 0) {
        spawnFirework();
        fwShowTimer = 0.54 + Math.random() * 0.20;
      }
    }

    // 推动天降碎钻银河流星雨
    if (rainRemaining > 0) rainRemaining = Math.max(0, rainRemaining - dt);
    const rainColors = THEMES[activeThemeKey].treeColors;
    for (let i = 0; i < METEOR_COUNT; i++) {
      const m = meteors[i];
      if (!m.active) continue;
      if (m.wait > 0) { m.wait -= dt; continue; }
      const px = m.x, py = m.y, pz = m.z;
      m.x += m.vx * dt; m.y += m.vy * dt;
      rainPool.spawnOne(m.x, m.y, m.z, m.vx * 0.08, m.vy * 0.08, 0, '#ffffff', 7.6, 0.16);
      for (let s = 0; s < 4; s++) {
        const f = s / 4;
        rainPool.spawnOne(
          px + (m.x - px) * f + (Math.random() - 0.5) * 0.14,
          py + (m.y - py) * f + (Math.random() - 0.5) * 0.14,
          pz + (Math.random() - 0.5) * 0.14,
          (Math.random() - 0.5) * 0.9, 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9,
          rainColors[Math.floor(Math.random() * rainColors.length)], 1.7 + Math.random() * 3.1, 0.7 + Math.random() * 0.85
        );
      }
      if (m.y <= TREE_BASE_Y) {
        if (Math.hypot(m.x, m.z) < 23) {
          for (let k = 0; k < 8; k++) {
            const ang = Math.random() * Math.PI * 2, spd = 0.6 + Math.random() * 1.4;
            rainPool.spawnOne(m.x, TREE_BASE_Y + 0.08, m.z, Math.cos(ang) * spd, 1.0 + Math.random() * 1.5, Math.sin(ang) * spd, rainColors[k % rainColors.length], 2.0 + Math.random() * 2.8, 0.55 + Math.random() * 0.5);
          }
        }
        if (rainRemaining > 0) respawnMeteor(m, false);
        else m.active = false;
      }
    }

    // 推动地起极光星潮升空（由银河底螺旋飞舞扶摇直上夜空）
    if (auroraRemaining > 0) auroraRemaining = Math.max(0, auroraRemaining - dt);
    for (let i = 0; i < STREAM_COUNT; i++) {
      const st = streams[i];
      if (!st.active) continue;
      if (st.wait > 0) { st.wait -= dt; continue; }
      st.angle += st.omega * dt;
      st.y += st.vy * dt;
      st.radius += dt * 0.35;
      const sx = Math.cos(st.angle) * st.radius;
      const sz = Math.sin(st.angle) * st.radius;
      const col = AURORA_COLORS[(st.colorIdx + Math.floor(elapsed * 2)) % AURORA_COLORS.length];
      rainPool.spawnOne(sx, st.y, sz, 0, 1.1, 0, '#ffffff', 6.8, 0.22);
      for (let s = 0; s < 4; s++) {
        rainPool.spawnOne(
          sx + (Math.random() - 0.5) * 0.38, st.y + (Math.random() - 0.5) * 0.3, sz + (Math.random() - 0.5) * 0.38,
          (Math.random() - 0.5) * 1.1, 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 1.1,
          col, 2.2 + Math.random() * 3.8, 0.9 + Math.random() * 0.95
        );
      }
      if (st.y > 16.5) {
        if (auroraRemaining > 0) respawnStream(st, false);
        else st.active = false;
      }
    }

    // 推动许愿流星
    for (let i = wishMeteors.length - 1; i >= 0; i--) {
      const w = wishMeteors[i];
      w.t += dt * 0.48;
      const rad = ribbonRadiusAt(w.t) * 1.08, ang = w.t * Math.PI * 2 * RIBBON_TURNS + 0.35;
      const wx = Math.cos(ang) * rad, wy = TREE_BASE_Y + w.t * (TREE_HEIGHT + 0.55), wz = Math.sin(ang) * rad;
      w.mesh.position.set(wx, wy, wz);
      if (Math.random() < 0.65) emitSparkBurst(wx, wy, wz, 3, 0.65, 0.15);
      if (w.t >= 1) {
        emitSparkBurst(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0, 95, 1.65, 0.35);
        spawnFirework();
        setTimeout(() => spawnFirework(), 260);
        root.remove(w.mesh); w.mesh.material.dispose(); wishMeteors.splice(i, 1);
      }
    }
  }

  function setEffectTheme(key, th) {
    activeThemeKey = key;
    leadSpriteMat.color.set(th.starTint);
  }

  // 世界坐标系碎钻微爆（用于雪橇与 3D 礼盒落地，不受树身旋转影响）
  function emitWorldSparkBurst(x, y, z, count, speedMul = 1.0, upward = 0.0) {
    const palette = THEMES[activeThemeKey].treeColors;
    for (let k = 0; k < count; k++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = (0.45 + Math.random() * 1.65) * speedMul;
      rainPool.spawnOne(
        x + (Math.random() - 0.5) * 0.18, y + (Math.random() - 0.5) * 0.18, z + (Math.random() - 0.5) * 0.18,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp * 0.8 + upward, Math.sin(v) * Math.sin(u) * sp,
        palette[Math.floor(Math.random() * palette.length)], 2.2 + Math.random() * 3.8, 0.55 + Math.random() * 0.75
      );
    }
  }

  return {
    resetTrail, updateLeadStar, emitSparkBurst, emitWorldSparkBurst, emitWandSpark,
    triggerDiamondRain, triggerAuroraRise, spawnFirework, triggerFireworkShow, launchWishStar,
    launchBlessingFirework, updateTransients, setEffectTheme,
  };
}
