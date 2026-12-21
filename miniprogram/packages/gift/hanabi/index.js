const {
  SHELL_TYPES,
  COLOR_PALETTES,
  BACKDROPS,
  HANABI_PRESETS,
  TEMPLATE_CATEGORIES,
  HANABI_TEMPLATES,
  parseSeqToShow
} = require('../utils/hanabi-templates');
const { HanabiSimulatorEngine } = require('../utils/hanabi-engine');
const { VisionGestureController } = require('../utils/vision-gesture');
const { unlockByRewardedAd, isPerkUnlocked, preloadRewardedAd } = require('../../../utils/ads');
const { track } = require('../../../utils/track');
const app = getApp();

Page({
  data: {
    themeClass: 'theme-dark',
    gestureEnabled: false,
    gestureHint: '',
    // 场景与成套编排
    presets: HANABI_PRESETS,
    activePresetKey: HANABI_PRESETS[0].key,
    backdrops: BACKDROPS,
    backdropIdx: 0,
    backdropName: BACKDROPS[0].name,
    backdropImage: BACKDROPS[0].image,

    // 接收方纯净模式（分享落地）
    isSharedView: false,
    sharedFrom: '',
    showSharedReplyCard: false,

    // 折叠 / 展开自定义面板
    expanded: false,
    fireMode: 'shell',
    categories: TEMPLATE_CATEGORIES,
    activeCategory: 'all',
    filteredTemplates: HANABI_TEMPLATES,
    activeTemplateId: HANABI_TEMPLATES[0].id,
    shellTypes: SHELL_TYPES,
    shellType: 'chrysanthemum',
    palettes: COLOR_PALETTES,
    paletteKey: 'rainbow',
    customShow: []
  },

  onLoad(options = {}) {
    const patch = {};
    if (options.bd) {
      const idx = BACKDROPS.findIndex((b) => b.key === options.bd);
      if (idx >= 0) {
        patch.backdropIdx = idx;
        patch.backdropName = BACKDROPS[idx].name;
        patch.backdropImage = BACKDROPS[idx].image;
      }
    }
    if (options.preset && HANABI_PRESETS.some((p) => p.key === options.preset)) {
      patch.activePresetKey = options.preset;
    }

    if (options.seq || options.shared === '1') {
      const seqStr = options.seq ? decodeURIComponent(options.seq) : HANABI_PRESETS[0].seq;
      const parsed = parseSeqToShow(seqStr);
      patch.isSharedView = true;
      patch.sharedFrom = options.from ? decodeURIComponent(options.from) : '好友';
      patch.customShow = parsed;
      this.pendingSharedShow = parsed;
    }

    if (Object.keys(patch).length > 0) this.setData(patch);

    // P2 手势彩蛋：仅用户主动开启时请求相机，拒绝后静默保持触控
    this._gestureAimX = 0.5;
    this.gestureCtrl = new VisionGestureController({
      onState: (state) => {
        if (!this.engine) return;
        const x = this.stageW * (0.2 + this._gestureAimX * 0.6);
        const y = this.stageH * 0.24;
        if (state === 'scattered') {
          this.engine.launchFromCity(x, y, { shellType: 'willow', paletteKey: 'gold' });
        } else if (state === 'formed') {
          this.engine.launchFromCity(x, y, { shellType: 'double_core', paletteKey: 'crimson' });
        }
      },
      onRotate: (dx) => {
        this._gestureAimX = Math.max(0.1, Math.min(0.9, this._gestureAimX + dx * 0.002));
      },
      onNextHoliday: () => {
        const idx = (HANABI_PRESETS.findIndex((p) => p.key === this.data.activePresetKey) + 1) % 4;
        const next = HANABI_PRESETS[idx];
        if (next && this.engine) {
          this.setData({ activePresetKey: next.key });
          this.engine.playSequence(parseSeqToShow(next.seq));
        }
      },
      onStatus: (mode, hint) => {
        this.setData({
          gestureEnabled: mode === 'active' || mode === 'searching',
          gestureHint: mode === 'active' || mode === 'searching' ? '举起手掌张开即可放烟花，剪刀手切换套系' : ''
        });
      }
    });
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onHide() {
    if (this.gestureCtrl) this.gestureCtrl.stop(true);
  },

  onReady() {
    wx.createSelectorQuery()
      .select('#hanabiCanvas')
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
        const bd = BACKDROPS[this.data.backdropIdx] || BACKDROPS[0];
        this.engine = new HanabiSimulatorEngine(canvas, ctx, w, h);
        this.engine.setBackdropConfig(bd);
        this.engine.setPalette(this.data.paletteKey);
        this.engine.setShellType(this.data.shellType);
        this.engine.setSizeScale(0.88);
        this.engine.setAutoPlay(!this.data.isSharedView);
        this.engine.start();
        preloadRewardedAd('limitedPreset');

        if (this.pendingSharedShow && this.pendingSharedShow.length > 0) {
          setTimeout(() => {
            if (!this.engine) return;
            this.engine.playSequence(this.pendingSharedShow, () => {
              this.setData({ showSharedReplyCard: true });
            });
          }, 360);
        } else {
          const preset = HANABI_PRESETS.find((p) => p.key === this.data.activePresetKey) || HANABI_PRESETS[0];
          setTimeout(() => {
            if (this.engine) this.engine.playSequence(parseSeqToShow(preset.seq));
          }, 320);
        }
      });
  },

  onUnload() {
    if (this.gestureCtrl) this.gestureCtrl.stop(true);
    if (this.engine) {
      this.engine.stop();
      this.engine = null;
    }
  },

  onToggleGesture() {
    if (!this.gestureCtrl) return;
    if (this.data.gestureEnabled) {
      this.gestureCtrl.stop();
      this.setData({ gestureEnabled: false, gestureHint: '' });
      return;
    }
    this.gestureCtrl.start().then((res) => {
      if (!res.ok) {
        wx.showToast({ title: '未开启相机，继续点夜空放烟花', icon: 'none' });
      }
    });
  },

  onSkyTap(e) {
    if (!this.engine) return;
    const x = (e.detail && e.detail.x) || (this.stageW * 0.5);
    const y = (e.detail && e.detail.y) || (this.stageH * 0.25);
    this.engine.launchFromCity(x, y);
  },

  onSelectPreset(e) {
    const key = e.currentTarget.dataset.key;
    const preset = HANABI_PRESETS.find((p) => p.key === key);
    if (!preset) return;

    const apply = () => {
      const bdIdx = Math.max(0, BACKDROPS.findIndex((b) => b.key === preset.backdrop));
      const bd = BACKDROPS[bdIdx];
      this.setData({
        activePresetKey: preset.key,
        backdropIdx: bdIdx,
        backdropName: bd.name,
        backdropImage: bd.image
      });
      if (this.engine) {
        this.engine.setBackdropConfig(bd);
        this.engine.playSequence(parseSeqToShow(preset.seq));
      }
    };

    if (preset.isLimited && !isPerkUnlocked('limitedPreset')) {
      track('ad_entry_show', { perk: 'limitedPreset', from: 'hanabi' });
      unlockByRewardedAd('limitedPreset').then((res) => {
        if (res.ok) apply();
      });
      return;
    }
    apply();
  },

  onSendAsGift() {
    const bd = BACKDROPS[this.data.backdropIdx] || BACKDROPS[0];
    const seqParam = this.data.customShow.length > 0
      ? `&seq=${encodeURIComponent(this.buildSeqStr())}`
      : '';
    wx.navigateTo({
      url: `/packages/gift/compose/index?preset=${encodeURIComponent(this.data.activePresetKey)}&bd=${encodeURIComponent(bd.key)}${seqParam}`
    });
  },

  onToggleExpand() {
    this.setData({ expanded: !this.data.expanded });
  },

  onSelectBackdrop(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    const bd = BACKDROPS[idx];
    if (!bd) return;
    if (this.engine) this.engine.setBackdropConfig(bd);
    this.setData({ backdropIdx: idx, backdropName: bd.name, backdropImage: bd.image });
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.m;
    if (mode === 'shell') {
      if (this.engine) {
        this.engine.setActiveTemplate(null);
        this.engine.setShellType(this.data.shellType);
      }
    } else {
      const tpl = HANABI_TEMPLATES.find((t) => t.id === this.data.activeTemplateId) || HANABI_TEMPLATES[0];
      if (this.engine) this.engine.setActiveTemplate(tpl);
    }
    this.setData({ fireMode: mode });
  },

  onSelectCategory(e) {
    const cat = e.currentTarget.dataset.id;
    const list = cat === 'all' ? HANABI_TEMPLATES : HANABI_TEMPLATES.filter((t) => t.category === cat);
    const first = list[0] || HANABI_TEMPLATES[0];
    if (this.engine && this.data.fireMode === 'template') {
      this.engine.setActiveTemplate(first);
      this.engine.setPalette(first.palette);
    }
    this.setData({
      activeCategory: cat,
      filteredTemplates: list,
      activeTemplateId: first.id,
      paletteKey: first.palette
    });
  },

  onSelectTemplate(e) {
    const id = e.currentTarget.dataset.id;
    const tpl = HANABI_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    if (this.engine) {
      this.engine.setActiveTemplate(tpl);
      this.engine.setPalette(tpl.palette);
      this.engine.launchFromCity(this.stageW * 0.5, this.stageH * 0.25, { template: tpl, paletteKey: tpl.palette });
    }
    this.setData({ fireMode: 'template', activeTemplateId: tpl.id, paletteKey: tpl.palette });
  },

  onSelectShell(e) {
    const key = e.currentTarget.dataset.key;
    if (this.engine) {
      this.engine.setActiveTemplate(null);
      this.engine.setShellType(key);
      this.engine.launchFromCity(this.stageW * 0.5, this.stageH * 0.25, { template: null, shellType: key });
    }
    this.setData({ fireMode: 'shell', shellType: key });
  },

  onSelectPalette(e) {
    const key = e.currentTarget.dataset.key;
    if (this.engine) this.engine.setPalette(key);
    this.setData({ paletteKey: key });
  },

  onAddToShow() {
    const list = this.data.customShow.slice();
    if (list.length >= 8) {
      wx.showToast({ title: '最多编排 8 发', icon: 'none' });
      return;
    }
    if (this.data.fireMode === 'template') {
      const tpl = HANABI_TEMPLATES.find((t) => t.id === this.data.activeTemplateId) || HANABI_TEMPLATES[0];
      list.push({ uid: `u_${Date.now()}_${list.length}`, mode: 'template', template: tpl, templateId: tpl.id, paletteKey: this.data.paletteKey, label: tpl.name });
    } else {
      const sh = SHELL_TYPES.find((s) => s.key === this.data.shellType) || SHELL_TYPES[0];
      list.push({ uid: `u_${Date.now()}_${list.length}`, mode: 'shell', shellType: sh.key, paletteKey: this.data.paletteKey, label: sh.name });
    }
    this.setData({ customShow: list });
  },

  onRemoveFromShow(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    const list = this.data.customShow.slice();
    list.splice(idx, 1);
    this.setData({ customShow: list });
  },

  onPlayMyShow() {
    if (!this.engine || !this.data.customShow.length) return;
    this.engine.playSequence(this.data.customShow);
  },

  onFinale() {
    if (this.engine) this.engine.triggerFinale();
    if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
  },

  onReplayShared() {
    if (this.engine && this.pendingSharedShow) {
      this.engine.playSequence(this.pendingSharedShow);
    }
  },

  onGoHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  buildSeqStr() {
    if (this.data.customShow.length > 0) {
      return this.data.customShow
        .map((it) => (it.mode === 'template' ? `t:${it.templateId}:${it.paletteKey}` : `s:${it.shellType}:${it.paletteKey}`))
        .join('|');
    }
    const preset = HANABI_PRESETS.find((p) => p.key === this.data.activePresetKey) || HANABI_PRESETS[0];
    return preset.seq;
  },

  onShareAppMessage() {
    const bd = BACKDROPS[this.data.backdropIdx] || BACKDROPS[0];
    const seq = this.buildSeqStr();
    return {
      title: `来${bd.name}看一场我挑的烟花`,
      path: `/packages/gift/hanabi/index?shared=1&bd=${encodeURIComponent(bd.key)}&seq=${encodeURIComponent(seq)}`,
      imageUrl: '/assets/hero_river.jpg'
    };
  },

  onShareTimeline() {
    track('share_timeline', { from: 'hanabi' });
    const bd = BACKDROPS[this.data.backdropIdx] || BACKDROPS[0];
    const seq = this.buildSeqStr();
    return {
      title: `今晚在${bd.name}放一场烟花`,
      query: `shared=1&bd=${encodeURIComponent(bd.key)}&seq=${encodeURIComponent(seq)}`,
      imageUrl: '/assets/hero_river.jpg'
    };
  }
});
