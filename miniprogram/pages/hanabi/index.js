const {
  SHELL_TYPES,
  COLOR_PALETTES,
  BACKDROPS,
  TEMPLATE_CATEGORIES,
  HANABI_TEMPLATES
} = require('../../utils/hanabi-templates');
const { HanabiSimulatorEngine } = require('../../utils/hanabi-engine');

// 远景观看尺度（略克制，体现隔江远眺城市的真实空间感）
const SIZE_MAP = { sm: 0.72, md: 0.88, lg: 1.08 };

Page({
  data: {
    fireMode: 'shell', // shell | template
    categories: TEMPLATE_CATEGORIES,
    activeCategory: 'all',
    filteredTemplates: HANABI_TEMPLATES,
    activeTemplateId: HANABI_TEMPLATES[0].id,
    shellTypes: SHELL_TYPES,
    shellType: 'chrysanthemum',
    palettes: COLOR_PALETTES,
    paletteKey: 'rainbow',
    sizeKey: 'md',
    backdropIdx: 0,
    backdropIcon: BACKDROPS[0].icon,
    backdropName: BACKDROPS[0].name,
    backdropImage: BACKDROPS[0].image,
    autoPlay: true,
    pureView: false,
    launchCount: 0,
    activeLabel: '菊花烟花',
    customShow: [], // 用户自己编排的烟花秀序列（最多 8 发，可随分享卡片发给好友）
    sharedBanner: ''
  },

  onLoad(options) {
    // 若通过微信好友分享卡片进入，自动还原好友制作的夜景与专属烟花编排
    if (!options) return;
    const patch = {};
    if (options.bd) {
      const idx = BACKDROPS.findIndex((b) => b.key === options.bd);
      if (idx >= 0) {
        patch.backdropIdx = idx;
        patch.backdropIcon = BACKDROPS[idx].icon;
        patch.backdropName = BACKDROPS[idx].name;
        patch.backdropImage = BACKDROPS[idx].image;
      }
    }
    if (options.pal && COLOR_PALETTES.some((p) => p.key === options.pal)) {
      patch.paletteKey = options.pal;
    }
    if (options.sz && SIZE_MAP[options.sz]) {
      patch.sizeKey = options.sz;
    }
    if (options.mode === 'template' && options.tpl) {
      const tpl = HANABI_TEMPLATES.find((t) => t.id === options.tpl);
      if (tpl) {
        patch.fireMode = 'template';
        patch.activeTemplateId = tpl.id;
        patch.activeLabel = tpl.name;
      }
    } else if (options.shell) {
      const sh = SHELL_TYPES.find((s) => s.key === options.shell);
      if (sh) {
        patch.fireMode = 'shell';
        patch.shellType = sh.key;
        patch.activeLabel = `${sh.name}烟花`;
      }
    }

    // 解析好友分享的多发编排序列（格式：type:key:pal|type:key:pal）
    if (options.seq) {
      const decoded = decodeURIComponent(options.seq);
      const parsed = decoded.split('|').slice(0, 8).map((seg, i) => {
        const [kind, key, pal] = seg.split(':');
        if (kind === 't') {
          const tpl = HANABI_TEMPLATES.find((t) => t.id === key);
          if (!tpl) return null;
          return {
            uid: `sh_${i}_${Date.now()}`,
            mode: 'template',
            template: tpl,
            templateId: tpl.id,
            paletteKey: pal || tpl.palette,
            label: tpl.name
          };
        }
        const sh = SHELL_TYPES.find((s) => s.key === key) || SHELL_TYPES[0];
        return {
          uid: `sh_${i}_${Date.now()}`,
          mode: 'shell',
          shellType: sh.key,
          paletteKey: pal || 'rainbow',
          label: sh.name
        };
      }).filter(Boolean);

      if (parsed.length > 0) {
        patch.customShow = parsed;
        patch.sharedBanner = `正在观赏好友为你定制的 ${parsed.length} 发满城烟火礼赞`;
        this.pendingSharedShow = parsed;
      }
    } else if (options.shared === '1') {
      patch.sharedBanner = `好友邀请你共赏「${patch.activeLabel || '满城烟火'}」`;
    }

    if (Object.keys(patch).length > 0) {
      this.setData(patch);
    }
  },

  onReady() {
    const query = wx.createSelectorQuery();
    query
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
        this.engine.setSizeScale(SIZE_MAP[this.data.sizeKey] || 0.88);
        if (this.data.fireMode === 'template') {
          const tpl = HANABI_TEMPLATES.find((t) => t.id === this.data.activeTemplateId) || HANABI_TEMPLATES[0];
          this.engine.setActiveTemplate(tpl);
        } else {
          this.engine.setActiveTemplate(null);
        }
        this.engine.setAutoPlay(this.data.autoPlay);
        this.engine.onLaunchCount = (cnt) => {
          this.setData({ launchCount: cnt });
        };
        this.engine.start();

        // 若是好友分享的专属编排秀，立刻从城市高楼依次升空播放！
        if (this.pendingSharedShow && this.pendingSharedShow.length > 0) {
          setTimeout(() => {
            if (this.engine) this.engine.playSequence(this.pendingSharedShow);
          }, 420);
        } else {
          // 舒缓远景开场：从远处三栋不同高楼缓缓升空绽放多彩烟花
          setTimeout(() => {
            if (!this.engine) return;
            this.engine.launchFromCity(w * 0.28, h * 0.26, { template: null, shellType: 'double_core', paletteKey: 'rainbow' });
          }, 300);
          setTimeout(() => {
            if (!this.engine) return;
            this.engine.launchFromCity(w * 0.72, h * 0.24, { template: null, shellType: 'willow', paletteKey: 'gold' });
          }, 1150);
          setTimeout(() => {
            if (!this.engine) return;
            this.engine.launchFromCity(w * 0.50, h * 0.22, { template: HANABI_TEMPLATES[0], paletteKey: 'rainbow' });
          }, 2100);
        }
      });
  },

  onUnload() {
    if (this.engine) {
      this.engine.stop();
      this.engine = null;
    }
  },

  onSkyTap(e) {
    if (!this.engine) return;
    const x = (e.detail && e.detail.x) || (this.stageW * 0.5);
    const y = (e.detail && e.detail.y) || (this.stageH * 0.26);
    this.engine.launchFromCity(x, y);
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.m;
    if (mode === 'shell') {
      const sh = SHELL_TYPES.find((s) => s.key === this.data.shellType) || SHELL_TYPES[0];
      if (this.engine) {
        this.engine.setActiveTemplate(null);
        this.engine.setShellType(sh.key);
      }
      this.setData({ fireMode: mode, activeLabel: `${sh.name}烟花` });
    } else {
      const tpl = HANABI_TEMPLATES.find((t) => t.id === this.data.activeTemplateId) || HANABI_TEMPLATES[0];
      if (this.engine) this.engine.setActiveTemplate(tpl);
      this.setData({ fireMode: mode, activeLabel: tpl.name });
    }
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
      paletteKey: first.palette,
      activeLabel: first.name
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
    this.setData({
      fireMode: 'template',
      activeTemplateId: tpl.id,
      paletteKey: tpl.palette,
      activeLabel: tpl.name
    });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onSelectShell(e) {
    const key = e.currentTarget.dataset.key;
    const sh = SHELL_TYPES.find((s) => s.key === key) || SHELL_TYPES[0];
    if (this.engine) {
      this.engine.setActiveTemplate(null);
      this.engine.setShellType(key);
      this.engine.launchFromCity(this.stageW * 0.5, this.stageH * 0.25, { template: null, shellType: key });
    }
    this.setData({
      fireMode: 'shell',
      shellType: key,
      activeLabel: `${sh.name}烟花`
    });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onSelectPalette(e) {
    const key = e.currentTarget.dataset.key;
    if (this.engine) this.engine.setPalette(key);
    this.setData({ paletteKey: key });
  },

  onSelectSize(e) {
    const sz = e.currentTarget.dataset.s;
    if (this.engine) this.engine.setSizeScale(SIZE_MAP[sz] || 0.88);
    this.setData({ sizeKey: sz });
  },

  onCycleBackdrop() {
    const nextIdx = (this.data.backdropIdx + 1) % BACKDROPS.length;
    const bd = BACKDROPS[nextIdx];
    if (this.engine) this.engine.setBackdropConfig(bd);
    this.setData({
      backdropIdx: nextIdx,
      backdropIcon: bd.icon,
      backdropName: bd.name,
      backdropImage: bd.image
    });
  },

  onTogglePureView() {
    this.setData({ pureView: !this.data.pureView });
  },

  onToggleAuto() {
    const next = !this.data.autoPlay;
    if (this.engine) this.engine.setAutoPlay(next);
    this.setData({ autoPlay: next });
  },

  // 将当前选中的烟花/固定模板加入“我的烟花秀编排”
  onAddToShow() {
    const list = this.data.customShow.slice();
    if (list.length >= 8) {
      wx.showToast({ title: '最多编排 8 发，可点标签移除', icon: 'none' });
      return;
    }
    if (this.data.fireMode === 'template') {
      const tpl = HANABI_TEMPLATES.find((t) => t.id === this.data.activeTemplateId) || HANABI_TEMPLATES[0];
      list.push({
        uid: `u_${Date.now()}_${list.length}`,
        mode: 'template',
        template: tpl,
        templateId: tpl.id,
        paletteKey: this.data.paletteKey,
        label: tpl.name
      });
    } else {
      const sh = SHELL_TYPES.find((s) => s.key === this.data.shellType) || SHELL_TYPES[0];
      list.push({
        uid: `u_${Date.now()}_${list.length}`,
        mode: 'shell',
        shellType: sh.key,
        paletteKey: this.data.paletteKey,
        label: sh.name
      });
    }
    this.setData({ customShow: list, sharedBanner: '' });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
    wx.showToast({ title: `已加入第 ${list.length} 发，可分享给好友`, icon: 'none' });
  },

  onRemoveFromShow(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    const list = this.data.customShow.slice();
    list.splice(idx, 1);
    this.setData({ customShow: list });
  },

  onClearShow() {
    this.setData({ customShow: [], sharedBanner: '' });
  },

  onPlayMyShow() {
    if (!this.engine || !this.data.customShow.length) return;
    this.engine.playSequence(this.data.customShow);
    wx.showToast({ title: `🎬 开始播放你的 ${this.data.customShow.length} 发满城烟火`, icon: 'none' });
  },

  onFinale() {
    if (this.engine) this.engine.triggerFinale();
    if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
    wx.showToast({ title: '🎆 🎆 满城烟火齐放开始！', icon: 'none' });
  },

  onShareAppMessage() {
    const bd = BACKDROPS[this.data.backdropIdx] || BACKDROPS[0];
    const params = [
      `shared=1`,
      `bd=${encodeURIComponent(bd.key)}`,
      `mode=${this.data.fireMode}`,
      `pal=${this.data.paletteKey}`,
      `sz=${this.data.sizeKey}`,
      this.data.fireMode === 'template'
        ? `tpl=${encodeURIComponent(this.data.activeTemplateId)}`
        : `shell=${encodeURIComponent(this.data.shellType)}`
    ];
    if (this.data.customShow.length > 0) {
      const seqStr = this.data.customShow
        .map((it) => (it.mode === 'template' ? `t:${it.templateId}:${it.paletteKey}` : `s:${it.shellType}:${it.paletteKey}`))
        .join('|');
      params.push(`seq=${encodeURIComponent(seqStr)}`);
    }
    const title = this.data.customShow.length > 0
      ? `🎆 我为你编排了一场 ${this.data.customShow.length} 发「${bd.name}」满城烟火，快来一起看！`
      : `🎆 来「${bd.name}」和我一起看「${this.data.activeLabel}」满城烟火！`;
    return {
      title,
      path: `/pages/hanabi/index?${params.join('&')}`
    };
  }
});
