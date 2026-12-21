const { createWall, fetchWall, postWallNote } = require('../../../utils/api');
const app = getApp();

// P2 群烟花接力固定模板（零自由输入合规风险）
const WALL_FIREWORKS = [
  { mode: 'template', key: 'txt_fest_1', palette: 'crimson', label: '新年快乐' },
  { mode: 'template', key: 'txt_love_1', palette: 'rainbow', label: '生日快乐' },
  { mode: 'template', key: 'txt_luck_12', palette: 'gold', label: '平安喜乐' },
  { mode: 'shell', key: 'willow', palette: 'gold', label: '金柳瀑布' },
  { mode: 'shell', key: 'double_core', palette: 'crimson', label: '双芯礼花' },
  { mode: 'template', key: 'pat_rom_2', palette: 'sakura', label: '双心相印' }
];

Page({
  data: {
    themeClass: 'theme-dark',
    mode: 'view',
    readOnly: true,
    wallId: '',
    honoree: '林溪',
    occasion: '生日快乐',
    newHonoree: '',
    newOccasion: '生日快乐',
    authorName: '',
    content: '',
    notes: [],
    fireworks: WALL_FIREWORKS,
    selectedFwIdx: 0,
    relaySeq: '',
    fireworkCount: 0,
    submitting: false
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
  },

  onLoad(opts = {}) {
    const mode = opts.mode === 'create' ? 'create' : 'view';
    const id = opts.id || '';
    const authorName = (app.globalData.userInfo && app.globalData.userInfo.nickname) || '';

    if (mode === 'create' || !id) {
      this.setData({
        themeClass: app.getThemeClass(),
        mode: 'create',
        readOnly: false,
        wallId: '',
        authorName
      });
      return;
    }

    this.setData({
      themeClass: app.getThemeClass(),
      mode: 'view',
      wallId: id,
      readOnly: id === 'demo2026',
      authorName
    });
    this.loadWall(id);
  },

  loadWall(id) {
    fetchWall(id)
      .then((w) => {
        this.setData({
          honoree: w.honoree,
          occasion: w.occasion,
          notes: w.notes || [],
          relaySeq: w.relaySeq || '',
          fireworkCount: w.fireworkCount || 0,
          readOnly: Boolean(w.readOnly) || id === 'demo2026'
        });
      })
      .catch((err) => {
        wx.showToast({ title: (err && err.message) || '祝福墙加载失败', icon: 'none' });
      });
  },

  onNewHonoree(e) { this.setData({ newHonoree: e.detail.value }); },
  onNewOccasion(e) { this.setData({ newOccasion: e.detail.value }); },
  onAuthor(e) { this.setData({ authorName: e.detail.value }); },
  onContent(e) { this.setData({ content: e.detail.value }); },
  onPickFirework(e) { this.setData({ selectedFwIdx: Number(e.currentTarget.dataset.idx) || 0 }); },

  onSwitchCreate() {
    this.setData({ mode: 'create', readOnly: false });
  },

  onCreateWall() {
    if (this.data.submitting) return;
    const honoree = (this.data.newHonoree || '').trim();
    const occasion = (this.data.newOccasion || '').trim() || '生日快乐';
    if (!honoree) {
      wx.showToast({ title: '请先填写主角称呼', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    createWall({ honoree, occasion })
      .then((w) => {
        this.setData({
          mode: 'view',
          readOnly: false,
          wallId: w.id,
          honoree: w.honoree,
          occasion: w.occasion,
          notes: w.notes || [],
          relaySeq: '',
          fireworkCount: 0,
          submitting: false
        });
        wx.showToast({ title: '祝福墙已创建', icon: 'success' });
      })
      .catch((err) => {
        this.setData({ submitting: false });
        wx.showToast({ title: (err && err.message) || '创建失败，请重试', icon: 'none' });
      });
  },

  onPostNote() {
    if (this.data.submitting) return;
    if (this.data.readOnly || !this.data.wallId) {
      wx.showToast({ title: '请先发起你自己的祝福墙', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    const fw = WALL_FIREWORKS[this.data.selectedFwIdx] || WALL_FIREWORKS[0];
    const payload = {
      authorName: this.data.authorName || '群友',
      content: this.data.content.trim(),
      hanabiItem: fw
    };
    postWallNote(this.data.wallId, payload)
      .then((res) => {
        this.setData({
          notes: [res.note, ...this.data.notes],
          content: '',
          relaySeq: res.relaySeq || this.data.relaySeq,
          fireworkCount: res.fireworkCount || this.data.fireworkCount,
          submitting: false
        });
        wx.showToast({ title: `已添一发「${fw.label}」`, icon: 'success' });
      })
      .catch((err) => {
        this.setData({ submitting: false });
        wx.showToast({ title: (err && err.message) || '发送失败，请重试', icon: 'none' });
      });
  },

  onLaunchGroupShow() {
    if (!this.data.relaySeq) return;
    const from = encodeURIComponent(`${this.data.honoree}的亲友们`);
    const seq = encodeURIComponent(this.data.relaySeq);
    wx.navigateTo({
      url: `/packages/gift/hanabi/index?shared=1&bd=city_river&from=${from}&seq=${seq}`
    });
  },

  onShareAppMessage() {
    if (this.data.readOnly || !this.data.wallId) {
      return {
        title: '一起发起一面亲友祝福墙和群烟花接力吧',
        path: '/packages/together/wall/index?mode=create'
      };
    }
    return {
      title: `一起来给「${this.data.honoree}」添一发祝福烟花吧`,
      path: `/packages/together/wall/index?id=${this.data.wallId}`
    };
  }
});
