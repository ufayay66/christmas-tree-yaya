// 星钻圣诞树 · 树后夜空星光驯鹿雪橇 & 缤纷星尘粒子3D礼盒掉落特效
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

// 超高密度丝绒星砂 3D 礼盒着色器（精准还原参考图：极密丝绒宝石微砂盒面 + 饱满连贯流金12棱边 + 简约单圈竖丝带 + 极简双翼镂空蝴蝶结）
const GIFT_PARTICLE_VERT = `
  attribute float aPart;
  attribute float aSize;
  attribute float aPhase;
  attribute float aShade;
  attribute float aSoft;
  attribute vec3 aDrift;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uReveal;
  uniform float uDissolve;

  varying float vPart;
  varying float vShade;
  varying float vSoft;
  varying float vGlint;
  varying float vAlpha;

  void main() {
    vPart = aPart;
    vShade = aShade;
    vSoft = aSoft;

    vec3 pos = position;

    // 诞生瞬间由一缕旋转星砂轻盈凝聚成礼盒
    float invRev = 1.0 - clamp(uReveal, 0.0, 1.0);
    if (invRev > 0.001) {
      float sw = invRev * 1.25;
      float cs = cos(sw), sn = sin(sw);
      pos.xz = mat2(cs, -sn, sn, cs) * (pos.xz * (0.50 + 0.50 * uReveal));
      pos += aDrift * (invRev * 0.34);
    }

    // 极轻盈的星砂呼吸微浮（棱边与外围飞粉略带更柔和的呼吸散逸感）
    if (aPart > 3.5) {
      pos += aDrift * (0.042 * sin(uTime * 1.55 + aPhase * 1.3));
    } else if (aPart > 0.5 && aPart < 2.5) {
      pos += aDrift * (0.014 * sin(uTime * 1.9 + aPhase * 1.15));
    } else {
      pos += aDrift * (0.005 * sin(uTime * 2.1 + aPhase));
    }

    // 临近银河星海时优雅散逸为星砂
    if (uDissolve > 0.001) {
      float d2 = uDissolve * uDissolve;
      pos += aDrift * (d2 * 0.68);
      pos.y += d2 * 0.12;
    }

    // 细密星粉高频微闪（偶发针尖钻芒）
    float tw = 0.52 + 0.48 * sin(uTime * (2.2 + aShade * 2.5) + aPhase);
    float spark = pow(max(0.0, sin(uTime * (3.0 + aShade * 1.5) + aPhase * 2.1)), 16.0);
    vGlint = clamp(tw * 0.54 + spark * 1.15, 0.18, 1.42);

    // 0: 宝石星粉面  1: 12棱边与简约丝带边  2: 极简双翼蝴蝶结  3: 单圈丝带半透轻纱  4: 外围星尘微雾
    float partBaseAlpha =
      aPart < 0.5 ? (aSoft > 0.5 ? 0.15 : 0.54) :
      aPart < 1.5 ? (aSoft > 0.5 ? 0.15 : 0.68) :
      aPart < 2.5 ? (aSoft > 0.5 ? 0.16 : 0.72) :
      aPart < 3.5 ? 0.36 : 0.44;
    vAlpha = uOpacity * clamp(partBaseAlpha * (0.64 + 0.38 * tw) + spark * (aSoft > 0.5 ? 0.05 : 0.28), 0.0, 0.96);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float maxPx = aSoft > 0.5 ? 3.8 : ((aPart > 0.5 && aPart < 2.5) ? (2.35 + spark * 0.55) : (2.05 + spark * 0.45));
    float minPx = aSoft > 0.5 ? 1.5 : 1.0;
    float baseSz = aSize * (0.88 + 0.22 * tw + spark * (aSoft > 0.5 ? 0.08 : 0.28)) * uPixelRatio;
    gl_PointSize = vAlpha > 0.008 ? clamp(baseSz * (23.0 / max(1.0, -mv.z)), minPx, maxPx) : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const GIFT_PARTICLE_FRAG = `
  uniform vec3 uBodyColor;
  uniform vec3 uBodyDeep;
  uniform vec3 uEdgeColor;
  uniform vec3 uBowColor;

  varying float vPart;
  varying float vShade;
  varying float vSoft;
  varying float vGlint;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.008) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // 72% 极锐利针尖星砂核 + 28% 低透明丝绒星雾底：饱满绵密且带微散通透感
    float sharpShape = clamp(exp(-d * d * 42.0) * 0.88 + exp(-d * d * 14.0) * 0.32, 0.0, 1.0);
    float softShape = exp(-d * d * 9.0);
    float shape = mix(sharpShape, softShape, vSoft);

    vec3 col;
    if (vPart < 0.5) {
      // 低饱和莫兰迪雾感星粉盒面：雅致静谧，与星钻树自然相融
      vec3 bodyCol = mix(uBodyDeep, uBodyColor, 0.26 + 0.74 * vShade);
      float glintWhite = (1.0 - vSoft) * clamp(smoothstep(1.02, 1.42, vGlint) * 0.28, 0.0, 0.30);
      col = mix(bodyCol, vec3(0.94, 0.98, 0.98), glintWhite);
      col *= (vSoft > 0.5 ? 0.86 : (1.22 + 0.28 * vGlint));
    } else if (vPart < 1.5) {
      // 略带星砂散开的柔金棱边：温润不死板、不刺眼
      vec3 edgeCol = mix(uEdgeColor, uBowColor, 0.26 + 0.52 * vShade);
      float glintWhite = (1.0 - vSoft) * clamp(exp(-d * d * 42.0) * 0.18 + smoothstep(0.98, 1.42, vGlint) * 0.24, 0.0, 0.40);
      col = mix(edgeCol, vec3(0.99, 0.97, 0.92), glintWhite);
      col *= (vSoft > 0.5 ? 0.88 : (1.30 + 0.28 * vGlint));
    } else if (vPart < 2.5) {
      // 顶部极简双翼镂空蝴蝶结：轻盈淡香槟星砂
      vec3 bowCol = mix(uEdgeColor, uBowColor, 0.34 + 0.50 * vShade);
      float glintWhite = (1.0 - vSoft) * clamp(exp(-d * d * 42.0) * 0.16 + smoothstep(0.98, 1.42, vGlint) * 0.24, 0.0, 0.38);
      col = mix(bowCol, vec3(0.99, 0.98, 0.93), glintWhite);
      col *= (vSoft > 0.5 ? 0.88 : (1.28 + 0.26 * vGlint));
    } else if (vPart < 3.5) {
      // 简约单圈竖丝带内部半透星金轻纱
      vec3 ribCol = mix(mix(uBodyColor, uEdgeColor, 0.52), uBowColor, vShade * 0.40);
      col = ribCol * (1.12 + 0.22 * vGlint);
    } else {
      // 边缘与蝴蝶结外缘微微散逸的细密星砂飞粉
      vec3 haloCol = mix(uEdgeColor, uBowColor, vShade * 0.60);
      col = haloCol * (1.08 + 0.22 * vGlint);
    }

    gl_FragColor = vec4(col, shape * vAlpha);
  }
