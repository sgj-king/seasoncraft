/**
 * 岁时集 · VisionKit 实时摄像头手势控制器（合规按需授权版）
 * 仅在用户主动点击开启时通过 ensureScope('scope.camera') 申请权限；
 * 拒绝或基础库不支持时自动平滑降级为单指旋转 + 双指缩放。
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

    this.candidateAction = '';
    this.candidateFrames = 0;
    this.lastTriggeredAction = '';
    this.holidayCooldown = 0;
  }

  start() {
    if (this.active) return Promise.resolve({ ok: true, mode: 'visionkit' });
    if (typeof wx === 'undefined' || !wx.createVKSession) {
      this.onStatus('fallback', '当前环境不支持隔空手势，已保持单指旋转与双指缩放');
      return Promise.resolve({ ok: false, mode: 'fallback' });
    }

    return ensureScope('scope.camera', {
      title: '开启摄像头用于隔空手势',
      content: '仅在本地实时识别手势控制 3D 粒子，画面不会上传或留存；不开启也可用手指旋转缩放。'
    }).then((perm) => {
      if (!perm.ok) {
        this.onStatus('fallback', '未开启相机权限，已切换为触控旋转与双指缩放');
        return { ok: false, mode: 'fallback' };
      }
      return new Promise((resolve) => this._startVKSession(resolve));
    });
  }

  _startVKSession(resolve) {
    try {
      const session = wx.createVKSession({ track: { hand: { mode: 1 } } });
      session.on('updateAnchors', (anchors) => {
        if (!this.active || !anchors || !anchors.length) return;
        this._handleAnchor(anchors[0]);
      });
      session.on('removeAnchors', () => {
        this.lastOrigin = null;
        this.candidateAction = '';
        this.candidateFrames = 0;
        if (this.active) {
          this.onStatus('searching', '请将手掌置于镜头前 · 握拳合拢 / 张掌散开 / 比耶切造型');
        }
      });
      session.start((errno) => {
        if (errno) {
          this.onStatus('fallback', '摄像头手势暂不可用，已切换为触控旋转与双指缩放');
          resolve({ ok: false, mode: 'fallback' });
        } else {
          this.session = session;
          this.active = true;
          this.onStatus('active', '隔空手势已开启 · 握拳合拢 / 张掌散开 / 捏合特写 / 比耶切造型');
          resolve({ ok: true, mode: 'visionkit' });
        }
      });
    } catch (e) {
      this.onStatus('fallback', '当前基础库暂不支持 VisionKit，已启用触控模式');
      resolve({ ok: false, mode: 'fallback' });
    }
  }

  _handleAnchor(anchor) {
    const now = Date.now();
    const origin = anchor.origin || { x: 0.5, y: 0.5 };
    const size = anchor.size || { width: 0.25, height: 0.25 };
    const pts = anchor.points || [];
    const gesture = typeof anchor.gesture === 'number' ? anchor.gesture : -1;

    if (this.lastOrigin) {
      const dx = (origin.x - this.lastOrigin.x) * 340;
      const dy = (origin.y - this.lastOrigin.y) * 260;
      if (Math.abs(dx) > 1.2 || Math.abs(dy) > 1.2) this.onRotate(dx, dy);
    }
    this.lastOrigin = { x: origin.x, y: origin.y };

    const area = Math.max(0.01, (size.width || 0.2) * (size.height || 0.2));
    if (!this.baseSize) this.baseSize = area;
    const ratio = Math.sqrt(area / this.baseSize);
    const targetScale = Math.max(0.55, Math.min(1.95, ratio));
    this.curScale += (targetScale - this.curScale) * 0.16;
    this.onScale(this.curScale);

    let isPinch = false;
    if (pts.length > 8 && pts[4] && pts[8]) {
      const d = Math.hypot(pts[4].x - pts[8].x, pts[4].y - pts[8].y);
      if (d < 0.068) isPinch = true;
    }

    let action = '';
    if (isPinch || gesture === 6) action = 'focus';
    else if (gesture === 3) action = 'formed';
    else if (gesture === 1) action = 'scattered';
    else if (gesture === 2) action = 'nextHoliday';

    if (!action) {
      this.candidateFrames = 0;
      this.candidateAction = '';
      return;
    }

    if (action === this.candidateAction) this.candidateFrames += 1;
    else {
      this.candidateAction = action;
      this.candidateFrames = 1;
    }

    const threshold = action === 'nextHoliday' ? 10 : 5;
    if (this.candidateFrames === threshold) {
      if (action === 'nextHoliday') {
        if (now - this.holidayCooldown > 1800) {
          this.holidayCooldown = now;
          this.onNextHoliday();
          this.onStatus('active', '已切换下一个 3D 粒子造型');
        }
      } else if (action !== this.lastTriggeredAction) {
        this.lastTriggeredAction = action;
        this.onState(action);
        const labels = {
          formed: '已合拢造型（移动手掌旋转 / 远近缩放）',
          scattered: '已散开星河漫游',
          focus: '已切至照片回忆特写'
        };
        this.onStatus('active', labels[action] || '隔空手势追踪中');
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
      this.onStatus('off', '单指旋转 · 双指缩放 · 点击照片卡放大查看');
    }
  }
}

module.exports = { VisionGestureController };
