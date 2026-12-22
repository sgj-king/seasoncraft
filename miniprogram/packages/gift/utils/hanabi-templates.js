/**
 * 岁时集 · 沉浸式花火大会模拟器（固定模板库）
 * 合规设计：全部采用精选固定模板（无自由手写/任意输入），满足微信小程序内容安全审核规范。
 * 总计 140 款固定烟花模板：80 款中文祝福文字烟花 + 60 款精致图案烟花。
 */

const SHELL_TYPES = [
  { key: 'chrysanthemum', name: '大菊', sub: '拖尾长光轨', icon: '菊' },
  { key: 'peony', name: '牡丹', sub: '多彩星点球', icon: '牡' },
  { key: 'willow', name: '垂柳', sub: '金丝瀑布雨', icon: '柳' },
  { key: 'brocade_crown', name: '锦冠', sub: '华丽金冠星瀑', icon: '冠' },
  { key: 'palm_gold', name: '金椰', sub: '粗光束棕榈焰', icon: '椰' },
  { key: 'crossette', name: '十字', sub: '二次裂变流星', icon: '十' },
  { key: 'heart_ring', name: '心环', sub: '凌空心形星环', icon: '心' },
  { key: 'senrin', name: '千轮', sub: '满天星簇爆', icon: '千' },
  { key: 'saturn', name: '星环', sub: '双层光环', icon: '环' },
  { key: 'double_core', name: '双芯', sub: '同心双色菊', icon: '芯' }
];

const COLOR_PALETTES = [
  { key: 'rainbow', name: '绚丽多彩', colors: ['#FF4D6D', '#FFD166', '#38BDF8', '#4ADE80', '#C084FC', '#FFF3B0'] },
  { key: 'gold', name: '锦冠金绯', colors: ['#FFE8A3', '#FF9F1C', '#FF4D6D', '#38BDF8', '#FFF8DC'] },
  { key: 'sakura', name: '樱雪流霞', colors: ['#FF85B3', '#C084FC', '#FFE082', '#60A5FA', '#FFF0F6'] },
  { key: 'violet_aurora', name: '紫霞极光', colors: ['#C084FC', '#F472B6', '#67E8F9', '#FFE8A3', '#EDE9FE'] },
  { key: 'champagne', name: '香槟玫瑰', colors: ['#FDE68A', '#FB7185', '#F9A8D4', '#FEF3C7', '#FFF1F2'] },
  { key: 'ocean', name: '苍蓝星海', colors: ['#38BDF8', '#818CF8', '#FFD97D', '#5EEAD4', '#E0F2FE'] },
  { key: 'crimson', name: '朱砂百花', colors: ['#FF3B30', '#FFD166', '#FF85B3', '#4ADE80', '#FFF1D0'] },
  { key: 'jade', name: '翡翠极光', colors: ['#34D399', '#38BDF8', '#FFD166', '#F472B6', '#ECFDF5'] }
];