`;

// 构建约 11,500 颗超密丝绒微米星砂的单 Draw-Call 极简高定 3D 礼盒几何体（严格对应参考图极简结构）
function buildParticleGiftGeometry(hx, hy, hz) {
  const pts = [];
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.66;
  const pushPt = (x, y, z, part, sz, shade, soft = 0.0) => {
    const len = Math.hypot(x, y, z) || 1;
    pts.push({
      x, y, z,
      part,
      sz,
      phase: Math.random() * Math.PI * 2,
      shade: shade ?? Math.random(),
      soft,
      dx: (x / len) * 0.65 + (Math.random() - 0.5) * 0.72,
      dy: (y / len) * 0.65 + (Math.random() - 0.5) * 0.72,
      dz: (z / len) * 0.65 + (Math.random() - 0.5) * 0.72,
    });
  };

  // 1. 六个超高密度丝绒宝石星粉面（约 7,500 颗微粒：72% 极锐利针尖星砂 + 28% 低透柔雾微粒，绵密饱满无空洞）
  const faceCounts = [
    { axis: 'z', s: 1, n: 1420 },  // 前
    { axis: 'z', s: -1, n: 1420 }, // 后
    { axis: 'x', s: 1, n: 1420 },  // 右（纯洁无丝带干扰，与参考图一致）
    { axis: 'x', s: -1, n: 1420 }, // 左（纯洁无丝带干扰，与参考图一致）
    { axis: 'y', s: 1, n: 940 },   // 顶
    { axis: 'y', s: -1, n: 900 },  // 底
  ];
  for (const f of faceCounts) {
    for (let i = 0; i < f.n; i++) {
      const u = (Math.random() * 2 - 1) * 0.988;
      const v = (Math.random() * 2 - 1) * 0.988;
      const thick = gauss() * 0.012;
      let x, y, z;
      if (f.axis === 'z') {
        x = u * hx; y = v * hy; z = f.s * hz + thick;
      } else if (f.axis === 'x') {
        x = f.s * hx + thick; y = v * hy; z = u * hz;
      } else {
        x = u * hx; y = f.s * hy + thick; z = v * hz;
      }
      const edgeProx = Math.max(Math.abs(u), Math.abs(v));
      const shade = Math.min(1, Math.max(0, 0.14 + edgeProx * 0.24 + Math.random() * 0.68));
      const isSoft = (i % 4 === 0) ? 1.0 : 0.0;
      const sz = isSoft > 0.5 ? (1.95 + Math.random() * 0.95) : (0.78 + Math.random() * 0.62);
      pushPt(x, y, z, 0.0, sz, shade, isSoft);
    }
  }

  // 2. 12 条自然微散的星砂流金棱边（不再是呆板死硬一条实线：柔松主带 + 大量向外轻柔羽化散开的金砂微粒）
  const addEdge = (x0, y0, z0, x1, y1, z1, coreCount, softCount, mistCount) => {
    for (let i = 0; i < coreCount; i++) {
      const t = (i + Math.random()) / coreCount;
      // 略微松散有机的径向分布（内聚外散），呈现流动金粉凝聚而非机械画线
      const sp = 0.022 + Math.pow(Math.random(), 2.2) * 0.022;
      pushPt(
        x0 + (x1 - x0) * t + gauss() * sp,
        y0 + (y1 - y0) * t + gauss() * sp,
        z0 + (z1 - z0) * t + gauss() * sp,
        1.0,
        0.78 + Math.random() * 0.62,
        0.24 + Math.random() * 0.76,
        0.0
      );
    }
    for (let i = 0; i < softCount; i++) {
      const t = (i + Math.random()) / softCount;
      const sp = 0.026;
      pushPt(
        x0 + (x1 - x0) * t + gauss() * sp,
        y0 + (y1 - y0) * t + gauss() * sp,
        z0 + (z1 - z0) * t + gauss() * sp,
        1.0,
        2.05 + Math.random() * 0.7,
        0.45 + Math.random() * 0.55,
        1.0
      );
    }
    for (let i = 0; i < mistCount; i++) {
      const t = Math.random();
      const sp = 0.058;
      pushPt(
        x0 + (x1 - x0) * t + gauss() * sp,
        y0 + (y1 - y0) * t + gauss() * sp,
        z0 + (z1 - z0) * t + gauss() * sp,
        4.0,
        0.56 + Math.random() * 0.48,
        Math.random(),
        0.0
      );
    }
  };
  // 顶框 4 条
  addEdge(-hx, hy, -hz, hx, hy, -hz, 88, 12, 78);
  addEdge(-hx, hy, hz, hx, hy, hz, 88, 12, 78);
  addEdge(-hx, hy, -hz, -hx, hy, hz, 88, 12, 78);
  addEdge(hx, hy, -hz, hx, hy, hz, 88, 12, 78);
  // 底框 4 条
  addEdge(-hx, -hy, -hz, hx, -hy, -hz, 80, 10, 68);
  addEdge(-hx, -hy, hz, hx, -hy, hz, 80, 10, 68);
  addEdge(-hx, -hy, -hz, -hx, -hy, hz, 80, 10, 68);
  addEdge(hx, -hy, -hz, hx, -hy, hz, 80, 10, 68);
  // 竖棱 4 条
  addEdge(-hx, -hy, -hz, -hx, hy, -hz, 84, 11, 74);
  addEdge(hx, -hy, -hz, hx, hy, -hz, 84, 11, 74);
  addEdge(-hx, -hy, hz, -hx, hy, hz, 84, 11, 74);
  addEdge(hx, -hy, hz, hx, hy, hz, 84, 11, 74);

  // 3. 极简单圈竖向丝带（仅正面→顶面→背面→底面缠绕一圈，边缘也柔和微散）
  const ribHalf = hx * 0.15;
  const off = 0.008;
  for (const sz of [1, -1]) {
    for (const edgeSign of [-1, 1]) {
      for (let i = 0; i < 62; i++) {
        const t = (i + Math.random()) / 62;
        const y = (t * 2 - 1) * hy;
        pushPt(edgeSign * ribHalf + gauss() * 0.016, y, sz * (hz + off) + gauss() * 0.012, 1.0, 0.70 + Math.random() * 0.48, 0.25 + Math.random() * 0.65, 0.0);
      }
    }
    for (let i = 0; i < 120; i++) {
      const y = (Math.random() * 2 - 1) * hy;
      const x = (Math.random() * 2 - 1) * ribHalf;
      pushPt(x + gauss() * 0.008, y, sz * (hz + off) + gauss() * 0.012, 3.0, 0.70 + Math.random() * 0.46, Math.random(), 0.0);
    }
  }
  for (const sy of [1, -1]) {
    const yPos = sy * (hy + off);
    const borderN = sy > 0 ? 54 : 40;
    const fillN = sy > 0 ? 94 : 66;
    for (const edgeSign of [-1, 1]) {
      for (let i = 0; i < borderN; i++) {
        const t = ((i + Math.random()) / borderN) * 2 - 1;
        pushPt(edgeSign * ribHalf + gauss() * 0.016, yPos + gauss() * 0.010, t * hz, 1.0, 0.70 + Math.random() * 0.46, 0.3 + Math.random() * 0.65, 0.0);
      }
    }
    for (let i = 0; i < fillN; i++) {
      pushPt((Math.random() * 2 - 1) * ribHalf + gauss() * 0.008, yPos + gauss() * 0.010, (Math.random() * 2 - 1) * hz, 3.0, 0.68 + Math.random() * 0.44, Math.random(), 0.0);
    }
  }

  // 4. 极简经典「双翼镂空流金蝴蝶结」（柔和微散星尘弧翼，轻盈通透）
  const addSimpleBowEar = (dirSign, count) => {
    const loopLen = hx * 0.66;
    const loopH = hy * 0.44;
    const bandHalfW = 0.056;

    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const halfSin = Math.sin(t * 0.5);
      const upperBias = Math.sin(t) > 0 ? 1.0 : 0.78;
      const rX = dirSign * (Math.pow(halfSin, 0.76) * loopLen);
      const liftArch = Math.pow(halfSin, 0.82) * loopH * 0.58;
      const upperWave = Math.sin(t) * loopH * 0.44;
      const rY = hy + 0.015 + liftArch + upperWave;

      const isSoft = (i % 9 === 0) ? 1.0 : 0.0;
      const vNorm = (Math.random() < 0.56 ? (Math.random() < 0.5 ? -1 : 1) * (0.70 + Math.random() * 0.30) : (Math.random() * 2 - 1) * 0.82);
      const lx = rX + gauss() * 0.022;
      const ly = rY + gauss() * 0.022;
      const lz = vNorm * bandHalfW * (0.35 + 0.65 * halfSin) + gauss() * 0.018;

      const sz = isSoft > 0.5 ? (1.85 + Math.random() * 0.6) : (0.74 + Math.random() * 0.58);
      pushPt(lx, ly, lz, 2.0, sz, Math.min(1, 0.35 * upperBias + Math.random() * 0.65), isSoft);

      if (i % 4 === 0) {
        pushPt(lx + gauss() * 0.062, ly + gauss() * 0.062, lz + gauss() * 0.044, 4.0, 0.54 + Math.random() * 0.44, Math.random(), 0.0);
      }
    }
  };
  addSimpleBowEar(1, 480);
  addSimpleBowEar(-1, 480);
  // 中心精致丝带结
  for (let i = 0; i < 64; i++) {
    const isSoft = (i % 6 === 0) ? 1.0 : 0.0;
    pushPt(
      gauss() * 0.042,
      hy + 0.038 + gauss() * 0.028,
      gauss() * 0.038,
      2.0,
      isSoft > 0.5 ? 2.0 : (0.82 + Math.random() * 0.54),
      0.58 + Math.random() * 0.42,
      isSoft
    );
  }

  // 5. 礼盒四周极细飘散星砂微尘（营造参考图同款梦幻金雾星晕）
  for (let i = 0; i < 160; i++) {
    const face = Math.floor(Math.random() * 6);
    const pad = 0.03 + Math.random() * 0.16;
    let x = (Math.random() * 2 - 1) * (hx + pad);
    let y = (Math.random() * 2 - 1) * (hy + pad);
    let z = (Math.random() * 2 - 1) * (hz + pad);
    if (face === 0) x = (Math.random() < 0.5 ? -1 : 1) * (hx + pad);
    else if (face === 1) y = (Math.random() < 0.5 ? -1 : 1) * (hy + pad) + (Math.random() < 0.5 ? 0.14 : 0);
    else if (face === 2) z = (Math.random() < 0.5 ? -1 : 1) * (hz + pad);
    pushPt(x, y, z, 4.0, 0.55 + Math.random() * 0.46, Math.random(), 0.0);
  }

  const n = pts.length;
  const pos = new Float32Array(n * 3);
  const drift = new Float32Array(n * 3);
  const parts = new Float32Array(n);
  const sizes = new Float32Array(n);
  const phases = new Float32Array(n);
  const shades = new Float32Array(n);
  const softs = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    pos[i * 3] = p.x;
    pos[i * 3 + 1] = p.y;
    pos[i * 3 + 2] = p.z;
    drift[i * 3] = p.dx;
    drift[i * 3 + 1] = p.dy;
    drift[i * 3 + 2] = p.dz;
    parts[i] = p.part;
    sizes[i] = p.sz;
    phases[i] = p.phase;
    shades[i] = p.shade;
    softs[i] = p.soft;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aDrift', new THREE.BufferAttribute(drift, 3));
  geo.setAttribute('aPart', new THREE.BufferAttribute(parts, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aShade', new THREE.BufferAttribute(shades, 1));
  geo.setAttribute('aSoft', new THREE.BufferAttribute(softs, 1));
  return geo;
}

// 低饱和莫兰迪雾感高定三色系（克制雅致，完美融入星钻树与极光冬夜，绝不刺眼高饱和）
const THEME_GIFT_PALETTES = {
  // 默认冰钻星海：雾感松翠 + 冰川灰蓝 + 淡雅香槟
  silver: [
    { body: '#4fa386', deep: '#1e4c3d', edge: '#e6d7aa', bow: '#f5edd4' }, // 雾感松翠 × 浅香槟金
    { body: '#7aa9c2', deep: '#2d4b5e', edge: '#dee5ee', bow: '#f2f6fa' }, // 冰川雾蓝 × 银月浅金
    { body: '#c4b28a', deep: '#5e5034', edge: '#e8dec0', bow: '#f7f1df' }, // 淡古香槟 × 暖象牙白
  ],
  // 香槟流金：淡香槟 + 雾松绿 + 灰调酒红
  champagne: [
    { body: '#c9b385', deep: '#63512e', edge: '#ebe0be', bow: '#f7f1de' }, // 柔雾香槟 × 淡金丝带
    { body: '#4c9e80', deep: '#1c4a3a', edge: '#e6d7aa', bow: '#f5edd4' }, // 雾感松翠 × 浅香槟
    { body: '#a35668', deep: '#4d202c', edge: '#e6d3ab', bow: '#f5ead2' }, // 烟熏酒红 × 浅金
  ],
  // 玫瑰星粉：干枯玫瑰 + 淡香槟 + 雾月灰蓝
  rose: [
    { body: '#bf88a1', deep: '#5e364a', edge: '#e8d8c5', bow: '#f7eee4' }, // 干枯玫瑰 × 柔玫瑰金
    { body: '#c7b48f', deep: '#615236', edge: '#ece2c5', bow: '#f7f2e4' }, // 淡香槟 × 珍珠白
    { body: '#89a3bd', deep: '#35485c', edge: '#e2e8f0', bow: '#f4f6fa' }, // 雾月灰蓝 × 铂银
  ],
  // 翡翠极光：雾感松翠 + 雾青碧 + 淡香槟
  emerald: [
    { body: '#4ca183', deep: '#1c4a3b', edge: '#e6d7aa', bow: '#f5edd4' }, // 雾感松翠 × 浅香槟
    { body: '#5aa6ab', deep: '#214d54', edge: '#dfece8', bow: '#f2f5e6' }, // 极光雾青 × 浅银金
    { body: '#c4b28a', deep: '#5e5034', edge: '#e8dec0', bow: '#f7f1df' }, // 淡香槟 × 象牙白
  ],
};

export function createSantaSystem(scene, emitBurstFn) {
  const santaGroup = new THREE.Group();
  scene.add(santaGroup);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  const sleighTex = createSantaSleighTexture();
  const sleighMat = new THREE.SpriteMaterial({
    map: sleighTex, color: 0xeaf6ff, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const sleighSprite = new THREE.Sprite(sleighMat);
  sleighSprite.scale.set(12.8, 4.2, 1);
  sleighSprite.visible = false;
  santaGroup.add(sleighSprite);

  // 预构建经典端正比例的超高密度（约 11,500 颗星砂）单共享几何体，运行时零几何分配
  const giftGeo = buildParticleGiftGeometry(0.50, 0.48, 0.50);

  let activePalette = THEME_GIFT_PALETTES.silver;
  let lastColorIdx = -1;

  function nextGiftPalette() {
    // 从当前主题的 3 种克制色中选取，并避免相邻两个完全同色
    let idx = Math.floor(Math.random() * activePalette.length);
    if (idx === lastColorIdx) idx = (idx + 1 + Math.floor(Math.random() * (activePalette.length - 1))) % activePalette.length;
    lastColorIdx = idx;
    return activePalette[idx];
  }

  function createParticleGift(pal) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: GIFT_PARTICLE_VERT,
      fragmentShader: GIFT_PARTICLE_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOpacity: { value: 1.0 },
        uReveal: { value: 0.0 },
        uDissolve: { value: 0.0 },
        uBodyColor: { value: new THREE.Color(pal.body) },
        uBodyDeep: { value: new THREE.Color(pal.deep) },
        uEdgeColor: { value: new THREE.Color(pal.edge) },
        uBowColor: { value: new THREE.Color(pal.bow) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(giftGeo, mat);
    return { obj: points, mat };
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
    const pal = nextGiftPalette();
    const { obj, mat } = createParticleGift(pal);
    // 精致小巧比例，衬托星钻圣诞树主景而不喧宾夺主
    const targetScale = 0.80 + Math.random() * 0.22;
    obj.scale.setScalar(0.01);

    // 从雪橇车厢后方优雅洒落，景深略微前移让礼盒细节清晰通透
    obj.position.set(x - 3.6, y - 0.65, z + 4.2 + (Math.random() - 0.5) * 5.2);

    // 经典 3/4 立体透视朝向，清晰呈现单圈竖丝带、纯净侧面与极简双翼星金蝴蝶结
    const baseTiltX = 0.14 + (Math.random() - 0.5) * 0.18;
    const baseTiltZ = (Math.random() - 0.5) * 0.16;
    const startYaw = (Math.random() < 0.5 ? 1 : -1) * (0.34 + Math.random() * 0.36);
    obj.rotation.set(baseTiltX, startYaw, baseTiltZ);
    santaGroup.add(obj);

    gifts.push({
      obj,
      mat,
      targetScale,
      age: 0,
      vx: (Math.random() - 0.5) * 1.25,
      vy: -1.12 - Math.random() * 0.65,
      vz: (Math.random() - 0.35) * 0.42,
      ry: (0.32 + Math.random() * 0.34) * (Math.random() < 0.5 ? 1 : -1),
      baseTiltX,
      baseTiltZ,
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
        if (flyT > 0.14 && flyT < 0.86 && dropTimer >= 0.85) {
          dropTimer = 0;
          spawnGift(x, y, z);
          if (emitBurstFn) emitBurstFn(x - 3.7, y - 0.45, z, 6, 0.72, 0.12);
        }
      }
    }

    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i];
      g.age += dt;
      g.mat.uniforms.uTime.value = elapsed;

      // 诞生凝聚动画（0.48s 从旋转微尘汇聚成型）
      const rev = Math.min(1, g.age / 0.48);
      const revEase = 1 - Math.pow(1 - rev, 3);
      g.mat.uniforms.uReveal.value = revEase;
      g.obj.scale.setScalar(g.targetScale * (0.28 + 0.72 * revEase));

      g.obj.position.x += (g.vx + Math.sin(elapsed * 1.45 + g.swayPhase) * 0.38) * dt;
      g.obj.position.y += g.vy * dt;
      g.obj.position.z += g.vz * dt;

      // 从容慢旋 + 轻柔摆动，清晰展现立体微砂礼盒与顶部镂空蝴蝶结
      g.obj.rotation.y += g.ry * dt;
      g.obj.rotation.x = g.baseTiltX + Math.sin(elapsed * 1.25 + g.swayPhase) * 0.11;
      g.obj.rotation.z = g.baseTiltZ + Math.cos(elapsed * 1.15 + g.swayPhase) * 0.11;

      const heightAboveSea = g.obj.position.y - TREE_BASE_Y;
      const dissolve = heightAboveSea < 2.3 ? Math.min(1, Math.max(0, 1 - heightAboveSea / 2.3)) : 0.0;
      const fade = heightAboveSea < 2.2 ? Math.max(0, heightAboveSea / 2.2) : 1.0;

      g.mat.uniforms.uDissolve.value = dissolve;
      g.mat.uniforms.uOpacity.value = fade * Math.min(1, g.age / 0.24);

      if (g.obj.position.y <= TREE_BASE_Y + 0.15) {
        if (emitBurstFn) emitBurstFn(g.obj.position.x, TREE_BASE_Y + 0.18, g.obj.position.z, 18, 0.95, 1.08);
        santaGroup.remove(g.obj);
        g.mat.dispose();
        gifts.splice(i, 1);
      }
    }
  }

  function setTheme(th, themeKey) {
    sleighMat.color.set(th.starTint);
    if (themeKey && THEME_GIFT_PALETTES[themeKey]) {
      activePalette = THEME_GIFT_PALETTES[themeKey];
      lastColorIdx = -1;
    }
  }

  return { launchSanta, update, setTheme };
}
