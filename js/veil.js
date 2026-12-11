// 星钻圣诞树 · 高密碎钻轻纱笼罩、满钻北极星、漫天碎钻星雪与树梢碎钻相框贴图
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, treeRadiusAt } from './config.js?v=22';

// 1. 圣诞树丰盈羽化星尘与柔光星雾（面积均匀采样无中心竖线，让整棵树饱满轻盈）
export function createGossamerVeil(root) {
  const veilGroup = new THREE.Group();
  root.add(veilGroup);

  const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
  const COUNT = 15000;
  const pos = new Float32Array(COUNT * 3);
  const heights = new Float32Array(COUNT);
  const spreads = new Float32Array(COUNT);
  const phases = new Float32Array(COUNT);
  const kinds = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    const h = 1.0 - Math.pow(Math.random(), 0.54);
    const y = TREE_BASE_Y + h * TREE_HEIGHT + (Math.random() - 0.5) * (0.30 + (1 - h) * 0.50);
    const coneR = treeRadiusAt(h);
    const isSoftMist = Math.random() < 0.28;
    // 用 sqrt 面积均匀采样填充树体柔雾，绝不在中心轴形成竖线！
    const u = Math.sqrt(Math.random());
    const spread = Math.pow(Math.random(), 1.45);
    const r = isSoftMist
      ? coneR * u * 0.95
      : coneR * (0.45 + 0.65 * u + spread * 0.45) + spread * (0.35 + (1 - h) * 1.45);
    const a = Math.random() * Math.PI * 2;

    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(a) * r;
    heights[i] = h;
    spreads[i] = isSoftMist ? u * 0.45 : spread;
    phases[i] = Math.random() * Math.PI * 2;
    kinds[i] = isSoftMist ? (0.82 + Math.random() * 0.18) : (Math.random() * 0.78);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aHeight', new THREE.BufferAttribute(heights, 1));
  geo.setAttribute('aSpread', new THREE.BufferAttribute(spreads, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

  const veilMat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute float aHeight;
      attribute float aSpread;
      attribute float aPhase;
      attribute float aKind;
      uniform float uTime;
      uniform float uGrow;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vKind;
      varying float vSpark;
      void main() {
        float rev = smoothstep(aHeight - 0.08, aHeight + 0.05, uGrow);
        vec3 p = position;
        float drift = 0.1 + aSpread * 0.28;
        p.x += sin(uTime * 0.45 + aPhase + aHeight * 4.2) * drift;
        p.y += cos(uTime * 0.36 + aPhase * 1.3) * (drift * 0.65);
        p.z += cos(uTime * 0.45 + aPhase * 0.9 + aHeight * 4.2) * drift;

        float outerFade = pow(1.0 - aSpread, 1.15);
        float tw = 0.52 + 0.48 * sin(uTime * (2.0 + aKind * 2.8) + aPhase);
        float flash = pow(max(0.0, sin(uTime * 3.4 + aPhase * 2.1)), 10.0);
        vKind = aKind;
        vSpark = flash;

        float isMist = step(0.8, aKind);
        float baseAlpha = mix(0.36 + 0.48 * tw + flash * 0.38, 0.068 + 0.052 * tw, isMist);
        vAlpha = rev * outerFade * baseAlpha;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float rawSz = mix(1.42 + 1.55 * tw + flash * 2.1, 6.2 + 4.0 * tw, isMist);
        float maxPx = mix(5.2, 11.5, isMist);
        gl_PointSize = rev > 0.01 ? clamp(rawSz * uPixelRatio * (24.0 / max(1.0, -mv.z)), 1.05, maxPx) : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vAlpha;
      varying float vKind;
      varying float vSpark;
      void main() {
        if (vAlpha < 0.005) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        float isMist = step(0.8, vKind);
        float gemCore = exp(-d * d * 40.0);
        float cH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 7.2);
        float cV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 7.2);
        float gemShape = clamp(gemCore + (cH + cV) * 0.78 * (0.25 + 0.75 * vSpark), 0.0, 1.0);
        float mistShape = pow(1.0 - d * 2.0, 2.3);

        float shape = mix(gemShape, mistShape, isMist);
        // 淡雅柔和的钻光轻纱（降低约 20% 饱和度，闪亮通透）
        vec3 col = mix(mix(uColorB, uColorA, 0.48 + 0.42 * vSpark), uColorA, isMist);
        col = mix(col, vec3(1.0), gemCore * 0.26 * (1.0 - isMist)) * (1.12 + 0.32 * vSpark);
        gl_FragColor = vec4(col, shape * vAlpha);
      }
    `,
    uniforms: {
      uColorA: { value: new THREE.Color('#eef7ff') },
      uColorB: { value: new THREE.Color('#8ac4ff') },
      uTime: { value: 0 },
      uGrow: { value: 0 },
      uPixelRatio: { value: dpr },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
  });

  veilGroup.add(new THREE.Points(geo, veilMat));
  return {
    group: veilGroup,
    update(time, grow) {
      veilMat.uniforms.uTime.value = time;
      veilMat.uniforms.uGrow.value = grow;
    },
    setTheme(th) { veilMat.uniforms.uColorA.value.set(th.ribbonColor); veilMat.uniforms.uColorB.value.set(th.accent); },
  };
}

// 2. 树顶「极锐利高定光学十字针芒北极星」（严格还原参考图顶部极细长十字星芒，零毛绒雪球感）
export function createDiamondPolaris(parent, starTex) {
  const starGroup = new THREE.Group();
  starGroup.position.set(0, TREE_BASE_Y + TREE_HEIGHT + 0.56, 0);
  parent.add(starGroup);

  // 主光学十字长针芒（高清 1024px 细长十字星芒，竖芒直刺天际）
  const mainMat = new THREE.SpriteMaterial({
    map: starTex,
    color: 0xfffef8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mainSprite = new THREE.Sprite(mainMat);
  mainSprite.scale.set(5.4, 5.8, 1);
  starGroup.add(mainSprite);

  // 中心微弱第二层暖白钻芯（叠加增强纯净高光）
  const coreMat = new THREE.SpriteMaterial({
    map: starTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreSprite = new THREE.Sprite(coreMat);
  coreSprite.scale.set(2.1, 2.2, 1);
  starGroup.add(coreSprite);

  return {
    group: starGroup,
    update(time, opacity, scaleMul, camQuat) {
      const breath = 0.94 + 0.06 * Math.sin(time * 2.4);
      mainMat.opacity = opacity * 0.96 * breath;
      coreMat.opacity = opacity * 0.72 * breath;
      starGroup.scale.setScalar(Math.max(0.001, scaleMul));
      starGroup.quaternion.copy(camQuat);
    },
    setTheme(th) {
      mainMat.color.set(th.starTint);
      coreMat.color.set('#ffffff');
    },
  };
}

// 3. 漫天飘落「碎钻星雪」（替代普通圆糊雪花：1600 颗带棱角与旋转十字火彩的细碎钻石飘落）
export function createFallingDiamonds(scene) {
  const COUNT = 900;
  const pos = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  const sizes = new Float32Array(COUNT);
  const phases = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 66;
    pos[i * 3 + 1] = -6 + Math.random() * 36;
    pos[i * 3 + 2] = -24 + Math.random() * 44;
    speeds[i] = 0.55 + Math.random() * 0.95;
    sizes[i] = Math.random() < 0.24 ? (4.8 + Math.random() * 4.4) : (2.2 + Math.random() * 2.6);
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute float aSpeed; attribute float aSize; attribute float aPhase;
      uniform float uTime; uniform float uPixelRatio;
      varying float vGlint; varying float vRot;
      void main() {
        vec3 p = position;
        p.y = mod(position.y - uTime * aSpeed + 6.0, 36.0) - 6.0;
        p.x += sin(uTime * 0.9 + aPhase) * 0.45;
        float tw = 0.4 + 0.6 * sin(uTime * 2.8 + aPhase);
        float glint = pow(max(0.0, sin(uTime * 3.9 + aPhase * 1.8)), 8.0);
        vGlint = clamp(tw * 0.6 + glint * 0.95, 0.25, 1.35);
        vRot = uTime * 0.8 + aPhase;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(aSize * (0.78 + 0.45 * vGlint) * uPixelRatio * (22.0 / max(1.0, -mv.z)), 1.5, 12.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uTint; varying float vGlint; varying float vRot;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv); if (d > 0.5) discard;
        // 旋转的小菱形切面 + 细锐十字火彩，像空中一闪一闪飘落的真碎钻
        float cs = cos(vRot), sn = sin(vRot);
        vec2 ruv = mat2(cs, -sn, sn, cs) * uv;
        float diamond = smoothstep(0.18, 0.04, abs(ruv.x) + abs(ruv.y));
        float cH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 7.0);
        float cV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 7.0);
        float shape = clamp(diamond * 0.85 + (cH + cV) * (0.45 + 0.7 * vGlint), 0.0, 1.0);
        vec3 col = mix(uTint, vec3(1.0), clamp(diamond * 0.3 + vGlint * 0.25, 0.0, 0.6)) * (1.15 + 0.3 * vGlint);
        gl_FragColor = vec4(col, shape * clamp(0.52 + 0.48 * vGlint, 0.0, 0.98));
      }
    `,
    uniforms: { uTint: { value: new THREE.Color('#cceaff') }, uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.35) } },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
  });
  scene.add(new THREE.Points(geo, mat));

  return {
    update(_dt, elapsed) {
      mat.uniforms.uTime.value = elapsed;
    },
    setTheme(th) { mat.uniforms.uTint.value.set(th.accent); },
  };
}

// 4. 树上 19 枚微光小照片的精致碎钻镂空相框贴图（告别实心单调白边）
export function createSparkleFrameTexture() {
  const s = 256, c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  // 细柔发光细边框
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, s - 28, s - 28);
  ctx.strokeStyle = 'rgba(220,242,255,0.38)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, s - 40, s - 40);

  // 沿四边镶嵌密密麻麻小碎钻点 + 四角迷你星芒
  const drawStar = (x, y, r) => {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, rad = i % 2 === 0 ? r : r * 0.26;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  for (let i = 0; i < 10; i++) {
    const p = 18 + (i / 9) * (s - 36);
    [[p, 14], [p, s - 14], [14, p], [s - 14, p]].forEach(([x, y]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(x, y, (i % 2 === 0 ? 3.2 : 2.1), 0, Math.PI * 2); ctx.fill();
    });
  }
  drawStar(14, 14, 13); drawStar(s - 14, 14, 11); drawStar(14, s - 14, 11); drawStar(s - 14, s - 14, 13);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
