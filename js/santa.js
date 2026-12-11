// 星钻圣诞树 · 树后夜空星光驯鹿雪橇 & 高定透光水晶密镶碎钻礼盒 / 棱镜星钻掉落特效
import * as THREE from 'three';
import { TREE_BASE_Y } from './config.js?v=22';

// 精绘高定银钻星光风格「天鹅颈复古雪橇 + 优雅奔腾三驯鹿」高分剪影贴图（1400×460）
function createSantaSleighTexture() {
  const w = 1400, h = 460;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // 极细光学十字针芒星辉（与星钻圣诞树顶北极星同源视觉语言）
  const drawOpticalStar = (x, y, r, alpha = 0.95) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    const rad = ctx.createRadialGradient(x, y, 0, x, y, r * 0.55);
    rad.addColorStop(0, 'rgba(255,255,255,1)');
    rad.addColorStop(0.28, 'rgba(225,244,255,0.55)');
    rad.addColorStop(1, 'rgba(180,224,255,0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    const rayH = ctx.createLinearGradient(x - r, y, x + r, y);
    rayH.addColorStop(0, 'rgba(255,255,255,0)');
    rayH.addColorStop(0.5, 'rgba(255,255,255,0.96)');
    rayH.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rayH;
    ctx.beginPath();
    ctx.ellipse(x, y, r, Math.max(1.1, r * 0.045), 0, 0, Math.PI * 2);
    ctx.fill();

    const rayV = ctx.createLinearGradient(x, y - r, x, y + r);
    rayV.addColorStop(0, 'rgba(255,255,255,0)');
    rayV.addColorStop(0.5, 'rgba(255,255,255,0.96)');
    rayV.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rayV;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.1, r * 0.045), r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 优雅银月透光渐变（顶部星钻月白，底部轻透冰蓝，绝非呆板白块）
  const makeMoonGrad = (y0, y1, alphaScale = 1.0) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * alphaScale).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(226, 244, 255, ${(0.80 * alphaScale).toFixed(3)})`);
    g.addColorStop(1, `rgba(168, 214, 255, ${(0.42 * alphaScale).toFixed(3)})`);
    return g;
  };

  // 0. 轻盈流光星尘尾韵（随雪橇滑行在夜空拖出纤细丝绸银光）
  ctx.save();
  const wake1 = ctx.createLinearGradient(18, 350, 440, 330);
  wake1.addColorStop(0, 'rgba(180, 226, 255, 0)');
  wake1.addColorStop(0.55, 'rgba(218, 242, 255, 0.24)');
  wake1.addColorStop(1, 'rgba(255, 255, 255, 0.56)');
  ctx.strokeStyle = wake1;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(22, 366);
  ctx.bezierCurveTo(118, 376, 224, 354, 430, 348);
  ctx.stroke();

  const wake2 = ctx.createLinearGradient(55, 290, 410, 240);
  wake2.addColorStop(0, 'rgba(180, 226, 255, 0)');
  wake2.addColorStop(0.6, 'rgba(222, 244, 255, 0.16)');
  wake2.addColorStop(1, 'rgba(255, 255, 255, 0.34)');
  ctx.strokeStyle = wake2;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(58, 304);
  ctx.bezierCurveTo(150, 308, 245, 274, 385, 258);
  ctx.stroke();
  ctx.restore();

  // 1. 优雅巴洛克天鹅颈星光雪橇（x: 135..495）
  ctx.save();
  ctx.shadowColor = 'rgba(185, 232, 255, 0.72)';
  ctx.shadowBlur = 16;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 副冰刀虚影（增加微立体层次）
  ctx.strokeStyle = 'rgba(195, 232, 255, 0.36)';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(152, 344);
  ctx.bezierCurveTo(138, 358, 162, 366, 210, 362);
  ctx.bezierCurveTo(300, 358, 396, 360, 448, 346);
  ctx.bezierCurveTo(476, 338, 492, 318, 482, 304);
  ctx.stroke();

  // 主流线天鹅颈冰刀（尾部微卷 + 纤长弧刃 + 前段天鹅颈优雅螺旋回勾）
  ctx.strokeStyle = 'rgba(248, 253, 255, 0.96)';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(148, 336);
  ctx.bezierCurveTo(126, 346, 134, 362, 166, 360);
  ctx.bezierCurveTo(256, 356, 366, 358, 434, 344);
  ctx.bezierCurveTo(474, 336, 496, 306, 476, 288);
  ctx.bezierCurveTo(462, 276, 444, 286, 450, 300);
  ctx.bezierCurveTo(454, 309, 466, 306, 464, 297);
  ctx.stroke();

  // 三道纤细 S 形雕花冰刀支架
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.88)';
  ctx.beginPath();
  ctx.moveTo(208, 356); ctx.bezierCurveTo(204, 340, 224, 336, 222, 322);
  ctx.moveTo(306, 355); ctx.bezierCurveTo(302, 340, 318, 335, 316, 322);
  ctx.moveTo(400, 350); ctx.bezierCurveTo(396, 334, 412, 328, 410, 314);
  ctx.stroke();

  // 车厢后方隐约微光的精致水晶礼盒廓形（取代圆球麻袋，呼应掉落的透光水晶礼盒）
  ctx.fillStyle = 'rgba(218, 240, 255, 0.56)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.save();
  ctx.translate(226, 266);
  ctx.rotate(-0.18);
  ctx.beginPath();
  ctx.roundRect(-24, -22, 46, 42, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(260, 256);
  ctx.rotate(0.14);
  ctx.beginPath();
  ctx.roundRect(-18, -18, 36, 36, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 优雅流线型雪橇车身（高耸波浪靠背 → 纤细腰身 → 翘首天鹅卷头）
  ctx.fillStyle = makeMoonGrad(218, 336, 0.96);
  ctx.beginPath();
  ctx.moveTo(176, 324);
  ctx.bezierCurveTo(148, 304, 144, 252, 166, 226);
  ctx.bezierCurveTo(176, 214, 194, 218, 192, 232);
  ctx.bezierCurveTo(189, 244, 174, 240, 178, 254);
  ctx.bezierCurveTo(188, 282, 232, 294, 282, 292);
  ctx.bezierCurveTo(334, 290, 376, 278, 414, 254);
  ctx.bezierCurveTo(432, 242, 452, 244, 452, 260);
  ctx.bezierCurveTo(452, 272, 438, 274, 434, 264);
  ctx.bezierCurveTo(444, 286, 434, 314, 404, 322);
  ctx.bezierCurveTo(336, 336, 234, 336, 176, 324);
  ctx.closePath();
  ctx.fill();

  // 雪橇高光星银描边 + 车侧洛可可卷草银丝纹样
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 249, 232, 0.80)';
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(212, 314);
  ctx.bezierCurveTo(246, 302, 276, 324, 310, 312);
  ctx.bezierCurveTo(342, 300, 372, 314, 406, 294);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(312, 310, 6.5, 0.2, Math.PI * 1.65);
  ctx.stroke();

  // 2. 诗意飘逸的圣诞老人剪影（披风随夜风轻扬，优雅执缰，告别臃肿圆球拼凑）
  ctx.fillStyle = makeMoonGrad(168, 296, 0.94);
  ctx.beginPath();
  // 随风向后扬起的双层修长斗篷与挺拔上身
  ctx.moveTo(266, 292);
  ctx.bezierCurveTo(234, 284, 206, 272, 194, 258);
  ctx.bezierCurveTo(222, 260, 252, 252, 276, 238);
  ctx.bezierCurveTo(294, 226, 308, 212, 324, 212);
  ctx.bezierCurveTo(344, 212, 356, 224, 358, 246);
  ctx.bezierCurveTo(360, 268, 350, 286, 336, 292);
  ctx.closePath();
  ctx.fill();

  // 头部与柔顺胡须轮廓
  ctx.beginPath();
  ctx.ellipse(332, 198, 13.5, 14.5, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(338, 204);
  ctx.bezierCurveTo(354, 212, 352, 232, 332, 236);
  ctx.bezierCurveTo(324, 228, 326, 212, 338, 204);
  ctx.closePath();
  ctx.fill();

  // 飘逸后扬的绒帽与垂坠帽球
  ctx.beginPath();
  ctx.moveTo(318, 192);
  ctx.bezierCurveTo(322, 168, 302, 158, 278, 174);
  ctx.bezierCurveTo(298, 172, 324, 178, 344, 190);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(274, 176, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // 优雅前伸执缰手臂（流畅弧线而非粗硬木棍）
  ctx.beginPath();
  ctx.moveTo(344, 228);
  ctx.bezierCurveTo(364, 228, 380, 224, 396, 218);
  ctx.bezierCurveTo(400, 222, 398, 229, 392, 230);
  ctx.bezierCurveTo(376, 236, 360, 242, 342, 244);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. 纤细垂坠的星光双缰绳（从执缰手柔和弧垂至三只骏鹿项圈）
  ctx.save();
  ctx.shadowColor = 'rgba(200, 236, 255, 0.75)';
  ctx.shadowBlur = 8;
  const drawRein = (x0, y0, cx1, cy1, cx2, cy2, x1, y1, lw, alpha) => {
    ctx.strokeStyle = `rgba(232, 247, 255, ${alpha})`;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
    ctx.stroke();
  };
  drawRein(395, 222, 515, 262, 608, 246, 712, 222, 1.85, 0.72);
  drawRein(395, 224, 595, 276, 790, 232, 968, 180, 1.55, 0.62);
  drawRein(395, 226, 680, 284, 965, 218, 1222, 134, 1.35, 0.56);
  // 下腹轻垂星链
  drawRein(438, 276, 555, 294, 635, 276, 706, 248, 1.15, 0.42);
  drawRein(706, 248, 815, 242, 888, 224, 960, 204, 1.05, 0.38);
  drawRein(960, 204, 1068, 194, 1142, 176, 1216, 156, 0.95, 0.34);
  ctx.restore();

  // 4. 优雅腾跃的星光骏鹿（全曲线解剖轮廓：修长弓颈 + 收腹弓背 + 渐细腾跃四肢 + 华丽枝状鹿角）
  const drawGracefulStag = (ox, oy, sc, stridePhase, alphaScale) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(sc, sc);
    ctx.shadowColor = `rgba(185, 232, 255, ${(0.76 * alphaScale).toFixed(2)})`;
    ctx.shadowBlur = 15;
    ctx.fillStyle = makeMoonGrad(-96, 64, alphaScale);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.92 * alphaScale).toFixed(2)})`;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const lift = stridePhase * 4.5;

    // 4a. 躯干 + 饱满胸廓 + 优雅上扬天鹅颈 + 纤巧头部（一气呵成流畅曲线）
    ctx.beginPath();
    // 从臀部开始顺时针勾勒
    ctx.moveTo(-64, -8);
    // 修长微凹的背部曲线升至肩隆
    ctx.bezierCurveTo(-40, -26, -6, -16, 26, -22);
    // 优雅高扬的颈背曲线直抵脑后
    ctx.bezierCurveTo(44, -44, 58, -68, 70, -78);
    // 额头 → 纤细微扬的鼻梁 → 优雅吻部
    ctx.bezierCurveTo(78, -82, 88, -76, 98, -70);
    ctx.bezierCurveTo(106, -66, 106, -60, 98, -58);
    // 下颌收束 → 饱满优美的颈前弧线 → 昂扬胸膛
    ctx.bezierCurveTo(88, -56, 80, -58, 74, -52);
    ctx.bezierCurveTo(68, -32, 64, -8, 52, 8);
    // 胸底平滑过渡至纤细上收的腹部（流线猎犬腰线）
    ctx.bezierCurveTo(30, 20, 0, 14, -24, 16);
    ctx.bezierCurveTo(-42, 18, -56, 14, -64, 4);
    ctx.bezierCurveTo(-70, -2, -68, -6, -64, -8);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 灵动竖起与后掠的双耳
    ctx.beginPath();
    ctx.moveTo(68, -77);
    ctx.bezierCurveTo(60, -88, 54, -90, 56, -80);
    ctx.bezierCurveTo(58, -74, 64, -72, 68, -75);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(74, -79);
    ctx.bezierCurveTo(71, -92, 66, -94, 66, -84);
    ctx.closePath();
    ctx.fill();

    // 俏丽短尾
    ctx.beginPath();
    ctx.moveTo(-64, -8);
    ctx.bezierCurveTo(-78, -14, -82, -6, -72, 0);
    ctx.closePath();
    ctx.fill();

    // 4b. 渐细优雅四肢（填充锥形贝塞尔，告别火柴棍）
    const drawLimb = (pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
      ctx.bezierCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1], pts[6][0], pts[6][1]);
      ctx.closePath();
      ctx.fill();
    };

    // 前领腿：昂首前伸、腕部优雅轻曲
    drawLimb([
      [40, 4], [64, 18 - lift * 0.5], [88, 22 - lift], [108, 12 - lift],
      [106, 17 - lift], [82, 30 - lift], [34, 14],
    ]);
    // 前收腿：优雅蜷收于胸下，呈现腾空飞跃感
    drawLimb([
      [30, 10], [46, 26], [56, 40 + lift * 0.4], [38, 52 + lift * 0.4],
      [33, 50 + lift * 0.4], [46, 36 + lift * 0.3], [22, 14],
    ]);
    // 后伸主腿：修长舒展向后蹬空
    drawLimb([
      [-46, 4], [-72, 22], [-96, 36 + lift * 0.5], [-116, 44 + lift * 0.5],
      [-114, 49 + lift * 0.5], [-86, 40 + lift * 0.4], [-58, 14],
    ]);
    // 后副腿：错落舒展增添奔腾韵律
    drawLimb([
      [-36, 10], [-56, 30], [-74, 46 - lift * 0.4], [-90, 56 - lift * 0.4],
      [-86, 59 - lift * 0.4], [-64, 46 - lift * 0.3], [-44, 16],
    ]);

    // 4c. 华美纤细皇冠状分枝星光鹿角（主干优雅向后弯拱 + 多道纤细枝桠）
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.95 * alphaScale).toFixed(2)})`;
    // 远侧鹿角（微柔）
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(76, -80);
    ctx.bezierCurveTo(78, -98, 66, -114, 46, -124);
    ctx.moveTo(74, -95); ctx.quadraticCurveTo(84, -104, 92, -106);
    ctx.moveTo(64, -110); ctx.quadraticCurveTo(68, -122, 74, -128);
    ctx.stroke();

    // 近侧主鹿角（主干略粗、枝尖纤细）
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(72, -80);
    ctx.bezierCurveTo(68, -102, 50, -120, 24, -128);
    ctx.stroke();
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(66, -94); ctx.quadraticCurveTo(78, -106, 86, -112);
    ctx.moveTo(56, -108); ctx.quadraticCurveTo(60, -122, 66, -132);
    ctx.moveTo(42, -119); ctx.quadraticCurveTo(42, -132, 46, -139);
    ctx.stroke();

    // 颈部星光丝带项圈微芒
    ctx.strokeStyle = `rgba(255, 246, 220, ${(0.88 * alphaScale).toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(42, -32);
    ctx.quadraticCurveTo(54, -22, 62, -10);
    ctx.stroke();

    ctx.restore();
  };

  // 三只错落腾飞的星光骏鹿（形成优雅舒展的凌空上升弧线）
  drawGracefulStag(678, 250, 0.85, -0.5, 0.84);
  drawGracefulStag(932, 206, 0.94, 0.6, 0.93);
  drawGracefulStag(1188, 160, 1.02, -0.2, 1.0);

  // 5. 沿雪橇底部、鹿蹄与缰绳洒落的细腻碎钻星尘与光学十字星芒
  const dustSeed = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < 135; i++) {
    const t = i / 135;
    const dx = 40 + t * 1270 + (dustSeed(i * 3) - 0.5) * 42;
    const curveY = 356 - Math.pow(t, 1.12) * 175 + (dustSeed(i * 3 + 1) - 0.5) * 68;
    const r = 0.8 + dustSeed(i * 3 + 2) * 2.1;
    const al = 0.25 + dustSeed(i * 5) * 0.65;
    ctx.fillStyle = i % 4 === 0 ? `rgba(255, 244, 214, ${al.toFixed(2)})` : `rgba(232, 247, 255, ${al.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(dx, curveY, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 关键高光节点的极细光学十字星芒
  drawOpticalStar(464, 294, 22, 0.95); // 雪橇天鹅颈前卷星芒
  drawOpticalStar(176, 224, 15, 0.78); // 靠背卷首星芒
  drawOpticalStar(396, 220, 16, 0.85); // 执缰星芒
  drawOpticalStar(732, 232, 14, 0.72); // 后鹿颈铃星芒
  drawOpticalStar(988, 186, 16, 0.82); // 中鹿颈铃星芒
  drawOpticalStar(1288, 96, 24, 0.98); // 领头鹿微芒北极星鼻尖/前光
  drawOpticalStar(1232, 34, 18, 0.85); // 领头鹿皇冠鹿角星芒

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 精绘极细十字针芒星辉贴图（用于水晶礼盒内芯星核与蝴蝶结钻芒）
function createDiamondGlintTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const cx = s / 2, cy = s / 2;

  const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 46);
  rad.addColorStop(0, 'rgba(255,255,255,0.95)');
  rad.addColorStop(0.16, 'rgba(232,246,255,0.48)');
  rad.addColorStop(0.48, 'rgba(190,226,255,0.12)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, s, s);

  const drawRay = (rx, ry) => {
    const g = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.92)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx || 1.35, ry || 1.35, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawRay(56, 0);
  drawRay(0, 56);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 1. 高定菲涅尔透光水晶玻璃着色器（中心剔透见星空，棱角折光泛辉，彻底告别塑料实心块）
const CRYSTAL_VERT = `
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const CRYSTAL_FRAG = `
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(vViewDir);
    float ndotv = abs(dot(N, V));
    float fresnel = pow(1.0 - ndotv, 2.4);
    vec3 L1 = normalize(vec3(0.45, 0.78, 0.52));
    vec3 L2 = normalize(vec3(-0.62, 0.25, 0.42));
    float spec1 = pow(max(0.0, dot(reflect(-L1, N), V)), 36.0);
    float spec2 = pow(max(0.0, dot(reflect(-L2, N), V)), 24.0) * 0.45;
    float spec = spec1 + spec2;
    vec3 col = mix(uBaseColor, uRimColor, clamp(fresnel * 0.92 + 0.12, 0.0, 1.0)) * 0.72;
    col += vec3(0.95, 0.98, 1.0) * spec * 0.52;
    float alpha = clamp(0.05 + fresnel * 0.28 + spec * 0.34, 0.0, 0.48) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

// 2. 轻奢金丝/铂银薄纱缎带着色器（克制丝光半透，不触发过曝糊白）
const RIBBON_FRAG = `
  uniform vec3 uRibbonColor;
  uniform vec3 uHiColor;
  uniform float uOpacity;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(vViewDir);
    float ndotv = abs(dot(N, V));
    float sheen = pow(1.0 - ndotv, 1.5);
    vec3 L = normalize(vec3(0.48, 0.82, 0.48));
    float spec = pow(max(0.0, dot(reflect(-L, N), V)), 26.0);
    vec3 col = mix(uRibbonColor, uHiColor, clamp(sheen * 0.65 + spec * 0.55, 0.0, 1.0)) * (0.74 + spec * 0.28);
    float alpha = clamp(0.28 + sheen * 0.38 + spec * 0.24, 0.0, 0.72) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

// 3. 礼盒棱边与蝴蝶结密镶细碎微钻着色器（与星钻圣诞树同源的针芒碎钻火彩）
const PAVE_VERT = `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  varying float vGlint;
  varying float vAlpha;
  void main() {
    float tw = 0.45 + 0.55 * sin(uTime * 3.6 + aPhase);
    float flash = pow(max(0.0, sin(uTime * 4.8 + aPhase * 2.3)), 10.0);
    vGlint = clamp(tw * 0.55 + flash * 1.0, 0.2, 1.35);
    vAlpha = uOpacity * clamp(0.55 + 0.45 * tw + flash * 0.35, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uOpacity > 0.01 ? clamp(aSize * (0.76 + 0.46 * vGlint) * uPixelRatio * (22.0 / max(1.0, -mv.z)), 1.2, 8.8) : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const PAVE_FRAG = `
  uniform vec3 uTint;
  varying float vGlint;
  varying float vAlpha;
  void main() {
    if (vAlpha < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 42.0);
    float cH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 7.2);
    float cV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 7.2);
    float shape = clamp(core + (cH + cV) * 0.72 * vGlint, 0.0, 1.0);
    vec3 col = mix(uTint, vec3(1.0), clamp(core * 0.4 + vGlint * 0.26, 0.0, 0.72)) * (1.16 + 0.28 * vGlint);
    gl_FragColor = vec4(col, shape * vAlpha);
  }
