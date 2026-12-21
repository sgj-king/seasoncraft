const { getTodayAlmanac } = require('../utils/almanac');
const app = getApp();

const FORTUNES = [
  { rank: '上上签 · 万事胜意', zh: '岁序更新，灯火可亲，你期待的好消息正在路上。', en: 'Good news is quietly making its way to your doorstep.' },
  { rank: '吉签 · 喜乐安康', zh: '三餐四季皆安暖，所遇皆良人，所行皆坦途。', en: 'May your days stay warm, unhurried, and surrounded by kind souls.' },
  { rank: '鎏金签 · 灵感爆发', zh: '新年新局，直觉与行动力同步在线，大胆落子必有回响。', en: 'Bold ideas meet steady execution — trust the momentum.' },
  { rank: '星辉签 · 岁岁自由', zh: '不止今天快乐，愿你往后每一程都热烈、从容、自在发光。', en: 'Wishing you a year of quiet magic and fearless joy.' },
  { rank: '长乐签 · 心想事成', zh: '不必急于一时，你认真耕耘的每一笔，都会在春风里开花。', en: 'Every quiet effort you planted will bloom right on time.' }
];

Page({
  data: {
    themeClass: 'theme-dark',
    almanac: getTodayAlmanac(0),
    current: FORTUNES[0]
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass(), almanac: getTodayAlmanac(0) });
    this._lastShake = 0;
    this._accRunning = false;
    if (wx.startAccelerometer) {
      wx.startAccelerometer({
        interval: 'normal',
        success: () => { this._accRunning = true; },
        fail: () => { this._accRunning = false; }
      });
      this._accCb = (res) => {
        if (Math.abs(res.x) + Math.abs(res.y) + Math.abs(res.z) > 2.6 && Date.now() - this._lastShake > 1200) {
          this._lastShake = Date.now();
          this.onDrawFortune();
        }
      };
      if (wx.onAccelerometerChange) wx.onAccelerometerChange(this._accCb);
    }
  },

  onHide() {
    if (this._accRunning && wx.stopAccelerometer) {
      this._accRunning = false;
      wx.stopAccelerometer({ fail: () => {} });
    }
    if (this._accCb && wx.offAccelerometerChange) wx.offAccelerometerChange(this._accCb);
  },

  onUnload() { this.onHide(); },

  onDrawFortune() {
    const pool = FORTUNES.filter((f) => f.rank !== (this.data.current && this.data.current.rank));
    const list = pool.length ? pool : FORTUNES;
    const pick = list[Math.floor(Math.random() * list.length)];
    this.setData({ current: pick });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
  },

  onCopyFortune() {
    wx.setClipboardData({
      data: `${this.data.current.rank}\n${this.data.current.zh}\n${this.data.current.en}`,
      success: () => wx.showToast({ title: '签文已复制', icon: 'success' })
    });
  },

  onMakeParticles() {
    const atm = (this.data.almanac && this.data.almanac.atmosphere) || {};
    wx.navigateTo({ url: `/packages/studio/particles/index?effect=${encodeURIComponent(atm.effect || 'nianshou')}` });
  },

  onShareAppMessage() {
    return { title: `我抽到了「${this.data.current.rank}」，你也摇一签`, path: '/packages/studio/lucky/index' };
  }
});