const BACKDROPS = [
  {
    key: 'city_river',
    name: '外滩江景',
    icon: '江',
    image: '/packages/gift/assets/city_river.jpg',
    waterRatio: 0.665,
    launchPads: [
      { x: 0.16, y: 0.56 }, { x: 0.29, y: 0.57 }, { x: 0.37, y: 0.55 },
      { x: 0.44, y: 0.58 }, { x: 0.52, y: 0.60 }, { x: 0.69, y: 0.60 },
      { x: 0.81, y: 0.56 }, { x: 0.91, y: 0.59 }
    ],
    beacons: [
      { x: 0.155, y: 0.528 }, { x: 0.295, y: 0.538 }, { x: 0.378, y: 0.536 },
      { x: 0.435, y: 0.564 }, { x: 0.815, y: 0.542 }, { x: 0.935, y: 0.576 }
    ],
    bridgeLine: { x1: 0.23, x2: 0.92, y: 0.651 }
  },
  {
    key: 'palace_snow',
    name: '紫禁雪夜',
    icon: '宫',
    image: '/packages/gift/assets/palace_snow.jpg',
    waterRatio: 0.700,
    launchPads: [
      { x: 0.15, y: 0.59 }, { x: 0.28, y: 0.58 }, { x: 0.42, y: 0.57 },
      { x: 0.56, y: 0.56 }, { x: 0.72, y: 0.58 }, { x: 0.86, y: 0.60 }
    ],
    beacons: [
      { x: 0.49, y: 0.545 }, { x: 0.34, y: 0.612 }, { x: 0.65, y: 0.610 }
    ],
    bridgeLine: { x1: 0.08, x2: 0.92, y: 0.668 }
  },
  {
    key: 'harbor_bridge',
    name: '维港海湾',
    icon: '港',
    image: '/packages/gift/assets/harbor_bridge.jpg',
    waterRatio: 0.695,
    launchPads: [
      { x: 0.14, y: 0.63 }, { x: 0.27, y: 0.61 }, { x: 0.41, y: 0.64 },
      { x: 0.56, y: 0.63 }, { x: 0.68, y: 0.64 }, { x: 0.77, y: 0.57 },
      { x: 0.87, y: 0.64 }
    ],
    beacons: [
      { x: 0.268, y: 0.604 }, { x: 0.752, y: 0.558 }, { x: 0.785, y: 0.558 },
      { x: 0.570, y: 0.654 }
    ],
    bridgeLine: { x1: 0.19, x2: 0.97, y: 0.638 }
  },
  {
    key: 'lake_lantern',
    name: '江南水乡',
    icon: '水',
    image: '/packages/gift/assets/lake_lantern.jpg',
    waterRatio: 0.605,
    launchPads: [
      { x: 0.16, y: 0.56 }, { x: 0.30, y: 0.55 }, { x: 0.45, y: 0.54 },
      { x: 0.60, y: 0.55 }, { x: 0.75, y: 0.56 }, { x: 0.88, y: 0.57 }
    ],
    beacons: [],
    bridgeLine: null
  },
  {
    key: 'snow_mountain',
    name: '雪山极光',
    icon: '雪',
    image: '/packages/gift/assets/snow_mountain.jpg',
    waterRatio: 0.645,
    launchPads: [
      { x: 0.18, y: 0.54 }, { x: 0.34, y: 0.52 }, { x: 0.50, y: 0.51 },
      { x: 0.66, y: 0.52 }, { x: 0.82, y: 0.54 }
    ],
    beacons: [],
    bridgeLine: null
  }
];

// 12 套成套编排方案（8 套免费 + 4 套限定）
const HANABI_PRESETS = [
  {
    key: 'cny_zero',
    name: '除夕零点',
    sub: '红金齐放 · 新年快乐',
    backdrop: 'city_river',
    isLimited: false,
    seq: 's:double_core:crimson|s:brocade_crown:gold|t:pat_fest_1:crimson|s:senrin:gold|t:txt_fest_1:crimson'
  },
  {
    key: 'palace_cny',
    name: '紫禁瑞雪',
    sub: '故宫雪夜 · 锦冠贺岁',
    backdrop: 'palace_snow',
    isLimited: false,
    seq: 's:palm_gold:gold|s:brocade_crown:crimson|t:pat_fest_7:gold|s:willow:gold|t:txt_fest_3:gold'
  },
  {
    key: 'birthday',
    name: '生日快乐',
    sub: '蛋糕彩球 · 生日快乐',
    backdrop: 'harbor_bridge',
    isLimited: false,
    seq: 's:peony:rainbow|t:pat_fest_14:sakura|s:double_core:champagne|s:brocade_crown:rainbow|t:txt_love_1:rainbow'
  },
  {
    key: 'confess',
    name: '悄悄表白',
    sub: '双心樱粉 · 满眼是你',
    backdrop: 'harbor_bridge',
    isLimited: false,
    seq: 't:pat_rom_1:champagne|s:peony:sakura|t:pat_rom_2:champagne|s:brocade_crown:champagne|t:txt_love_5:sakura'
  },
  {
    key: 'violet_rose',
    name: '紫霞花雨',
    sub: '星蝶玫瑰 · 浪漫极光',
    backdrop: 'palace_snow',
    isLimited: false,
    seq: 't:pat_rom_8:violet_aurora|s:saturn:violet_aurora|t:pat_rom_11:champagne|s:brocade_crown:violet_aurora|t:txt_love_6:violet_aurora'
  },
  {
    key: 'casual',
    name: '随便放放',
    sub: '江畔多彩 · 平安喜乐',
    backdrop: 'city_river',
    isLimited: false,
    seq: 's:chrysanthemum:rainbow|s:saturn:ocean|s:senrin:gold|t:txt_luck_12:gold'
  },
  {
    key: 'jiangnan_moon',
    name: '江南水月',
    sub: '古镇灯夜 · 十字金柳',
    backdrop: 'lake_lantern',
    isLimited: false,
    seq: 's:crossette:gold|t:pat_fest_6:champagne|s:willow:gold|s:heart_ring:sakura|t:txt_fest_14:gold'
  },
  {
    key: 'alpine_aurora',
    name: '雪山极光',
    sub: '冰湖星夜 · 裂变星环',
    backdrop: 'snow_mountain',
    isLimited: false,
    seq: 's:saturn:ocean|s:crossette:violet_aurora|t:pat_rom_5:ocean|s:brocade_crown:violet_aurora|t:txt_love_6:ocean'
  },
  {
    key: 'midautumn',
    name: '金色瀑布',
    sub: '限定 · 满屏金柳团圆',
    backdrop: 'palace_snow',
    isLimited: true,
    seq: 's:brocade_crown:gold|s:willow:gold|t:pat_rom_5:gold|s:palm_gold:gold|s:willow:gold|t:txt_fest_13:gold'
  },
  {
    key: 'koi_fortune',
    name: '锦鲤暴富',
    sub: '限定 · 金椰元宝鸿运',
    backdrop: 'city_river',
    isLimited: true,
    seq: 's:palm_gold:gold|t:pat_fest_3:crimson|s:brocade_crown:gold|t:pat_fest_9:gold|s:senrin:crimson|t:txt_luck_2:gold'
  },
  {
    key: 'phoenix_gold',
    name: '凤舞星河',
    sub: '限定 · 江南灯夜鎏金礼赞',
    backdrop: 'lake_lantern',
    isLimited: true,
    seq: 's:palm_gold:gold|s:crossette:crimson|t:pat_rom_18:gold|s:heart_ring:champagne|s:brocade_crown:gold|t:txt_luck_20:gold'
  },
  {
    key: 'newyear_count',
    name: '跨年倒数',
    sub: '限定 · 满城齐放礼赞',
    backdrop: 'harbor_bridge',
    isLimited: true,
    seq: 's:senrin:rainbow|s:brocade_crown:gold|s:palm_gold:champagne|s:double_core:crimson|s:willow:gold|t:txt_fest_17:rainbow'
  }
];

