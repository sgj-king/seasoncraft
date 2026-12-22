const { COVER_THEMES, PET_THEMES } = require('../utils/redpacket-templates');
const { renderMotifScene, drawLantern } = require('../utils/motif-renderer');
const { PENDANT_PRESETS } = require('../../../utils/cover-catalog');
const { getCoverBaseUrl, resolveMediaUrl, downloadCoverAsset } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const { unlockByRewardedAd, isPerkUnlocked, preloadRewardedAd } = require('../../../utils/ads');
const { track } = require('../../../utils/track');
const app = getApp();

// 官方微信红包封面三层舞台坐标：1053x1746 挂件裁去上下空余，保留完整破框展示区 1053x1490
const STAGE_W = 1053;
const STAGE_H = 1490;
const STAGE_OFF_Y = 84;
const CARD_X = 48;
const CARD_Y = 234 - STAGE_OFF_Y; // 150
const CARD_W = 957;
const CARD_H = 1278;

function roundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawImageFullBleed(ctx, img, dx, dy, dw, dh, offsetX, offsetY, zoom = 1) {
  const iw = img.width || dw;
  const ih = img.height || dh;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    const maxShift = Math.max(0, iw - sw);
    sx = Math.max(0, Math.min(maxShift, maxShift * (0.5 - offsetX)));
  } else {
    sh = iw / boxRatio;
    const maxShift = Math.max(0, ih - sh);
    sy = Math.max(0, Math.min(maxShift, maxShift * (0.35 - offsetY)));
  }
  if (zoom > 1.001) {
    const nsw = sw / zoom;
    const nsh = sh / zoom;
    sx += (sw - nsw) * 0.5;
    sy += (sh - nsh) * 0.46;
    sw = nsw;
    sh = nsh;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

Page({
  data: {
    themeClass: 'theme-dark',
    apiBase: getCoverBaseUrl(),
    studioMode: 'cover', // cover | pet
    coverThemes: COVER_THEMES.slice(0, 46),
    petThemes: PET_THEMES.slice(0, 28),
    coverThemeKey: 'sc_21_rose_crystal_arch',
    petThemeKey: 'sc_33_pet_corgi_lion',
    themeScrollLeft: 0,
    headline: '岁岁平安',
    badgeText: '鸿运',
    petName: '年糕',
    petSlogan: '年糕给你拜年啦',
    photoPath: '',
    offsetX: 0,
    offsetY: 0,

    // 宠物 3 场景对比（默认展示前 3 个，可看激励视频再展开 3 个）
    petCompareCount: 3,
    petCompareList: PET_THEMES.slice(0, 3),

    // 破框透明挂件（方案 B 原配双层 + 方案 A 可选包边框）
    pendantPresets: PENDANT_PRESETS,
    pendantKey: 'auto',
    activePendantUrl: '',
    pendantSaving: false,

    // 右上角收纳选项 & 激励视频去落款
    showOptions: false,
    showSafeZone: true,
    showDecor: false,
    cleanCoverUnlocked: false,
    exportStatus: 'idle'
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() }, () => {
      if (this.ctx) this.renderCover();
    });
  },

  resolvePendantUrl(st, pendantKey, hasPhoto) {
    const key = pendantKey || 'auto';
    if (key === 'none') return '';
    if (key === 'auto') {
      if (hasPhoto) return '';
      if (st && st.pendantImage) return st.pendantImage;
      if (st && st.defaultPendant) {
        const p = PENDANT_PRESETS.find((x) => x.key === st.defaultPendant);
        return p ? p.image : '';
      }
      return '';
    }
    const preset = PENDANT_PRESETS.find((x) => x.key === key);
    return preset && preset.image ? preset.image : '';
  },

  getActiveTheme() {
    const isPet = this.data.studioMode === 'pet';
    return isPet
      ? (PET_THEMES.find((s) => s.key === this.data.petThemeKey) || PET_THEMES[0])
      : (COVER_THEMES.find((s) => s.key === this.data.coverThemeKey) || COVER_THEMES[0]);
  },

  onLoad(options = {}) {
    this.remoteCoverCache = {};
    this.remoteLoadingMap = {};
    const mode = options.mode === 'pet' ? 'pet' : 'cover';
    const patch = {
      studioMode: mode,
      cleanCoverUnlocked: isPerkUnlocked('cleanCover')
    };
    if (options.theme) {
      if (mode === 'pet' && PET_THEMES.some((t) => t.key === options.theme)) {
        patch.petThemeKey = options.theme;
      } else if (COVER_THEMES.some((t) => t.key === options.theme)) {
        patch.coverThemeKey = options.theme;
      }
    }
    const activeKey = mode === 'pet'
      ? (patch.petThemeKey || this.data.petThemeKey)
      : (patch.coverThemeKey || this.data.coverThemeKey);
    const activeList = mode === 'pet' ? PET_THEMES : COVER_THEMES;
    const initTheme = activeList.find((t) => t.key === activeKey) || activeList[0];
    patch.showDecor = !(initTheme && initTheme.noLantern);
    patch.pendantKey = 'auto';
    patch.activePendantUrl = this.resolvePendantUrl(initTheme, 'auto', false);
    this.setData(patch);
  },

  scrollToActiveTheme() {
    const isPet = this.data.studioMode === 'pet';
    const list = isPet ? this.data.petThemes : this.data.coverThemes;
    const key = isPet ? this.data.petThemeKey : this.data.coverThemeKey;
    const idx = list.findIndex((t) => t.key === key);
    if (idx < 0) return;
    const ww = (wx.getWindowInfo ? wx.getWindowInfo().windowWidth : wx.getSystemInfoSync().windowWidth) || 375;
    const targetLeft = Math.max(0, Math.round((idx - 1) * (166 * ww / 750)));
    this.setData({ themeScrollLeft: targetLeft });
  },

  onReady() {
    wx.createSelectorQuery()
      .select('#coverCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        this.canvas = res[0].node;
        this.canvas.width = STAGE_W;
        this.canvas.height = STAGE_H;
        this.ctx = this.canvas.getContext('2d');
        this.renderCover();
      });
    preloadRewardedAd('cleanCover');
    setTimeout(() => this.scrollToActiveTheme(), 120);
  },

  loadRemoteAssetIfNeeded(relPath) {
    if (!this.canvas || !relPath) return null;
    const fullUrl = `${getCoverBaseUrl()}${relPath}`;
    if (this.remoteCoverCache[fullUrl]) return this.remoteCoverCache[fullUrl];
    if (!this.remoteLoadingMap[fullUrl]) {
      this.remoteLoadingMap[fullUrl] = true;
      resolveMediaUrl(fullUrl)
        .then((resolvedUrl) => {
          if (!this.canvas) {
            this.remoteLoadingMap[fullUrl] = false;
            return;
          }
          const img = this.canvas.createImage();
          img.onload = () => {
            this.remoteCoverCache[fullUrl] = img;
            this.remoteLoadingMap[fullUrl] = false;
            this.renderCover();
          };
          img.onerror = () => { this.remoteLoadingMap[fullUrl] = false; };
          img.src = resolvedUrl;
        })
        .catch(() => { this.remoteLoadingMap[fullUrl] = false; });
    }
    return null;
  },

  renderCover(forExport = false) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const W = CARD_W;
    const H = CARD_H;
    const isPet = this.data.studioMode === 'pet';
    const st = this.getActiveTheme();

    const targetW = forExport ? W : STAGE_W;
    const targetH = forExport ? H : STAGE_H;
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const pendantRel = this.resolvePendantUrl(st, this.data.pendantKey, !!this.data.photoPath);
    const pendantImg = (!forExport && pendantRel) ? this.loadRemoteAssetIfNeeded(pendantRel) : null;

    if (forExport) {
      ctx.clearRect(0, 0, W, H);
    } else {
      // 透明画布底，让破框翅膀/花环与投影无缝融入页面暗夜暖晕背景
      ctx.clearRect(0, 0, STAGE_W, STAGE_H);

      // 卡片外投影
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
      ctx.shadowBlur = 38;
      ctx.shadowOffsetY = 16;
      ctx.fillStyle = '#181310';
      roundedRectPath(ctx, CARD_X, CARD_Y, W, H, 32);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (!forExport) {
      roundedRectPath(ctx, CARD_X, CARD_Y, W, H, 32);
      ctx.clip();
      ctx.translate(CARD_X, CARD_Y);
    }

    let usedAiArt = false;
    let remoteImg = null;
    // 方案 B 原配双层封面已做亚像素满幅对齐（bleedScale=1），其余偏窄封面自动全幅微放大撑满四边
    const autoBleed = (!this.data.photoPath && !st.hasPendant && st.bleedScale) ? st.bleedScale : 1;

    if (this.data.photoPath && this.loadedImg) {
      drawImageFullBleed(ctx, this.loadedImg, 0, 0, W, H, this.data.offsetX, this.data.offsetY, 1);
      if (this.data.showDecor) {
        const vig = ctx.createLinearGradient(0, 0, 0, H);
        vig.addColorStop(0, 'rgba(18, 12, 10, 0.5)');
        vig.addColorStop(0.28, 'rgba(18, 12, 10, 0.04)');
        vig.addColorStop(0.72, 'rgba(18, 12, 10, 0.06)');
        vig.addColorStop(1, 'rgba(18, 12, 10, 0.58)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      remoteImg = this.loadRemoteAssetIfNeeded(st && st.coverImage);
      if (remoteImg) {
        usedAiArt = true;
        drawImageFullBleed(ctx, remoteImg, 0, 0, W, H, 0, 0, autoBleed);
      } else if (st && st.hasRealArt) {
        // 高定真图加载中优先用 ~18KB 缩略图瞬时占位，绝不闪现简陋的程序几何兜底图
        const thumbImg = st.thumbImage ? this.loadRemoteAssetIfNeeded(st.thumbImage) : null;
        if (thumbImg) {
          usedAiArt = true;
          drawImageFullBleed(ctx, thumbImg, 0, 0, W, H, 0, 0, autoBleed);
        } else {
          const phGrad = ctx.createLinearGradient(0, 0, 0, H);
          phGrad.addColorStop(0, st.top || '#18120F');
          phGrad.addColorStop(0.5, st.mid || '#241A14');
          phGrad.addColorStop(1, st.bot || '#0E0A08');
          ctx.fillStyle = phGrad;
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        renderMotifScene(ctx, W, H, st, {
          isPet,
          badgeText: this.data.badgeText || '鸿运',
          showHint: false
        });
      }
    }

    if (this.data.showDecor) {
      if (usedAiArt && !this.data.photoPath) {
        const topVig = ctx.createLinearGradient(0, 0, 0, 320);
        topVig.addColorStop(0, 'rgba(12, 9, 7, 0.56)');
        topVig.addColorStop(1, 'rgba(12, 9, 7, 0)');
        ctx.fillStyle = topVig;
        ctx.fillRect(0, 0, W, 320);
      }

      const noLantern = ['bauhaus', 'cyber', 'stamp', 'zodiac'];
      if (!st.noLantern && !noLantern.includes(st.motif)) {
        drawLantern(ctx, 126, 142, 38, st.accent, '#B83A2E');
        drawLantern(ctx, W - 126, 142, 38, st.accent, '#B83A2E');
      }

      // 极简单线赭石框（已去除 42 颗随机金点）
      ctx.strokeStyle = st.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.globalAlpha = 1;

      // 顶部中文标题
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = st.text;
      ctx.font = 'bold 58px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(isPet ? `${this.data.petName || '爱宠'} · ${st.tag}` : (this.data.headline || '岁岁平安'), W / 2, 154);
      if (isPet) {
        ctx.fillStyle = st.accent;
        ctx.font = 'bold 34px Georgia, serif';
        ctx.fillText(this.data.petSlogan || '年糕给你拜年啦', W / 2, 214);
      }
      ctx.restore();

      // 右侧小朱印
      const sealTxt = isPet ? (st.tag || '瑞宠').slice(0, 2) : (this.data.badgeText || '鸿运').slice(0, 2);
      ctx.save();
      ctx.fillStyle = '#B83A2E';
      ctx.fillRect(W - 134, 252, 62, 114);
      ctx.fillStyle = '#FAF6EE';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(sealTxt[0] || '福', W - 103, 298);
      if (sealTxt[1]) ctx.fillText(sealTxt[1], W - 103, 344);
      ctx.restore();
    }

    // 免费版右下角小印章（激励视频解锁 cleanCover 后去除）
    if (!this.data.cleanCoverUnlocked) {
      ctx.save();
      ctx.fillStyle = 'rgba(184, 58, 46, 0.88)';
      ctx.fillRect(W - 140, 816, 84, 34);
      ctx.fillStyle = '#FAF6EE';
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('岁时集', W - 98, 840);
      ctx.restore();
    }

    // 预览期在 Canvas 顶层叠加高拟真微信红包底盖与金色「開」字圆钮（导出 PNG 时自动隐藏，输出 957×1278 纯净原图）
    // shortcut: 提审微信官方前可将 data.showSafeZone 默认改为 false 或替换为纯虚线遮挡区，避免人工审核判定仿原生 UI
    if (!forExport && this.data.showSafeZone) {
      const flapEdgeY = 948;
      const flapCtrlY = 1044;
      const btnCx = W / 2;
      const btnCy = 992;
      const btnR = 98;

      // 1. 底部弧形红色封盖
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = -4;
      const flapGrad = ctx.createLinearGradient(0, flapEdgeY, 0, H);
      flapGrad.addColorStop(0, '#F35744');
      flapGrad.addColorStop(1, '#E24334');
      ctx.fillStyle = flapGrad;
      ctx.beginPath();
      ctx.moveTo(0, flapEdgeY);
      ctx.quadraticCurveTo(W / 2, flapCtrlY, W, flapEdgeY);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 封盖弧边微金线，深红底图下同样轮廓清晰
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 230, 188, 0.32)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, flapEdgeY);
      ctx.quadraticCurveTo(W / 2, flapCtrlY, W, flapEdgeY);
      ctx.stroke();
      ctx.restore();

      // 方案 A 原生边缘高光微映：无独立挂件时，用原图外侧极细高光柔化红盖左右边沿，避免双框打架
      if (!pendantRel && this.data.pendantKey === 'auto' && remoteImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, flapEdgeY - 8, 76, H - flapEdgeY + 8);
        ctx.rect(W - 76, flapEdgeY - 8, 76, H - flapEdgeY + 8);
        ctx.clip();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.45;
        drawImageFullBleed(ctx, remoteImg, 0, 0, W, H, 0, 0, autoBleed);
        ctx.restore();
      }

      // 2. 居中香槟金「開」字圆形开启按钮
      ctx.save();
      ctx.shadowColor = 'rgba(92, 18, 12, 0.32)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      const btnGrad = ctx.createLinearGradient(btnCx, btnCy - btnR, btnCx, btnCy + btnR);
      btnGrad.addColorStop(0, '#F5DDA8');
      btnGrad.addColorStop(1, '#E2BE7C');
      ctx.fillStyle = btnGrad;
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 228, 0.52)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(btnCx, btnCy, btnR - 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#3A2E25';
      ctx.font = '600 84px "Songti SC", "STSong", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('開', btnCx, btnCy + 2);

      // 底部轻量提示（置于「開」按钮下方与底边花环之间的红底留白区，避免被挂件遮挡）
      ctx.fillStyle = 'rgba(255, 244, 234, 0.9)';
      ctx.font = '28px sans-serif';
      ctx.fillText('仅预览红包效果 · 保存导出纯净原图', W / 2, H - 122);
      ctx.restore();
    }

    ctx.restore(); // 结束卡片圆角裁切

    // Layer 3：非裁切 1053x1746 官方透明破框挂件 PNG（溢出卡片外框 + 立体包边压在红盖上）
    if (!forExport && pendantImg) {
      ctx.drawImage(pendantImg, 0, -STAGE_OFF_Y, STAGE_W, 1746);
    }
  },

  // 在预览舞台直接拖动照片构图
  onStageTouchStart(e) {
    if (!this.data.photoPath || !e.touches || !e.touches[0]) return;
    this._dragX = e.touches[0].clientX;
    this._dragY = e.touches[0].clientY;
  },

  onStageTouchMove(e) {
    if (!this.data.photoPath || !e.touches || !e.touches[0]) return;
    const dx = (e.touches[0].clientX - (this._dragX || e.touches[0].clientX)) / 240;
    const dy = (e.touches[0].clientY - (this._dragY || e.touches[0].clientY)) / 320;
    this._dragX = e.touches[0].clientX;
    this._dragY = e.touches[0].clientY;
    const nx = Math.max(-0.5, Math.min(0.5, this.data.offsetX + dx));
    const ny = Math.max(-0.5, Math.min(0.35, this.data.offsetY + dy));
    this.setData({ offsetX: nx, offsetY: ny, exportStatus: 'idle' }, () => this.renderCover());
  },

  onSwitchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    const list = mode === 'pet' ? PET_THEMES : COVER_THEMES;
    const key = mode === 'pet' ? this.data.petThemeKey : this.data.coverThemeKey;
    const st = list.find((item) => item.key === key) || list[0];
    const showDecor = this.data.photoPath ? this.data.showDecor : !(st && st.noLantern);
    const activePendantUrl = this.resolvePendantUrl(st, this.data.pendantKey, !!this.data.photoPath);
    this.setData({ studioMode: mode, showDecor, activePendantUrl, exportStatus: 'idle' }, () => {
      this.renderCover();
      this.scrollToActiveTheme();
    });
  },

  onSelectTheme(e) {
    const key = e.currentTarget.dataset.key;
    const isPet = this.data.studioMode === 'pet';
    const list = isPet ? PET_THEMES : COVER_THEMES;
    const st = list.find((item) => item.key === key) || list[0];
    const showDecor = this.data.photoPath ? this.data.showDecor : !(st && st.noLantern);
    const nextPendantKey = this.data.photoPath ? this.data.pendantKey : 'auto';
    const activePendantUrl = this.resolvePendantUrl(st, nextPendantKey, !!this.data.photoPath);
    const patch = isPet
      ? { petThemeKey: key, showDecor, pendantKey: nextPendantKey, activePendantUrl, exportStatus: 'idle' }
      : { coverThemeKey: key, showDecor, pendantKey: nextPendantKey, activePendantUrl, exportStatus: 'idle' };
    this.setData(patch, () => this.renderCover());
  },

  onSelectPendant(e) {
    const key = e.currentTarget.dataset.key || 'auto';
    const st = this.getActiveTheme();
    const activePendantUrl = this.resolvePendantUrl(st, key, !!this.data.photoPath);
    this.setData({ pendantKey: key, activePendantUrl }, () => this.renderCover());
  },

  showCoverUsageGuide(isPendant) {
    if (this._shownUsageGuide) {
      wx.showToast({ title: isPendant ? '透明挂件已保存' : '封面原图已保存', icon: 'success' });
      return;
    }
    this._shownUsageGuide = true;
    wx.showModal({
      title: isPendant ? '透明破框挂件已存入相册' : '高清封面原图已存入相册',
      content: '普通用户可直接作为朋友圈或聊天拜年美图发送；若你的视频号/公众号满 100 粉丝，可在电脑端登录微信官方 cover.weixin.qq.com 上传 957×1278 底图与透明挂件自制微信红包封面。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  _doSavePendant() {
    if (!this.data.activePendantUrl || this.data.pendantSaving) return;
    this.setData({ pendantSaving: true });
    downloadCoverAsset(this.data.activePendantUrl)
      .then((tempFilePath) => {
        ensureScope('scope.writePhotosAlbum', {
          title: '需要保存到相册权限',
          content: '开启后可直接保存 1053×1746 透明破框挂件 PNG 到手机相册。'
        }).then((perm) => {
          if (!perm.ok) {
            this.setData({ pendantSaving: false });
            wx.previewImage({ urls: [tempFilePath] });
            return;
          }
          wx.saveImageToPhotosAlbum({
            filePath: tempFilePath,
            success: () => {
              this.setData({ pendantSaving: false });
              track('pendant_save', { key: this.data.pendantKey });
              this.showCoverUsageGuide(true);
            },
            fail: () => {
              this.setData({ pendantSaving: false });
              wx.previewImage({ urls: [tempFilePath] });
            }
          });
        });
      })
      .catch(() => {
        this.setData({ pendantSaving: false });
        wx.showToast({ title: '挂件下载失败', icon: 'none' });
      });
  },

  onSavePendant() {
    if (!this.data.activePendantUrl || this.data.pendantSaving) return;
    if (!this.data.cleanCoverUnlocked) {
      track('ad_entry_show', { perk: 'cleanCover', from: 'pendant' });
      unlockByRewardedAd('cleanCover').then((res) => {
        if (!res.ok) return;
        this.setData({ cleanCoverUnlocked: true, exportStatus: 'idle' }, () => {
          this.renderCover();
          this._doSavePendant();
        });
      });
      return;
    }
    this._doSavePendant();
  },

  onHeadlineInput(e) {
    const patch = this.data.studioMode === 'pet'
      ? { petSlogan: e.detail.value, showDecor: true, exportStatus: 'idle' }
      : { headline: e.detail.value, showDecor: true, exportStatus: 'idle' };
    this.setData(patch, () => this.renderCover());
  },

  onPetNameInput(e) {
    this.setData({ petName: e.detail.value, showDecor: true, exportStatus: 'idle' }, () => this.renderCover());
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!tempFilePath || !this.canvas) return;
        const img = this.canvas.createImage();
        img.onload = () => {
          this.loadedImg = img;
          const st = this.getActiveTheme();
          const nextPendant = this.data.pendantKey === 'auto' ? 'azure_garland' : this.data.pendantKey;
          const activePendantUrl = this.resolvePendantUrl(st, nextPendant, true);
          this.setData({
            photoPath: tempFilePath,
            offsetX: 0,
            offsetY: 0,
            showDecor: true,
            pendantKey: nextPendant,
            activePendantUrl,
            exportStatus: 'idle'
          }, () => this.renderCover());
        };
        img.src = tempFilePath;
      }
    });
  },

  onClearPhoto() {
    this.loadedImg = null;
    const st = this.getActiveTheme();
    const activePendantUrl = this.resolvePendantUrl(st, 'auto', false);
    this.setData({
      photoPath: '',
      offsetX: 0,
      offsetY: 0,
      showDecor: !(st && st.noLantern),
      pendantKey: 'auto',
      activePendantUrl,
      exportStatus: 'idle'
    }, () => this.renderCover());
  },

  onToggleOptions() { this.setData({ showOptions: !this.data.showOptions }); },
  onToggleSafeZone() { this.setData({ showSafeZone: !this.data.showSafeZone }, () => this.renderCover()); },
  onToggleDecor() { this.setData({ showDecor: !this.data.showDecor, exportStatus: 'idle' }, () => this.renderCover()); },

  onUnlockCleanCover() {
    track('ad_entry_show', { perk: 'cleanCover' });
    unlockByRewardedAd('cleanCover').then((res) => {
      if (!res.ok) return;
      this.setData({ cleanCoverUnlocked: true, exportStatus: 'idle' }, () => this.renderCover());
    });
  },

  onUnlockMorePetScenes() {
    track('ad_entry_show', { perk: 'petExtraScenes' });
    unlockByRewardedAd('petExtraScenes').then((res) => {
      if (!res.ok) return;
      this.setData({
        petCompareCount: 6,
        petCompareList: PET_THEMES.slice(0, 6)
      });
    });
  },

  onSaveCover() {
    if (!this.canvas || this.data.exportStatus === 'loading') return;
    this.setData({ exportStatus: 'loading' });
    this.renderCover(true);
    setTimeout(() => {
      if (!this.canvas) return;
      wx.canvasToTempFilePath({
        canvas: this.canvas,
        destWidth: 957,
        destHeight: 1278,
        fileType: 'png',
        complete: () => {
          this.renderCover(false);
        },
        success: (res) => {
          ensureScope('scope.writePhotosAlbum', {
            title: '需要保存到相册权限',
            content: '开启后可直接保存到手机相册；暂不开启也可长按大图保存。'
          }).then((perm) => {
            if (!perm.ok) {
              this.setData({ exportStatus: 'idle' });
              wx.showToast({ title: '请长按大图保存', icon: 'none' });
              wx.previewImage({ urls: [res.tempFilePath] });
              return;
            }
            wx.saveImageToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                this.setData({ exportStatus: 'done' });
                track('cover_save', { mode: this.data.studioMode, clean: this.data.cleanCoverUnlocked });
                this.showCoverUsageGuide(false);
              },
              fail: () => {
                this.setData({ exportStatus: 'idle' });
                wx.showToast({ title: '请长按大图保存', icon: 'none' });
                wx.previewImage({ urls: [res.tempFilePath] });
              }
            });
          });
        },
        fail: () => {
          this.setData({ exportStatus: 'idle' });
          wx.showToast({ title: '导出失败，请重试', icon: 'none' });
        }
      });
    }, 45);
  },

  onShareAppMessage() {
    const activeKey = this.data.studioMode === 'pet' ? this.data.petThemeKey : this.data.coverThemeKey;
    return {
      title: this.data.studioMode === 'pet'
        ? `给「${this.data.petName}」做了张新年封面，你也试试？`
        : '我挑了张 2027 新年高清封面，你也换一张？',
      path: `/packages/cover/editor/index?mode=${this.data.studioMode}&theme=${encodeURIComponent(activeKey)}`
    };
  }
});
