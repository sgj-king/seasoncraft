const { MiniParticleEngine } = require('../../utils/fireworks');
const { fetchCard } = require('../../utils/api');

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
    recipient: '亲爱的朋友',
    title: '岁岁安澜 · 星河常明',
    message: '愿这一岁的每一程都自带光芒，所有期待都如期而至。',
    effect: 'fireworks',
    theme: 'gold',
    sealStyle: 'crimson',
    sealChar: '启',
    unlockAt: '',
    photoUrl: '',
    voiceUrl: '',
    voiceDuration: 0,
    isLocked: false,
    countdownText: '',
    isUnsealed: false,
    holdProgress: 0,
    isPlayingVoice: false
  },

  onLoad(options) {
    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.audioCtx) {
      this.audioCtx.onEnded(() => this.setData({ isPlayingVoice: false }));
      this.audioCtx.onError(() => {
        this.setData({ isPlayingVoice: false });
        wx.showToast({ title: '本地演示声纹已模拟播放', icon: 'none' });
      });
    }

    const id = options && options.id;
    if (!id) return;
    if (id.startsWith('local_')) {
      const local = wx.getStorageSync('card_' + id);
      if (local) this.applyCardData(local);
      return;
    }
    fetchCard(id)
      .then((d) => this.applyCardData(d))
      .catch(() => {});
  },

  applyCardData(d) {
    this.setData({
      recipient: d.recipient || this.data.recipient,
      title: d.title || this.data.title,
      message: d.message || this.data.message,
      effect: d.effect || 'fireworks',
      theme: d.theme || 'gold',
      sealStyle: d.sealStyle || 'crimson',
      sealChar: d.sealChar || '启',
      unlockAt: d.unlockAt || '',
      photoUrl: d.photoUrl || '',
      voiceUrl: d.voiceUrl || '',
      voiceDuration: d.voiceDuration || 0
    });
    if (this.engine) this.engine.setConfig(this.data.effect, this.data.theme);
    this.initCapsuleTimer();
  },

  initCapsuleTimer() {
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    if (!this.data.unlockAt) {
      this.setData({ isLocked: false });
      return;
    }
    const targetMs = new Date(this.data.unlockAt.replace(/-/g, '/')).getTime();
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

  onReady() {
    wx.createSelectorQuery().select('#cardCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const { width, height } = res[0];
      const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.getContext('2d').scale(dpr, dpr);
      this.engine = new MiniParticleEngine(canvas, width, height, { effect: this.data.effect, theme: this.data.theme });
      this.engine.start();
    });
  },

  onUnload() {
    if (this.engine) this.engine.stop();
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    if (this.holdTimer) clearInterval(this.holdTimer);
    if (this.audioCtx) this.audioCtx.destroy();
  },

  noop() {},

  onForcePreview() {
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    this.setData({ isLocked: false });
    wx.vibrateShort({ type: 'light' });
  },

  onHoldStart() {
    if (this.holdTimer) clearInterval(this.holdTimer);
    wx.vibrateShort({ type: 'light' });
    this.holdTimer = setInterval(() => {
      const next = Math.min(1, this.data.holdProgress + 0.08);
      this.setData({ holdProgress: next });
      if (next >= 1) {
        clearInterval(this.holdTimer);
        wx.vibrateShort({ type: 'heavy' });
        this.setData({ isUnsealed: true, holdProgress: 1 });
        if (this.engine) this.engine.salvo();
      }
    }, 80);
  },

  onHoldEnd() {
    if (this.data.isUnsealed) return;
    if (this.holdTimer) clearInterval(this.holdTimer);
    this.setData({ holdProgress: 0 });
  },

  onToggleVoice() {
    if (!this.audioCtx) return;
    if (this.data.isPlayingVoice) {
      this.audioCtx.pause();
      this.setData({ isPlayingVoice: false });
      return;
    }
    if (this.data.voiceUrl) {
      this.audioCtx.src = this.data.voiceUrl;
      this.audioCtx.play();
      this.setData({ isPlayingVoice: true });
    } else {
      this.setData({ isPlayingVoice: true });
      setTimeout(() => this.setData({ isPlayingVoice: false }), 3000);
    }
  },

  onSpark() {
    if (this.engine) this.engine.salvo();
    wx.vibrateShort({ type: 'light' });
  },

  onMakeMine() {
    wx.switchTab({ url: '/pages/studio/index' });
  }
});