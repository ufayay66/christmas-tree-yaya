// 星钻圣诞树 · 四大珠宝色盘、高密极细星沙与银河涟漪星海坐标生成器

export const TREE_BASE_Y = -5.6;
export const TREE_HEIGHT = 16.4;
export const TREE_BASE_R = 7.4;
export const RIBBON_TURNS = 4.15;

// 优雅内凹高定圣诞树轮廓曲线（顶部纤细如尖塔，中段优雅收腰，底部轻盈舒展）
export function treeRadiusAt(h) {
  const u = Math.max(0, Math.min(1, 1 - h));
  return Math.pow(u, 1.50) * TREE_BASE_R + 0.05;
}

// 外掠树身的流光丝带半径曲线（与蓬松星尘自然交织、在拐点优雅轻掠树身外缘）
export function ribbonRadiusAt(h) {
  const u = Math.max(0, Math.min(1, 1 - h));
  return Math.pow(u, 1.44) * (TREE_BASE_R * 1.08) + 0.04;
}

export const THEMES = {
  silver: {
    name: '星海银钻',
    sceneBg: '#030a14',
    bgTop: '#030816',
    bgMid: '#091834',
    bgBot: '#020610',
    accent: '#cce6f8',
    titleGlow: 'rgba(190, 224, 248, 0.52)',
    // 参考图同款高定铂银珍珠白 + 极淡香槟冷银微光
    treeColors: ['#ffffff', '#f2f7fc', '#dfe9f2', '#f7f3eb', '#c8dceb', '#eaf2f8', '#ffffff'],
    seaCrest: '#f6f9fc',
    seaMid: '#a9c5dc',
    seaDeep: '#335473',
    ribbonColor: '#fffdf7',
    starTint: '#fffef9',
    photoRim: '#cfe6f7',
    // 饱满通透的悬空翡翠绿星尘 + 温润香槟金丝棱边与蝴蝶结
    giftBodyColors: ['#09b874', '#16dc8f', '#068f58', '#2ef5a8', '#0ec780', '#48fab6'],
    giftRibbonColors: ['#ffeab0', '#ffd870', '#f2c14e', '#fff4d4', '#f7cf68'],
  },
  champagne: {
    name: '香槟金钻',
    sceneBg: '#0b0906',
    bgTop: '#090704',
    bgMid: '#1c150c',
    bgBot: '#050402',
    accent: '#ffe394',
    titleGlow: 'rgba(255, 222, 128, 0.58)',
    // 饱和度调柔约 20%：高级轻奢淡香槟金钻，亮而不艳
    treeColors: ['#ffecb3', '#ffd97d', '#ffe59e', '#f2c86b', '#fff5d6', '#fad887', '#ffe8a8'],
    seaCrest: '#fff0bd',
    seaMid: '#e8bf68',
    seaDeep: '#664a1c',
    ribbonColor: '#ffefc2',
    starTint: '#ffe8a3',
    photoRim: '#ffe394',
    giftBodyColors: ['#e8bf68', '#f5d27e', '#d6a850', '#ffe399', '#cfa048'],
    giftRibbonColors: ['#ffffff', '#fff7dc', '#ffe9a6', '#fff2c4'],
  },
  rose: {
    name: '玫瑰粉钻',
    sceneBg: '#140811',
    bgTop: '#12070f',
    bgMid: '#260f21',
    bgBot: '#090308',
    accent: '#ffa3ce',
    titleGlow: 'rgba(255, 148, 202, 0.60)',
    // 饱和度调柔约 20%：柔嫩通透的樱花玫瑰粉钻，闪亮清雅
    treeColors: ['#ffa3cf', '#ff80ba', '#ffc2e0', '#ff91c5', '#ffe2f0', '#f78abf', '#ffb5d9'],
    seaCrest: '#ffcce5',
    seaMid: '#f282b8',
    seaDeep: '#6e244c',
    ribbonColor: '#ffc2e0',
    starTint: '#ffb5d9',
    photoRim: '#ffa3ce',
    giftBodyColors: ['#f282b8', '#ffa3cf', '#e067a2', '#ffc2e0', '#f78abf'],
    giftRibbonColors: ['#fff5d6', '#ffe494', '#ffffff', '#ffd97d'],
  },
  emerald: {
    name: '祖母绿夜',
    sceneBg: '#04110c',
    bgTop: '#030e0a',
    bgMid: '#08241a',
    bgBot: '#020705',
    accent: '#82f5c7',
    titleGlow: 'rgba(105, 240, 186, 0.58)',
    // 饱和度调柔约 20%：冰翠通透薄荷祖母绿钻
    treeColors: ['#7ef5c5', '#52e0a7', '#adffde', '#42d198', '#d6ffed', '#ffeba6', '#6eebba'],
    seaCrest: '#bdffe4',
    seaMid: '#4ed19c',
    seaDeep: '#15543c',
    ribbonColor: '#bdffe4',
    starTint: '#a3ffd9',
    photoRim: '#82f5c7',
    // 饱满通透的悬空翡翠绿星尘 + 温润香槟金丝棱边与蝴蝶结
    giftBodyColors: ['#09b874', '#16dc8f', '#068f58', '#2ef5a8', '#0ec780', '#48fab6'],
    giftRibbonColors: ['#ffeab0', '#ffd870', '#f2c14e', '#fff4d4', '#f7cf68'],
  },
};

