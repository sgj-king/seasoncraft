const { fetchWall, postWallNote } = require('../../utils/api');
const app = getApp();

Page({
  data: {
    themeMode: 'dark',
    wallId: 'demo2026',
    honoree: '林溪',
    occasion: '生日快乐 · 岁岁安澜',
    authorName: '',
    content: '',
    notes: [
      { id: 1, authorName: '阿哲', content: '祝你这一岁自由热烈，所有愿望都落袋为安！', sticker: '🎂' },
      { id: 2, authorName: 'Mia', content: 'Happy Birthday! May your year shine like fireworks.', sticker: '✨' }
    ]
  },
  onLoad(opts) {
    const id = (opts && opts.id) || 'demo2026';
    this.setData({ wallId: id, themeMode: app.globalData.themeMode, authorName: app.globalData.userInfo.nickname || '' });
    fetchWall(id).then((w) => this.setData({ honoree: w.honoree, occasion: w.occasion, notes: w.notes || [] })).catch(() => {});
  },
  onAuthor(e) { this.setData({ authorName: e.detail.value }); },
  onContent(e) { this.setData({ content: e.detail.value }); },
  onPostNote() {
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请先写一句祝福', icon: 'none' });
      return;
    }
    const payload = { authorName: this.data.authorName || '匿名好友', content: this.data.content.trim(), sticker: '🎉' };
    postWallNote(this.data.wallId, payload)
      .then((res) => {
        this.setData({ notes: [res.note, ...this.data.notes], content: '' });
        wx.showToast({ title: '已贴上祝福墙', icon: 'success' });
      })
      .catch(() => {
        this.setData({ notes: [{ id: Date.now(), ...payload }, ...this.data.notes], content: '' });
        wx.showToast({ title: '已贴上本地祝福墙', icon: 'success' });
      });
  },
  onShareAppMessage() {
    return { title: `一起来给「${this.data.honoree}」贴一张生日祝福便签吧！`, path: `/pages/wall/index?id=${this.data.wallId}` };
  }
});