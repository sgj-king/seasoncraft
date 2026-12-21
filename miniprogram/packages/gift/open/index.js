const { HanabiSimulatorEngine } = require('../utils/hanabi-engine');
const { BACKDROPS, HANABI_PRESETS, parseSeqToShow } = require('../utils/hanabi-templates');
const { getReverseRelation } = require('../utils/blessings');
const { fetchGift, createReminder, resolveMediaUrl } = require('../../../utils/api');
const { requestSubscribe } = require('../../../utils/subscribe');
const { AD_UNITS } = require('../../../utils/config');
const { track } = require('../../../utils/track');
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

const FALLBACK_DEMO = {
  id: 'demo_cny',
  isOwner: false,
  auditStatus: 'pass',
  from: { name: '岁时集' },
  to: { name: '老朋友', relation: 'friend' },
  note: { text: '今年顺顺利利，常联系，有空一起吃顿热乎饭。', voiceUrl: '', voiceSec: 0 },
  hanabi: {
    enabled: true,
    backdrop: 'city_river',
    presetKey: 'cny_zero',
    seq: HANABI_PRESETS[0].seq,
    finaleText: '新年快乐'
  },
  sign: { enabled: true, title: '万事胜意', text: '今年想要的，都会慢慢来。' },
  unlockAt: ''
};

const FALLBACK_B2B_DEMO = {
  id: 'demo_b2b',
  isOwner: false,
  auditStatus: 'pass',
  from: { name: '山岚茶室' },
  to: { name: '尊贵会员', relation: 'colleague' },
  note: { text: '感谢这一年的偏爱与相伴，新岁头采春茶已备好，邀您闲坐品茗。', voiceUrl: '', voiceSec: 0 },
  hanabi: {
    enabled: true,
    backdrop: 'harbor_bridge',
    presetKey: 'cny_zero',
    seq: HANABI_PRESETS[0].seq,
    finaleText: '山岚茶礼'
  },
  brand: {
    name: '山岚茶室 · 岁末贵宾定制',
    slogan: '凭此烟花卡到店享新岁头采品鉴席',
    logoUrl: ''
  },
  sign: { enabled: true, title: '财源广进', text: '新岁新气象，诸事皆顺遂。' },
  unlockAt: ''
};