export const PHOTO_COUNT = 19;

export function getPhotoList() {
  const list = [];
  for (let i = 1; i <= PHOTO_COUNT; i++) {
    list.push({
      id: `photo-${i}`,
      index: i,
      title: `回忆 #${i}`,
      url: `./photos/(${i}).jpg`,
      fallbackUrl: `./photos/(${i}).png`,
    });
  }
  return list;
}

// 生成 34000 颗微米级星尘的目标形态（圣诞树 / 璀璨礼物盒 / 散落星云）
export function buildTreeSandPositions(count) {
  const tree = new Float32Array(count * 3);
  const gift = new Float32Array(count * 3);
  const giftRoles = new Float32Array(count); // 0 = 透光星钻盒身, 1 = 鎏金棱边/十字丝带/立体蝴蝶结
  const ring = new Float32Array(count * 3);
  const galaxy = new Float32Array(count * 3);
  const nebula = new Float32Array(count * 3);
  const births = new Float32Array(count);
  const heights = new Float32Array(count);
  const isAccent = new Float32Array(count);

  const ribbonDustCount = Math.floor(count * 0.16);
  const bodyFillCount = Math.floor(count * 0.54);

  // 3D 悬空翡翠晶核礼物盒几何参数（标准正方体金丝外框 + 内缩悬空翡翠星尘核心 + 盒顶优雅轻伏金丝蝴蝶结）
  const GHX = 3.70, GHY = 3.70, GHZ = 3.70, GCY = 2.05;
  const giftCoreEnd = Math.floor(count * 0.38);     // 38%：盒心悬空饱满翡翠星云核（与外框保持清晰呼吸间距）
  const giftInnerWallEnd = Math.floor(count * 0.62); // 24%：内缩悬空微透翡翠六面柔雾（不紧贴金丝外框）
  const giftEdgeEnd = Math.floor(count * 0.865);    // 24.5%：12 条极细锐利鎏金光丝棱边（三边自然交汇成柔和角点，无夸张白球）
  const CUBE_EDGES = [
    [-1, -1, -1, 1, -1, -1], [-1, 1, -1, 1, 1, -1], [-1, -1, 1, 1, -1, 1], [-1, 1, 1, 1, 1, 1],
    [-1, -1, -1, -1, 1, -1], [1, -1, -1, 1, 1, -1], [-1, -1, 1, -1, 1, 1], [1, -1, 1, 1, 1, 1],
    [-1, -1, -1, -1, -1, 1], [1, -1, -1, 1, -1, 1], [-1, 1, -1, -1, 1, 1], [1, 1, -1, 1, 1, 1],
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let h, rTree, angleTree;

    if (i < ribbonDustCount) {
      // 16%：轻柔附着在 4.15 圈流光丝带周围的星尘微芒
      const s = Math.pow(Math.random(), 0.72);
      h = s * 0.99;
      const rr = ribbonRadiusAt(h);
      angleTree = h * Math.PI * 2 * RIBBON_TURNS + 0.35 + (Math.random() - 0.5) * 0.48;
      const spread = (Math.random() - 0.5) * (0.42 + (1 - h) * 1.15);
      rTree = Math.max(0.08, rr + spread);
      isAccent[i] = Math.random() < 0.18 ? 0.96 : 0.32;
    } else if (i < ribbonDustCount + bodyFillCount) {
      // 54%：丰盈饱满的树身星尘主体（面积均匀 sqrt 采样 + 微偏外盈，彻底消除中心竖线！）
      h = 1.0 - Math.pow(Math.random(), 0.54);
      const coneR = treeRadiusAt(h);
      const radial = Math.pow(Math.random(), 0.44);
      rTree = coneR * radial * (0.86 + Math.random() * 0.20);
      angleTree = Math.random() * Math.PI * 2;
      isAccent[i] = Math.random() < 0.065 ? 0.94 : 0.22;
    } else {
      // 30%：外围蓬松羽化星尘（柔和漫过丝带外缘，呈现丰盈轻盈的空气感）
      h = 1.0 - Math.pow(Math.random(), 0.50);
      const coneR = treeRadiusAt(h);
      const radial = Math.pow(Math.random(), 0.38) * (0.78 + Math.random() * 0.52);
      rTree = coneR * radial;
      angleTree = Math.random() * Math.PI * 2;
      isAccent[i] = Math.random() < 0.05 ? 0.92 : 0.12;
    }

    const yJitter = (Math.random() - 0.5) * (0.16 + (1 - h) * 0.42);
    const yTree = TREE_BASE_Y + h * TREE_HEIGHT + yJitter;
    tree[i3] = Math.cos(angleTree) * rTree;
    tree[i3 + 1] = yTree;
    tree[i3 + 2] = Math.sin(angleTree) * rTree;
    heights[i] = h;
    births[i] = Math.max(0.0, Math.min(0.99, h + (Math.random() - 0.5) * 0.045));

    // 2. 璀璨星环：双层倾斜土星钻环 + 星核
    if (i < count * 0.16) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const rc = 0.9 + 1.8 * Math.cbrt(Math.random());
      ring[i3] = rc * Math.sin(v) * Math.cos(u);
      ring[i3 + 1] = rc * Math.cos(v) + 1.8;
      ring[i3 + 2] = rc * Math.sin(v) * Math.sin(u);
    } else {
      const a = Math.random() * Math.PI * 2;
      const band = Math.random() < 0.52 ? (4.8 + Math.random() * 2.2) : (7.6 + Math.random() * 2.8);
      const thick = (Math.random() - 0.5) * 0.45;
      const tilt = 0.42;
      const rx = Math.cos(a) * band;
      const rz = Math.sin(a) * band;
      ring[i3] = rx;
      ring[i3 + 1] = thick * Math.cos(tilt) - rz * Math.sin(tilt) + 1.8;
      ring[i3 + 2] = thick * Math.sin(tilt) + rz * Math.cos(tilt);
    }

    // 3. 银河漩涡：四悬臂星系
    const arm = i % 4;
    const radG = 0.6 + Math.pow(Math.random(), 0.72) * 11.2;
    const spin = radG * 0.58 + (arm * Math.PI) / 2;
    const sc = 0.3 + radG * 0.12;
    galaxy[i3] = Math.cos(spin) * radG + (Math.random() - 0.5) * sc;
    galaxy[i3 + 1] = (Math.random() - 0.5) * (1.7 * Math.exp(-radG * 0.22) + 0.28) + 1.5;
    galaxy[i3 + 2] = Math.sin(spin) * radG + (Math.random() - 0.5) * sc;

    // 4. 散落星云：悬浮璀璨穹顶
    const uN = Math.random() * Math.PI * 2;
    const vN = Math.acos(2 * Math.random() - 1);
    const rN = 3.5 + Math.pow(Math.random(), 0.68) * 9.5;
    nebula[i3] = rN * Math.sin(vN) * Math.cos(uN);
    nebula[i3 + 1] = rN * Math.cos(vN) * 0.78 + 1.8;
    nebula[i3 + 2] = rN * Math.sin(vN) * Math.sin(uN);

    // 5. 星钻悬空水晶礼物盒：内缩悬空翡翠星尘核心 + 极细锐利鎏金外框 + 8 个星芒顶点 + 盒顶伏贴优雅金丝蝴蝶结
    if (i < giftCoreEnd) {
      // 34%：悬空于金丝外框内部的翡翠绿立体星云体（四周向内留出约 14% 呼吸悬空间隙，越靠近中心越浓郁）
      giftRoles[i] = 0;
      const sx = Math.random() < 0.5 ? 1 : -1;
      const sy = Math.random() < 0.5 ? 1 : -1;
      const sz = Math.random() < 0.5 ? 1 : -1;
      // 幂次采样让翡翠星尘在盒心温柔凝聚、向四周柔和羽化悬空
      const rx = Math.pow(Math.random(), 0.76) * 0.84;
      const ry = Math.pow(Math.random(), 0.76) * 0.84;
      const rz = Math.pow(Math.random(), 0.76) * 0.84;
      gift[i3] = sx * rx * GHX;
      gift[i3 + 1] = sy * ry * GHY + GCY;
      gift[i3 + 2] = sz * rz * GHZ;
    } else if (i < giftInnerWallEnd) {
      // 22%：内缩悬空的半透翡翠星尘内壁（位于 0.88~0.94 处，与 1.0 金丝外框之间形成高级悬浮通透感）
      giftRoles[i] = 0;
      const face = i % 6;
      // 边缘轻微收缩，让内壁颗粒不死贴金丝边框
      const uF = (Math.random() * 2 - 1) * 0.91;
      const vF = (Math.random() * 2 - 1) * 0.91;
      const inset = 0.905 + (Math.random() - 0.5) * 0.06;
      let gx, gy, gz;
      if (face === 0) { gx = uF * GHX; gy = vF * GHY; gz = inset * GHZ; }
      else if (face === 1) { gx = uF * GHX; gy = vF * GHY; gz = -inset * GHZ; }
      else if (face === 2) { gx = inset * GHX; gy = vF * GHY; gz = uF * GHZ; }
      else if (face === 3) { gx = -inset * GHX; gy = vF * GHY; gz = uF * GHZ; }
      else if (face === 4) { gx = uF * GHX; gy = inset * GHY; gz = vF * GHZ; }
      else { gx = uF * GHX; gy = -inset * GHY; gz = vF * GHZ; }
      gift[i3] = gx;
      gift[i3 + 1] = gy + GCY;
      gift[i3 + 2] = gz;
    } else if (i < giftEdgeEnd) {
      // 24.5%：12 条极细锐利鎏金光丝棱边（85% 紧束成纤细金线 + 15% 微弱外溢金粉星雾，顶点由三条棱边自然交汇微亮）
      giftRoles[i] = 1;
      const e = CUBE_EDGES[i % 12];
      const tE = Math.random();
      const jitter = Math.random() < 0.85 ? 0.065 : 0.18;
      gift[i3] = (e[0] + (e[3] - e[0]) * tE) * GHX + (Math.random() - 0.5) * jitter;
      gift[i3 + 1] = (e[1] + (e[4] - e[1]) * tE) * GHY + GCY + (Math.random() - 0.5) * jitter;
      gift[i3 + 2] = (e[2] + (e[5] - e[2]) * tE) * GHZ + (Math.random() - 0.5) * jitter;
    } else {
      // 13.5%：盒顶真实立体丝绸金丝蝴蝶结（饱满水滴形镂空双耳 + 精致丝结 + 盒顶微垂短丝带尾）
      giftRoles[i] = 1;
      const topY = GCY + GHY + 0.04;
      const yaw = 0.68; // 抵消立方体默认 rotY=+0.68，让蝴蝶结双耳正对视角左右对称舒展
      const csY = Math.cos(yaw), snY = Math.sin(yaw);
      const part = Math.random();

      let lx, ly, lz;
      if (part < 0.78) {
        // 饱满立体的左右水滴形丝绸蝴蝶结双环（中心收束、外缘舒展宽幅丝带、环心清晰镂空）
        const side = Math.random() < 0.5 ? 1 : -1;
        const t = Math.random() * Math.PI * 2;
        const r = Math.sin(t * 0.5); // 0(结心) -> 1(耳尖) -> 0(结心)
        const u = side * (2.45 * Math.pow(r, 0.85));
        const vRaw = 0.14 + 0.90 * r + 0.60 * Math.sin(t) * r; // 上拱至 ~1.22、下腹回落至 ~0.35，环心通透镂空
        // 丝带宽度在结心收紧、在耳翼自然展宽，呈现真实缎带立体感
        const ribStrip = (Math.random() - 0.5) * (0.24 + 0.62 * r);
        const zRaw = ribStrip - 0.24 * r * r;
        // 微微后仰约 22°，在微俯 3/4 视角下最自然优雅
        const tilt = 0.36;
        const csT = Math.cos(tilt), snT = Math.sin(tilt);
        lx = u + (Math.random() - 0.5) * 0.09;
        ly = vRaw * csT - zRaw * snT + (Math.random() - 0.5) * 0.08;
        lz = vRaw * snT + zRaw * csT + (Math.random() - 0.5) * 0.08;
      } else if (part < 0.88) {
        // 精致收束的中心缎带结
        const a = Math.random() * Math.PI * 2;
        const b = Math.acos(2 * Math.random() - 1);
        const rad = Math.cbrt(Math.random());
        lx = rad * Math.sin(b) * Math.cos(a) * 0.36;
        ly = 0.22 + rad * Math.cos(b) * 0.24;
        lz = rad * Math.sin(b) * Math.sin(a) * 0.34;
      } else {
        // 盒顶向前轻柔舒展的两条短丝带尾
        const side = Math.random() < 0.5 ? 1 : -1;
        const u = Math.random();
        const stripW = (Math.random() - 0.5) * (0.20 + 0.26 * u);
        lx = side * (0.28 + u * 1.45) + stripW * 0.45;
        ly = 0.06 + Math.sin(u * Math.PI) * 0.16 + (Math.random() - 0.5) * 0.05;
        lz = 0.22 + u * 1.35 + stripW * 0.65;
      }

      gift[i3] = lx * csY - lz * snY;
      gift[i3 + 1] = topY + Math.max(0.02, ly);
      gift[i3 + 2] = lx * snY + lz * csY;
    }
  }

  return { tree, gift, giftRoles, ring, galaxy, nebula, births, heights, isAccent };
}

