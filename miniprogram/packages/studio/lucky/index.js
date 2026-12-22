const { getTodayAlmanac } = require('../utils/almanac');
const app = getApp();

const FORTUNES = [
  { tag: '财运', effect: 'koi', rank: '上上签 · 财源广进', zh: '双鲤跃龙门，正财偏财皆顺手，钱包鼓鼓底气足。', en: 'Abundance flows effortlessly into every venture you touch.' },
  { tag: '喜乐', effect: 'fireworks', rank: '上上签 · 万事胜意', zh: '岁序更新，灯火可亲，你期待的好消息正在路上。', en: 'Good news is quietly making its way to your doorstep.' },
  { tag: '安康', effect: 'lotus', rank: '吉签 · 喜乐安康', zh: '三餐四季皆安暖，所遇皆良人，所行皆坦途。', en: 'May your days stay warm, unhurried, and surrounded by kind souls.' },
  { tag: '事业', effect: 'phoenix', rank: '鎏金签 · 扶摇直上', zh: '凤鸣九霄新局开，直觉与行动力同步在线，大胆落子必有回响。', en: 'Bold ideas meet steady execution — trust the momentum.' },
  { tag: '良缘', effect: 'rose', rank: '桃花签 · 满眼偏爱', zh: '有人在悄悄奔向你，温柔与默契都会恰如其分地相遇。', en: 'Warm affection and kindred understanding are drawing near.' },
  { tag: '学业', effect: 'crown', rank: '金榜签 · 逢考必过', zh: '笔下生花思如泉，你认真背过的每一页都在关键时刻发光。', en: 'Every focused hour turns into effortless clarity when it matters.' },
  { tag: '自由', effect: 'butterfly', rank: '星辉签 · 岁岁自由', zh: '不止今天快乐，愿你往后每一程都热烈、从容、自在发光。', en: 'Wishing you a year of quiet magic and fearless joy.' },
  { tag: '守望', effect: 'lanterns', rank: '长乐签 · 心想事成', zh: '不必急于一时，你认真耕耘的每一笔，都会在春风里开花。', en: 'Every quiet effort you planted will bloom right on time.' },
  { tag: '财运', effect: 'nianshou', rank: '招财签 · 日进斗金', zh: '贵人提携机会至，顺风顺水接住属于你的那一波红利。', en: 'Timely doors swing open — step forward and claim your reward.' },
  { tag: '治愈', effect: 'whale', rank: '沧海签 · 诸事消忧', zh: '烦恼随晚风散去，像蓝鲸游过深蓝星海，一切终将轻盈。', en: 'Let worries drift away like stardust across a midnight sea.' },
  { tag: '浪漫', effect: 'sakura', rank: '樱雪签 · 浪漫不渝', zh: '落樱满肩清风起，生活的细碎瞬间藏着最动人的惊喜。', en: 'Soft blossoms remind you that small moments hold the deepest beauty.' },
  { tag: '事业', effect: 'galaxy', rank: '星辰签 · 前途无量', zh: '目光所及皆星海，不必被眼前局促困住，你的舞台大得多。', en: 'Your horizon stretches far wider than today’s clouds.' },
  { tag: '良缘', effect: 'heart', rank: '合欢签 · 岁岁相见', zh: '今年一起看烟花的人，明年、后年也还在身边并肩同行。', en: 'May the hands you hold tonight stay warm beside you every season.' },
  { tag: '喜乐', effect: 'cake', rank: '锦年签 · 常有惊喜', zh: '生活正悄悄为你准备一份小确幸，拆开时记得笑得灿烂。', en: 'A bright little surprise is waiting just around the corner.' },
  { tag: '安康', effect: 'moon', rank: '明月签 · 好梦安眠', zh: '少些内耗多些松弛，今晚有好月色，也有踏实好眠。', en: 'Release the rush tonight — peaceful sleep restores everything.' },
  { tag: '财运', effect: 'koi', rank: '鸿运签 · 锦鲤附体', zh: '水逆全退散，抽奖、签约、面试通通自带好运加成！', en: 'Luck aligns in your favor across every chance you take.' },
  { tag: '事业', effect: 'crown', rank: '登顶签 · 升职加薪', zh: '实力已被看见，你的专业与坚持正换来实打实的回报。', en: 'Your craft speaks loudly and tangible rewards are following.' },
  { tag: '喜乐', effect: 'tree', rank: '极光签 · 奇迹降临', zh: '抬头看极光的人，总会在意想不到的拐角遇见温柔奇迹。', en: 'Keep looking up — quiet wonders arrive when least expected.' },
  { tag: '安康', effect: 'lotus', rank: '清欢签 · 心宽事顺', zh: '把小事看淡，把开心放大，日子自然越过越顺手。', en: 'Hold the small things lightly and let joy fill the room.' },
  { tag: '守望', effect: 'lanterns', rank: '天灯签 · 所愿皆成', zh: '心之所念终有回音，远方惦记的人平安顺遂、即将重逢。', en: 'Every earnest wish sent skyward carries a gentle echo home.' },
  { tag: '学业', effect: 'phoenix', rank: '状元签 · 思如泉涌', zh: '灵感全开效率翻倍，所有难题都会迎刃而解。', en: 'Sharp focus and fresh insight unlock every puzzle ahead.' },
  { tag: '浪漫', effect: 'sakura', rank: '花月签 · 花好月圆', zh: '风有约，花不误，年年岁岁不相负。', en: 'Seasons keep their promise, and beauty always returns on time.' },
  { tag: '治愈', effect: 'whale', rank: '自在签 · 松弛有度', zh: '允许自己慢半拍，按自己的节奏走，风景一样绝美。', en: 'Move at your own calm rhythm — nothing truly meant for you will rush past.' },
  { tag: '财运', effect: 'fireworks', rank: '满堂签 · 富贵花开', zh: '新岁烟火满城开，家宅安暖兴旺，好事成双而来。', en: 'Double blessings and festive prosperity brighten your home.' }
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
    const curEff = this.data.current && this.data.current.effect;
    const atm = (this.data.almanac && this.data.almanac.atmosphere) || {};
    wx.navigateTo({ url: `/packages/studio/particles/index?effect=${encodeURIComponent(curEff || atm.effect || 'nianshou')}` });
  },

  onShareAppMessage() {
    return { title: `我抽到了「${this.data.current.rank}」，你也摇一签`, path: '/packages/studio/lucky/index' };
  }
});