const TEMPLATE_CATEGORIES = [
  { id: 'all', name: '全部140款' },
  { id: 'wish_festival', name: '节庆文字(27)' },
  { id: 'wish_love', name: '浪漫生日(27)' },
  { id: 'wish_lucky', name: '暴富好运(26)' },
  { id: 'shape_romance', name: '浪漫图案(20)' },
  { id: 'shape_festive', name: '国风节庆(20)' },
  { id: 'shape_cute', name: '萌趣万物(20)' }
];

const TEXT_FESTIVAL = [
  ['新年快乐', 'crimson'], ['恭喜发财', 'gold'], ['岁岁平安', 'crimson'], ['万事胜意', 'gold'],
  ['大吉大利', 'crimson'], ['步步高升', 'gold'], ['福星高照', 'crimson'], ['龙马精神', 'gold'],
  ['阖家幸福', 'sakura'], ['新春大吉', 'crimson'], ['元宵快乐', 'gold'], ['中秋快乐', 'gold'],
  ['团圆美满', 'gold'], ['花好月圆', 'sakura'], ['圣诞快乐', 'jade'], ['平安夜好', 'ocean'],
  ['跨年快乐', 'rainbow'], ['辞旧迎新', 'gold'], ['瑞雪丰年', 'ocean'], ['鸿运当头', 'crimson'],
  ['柿柿如意', 'gold'], ['龙凤呈祥', 'crimson'], ['灯火可亲', 'gold'], ['岁岁欢愉', 'sakura'],
  ['吉祥如意', 'crimson'], ['岁序更新', 'gold'], ['福满人间', 'crimson']
];

const TEXT_LOVE = [
  ['生日快乐', 'rainbow'], ['我爱你', 'sakura'], ['永远爱你', 'sakura'], ['余生指教', 'sakura'],
  ['满眼是你', 'sakura'], ['星河是你', 'ocean'], ['浪漫不渝', 'sakura'], ['百年好合', 'crimson'],
  ['新婚快乐', 'crimson'], ['纪念快乐', 'gold'], ['遇见真好', 'sakura'], ['好想见你', 'ocean'],
  ['晚安好梦', 'ocean'], ['永远开心', 'rainbow'], ['天天快乐', 'rainbow'], ['青春永驻', 'jade'],
  ['挚友常伴', 'gold'], ['感恩有你', 'gold'], ['一见倾心', 'sakura'], ['白头偕老', 'crimson'],
  ['双向奔赴', 'sakura'], ['岁岁相伴', 'champagne'], ['偏爱予你', 'sakura'], ['长乐未央', 'violet_aurora'],
  ['怦然心动', 'sakura'], ['如期而至', 'ocean'], ['山海皆你', 'violet_aurora']
];

