const { createRelay, fetchRelay, completeRelay } = require('../../utils/api');
const app = getApp();

Page({
  data: {
    themeMode: 'dark',
    mode: 'create', // create | join
    relayId: '',
    serialNo: '',
    cardStyle: 'polaroid',
    status: 'waiting',
    leftAuthor: '林溪',
    leftMessage: '我先画好了左半边，右半边留给你补全今年的心愿 ✨',
    leftImageData: '',
    rightAuthor: '',
    rightMessage: '',
    rightImageData: '',
    penColor: '#E8CA8C'
  },

  onLoad(options) {
    if (options && options.id) {
      this.loadRelayById(options.id);
    }
  },

  onShow() {
    this.setData({ themeMode: app.globalData.themeMode || 'dark' });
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
      ctx.fillStyle = '#0D0F1C';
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
    if (id.startsWith('local_')) {
      const local = wx.getStorageSync('relay_' + id);
      if (local) {
        this.setData({
          ...local,
          relayId: id,
          mode: local.status === 'completed' ? 'create' : 'join'
        });
      }
      return;
    }
    fetchRelay(id)
      .then((r) => {
        this.setData({
          relayId: r.id,
          serialNo: r.serialNo,
          cardStyle: r.cardStyle,
          status: r.status,
          leftAuthor: r.leftAuthor,
          leftMessage: r.leftMessage,
          leftImageData: r.leftImageData || '',
          rightAuthor: r.rightAuthor || '',
          rightMessage: r.rightMessage || '',
          rightImageData: r.rightImageData || '',
          mode: r.status === 'completed' ? 'create' : 'join'
        });
      })
      .catch(() => {});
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
    this.doodleCtx.fillStyle = '#0D0F1C';
    this.doodleCtx.fillRect(0, 0, this.doodleW, this.doodleH);
  },

  onApplyDoodle() {
    if (!this.doodleCanvas) return;
    try {
      const dataUrl = this.doodleCanvas.toDataURL('image/png');
      if (this.data.mode === 'join') this.setData({ rightImageData: dataUrl });
      else this.setData({ leftImageData: dataUrl });
      wx.vibrateShort({ type: 'light' });
      wx.showToast({ title: '已应用手绘画面', icon: 'success' });
    } catch {
      wx.showToast({ title: '请重试或从相册选图', icon: 'none' });
    }
  },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const filePath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!filePath) return;
        if (this.data.mode === 'join') this.setData({ rightImageData: filePath });
        else this.setData({ leftImageData: filePath });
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
    const payload = {
      cardStyle: this.data.cardStyle,
      leftAuthor: this.data.leftAuthor || '发起人',
      leftMessage: this.data.leftMessage || '我填好了左半边，等你来合拍 ✨',
      leftImageData: this.data.leftImageData
    };
    createRelay(payload)
      .then((r) => {
        this.setData({ relayId: r.id, serialNo: r.serialNo, status: r.status });
        wx.vibrateShort({ type: 'medium' });
        wx.showToast({ title: '左半边已封存', icon: 'success' });
      })
      .catch(() => {
        const localId = 'local_' + Date.now().toString(36);
        const serialNo = `NO. ${new Date().getFullYear()}-${localId.slice(-4).toUpperCase()}`;
        const localObj = { ...payload, id: localId, serialNo, status: 'waiting' };
        wx.setStorageSync('relay_' + localId, localObj);
        this.setData({ relayId: localId, serialNo, status: 'waiting' });
        wx.showToast({ title: '已本地封存左半边', icon: 'success' });
      });
  },

  onSimulateJoin() {
    this.setData({ mode: 'join' });
    this.onClearDoodle();
    wx.showToast({ title: '已切换为好友补全视角', icon: 'none' });
  },

  onCompleteRelay() {
    const payload = {
      rightAuthor: this.data.rightAuthor || '合拍好友',
      rightMessage: this.data.rightMessage || '收到你的星光，另一半由我点亮！',
      rightImageData: this.data.rightImageData
    };
    const id = this.data.relayId;
    if (id && !id.startsWith('local_')) {
      completeRelay(id, payload)
        .then((r) => {
          this.setData({ ...r, status: 'completed' });
          wx.vibrateShort({ type: 'heavy' });
          wx.showToast({ title: '双人纪念卡已合体！', icon: 'success' });
        })
        .catch(() => {
          this.setData({ ...payload, status: 'completed' });
        });
    } else {
      const merged = {
        cardStyle: this.data.cardStyle,
        serialNo: this.data.serialNo || 'NO. 2026-DUO1',
        leftAuthor: this.data.leftAuthor,
        leftMessage: this.data.leftMessage,
        leftImageData: this.data.leftImageData,
        ...payload,
        status: 'completed'
      };
      if (id) wx.setStorageSync('relay_' + id, merged);
      this.setData(merged);
      wx.vibrateShort({ type: 'heavy' });
      wx.showToast({ title: '双人纪念卡已合体！', icon: 'success' });
    }
  },

  onStartNew() {
    this.setData({
      mode: 'create',
      relayId: '',
      serialNo: '',
      status: 'waiting',
      leftImageData: '',
      rightAuthor: '',
      rightMessage: '',
      rightImageData: ''
    });
    this.onClearDoodle();
  },

  onShareAppMessage() {
    return {
      title: this.data.status === 'completed'
        ? `我们的双人星图纪念卡 ${this.data.serialNo} 已合体！`
        : `${this.data.leftAuthor} 画好了左半边，邀你补全双人合拍卡`,
      path: `/pages/relay/index?id=${this.data.relayId || 'demo2026'}`
    };
  }
});
