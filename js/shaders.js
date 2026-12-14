// 星钻圣诞树 · 微米星沙着色器、柔光星尘地面、丝绸流光主丝带与极锐利光学十字星贴图
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R, RIBBON_TURNS, ribbonRadiusAt } from './config.js?v=22';

// 1. 极细微尘碎钻树身着色器（参考图同款细密轻盈星粉 + 偶发针芒微闪）
export const TREE_SAND_VERT = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBirth;
  attribute float aHeight;
  attribute float aAccent;
  attribute float aGiftRole;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uGrow;
  uniform float uSweep;
  uniform float uBeat;
  uniform float uGiftMode;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAccent;
  varying float vFlash;
  varying float vGiftMode;
  varying float vGiftRole;

  void main() {
    vColor = color;
    vAccent = aAccent;
    vGiftMode = uGiftMode;
    vGiftRole = aGiftRole;

    float reveal = smoothstep(aBirth - 0.045, aBirth + 0.025, uGrow);
    float birthPop = sin(clamp((uGrow - (aBirth - 0.045)) / 0.09, 0.0, 1.0) * 3.14159);
    vec3 pos = position;
    if (reveal < 0.999) {
      float swirl = (1.0 - reveal) * 1.3;
      float cs = cos(swirl), sn = sin(swirl);
      pos.xz = mat2(cs, -sn, sn, cs) * (pos.xz * (0.38 + 0.62 * reveal));
      pos.y -= (1.0 - reveal) * 0.42;
    }

    float sweepBand = exp(-pow((aHeight - (1.0 - uSweep)) * 7.5, 2.0)) * step(0.001, uSweep) * step(uSweep, 1.15);

    float twinkle = 0.52 + 0.48 * sin(uTime * (1.7 + aAccent * 2.6) + aPhase);
    float glint = pow(max(0.0, sin(uTime * (2.3 + aAccent * 3.4) + aPhase * 1.7)), 14.0);
    vFlash = clamp(glint * (0.42 + 0.85 * aAccent) + birthPop * 0.6 + sweepBand * 0.65 + uBeat * 0.28, 0.0, 1.25);
    vAlpha = reveal * clamp(0.50 + 0.44 * twinkle + vFlash * 0.32, 0.0, 0.98);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float isGold = step(0.5, aGiftRole);
    float giftMaxPx = mix(4.6, 5.2, isGold);
    float maxPx = mix(aAccent > 0.7 ? 10.2 : 4.2, giftMaxPx, uGiftMode);
    float giftBoost = mix(1.26, 1.12, isGold);
    float baseSz = aSize * mix(1.0, giftBoost, uGiftMode) * (0.94 + 0.36 * twinkle + vFlash * 0.35) * uPixelRatio;
    gl_PointSize = reveal > 0.005 ? clamp(baseSz * (23.5 / max(1.0, -mvPos.z)), 1.15, maxPx) : 0.0;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const TREE_SAND_FRAG = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAccent;
  varying float vFlash;
  varying float vGiftMode;
  varying float vGiftRole;

  void main() {
    if (vAlpha < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float isGold = step(0.5, vGiftRole);

    // 盒内悬空翡翠星尘饱满明亮、细密晶莹；金丝棱边与顶面蝴蝶结纤细均匀、角点自然微亮
    float coreSharp = mix(36.0, mix(30.0, 28.0, isGold), vGiftMode);
    float core = exp(-d * d * coreSharp);
    float softHalo = exp(-d * d * 10.5) * (0.14 * (1.0 - isGold) + 0.22 * isGold) * vGiftMode;
    float crossH = exp(-abs(uv.y) * 48.0) * exp(-abs(uv.x) * 6.5);
    float crossV = exp(-abs(uv.x) * 48.0) * exp(-abs(uv.y) * 6.5);
    float rayWeight = mix(smoothstep(0.65, 1.0, vAccent) * (0.3 + 0.7 * vFlash), isGold * 0.12 * vFlash, vGiftMode);
    float rays = (crossH + crossV) * rayWeight;

    float shape = clamp(core + softHalo + rays * 0.92, 0.0, 1.0);
    float whiteMix = mix(
      clamp(core * 0.28 + vFlash * 0.26, 0.0, 0.62),
      mix(clamp(core * 0.10, 0.0, 0.16), clamp(core * 0.16, 0.0, 0.28), isGold),
      vGiftMode
    );
    vec3 col = mix(vColor, vec3(1.0, 0.97, 0.86), whiteMix);
    float giftLum = mix(1.36 + 0.34 * vFlash, 0.78 + 0.20 * vFlash, isGold);
    col *= mix(1.02 + 0.32 * vFlash, giftLum, vGiftMode);
    float giftAlpha = mix(0.76, 0.30, isGold);
    float outAlpha = shape * vAlpha * mix(1.0, giftAlpha, vGiftMode);
    gl_FragColor = vec4(col, outAlpha);
  }
`;

// 2. 树底宽广星尘光池着色器（无同心硬环，中心柔亮自然向四周羽化消散 + 保留音乐三频律动）
export const SEA_VERT = `
  attribute float aRadius;
  attribute float aCrest;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSeaReveal;
  uniform float uPulseR;
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAudioGlow;

  void main() {
    vColor = color;
    vec3 pos = position;
    float ang = atan(pos.z, pos.x);
    float outerSea = smoothstep(5.5, 9.5, aRadius);
    float gentleFloat = sin(aRadius * 0.75 - uTime * 0.9 + aPhase) * 0.07;
    float bassWave = sin(aRadius * 1.25 - uTime * 3.0) * uBass * 0.44 * outerSea;
    float midWave = sin(aRadius * 0.95 - ang * 2.0 - uTime * 2.3) * uMid * 0.28 * outerSea;
    float trebleSpark = sin(aRadius * 2.2 + aPhase + uTime * 4.0) * uTreble * 0.14 * outerSea;
    pos.y += gentleFloat + bassWave + midWave + trebleSpark;

    float revealEdge = uSeaReveal * 28.5;
    float revealed = smoothstep(aRadius - 3.6, aRadius + 0.8, revealEdge);
    float swirlAngle = (1.0 - revealed) * 0.85;
    float cs = cos(swirlAngle), sn = sin(swirlAngle);
    pos.xz = mat2(cs, -sn, sn, cs) * (pos.xz * (0.68 + 0.32 * revealed));
    float wakeGlow = exp(-pow((aRadius - revealEdge) * 0.65, 2.0)) * step(0.02, uSeaReveal) * step(uSeaReveal, 0.99);

    float radialFade = 1.0 - smoothstep(11.0, 26.5, aRadius);
    float centerPool = exp(-aRadius * aRadius * 0.024);
    float pulse = exp(-pow((aRadius - uPulseR) * 0.55, 2.0)) * step(0.1, uPulseR) * step(uPulseR, 27.0);
    float twinkle = 0.58 + 0.42 * sin(uTime * 1.6 + aPhase);
    float audioLift = outerSea * clamp((max(0.0, bassWave) * 0.65 + max(0.0, midWave) * 0.5 + uTreble * 0.35), 0.0, 0.85);
    vAudioGlow = audioLift + centerPool * 0.32;

    vAlpha = revealed * radialFade * clamp((0.26 + 0.58 * aCrest + centerPool * 0.36) * twinkle + pulse * 0.42 + wakeGlow * 0.45 + audioLift * 0.35, 0.0, 0.98);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float sz = (1.25 + aCrest * 1.55 + centerPool * 0.85 + pulse * 1.0 + wakeGlow * 1.1 + audioLift * 1.2) * uPixelRatio;
    gl_PointSize = revealed > 0.01 ? clamp(sz * (23.0 / max(1.0, -mvPos.z)), 1.0, 4.2) : 0.0;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const SEA_FRAG = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAudioGlow;
  void main() {
    if (vAlpha < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 32.0);
    vec3 col = mix(vColor, vec3(1.0), clamp(vAudioGlow * 0.3, 0.0, 0.48)) * (1.06 + vAudioGlow * 0.3);
    gl_FragColor = vec4(col, core * vAlpha);
  }
`;

// 3. 高清 1024px 极锐利光学十字针芒北极星贴图（严格还原参考图顶部极细长十字星芒）
export function createNeedleStarTexture() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2, cy = size / 2;

  // 克制柔和的星核柔晕（绝不发胖模糊）
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 145);
  glow.addColorStop(0, 'rgba(255,255,255,0.98)');
  glow.addColorStop(0.10, 'rgba(255,253,246,0.72)');
  glow.addColorStop(0.28, 'rgba(218,238,255,0.22)');
  glow.addColorStop(0.62, 'rgba(175,215,245,0.04)');
  glow.addColorStop(1, 'rgba(150,205,240,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const drawNeedle = (angle, len, halfW, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.18, `rgba(255,252,244,${alpha * 0.85})`);
    g.addColorStop(0.55, `rgba(225,242,255,${alpha * 0.32})`);
    g.addColorStop(1, 'rgba(200,232,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -halfW);
    ctx.quadraticCurveTo(len * 0.22, -halfW * 0.22, len, 0);
    ctx.quadraticCurveTo(len * 0.22, halfW * 0.22, 0, halfW);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // 参考图同款极细修长竖芒（上直刺夜空、下衔接树尖）与锐利横芒
  drawNeedle(-Math.PI / 2, 485, 6.2, 1.0);  // 上主针芒（最长）
  drawNeedle(Math.PI / 2, 410, 6.0, 0.96);  // 下主针芒
  drawNeedle(0, 445, 5.2, 0.95);            // 右主针芒
  drawNeedle(Math.PI, 445, 5.2, 0.95);      // 左主针芒

  // 4 道极短精致 45° 辅助微芒（仅在中心微微点缀）
  for (let i = 0; i < 4; i++) {
    drawNeedle((i * Math.PI) / 2 + Math.PI / 4, 125, 3.0, 0.56);
  }

  // 极小纯白高光钻心
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
  core.addColorStop(0, 'rgba(255,255,255,1)');
  core.addColorStop(0.45, 'rgba(255,254,248,0.92)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 4. 参考图同款「单条极细书法感流光主丝带」（双层 3D 平滑 TubeGeometry + 渐进生长着色器）
const RIBBON_VERT = `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const RIBBON_FRAG = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uGrow;
  uniform float uOpacity;
  uniform float uCoreBoost;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    float s = vUv.x;
    float reveal = smoothstep(s - 0.015, s + 0.008, uGrow);
    if (reveal < 0.01) discard;
    // 首尾轻盈羽化，避免生硬切口
    float endFade = smoothstep(0.0, 0.04, s) * smoothstep(1.0, 0.965, s);
    float ndotv = abs(dot(normalize(vNormalV), normalize(vViewDir)));
    float profile = pow(ndotv, uCoreBoost);
    // 沿丝带轻快流淌的丝绸光波
    float flow = 0.78 + 0.26 * sin(s * 20.0 - uTime * 3.9);
    float tipSpark = exp(-pow((s - uGrow) * 38.0, 2.0)) * step(uGrow, 0.99);
    vec3 col = mix(uColor, vec3(1.0), clamp(0.45 * profile + tipSpark * 0.55, 0.0, 1.0));
    col *= (1.12 + tipSpark * 0.65) * flow;
    float alpha = reveal * endFade * profile * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createCalligraphicRibbon(root) {
  const group = new THREE.Group();
  root.add(group);

  const pts = [];
  const SAMPLES = 220;
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    // 从树底微光地平线流畅起笔，4.15 圈大弧度优雅外掠盘旋至树顶针尖
    const h = Math.pow(t, 0.96) * 0.995;
    const y = TREE_BASE_Y - 0.08 + h * (TREE_HEIGHT + 0.52);
    const r = ribbonRadiusAt(h);
    const a = t * Math.PI * 2 * RIBBON_TURNS + 0.35;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);

  const coreGeo = new THREE.TubeGeometry(curve, 440, 0.023, 8, false);
  const haloGeo = new THREE.TubeGeometry(curve, 360, 0.082, 8, false);

  const coreMat = new THREE.ShaderMaterial({
    vertexShader: RIBBON_VERT,
    fragmentShader: RIBBON_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color('#fffdf7') },
      uTime: { value: 0 },
      uGrow: { value: 0 },
      uOpacity: { value: 0.96 },
      uCoreBoost: { value: 0.55 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const haloMat = new THREE.ShaderMaterial({
    vertexShader: RIBBON_VERT,
    fragmentShader: RIBBON_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color('#dceeff') },
      uTime: { value: 0 },
      uGrow: { value: 0 },
      uOpacity: { value: 0.24 },
      uCoreBoost: { value: 1.6 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  group.add(new THREE.Mesh(haloGeo, haloMat), new THREE.Mesh(coreGeo, coreMat));

  return {
    group,
    update(time, grow) {
      coreMat.uniforms.uTime.value = time;
      coreMat.uniforms.uGrow.value = grow;
      haloMat.uniforms.uTime.value = time;
      haloMat.uniforms.uGrow.value = grow;
    },
    setTheme(th) {
      coreMat.uniforms.uColor.value.set(th.ribbonColor);
      haloMat.uniforms.uColor.value.set(th.accent);
    },
  };
}

// 5. 树底中央柔光光池与地平线银光（还原参考图底部明亮柔光焦点）
export function createBaseHorizonGlow(root) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256, cy = 256;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 245);
  g.addColorStop(0, 'rgba(255,254,248,0.52)');
  g.addColorStop(0.24, 'rgba(225,240,252,0.28)');
  g.addColorStop(0.55, 'rgba(165,205,235,0.09)');
  g.addColorStop(1, 'rgba(120,175,215,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: 0xeef6fc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = TREE_BASE_Y - 0.14;
  root.add(mesh);

  return {
    mesh,
    update(seaReveal, elapsed) {
      mat.opacity = seaReveal * (0.30 + 0.04 * Math.sin(elapsed * 1.4));
    },
    setTheme(th) {
      mat.color.set(th.ribbonColor);
    },
  };
}