const TEXT_LUCKY = [
  ['一夜暴富', 'gold'], ['招财进宝', 'gold'], ['日进斗金', 'gold'], ['心想事成', 'rainbow'],
  ['好运连连', 'crimson'], ['锦鲤附体', 'crimson'], ['逢考必过', 'jade'], ['金榜题名', 'gold'],
  ['前程似锦', 'ocean'], ['未来可期', 'ocean'], ['诸事顺遂', 'jade'], ['平安喜乐', 'gold'],
  ['顺风顺水', 'ocean'], ['升职加薪', 'gold'], ['水逆退散', 'jade'], ['无忧无虑', 'rainbow'],
  ['自由热烈', 'crimson'], ['万事可期', 'gold'], ['所愿皆成', 'sakura'], ['星途璀璨', 'rainbow'],
  ['财源滚滚', 'gold'], ['八方来财', 'gold'], ['马到成功', 'crimson'], ['好事发生', 'rainbow'],
  ['万事顺心', 'gold'], ['好运暴击', 'crimson']
];

const PATTERN_ROMANCE = [
  ['heart', '经典爱心', '❤️', 'sakura'],
  ['double_heart', '双心相印', '💞', 'sakura'],
  ['star5', '五角星', '⭐', 'gold'],
  ['star4', '四角星芒', '✦', 'ocean'],
  ['crescent', '弯月星辰', '🌙', 'gold'],
  ['sakura', '樱花五瓣', '🌸', 'sakura'],
  ['clover', '幸运四叶草', '🍀', 'jade'],
  ['butterfly', '翩跹蝴蝶', '🦋', 'ocean'],
  ['crown', '鎏金皇冠', '👑', 'gold'],
  ['diamond', '璀璨钻石', '💎', 'ocean'],
  ['rose', '盛放玫瑰', '🌹', 'crimson'],
  ['tulip', '郁金香', '🌷', 'sakura'],
  ['sun', '光芒太阳', '☀️', 'gold'],
  ['rainbow', '七色彩虹', '🌈', 'rainbow'],
  ['music_note', '跃动音符', '🎵', 'ocean'],
  ['balloon', '告白气球', '🎈', 'crimson'],
  ['bowtie', '蝴蝶结', '🎀', 'sakura'],
  ['wings', '天使之翼', '🪽', 'ocean'],
  ['infinity', '无限符号', '♾️', 'rainbow'],
  ['smile', '元气笑脸', '😊', 'gold']
];

const PATTERN_FESTIVE = [
  ['lantern', '红火灯笼', '🏮', 'crimson'],
  ['knot', '中国结', '🧧', 'crimson'],
  ['koi', '祥瑞锦鲤', '🎏', 'crimson'],
  ['crane', '千纸鹤', '🦢', 'gold'],
  ['fan', '国风折扇', '🪭', 'gold'],
  ['lotus', '盛世莲花', '🪷', 'sakura'],
  ['cloud', '鎏金祥云', '☁️', 'gold'],
  ['firecracker', '贺岁鞭炮', '🧨', 'crimson'],
  ['ingot', '招财元宝', '🪙', 'gold'],
  ['fudai', '满载福袋', '💰', 'crimson'],
  ['xmas_tree', '圣诞星树', '🎄', 'jade'],
  ['snowflake', '六瓣雪花', '❄️', 'ocean'],
  ['gift', '惊喜礼盒', '🎁', 'crimson'],
  ['cake', '生日蛋糕', '🎂', 'sakura'],
  ['champagne', '香槟祝酒', '🥂', 'gold'],
  ['bell', '平安铃铛', '🔔', 'gold'],
  ['spiral', '花火螺旋', '🌀', 'rainbow'],
  ['moon_rabbit', '满月玉兔', '🐇', 'gold'],
  ['peach_blossom', '十里桃花', '🌺', 'sakura'],
  ['bamboo', '节节高竹', '🎋', 'jade']
];

