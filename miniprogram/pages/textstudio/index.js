const { RESOURCES } = require('../../utils/api');
const app = getApp();

Page({
  data: {
    themeMode: 'dark',
    titleZh: '双语节日祝福文案定制',
    recipient: '',
    tone: 'warm',
    baseText: '新岁启封，愿您三餐四季皆安暖，身体硬朗，顺遂无忧。',
    enText: 'Wishing you warmth in every season and quiet joy throughout the year.',
    composedText: '',
    savedList: []
  },

  onLoad(options) {
    const id = options && options.id;
    const item = RESOURCES.find((r) => r.id === id);
    const saved = wx.getStorageSync('sc_text_drafts') || [];
    if (item) {
      this.setData({
        titleZh: item.titleZh,
        baseText: item.sampleText || item.descZh,
        enText: item.enText || this.data.enText,
        savedList: saved
      }, () => this.rebuildText());
    } else {
      this.setData({ savedList: saved }, () => this.rebuildText());
    }
  },

  onShow() {
    this.setData({ themeMode: app.globalData.themeMode || 'dark' });
  },

  rebuildText() {
    const { recipient, tone, baseText, enText } = this.data;
    const prefix = recipient ? `${recipient}：` : '';
    let body = baseText;
    if (tone === 'poetic') {
      body = `灯火可亲，山海共此时。${baseText} 愿星河长明，所念皆成真。`;
    } else if (tone === 'humor') {
      body = `发一条绝不群发的走心祝福！${baseText} 今年继续暴富、暴美、暴开心 ✨`;
    } else if (tone === 'bilingual') {
      body = `${baseText}\n${enText}`;
    }
    this.setData({ composedText: `${prefix}${body}` });
  },

  onRecipient(e) { this.setData({ recipient: e.detail.value }, () => this.rebuildText()); },
  onTone(e) { this.setData({ tone: e.currentTarget.dataset.v }, () => this.rebuildText()); },
  onEditText(e) { this.setData({ composedText: e.detail.value }); },

  onCopyFinal() {
    wx.setClipboardData({
      data: this.data.composedText,
      success: () => wx.showToast({ title: '已复制，快去发给好友吧', icon: 'success' })
    });
  },

  onSaveDraft() {
    const list = [{ id: Date.now(), text: this.data.composedText }, ...this.data.savedList].slice(0, 20);
    wx.setStorageSync('sc_text_drafts', list);
    this.setData({ savedList: list });
    wx.showToast({ title: '已存入我的文案本', icon: 'success' });
  },

  onCopySaved(e) {
    wx.setClipboardData({
      data: e.currentTarget.dataset.text,
      success: () => wx.showToast({ title: '已复制', icon: 'success' })
    });
  },

  onDelSaved(e) {
    const id = e.currentTarget.dataset.id;
    const list = this.data.savedList.filter((x) => x.id !== id);
    wx.setStorageSync('sc_text_drafts', list);
    this.setData({ savedList: list });
  }
});