Page({
  data: {
    themeClass: 'theme-dark',
    giftId: 'demo_cny',
    isOwner: false,
    auditStatus: 'pass',
    loadError: '',

    fromName: '朋友',
    toName: '你',
    relation: 'friend',
    noteText: '',
    photoUrl: '',
    voiceUrl: '',
    voiceSec: 0,
    hanabiEnabled: true,
    backdropKey: 'city_river',
    backdropImage: BACKDROPS[0].image,
    seqStr: HANABI_PRESETS[0].seq,
    finaleText: '',
    signEnabled: false,
    signTitle: '',
    signText: '',
    brandName: '',
    brandSlogan: '',
    brandLogoUrl: '',
    brandInitial: '',
    isB2bDemo: false,
    nativeAdUnitId: AD_UNITS.openBottomNative || '',
    nativeAdHidden: false,
    unlockAt: '',
    reminderSaved: false,

    isLocked: false,
    countdownText: '',
    isUnsealed: false,
    showLetter: false,
    holdProgress: 0,
    isPlayingVoice: false
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onLoad(options = {}) {
    const id = options.id || 'demo_cny';
    this.setData({ giftId: id });
    track('gift_open', { id });

    this.audioCtx = wx.createInnerAudioContext ? wx.createInnerAudioContext() : null;
    if (this.audioCtx) {
      this.audioCtx.onEnded(() => this.setData({ isPlayingVoice: false }));
      this.audioCtx.onError(() => this.setData({ isPlayingVoice: false }));
    }

    // 朋友圈单页分享落地：仅播放公共烟花编排，绝不读取/展示私信或语音
    if (options.shared === '1') {
      const bdKey = options.bd && BACKDROPS.some((b) => b.key === options.bd) ? options.bd : 'city_river';
      const seqStr = options.seq ? decodeURIComponent(options.seq) : HANABI_PRESETS[0].seq;
      this.applyGift({
        id: 'shared_public',
        isOwner: false,
        auditStatus: 'pass',
        from: { name: '岁时集' },
        to: { name: '你', relation: 'friend' },
        note: { text: '今晚江畔烟花正好，祝你岁岁平安、顺遂常伴。', voiceUrl: '', voiceSec: 0 },
        hanabi: { enabled: true, backdrop: bdKey, presetKey: 'cny_zero', seq: seqStr, finaleText: '' },
        sign: { enabled: false },
        unlockAt: ''
      });
      return;
    }

    fetchGift(id)
      .then((g) => this.applyGift(g))
      .catch((err) => {
        if (id === 'demo_cny') {
          this.applyGift(FALLBACK_DEMO);
        } else if (id === 'demo_b2b') {
          this.applyGift(FALLBACK_B2B_DEMO);
        } else {
          this.setData({ loadError: (err && err.message) || '礼盒不存在或暂不可查看' });
        }
      });
  },

  applyGift(g) {
    if (!g) return;
    const bdKey = (g.hanabi && g.hanabi.backdrop) || 'city_river';
    const bd = BACKDROPS.find((b) => b.key === bdKey) || BACKDROPS[0];
    const preset = HANABI_PRESETS.find((p) => p.key === (g.hanabi && g.hanabi.presetKey)) || HANABI_PRESETS[0];

    this.setData({
      isOwner: Boolean(g.isOwner),
      auditStatus: g.auditStatus || 'pass',
      loadError: '',
      fromName: (g.from && g.from.name) || '朋友',
      toName: (g.to && g.to.name) || '你',
      relation: (g.to && g.to.relation) || 'friend',
      noteText: (g.note && g.note.text) || '',
      photoUrl: (g.note && g.note.photoUrl) || '',
      voiceUrl: (g.note && g.note.voiceUrl) || '',
      voiceSec: (g.note && g.note.voiceSec) || 0,
      hanabiEnabled: !g.hanabi || g.hanabi.enabled !== false,
      backdropKey: bd.key,
      backdropImage: bd.image,
      seqStr: (g.hanabi && g.hanabi.seq) || preset.seq,
      finaleText: (g.hanabi && g.hanabi.finaleText) || '',
      signEnabled: Boolean(g.sign && g.sign.enabled && g.sign.title),
      signTitle: (g.sign && g.sign.title) || '',
      signText: (g.sign && g.sign.text) || '',
      brandName: (g.brand && g.brand.name) || '',
      brandSlogan: (g.brand && g.brand.slogan) || '',
      brandLogoUrl: (g.brand && g.brand.logoUrl) || '',
      brandInitial: ((g.brand && g.brand.name) || '').trim().slice(0, 1),
      isB2bDemo: g.id === 'demo_b2b',
      unlockAt: g.unlockAt || ''
    });

    if (this.engine) {
      this.engine.setBackdropConfig(bd);
    }
    this.initCapsuleTimer();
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

  onReady() {
    wx.createSelectorQuery()
      .select('#openHanabiCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const canvas = res[0].node;
        const winInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
        const dpr = Math.min(winInfo.pixelRatio || 2, 2);
        const w = res[0].width || winInfo.windowWidth;
        const h = res[0].height || winInfo.windowHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        this.stageW = w;
        this.stageH = h;
        const bd = BACKDROPS.find((b) => b.key === this.data.backdropKey) || BACKDROPS[0];
        this.engine = new HanabiSimulatorEngine(canvas, ctx, w, h);
        this.engine.setBackdropConfig(bd);
        this.engine.setAutoPlay(false);
        this.engine.start();
      });
  },

  onHide() {
    if (this.audioCtx) {
      try { this.audioCtx.stop(); } catch (e) {}
    }
  },

  onUnload() {
    if (this.engine) {
      this.engine.stop();
      this.engine = null;
    }
    if (this.capsuleTimer) clearInterval(this.capsuleTimer);
    if (this.holdTimer) clearInterval(this.holdTimer);
    if (this.letterTimer) clearTimeout(this.letterTimer);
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

  onSubscribeUnlock() {
    if (this.data.reminderSaved) return;
    requestSubscribe('capsuleUnlock').then((sub) => {
      return createReminder({
        type: 'capsule',
        name: `给${this.data.toName}的定时礼盒`,
        fireAt: this.data.unlockAt,
        giftId: this.data.giftId,
        subscribed: Boolean(sub.ok)
      });
    }).then(() => {
      this.setData({ reminderSaved: true });
      wx.showToast({ title: '已设好到点提醒', icon: 'success' });
    }).catch(() => {
      wx.showToast({ title: '提醒设置失败，请重试', icon: 'none' });
    });
  },

  onHoldStart() {
    if (this.data.isUnsealed) return;
    if (this.holdTimer) clearInterval(this.holdTimer);
    this.holdTimer = setInterval(() => {
      const next = Math.min(1, this.data.holdProgress + 0.1);
      this.setData({ holdProgress: next });
      if (next >= 1) {
        clearInterval(this.holdTimer);
        this.completeUnseal();
      }
    }, 80);
  },

  onHoldEnd() {
    if (this.data.isUnsealed) return;
    if (this.holdTimer) clearInterval(this.holdTimer);
    this.setData({ holdProgress: 0 });
  },

  completeUnseal() {
    if (wx.vibrateShort) wx.vibrateShort({ type: 'heavy' });
    track('gift_unseal', { id: this.data.giftId });
    this.setData({ isUnsealed: true, holdProgress: 1 });

    if (this.data.hanabiEnabled && this.engine) {
      const items = parseSeqToShow(this.data.seqStr, this.data.finaleText);
      this.engine.playSequence(items, () => {
        this.setData({ showLetter: true });
      });
      // 同时在 3.6 秒后允许用户随时看信
      if (this.letterTimer) clearTimeout(this.letterTimer);
      this.letterTimer = setTimeout(() => {
        if (!this.data.showLetter) this.setData({ showLetter: true });
      }, 3600);
    } else {
      this.setData({ showLetter: true });
    }
  },

  onTapSky(e) {
    if (!this.data.isUnsealed || !this.engine) return;
    const x = (e.detail && e.detail.x) || (this.stageW * 0.5);
    const y = (e.detail && e.detail.y) || (this.stageH * 0.24);
    this.engine.launchFromCity(x, y, { template: null, shellType: 'double_core', paletteKey: 'gold' });
  },

  onPreviewPhoto() {
    if (!this.data.photoUrl) return;
    resolveMediaUrl(this.data.photoUrl)
      .catch(() => this.data.photoUrl)
      .then((u) => wx.previewImage({ urls: [u] }));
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

  onReplayHanabi() {
    if (!this.engine) return;
    const items = parseSeqToShow(this.data.seqStr, this.data.finaleText);
    this.engine.playSequence(items);
  },

  onReplyGift() {
    track('gift_reply_click', { replyOf: this.data.giftId });
    const revRel = getReverseRelation(this.data.relation);
    const to = encodeURIComponent(this.data.fromName || '');
    const replyOf = encodeURIComponent(this.data.giftId || '');
    wx.navigateTo({
      url: `/packages/gift/compose/index?replyOf=${replyOf}&to=${to}&relation=${revRel}`
    });
  },

  onGoHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  onNativeAdError() {
    this.setData({ nativeAdHidden: true });
  },

  onShareAppMessage() {
    if (this.data.auditStatus !== 'pass') {
      return { title: '岁时集 · 给在乎的人送一份节日心意', path: '/pages/index/index' };
    }
    return {
      title: `${this.data.toName}，这场烟花是放给你的`,
      path: `/packages/gift/open/index?id=${encodeURIComponent(this.data.giftId)}`,
      imageUrl: '/assets/hero_river.jpg'
    };
  },

  // 朋友圈单页模式：只分享烟花编排，绝不泄露私信与语音
  onShareTimeline() {
    track('share_timeline', { from: 'gift_open' });
    return {
      title: '来江边看一场节日烟花',
      query: `shared=1&bd=${encodeURIComponent(this.data.backdropKey)}&seq=${encodeURIComponent(this.data.seqStr)}`,
      imageUrl: '/assets/hero_river.jpg'
    };
  }
});
