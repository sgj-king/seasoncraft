/**
 * 岁时集 · 微信小程序 VisionKit 实时摄像头全手势控制器
 * 基于官方 wx.createVKSession({ track: { hand: { mode: 1 } } })
 * 支持：
 * - ✊ 握拳 (gesture=3) -> 合拢态 (formed)
 * - 🖐️ 五指张开 (gesture=1) -> 散开态 (scattered)
 * - 👍 点赞 (gesture=6) 或 🤏 捏合 (拇指/食指尖距 < 0.068) -> 照片放大态 (focus)
 * - ✌️ 剪刀手 (gesture=2, 持续防抖) -> 切换下一个节日 3D 模型
 * - 🤚 手掌平移 (origin) -> 360° 慢速旋转
 * - 🔍 手掌远近 (size 面积) -> 平滑缩放模型大小 (0.55x ~ 1.95x)
 * - 内置 5 帧状态防抖 + 无相机权限/低版本自动降级为触控拖拽与双指缩放
 */
const { ensureScope } = require('../../../utils/permission');

class VisionGestureController {
  constructor(callbacks = {}) {
    this.onState = callbacks.onState || (() => {});
    this.onRotate = callbacks.onRotate || (() => {});
    this.onScale = callbacks.onScale || (() => {});
    this.onNextHoliday = callbacks.onNextHoliday || (() => {});
    this.onStatus = callbacks.onStatus || (() => {});

    this.session = null;
    this.active = false;
    this.lastOrigin = null;
    this.baseSize = null;
    this.curScale = 1.0;

    // 防抖计数器
    this.candidateAction = '';
    this.candidateFrames = 0;
    this.lastTriggeredAction = '';
    this.holidayCooldown = 0;
  }

  start() {
    if (this.active) return Promise.resolve({ ok: true, mode: 'visionkit' });
    if (typeof wx === 'undefined' || !wx.createVKSession) {
      this.onStatus('fallback', '当前环境不支持 VisionKit，已自动启用单指旋转 + 双指缩放');
      return Promise.resolve({ ok: false, mode: 'fallback' });
    }

    return ensureScope('scope.camera', {
      title: '需要相机权限',
      content: '用于识别隔空手势交互，画面仅在本地实时处理不会上传。你也可以拒绝后继续使用触控操作。'
    }).then((perm) => {
      if (!perm.ok) {
        this.onStatus('fallback', '未开启相机权限，已自动降级为触控旋转与双指缩放');
        return { ok: false, mode: 'fallback' };
      }
      return new Promise((resolve) => {
        this._startVKSession(resolve);
      });
    });
  }

  _startVKSession(resolve) {
    try {
      const session = wx.createVKSession({
        track: {
          hand: { mode: 1 } // 1 = 摄像头实时检测
        }
      });

      session.on('updateAnchors', (anchors) => {
        if (!this.active || !anchors || !anchors.length) return;
        this._handleAnchor(anchors[0]);
      });

      session.on('removeAnchors', () => {
        this.lastOrigin = null;
        this.candidateAction = '';
        this.candidateFrames = 0;
        if (this.active) {
          this.onStatus('searching', '👁️ 请将手掌置于镜头前 · ✊合拢 🖐️散开 ✌️切造型');
        }
      });

      session.start((errno) => {
        if (errno) {
          this.onStatus('fallback', '摄像头手势启动受限，已切换为触控与双指缩放');
          resolve({ ok: false, mode: 'fallback' });
        } else {
          this.session = session;
          this.active = true;
          this.onStatus('active', '👁️ VisionKit 隔空手势已就绪 · ✊合拢 🖐️散开 ✌️切造型');
          resolve({ ok: true, mode: 'visionkit' });
        }
      });
    } catch (e) {
      this.onStatus('fallback', '当前基础库暂不支持 VisionKit，已启用触控降级');
      resolve({ ok: false, mode: 'fallback' });
    }
  }

  _handleAnchor(anchor) {
    const now = Date.now();
    const origin = anchor.origin || { x: 0.5, y: 0.5 };
    const size = anchor.size || { width: 0.25, height: 0.25 };
    const pts = anchor.points || [];
    const gesture = typeof anchor.gesture === 'number' ? anchor.gesture : -1;

    // 1. 手掌平移 -> 360° 平滑旋转视角
    if (this.lastOrigin) {
      const dx = (origin.x - this.lastOrigin.x) * 340;
      const dy = (origin.y - this.lastOrigin.y) * 260;
      if (Math.abs(dx) > 1.2 || Math.abs(dy) > 1.2) {
        this.onRotate(dx, dy);
      }
    }
    this.lastOrigin = { x: origin.x, y: origin.y };

    // 2. 手掌远近（面积变化） -> 平滑缩放模型大小
    const area = Math.max(0.01, (size.width || 0.2) * (size.height || 0.2));
    if (!this.baseSize) this.baseSize = area;
    const ratio = Math.sqrt(area / this.baseSize);
    const targetScale = Math.max(0.55, Math.min(1.95, ratio));
    this.curScale += (targetScale - this.curScale) * 0.16;
    this.onScale(this.curScale);

    // 3. 检测捏合距离（拇指尖 pts[4] 与食指尖 pts[8]）
    let isPinch = false;
    if (pts.length > 8 && pts[4] && pts[8]) {
      const d = Math.hypot(pts[4].x - pts[8].x, pts[4].y - pts[8].y);
      if (d < 0.068) isPinch = true;
    }

    // 4. 映射离散手势并进行 5 帧防抖判定
    let action = '';
    if (isPinch || gesture === 6) action = 'focus';          // 🤏捏合 / 👍点赞 -> 照片放大态
    else if (gesture === 3) action = 'formed';               // ✊握拳 -> 合拢态
    else if (gesture === 1) action = 'scattered';            // 🖐️布(五指张开) -> 散开态
    else if (gesture === 2) action = 'nextHoliday';          // ✌️剪刀手 -> 切换节日造型

    if (!action) {
      this.candidateFrames = 0;
      this.candidateAction = '';
      return;
    }

    if (action === this.candidateAction) {
      this.candidateFrames += 1;
    } else {
      this.candidateAction = action;
      this.candidateFrames = 1;
    }

    const threshold = action === 'nextHoliday' ? 10 : 5;
    if (this.candidateFrames === threshold) {
      if (action === 'nextHoliday') {
        if (now - this.holidayCooldown > 1800) {
          this.holidayCooldown = now;
          this.onNextHoliday();
          this.onStatus('active', '✌️ 剪刀手 · 已切换下一个 3D 节日模型');
        }
      } else if (action !== this.lastTriggeredAction) {
        this.lastTriggeredAction = action;
        this.onState(action);
        const labels = {
          formed: '✊ 握拳 · 模型合拢（移动旋转 / 远近缩放）',
          scattered: '🖐️ 五指张开 · 星河散开漫游',
          focus: '🤏 抓取照片 · 回忆放大特写'
        };
        this.onStatus('active', labels[action] || '👁️ VisionKit 手势追踪中');
      }
    }
  }

  stop(silent = false) {
    const wasActive = this.active;
    this.active = false;
    this.lastOrigin = null;
    this.baseSize = null;
    if (this.session) {
      try { this.session.stop(); } catch (e) {}
      this.session = null;
    }
    if (wasActive && !silent) {
      this.onStatus('off', '触控模式 · 点击夜空放烟花');
    }
  }
}

module.exports = { VisionGestureController };
