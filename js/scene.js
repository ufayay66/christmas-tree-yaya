// 星钻圣诞树 · 慢节奏星海绽开 + 外圈薄纱 + 碎钻北极星 + 360° 照片定位主引擎
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  THEMES, TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R, treeRadiusAt,
  buildTreeSandPositions, buildGalaxySea,
} from './config.js?v=58';
import {
  TREE_SAND_VERT, TREE_SAND_FRAG, SEA_VERT, SEA_FRAG,
  createNeedleStarTexture, createCalligraphicRibbon, createBaseHorizonGlow,
} from './shaders.js?v=58';
import {
  createGossamerVeil, createDiamondPolaris, createFallingDiamonds,
} from './veil.js?v=43';
import { createStarEffects } from './effects.js?v=43';
import { createSantaSystem } from './santa.js?v=46';
import { createAuroraBackdrop } from './auroraBg.js?v=43';

const TREE_COUNT = 34000;
const SEA_COUNT = 22000;
const PHOTO_SIZES = [0.64, 0.38, 0.54, 0.42, 0.60, 0.36, 0.48, 0.58, 0.40, 0.46];

// 开场三幕舒缓节奏参数（总计约 11 秒）
const SEA_DUR = 3.8;      // 银河从漩涡中心慢慢绽开耗时
const LEAD_START = 1.6;   // 银河绽开近半时，领航星从容起飞
const LEAD_DUR = 7.8;     // 领航星优雅缓慢盘旋上升耗时（比之前慢一倍）
const LEAD_END = LEAD_START + LEAD_DUR; // 9.4s 落定树顶