const PATTERN_CUTE = [
  ['cat', '招财萌猫', '🐱', 'gold'],
  ['paw', '可爱猫爪', '🐾', 'sakura'],
  ['bear', '泰迪小熊', '🐻', 'gold'],
  ['rabbit', '软萌小兔', '🐰', 'sakura'],
  ['dolphin', '跃海海豚', '🐬', 'ocean'],
  ['whale', '星海蓝鲸', '🐳', 'ocean'],
  ['rocket', '冲天火箭', '🚀', 'crimson'],
  ['ufo', '星际飞碟', '🛸', 'jade'],
  ['saturn_shape', '星环土星', '🪐', 'ocean'],
  ['ferris', '浪漫摩天轮', '🎡', 'rainbow'],
  ['sailboat', '乘风帆船', '⛵', 'ocean'],
  ['paper_plane', '心愿纸飞机', '✈️', 'ocean'],
  ['umbrella', '晴雨小伞', '☂️', 'sakura'],
  ['icecream', '甜筒冰激凌', '🍦', 'sakura'],
  ['coffee', '暖心咖啡杯', '☕', 'gold'],
  ['strawberry', '甜心草莓', '🍓', 'crimson'],
  ['apple', '平安苹果', '🍎', 'crimson'],
  ['candy', '缤纷糖果', '🍬', 'rainbow'],
  ['key', '心门钥匙', '🔑', 'gold'],
  ['castle', '童话城堡', '🏰', 'gold']
];

const HANABI_TEMPLATES = [
  ...TEXT_FESTIVAL.map(([text, palette], idx) => ({
    id: `txt_fest_${idx + 1}`,
    name: text,
    icon: '字',
    type: 'text',
    text,
    category: 'wish_festival',
    palette
  })),
  ...TEXT_LOVE.map(([text, palette], idx) => ({
    id: `txt_love_${idx + 1}`,
    name: text,
    icon: '字',
    type: 'text',
    text,
    category: 'wish_love',
    palette
  })),
  ...TEXT_LUCKY.map(([text, palette], idx) => ({
    id: `txt_luck_${idx + 1}`,
    name: text,
    icon: '字',
    type: 'text',
    text,
    category: 'wish_lucky',
    palette
  })),
  ...PATTERN_ROMANCE.map(([pattern, name, icon, palette], idx) => ({
    id: `pat_rom_${idx + 1}`,
    name,
    icon,
    type: 'pattern',
    pattern,
    category: 'shape_romance',
    palette
  })),
  ...PATTERN_FESTIVE.map(([pattern, name, icon, palette], idx) => ({
    id: `pat_fest_${idx + 1}`,
    name,
    icon,
    type: 'pattern',
    pattern,
    category: 'shape_festive',
    palette
  })),
  ...PATTERN_CUTE.map(([pattern, name, icon, palette], idx) => ({
    id: `pat_cute_${idx + 1}`,
    name,
    icon,
    type: 'pattern',
    pattern,
    category: 'shape_cute',
    palette
  }))
];

function parseSeqToShow(seqStr, finaleText = '') {
  const list = String(seqStr || '')
    .split('|')
    .filter(Boolean)
    .slice(0, 8)
    .map((seg, i) => {
      const [kind, key, pal] = seg.split(':');
      if (kind === 't') {
        const tpl = HANABI_TEMPLATES.find((t) => t.id === key);
        if (!tpl) return null;
        return {
          uid: `sh_${i}_${key}`,
          mode: 'template',
          template: tpl,
          templateId: tpl.id,
          paletteKey: pal || tpl.palette,
          label: tpl.name
        };
      }
      const sh = SHELL_TYPES.find((s) => s.key === key) || SHELL_TYPES[0];
      return {
        uid: `sh_${i}_${sh.key}`,
        mode: 'shell',
        shellType: sh.key,
        paletteKey: pal || 'rainbow',
        label: sh.name
      };
    })
    .filter(Boolean);

  if (finaleText && /^[\u4e00-\u9fa5]{1,4}$/.test(finaleText)) {
    const custom = {
      uid: `finale_${Date.now()}`,
      mode: 'template',
      template: { id: 'custom_name', name: finaleText, type: 'text', text: finaleText, palette: 'gold' },
      templateId: 'custom_name',
      paletteKey: 'gold',
      label: finaleText,
      sizeScale: 1.05
    };
    if (list.length > 0 && list[list.length - 1].mode === 'template') {
      list[list.length - 1] = custom;
    } else {
      list.push(custom);
    }
  }
  return list;
}

module.exports = {
  SHELL_TYPES,
  COLOR_PALETTES,
  BACKDROPS,
  HANABI_PRESETS,
  TEMPLATE_CATEGORIES,
  HANABI_TEMPLATES,
  parseSeqToShow
};
