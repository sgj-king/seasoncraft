const { RELATIONS, WISH_SIGNS, getBlessing } = require('../utils/blessings');
const { HANABI_PRESETS, BACKDROPS } = require('../utils/hanabi-templates');
const { createGift, uploadAudioBase64, uploadImageBase64, getBaseUrl } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const { unlockByRewardedAd, isPerkUnlocked, preloadRewardedAd } = require('../../../utils/ads');
const { canUseVirtualPayment, requestGiftPackPayment } = require('../../../utils/payment');
const { track } = require('../../../utils/track');

const app = getApp();

function tomorrowDateStr() {
  const d = new Date(Date.now() + 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

Page({
  data: {
    themeClass: 'theme-dark',
    canVirtualPay: false,
    step: 1, // 1 送给谁 | 2 说一句话 | 3 加点心意 | 4 看一眼
    relations: RELATIONS,
    presets: HANABI_PRESETS,
    backdrops: BACKDROPS,

    toName: '',
    fromName: '',
    relation: 'friend',
    noteText: getBlessing('friend', 0),
    blessingIdx: 0,
    userEditedNote: false,

    // 语音与附图
    isRecording: false,
    isPlayingVoice: false,
    voiceLocalPath: '',
    voiceUrl: '',
    voiceSec: 0,
    isUploadingVoice: false,
    photoLocalPath: '',
    photoUrl: '',
    isUploadingPhoto: false,

    // 附加项
    hanabiEnabled: true,
    backdropKey: 'city_river',
    presetKey: 'cny_zero',
    customSeq: '',
    finaleNameUnlocked: false,
    finaleText: '',

    signEnabled: false,
    signIdx: 0,
    currentSign: WISH_SIGNS[0],

    capsuleEnabled: false,
    unlockDate: tomorrowDateStr(),
    unlockTime: '00:00',

    replyOf: '',
    unlockedPerks: [],
    publishStatus: 'idle',
    giftId: '',

    // 展示用汇总
    presetName: HANABI_PRESETS[0].name,
    backdropName: BACKDROPS[0].name
  },

  onLoad(options = {}) {
    const nickname = (app.globalData.userInfo && app.globalData.userInfo.nickname) || '';
    const relation = RELATIONS.some((r) => r.key === options.relation) ? options.relation : 'friend';
    const relObj = RELATIONS.find((r) => r.key === relation) || RELATIONS[3];
    const presetKey = HANABI_PRESETS.some((p) => p.key === options.preset)
      ? options.preset
      : relObj.presetKey;
    const presetObj = HANABI_PRESETS.find((p) => p.key === presetKey) || HANABI_PRESETS[0];
    const backdropKey = BACKDROPS.some((b) => b.key === options.bd)
      ? options.bd
      : presetObj.backdrop;
    const bdObj = BACKDROPS.find((b) => b.key === backdropKey) || BACKDROPS[0];

    const toName = options.to ? decodeURIComponent(options.to) : '';
    const customSeq = options.seq ? decodeURIComponent(options.seq) : '';
    const replyOf = options.replyOf || '';

    this.setData({
      themeClass: app.getThemeClass(),
      canVirtualPay: canUseVirtualPayment(),
      fromName: nickname && nickname !== '岁时旅人' ? nickname : '',
      toName,
      relation,
      noteText: getBlessing(relation, 0),
      presetKey: presetObj.key,
      presetName: presetObj.name,
      backdropKey: bdObj.key,
      backdropName: bdObj.name,
      customSeq,
      replyOf,
      finaleNameUnlocked: isPerkUnlocked('finaleName')
    });

    this.initRecorder();
    preloadRewardedAd('finaleName');
  },

  initRecorder() {
    this.recorder = wx.getRecorderManager ? wx.getRecorderManager() : null;
    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.recorder) {
      this.recorder.onStop((res) => {
        const dur = Math.max(1, Math.round((res.duration || 2000) / 1000));
        this.setData({
          isRecording: false,
          voiceLocalPath: res.tempFilePath || '',
          voiceSec: dur
        });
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

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onHide() {
    if (this.audioCtx) {
      try { this.audioCtx.stop(); } catch (e) {}
    }
  },

  onUnload() {
    if (this.audioCtx) {
      try { this.audioCtx.destroy(); } catch (e) {}
      this.audioCtx = null;
    }
  },

  // 步骤跳转
  onPrevStep() {
    if (this.data.step > 1) this.setData({ step: this.data.step - 1 });
  },

  onNextStep() {
    if (this.data.step === 1 && !this.data.toName.trim()) {
      wx.showToast({ title: '先写下对方称呼', icon: 'none' });
      return;
    }
    if (this.data.step === 2 && !this.data.noteText.trim()) {
      wx.showToast({ title: '写一句想说的话吧', icon: 'none' });
      return;
    }
    if (this.data.step < 4) this.setData({ step: this.data.step + 1 });
  },

  onJumpPreview() {
    if (!this.data.toName.trim()) {
      const relObj = RELATIONS.find((r) => r.key === this.data.relation) || RELATIONS[3];
      this.setData({ toName: relObj.defaultTo });
    }
    this.setData({ step: 4 });
  },

  // Step 1
  onToName(e) { this.setData({ toName: e.detail.value, publishStatus: 'idle', giftId: '' }); },
  onFromName(e) { this.setData({ fromName: e.detail.value, publishStatus: 'idle', giftId: '' }); },

  onSelectRelation(e) {
    const key = e.currentTarget.dataset.key;
    const rel = RELATIONS.find((r) => r.key === key);
    if (!rel) return;
    const patch = { relation: key, publishStatus: 'idle', giftId: '' };
    if (!this.data.userEditedNote) {
      patch.blessingIdx = 0;
      patch.noteText = getBlessing(key, 0);
    }
    const preset = HANABI_PRESETS.find((p) => p.key === rel.presetKey && !p.isLimited);
    if (preset && !this.data.customSeq) {
      patch.presetKey = preset.key;
      patch.presetName = preset.name;
    }
    this.setData(patch);
  },

  // Step 2
  onNoteInput(e) {
    this.setData({ noteText: e.detail.value, userEditedNote: true, publishStatus: 'idle', giftId: '' });
  },

  onNextBlessing() {
    const nextIdx = this.data.blessingIdx + 1;
    this.setData({
      blessingIdx: nextIdx,
      noteText: getBlessing(this.data.relation, nextIdx),
      userEditedNote: false,
      publishStatus: 'idle',
      giftId: ''
    });
  },

  onStartRecord() {
    if (!this.recorder || this.data.isRecording) return;
    this._holdingRecord = true;
    ensureScope('scope.record', {
      title: '需要麦克风权限',
      content: '用来录一句 15 秒以内的语音祝福，不开启也可以直接发送文字。'
    }).then((perm) => {
      if (!perm.ok) {
        this._holdingRecord = false;
        wx.showToast({ title: '未开启麦克风权限', icon: 'none' });
        return;
      }
      if (!this._holdingRecord) return;
      this.setData({ isRecording: true, voiceUrl: '' });
      this.recorder.start({ duration: 15000, format: 'mp3', sampleRate: 16000, numberOfChannels: 1 });
    });
  },

  onStopRecord() {
    this._holdingRecord = false;
    if (this.recorder && this.data.isRecording) {
      this.recorder.stop();
    }
  },

  uploadVoice(tempFilePath) {
    if (!tempFilePath || !wx.getFileSystemManager) return;
    this.setData({ isUploadingVoice: true, voiceUrl: '' });
    wx.getFileSystemManager().readFile({
      filePath: tempFilePath,
      encoding: 'base64',
      success: (r) => {
        uploadAudioBase64(r.data, 'mp3')
          .then((res) => {
            this.setData({
              voiceUrl: res && res.voiceUrl ? `${getBaseUrl()}${res.voiceUrl}` : '',
              isUploadingVoice: false
            });
          })
          .catch((err) => {
            this.setData({ isUploadingVoice: false, voiceUrl: '' });
            wx.showToast({ title: (err && err.message) || '语音上传失败', icon: 'none' });
          });
      },
      fail: () => this.setData({ isUploadingVoice: false, voiceUrl: '' })
    });
  },

  onTogglePlayVoice() {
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
    this.setData({
      voiceLocalPath: '',
      voiceUrl: '',
      voiceSec: 0,
      isPlayingVoice: false,
      isUploadingVoice: false
    });
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempPath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!tempPath || !wx.getFileSystemManager) return;
        this.setData({ photoLocalPath: tempPath, photoUrl: '', isUploadingPhoto: true, publishStatus: 'idle', giftId: '' });
        wx.getFileSystemManager().readFile({
          filePath: tempPath,
          encoding: 'base64',
          success: (r) => {
            uploadImageBase64(r.data, 'jpg')
              .then((u) => {
                this.setData({
                  photoUrl: u && u.imageUrl ? `${getBaseUrl()}${u.imageUrl}` : '',
                  isUploadingPhoto: false
                });
              })
              .catch((err) => {
                this.setData({ isUploadingPhoto: false, photoUrl: '' });
                wx.showToast({ title: (err && err.message) || '照片上传失败', icon: 'none' });
              });
          },
          fail: () => this.setData({ isUploadingPhoto: false, photoUrl: '' })
        });
      }
    });
  },

  onClearPhoto() {
    this.setData({ photoLocalPath: '', photoUrl: '', isUploadingPhoto: false, publishStatus: 'idle', giftId: '' });
  },

  // Step 3
  onToggleHanabi(e) {
    this.setData({ hanabiEnabled: e.detail.value, publishStatus: 'idle', giftId: '' });
  },

  onSelectPreset(e) {
    const key = e.currentTarget.dataset.key;
    const preset = HANABI_PRESETS.find((p) => p.key === key);
    if (!preset) return;

    const apply = () => {
      const bd = BACKDROPS.find((b) => b.key === preset.backdrop) || BACKDROPS[0];
      this.setData({
        presetKey: preset.key,
        presetName: preset.name,
        backdropKey: bd.key,
        backdropName: bd.name,
        customSeq: '',
        publishStatus: 'idle',
        giftId: ''
      });
    };

    if (preset.isLimited && !isPerkUnlocked('limitedPreset')) {
      track('ad_entry_show', { perk: 'limitedPreset' });
      unlockByRewardedAd('limitedPreset').then((res) => {
        if (res.ok) {
          this.addPerk('limitedPreset');
          apply();
        }
      });
      return;
    }
    apply();
  },

  onSelectBackdrop(e) {
    const key = e.currentTarget.dataset.key;
    const bd = BACKDROPS.find((b) => b.key === key);
    if (!bd) return;
    this.setData({ backdropKey: bd.key, backdropName: bd.name, publishStatus: 'idle', giftId: '' });
  },

  onUnlockFinaleName() {
    track('ad_entry_show', { perk: 'finaleName' });
    unlockByRewardedAd('finaleName').then((res) => {
      if (!res.ok) return;
      this.addPerk('finaleName');
      const suggested = (this.data.toName || '').replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
      this.setData({
        finaleNameUnlocked: true,
        finaleText: this.data.finaleText || suggested
      });
    });
  },

  onBuyPackAndroid() {
    requestGiftPackPayment({ buyQuantity: 66 }).then((res) => {
      if (!res.ok) {
        if (!res.unsupported) wx.showToast({ title: '支付未完成', icon: 'none' });
        return;
      }
      this.addPerk('finaleName');
      this.addPerk('limitedPreset');
      const suggested = (this.data.toName || '').replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
      this.setData({ finaleNameUnlocked: true, finaleText: this.data.finaleText || suggested });
      wx.showToast({ title: '限定礼盒已解锁', icon: 'success' });
    });
  },

  onFinaleTextInput(e) {
    const clean = String(e.detail.value || '').replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
    this.setData({ finaleText: clean, publishStatus: 'idle', giftId: '' });
  },

  onToggleSign(e) {
    this.setData({ signEnabled: e.detail.value, publishStatus: 'idle', giftId: '' });
  },

  onShuffleSign() {
    const nextIdx = (this.data.signIdx + 1) % WISH_SIGNS.length;
    this.setData({ signIdx: nextIdx, currentSign: WISH_SIGNS[nextIdx], publishStatus: 'idle', giftId: '' });
  },

  onToggleCapsule(e) {
    this.setData({ capsuleEnabled: e.detail.value, publishStatus: 'idle', giftId: '' });
  },

  onPickDate(e) { this.setData({ unlockDate: e.detail.value, publishStatus: 'idle', giftId: '' }); },
  onPickTime(e) { this.setData({ unlockTime: e.detail.value, publishStatus: 'idle', giftId: '' }); },

  addPerk(perk) {
    if (!this.data.unlockedPerks.includes(perk)) {
      this.setData({ unlockedPerks: [...this.data.unlockedPerks, perk] });
    }
  },

  // Step 4 发布
  onPublishGift() {
    if (this.data.publishStatus === 'loading') return;
    if (this.data.isUploadingVoice || this.data.isUploadingPhoto) {
      wx.showToast({ title: '语音或照片正在上传，请稍候', icon: 'none' });
      return;
    }
    if (this.data.voiceLocalPath && !this.data.voiceUrl) {
      wx.showToast({ title: '语音未上传成功，请重录或清空', icon: 'none' });
      return;
    }
    if (this.data.photoLocalPath && !this.data.photoUrl) {
      wx.showToast({ title: '照片未上传成功，请重选或移除', icon: 'none' });
      return;
    }
    const toName = this.data.toName.trim() || '老朋友';
    const fromName = this.data.fromName.trim() || (app.globalData.userInfo && app.globalData.userInfo.nickname) || '朋友';
    const preset = HANABI_PRESETS.find((p) => p.key === this.data.presetKey) || HANABI_PRESETS[0];

    this.setData({ publishStatus: 'loading' });
    const payload = {
      scene: 'cny',
      from: { name: fromName },
      to: { name: toName, relation: this.data.relation },
      note: {
        text: this.data.noteText.trim(),
        voiceUrl: this.data.voiceUrl,
        voiceSec: this.data.voiceUrl ? this.data.voiceSec : 0,
        photoUrl: this.data.photoUrl
      },
      hanabi: {
        enabled: this.data.hanabiEnabled,
        backdrop: this.data.backdropKey,
        presetKey: preset.key,
        seq: this.data.customSeq || preset.seq,
        finaleText: this.data.finaleNameUnlocked ? this.data.finaleText.trim() : ''
      },
      sign: this.data.signEnabled
        ? { enabled: true, ...this.data.currentSign }
        : { enabled: false },
      unlockAt: this.data.capsuleEnabled ? `${this.data.unlockDate}T${this.data.unlockTime}:00` : '',
      replyOf: this.data.replyOf,
      unlockedPerks: this.data.unlockedPerks
    };

    createGift(payload)
      .then((res) => {
        this.setData({ giftId: res.id, publishStatus: 'done' });
        if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
        track(this.data.replyOf ? 'gift_reply_send' : 'gift_send', {
          relation: this.data.relation,
          hanabi: this.data.hanabiEnabled,
          hasVoice: Boolean(this.data.voiceUrl),
          hasFinaleName: Boolean(payload.hanabi.finaleText)
        });
        wx.showToast({ title: res.auditStatus === 'pending' ? '已封好，审核中' : '已封好', icon: 'success' });
      })
      .catch((err) => {
        this.setData({ publishStatus: 'idle' });
        wx.showToast({ title: (err && err.message) || '封口失败，请重试', icon: 'none' });
      });
  },

  onPreviewOpen() {
    if (!this.data.giftId) return;
    wx.navigateTo({ url: `/packages/gift/open/index?id=${encodeURIComponent(this.data.giftId)}` });
  },

  onShareAppMessage() {
    if (!this.data.giftId) {
      return {
        title: '给在乎的人放一场专属烟花',
        path: '/pages/index/index'
      };
    }
    const to = this.data.toName.trim() || '你';
    const title = this.data.hanabiEnabled
      ? `${to}，这场烟花是放给你的`
      : `${to}，有一封写给你的信`;
    return {
      title,
      path: `/packages/gift/open/index?id=${encodeURIComponent(this.data.giftId)}`,
      imageUrl: '/assets/hero_river.jpg'
    };
  }
});
