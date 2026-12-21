const { createRelay, fetchRelay, completeRelay, uploadMediaFile, uploadImageBase64, getBaseUrl } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const app = getApp();

Page({
  data: {
    themeClass: 'theme-dark',
    mode: 'create',
    relayId: '',
    serialNo: '',
    cardStyle: 'polaroid',
    status: 'waiting',
    leftAuthor: '林溪',
    leftMessage: '我先画好了左半边，右半边留给你补全',
    leftPreview: '',
    leftImageData: '',
    rightAuthor: '',
    rightMessage: '',
    rightPreview: '',
    rightImageData: '',
    isUploadingImage: false,
    submitting: false,
    savingSeal: false,
    penColor: '#C84234'
  },

  onLoad(options) {
    if (options && options.id) {
      this.loadRelayById(options.id);
    }
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onReady() {
    this.initDoodleCanvas();
  },

  initDoodleCanvas() {
    wx.createSelectorQuery().select('#doodleCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const { width, height } = res[0];
      const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      const bg = app.globalData.themeMode === 'light' ? '#FAF6EE' : '#15120F';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      this.doodleCanvas = canvas;
      this.doodleCtx = ctx;
      this.doodleW = width;
      this.doodleH = height;
    });
  },

  loadRelayById(id) {
    fetchRelay(id)
      .then((r) => {
        if (r.auditStatus === 'pending') {
          wx.showToast({ title: '合拍内容正在安全审核中，请稍后再看', icon: 'none' });
          return;
        }
        this.setData({
          relayId: r.id,
          serialNo: r.serialNo,
          cardStyle: r.cardStyle,
          status: r.status,
          leftAuthor: r.leftAuthor,
          leftMessage: r.leftMessage,
          leftPreview: '',
          leftImageData: r.leftImageData || '',
          rightAuthor: r.rightAuthor || '',
          rightMessage: r.rightMessage || '',
          rightPreview: '',
          rightImageData: r.rightImageData || '',
          mode: r.status === 'completed' || r.readOnly ? 'create' : 'join'
        }, () => {
          if (r.status === 'completed') this.renderSealKeepsake();
        });
      })
      .catch((err) => {
        wx.showToast({ title: (err && err.message) || '合拍卡加载失败', icon: 'none' });
      });
  },

  onStyle(e) { this.setData({ cardStyle: e.currentTarget.dataset.v }); },
  onPenColor(e) { this.setData({ penColor: e.currentTarget.dataset.c }); },

  onDrawStart(e) {
    if (!this.doodleCtx || !e.touches || !e.touches[0]) return;
    const t = e.touches[0];
    this.isDrawing = true;
    this.doodleCtx.strokeStyle = this.data.penColor;
    this.doodleCtx.lineWidth = 4;
    this.doodleCtx.beginPath();
    this.doodleCtx.moveTo(t.x, t.y);
  },

  onDrawMove(e) {
    if (!this.isDrawing || !this.doodleCtx || !e.touches || !e.touches[0]) return;
    const t = e.touches[0];
    this.doodleCtx.lineTo(t.x, t.y);
    this.doodleCtx.stroke();
  },

  onDrawEnd() {
    this.isDrawing = false;
  },

  onClearDoodle() {
    if (!this.doodleCtx) return;
    this.doodleCtx.fillStyle = app.globalData.themeMode === 'light' ? '#FAF6EE' : '#15120F';
    this.doodleCtx.fillRect(0, 0, this.doodleW, this.doodleH);
  },

  uploadHalfImageFile(filePath, ext) {
    const isJoin = this.data.mode === 'join';
    this.setData(
      isJoin
        ? { rightPreview: filePath, rightImageData: '', isUploadingImage: true }
        : { leftPreview: filePath, leftImageData: '', isUploadingImage: true }
    );
    uploadMediaFile(filePath, 'image', ext)
      .then((res) => {
        const remoteUrl = (res && res.imageUrl) || '';
        this.setData(
          isJoin
            ? { rightImageData: remoteUrl, isUploadingImage: false }
            : { leftImageData: remoteUrl, isUploadingImage: false }
        );
        wx.showToast({ title: '画面已上传', icon: 'success' });
      })
      .catch((err) => {
        this.setData(
          isJoin
            ? { rightImageData: '', isUploadingImage: false }
            : { leftImageData: '', isUploadingImage: false }
        );
        wx.showToast({ title: (err && err.message) || '图片上传失败，请重试', icon: 'none' });
      });
  },

  uploadHalfImageBase64(base64, ext, previewSrc) {
    const isJoin = this.data.mode === 'join';
    this.setData(
      isJoin
        ? { rightPreview: previewSrc, rightImageData: '', isUploadingImage: true }
        : { leftPreview: previewSrc, leftImageData: '', isUploadingImage: true }
    );
    uploadImageBase64(base64, ext)
      .then((res) => {
        const remoteUrl = res && res.imageUrl ? `${getBaseUrl()}${res.imageUrl}` : '';
        this.setData(
          isJoin
            ? { rightImageData: remoteUrl, isUploadingImage: false }
            : { leftImageData: remoteUrl, isUploadingImage: false }
        );
        wx.showToast({ title: '画面已上传', icon: 'success' });
      })
      .catch((err) => {
        this.setData(
          isJoin
            ? { rightImageData: '', isUploadingImage: false }
            : { leftImageData: '', isUploadingImage: false }
        );
        wx.showToast({ title: (err && err.message) || '图片上传失败，请重试', icon: 'none' });
      });
  },

  onApplyDoodle() {
    if (!this.doodleCanvas || this.data.isUploadingImage) return;
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
    const fallbackDataUrl = () => {
      try {
        const dataUrl = this.doodleCanvas.toDataURL('image/png');
        if (dataUrl && dataUrl.startsWith('data:image/')) {
          this.uploadHalfImageBase64(dataUrl, 'png', dataUrl);
          return;
        }
      } catch (e) {}
      wx.showToast({ title: '请重试或从相册选图', icon: 'none' });
    };
    wx.canvasToTempFilePath({
      canvas: this.doodleCanvas,
      fileType: 'png',
      success: (res) => {
        const filePath = res && res.tempFilePath;
        if (!filePath) return fallbackDataUrl();
        this.uploadHalfImageFile(filePath, 'png');
      },
      fail: fallbackDataUrl
    });
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const filePath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!filePath) return;
        this.uploadHalfImageFile(filePath, 'jpg');
      }
    });
  },

  onAuthorInput(e) {
    if (this.data.mode === 'join') this.setData({ rightAuthor: e.detail.value });
    else this.setData({ leftAuthor: e.detail.value });
  },

  onMessageInput(e) {
    if (this.data.mode === 'join') this.setData({ rightMessage: e.detail.value });
    else this.setData({ leftMessage: e.detail.value });
  },

  onCreateRelay() {
    if (this.data.submitting) return;
    if (this.data.isUploadingImage) {
      wx.showToast({ title: '画面正在上传，请稍候', icon: 'none' });
      return;
    }
    if (this.data.leftPreview && !this.data.leftImageData) {
      wx.showToast({ title: '画面未上传成功，请重新应用或选图', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    const payload = {
      cardStyle: this.data.cardStyle,
      leftAuthor: this.data.leftAuthor || '发起人',
      leftMessage: this.data.leftMessage || '我画好了左半边，等你来合拍',
      leftImageUrl: this.data.leftImageData
    };
    createRelay(payload)
      .then((r) => {
        this.setData({ relayId: r.id, serialNo: r.serialNo, status: r.status, submitting: false });
        if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
        wx.showToast({ title: '左半边已封存', icon: 'success' });
      })
      .catch((err) => {
        this.setData({ submitting: false });
        wx.showToast({ title: (err && err.message) || '封存失败，请稍后重试', icon: 'none' });
      });
  },

  onSimulateJoin() {
    this.setData({ mode: 'join' });
    this.onClearDoodle();
    wx.showToast({ title: '已切换为好友补全视角', icon: 'none' });
  },

  onCompleteRelay() {
    if (this.data.submitting) return;
    if (this.data.isUploadingImage) {
      wx.showToast({ title: '画面正在上传，请稍候', icon: 'none' });
      return;
    }
    if (this.data.rightPreview && !this.data.rightImageData) {
      wx.showToast({ title: '画面未上传成功，请重新应用或选图', icon: 'none' });
      return;
    }
    const id = this.data.relayId;
    if (!id) {
      wx.showToast({ title: '请先封存左半边再合体', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    const payload = {
      rightAuthor: this.data.rightAuthor || '合拍好友',
      rightMessage: this.data.rightMessage || '收到你的祝福，另一半由我补全！',
      rightImageUrl: this.data.rightImageData
    };
    completeRelay(id, payload)
      .then((r) => {
        this.setData({ ...r, rightPreview: '', status: 'completed', submitting: false }, () => {
          this.renderSealKeepsake();
        });
        if (wx.vibrateShort) wx.vibrateShort({ type: 'heavy' });
        wx.showToast({ title: '双人纪念卡已合体', icon: 'success' });
      })
      .catch((err) => {
        this.setData({ submitting: false });
        wx.showToast({ title: (err && err.message) || '合体失败，请稍后重试', icon: 'none' });
      });
  },

  // P2：完成态渲染双名朱砂印章纪念卡（支持保存到相册）
  renderSealKeepsake() {
    setTimeout(() => {
      wx.createSelectorQuery().select('#relaySealCanvas').fields({ node: true, size: true }).exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const canvas = res[0].node;
        const W = 720, H = 560;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        this.sealCanvas = canvas;

        // 暗漆暖底
        ctx.fillStyle = '#181310';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(220, 169, 93, 0.48)';
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, W - 48, H - 48);

        // 标题与纪念编号
        ctx.fillStyle = '#DCA95D';
        ctx.font = '24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.data.serialNo || 'NO. 2027-DUO', W / 2, 74);

        ctx.fillStyle = '#F3E9D8';
        ctx.font = 'bold 34px Georgia, serif';
        ctx.fillText(`${this.data.leftAuthor || '左'} × ${this.data.rightAuthor || '右'}`, W / 2, 126);

        // 中央传统 2×2 双名朱砂印章
        const sx = W / 2 - 96, sy = 164, sw = 192, sh = 192;
        ctx.fillStyle = '#C84234';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.strokeStyle = '#F3E9D8';
        ctx.lineWidth = 4;
        ctx.strokeRect(sx + 10, sy + 10, sw - 20, sh - 20);

        const lName = (this.data.leftAuthor || '岁').replace(/\s+/g, '');
        const rName = (this.data.rightAuthor || '时').replace(/\s+/g, '');
        const c1 = lName[0] || '岁';
        const c2 = lName[1] || '之';
        const c3 = rName[0] || '时';
        const c4 = rName[1] || '印';

        ctx.fillStyle = '#FAF4E8';
        ctx.font = 'bold 62px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // 传统印章自右向左竖排
        ctx.fillText(c1, sx + 136, sy + 64);
        ctx.fillText(c2, sx + 136, sy + 132);
        ctx.fillText(c3, sx + 56, sy + 64);
        ctx.fillText(c4, sx + 56, sy + 132);

        // 底部双方寄语摘要
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#A89A88';
        ctx.font = '24px sans-serif';
        ctx.fillText(`“${(this.data.leftMessage || '').slice(0, 22)}”`, W / 2, 418);
        ctx.fillText(`“${(this.data.rightMessage || '').slice(0, 22)}”`, W / 2, 458);
        ctx.fillStyle = 'rgba(220, 169, 93, 0.72)';
        ctx.font = '20px sans-serif';
        ctx.fillText('岁时集 · 双人合拍纪念印', W / 2, 510);
      });
    }, 120);
  },

  onSaveSealCard() {
    if (!this.sealCanvas || this.data.savingSeal) return;
    this.setData({ savingSeal: true });
    wx.canvasToTempFilePath({
      canvas: this.sealCanvas,
      destWidth: 720,
      destHeight: 560,
      fileType: 'png',
      success: (res) => {
        ensureScope('scope.writePhotosAlbum', {
          title: '需要保存到相册权限',
          content: '开启后可将双名印章纪念卡保存到手机相册；暂不开启也可长按大图保存。'
        }).then((perm) => {
          this.setData({ savingSeal: false });
          if (!perm.ok) {
            wx.showToast({ title: '请长按大图保存', icon: 'none' });
            wx.previewImage({ urls: [res.tempFilePath] });
            return;
          }
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => wx.showToast({ title: '印章卡已保存', icon: 'success' }),
            fail: () => wx.previewImage({ urls: [res.tempFilePath] })
          });
        });
      },
      fail: () => {
        this.setData({ savingSeal: false });
        wx.showToast({ title: '导出失败，请重试', icon: 'none' });
      }
    });
  },

  onStartNew() {
    this.setData({
      mode: 'create',
      relayId: '',
      serialNo: '',
      status: 'waiting',
      leftPreview: '',
      leftImageData: '',
      rightAuthor: '',
      rightMessage: '',
      rightPreview: '',
      rightImageData: '',
      isUploadingImage: false
    });
    this.onClearDoodle();
  },

  onShareAppMessage() {
    if (!this.data.relayId) {
      return {
        title: '你画一半，我画一半，一起来做一张双人纪念卡',
        path: '/packages/together/relay/index'
      };
    }
    return {
      title: this.data.status === 'completed'
        ? `我们的双人纪念卡 ${this.data.serialNo} 已合体`
        : `${this.data.leftAuthor} 画好了左半边，等你补全右半边`,
      path: `/packages/together/relay/index?id=${this.data.relayId}`
    };
  }
});
