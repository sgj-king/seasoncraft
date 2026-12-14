const app = getApp();
const { COVER_THEMES, PET_THEMES } = require('../../utils/redpacket-templates');
const { renderMotifScene, drawLantern } = require('../../utils/motif-renderer');
const { getBaseUrl } = require('../../utils/api');

// 等比全幅铺满裁切（支持偏上/居中/偏下焦点，绝不变形且避免底部“開”字遮脸）
function drawImageFullBleed(ctx, img, dx, dy, dw, dh, focus) {
  const iw = img.width || dw;
  const ih = img.height || dh;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    if (focus === 'top') sy = 0;
    else if (focus === 'bottom') sy = ih - sh;
    else sy = (ih - sh) * 0.35; // 默认略偏上，让主体/宠脸处于黄金安全区
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

Page({
  data: {
    themeMode: 'dark',
    studioMode: 'cover', // cover | pet
    coverThemes: COVER_THEMES,
    petThemes: PET_THEMES,
    coverThemeKey: 'koi',
    petThemeKey: 'pet_palace',
    headline: '岁岁平安 · 万事胜意',
    badgeText: '鸿运',
    petName: '年糕',
    petSlogan: '本喵祝你暴富 · 岁岁平安',
    photoPath: '',
    photoFocus: 'center', // top | center | bottom
    showMockFlap: true,
    showDecor: true,
    exportStatus: 'idle',
    aiPrompt: '',
    currentCoverIndex: 1,
    currentPetIndex: 1,
    renderSourceLabel: '程序插画引擎'
  },

  onLoad() {
    this.remoteCoverCache = {};
    this.remoteLoadingMap = {};
    this.updateAiPrompt();
  },

  onShow() {
    this.setData({ themeMode: app.globalData.themeMode || 'dark' });
  },

  onReady() {
    wx.createSelectorQuery()
      .select('#redpacketCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        this.canvas = res[0].node;
        this.canvas.width = 957;
        this.canvas.height = 1278;
        this.ctx = this.canvas.getContext('2d');
        this.renderCover();
      });
  },

  updateAiPrompt() {
    if (this.data.studioMode === 'pet') {
      const pt = PET_THEMES.find((t) => t.key === this.data.petThemeKey) || PET_THEMES[0];
      const prompt = `【宠物新年写真 + 微信红包封面】保持参考图中宠物（${this.data.petName || '爱宠'}）的毛色、品种与五官特征完全一致；${pt.promptStyle}；构图采用 9:16 竖版（957×1278），宠物位于画面中上部黄金视觉区，底部 30% 柔和留白以避开微信红包“開”字按钮，贺岁元素点缀「${this.data.petSlogan}」。`;
      this.setData({ aiPrompt: prompt });
    } else {
      const ct = COVER_THEMES.find((t) => t.key === this.data.coverThemeKey) || COVER_THEMES[0];
      const prompt = `【全幅微信红包封面】${ct.promptStyle}；画面融入烫金书法「${this.data.headline}」与朱砂印章「${this.data.badgeText}」，整体光影通透奢华，无杂乱水印，直接适配 957×1278 官方整幅封面尺寸。`;
      this.setData({ aiPrompt: prompt });
    }
  },

  loadRemoteCoverIfNeeded(st) {
    if (!this.canvas || !st || !st.coverImage) return null;
    const fullUrl = `${getBaseUrl()}${st.coverImage}`;
    if (this.remoteCoverCache[fullUrl]) {
      return this.remoteCoverCache[fullUrl];
    }
    if (!this.remoteLoadingMap[fullUrl]) {
      this.remoteLoadingMap[fullUrl] = true;
      const img = this.canvas.createImage();
      img.onload = () => {
        this.remoteCoverCache[fullUrl] = img;
        this.remoteLoadingMap[fullUrl] = false;
        // 仅当用户仍停留在该模板且未上传本地图时刷新为真图
        const isPet = this.data.studioMode === 'pet';
        const activeKey = isPet ? this.data.petThemeKey : this.data.coverThemeKey;
        if (!this.data.photoPath && activeKey === st.key) {
          this.renderCover();
        }
      };
      img.onerror = () => {
        this.remoteLoadingMap[fullUrl] = false;
      };
      img.src = fullUrl;
    }
    return null;
  },

  renderCover() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const W = 957;
    const H = 1278;
    const isPet = this.data.studioMode === 'pet';
    const st = isPet
      ? (PET_THEMES.find((s) => s.key === this.data.petThemeKey) || PET_THEMES[0])
      : (COVER_THEMES.find((s) => s.key === this.data.coverThemeKey) || COVER_THEMES[0]);

    ctx.clearRect(0, 0, W, H);

    let activeSourceLabel = '🖌️ 16款程序插画构图';

    // 1. 全幅底层画面：优先用户上传整图 > 其次 8 套云端精选 AI 高清真图 > 离线自动兜底 16 种差异化程序插画引擎
    if (this.data.photoPath && this.loadedImg) {
      activeSourceLabel = '📷 你的专属整图铺满';
      drawImageFullBleed(ctx, this.loadedImg, 0, 0, W, H, this.data.photoFocus);
      if (this.data.showDecor) {
        const vig = ctx.createLinearGradient(0, 0, 0, H);
        vig.addColorStop(0, 'rgba(18, 6, 8, 0.56)');
        vig.addColorStop(0.28, 'rgba(18, 6, 8, 0.06)');
        vig.addColorStop(0.70, 'rgba(18, 6, 8, 0.08)');
        vig.addColorStop(1, 'rgba(18, 6, 8, 0.68)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      const remoteImg = this.loadRemoteCoverIfNeeded(st);
      if (remoteImg) {
        activeSourceLabel = '✨ 云端典藏 AI 真图';
        drawImageFullBleed(ctx, remoteImg, 0, 0, W, H, 'center');
        if (this.data.showDecor) {
          const vig = ctx.createLinearGradient(0, 0, 0, H);
          vig.addColorStop(0, 'rgba(18, 6, 8, 0.48)');
          vig.addColorStop(0.26, 'rgba(18, 6, 8, 0.04)');
          vig.addColorStop(0.72, 'rgba(18, 6, 8, 0.06)');
          vig.addColorStop(1, 'rgba(18, 6, 8, 0.58)');
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        // 16 种差异化程序插画引擎（离线/未连后端时即刻呈现完整中景艺术插画）
        renderMotifScene(ctx, W, H, st, {
          isPet,
          badgeText: this.data.badgeText || '鸿运',
          showHint: true
        });
      }
    }

    if (this.data.renderSourceLabel !== activeSourceLabel) {
      this.setData({ renderSourceLabel: activeSourceLabel });
    }

    // 2. 装饰叠加层（开启 showDecor 时绘制：宫灯、金箔星尘、烫金边框、书法题字与朱砂印）
    if (this.data.showDecor) {
      // 仅国风/传统类主题悬挂双宫灯，包豪斯/赛博/邮票类保持纯净现代视觉
      const noLanternMotifs = ['bauhaus', 'cyber', 'stamp', 'zodiac'];
      if (!noLanternMotifs.includes(st.motif)) {
        drawLantern(ctx, 130, 148, 42, st.accent, '#C82A20');
        drawLantern(ctx, W - 130, 148, 42, st.accent, '#C82A20');
      }

      // 细密飘浮金箔/雪花光斑
      for (let i = 0; i < 42; i++) {
        const px = ((i * 211 + 43) % (W - 100)) + 50;
        const py = ((i * 293 + 67) % (H - 220)) + 60;
        ctx.fillStyle = st.accent;
        ctx.globalAlpha = 0.18 + (i % 5) * 0.12;
        ctx.beginPath();
        ctx.arc(px, py, (i % 3) * 2.2 + 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 精致双层烫金回纹画框
      ctx.strokeStyle = st.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 32, W - 64, H - 64);
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, W - 96, H - 96);
      ctx.globalAlpha = 1;

      // 顶部烫金书法标题（带柔阴影，全幅照片上也清晰锐利）
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = st.text;
      ctx.font = 'bold 58px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(isPet ? `${this.data.petName || '爱宠'} · ${st.tag}` : (this.data.headline || '岁岁平安'), W / 2, 152);
      if (isPet) {
        ctx.fillStyle = st.accent;
        ctx.font = 'bold 34px Georgia, serif';
        ctx.fillText(this.data.petSlogan || '本喵祝你暴富', W / 2, 214);
      }
      ctx.restore();

      // 右侧朱砂印章（传统国风点睛）
      const sealTxt = isPet ? (st.tag || '瑞宠').slice(0, 2) : (this.data.badgeText || '鸿运').slice(0, 2);
      ctx.save();
      ctx.fillStyle = '#B8251E';
      ctx.fillRect(W - 138, 256, 68, 124);
      ctx.strokeStyle = '#F7D78C';
      ctx.lineWidth = 3;
      ctx.strokeRect(W - 138, 256, 68, 124);
      ctx.fillStyle = '#FFF5DD';
      ctx.font = 'bold 38px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(sealTxt[0] || '福', W - 104, 306);
      if (sealTxt[1]) ctx.fillText(sealTxt[1], W - 104, 358);
      ctx.restore();

      // 安全区上方精致落款（避开底部 30% 微信拆封遮挡区）
      ctx.fillStyle = st.accent;
      ctx.globalAlpha = 0.85;
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isPet ? 'SEASONCRAFT · 宠物新年写真典藏' : 'SEASONCRAFT · 全幅定制微信红包封面', W / 2, 865);
      ctx.globalAlpha = 1;
    }
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ studioMode: mode, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onSelectCoverTheme(e) {
    const key = e.currentTarget.dataset.key;
    const idx = COVER_THEMES.findIndex((t) => t.key === key) + 1;
    this.setData({ coverThemeKey: key, currentCoverIndex: idx || 1, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onSelectPetTheme(e) {
    const key = e.currentTarget.dataset.key;
    const idx = PET_THEMES.findIndex((t) => t.key === key) + 1;
    this.setData({ petThemeKey: key, currentPetIndex: idx || 1, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onRandomTheme() {
    if (this.data.studioMode === 'pet') {
      const idx = Math.floor(Math.random() * PET_THEMES.length);
      this.setData({ petThemeKey: PET_THEMES[idx].key, currentPetIndex: idx + 1, exportStatus: 'idle' }, () => {
        this.updateAiPrompt();
        this.renderCover();
      });
    } else {
      const idx = Math.floor(Math.random() * COVER_THEMES.length);
      this.setData({ coverThemeKey: COVER_THEMES[idx].key, currentCoverIndex: idx + 1, exportStatus: 'idle' }, () => {
        this.updateAiPrompt();
        this.renderCover();
      });
    }
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onHeadlineInput(e) {
    this.setData({ headline: e.detail.value, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onBadgeInput(e) {
    this.setData({ badgeText: e.detail.value, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onPetNameInput(e) {
    this.setData({ petName: e.detail.value, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onPetSloganInput(e) {
    this.setData({ petSlogan: e.detail.value, exportStatus: 'idle' }, () => {
      this.updateAiPrompt();
      this.renderCover();
    });
  },

  onSelectFocus(e) {
    this.setData({ photoFocus: e.currentTarget.dataset.v, exportStatus: 'idle' }, () => this.renderCover());
  },

  onToggleMockFlap() {
    this.setData({ showMockFlap: !this.data.showMockFlap });
  },

  onToggleDecor() {
    this.setData({ showDecor: !this.data.showDecor, exportStatus: 'idle' }, () => this.renderCover());
  },

  onCopyAiPrompt() {
    wx.setClipboardData({
      data: this.data.aiPrompt,
      success: () => wx.showToast({ title: 'AI 精修提示词已复制', icon: 'success' })
    });
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        const img = this.canvas.createImage();
        img.onload = () => {
          this.loadedImg = img;
          this.setData({ photoPath: tempFilePath, exportStatus: 'idle' }, () => this.renderCover());
        };
        img.src = tempFilePath;
      }
    });
  },

  onClearPhoto() {
    this.loadedImg = null;
    this.setData({ photoPath: '', exportStatus: 'idle' }, () => this.renderCover());
  },

  onSaveRedPacket() {
    if (!this.canvas || this.data.exportStatus === 'loading') return;
    this.setData({ exportStatus: 'loading' });
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      destWidth: 957,
      destHeight: 1278,
      fileType: 'png',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            this.setData({ exportStatus: 'done' });
            wx.showToast({ title: '已保存 957×1278 高清图', icon: 'success' });
          },
          fail: () => {
            this.setData({ exportStatus: 'idle' });
            wx.showModal({
              title: '需要相册权限',
              content: '请在小程序设置中允许“保存到相册”以导出高清封面。',
              showCancel: false
            });
          }
        });
      },
      fail: () => {
        this.setData({ exportStatus: 'idle' });
        wx.showToast({ title: '渲染失败，请重试', icon: 'none' });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: this.data.studioMode === 'pet'
        ? `🐾 给「${this.data.petName}」做了新年写真红包封面，你也来试试！`
        : '🧧 送你一款岁时集全幅高清微信红包封面，快来定制！',
      path: '/pages/redpacket/index'
    };
  }
});