export function createStarlightScene(container, onPhotoClick, onGiftClick) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040b1e');
  scene.fog = new THREE.FogExp2('#040b1e', 0.011);
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.position.set(0, 7.2, 30.2);
  camera.lookAt(0, 2.45, 0);

  const baseDpr = Math.min(window.devicePixelRatio || 1, 1.35);
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(baseDpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(baseDpr);
  composer.addPass(new RenderPass(scene, camera));
  // 半分辨率 Bloom：辉光柔和度完全一致，GPU 填充开销降低约 75%
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5))),
    0.42, 0.38, 0.78
  );
  composer.addPass(bloomPass);

  const auroraBg = createAuroraBackdrop(scene);
  const root = new THREE.Group();
  scene.add(root);

  const starTex = createNeedleStarTexture();
  const effects = createStarEffects(root, scene, starTex);
  const veil = createGossamerVeil(root);
  const polaris = createDiamondPolaris(scene, starTex);
  const diamondSnow = createFallingDiamonds(scene);
  const santa = createSantaSystem(scene, (x, y, z, c, s, u) => effects.emitWorldSparkBurst(x, y, z, c, s, u));
  const dpr = baseDpr;

  // 1. 脚下浩瀚螺旋银河涟漪星海（38000 颗细沙，慢慢旋转绽开）
  const seaData = buildGalaxySea(SEA_COUNT);
  const seaGeo = new THREE.BufferGeometry();
  seaGeo.setAttribute('position', new THREE.BufferAttribute(seaData.positions, 3));
  seaGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SEA_COUNT * 3), 3));
  seaGeo.setAttribute('aRadius', new THREE.BufferAttribute(seaData.radii, 1));
  seaGeo.setAttribute('aCrest', new THREE.BufferAttribute(seaData.crestWeights, 1));
  seaGeo.setAttribute('aPhase', new THREE.BufferAttribute(seaData.phases, 1));
  const seaMat = new THREE.ShaderMaterial({
    vertexShader: SEA_VERT, fragmentShader: SEA_FRAG,
    uniforms: {
      uTime: { value: 0 }, uPixelRatio: { value: dpr },
      uSeaReveal: { value: 0 }, uPulseR: { value: 0 },
      uBass: { value: 0 }, uMid: { value: 0 }, uTreble: { value: 0 },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, vertexColors: true,
  });
  const seaPoints = new THREE.Points(seaGeo, seaMat);
  root.add(seaPoints);

  // 2. 36000 颗极细碎钻树身
  const shapes = buildTreeSandPositions(TREE_COUNT);
  const curPos = new Float32Array(shapes.tree);
  let targetPos = shapes.tree;
  let morphDirty = false;
  const treeGeo = new THREE.BufferGeometry();
  treeGeo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
  treeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TREE_COUNT * 3), 3));
  const treeSizes = Float32Array.from({ length: TREE_COUNT }, (_, i) =>
    shapes.isAccent[i] > 0.7 ? (3.7 + Math.random() * 3.1) : (1.42 + Math.random() * 1.65)
  );
  const treePhases = Float32Array.from({ length: TREE_COUNT }, () => Math.random() * Math.PI * 2);
  treeGeo.setAttribute('aSize', new THREE.BufferAttribute(treeSizes, 1));
  treeGeo.setAttribute('aPhase', new THREE.BufferAttribute(treePhases, 1));
  treeGeo.setAttribute('aBirth', new THREE.BufferAttribute(shapes.births, 1));
  treeGeo.setAttribute('aHeight', new THREE.BufferAttribute(shapes.heights, 1));
  treeGeo.setAttribute('aAccent', new THREE.BufferAttribute(shapes.isAccent, 1));
  treeGeo.setAttribute('aGiftRole', new THREE.BufferAttribute(shapes.giftRoles, 1));

  const treeMat = new THREE.ShaderMaterial({
    vertexShader: TREE_SAND_VERT, fragmentShader: TREE_SAND_FRAG,
    uniforms: {
      uTime: { value: 0 }, uPixelRatio: { value: dpr },
      uGrow: { value: 0 }, uSweep: { value: 0 }, uBeat: { value: 0 },
      uGiftMode: { value: 0 },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, vertexColors: true,
  });
  root.add(new THREE.Points(treeGeo, treeMat));

  // 3. 参考图同款「单条极细书法感流光主丝带」+ 树底中央柔光光池
  const ribbon = createCalligraphicRibbon(root);
  const baseGlow = createBaseHorizonGlow(root);

  // 4. 极简经典拍立得相片吊坠（支持 0 张空相册、文件夹自动扫图、网页随时多选追加）
  const photoGroup = new THREE.Group();
  root.add(photoGroup);
  let photoMeshes = [];
  let photos = [];
  const loader = new THREE.TextureLoader();
  let photosVisible = true;
  let hiddenPhotoIdx = -1;
  let hoveredPhotoIdx = -1;

  const FRAME_ASPECT = 88 / 107;
  function rebuildPhotos(newList) {
    // 清理旧挂件释放显存
    while (photoGroup.children.length) {
      const cg = photoGroup.children[0];
      cg.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
      photoGroup.remove(cg);
    }
    photoMeshes = [];
    photos = Array.isArray(newList) ? newList : [];
    const total = photos.length;
    if (!total) return;

    photos.forEach((item, idx) => {
      const t = total === 1 ? 0.45 : (0.08 + (idx / (total - 1)) * 0.78);
      const y = TREE_BASE_Y + t * TREE_HEIGHT;
      const r = treeRadiusAt(t) + 0.55;
      const angle = idx * 2.39996 + 0.5;
      const baseSize = PHOTO_SIZES[idx % PHOTO_SIZES.length] * (1.12 - t * 0.28);

      const fh = baseSize * 1.28;
      const fw = fh * FRAME_ASPECT;
      const pw = fw * 0.885;
      const ph = pw;
      const boxAsp = pw / ph;

      const cardGroup = new THREE.Group();
      cardGroup.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      cardGroup.scale.setScalar(introTime >= LEAD_END ? 1.0 : 0.001);

      const rimMat = new THREE.MeshBasicMaterial({ color: 0xdcd9d2 });
      const rimMesh = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), rimMat);
      rimMesh.position.z = 0;

      const picMat = new THREE.MeshBasicMaterial({ color: 0xdddddd });
      const picMesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), picMat);
      picMesh.position.set(0, fh * 0.088, 0.008);
      picMesh.userData = { photoIndex: idx, item };
      rimMesh.userData = { photoIndex: idx, item };
      cardGroup.add(rimMesh, picMesh);

      const applyTex = (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image;
        if (img?.width && img?.height) {
          const imgAsp = img.width / img.height;
          if (imgAsp > boxAsp) {
            tex.repeat.set(boxAsp / imgAsp, 1);
            tex.offset.set((1 - boxAsp / imgAsp) / 2, 0);
          } else {
            tex.repeat.set(1, imgAsp / boxAsp);
            tex.offset.set(0, (1 - imgAsp / boxAsp) / 2);
          }
        }
        picMat.color.setRGB(0.92, 0.92, 0.92);
        picMat.map = tex;
        picMat.needsUpdate = true;
      };
      loader.load(item.url, applyTex, undefined, () => {
        if (item.fallbackUrl) loader.load(item.fallbackUrl, applyTex);
      });

      const nebAng = idx * 2.39996, nebR = 6.8 + (idx % 3) * 2.0;
      cardGroup.userData = {
        heightNorm: t,
        tilt: ((idx % 5) - 2) * 0.045,
        treePos: cardGroup.position.clone(),
        nebulaPos: new THREE.Vector3(Math.cos(nebAng) * nebR, -1.5 + t * 9.5, Math.sin(nebAng) * nebR),
      };
      photoGroup.add(cardGroup);
      photoMeshes.push(picMesh, rimMesh);
    });
  }

  // 主题、场景（圣诞树 / 礼物盒）、粒子形态与开场导演状态机
  let activeTheme = 'silver', activeScene = 'tree', activeShape = 'tree', introTime = 0, introLandedBurst = false;
  let morphRate = 3.6;
  const GIFT_CENTER = new THREE.Vector3(0, 1.95, 0);
  const TREETOP_LOCAL = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0);
  const treetopWorld = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0);

  // 礼物盒点击碰撞体（仅在礼物盒闭合态启用，点击即可打开礼物盒散开星云并展现照片）
  const giftHitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 11.4, 9.8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  giftHitMesh.position.set(0, 2.25, 0);
  giftHitMesh.visible = false;
  root.add(giftHitMesh);

  function applyParticleColors(useGiftPalette) {
    const th = THEMES[activeTheme];
    if (!th) return;
    const tc = new THREE.Color();
    const colAttr = treeGeo.attributes.color;
    const bodyCols = th.giftBodyColors || th.treeColors;
    const ribCols = th.giftRibbonColors || th.treeColors;
    const roles = shapes.giftRoles;
    for (let i = 0; i < TREE_COUNT; i++) {
      if (useGiftPalette) {
        const pal = roles[i] > 0.5 ? ribCols : bodyCols;
        tc.set(pal[i % pal.length]);
      } else {
        tc.set(th.treeColors[i % th.treeColors.length]);
      }
      colAttr.setXYZ(i, tc.r, tc.g, tc.b);
    }
    colAttr.needsUpdate = true;
  }

  const GIFT_HERO_ROT_Y = 0.68;  // 经典微俯 3/4 棱角正立面视角（完整展现顶面平伏金丝蝴蝶结与双透光翡翠立面，不自转）
  const GIFT_HERO_ROT_X = 0.20;

  function setGiftRenderStyle(enabled) {
    treeMat.uniforms.uGiftMode.value = enabled ? 1.0 : 0.0;
    const nextBlend = enabled ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (treeMat.blending !== nextBlend) {
      treeMat.blending = nextBlend;
      treeMat.needsUpdate = true;
    }
  }

  function replayIntro() {
    activeScene = 'tree';
    activeShape = 'tree';
    targetPos = shapes.tree;
    morphRate = 3.6;
    morphDirty = false;
    treeGeo.attributes.position.array.set(shapes.tree);
    treeGeo.attributes.position.needsUpdate = true;
    setGiftRenderStyle(false);
    applyParticleColors(false);
    giftHitMesh.visible = false;
    ribbon.group.visible = true;
    baseGlow.mesh.visible = true;
    veil.group.visible = true;
    polaris.group.visible = true;
    introTime = 0;
    introLandedBurst = false;
    treeMat.uniforms.uGrow.value = 0;
    treeMat.uniforms.uSweep.value = 0;
    seaMat.uniforms.uSeaReveal.value = 0;
    seaMat.uniforms.uPulseR.value = 0;
    ribbon.update(0, 0);
    veil.update(0, 0);
    effects.resetTrail();
    photoGroup.children.forEach((cg) => {
      cg.position.copy(cg.userData.treePos);
      cg.scale.setScalar(0.001);
    });
  }

  // 进入礼物盒场景：粒子从漫天星尘优雅聚合成 3D 璀璨礼物盒，回忆照片藏于盒中静待开启
  function enterGiftScene(coalesce = true) {
    activeScene = 'gift';
    activeShape = 'gift';
    targetPos = shapes.gift;
    morphRate = coalesce ? 2.55 : 3.6;
    morphDirty = true;
    ribbon.group.visible = false;
    baseGlow.mesh.visible = false;
    veil.group.visible = false;
    polaris.group.visible = false;
    giftHitMesh.visible = true;
    introTime = LEAD_END + 1.5;
    introLandedBurst = true;
    treeMat.uniforms.uGrow.value = 1.0;
    seaMat.uniforms.uSeaReveal.value = 1.0;
    effects.updateLeadStar(1, false, 0, false);
    setGiftRenderStyle(true);
    applyParticleColors(true);

    // 固定朝向参考图同款正前方微露左侧面的优雅视角，不自转
    ctrl.targetRotY = GIFT_HERO_ROT_Y;
    ctrl.targetRotX = GIFT_HERO_ROT_X;

    if (coalesce) {
      const posArr = treeGeo.attributes.position.array;
      const neb = shapes.nebula;
      for (let i = 0; i < posArr.length; i++) {
        posArr[i] = neb[i] * 1.18;
      }
      treeGeo.attributes.position.needsUpdate = true;
      ctrl.rotY = GIFT_HERO_ROT_Y;
      ctrl.rotX = GIFT_HERO_ROT_X;
      effects.emitSparkBurst(0, 2.05, 0, 56, 1.4, 0.25);
    }
  }

  // 点击礼物盒或五指张开：礼物盒爆裂绽放为漫天星云，回忆照片从盒心飞涌而出
  function openGiftBox() {
    if (activeShape !== 'gift') return false;
    activeScene = 'gift';
    activeShape = 'nebula';
    targetPos = shapes.nebula;
    morphRate = 3.8;
    morphDirty = true;
    giftHitMesh.visible = false;
    setGiftRenderStyle(false);
    effects.emitSparkBurst(0, 2.05, 0, 110, 2.25, 0.55);
    return true;
  }

  // 礼物模式下握拳：漫天星云与照片重新聚拢收合回 3D 礼物盒并归位默认正视角
  function closeGiftBox() {
    activeScene = 'gift';
    activeShape = 'gift';
    targetPos = shapes.gift;
    morphRate = 3.4;
    morphDirty = true;
    giftHitMesh.visible = true;
    ctrl.targetRotY = GIFT_HERO_ROT_Y;
    ctrl.targetRotX = GIFT_HERO_ROT_X;
    setGiftRenderStyle(true);
    applyParticleColors(true);
  }

  function setTheme(key) {
    if (!THEMES[key]) return;
    activeTheme = key;
    const th = THEMES[key];
    document.documentElement.style.setProperty('--bg-top', th.bgTop);
    document.documentElement.style.setProperty('--bg-mid', th.bgMid);
    document.documentElement.style.setProperty('--bg-bot', th.bgBot);
    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--title-glow', th.titleGlow);
    const arcStop = document.getElementById('arcStopMid');
    if (arcStop) arcStop.setAttribute('stop-color', th.accent);
    scene.background.set(th.sceneBg);
    scene.fog.color.set(th.sceneBg);

    ribbon.setTheme(th);
    baseGlow.setTheme(th);
    veil.setTheme(th);
    polaris.setTheme(th);
    diamondSnow.setTheme(th);
    santa.setTheme(th, key);
    effects.setEffectTheme(key, th);

    applyParticleColors(activeScene === 'gift');

    const tc = new THREE.Color();
    const cDeep = new THREE.Color(th.seaDeep), cMid = new THREE.Color(th.seaMid), cCrest = new THREE.Color(th.seaCrest);
    const seaCol = seaGeo.attributes.color;
    for (let i = 0; i < SEA_COUNT; i++) {
      const w = seaData.crestWeights[i];
      if (w < 0.55) tc.copy(cDeep).lerp(cMid, w / 0.55);
      else tc.copy(cMid).lerp(cCrest, (w - 0.55) / 0.45);
      seaCol.setXYZ(i, tc.r, tc.g, tc.b);
    }
    seaCol.needsUpdate = true;
  }

  function setShape(key) {
    if (!shapes[key]) return;
    if (key === 'gift') {
      const shouldCoalesce = activeScene !== 'gift';
      enterGiftScene(shouldCoalesce);
      return;
    }
    if (key === 'tree') {
      const wasGift = activeScene === 'gift';
      activeScene = 'tree';
      if (wasGift) applyParticleColors(false);
    }
    setGiftRenderStyle(false);
    activeShape = key;
    targetPos = shapes[key];
    morphRate = 3.6;
    morphDirty = true;
    const isTree = key === 'tree';
    ribbon.group.visible = isTree;
    baseGlow.mesh.visible = isTree;
    veil.group.visible = isTree;
    polaris.group.visible = isTree;
    giftHitMesh.visible = false;
    if (!isTree && introTime < LEAD_END) {
      introTime = LEAD_END + 1.5;
      treeMat.uniforms.uGrow.value = 1;
      seaMat.uniforms.uSeaReveal.value = 1;
      effects.updateLeadStar(1, false, 0, false);
    }
  }

  function setPhotosVisible(v) { photosVisible = v; photoGroup.visible = v; }
  function setPhotoHiddenIndex(idx) { hiddenPhotoIdx = idx; }
  function setHoveredPhotoIndex(idx) { hoveredPhotoIdx = idx; }

  // 算出树上第 idx 张照片在屏幕中心坐标系下的实时偏移像素（供 360° 旋飞出入使用）
  const projVec = new THREE.Vector3();
  function getPhotoScreenOffset(idx) {
    const cg = photoGroup.children[idx];
    if (!cg) return { dx: 0, dy: 80 };
    root.updateMatrixWorld();
    cg.getWorldPosition(projVec);
    projVec.project(camera);
    return {
      dx: projVec.x * (window.innerWidth * 0.5),
      dy: -projVec.y * (window.innerHeight * 0.5),
    };
  }

  // 根据手势归一化屏幕坐标 (0..1, 0..1)，找出距离手指最近的可见树上拍立得（直接复用已渲染的世界矩阵，零额外开销）
  function findNearestPhotoAtScreen(normX, normY, maxRadiusPx = 150) {
    if (!photosVisible || !photoGroup.children.length) return null;
    const w = window.innerWidth, h = window.innerHeight;
    const px = normX * w, py = normY * h;
    let best = null;
    let bestDist = Infinity;
    photoGroup.children.forEach((cg, idx) => {
      if (idx === hiddenPhotoIdx || cg.scale.x < 0.05) return;
      cg.getWorldPosition(projVec);
      projVec.project(camera);
      if (projVec.z > 1) return;
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      const d = Math.hypot(sx - px, sy - py);
      if (d < bestDist) {
        bestDist = d;
        best = { index: idx, screenX: sx, screenY: sy, dist: d, withinSnap: d <= maxRadiusPx };
      }
    });
    return best;
  }

  setTheme('silver');
  replayIntro();

  const ctrl = {
    rotY: 0, rotX: 0.02, targetRotY: 0, targetRotX: 0.02,
    zoom: 30.2, targetZoom: 30.2, autoSpin: true,
    beat: 0, bass: 0, mid: 0, treble: 0,
  };
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  function hitTestPhoto(clientX, clientY) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // 礼物盒闭合态：点击礼物盒本体直接打开，散开星云并展现回忆照片
    if (activeShape === 'gift' && giftHitMesh.visible) {
      const giftHits = raycaster.intersectObject(giftHitMesh, false);
      if (giftHits.length) {
        onGiftClick?.();
        return true;
      }
      return false;
    }

    if (!photosVisible) return false;
    const hits = raycaster.intersectObjects(photoMeshes, false);
    if (hits.length && hits[0].object.userData.photoIndex !== undefined) {
      onPhotoClick(hits[0].object.userData.photoIndex);
      return true;
    }
    return false;
  }

  function setGesturePerfMode(active) {
    const nextDpr = active ? 1.0 : baseDpr;
    renderer.setPixelRatio(nextDpr);
    composer.setPixelRatio(nextDpr);
    treeMat.uniforms.uPixelRatio.value = nextDpr;
    seaMat.uniforms.uPixelRatio.value = nextDpr;
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
    bloomPass.setSize(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5)));
    auroraBg.resize(window.innerWidth, window.innerHeight);
  });

  const invRootQuat = new THREE.Quaternion();
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) {
      clock.getDelta();
      return;
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    introTime += dt;

    treeMat.uniforms.uTime.value = elapsed;
    treeMat.uniforms.uBeat.value = ctrl.beat;
    seaMat.uniforms.uTime.value = elapsed;
    seaMat.uniforms.uBass.value = ctrl.bass;
    seaMat.uniforms.uMid.value = ctrl.mid;
    seaMat.uniforms.uTreble.value = ctrl.treble;

    // 1. 银河星海从容旋转绽开（0 ~ 3.8s）
    const seaRaw = Math.min(1, introTime / SEA_DUR);
    seaMat.uniforms.uSeaReveal.value = seaRaw * seaRaw * (3 - 2 * seaRaw);

    // 2. 领航星优雅缓慢螺旋上升（1.6s ~ 9.4s）→ 落定树顶碎钻北极星绽放
    let grow = 0, starOpacity = 0, starScale = 0.001;
    if (introTime < LEAD_START) {
      const pre = Math.max(0, (introTime - 0.8) / (LEAD_START - 0.8));
      effects.updateLeadStar(0, pre > 0.01, pre, pre > 0.5 && Math.random() < 0.35);
    } else if (introTime < LEAD_END) {
      const p = (introTime - LEAD_START) / LEAD_DUR;
      grow = 0.25 * p + 0.75 * (0.5 - 0.5 * Math.cos(p * Math.PI));
      treeMat.uniforms.uGrow.value = grow;
      effects.updateLeadStar(grow, true, 1.0, true);
    } else {
      grow = 1.0;
      treeMat.uniforms.uGrow.value = 1.0;
      const after = introTime - LEAD_END;
      if (!introLandedBurst && activeShape === 'tree') {
        introLandedBurst = true;
        effects.emitSparkBurst(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0, 95, 1.65, 0.3);
        effects.triggerFireworkShow(5.2);
      }
      const leadFade = Math.max(0, 1 - after / 0.65);
      effects.updateLeadStar(1.0, leadFade > 0.01, leadFade, false);
      const pop = Math.min(1, after / 0.85);
      const easeOut = 1 - Math.pow(1 - pop, 3);
      starOpacity = easeOut;
      starScale = easeOut * (1.0 + 0.05 * Math.sin(elapsed * 2.3) + ctrl.beat * 0.16);
      treeMat.uniforms.uSweep.value = Math.min(1.2, after * 0.75);
      seaMat.uniforms.uPulseR.value = Math.min(28, after * 14.0);
    }

    // 圣诞树与星云缓缓优雅自转；礼物盒闭合态保持默认经典正面不自转
    if (ctrl.autoSpin && activeShape !== 'gift') {
      ctrl.targetRotY += dt * (introTime < LEAD_END ? 0.12 : 0.16);
    }
    ctrl.rotY += (ctrl.targetRotY - ctrl.rotY) * 0.08;
    ctrl.rotX += (ctrl.targetRotX - ctrl.rotX) * 0.08;
    ctrl.zoom += (ctrl.targetZoom - ctrl.zoom) * 0.08;
    root.rotation.set(ctrl.rotX, ctrl.rotY, 0);
    seaPoints.rotation.y = elapsed * 0.032;
    camera.position.z = ctrl.zoom;
    camera.position.y = 7.2 * (ctrl.zoom / 30.2);
    camera.lookAt(0, 2.45, 0);

    treetopWorld.copy(TREETOP_LOCAL).applyEuler(root.rotation);
    ribbon.update(elapsed, grow);
    baseGlow.update(seaMat.uniforms.uSeaReveal.value, elapsed);
    veil.update(elapsed, grow);
    polaris.group.position.copy(treetopWorld);
    polaris.update(elapsed, starOpacity, starScale, camera.quaternion);

    invRootQuat.copy(root.quaternion).invert();

    const speed = Math.min(1, dt * morphRate);
    if (morphDirty) {
      const posArr = treeGeo.attributes.position.array;
      let maxDiff = 0;
      for (let i = 0; i < posArr.length; i++) {
        const diff = targetPos[i] - posArr[i];
        const ad = diff < 0 ? -diff : diff;
        if (ad > maxDiff) maxDiff = ad;
        posArr[i] += diff * speed;
      }
      if (maxDiff < 0.008) {
        posArr.set(targetPos);
        morphDirty = false;
      }
      treeGeo.attributes.position.needsUpdate = true;
    }

    const isGiftClosed = activeShape === 'gift';
    const targetPhotoScale = activeShape === 'tree' ? 1.0 : 2.15;
    photoGroup.children.forEach((cg, idx) => {
      const dst = isGiftClosed ? GIFT_CENTER : (activeShape === 'tree' ? cg.userData.treePos : cg.userData.nebulaPos);
      cg.position.lerp(dst, Math.min(1, dt * 3.8));
      if (!isGiftClosed) cg.position.y += Math.sin(elapsed * 1.3 + idx) * 0.0016;
      const shouldShow = !isGiftClosed && grow >= cg.userData.heightNorm && idx !== hiddenPhotoIdx;
      const hoverBoost = idx === hoveredPhotoIdx ? 1.32 : 1.0;
      const goal = shouldShow ? targetPhotoScale * hoverBoost : 0.001;
      cg.scale.setScalar(THREE.MathUtils.lerp(cg.scale.x, goal, Math.min(1, dt * 8.0)));
      cg.quaternion.copy(invRootQuat).multiply(camera.quaternion);
      cg.rotateZ(cg.userData.tilt + Math.sin(elapsed * 1.1 + idx) * 0.03);
    });

    auroraBg.update(elapsed, ctrl.rotY);
    diamondSnow.update(dt, elapsed);
    santa.update(dt, elapsed);
    effects.updateTransients(dt, elapsed, camera.quaternion);
    composer.render();
  }
  animate();

  const wandVec = new THREE.Vector3();
  const wandDir = new THREE.Vector3();
  function emitWandAtScreen(normX, normY) {
    wandVec.set(normX * 2 - 1, -(normY * 2 - 1), 0.5).unproject(camera);
    wandDir.copy(wandVec).sub(camera.position).normalize();
    const targetZ = 5.5;
    const dist = (targetZ - camera.position.z) / (wandDir.z || -1);
    if (dist > 1 && dist < 80) {
      effects.emitWandSpark(
        camera.position.x + wandDir.x * dist,
        camera.position.y + wandDir.y * dist,
        targetZ
      );
    }
  }

  return {
    setTheme, setShape, enterGiftScene, openGiftBox, closeGiftBox,
    setPhotosVisible, setPhotoHiddenIndex, setHoveredPhotoIndex,
    setGesturePerfMode, getPhotoScreenOffset, findNearestPhotoAtScreen, replayIntro, rebuildPhotos,
    triggerDiamondRain: () => effects.triggerDiamondRain(8.0),
    triggerAuroraRise: () => effects.triggerAuroraRise(7.5),
    emitWandAtScreen,
    emitCelebrationBurst: () => effects.emitSparkBurst(0, activeScene === 'gift' ? 1.95 : TREE_BASE_Y + TREE_HEIGHT + 0.45, 0, 72, 1.5, 0.35),
    triggerSanta: () => santa.launchSanta(),
    spawnFirework: () => effects.spawnFirework(),
    launchWishStar: () => effects.launchWishStar(activeTheme),
    launchBlessingFirework: (text) => effects.launchBlessingFirework(text, 6.0),
    hitTestPhoto, ctrl,
    get activeTheme() { return activeTheme; },
    get activeScene() { return activeScene; },
    get activeShape() { return activeShape; },
    get photos() { return photos; },
  };
}