`;

// 构建沿礼盒 12 条棱线、盒盖边缘与蝴蝶结密镶分布的 120 颗微钻坐标
function buildBoxPaveGeometry() {
  const pts = [];
  const addEdge = (x0, y0, z0, x1, y1, z1, steps, szBase) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push({
        x: x0 + (x1 - x0) * t,
        y: y0 + (y1 - y0) * t,
        z: z0 + (z1 - z0) * t,
        sz: szBase + Math.random() * 1.35,
      });
    }
  };
  const hx = 0.47, hy0 = -0.45, hy1 = 0.35, hz = 0.47;
  // 盒身与盒盖四条主水平框 + 四条竖棱
  addEdge(-hx, hy1, -hz, hx, hy1, -hz, 5, 1.9);
  addEdge(-hx, hy1, hz, hx, hy1, hz, 5, 1.9);
  addEdge(-hx, hy1, -hz, -hx, hy1, hz, 5, 1.9);
  addEdge(hx, hy1, -hz, hx, hy1, hz, 5, 1.9);

  addEdge(-hx, hy0, -hz, hx, hy0, -hz, 4, 1.5);
  addEdge(-hx, hy0, hz, hx, hy0, hz, 4, 1.5);
  addEdge(-hx, hy0, -hz, -hx, hy0, hz, 4, 1.5);
  addEdge(hx, hy0, -hz, hx, hy0, hz, 4, 1.5);

  addEdge(-hx, hy0, -hz, -hx, hy1, -hz, 4, 1.7);
  addEdge(hx, hy0, -hz, hx, hy1, -hz, 4, 1.7);
  addEdge(-hx, hy0, hz, -hx, hy1, hz, 4, 1.7);
  addEdge(hx, hy0, hz, hx, hy1, hz, 4, 1.7);

  // 顶部十字丝带与蝴蝶结镶钻点缀
  addEdge(-hx, hy1 + 0.09, 0, hx, hy1 + 0.09, 0, 6, 2.3);
  addEdge(0, hy1 + 0.09, -hz, 0, hy1 + 0.09, hz, 6, 2.3);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 0.24 * Math.abs(Math.cos(a * 2.0)) + 0.06;
    pts.push({
      x: Math.cos(a) * r,
      y: hy1 + 0.16 + Math.sin(a * 2.0) * 0.06,
      z: Math.sin(a) * r * 0.72,
      sz: 2.2 + Math.random() * 1.6,
    });
  }

  const pos = new Float32Array(pts.length * 3);
  const sizes = new Float32Array(pts.length);
  const phases = new Float32Array(pts.length);
  pts.forEach((p, i) => {
    pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
    sizes[i] = p.sz; phases[i] = Math.random() * Math.PI * 2;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geo;
}

// 构建切面星钻晶体棱边密镶微钻坐标
function buildCrystalPaveGeometry() {
  const pts = [];
  const top = [0, 0.66, 0], bot = [0, -0.66, 0];
  const ring = [[0.40, 0, 0], [0, 0, 0.40], [-0.40, 0, 0], [0, 0, -0.40]];
  const sample = (a, b, n, sz) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, sz: sz + Math.random() * 1.3 });
    }
  };
  for (let i = 0; i < 4; i++) {
    const next = ring[(i + 1) % 4];
    sample(top, ring[i], 4, 2.0);
    sample(bot, ring[i], 4, 1.8);
    sample(ring[i], next, 3, 2.1);
  }
  const pos = new Float32Array(pts.length * 3);
  const sizes = new Float32Array(pts.length);
  const phases = new Float32Array(pts.length);
  pts.forEach((p, i) => {
    pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
    sizes[i] = p.sz; phases[i] = Math.random() * Math.PI * 2;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geo;
}

// 四大主题高定透光水晶 × 金丝铂银薄纱色盘（完全融入星钻夜空的高级珠宝色系）
const CRYSTAL_PALETTES = {
  silver: [
    { base: '#0d2244', rim: '#b8e4ff', ribbon: '#eef7ff', hi: '#ffffff', edge: '#bfe6ff', gem: '#e8f6ff' }, // 冰钻蓝晶 × 铂金银丝
    { base: '#1a2033', rim: '#f5dc9c', ribbon: '#f3d896', hi: '#fff8e0', edge: '#ffe8b5', gem: '#fff3d4' }, // 熏夜水晶 × 香槟金丝
    { base: '#1f1733', rim: '#d6ccff', ribbon: '#f0ecff', hi: '#ffffff', edge: '#d8d2ff', gem: '#f2efff' }, // 星紫水晶 × 月光白金
  ],
  champagne: [
    { base: '#241a0d', rim: '#ffe399', ribbon: '#f7db92', hi: '#fff9e6', edge: '#ffe8ad', gem: '#fff6db' }, // 琥珀香槟晶 × 鎏金丝带
    { base: '#2c161c', rim: '#f5c6a8', ribbon: '#f4d398', hi: '#fff3dc', edge: '#ffdfad', gem: '#fff0d4' }, // 玫瑰金晶 × 暖香槟丝
    { base: '#1b1814', rim: '#f2ead6', ribbon: '#fff4da', hi: '#ffffff', edge: '#f5e8cc', gem: '#ffffff' }, // 烟熏水晶 × 珍珠白金
  ],
  rose: [
    { base: '#2e1022', rim: '#ffadd4', ribbon: '#ffd4e9', hi: '#ffffff', edge: '#ffc2df', gem: '#ffebf5' }, // 樱粉水晶 × 玫瑰金丝
    { base: '#261420', rim: '#f7d9a6', ribbon: '#f7d79c', hi: '#fff5e0', edge: '#ffe4ba', gem: '#fff3dc' }, // 暮玫水晶 × 香槟金丝
    { base: '#24142b', rim: '#e6c8ff', ribbon: '#ffe8f4', hi: '#ffffff', edge: '#f5d4ff', gem: '#ffffff' }, // 紫粉水晶 × 冰钻白金
  ],
  emerald: [
    { base: '#08291e', rim: '#8ff7cd', ribbon: '#c8ffe8', hi: '#ffffff', edge: '#a3fad6', gem: '#e6fff5' }, // 祖母绿晶 × 冰翠铂金
    { base: '#0c241c', rim: '#f3d894', ribbon: '#f5db9b', hi: '#fff8e2', edge: '#ffe6ad', gem: '#fff5db' }, // 墨翠水晶 × 鎏金丝带
    { base: '#0d222b', rim: '#a8f0e8', ribbon: '#e6fffb', hi: '#ffffff', edge: '#bbf7ef', gem: '#ffffff' }, // 碧海水晶 × 冰钻银丝
  ],
};

export function createSantaSystem(scene, emitBurstFn) {
  const santaGroup = new THREE.Group();
  scene.add(santaGroup);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const sleighTex = createSantaSleighTexture();
  const sleighMat = new THREE.SpriteMaterial({
    map: sleighTex, color: 0xeaf6ff, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const sleighSprite = new THREE.Sprite(sleighMat);
  sleighSprite.scale.set(12.8, 4.2, 1);
  sleighSprite.visible = false;
  santaGroup.add(sleighSprite);

  const glintTex = createDiamondGlintTexture();

  // 共享高精度水晶盒、薄纱丝带、纤细描边与密镶微钻几何体
  const bodyGeo = new THREE.BoxGeometry(0.90, 0.76, 0.90);
  const lidGeo = new THREE.BoxGeometry(0.96, 0.17, 0.96);
  const bodyEdgesGeo = new THREE.EdgesGeometry(bodyGeo);
  const lidEdgesGeo = new THREE.EdgesGeometry(lidGeo);
  const ribXGeo = new THREE.BoxGeometry(0.985, 0.85, 0.088);
  const ribZGeo = new THREE.BoxGeometry(0.088, 0.85, 0.985);
  const bowLoopGeo = new THREE.TorusGeometry(0.15, 0.022, 10, 28);
  const boxPaveGeo = buildBoxPaveGeometry();

  const crystalGeo = new THREE.OctahedronGeometry(0.52, 0);
  const crystalEdgesGeo = new THREE.EdgesGeometry(crystalGeo);
  const crystalPaveGeo = buildCrystalPaveGeometry();

  let currentPalette = CRYSTAL_PALETTES.silver;

  // 创建「高定透光水晶 × 薄纱金丝 × 密镶碎钻」3D 礼盒
  function createCrystalGiftMesh(pal) {
    const g = new THREE.Group();
    const shaderUniforms = [];
    const lineMats = [];

    const glassMat = new THREE.ShaderMaterial({
      vertexShader: CRYSTAL_VERT,
      fragmentShader: CRYSTAL_FRAG,
      uniforms: {
        uBaseColor: { value: new THREE.Color(pal.base) },
        uRimColor: { value: new THREE.Color(pal.rim) },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    const ribbonMat = new THREE.ShaderMaterial({
      vertexShader: CRYSTAL_VERT,
      fragmentShader: RIBBON_FRAG,
      uniforms: {
        uRibbonColor: { value: new THREE.Color(pal.ribbon) },
        uHiColor: { value: new THREE.Color(pal.hi) },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    const paveMat = new THREE.ShaderMaterial({
      vertexShader: PAVE_VERT,
      fragmentShader: PAVE_FRAG,
      uniforms: {
        uTint: { value: new THREE.Color(pal.gem) },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: pal.edge,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const coreMat = new THREE.SpriteMaterial({
      map: glintTex,
      color: pal.gem,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bowGlintMat = new THREE.SpriteMaterial({
      map: glintTex,
      color: '#ffffff',
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    shaderUniforms.push(glassMat.uniforms, ribbonMat.uniforms, paveMat.uniforms);
    lineMats.push(edgeMat);

    const body = new THREE.Mesh(bodyGeo, glassMat);
    body.position.y = -0.07;
    const bodyEdges = new THREE.LineSegments(bodyEdgesGeo, edgeMat);
    bodyEdges.position.y = -0.07;

    const lid = new THREE.Mesh(lidGeo, glassMat);
    lid.position.y = 0.34;
    const lidEdges = new THREE.LineSegments(lidEdgesGeo, edgeMat);
    lidEdges.position.y = 0.34;

    const ribX = new THREE.Mesh(ribXGeo, ribbonMat);
    ribX.position.y = 0.02;
    const ribZ = new THREE.Mesh(ribZGeo, ribbonMat);
    ribZ.position.y = 0.02;

    // 纤细轻盈薄纱蝴蝶结 + 顶部钻芒
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.45;
    const makeLoop = (px, pz, rx, ry, rz, sx, sy) => {
      const m = new THREE.Mesh(bowLoopGeo, ribbonMat);
      m.position.set(px, 0.055, pz);
      m.rotation.set(rx, ry, rz);
      m.scale.set(sx, sy, 0.65);
      return m;
    };
    bowGroup.add(
      makeLoop(-0.125, 0, 0.24, 0.28, 0.46, 1.18, 0.74),
      makeLoop(0.125, 0, 0.24, -0.28, -0.46, 1.18, 0.74),
      makeLoop(0, -0.10, -0.44, Math.PI / 2 + 0.18, 0.22, 0.96, 0.68),
      makeLoop(0, 0.10, 0.44, Math.PI / 2 - 0.18, -0.22, 0.96, 0.68),
    );

    const bowGlint = new THREE.Sprite(bowGlintMat);
    bowGlint.position.set(0, 0.06, 0);
    bowGlint.scale.set(0.68, 0.68, 1);
    bowGroup.add(bowGlint);

    // 盒芯封存的柔和星核微光
    const coreStar = new THREE.Sprite(coreMat);
    coreStar.position.set(0, -0.02, 0);
    coreStar.scale.set(0.72, 0.72, 1);

    // 120 颗密镶微钻粒子
    const pavePoints = new THREE.Points(boxPaveGeo, paveMat);

    g.add(body, bodyEdges, lid, lidEdges, ribX, ribZ, bowGroup, coreStar, pavePoints);

    // 高定礼盒比例（正方珠宝盒 / 扁平腕表盒 / 修长香水盒）
    const pick = Math.random();
    if (pick < 0.34) g.scale.set(1.08, 0.76, 1.08);
    else if (pick < 0.66) g.scale.set(0.86, 1.12, 0.86);

    return {
      group: g,
      shaderUniforms,
      paveMat,
      lineMats,
      glintMats: [coreMat, bowGlintMat],
      disposables: [glassMat, ribbonMat, paveMat, edgeMat, coreMat, bowGlintMat],
    };
  }

  // 创建「高定透光切面星钻棱镜」挂饰
  function createCrystalPrismMesh(pal) {
    const g = new THREE.Group();
    const glassMat = new THREE.ShaderMaterial({
      vertexShader: CRYSTAL_VERT,
      fragmentShader: CRYSTAL_FRAG,
      uniforms: {
        uBaseColor: { value: new THREE.Color(pal.base) },
        uRimColor: { value: new THREE.Color(pal.hi) },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    const paveMat = new THREE.ShaderMaterial({
      vertexShader: PAVE_VERT,
      fragmentShader: PAVE_FRAG,
      uniforms: {
        uTint: { value: new THREE.Color(pal.gem) },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 1.0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: pal.edge,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const coreMat = new THREE.SpriteMaterial({
      map: glintTex,
      color: pal.gem,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(crystalGeo, glassMat);
    mesh.scale.set(0.76, 1.26, 0.76);
    const edges = new THREE.LineSegments(crystalEdgesGeo, edgeMat);
    edges.scale.set(0.77, 1.27, 0.77);
    const pave = new THREE.Points(crystalPaveGeo, paveMat);
    const core = new THREE.Sprite(coreMat);
    core.scale.set(0.82, 0.82, 1);

    g.add(mesh, edges, pave, core);
    return {
      group: g,
      shaderUniforms: [glassMat.uniforms, paveMat.uniforms],
      paveMat,
      lineMats: [edgeMat],
      glintMats: [coreMat],
      disposables: [glassMat, paveMat, edgeMat, coreMat],
    };
  }

  const gifts = [];
  let flying = false;
  let flyT = 0;
  let dropTimer = 0;
  let autoCooldown = 16.0;

  function launchSanta() {
    flying = true;
    flyT = 0;
    dropTimer = 0;
    sleighSprite.visible = true;
  }

  function spawnGift(x, y, z) {
    const pal = currentPalette[Math.floor(Math.random() * currentPalette.length)];
    const isCrystal = Math.random() < 0.32;
    const built = isCrystal ? createCrystalPrismMesh(pal) : createCrystalGiftMesh(pal);
    const obj = built.group;
    const baseScale = isCrystal ? (0.54 + Math.random() * 0.24) : (0.58 + Math.random() * 0.22);
    const targetScale = obj.scale.clone().multiplyScalar(baseScale);
    obj.scale.setScalar(0.001);
    built.lineMats.forEach((m) => { m.userData.baseOpacity = m.opacity; });
    built.glintMats.forEach((m) => { m.userData.baseOpacity = m.opacity; });

    obj.position.set(x - 1.4, y - 0.35, z + 2.4 + (Math.random() - 0.5) * 4.4);
    obj.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * 0.5);
    santaGroup.add(obj);

    gifts.push({
      obj,
      shaderUniforms: built.shaderUniforms,
      paveMat: built.paveMat,
      lineMats: built.lineMats,
      glintMats: built.glintMats,
      disposables: built.disposables,
      targetScale,
      age: 0,
      vx: (Math.random() - 0.5) * 1.1,
      vy: -1.32 - Math.random() * 0.88,
      vz: (Math.random() - 0.35) * 0.5,
      rx: (Math.random() - 0.5) * 0.95,
      ry: (0.65 + Math.random() * 0.95) * (Math.random() < 0.5 ? 1 : -1),
      rz: (Math.random() - 0.5) * 0.72,
      swayPhase: Math.random() * Math.PI * 2,
    });
  }

  function update(dt, elapsed) {
    if (!flying) {
      autoCooldown -= dt;
      if (autoCooldown <= 0) {
        launchSanta();
        autoCooldown = 28.0;
      }
    } else {
      flyT += dt * 0.11;
      if (flyT >= 1.0) {
        flying = false;
        sleighSprite.visible = false;
      } else {
        const x = -29 + flyT * 58;
        const y = 9.0 + Math.sin(flyT * Math.PI) * 3.9 + Math.sin(elapsed * 2.1) * 0.24;
        const z = -11.5;
        sleighSprite.position.set(x, y, z);
        // 随飞行弧线自然仰俯倾斜，腾飞与滑翔姿态更优雅灵动
        sleighMat.rotation = Math.cos(flyT * Math.PI) * 0.13 + Math.cos(elapsed * 2.1) * 0.02;
        const edgeFade = Math.sin(Math.min(1, flyT) * Math.PI);
        sleighMat.opacity = Math.min(0.94, edgeFade * 2.5);

        dropTimer += dt;
        if (flyT > 0.10 && flyT < 0.88 && dropTimer >= 0.28) {
          dropTimer = 0;
          spawnGift(x, y, z);
          if (emitBurstFn) emitBurstFn(x - 1.6, y - 0.2, z, 6, 0.72, 0.12);
        }
      }
    }

    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i];
      g.age += dt;
      g.paveMat.uniforms.uTime.value = elapsed;

      if (g.age < 0.4) {
        const pop = Math.min(1, g.age / 0.36);
        const ease = 1 - Math.pow(1 - pop, 3);
        g.obj.scale.copy(g.targetScale).multiplyScalar(ease);
      }

      g.obj.position.x += (g.vx + Math.sin(elapsed * 1.7 + g.swayPhase) * 0.42) * dt;
      g.obj.position.y += g.vy * dt;
      g.obj.position.z += g.vz * dt;
      g.obj.rotation.x += g.rx * dt;
      g.obj.rotation.y += g.ry * dt;
      g.obj.rotation.z += g.rz * dt;

      const heightAboveSea = g.obj.position.y - TREE_BASE_Y;
      const fade = heightAboveSea < 2.0 ? Math.max(0, heightAboveSea / 2.0) : 1.0;
      const twinkle = 0.62 + 0.38 * Math.sin(elapsed * 4.8 + g.swayPhase);

      g.shaderUniforms.forEach((u) => { u.uOpacity.value = fade; });
      g.lineMats.forEach((m) => { m.opacity = (m.userData.baseOpacity ?? 0.65) * fade; });
      g.glintMats.forEach((m) => { m.opacity = (m.userData.baseOpacity ?? 0.8) * twinkle * fade; });

      if (g.obj.position.y <= TREE_BASE_Y + 0.15) {
        if (emitBurstFn) emitBurstFn(g.obj.position.x, TREE_BASE_Y + 0.18, g.obj.position.z, 16, 0.95, 1.05);
        santaGroup.remove(g.obj);
        g.disposables.forEach((m) => m.dispose());
        gifts.splice(i, 1);
      }
    }
  }

  function setTheme(th, themeKey) {
    sleighMat.color.set(th.starTint);
    if (themeKey && CRYSTAL_PALETTES[themeKey]) {
      currentPalette = CRYSTAL_PALETTES[themeKey];
    }
  }

  return { launchSanta, update, setTheme };
}
