const app = getApp();
const FORTUNES = [
  { rank: '上上签 · 万事胜意', zh: '岁序更新，灯火可亲，你期待的好消息正在路上。', en: 'Good news is quietly making its way to your doorstep.' },
  { rank: '吉签 · 喜乐安康', zh: '三餐四季皆安暖，所遇皆良人，所行皆坦途。', en: 'May your days stay warm, unhurried, and surrounded by kind souls.' },
  { rank: '鎏金签 · 灵感爆发', zh: '新年新局，直觉与行动力同步在线，大胆落子必有回响。', en: 'Bold ideas meet steady execution — trust the momentum.' },
  { rank: '星辉签 · 岁岁自由', zh: '不止生日快乐，愿你往后每一程都热烈、从容、自在发光。', en: 'Wishing you a year of quiet magic and fearless joy.' }
];

Page({
  data: { themeMode: 'dark', current: FORTUNES[0] },
  onShow() {
    this.setData({ themeMode: app.globalData.themeMode });
    this._lastShake = 0;
    wx.startAccelerometer({ interval: 'normal' });
    this._accCb = (res) => {
      if (Math.abs(res.x) + Math.abs(res.y) + Math.abs(res.z) > 2.6 && Date.now() - this._lastShake > 1200) {
        this._lastShake = Date.now();
        this.onDrawFortune();
      }
    };
    wx.onAccelerometerChange(this._accCb);
  },
  onHide() { wx.stopAccelerometer(); if (this._accCb) wx.offAccelerometerChange(this._accCb); },
  onDrawFortune() {
    const pick = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    this.setData({ current: pick });
    wx.vibrateShort({ type: 'medium' });
  },
  onCopyFortune() {
    wx.setClipboardData({ data: `${this.data.current.rank}\n${this.data.current.zh}\n${this.data.current.en}` });
  },
  onOpenWall() { wx.navigateTo({ url: '/pages/wall/index?id=demo2026' }); }
});