const { RESOURCES, HOLIDAYS } = require('../utils/resources');
const app = getApp();

const FORMAT_TABS = [
  { key: 'all', label: '全部模板' },
  { key: 'html', label: '3D 粒子' },
  { key: 'image', label: '节日海报' },
  { key: 'video', label: '动效影集' },
  { key: 'text', label: '祝福文案' },
  { key: 'ppt', label: 'PPT 灵感' }
];

const TOOLS = [
  { key: 'particles', name: '3D 粒子贺卡', desc: '16 款动态物理星尘 · 放缩 / 挂拍照片 / 录音', url: '/packages/studio/particles/index' },
  { key: 'poster', name: '节日海报', desc: '1080×1440 高定画廊 · 28 款高清原画或传照', url: '/packages/studio/poster/index' },
  { key: 'videomaker', name: '动效影集', desc: '5 套胶片风情 + 飘雪光斑 · 导出高光封面帧', url: '/packages/studio/videomaker/index' },
  { key: 'textstudio', name: '双语文案本', desc: '4 种语气一键改写 · 收藏常用祝福', url: '/packages/studio/textstudio/index' },
  { key: 'pptviewer', name: 'PPT 版式灵感', desc: '50 套节日幻灯片大纲 · 一键复制结构', url: '/packages/studio/pptviewer/index' },
  { key: 'lucky', name: '岁时摇签', desc: '24 支精选双语好签 · 摇一摇解锁专属星尘', url: '/packages/studio/lucky/index' }
];

Page({
  data: {
    themeClass: 'theme-dark',
    tools: TOOLS,
    formatTabs: FORMAT_TABS,
    holidays: HOLIDAYS.slice(0, 7),
    activeFormat: 'all',
    activeHoliday: 'all',
    items: []
  },

  onLoad() {
    this.setData({ themeClass: app.getThemeClass() });
    this.refreshList();
  },

  onShow() { this.setData({ themeClass: app.getThemeClass() }); },

  refreshList() {
    const { activeFormat, activeHoliday } = this.data;
    const list = RESOURCES.filter((r) => {
      if (activeFormat !== 'all' && r.format !== activeFormat) return false;
      if (activeHoliday !== 'all' && r.holiday !== activeHoliday) return false;
      return true;
    }).slice(0, 24);
    this.setData({ items: list });
  },

  onOpenTool(e) {
    const url = e.currentTarget.dataset.url;
    if (url) wx.navigateTo({ url });
  },

  onSelectFormat(e) {
    this.setData({ activeFormat: e.currentTarget.dataset.key || 'all' }, () => this.refreshList());
  },

  onSelectHoliday(e) {
    this.setData({ activeHoliday: e.currentTarget.dataset.key || 'all' }, () => this.refreshList());
  },

  onOpenResource(e) {
    const id = e.currentTarget.dataset.id;
    const item = RESOURCES.find((r) => r.id === id);
    if (!item) return;
    if (item.format === 'html') {
      app.globalData.pendingTemplate = item;
      wx.navigateTo({ url: `/packages/studio/particles/index?effect=${encodeURIComponent(item.effect || 'nianshou')}` });
    } else if (item.format === 'image') {
      wx.navigateTo({ url: `/packages/studio/poster/index?id=${encodeURIComponent(item.id)}` });
    } else if (item.format === 'video') {
      wx.navigateTo({ url: `/packages/studio/videomaker/index?id=${encodeURIComponent(item.id)}` });
    } else if (item.format === 'text') {
      wx.navigateTo({ url: `/packages/studio/textstudio/index?id=${encodeURIComponent(item.id)}` });
    } else if (item.format === 'ppt') {
      wx.navigateTo({ url: `/packages/studio/pptviewer/index?id=${encodeURIComponent(item.id)}` });
    }
  },

  onShareAppMessage() {
    return {
      title: '岁时集创作工坊 · 3D 粒子贺卡、海报、影集与祝福文案',
      path: '/packages/studio/hub/index'
    };
  }
});
