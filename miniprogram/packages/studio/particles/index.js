const { MiniParticleEngine, SCENE_ATMOSPHERE } = require('../utils/fireworks');
const { VisionGestureController } = require('../utils/vision-gesture');
const { createCard, uploadMediaFile } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const { unlockByRewardedAd, isPerkUnlocked, preloadRewardedAd } = require('../../../utils/ads');
const { track } = require('../../../utils/track');
const app = getApp();

const FREE_PHOTO_LIMIT = 2;

function defaultFutureDate() {
  const d = new Date(Date.now() + 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const EFFECTS = [
  { key: 'tree', label: '极光星树', script: 'Merry Christmas', colorKey: 'ice', hex: '#7CC8FF', msg: '愿冬日的星光落在你的肩头\n愿这一年的温柔与惊喜都如约而至' },
  { key: 'nianshou', label: '朱门宫灯', script: 'Happy New Year', colorKey: 'gold', hex: '#F3C773', msg: '岁序更新，灯火可亲\n愿新岁万事胜意，所行皆坦途' },
  { key: 'phoenix', label: '凤舞九天', script: 'Golden Phoenix', colorKey: 'amber', hex: '#FFB84D', msg: '凤鸣九霄，万象启新\n愿你这一年扶摇直上，光芒万丈' },
  { key: 'rose', label: '玫瑰星云', script: 'Eternal Rose', colorKey: 'rose', hex: '#FF6B8B', msg: '把这朵永不凋零的星光玫瑰送给你\n愿每个寻常日子都被温柔偏爱' },
  { key: 'butterfly', label: '蝶梦星河', script: 'Starry Butterfly', colorKey: 'violet', hex: '#C59BFF', msg: '愿你像穿过星河的蝴蝶\n轻盈自在，奔赴每一场心之所向' },
  { key: 'sakura', label: '樱吹雪树', script: 'Sakura Breeze', colorKey: 'sakura', hex: '#FFB3D9', msg: '春风十里，落樱如雪\n愿你眼里永远有花开与清风' },
  { key: 'whale', label: '星海蓝鲸', script: 'Starlight Whale', colorKey: 'ocean', hex: '#56D6FF', msg: '蓝鲸游过万顷星海\n愿所有的温柔与好运都奔你而来' },
  { key: 'koi', label: '锦鲤跃星', script: 'Lucky Koi', colorKey: 'amber', hex: '#FF9A4D', msg: '双鲤跃星池，好运正当时\n愿你所求皆如愿，所遇皆惊喜' },
  { key: 'heart', label: '星环之心', script: 'Always Yours', colorKey: 'rose', hex: '#FF78B8', msg: '山海星环皆为你而转\n往后余生，想把所有偏爱都给你' },
  { key: 'crown', label: '星钻皇冠', script: 'Royal Crown', colorKey: 'gold', hex: '#F5D27A', msg: '愿你永远自带锋芒与底气\n做自己人生里最耀眼的主角' },
  { key: 'lotus', label: '莲池星灯', script: 'Serene Lotus', colorKey: 'pine', hex: '#7CE8C8', msg: '一池莲灯映清辉，岁岁安澜无忧愁\n愿你心宽事顺，平安喜乐常伴' },
  { key: 'lanterns', label: '天灯祈愿', script: 'Sky Lanterns', colorKey: 'amber', hex: '#FFAE5C', msg: '千灯共赴星河夜\n愿你写下的每个心愿都能稳稳抵达' },
  { key: 'cake', label: '星光蛋糕', script: 'Happy Birthday', colorKey: 'pink', hex: '#FF9CD0', msg: '愿这一岁的每一程都自带光芒\n所有期待与热爱都如期而至' },
  { key: 'moon', label: '沧海明月', script: 'Mid-Autumn Night', colorKey: 'aurora', hex: '#A6D4FF', msg: '清辉照万里，山海共此时\n愿月色与安暖长伴你左右' },
  { key: 'galaxy', label: '银河星系', script: 'Milky Way', colorKey: 'silver', hex: '#9EC5FF', msg: '星河浩瀚，万物可期\n愿你永远保持热爱，奔赴下一场山海' },
  { key: 'fireworks', label: '万象焰火', script: 'Starry Wishes', colorKey: 'gold', hex: '#F5CB74', msg: '把漫天盛放的星光与焰火\n都悄悄写进这一页送给你' }
];

const COLOR_SWATCHES = [
  { key: 'ice', hex: '#7CC8FF', label: '极光蓝' },
  { key: 'gold', hex: '#F3C773', label: '暗夜金' },
  { key: 'rose', hex: '#FF6B8B', label: '玫瑰绯' },
  { key: 'sakura', hex: '#FFB3D9', label: '绯樱粉' },
  { key: 'violet', hex: '#C59BFF', label: '紫霞星' },
  { key: 'ocean', hex: '#56D6FF', label: '星海蓝' },
  { key: 'vermilion', hex: '#FF7058', label: '朱砂红' },
  { key: 'pine', hex: '#6CE8B8', label: '翡翠青' },
  { key: 'amber', hex: '#FF9A4D', label: '琥珀金' },
  { key: 'silver', hex: '#D8E6FF', label: '月光银' }
];

const SEALS = [
  { style: 'crimson', char: '喜' },
  { style: 'gold', char: '安' },
  { style: 'pine', char: '愿' },
  { style: 'star', char: '念' }
];

Page({
  data: {
    themeClass: 'theme-dark',
    effects: EFFECTS,
    swatches: COLOR_SWATCHES,
    seals: SEALS,

    recipient: '老朋友',
    title: 'Merry Christmas',
    message: '愿冬日的星光落在你的肩头\n愿这一年的温柔与惊喜都如约而至',
    effect: 'tree',
    particleState: 'formed',
    theme: 'ice',
    themeHex: '#7CC8FF',
    sealStyle: 'crimson',
    sealChar: '喜',
    userEditedMsg: false,
    userEditedTitle: false,

    fullscreen: false,
    zoomPercent: 100,
    enableCapsule: false,
    unlockDate: defaultFutureDate(),
    unlockTime: '00:00',

    isRecording: false,
    isPlayingVoice: false,
    isUploadingVoice: false,
    voiceLocalPath: '',
    voiceUrl: '',
    voiceDuration: 0,

    photos: [],
    multiPhotoUnlocked: false,

    gestureEnabled: false,
    gestureHint: '单指旋转 · 双指缩放 · 点击照片卡放大查看',
    deployStatus: 'idle',
    lastCardId: ''
  },

  onLoad(options = {}) {
    this.setData({
      themeClass: app.getThemeClass(),
      multiPhotoUnlocked: isPerkUnlocked('particlesMultiPhoto')
    });
    if (options.effect) {
      const found = EFFECTS.find((e) => e.key === options.effect);
      if (found) {
        this.setData({
          effect: found.key,
          title: found.script,
          message: found.msg,
          theme: found.colorKey,
          themeHex: found.hex
        });
      }
    }
    this.initMedia();
    this.initGesture();
  },

  initMedia() {
    this.recorder = wx.getRecorderManager ? wx.getRecorderManager() : null;
    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.recorder) {
      this.recorder.onStop((res) => {
        const dur = Math.max(1, Math.round((res.duration || 2000) / 1000));
        this.setData({ isRecording: false, voiceLocalPath: res.tempFilePath || '', voiceDuration: dur });
        if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
        this.uploadVoice(res.tempFilePath);
      });
      this.recorder.onError(() => {
        this.setData({ isRecording: false });
        wx.showToast({ title: '请在真机或开启麦克风后录音', icon: 'none' });
      });
    }
    if (this.audioCtx) {
      this.audioCtx.onEnded(() => this.setData({ isPlayingVoice: false }));
      this.audioCtx.onError(() => this.setData({ isPlayingVoice: false }));
    }
  },

  initGesture() {
    const order = EFFECTS.map((e) => e.key);
    this.gestureCtrl = new VisionGestureController({
      onState: (nextState) => {
        this.setData({ particleState: nextState });
        if (this.engine) this.engine.setState(nextState);
        if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
      },
      onRotate: (dx, dy) => { if (this.engine) this.engine.rotateBy(dx, dy); },
      onScale: (scale) => {
        if (this.engine && this.engine.setScale) {
          const pct = this.engine.setScale(scale);
          this.setData({ zoomPercent: pct });
        }
      },
      onNextHoliday: () => {
        const idx = order.indexOf(this.data.effect);
        const nextObj = EFFECTS[(idx + 1) % order.length];
        this.applyEffectPreset(nextObj);
        if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
      },
      onStatus: (mode, hint) => {
        this.setData({
          gestureHint: hint,
          gestureEnabled: mode === 'active' || mode === 'searching'
        }, () => this.syncEditorial());
      }
    });
  },

  syncEditorial() {
    if (!this.engine) return;
    this.engine.setEditorial({
      title: this.data.title,
      message: this.data.message,
      recipient: this.data.recipient,
      hint: this.data.gestureHint
    });
  },

  applyEffectPreset(effObj) {
    if (!effObj) return;
    const patch = {
      effect: effObj.key,
      theme: effObj.colorKey,
      themeHex: effObj.hex,
      deployStatus: 'idle',
      lastCardId: ''
    };
    if (!this.data.userEditedTitle) patch.title = effObj.script;
    if (!this.data.userEditedMsg) patch.message = effObj.msg;
    this.setData(patch, () => {
      if (this.engine) this.engine.setConfig(effObj.key, effObj.hex);
      this.syncEditorial();
    });
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
    const pending = app.globalData.pendingTemplate;
    if (pending) {
      app.globalData.pendingTemplate = null;
      const found = EFFECTS.find((e) => e.key === pending.effect) || EFFECTS[0];
      const hex = pending.themeHex || (SCENE_ATMOSPHERE[found.key] && SCENE_ATMOSPHERE[found.key].defaultHex) || found.hex;
      this.setData({
        title: pending.defaultTitle || found.script,
        message: pending.defaultMsg || found.msg,
        effect: found.key,
        themeHex: hex,
        userEditedTitle: Boolean(pending.defaultTitle),
        userEditedMsg: Boolean(pending.defaultMsg)
      });
      if (this.engine) this.engine.setConfig(found.key, hex);
    }
    if (this.engine) this.engine.start();
  },

  initCanvas() {
    wx.createSelectorQuery()
      .select('#studioCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const canvas = res[0].node;
        const { width, height } = res[0];
        if (!width || !height) return;
        const dpr = Math.min((wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        if (this.engine) this.engine.stop();
        this.engine = new MiniParticleEngine(canvas, width, height, {
          effect: this.data.effect,
          themeHex: this.data.themeHex,
          centerYRatio: this.data.fullscreen ? 0.36 : 0.36,
          scaleBoost: this.data.fullscreen ? 0.96 : 0.94,
          editorial: {
            title: this.data.title,
            message: this.data.message,
            recipient: this.data.recipient,
            hint: this.data.gestureHint
          }
        });
        this._loadedPhotoMap = this._loadedPhotoMap || {};
        this.syncEnginePhotos();
        this.engine.setScale((this.data.zoomPercent || 100) / 100);
        this.engine.setState(this.data.particleState);
        this.engine.start();
      });
  },

  onReady() {
    this.initCanvas();
    preloadRewardedAd('particlesMultiPhoto');
  },

  onHide() {
    if (this.engine) this.engine.stop();
    if (this.gestureCtrl) this.gestureCtrl.stop(true);
    if (this.audioCtx) {
      try { this.audioCtx.stop(); } catch (e) {}
    }
  },

  onUnload() {
    if (this.engine) this.engine.stop();
    if (this.gestureCtrl) this.gestureCtrl.stop(true);
    if (this.audioCtx) {
      try { this.audioCtx.destroy(); } catch (e) {}
      this.audioCtx = null;
    }
  },

  onToggleFullscreen() {
    this.setData({ fullscreen: !this.data.fullscreen }, () => {
      setTimeout(() => this.initCanvas(), 80);
    });
  },

  onZoomIn() {
    if (!this.engine) return;
    const pct = this.engine.zoomBy(0.28);
    this.setData({ zoomPercent: pct });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onZoomOut() {
    if (!this.engine) return;
    const pct = this.engine.zoomBy(-0.28);
    this.setData({ zoomPercent: pct });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onZoomReset() {
    if (!this.engine) return;
    const pct = this.engine.resetView();
    this.setData({ zoomPercent: pct });
  },

  onStageTouchStart(e) {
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
      this._startX = t[0].clientX;
      this._startY = t[0].clientY;
      this._tx = t[0].clientX;
      this._ty = t[0].clientY;
    }
  },

  onStageTouchMove(e) {
    if (!this.engine) return;
    const t = e.touches || [];
    if (t.length >= 2 && this._pinchDist) {
      const dist = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      const pct = this.engine.setScale((this._baseScale || 1.0) * (dist / this._pinchDist));
      if (Math.abs(pct - this.data.zoomPercent) >= 3) this.setData({ zoomPercent: pct });
      return;
    }
    if (!t[0] || this._wasPinch) return;
    const dx = t[0].clientX - (this._tx || t[0].clientX);
    const dy = t[0].clientY - (this._ty || t[0].clientY);
    this._movedDist = (this._movedDist || 0) + Math.hypot(dx, dy);
    this._tx = t[0].clientX;
    this._ty = t[0].clientY;
    this.engine.rotateBy(dx, dy);
  },

  onStageTouchEnd(e) {
    if (this._wasPinch || (this._movedDist || 0) > 10 || !this.engine) return;
    const t = (e.changedTouches && e.changedTouches[0]) || null;
    if (!t) return;
    const clientX = t.clientX;
    const clientY = t.clientY;
    wx.createSelectorQuery()
      .select('#studioCanvas')
      .boundingClientRect((rect) => {
        if (!rect || !this.engine) return;
        const res = this.engine.handleTap(clientX - rect.left, clientY - rect.top);
        if (res && res.action === 'open' && wx.vibrateShort) {
          wx.vibrateShort({ type: 'light' });
        } else if (res && res.action === 'close' && this.data.particleState === 'focus') {
          this.setData({ particleState: 'formed' });
        }
      })
      .exec();
  },

  onToggleVisionGesture() {
    if (!this.gestureCtrl) return;
    if (this.data.gestureEnabled) {
      this.gestureCtrl.stop();
      this.setData({ gestureEnabled: false });
      return;
    }
    this.gestureCtrl.start().then((res) => {
      if (!res.ok) wx.showToast({ title: '已使用触控旋转与缩放', icon: 'none' });
    });
  },

  onSelectEffect(e) {
    const effObj = EFFECTS.find((item) => item.key === e.currentTarget.dataset.key);
    this.applyEffectPreset(effObj);
  },

  onSetState(e) {
    const s = e.currentTarget.dataset.s;
    this.setData({ particleState: s });
    if (this.engine) this.engine.setState(s);
  },

  onPickColor(e) {
    const { key, hex } = e.currentTarget.dataset;
    this.setData({ theme: key, themeHex: hex, deployStatus: 'idle', lastCardId: '' });
    if (this.engine) this.engine.setThemeColor(hex);
  },

  onSelectSeal(e) {
    const { style, char } = e.currentTarget.dataset;
    this.setData({ sealStyle: style, sealChar: char, deployStatus: 'idle', lastCardId: '' });
  },

  onRecipient(e) { this.setData({ recipient: e.detail.value, deployStatus: 'idle', lastCardId: '' }, () => this.syncEditorial()); },
  onTitle(e) { this.setData({ title: e.detail.value, userEditedTitle: true, deployStatus: 'idle', lastCardId: '' }, () => this.syncEditorial()); },
  onMessage(e) { this.setData({ message: e.detail.value, userEditedMsg: true, deployStatus: 'idle', lastCardId: '' }, () => this.syncEditorial()); },
  onToggleCapsule(e) { this.setData({ enableCapsule: e.detail.value, deployStatus: 'idle', lastCardId: '' }); },
  onPickDate(e) { this.setData({ unlockDate: e.detail.value, deployStatus: 'idle', lastCardId: '' }); },
  onPickTime(e) { this.setData({ unlockTime: e.detail.value, deployStatus: 'idle', lastCardId: '' }); },

  onStartRecord() {
    if (!this.recorder || this.data.isRecording) return;
    this._holding = true;
    ensureScope('scope.record', {
      title: '需要麦克风权限',
      content: '用于录制 15 秒以内的语音祝福，不开启也可直接发送文字与粒子贺卡。'
    }).then((perm) => {
      if (!perm.ok || !this._holding) {
        this._holding = false;
        if (!perm.ok) wx.showToast({ title: '未开启麦克风权限', icon: 'none' });
        return;
      }
      this.setData({ isRecording: true, voiceUrl: '' });
      this.recorder.start({ duration: 15000, format: 'mp3', sampleRate: 16000, numberOfChannels: 1 });
    });
  },

  onStopRecord() {
    this._holding = false;
    if (this.recorder && this.data.isRecording) this.recorder.stop();
  },

  uploadVoice(tempFilePath) {
    if (!tempFilePath) return;
    this.setData({ isUploadingVoice: true, voiceUrl: '' });
    uploadMediaFile(tempFilePath, 'audio', 'mp3')
      .then((res) => {
        this.setData({
          voiceUrl: (res && res.voiceUrl) || '',
          isUploadingVoice: false
        });
      })
      .catch((err) => {
        this.setData({ isUploadingVoice: false, voiceUrl: '' });
        wx.showToast({ title: (err && err.message) || '语音上传失败', icon: 'none' });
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
    this.setData({ voiceLocalPath: '', voiceUrl: '', voiceDuration: 0, isPlayingVoice: false, isUploadingVoice: false });
  },

  syncEnginePhotos() {
    if (!this.engine) return;
    this._loadedPhotoMap = this._loadedPhotoMap || {};
    const list = [];
    for (let i = 0; i < this.data.photos.length; i++) {
      const item = this.data.photos[i];
      const img = this._loadedPhotoMap[item.id];
      if (img) {
        list.push({ img, caption: `我的纪念照片 ${i + 1}`, url: item.url || item.localPath });
      } else if (this.engine.canvas && this.engine.canvas.createImage && item.localPath) {
        const im = this.engine.canvas.createImage();
        im.onload = () => {
          this._loadedPhotoMap[item.id] = im;
          this.syncEnginePhotos();
        };
        im.src = item.localPath;
      }
    }
    this.engine.setPhotoImages(list);
  },

  _openPhotoPicker(remain) {
    if (remain <= 0) return;
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const files = (res.tempFiles || []).filter((f) => f && f.tempFilePath);
        if (!files.length) return;
        const added = files.map((f, idx) => ({
          id: `p_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          localPath: f.tempFilePath,
          url: '',
          uploading: true,
          failed: false
        }));
        const cap = this.data.multiPhotoUnlocked ? 9 : FREE_PHOTO_LIMIT;
        const nextPhotos = this.data.photos.concat(added).slice(0, cap);
        this.setData({ photos: nextPhotos, deployStatus: 'idle', lastCardId: '' }, () => {
          this.syncEnginePhotos();
        });
        for (const item of added) {
          this.uploadSinglePhoto(item.id, item.localPath);
        }
      }
    });
  },

  onUnlockMultiPhoto() {
    track('ad_entry_show', { perk: 'particlesMultiPhoto', from: 'particles_link' });
    unlockByRewardedAd('particlesMultiPhoto').then((res) => {
      if (!res.ok) return;
      this.setData({ multiPhotoUnlocked: true }, () => {
        const remain = 9 - this.data.photos.length;
        if (remain > 0) this._openPhotoPicker(remain);
      });
    });
  },

  onChoosePhoto() {
    if (this.data.photos.length >= 9) {
      wx.showToast({ title: '最多可挂载 9 张照片', icon: 'none' });
      return;
    }
    if (!this.data.multiPhotoUnlocked && this.data.photos.length >= FREE_PHOTO_LIMIT) {
      this.onUnlockMultiPhoto();
      return;
    }
    const cap = this.data.multiPhotoUnlocked ? 9 : FREE_PHOTO_LIMIT;
    this._openPhotoPicker(cap - this.data.photos.length);
  },

  uploadSinglePhoto(id, tempPath) {
    if (!tempPath) return;
    uploadMediaFile(tempPath, 'image', 'jpg')
      .then((u) => {
        const url = (u && u.imageUrl) || '';
        const photos = this.data.photos.map((p) => (p.id === id ? { ...p, url, uploading: false, failed: !url } : p));
        this.setData({ photos });
      })
      .catch((err) => {
        const photos = this.data.photos.map((p) => (p.id === id ? { ...p, uploading: false, failed: true } : p));
        this.setData({ photos });
        wx.showToast({ title: (err && err.message) || '照片上传失败', icon: 'none' });
      });
  },

  onTapThumb(e) {
    const idx = Number(e.currentTarget.dataset.idx || 0);
    if (this.engine) {
      this.engine.openPhoto(idx);
      if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
    }
  },

  onRemovePhoto(e) {
    const id = e.currentTarget.dataset.id;
    if (this._loadedPhotoMap) delete this._loadedPhotoMap[id];
    const photos = this.data.photos.filter((p) => p.id !== id);
    this.setData({ photos, deployStatus: 'idle', lastCardId: '' }, () => {
      this.syncEnginePhotos();
    });
  },

  onClearPhoto() {
    this._loadedPhotoMap = {};
    this.setData({ photos: [], deployStatus: 'idle', lastCardId: '' }, () => {
      if (this.engine) {
        this.engine.setPhotoImages([]);
        this.engine.closePhoto();
      }
    });
  },

  onPublishCard() {
    if (this.data.deployStatus === 'loading') return;
    const hasUploadingPhoto = this.data.photos.some((p) => p.uploading);
    const hasFailedPhoto = this.data.photos.some((p) => p.failed || (!p.uploading && !p.url));
    if (this.data.isUploadingVoice || hasUploadingPhoto) {
      wx.showToast({ title: '语音或照片正在上传，请稍候', icon: 'none' });
      return;
    }
    if ((this.data.voiceLocalPath && !this.data.voiceUrl) || hasFailedPhoto) {
      wx.showToast({ title: '有附件未上传成功，请重传或移除', icon: 'none' });
      return;
    }

    this.setData({ deployStatus: 'loading' });
    const unlockAt = this.data.enableCapsule ? `${this.data.unlockDate}T${this.data.unlockTime}:00` : '';
    const photoUrls = this.data.photos.map((p) => p.url).filter(Boolean);
    const payload = {
      recipient: this.data.recipient.trim() || '老朋友',
      title: this.data.title.trim() || 'Merry Christmas',
      message: this.data.message.trim() || '愿这一年的温柔与惊喜都如约而至。',
      effect: this.data.effect,
      theme: this.data.themeHex,
      sealStyle: this.data.sealStyle,
      sealChar: this.data.sealChar,
      unlockAt,
      voiceUrl: this.data.voiceUrl,
      voiceDuration: this.data.voiceUrl ? this.data.voiceDuration : 0,
      photoUrl: photoUrls[0] || '',
      photoUrls
    };

    createCard(payload)
      .then((res) => {
        this.setData({ lastCardId: res.shortId, deployStatus: 'done' });
        if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
        wx.showToast({ title: res.auditStatus === 'pending' ? '已封存，安全审核中' : '3D 粒子贺卡已封存', icon: 'success' });
      })
      .catch((err) => {
        this.setData({ deployStatus: 'idle' });
        wx.showToast({ title: (err && err.message) || '封存失败，请重试', icon: 'none' });
      });
  },

  onPreviewCard() {
    if (!this.data.lastCardId) return;
    wx.navigateTo({ url: `/packages/studio/card/index?id=${encodeURIComponent(this.data.lastCardId)}` });
  },

  onShareAppMessage() {
    if (!this.data.lastCardId) {
      return { title: '给你做了一张 3D 极光星尘粒子贺卡', path: '/packages/studio/particles/index' };
    }
    return {
      title: this.data.enableCapsule
        ? `我为你封存了一枚「${this.data.sealChar}」字定时 3D 极光胶囊`
        : `送你一张「${this.data.title}」3D 极光星尘贺卡`,
      path: `/packages/studio/card/index?id=${encodeURIComponent(this.data.lastCardId)}`
    };
  }
});
