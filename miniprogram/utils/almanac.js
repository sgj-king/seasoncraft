/**
 * 岁时集 · 今日岁时签（节气/双语诗签/宜忌/氛围联动）
 */
const ALMANAC_DECK = [
  {
    solarTerm: '大雪 · Heavy Snow',
    lunar: '冬月初二',
    poemZh: '晚来天欲雪，能饮一杯无。',
    poemEn: 'Snow gathers at dusk — stay for a warm cup of starlight.',
    yi: '寄出一封手写信 · 录一句晚安',
    ji: '把心意留到明天',
    atmosphere: { effect: 'snow', theme: 'pine', label: '冬夜星雪' },
    accent: '#9FE6C5'
  },
  {
    solarTerm: '冬至 · Winter Solstice',
    lunar: '冬月十三',
    poemZh: '昼短情长，灯火可亲，岁末皆安暖。',
    poemEn: 'Shortest day, longest warmth — may every lantern find you home.',
    yi: '封存跨年时间胶囊 · 约好友合拍',
    ji: '独自熬夜不听歌',
    atmosphere: { effect: 'lantern', theme: 'vermilion', label: '暖金灯海' },
    accent: '#FFD166'
  },
  {
    solarTerm: '除夕 · Lunar New Year Eve',
    lunar: '腊月三十',
    poemZh: '岁序更新，烟火起照人间，喜悦无边。',
    poemEn: 'Fireworks bloom across the velvet night; a bright chapter begins.',
    yi: '定时 00:00 拆封贺卡 · 换新红包封面',
    ji: '复制群发模板文案',
    atmosphere: { effect: 'fireworks', theme: 'gold', label: '暗夜鎏金' },
    accent: '#E6C78B'
  },
  {
    solarTerm: '中秋 · Mid-Autumn Moon',
    lunar: '八月十五',
    poemZh: '清辉照万里，山海共此时。',
    poemEn: 'One silver moon above every roof, bridging miles in silence.',
    yi: '发一张声纹黑胶明信片',
    ji: '错过今夜月色',
    atmosphere: { effect: 'moon', theme: 'aurora', label: '银月星图' },
    accent: '#C4D7FF'
  },
  {
    solarTerm: '生辰 · Birthday Star',
    lunar: '吉日良辰',
    poemZh: '你降临的那一夜，宇宙多了一颗偏心发光的星。',
    poemEn: 'The night you arrived, the sky kept one extra spark just for you.',
    yi: '点亮香槟气泡 · 收集群友祝福墙',
    ji: '忘记许下三个愿望',
    atmosphere: { effect: 'champagne', theme: 'gold', label: '香槟星泡' },
    accent: '#F7D794'
  }
];

function getTodayAlmanac(offset = 0) {
  const now = new Date();
  const dateObj = new Date(now.getTime() + offset * 86400000);
  const month = dateObj.getMonth() + 1;
  const day = dateObj.getDate();
  const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const idx = (dateObj.getDate() + offset + ALMANAC_DECK.length * 10) % ALMANAC_DECK.length;
  const card = ALMANAC_DECK[idx];
  return {
    ...card,
    year: dateObj.getFullYear(),
    monthStr: String(month).padStart(2, '0'),
    dayStr: String(day).padStart(2, '0'),
    weekday: weekdays[dateObj.getDay()],
    fullDate: `${dateObj.getFullYear()}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`
  };
}

module.exports = { ALMANAC_DECK, getTodayAlmanac };
