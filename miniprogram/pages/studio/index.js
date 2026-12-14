const { MiniParticleEngine } = require('../../utils/fireworks');
const { VisionGestureController } = require('../../utils/vision-gesture');
const { createCard, uploadAudioBase64, uploadImageBase64, getBaseUrl } = require('../../utils/api');
const app = getApp();

function defaultFutureDate() {
  const d = new Date(Date.now() + 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

Page({
  data: {
    themeMode: 'dark',
    recipient: '亲爱的林溪',
    title: '生日快乐 · 岁岁安澜',
    message: '愿这一岁的每一程都自带光芒，所有期待都如期而至。',
    effect: 'tree',
    particleState: 'formed',
    theme: 'gold',
    themeHex: '#ff8ec7',
    seals: [
      { style: 'crimson', char: '喜', name: '朱砂喜印' },
      { style: 'gold', char: '安', name: '鎏金安印' },
      { style: 'pine', char: '愿', name: '松绿愿印' },
      { style: 'star', char: '念', name: '星月念印' }
    ],
    sealStyle: 'crimson',
    sealChar: '喜',
    enableCapsule: false,
    unlockDate: defaultFutureDate(),
    unlockTime: '00:00',
    isRecording: false,
    isPlayingVoice: false,
    voiceLocalPath: '',
    voiceUrl: '',
    voiceDuration: 0,
    photoLocalPath: '',
    photoUrl: '',
    sourceFormat: 'html',
    lastCardId: '',
    gestureEnabled: false,
    gestureMode: 'off',
    gestureHint: '触控模式 · 单指360°旋转 · 双指捏合缩放',
    deployStatus: 'idle'
  },

  onLoad() {
    this.recorder = wx.getRecorderManager ? wx.getRecorderManager() : null;
    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.recorder) {
      this.recorder.onStop((res) => {
        const dur = Math.max(1, Math.round((res.duration || 3000) / 1000));
        this.setData({
          isRecording: false,
          voiceLocalPath: res.tempFilePath || '',
          voiceDuration: dur
        });
        wx.vibrateShort({ type: 'light' });
        this.uploadRecordedFile(res.tempFilePath);
      });
      this.recorder.onError(() => {
        this.setData({ isRecording: false });
        wx.showToast({ title: '请在真机或授权麦克风后录音', icon: 'none' });
      });
    }
    if (this.audioCtx) {
      this.audioCtx.onEnded(() => this.setData({ isPlayingVoice: false }));
      this.audioCtx.onError(() => this.setData({ isPlayingVoice: false }));
    }
    const HOLIDAY_ORDER = ['tree', 'cake', 'nianshou', 'moon', 'fireworks'];
    this.gestureCtrl = new VisionGestureController({
      onState: (nextState) => {
        this.setData({ particleState: nextState });
        if (this.engine) this.engine.setState(nextState);
        if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
      },
      onRotate: (dx, dy) => {
        if (this.engine) this.engine.rotateBy(dx, dy);
      },
      onScale: (scale) => {
        if (this.engine && this.engine.setScale) this.engine.setScale(scale);
      },
      onNextHoliday: () => {
        const idx = HOLIDAY_ORDER.indexOf(this.data.effect);
        const nextEffect = HOLIDAY_ORDER[(idx + 1) % HOLIDAY_ORDER.length];
        this.setData({ effect: nextEffect });
        if (this.engine) this.engine.setConfig(nextEffect, this.data.themeHex);
        if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
      },
      onStatus: (mode, hint) => {
        this.setData({
          gestureMode: mode,
          gestureHint: hint,
          gestureEnabled: mode === 'active' || mode === 'searching'
        });
      }
    });
  },

  onShow() {
    const pending = app.globalData.pendingTemplate;
    if (pending) {
      app.globalData.pendingTemplate = null;
      this.setData({
        title: pending.defaultTitle || this.data.title,
        message: pending.defaultMsg || this.data.message,
        effect: pending.effect || 'fireworks',
        theme: pending.theme || 'gold',
        themeHex: pending.themeHex || this.data.themeHex,
        sourceFormat: pending.sourceFormat || 'html'
      });
      if (pending.promptUploadPhoto) { wx.showToast({ title: '可在下方上传你的照片素材', icon: 'none' }); }
      if (this.engine) this.engine.setConfig(this.data.effect, this.data.themeHex || this.data.theme);
    }
    this.setData({ themeMode: app.globalData.themeMode || 'dark' });
    if (this.engine) this.engine.start();
  },

  onHide() {
    if (this.engine) this.engine.stop();
    if (this.gestureCtrl) this.gestureCtrl.stop();
    if (this.audioCtx) this.audioCtx.stop();
  },

  onUnload() {
    if (this.engine) this.engine.stop();
    if (this.gestureCtrl) this.gestureCtrl.stop();
    if (this.audioCtx) this.audioCtx.destroy();
  },

  onReady() {
    wx.createSelectorQuery().select('#studioCanvas').fields({ node: true, size: true }).exec((res) => {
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

  onStageTouchStart(e) {
    const t = e.touches || [];
    if (t.length === 2) {
      this._pinchDist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      this._baseTouchScale = this.engine ? this.engine.scale : 1.0;
    } else if (t[0]) {
      this._pinchDist = 0;
      this._tx = t[0].clientX;
      this._ty = t[0].clientY;
    }
  },
  onStageTouchMove(e) {
    if (!this.engine) return;
    const t = e.touches || [];
    if (t.length === 2 && this._pinchDist) {
      const dist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      this.engine.setScale((this._baseTouchScale || 1.0) * (dist / this._pinchDist));
      return;
    }
    if (!t[0]) return;
    const dx = t[0].clientX - (this._tx || t[0].clientX);
    const dy = t[0].clientY - (this._ty || t[0].clientY);
    this._tx = t[0].clientX;
    this._ty = t[0].clientY;
    this.engine.rotateBy(dx, dy);
  },
  onToggleVisionGesture() {
    if (!this.gestureCtrl) return;
    if (this.data.gestureEnabled) {
      this.gestureCtrl.stop();
      this.setData({ gestureEnabled: false });
    } else {
      this.gestureCtrl.start().then((res) => {
        if (!res.ok) {
          wx.showToast({ title: '已降级为触控旋转与双指缩放', icon: 'none' });
        }
      });
    }
  },
  onTapStage() {
    if (!this.engine) return;
    const state = this.engine.toggleScatter();
    wx.vibrateShort({ type: 'light' });
    if (this.data.effect === 'nianshou') {
      wx.showToast({ title: state ? '年兽开门迎新 · 吉庆绽放！' : '朱门已合上', icon: 'none' });
    }
  },
  onRecipient(e) { this.setData({ recipient: e.detail.value }); },
  onTitle(e) { this.setData({ title: e.detail.value }); },
  onMessage(e) { this.setData({ message: e.detail.value }); },

  onSetParticleState(e) {
    const s = e.currentTarget.dataset.s;
    this.setData({ particleState: s });
    if (this.engine) this.engine.setState(s);
    wx.vibrateShort({ type: 'light' });
  },
  onOpenWebGL3D() {
    wx.navigateTo({ url: `/pages/webgl3d/index?holiday=${this.data.effect || 'tree'}` });
  },
  onEffect(e) {
    const effect = e.currentTarget.dataset.v;
    this.setData({ effect });
    if (this.engine) this.engine.setConfig(effect, this.data.theme);
  },

  onPickThemeHex(e) {
    const hex = e.currentTarget.dataset.hex;
    this.setData({ themeHex: hex });
    if (this.engine) this.engine.setThemeColor(hex);
    wx.vibrateShort({ type: 'light' });
  },
  onTheme(e) {
    const theme = e.currentTarget.dataset.v;
    this.setData({ theme });
    if (this.engine) this.engine.setConfig(this.data.effect, theme);
  },

  onSelectSeal(e) {
    const { style, char } = e.currentTarget.dataset;
    this.setData({ sealStyle: style, sealChar: char });
    wx.vibrateShort({ type: 'light' });
  },

  onToggleCapsule(e) {
    this.setData({ enableCapsule: e.detail.value });
  },

  onPickDate(e) { this.setData({ unlockDate: e.detail.value }); },
  onPickTime(e) { this.setData({ unlockTime: e.detail.value }); },

  onStartRecord() {
    if (!this.recorder) return;
    wx.vibrateShort({ type: 'medium' });
    this.setData({ isRecording: true });
    this.recorder.start({ duration: 15000, format: 'mp3', sampleRate: 16000, numberOfChannels: 1 });
  },

  onStopRecord() {
    if (this.recorder && this.data.isRecording) {
      this.recorder.stop();
    }
  },

  uploadRecordedFile(tempFilePath) {
    if (!tempFilePath || !wx.getFileSystemManager) return;
    const fs = wx.getFileSystemManager();
    fs.readFile({
      filePath: tempFilePath,
      encoding: 'base64',
      success: (res) => {
        uploadAudioBase64(res.data, 'mp3')
          .then((r) => {
            if (r && r.voiceUrl) this.setData({ voiceUrl: `${getBaseUrl()}${r.voiceUrl}` });
          })
          .catch(() => {});
      }
    });
  },

  onPlayVoice() {
    if (!this.audioCtx || !this.data.voiceLocalPath) return;
    if (this.data.isPlayingVoice) {
      this.audioCtx.pause();
      this.setData({ isPlayingVoice: false });
      return;
    }
    this.audioCtx.src = this.data.voiceLocalPath;
    this.audioCtx.play();
    this.setData({ isPlayingVoice: true });
  },

  onClearVoice() {
    if (this.audioCtx) this.audioCtx.stop();
    this.setData({ voiceLocalPath: '', voiceUrl: '', voiceDuration: 0, isPlayingVoice: false });
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempPath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!tempPath) return;
        this.setData({ photoLocalPath: tempPath });
        if (this.engine && this.engine.canvas && this.engine.canvas.createImage) {
          const im = this.engine.canvas.createImage();
          im.onload = () => this.engine.setPhotoImage(im);
          im.src = tempPath;
        }
        wx.vibrateShort({ type: 'light' });
        if (wx.getFileSystemManager) {
          wx.getFileSystemManager().readFile({
            filePath: tempPath,
            encoding: 'base64',
            success: (r) => {
              uploadImageBase64(r.data, 'jpg')
                .then((u) => {
                  if (u && u.imageUrl) this.setData({ photoUrl: `${getBaseUrl()}${u.imageUrl}` });
                })
                .catch(() => {});
            }
          });
        }
      }
    });
  },

  onClearPhoto() {
    this.setData({ photoLocalPath: '', photoUrl: '' });
  },

  onPublishCard() {
    if (this.data.deployStatus === 'loading') return;
    this.setData({ deployStatus: 'loading' });
    const unlockAt = this.data.enableCapsule ? `${this.data.unlockDate}T${this.data.unlockTime}:00` : '';
    const payload = {
      recipient: this.data.recipient,
      title: this.data.title,
      message: this.data.message,
      effect: this.data.effect,
      theme: this.data.theme,
      sealStyle: this.data.sealStyle,
      sealChar: this.data.sealChar,
      unlockAt,
      voiceUrl: this.data.voiceUrl || this.data.voiceLocalPath,
      voiceDuration: this.data.voiceDuration,
      photoUrl: this.data.photoUrl || this.data.photoLocalPath,
      sourceFormat: this.data.sourceFormat
    };
    createCard(payload)
      .then((res) => {
        this.setData({ lastCardId: res.shortId });
        wx.vibrateShort({ type: 'medium' });
        wx.showToast({ title: '火漆贺卡已封存', icon: 'success' });
      })
      .catch(() => {
        const localId = 'local_' + Date.now().toString(36);
        wx.setStorageSync('card_' + localId, payload);
        this.setData({ lastCardId: localId });
        wx.showToast({ title: '已本地封存贺卡', icon: 'success' });
      });
  },

  onPreviewCard() {
    if (!this.data.lastCardId) return;
    wx.navigateTo({ url: `/pages/card/index?id=${this.data.lastCardId}` });
  },

  onShareAppMessage() {
    return {
      title: this.data.enableCapsule
        ? `我为你封存了一枚「${this.data.sealChar}」字定时时间胶囊，等你拆封`
        : `送你一张「${this.data.title}」火漆声纹祝福`,
      path: `/pages/card/index?id=${this.data.lastCardId || 'demo'}`
    };
  }
});