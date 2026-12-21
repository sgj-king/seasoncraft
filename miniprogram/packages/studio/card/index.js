const { MiniParticleEngine } = require('../utils/fireworks');
const { fetchCard, resolveMediaUrl, resolveMediaUrls } = require('../../../utils/api');
const { AD_UNITS } = require('../../../utils/config');
const app = getApp();

function formatRemaining(ms) {
  if (ms <= 0) return '00天 00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(d).padStart(2, '0')}天 ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

Page({
  data: {
    themeClass: 'theme-dark',
    cardId: '',
    isOwner: false,
    auditStatus: 'pass',
    loadError: '',

    recipient: '老朋友',
    title: 'Merry Christmas',
    message: '愿冬日的星光落在你的肩头\n愿这一年的温柔与惊喜都如约而至',
    effect: 'tree',
    theme: '#7CC8FF',
    sealChar: '启',
    unlockAt: '',
    photoUrl: '',
    photoUrls: [],
    voiceUrl: '',
    voiceDuration: 0,

    isLocked: false,
    countdownText: '',
    isUnsealed: false,
    holdProgress: 0,
    isPlayingVoice: false,
    zoomPercent: 100,
    nativeAdUnitId: AD_UNITS.openBottomNative || '',
    nativeAdHidden: false
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onLoad(options = {}) {
    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.audioCtx) {
      this.audioCtx.onEnded(() => this.setData({ isPlayingVoice: false }));
      this.audioCtx.onError(() => this.setData({ isPlayingVoice: false }));
    }
    const id = options.id || '';
    this.setData({ cardId: id });
    if (!id) return;
    fetchCard(id)
      .then((d) => this.applyCard(d))
      .catch((err) => {
        this.setData({ loadError: (err && err.message) || '贺卡不存在或暂不可查看' });
      });
  },

  applyCard(d) {
    if (!d) return;
    this.setData({
      isOwner: Boolean(d.isOwner),
      auditStatus: d.auditStatus || 'pass',
      loadError: '',
      recipient: d.recipient || this.data.recipient,
      title: d.title || this.data.title,
      message: d.message || this.data.message,
      effect: d.effect || 'nianshou',
      theme: d.theme || 'gold',
      sealChar: d.sealChar || '启',
      unlockAt: d.unlockAt || '',
      photoUrl: d.photoUrl || (Array.isArray(d.photoUrls) && d.photoUrls[0]) || '',
      photoUrls: Array.isArray(d.photoUrls) && d.photoUrls.length ? d.photoUrls : (d.photoUrl ? [d.photoUrl] : []),
      voiceUrl: d.voiceUrl || '',
      voiceDuration: d.voiceDuration || 0
    });
    if (this.engine) {
      this.engine.setConfig(this.data.effect, this.data.theme);
      this.engine.setEditorial({
        title: this.data.title,
        message: this.data.message,
        recipient: this.data.recipient,
        hint: '单指旋转 · 双指缩放 · 点照片卡可放大查看'
      });
      this.loadPhotosIntoEngine(this.data.photoUrls);
    }
    this.initCapsuleTimer();
  },

  loadPhotosIntoEngine(urls) {
    const list = (urls || []).filter(Boolean);
    if (!list.length || !this.engine || !this.engine.canvas || !this.engine.canvas.createImage) return;
    const loaded = new Array(list.length).fill(null);
    list.forEach((url, idx) => {
      resolveMediaUrl(url)
        .catch(() => url)
        .then((resolvedUrl) => {
          if (!this.engine || !this.engine.canvas || !this.engine.canvas.createImage) return;
          const im = this.engine.canvas.createImage();
          im.onload = () => {
            loaded[idx] = { img: im, caption: `好友分享的照片 ${idx + 1}`, url: resolvedUrl };
            if (this.engine) this.engine.setPhotoImages(loaded.filter(Boolean));
          };
          im.src = resolvedUrl;
        });
    });
  },

  initCapsuleTimer() {
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    if (!this.data.unlockAt) {
      this.setData({ isLocked: false });
      return;
    }
    const raw = String(this.data.unlockAt).trim();
    const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
    const parsed = hasTz ? Date.parse(raw) : Date.parse(raw.replace(/-/g, '/').replace('T', ' '));
    const targetMs = Number.isNaN(parsed) ? Date.parse(raw) : parsed;
    if (!targetMs || Number.isNaN(targetMs) || targetMs <= Date.now()) {
      this.setData({ isLocked: false });
      return;
    }
    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        clearInterval(this.capsuleTimer);
        this.setData({ isLocked: false, countdownText: '' });
      } else {
        this.setData({ isLocked: true, countdownText: formatRemaining(diff) });
      }
    };
    update();
    this.capsuleTimer = setInterval(update, 1000);
  },

  initCardCanvas() {
    wx.createSelectorQuery()
      .select('#cardCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const canvas = res[0].node;
        const { width, height } = res[0];
        if (!width || !height) return;
        const dpr = Math.min((wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.getContext('2d').scale(dpr, dpr);
        if (this.engine) this.engine.stop();
        this.engine = new MiniParticleEngine(canvas, width, height, {
          effect: this.data.effect,
          theme: this.data.theme,
          themeHex: this.data.theme && this.data.theme.startsWith('#') ? this.data.theme : undefined,
          centerYRatio: 0.36,
          scaleBoost: 0.96,
          editorial: {
            title: this.data.title,
            message: this.data.message,
            recipient: this.data.recipient,
            hint: '单指旋转 · 双指缩放 · 点照片卡可放大查看'
          }
        });
        this.engine.start();
        this.engine.salvo();
        this.loadPhotosIntoEngine(this.data.photoUrls);
      });
  },

  onReady() {
    if (this.data.isUnsealed) this.initCardCanvas();
  },

  onHide() {
    if (this.audioCtx) {
      try { this.audioCtx.stop(); } catch (e) {}
    }
  },

  onUnload() {
    if (this.engine) this.engine.stop();
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    if (this.holdTimer) clearInterval(this.holdTimer);
    if (this.audioCtx) {
      try { this.audioCtx.destroy(); } catch (e) {}
      this.audioCtx = null;
    }
  },

  noop() {},

  onForcePreview() {
    if (!this.data.isOwner) return;
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    this.setData({ isLocked: false });
  },

  onHoldStart() {
    if (this.data.isUnsealed) return;
    if (this.holdTimer) clearInterval(this.holdTimer);
    this.holdTimer = setInterval(() => {
      const next = Math.min(1, this.data.holdProgress + 0.1);
      this.setData({ holdProgress: next });
      if (next >= 1) {
        clearInterval(this.holdTimer);
        if (wx.vibrateShort) wx.vibrateShort({ type: 'heavy' });
        this.setData({ isUnsealed: true, holdProgress: 1 }, () => {
          setTimeout(() => this.initCardCanvas(), 60);
        });
      }
    }, 75);
  },

  onHoldEnd() {
    if (this.data.isUnsealed) return;
    if (this.holdTimer) clearInterval(this.holdTimer);
    this.setData({ holdProgress: 0 });
  },

  onToggleVoice() {
    if (!this.audioCtx || !this.data.voiceUrl) return;
    if (this.data.isPlayingVoice) {
      this.audioCtx.pause();
      this.setData({ isPlayingVoice: false });
      return;
    }
    resolveMediaUrl(this.data.voiceUrl)
      .then((resolvedUrl) => {
        if (!this.audioCtx) return;
        this.audioCtx.src = resolvedUrl;
        this.audioCtx.play();
        this.setData({ isPlayingVoice: true });
      })
      .catch(() => {
        wx.showToast({ title: '语音加载失败', icon: 'none' });
      });
  },

  onPreviewPhoto() {
    const urls = this.data.photoUrls && this.data.photoUrls.length ? this.data.photoUrls : (this.data.photoUrl ? [this.data.photoUrl] : []);
    if (!urls.length) return;
    resolveMediaUrls(urls).then((resolved) => wx.previewImage({ urls: resolved }));
  },

  onZoomIn() {
    if (!this.engine) return;
    this.setData({ zoomPercent: this.engine.zoomBy(0.28) });
  },

  onZoomOut() {
    if (!this.engine) return;
    this.setData({ zoomPercent: this.engine.zoomBy(-0.28) });
  },

  onZoomReset() {
    if (!this.engine) return;
    this.setData({ zoomPercent: this.engine.resetView() });
  },

  onTouchStart(e) {
    const t = e.touches || [];
    if (t.length >= 2) {
      this._pinchDist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      this._baseScale = this.engine ? this.engine.targetScale : 1.0;
      this._wasPinch = true;
      this._movedDist = 999;
    } else if (t[0]) {
      this._pinchDist = 0;
      this._wasPinch = false;
      this._movedDist = 0;
      this._lastTouch = { x: t[0].clientX, y: t[0].clientY };
    }
  },

  onTouchMove(e) {
    if (!this.engine) return;
    const t = e.touches || [];
    if (t.length >= 2 && this._pinchDist) {
      const dist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      const pct = this.engine.setScale((this._baseScale || 1.0) * (dist / this._pinchDist));
      if (Math.abs(pct - this.data.zoomPercent) >= 3) this.setData({ zoomPercent: pct });
      return;
    }
    if (!t[0] || this._wasPinch || !this._lastTouch) return;
    const dx = t[0].clientX - this._lastTouch.x;
    const dy = t[0].clientY - this._lastTouch.y;
    this._movedDist = (this._movedDist || 0) + Math.hypot(dx, dy);
    this.engine.rotateBy(dx, dy);
    this._lastTouch = { x: t[0].clientX, y: t[0].clientY };
  },

  onTouchEnd(e) {
    if (this._wasPinch || (this._movedDist || 0) > 10 || !this.engine) return;
    const t = (e.changedTouches && e.changedTouches[0]) || null;
    if (!t) return;
    const clientX = t.clientX;
    const clientY = t.clientY;
    wx.createSelectorQuery()
      .select('#cardCanvas')
      .boundingClientRect((rect) => {
        if (!rect || !this.engine) return;
        const res = this.engine.handleTap(clientX - rect.left, clientY - rect.top);
        if (res && res.action === 'open' && wx.vibrateShort) wx.vibrateShort({ type: 'light' });
      })
      .exec();
  },

  onSpark() {
    if (this.engine) {
      this.engine.toggleScatter();
      this.engine.salvo();
    }
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onMakeMine() {
    wx.navigateTo({ url: '/packages/studio/particles/index' });
  },

  onGoHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  onNativeAdError() {
    this.setData({ nativeAdHidden: true });
  },

  onShareAppMessage() {
    if (!this.data.cardId || this.data.auditStatus !== 'pass') {
      return { title: '岁时集 · 3D 粒子动态贺卡', path: '/pages/index/index' };
    }
    return {
      title: `送你一张「${this.data.title}」3D 粒子贺卡`,
      path: `/packages/studio/card/index?id=${encodeURIComponent(this.data.cardId)}`
    };
  }
});
