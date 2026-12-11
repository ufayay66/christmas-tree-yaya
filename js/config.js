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

// 生成 36000 颗微米级星尘的 4 种目标形态（内凹尖塔雾核 + 丝带星尘 + 羽化外散）
export function buildTreeSandPositions(count) {
  const tree = new Float32Array(count * 3);
  const ring = new Float32Array(count * 3);
  const galaxy = new Float32Array(count * 3);
  const nebula = new Float32Array(count * 3);
  const births = new Float32Array(count);
  const heights = new Float32Array(count);
  const isAccent = new Float32Array(count);

  const ribbonDustCount = Math.floor(count * 0.16);
  const bodyFillCount = Math.floor(count * 0.54);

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
  }

  return { tree, ring, galaxy, nebula, births, heights, isAccent };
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
