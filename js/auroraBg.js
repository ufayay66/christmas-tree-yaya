// 星钻圣诞树 · 克制电影感远空微光极光与远山松林剪影背景层（不抢主树、地面纯净无杂纹）
import * as THREE from 'three';

const AURORA_BG_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const AURORA_BG_FRAG = `
  precision highp float;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uParallax;
  varying vec2 vUv;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  // 清晰优雅的远山针叶松林剪影（两侧错落挺拔、中央山谷平缓，衬托星钻圣诞树）
  float pineForestHeight(float x, float screenX) {
    float edgeFactor = abs(screenX - 0.5) * 2.0;
    float valley = 0.345 + 0.044 * pow(edgeFactor, 1.65);
    float h = valley;

    for (int layer = 0; layer < 3; layer++) {
      float fl = float(layer);
      float freq = mix(20.0, 48.0, fl * 0.5);
      float sx = x * freq + fl * 11.73;
      float id = floor(sx);
      float fx = fract(sx) - 0.5;
      float rnd = hash11(id + fl * 91.7);
      float treeCenter = (rnd - 0.5) * 0.30;
      float dx = abs(fx - treeCenter);

      float sideBoost = 0.48 + 0.95 * smoothstep(0.06, 0.50, abs(screenX - 0.5));
      float treeH = (0.032 + 0.068 * hash11(id * 1.9 + fl * 31.3)) * sideBoost * (1.0 - fl * 0.14);
      float baseW = 0.44 + 0.18 * hash11(id * 2.7 + fl * 17.1);

      float cone = max(0.0, 1.0 - dx / baseW);
      float tier = 0.85 + 0.15 * sin(cone * 26.0 + rnd * 6.28);
      float profile = pow(cone, 1.25) * tier * treeH;
      h = max(h, valley + profile);
    }
    return h;
  }

  // 轻柔若隐若现的远空丝绒蓝绿极光（带带宽早退，避免在无极光像素空跑 fbm，性能提升 5 倍+）
  vec3 renderAurora(vec2 uv, float t) {
    vec3 col = vec3(0.0);
    float x = uv.x;

    vec3 cCore = vec3(0.008, 0.137, 0.157);
    vec3 cMid  = vec3(0.003, 0.063, 0.084);
    vec3 cTop  = vec3(0.001, 0.020, 0.033);

    // 主极光丝带：仅在丝带包络内计算 fbm
    float mainCurve = 0.96 - x * 0.24
      + 0.028 * sin(x * 4.6 - t * 0.28)
      + 0.014 * sin(x * 9.5 + t * 0.36)
      - 0.036 * exp(-pow((x - 0.78) * 5.0, 2.0));

    float dy1 = uv.y - mainCurve;
    if (dy1 > -0.14 && dy1 < 0.32) {
      float band1 = exp(-pow(min(dy1, 0.0) * 32.0, 2.0)) * exp(-max(dy1, 0.0) * 14.0);
      band1 *= smoothstep(-0.02, 0.10, x) * smoothstep(0.98, 0.72, x);
      if (band1 > 0.003) {
        float silk1 = 0.52 + 0.48 * fbm(vec2(x * 4.8 - t * 0.15, uv.y * 2.2 - t * 0.07));
        vec3 a1 = mix(cCore, cMid, smoothstep(-0.006, 0.055, dy1));
        a1 = mix(a1, cTop, smoothstep(0.05, 0.15, dy1));
        float centerYield = 1.0 - 0.36 * exp(-pow((x - 0.50) * 5.2, 2.0));
        col += a1 * (band1 * silk1) * 0.52 * centerYield;
      }
    }

    // 右上柔和回旋薄幕：仅在右侧区域计算
    if (x > 0.42 && uv.y > 0.52) {
      float curlEnv = exp(-pow((x - 0.80) * 6.0, 2.0));
      if (curlEnv > 0.005) {
        float curlCurve = 0.715 + 0.026 * sin((x - 0.70) * 10.0 - t * 0.32);
        float dy2 = uv.y - curlCurve;
        if (dy2 > -0.14 && dy2 < 0.38) {
          float band2 = exp(-pow(min(dy2, 0.0) * 28.0, 2.0)) * exp(-max(dy2, 0.0) * 9.5) * curlEnv;
          if (band2 > 0.003) {
            float silk2 = 0.55 + 0.45 * fbm(vec2(x * 11.0 + t * 0.17, uv.y * 1.4 - t * 0.11));
            vec3 a2 = mix(cCore * 1.18, cMid, smoothstep(-0.006, 0.075, dy2));
            a2 = mix(a2, cTop, smoothstep(0.065, 0.20, dy2));
            col += a2 * (band2 * silk2) * 0.54;
          }
        }
      }
    }

    return col;
  }

  // 静谧远空细星
  float renderStars(vec2 uv, float t) {
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 st = vec2(uv.x * aspect, uv.y);
    float s = 0.0;

    vec2 g1 = floor(st * 94.0);
    vec2 f1 = fract(st * 94.0) - 0.5;
    float r1 = hash21(g1);
    if (r1 > 0.946) {
      vec2 off = (vec2(hash21(g1 + 1.3), hash21(g1 + 7.1)) - 0.5) * 0.68;
      float d = length(f1 - off);
      float tw = 0.5 + 0.5 * sin(t * (1.3 + r1 * 2.4) + r1 * 40.0);
      s += smoothstep(0.095, 0.0, d) * tw * 0.16;
    }

    vec2 g2 = floor(st * 38.0);
    vec2 f2 = fract(st * 38.0) - 0.5;
    float r2 = hash21(g2 + 19.7);
    if (r2 > 0.976) {
      vec2 off = (vec2(hash21(g2 + 3.7), hash21(g2 + 9.2)) - 0.5) * 0.62;
      float d = length(f2 - off);
      float tw = 0.6 + 0.4 * sin(t * (1.8 + r2 * 2.0) + r2 * 25.0);
      s += exp(-d * d * 240.0) * tw * 0.30;
    }
    return s;
  }

  void main() {
    vec2 uv = vUv;
    float px = uv.x + uParallax * 0.022;

    // 1. 深邃极夜墨蓝天幕 + 树冠背后柔和雾蓝地平线背光（让暗色松林剪影清晰浮现）
    vec3 skyZenith  = vec3(0.0004, 0.0014, 0.0038);
    vec3 skyMid     = vec3(0.0010, 0.0034, 0.0076);
    vec3 skyHorizon = vec3(0.0078, 0.0205, 0.0325);
    float horizonGlow = exp(-pow((uv.y - 0.375) * 6.2, 2.0));
    vec3 col = mix(skyMid, skyZenith, smoothstep(0.42, 0.94, uv.y));
    col += (skyHorizon - skyMid) * horizonGlow * 0.96;

    // 2. 静谧远空微星 + 克制柔美北极光薄纱（仅在天空区域执行计算）
    if (uv.y > 0.32) {
      float skyMask = smoothstep(0.32, 0.44, uv.y);
      float stars = renderStars(vec2(uv.x + uParallax * 0.010, uv.y), uTime);
      col += vec3(0.55, 0.72, 0.88) * stars * skyMask;

      if (uv.y > 0.38) {
        vec3 aurora = renderAurora(vec2(uv.x + uParallax * 0.012, uv.y), uTime);
        col += aurora * smoothstep(0.38, 0.50, uv.y);
      }
    }

    // 3. 清晰的远山暗色针叶松林剪影（仅在地平线带计算，节省 75% 屏幕像素）
    if (uv.y > 0.31 && uv.y < 0.54) {
      float forestH = pineForestHeight(px, uv.x);
      float inForest = 1.0 - smoothstep(forestH - 0.004, forestH + 0.004, uv.y);
      float aboveGround = smoothstep(0.315, 0.345, uv.y);
      float forestMask = inForest * aboveGround;
      vec3 forestCol = mix(vec3(0.0014, 0.0038, 0.0068), vec3(0.0002, 0.0007, 0.0014), smoothstep(0.33, forestH, uv.y));
      col = mix(col, forestCol, forestMask * 0.97);
    }

    // 4. 底部纯净深邃极夜地面（零杂乱纹理，平滑过渡托起脚下 3D 银河星海）
    if (uv.y < 0.355) {
      float groundMask = 1.0 - smoothstep(0.305, 0.355, uv.y);
      float depth = clamp((0.34 - uv.y) / 0.34, 0.0, 1.0);
      vec3 groundCol = mix(vec3(0.0020, 0.0056, 0.0105), vec3(0.0005, 0.0016, 0.0036), pow(depth, 0.75));
      // 仅保留极微弱的中央径向环境光衬托银河中心，无任何波纹或裂纹
      float centerSoft = exp(-pow((uv.x - 0.5) * 3.2, 2.0)) * (1.0 - depth * 0.65);
      groundCol += vec3(0.0012, 0.0036, 0.0062) * centerSoft;
      col = mix(col, groundCol, groundMask);
    }

    // 柔和四周轻暗角
    float vig = 1.0 - 0.26 * dot((uv - 0.5) * vec2(1.10, 1.0), (uv - 0.5) * vec2(1.10, 1.0));
    col *= clamp(vig, 0.64, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createAuroraBackdrop(scene) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: AURORA_BG_VERT,
    fragmentShader: AURORA_BG_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uParallax: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  scene.add(mesh);

  return {
    mesh,
    update(elapsed, rotY = 0) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uParallax.value = rotY;
    },
    resize(w, h) {
      mat.uniforms.uResolution.value.set(w, h);
    },
  };
}
