// 星钻圣诞树 · 正交指型手势引擎（四指二进制编码彻底消除误触：比耶看/切照片 · 握拳收照 · 五指散星云）
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export function createGestureController({ video, camBox, gestureBtn, onToast, onToggleChange, onActiveGesture, handlers }) {
  let handLandmarker = null;
  let running = false;
  let loopTimer = null;

  let lastVideoTime = -1;
  const INFER_INTERVAL_MS = 85; // ~12fps 独立推理，与 3D 渲染零争抢更丝滑

  let lastRawPose = 'NONE';
  let stableFrames = 0;
  let lastActionAt = 0;
  let wasPaused = false;

  // 比耶看照片边沿状态机：比一次 ✌️ 触发打开/切下一张，松开两帧后自动重新武装，绝不连跳
  let peaceArmed = true;
  let peaceHoldFrames = 0;
  let nonPeaceFrames = 0;
  let lastPeaceAt = 0;

  let activePoseKey = '';

  const dist3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.65);

  const setActivePose = (key) => {
    if (key !== activePoseKey) {
      activePoseKey = key;
      onActiveGesture?.(key);
    }
  };

  // 计算手指 PIP 关节伸直度（余弦值，抗手掌倾斜）
  function fingerStraightness(lm, mcp, pip, tip) {
    const v1x = lm[pip].x - lm[mcp].x;
    const v1y = lm[pip].y - lm[mcp].y;
    const v1z = (lm[pip].z - lm[mcp].z) * 0.6;
    const v2x = lm[tip].x - lm[pip].x;
    const v2y = lm[tip].y - lm[pip].y;
    const v2z = (lm[tip].z - lm[pip].z) * 0.6;
    const m1 = Math.hypot(v1x, v1y, v1z) || 1e-5;
    const m2 = Math.hypot(v2x, v2y, v2z) || 1e-5;
    return (v1x * v2x + v1y * v2y + v1z * v2z) / (m1 * m2);
  }

  // 严格正交的四指编码分类（每个手势独占独立指型组合，数学上互不重叠）
  function classifyHand(lm) {
    const wrist = lm[0];
    const palm = Math.max(0.055, dist3(wrist, lm[9]), dist3(lm[5], lm[17]) * 1.18);

    const isExt = (mcp, pip, tip) => {
      const straight = fingerStraightness(lm, mcp, pip, tip);
      return straight > 0.56 && dist3(lm[tip], wrist) > dist3(lm[pip], wrist) * 1.09;
    };
    const isCurl = (mcp, pip, tip) => {
      const straight = fingerStraightness(lm, mcp, pip, tip);
      return straight < 0.34 || dist3(lm[tip], wrist) < dist3(lm[pip], wrist) * 1.06;
    };

    const idxExt = isExt(5, 6, 8), idxCurl = isCurl(5, 6, 8);
    const midExt = isExt(9, 10, 12), midCurl = isCurl(9, 10, 12);
    const ringExt = isExt(13, 14, 16), ringCurl = isCurl(13, 14, 16);
    const pinkyExt = isExt(17, 18, 20), pinkyCurl = isCurl(17, 18, 20);

    const thumbOut = dist3(lm[4], lm[5]) / palm > 0.56 && dist3(lm[4], lm[17]) / palm > 0.90;
    const thumbUp = thumbOut && (lm[2].y - lm[4].y) > palm * 0.36;

    // 1. ✌️ 比耶（1100：食指+中指伸直，无名指+小指握紧）→ 打开照片 / 切下一张（识别率最高！）
    if (idxExt && midExt && ringCurl && pinkyCurl) {
      return 'PEACE';
    }
    // 2. 🤘 摇滚（1001：食指+小指伸直，中指+无名指握紧）→ 盛大五彩烟花
    if (idxExt && pinkyExt && midCurl && ringCurl) {
      return 'ROCK';
    }
    // 3. 👍 竖大拇指（0000 + 拇指笔直向上）→ 召唤星光雪橇
    if (thumbUp && idxCurl && midCurl && ringCurl && pinkyCurl) {
      return 'THUMB_UP';
    }
    // 4. ✊ 握拳（0000：四指全部握紧）→ 收起照片 / 聚拢圣诞树
    if (idxCurl && midCurl && ringCurl && pinkyCurl) {
      return 'FIST';
    }
    // 5. 🖐 五指充分张开（1111 + 拇指外展 + 指缝张开）→ 散落星云 + 移掌 3D 旋转
    const vSpread = dist3(lm[8], lm[12]) / palm > 0.16;
    if (idxExt && midExt && ringExt && pinkyExt && thumbOut && vSpread) {
      return 'OPEN';
    }

    return 'NEUTRAL';
  }

  function scheduleNext() {
    if (!running) return;
    loopTimer = setTimeout(detectStep, INFER_INTERVAL_MS);
  }

  function detectStep() {
    if (!running) return;
    try {
      if (video.readyState < 2 || !handLandmarker) return;
      if (video.currentTime === lastVideoTime) return;
      lastVideoTime = video.currentTime;
      const now = performance.now();

      const paused = handlers.isTypingPaused?.() ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'INPUT';
      if (paused) {
        if (!wasPaused) {
          wasPaused = true;
          lastRawPose = 'NONE';
          stableFrames = 0;
          peaceHoldFrames = 0;
          nonPeaceFrames = 0;
          setActivePose('');
        }
        return;
      } else if (wasPaused) {
        wasPaused = false;
        lastActionAt = now + 350;
        peaceArmed = false;
        peaceHoldFrames = 0;
        nonPeaceFrames = 0;
      }

      const res = handLandmarker.detectForVideo(video, now);
      const lm = res.landmarks?.[0];

      if (!lm) {
        lastRawPose = 'NONE';
        stableFrames = 0;
        peaceHoldFrames = 0;
        nonPeaceFrames = 0;
        peaceArmed = true;
        setActivePose('');
        return;
      }

      const pose = classifyHand(lm);
      const photoOpen = handlers.isPhotoOpen();

      // 跟踪 ✌️ 比耶状态与重新武装（离开比耶 2 帧即重新就绪，再比一次立刻切下一张）
      if (pose === 'PEACE') {
        peaceHoldFrames++;
        nonPeaceFrames = 0;
      } else {
        peaceHoldFrames = 0;
        nonPeaceFrames++;
        if (nonPeaceFrames >= 2) peaceArmed = true;
      }

      if (pose === lastRawPose) stableFrames++;
      else { lastRawPose = pose; stableFrames = 1; }

      // 实时在小框中点亮对应手势图标
      if (pose !== 'NEUTRAL' && pose !== 'NONE') setActivePose(pose);
      else setActivePose('');

      // 1. ✌️ 比耶：极速精准触发（稳持 2 帧 ≈ 120ms），打开照片 → 再比关闭 → 再比打开下一张（循环）
      if (pose === 'PEACE' && peaceHoldFrames >= 2 && peaceArmed && now - lastActionAt > 650) {
        peaceArmed = false;
        lastActionAt = now;
        lastPeaceAt = now;
        handlers.onPhotoNext?.();
        return;
      }

      // 照片打开时：除 ✌️ 切下一张外，仅响应刻意稳持的 ✊ 握拳（5 帧 ≈ 300ms）收起照片，屏蔽其他手势防止任何干扰
      if (photoOpen) {
        if (pose === 'FIST' && stableFrames >= 5 && now - lastPeaceAt > 820 && now - lastActionAt > 780) {
          lastActionAt = now;
          handlers.onClosePhoto?.();
        }
        return;
      }

      // 2. 🖐 五指张开：移掌 3D 环绕视角（放开 ✌️ 后 900ms 内静默防误触）
      if (pose === 'OPEN' && now - lastPeaceAt > 900) {
        const mirrorCenterX = (1.0 - lm[9].x) - 0.5;
        const centerY = lm[9].y - 0.5;
        const dRotY = Math.abs(mirrorCenterX) > 0.08 ? mirrorCenterX * 0.14 : 0;
        const dRotX = Math.abs(centerY) > 0.12 ? centerY * 0.045 : 0;
        if (dRotY || dRotX) handlers.onPalmSteer?.(dRotY, dRotX);
      }

      // 3. 其他离散仪式手势
      const reqFrames = pose === 'OPEN' ? 4 : 3;
      if (stableFrames >= reqFrames && now - lastActionAt > 920) {
        if (pose === 'FIST') {
          lastActionAt = now;
          handlers.onGatherTree?.();
        } else if (pose === 'OPEN' && now - lastPeaceAt > 900) {
          lastActionAt = now;
          handlers.onScatterNebula?.();
        } else if (pose === 'ROCK') {
          lastActionAt = now;
          handlers.onFirework?.();
        } else if (pose === 'THUMB_UP') {
          lastActionAt = now;
          handlers.onSanta?.();
        }
      }
    } finally {
      scheduleNext();
    }
  }

  function setGestureLabel(text) {
    const lbl = gestureBtn?.querySelector('.row-label');
    if (lbl) lbl.textContent = text;
    else if (gestureBtn) gestureBtn.textContent = text;
  }

  async function toggle() {
    if (running) {
      running = false;
      clearTimeout(loopTimer);
      loopTimer = null;
      setActivePose('');
      setGestureLabel('手势控制');
      gestureBtn.classList.remove('active');
      camBox.hidden = true;
      video.srcObject?.getTracks().forEach((t) => t.stop());
      onToggleChange?.(false);
      return;
    }
    setGestureLabel('加载离线模型…');
    try {
      if (!handLandmarker) {
        const vision = await FilesetResolver.forVisionTasks('./vendor/mediapipe/wasm');
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: './vendor/mediapipe/hand_landmarker.task', delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.65,
          minHandPresenceConfidence: 0.65,
          minTrackingConfidence: 0.65,
        });
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 224, height: 168, frameRate: { ideal: 12, max: 15 } },
      });
      video.srcObject = stream;
      running = true;
      lastVideoTime = -1;
      peaceArmed = true;
      peaceHoldFrames = 0;
      nonPeaceFrames = 0;
      lastPeaceAt = 0;
      camBox.hidden = false;
      setGestureLabel('手势控制');
      gestureBtn.classList.add('active');
      setActivePose('');
      onToggleChange?.(true);
      scheduleNext();
    } catch {
      setGestureLabel('手势控制');
      onToast('摄像头未授权或需通过本地链接打开');
    }
  }

  gestureBtn.addEventListener('click', toggle);
  return { toggle };
}
