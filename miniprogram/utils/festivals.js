/**
 * 岁时集 · 真实节日日历与倒计时（2026–2027）
 */
const FESTIVALS = [
  { key: 'christmas', name: '圣诞节', date: '2026-12-25', heroTitle: '今晚给 TA 放一场冬夜烟花', heroSub: '写上名字，在 TA 手机里静静亮起', presetKey: 'cny_zero' },
  { key: 'newyear', name: '元旦', date: '2027-01-01', heroTitle: '跨年零点，给 TA 放一场烟花', heroSub: '定好零点拆封，和在乎的人一起跨年', presetKey: 'newyear_count' },
  { key: 'xiaonian', name: '小年', date: '2027-01-30', heroTitle: '小年到了，给家里报个平安', heroSub: '放一场烟花，顺便录一句贴心话', presetKey: 'cny_zero' },
  { key: 'cny_eve', name: '除夕', date: '2027-02-05', heroTitle: '今晚零点，给 TA 放一场烟花', heroSub: '写上名字，零点准时在 TA 手机里炸开', presetKey: 'cny_zero' },
  { key: 'cny', name: '春节', date: '2027-02-06', heroTitle: '新年好，给亲友送一场烟花', heroSub: '比起群发文字，发一份带声音的心意', presetKey: 'cny_zero' },
  { key: 'valentine', name: '情人节', date: '2027-02-14', heroTitle: '给喜欢的人放一场烟花', heroSub: '把想说的话和名字，留在夜空里', presetKey: 'confess' },
  { key: 'lantern', name: '元宵节', date: '2027-02-20', heroTitle: '元宵夜，和老友云看一场烟花', heroSub: '挑一组喜欢的烟花，发给想念的人', presetKey: 'cny_zero' },
  { key: 'dragonboat', name: '端午节', date: '2027-06-09', heroTitle: '端午安康，发一句实在问候', heroSub: '顺便送上一场清凉江畔烟花', presetKey: 'casual' },
  { key: 'qixi', name: '七夕', date: '2027-08-08', heroTitle: '七夕夜，给 TA 留一片星空', heroSub: '写上名字，让烟花替你开口', presetKey: 'confess' },
  { key: 'midautumn', name: '中秋节', date: '2027-09-15', heroTitle: '中秋夜，给远方的人放一场烟花', heroSub: '人不在身边，心意准时到', presetKey: 'midautumn' },
  { key: 'national', name: '国庆节', date: '2027-10-01', heroTitle: '假期快乐，给朋友放一场烟花', heroSub: '一起看场跨江烟花，轻松过个节', presetKey: 'newyear_count' }
];

const { fetchFestivals } = require('./api');

const CACHE_KEY = 'sc_festivals_cache';
const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function getActiveFestivals() {
  try {
    const cached = wx.getStorageSync(CACHE_KEY);
    if (Array.isArray(cached) && cached.length > 0) return cached;
  } catch (e) {}
  return FESTIVALS;
}

function syncFestivalsFromRemote() {
  return fetchFestivals()
    .then((res) => {
      if (res && Array.isArray(res.festivals) && res.festivals.length > 0) {
        wx.setStorageSync(CACHE_KEY, res.festivals);
        return res.festivals;
      }
      return getActiveFestivals();
    })
    .catch(() => getActiveFestivals());
}

function parseLocalDate(str) {
  const parts = String(str).split('-').map(Number);
  return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
}

function getFestivalContext(now = new Date()) {
  const list = getActiveFestivals();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  let upcoming = null;
  let cnyEveDays = null;

  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    const diff = Math.round((parseLocalDate(f.date).getTime() - todayStart) / 86400000);
    if (f.key === 'cny_eve' && diff >= 0) cnyEveDays = diff;
    if (!upcoming && diff >= 0) {
      upcoming = { ...f, daysLeft: diff };
    }
  }

  if (!upcoming) {
    upcoming = {
      key: 'daily',
      name: '好日子',
      daysLeft: 0,
      heroTitle: '给 TA 放一场烟花',
      heroSub: '写上名字，在 TA 手机里准时炸开',
      presetKey: 'cny_zero'
    };
  }

  const isFestivalDay = upcoming.daysLeft === 0;
  const countdownText = isFestivalDay
    ? `今天是${upcoming.name}`
    : (cnyEveDays !== null && upcoming.key !== 'cny_eve' && cnyEveDays <= 65
      ? `距${upcoming.name} ${upcoming.daysLeft} 天 · 距除夕 ${cnyEveDays} 天`
      : `距${upcoming.name}还有 ${upcoming.daysLeft} 天`);

  return {
    dateLabel: `${month}月${day}日 · ${WEEKDAYS_ZH[now.getDay()]}`,
    fullDate: `${now.getFullYear()}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`,
    countdownText,
    upcoming,
    heroTitle: isFestivalDay ? upcoming.heroTitle : '给 TA 放一场烟花',
    heroSub: isFestivalDay ? upcoming.heroSub : '写上名字，零点准时在 TA 手机里炸开'
  };
}

function calcDaysLeft(dateStr) {
  const target = parseLocalDate(dateStr).getTime();
  if (Number.isNaN(target)) return 0;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - todayStart) / 86400000);
}

module.exports = {
  FESTIVALS,
  getActiveFestivals,
  syncFestivalsFromRemote,
  getFestivalContext,
  calcDaysLeft
};