// 生成脚下轻盈铺散的星尘光池（取消僵硬同心靶环，树底中心明亮微光向四周自然羽化消散）
export function buildGalaxySea(count) {
  const positions = new Float32Array(count * 3);
  const radii = new Float32Array(count);
  const crestWeights = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const angle = Math.random() * Math.PI * 2;
    // 宽广柔和弥散的底部星尘地面（无中心尖锐光点，均匀柔亮铺向地平线）
    const u = Math.random();
    const r = u < 0.42
      ? Math.sqrt(Math.random()) * 11.5
      : 3.5 + Math.pow(Math.random(), 0.82) * 23.5;

    const centerBright = Math.exp(-r * r * 0.011);
    const softDrift = 0.5 + 0.5 * Math.sin(r * 0.55 - angle * 1.4);
    const crest = Math.min(1.0, centerBright * 0.72 + softDrift * 0.24 + Math.random() * 0.22);
    const y = TREE_BASE_Y - 0.14 + (Math.random() - 0.5) * (0.26 + centerBright * 0.34);

    positions[i3] = Math.cos(angle) * r;
    positions[i3 + 1] = y;
    positions[i3 + 2] = Math.sin(angle) * r;
    radii[i] = r;
    crestWeights[i] = crest;
    phases[i] = Math.random() * Math.PI * 2;
  }

  return { positions, radii, crestWeights, phases };
}

// 本地手记与心愿持久化
const NOTE_KEY = 'xinzuan_photo_notes_v1';
const WISH_KEY = 'xinzuan_wishes_v1';

export function loadPhotoNotes() {
  try { return JSON.parse(localStorage.getItem(NOTE_KEY) || '{}'); } catch { return {}; }
}
export function savePhotoNote(id, text) {
  const all = loadPhotoNotes();
  all[id] = text;
  localStorage.setItem(NOTE_KEY, JSON.stringify(all));
}
export function loadWishes() {
  try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); } catch { return []; }
}
export function saveWish(text) {
  const list = loadWishes();
  list.unshift({ text, at: new Date().toLocaleDateString('zh-CN') });
  localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(0, 30)));
  return list.slice(0, 30);
}
