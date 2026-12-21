/**
 * 岁时集 · 2027 新年高清红包封面典藏目录（20 套 Craft Flow / Google Flow 精修 957×1278）
 * 轻量元数据放主包，供封面入口与编辑器共享（高清原图与缩略图由后端/CDN 下发，不占小程序包体积）
 */
const COVER_SERIES = [
  { key: 'all', label: '全部 20 款' },
  { key: 'baroque', label: '黑金巴洛克' },
  { key: 'ethereal', label: '幻彩花环' },
  { key: 'heritage', label: '非遗国潮' },
  { key: 'cyber', label: '赛博萌宠' }
];

const ASSET_VER = '2027c';
const vUrl = (p) => `${p}?v=${ASSET_VER}`;

const PENDANT_PRESETS = [
  { key: 'auto', label: '原配破框' },
  { key: 'azure_garland', label: '冰蓝花环框', image: vUrl('/covers/pendants/ny_06_azure_garland_pendant.png') },
  { key: 'peach_blossom', label: '粉樱珍珠框', image: vUrl('/covers/pendants/ny_08_pearl_rabbit_pendant.png') },
  { key: 'violet_crystal', label: '紫霞水晶帘', image: vUrl('/covers/pendants/ny_09_violet_butterfly_pendant.png') },
  { key: 'baroque_gold', label: '巴洛克金雕', image: vUrl('/covers/pendants/frame_baroque_gold.png') },
  { key: 'none', label: '无挂件' }
];

const NEWYEAR_20_COVERS = [
  // 系列一：黑金巴洛克立体破框系（全系同步满幅底图 + 1053×1746 专属破框透明挂件）
  { key: 'ny_01_gilded_pegasus', name: '鎏金飞马圣拱', series: 'baroque', tag: '黑金巴洛克', badge: '破框双层', top: '#0B0908', mid: '#1E140B', bot: '#090605', accent: '#DCA95D', text: '#FAF4E8', motif: 'zodiac', coverImage: vUrl('/covers/ny_01_gilded_pegasus.jpg'), thumbImage: vUrl('/covers/thumbs/ny_01_gilded_pegasus.jpg'), pendantImage: vUrl('/covers/pendants/ny_01_gilded_pegasus_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_02_obsidian_dragon', name: '曜黑盘龙金鼎', series: 'baroque', tag: '黑金巴洛克', badge: '破框双层', top: '#141210', mid: '#22180E', bot: '#090605', accent: '#DCA95D', text: '#FAF4E8', motif: 'zodiac', coverImage: vUrl('/covers/ny_02_obsidian_dragon.jpg'), thumbImage: vUrl('/covers/thumbs/ny_02_obsidian_dragon.jpg'), pendantImage: vUrl('/covers/pendants/ny_02_obsidian_dragon_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_03_baroque_lion', name: '宫廷金狮破框', series: 'baroque', tag: '黑金巴洛克', badge: '破框双层', top: '#0D0807', mid: '#260E0C', bot: '#120405', accent: '#DCA95D', text: '#FAF4E8', motif: 'lion', coverImage: vUrl('/covers/ny_03_baroque_lion.jpg'), thumbImage: vUrl('/covers/thumbs/ny_03_baroque_lion.jpg'), pendantImage: vUrl('/covers/pendants/ny_03_baroque_lion_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_04_golden_phoenix', name: '鎏金凤冠华盖', series: 'baroque', tag: '黑金巴洛克', badge: '破框双层', top: '#0B0708', mid: '#240D0E', bot: '#120506', accent: '#E2B978', text: '#FAF4E8', motif: 'zodiac', coverImage: vUrl('/covers/ny_04_golden_phoenix.jpg'), thumbImage: vUrl('/covers/thumbs/ny_04_golden_phoenix.jpg'), pendantImage: vUrl('/covers/pendants/ny_04_golden_phoenix_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_05_gilded_shrine', name: '暗金八宝琉璃龛', series: 'baroque', tag: '黑金巴洛克', badge: '破框双层', top: '#0A0806', mid: '#20150B', bot: '#0B0705', accent: '#DCA95D', text: '#FAF4E8', motif: 'zodiac', coverImage: vUrl('/covers/ny_05_gilded_shrine.jpg'), thumbImage: vUrl('/covers/thumbs/ny_05_gilded_shrine.jpg'), pendantImage: vUrl('/covers/pendants/ny_05_gilded_shrine_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },

  // 系列二：幻彩花环仙境破框系（全系 360° 花环/水晶破框挂件）
  { key: 'ny_06_azure_garland', name: '冰蓝青鸟花环', series: 'ethereal', tag: '幻彩花环', badge: '花环包边', top: '#0D1425', mid: '#142038', bot: '#090E1B', accent: '#A8C2E6', text: '#F4F7FC', motif: 'aurora', coverImage: vUrl('/covers/ny_06_azure_garland.jpg'), thumbImage: vUrl('/covers/thumbs/ny_06_azure_garland.jpg'), pendantImage: vUrl('/covers/pendants/ny_06_azure_garland_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_07_crystal_crane', name: '琉璃雪梅仙鹤', series: 'ethereal', tag: '幻彩花环', badge: '雪梅破框', top: '#0B1423', mid: '#16243A', bot: '#080F1A', accent: '#C6D4E5', text: '#F5F7FA', motif: 'crane', coverImage: vUrl('/covers/ny_07_crystal_crane.jpg'), thumbImage: vUrl('/covers/thumbs/ny_07_crystal_crane.jpg'), pendantImage: vUrl('/covers/pendants/ny_07_crystal_crane_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_08_pearl_rabbit', name: '粉樱玉兔珍珠框', series: 'ethereal', tag: '幻彩花环', badge: '花环包边', top: '#171322', mid: '#26182C', bot: '#120A16', accent: '#E8B878', text: '#FAF2EB', motif: 'aurora', coverImage: vUrl('/covers/ny_08_pearl_rabbit.jpg'), thumbImage: vUrl('/covers/thumbs/ny_08_pearl_rabbit.jpg'), pendantImage: vUrl('/covers/pendants/ny_08_pearl_rabbit_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_09_violet_butterfly', name: '紫霞蝶舞水晶帘', series: 'ethereal', tag: '幻彩花环', badge: '水晶破框', top: '#17152A', mid: '#231D3B', bot: '#100E1D', accent: '#E8C4A0', text: '#F7F2FA', motif: 'aurora', coverImage: vUrl('/covers/ny_09_violet_butterfly.jpg'), thumbImage: vUrl('/covers/thumbs/ny_09_violet_butterfly.jpg'), pendantImage: vUrl('/covers/pendants/ny_09_violet_butterfly_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_10_starlight_koi', name: '星河锦鲤花蔓', series: 'ethereal', tag: '幻彩花环', badge: '星河破框', top: '#0C1A23', mid: '#122936', bot: '#07111A', accent: '#E8B868', text: '#FAF4E8', motif: 'koi', coverImage: vUrl('/covers/ny_10_starlight_koi.jpg'), thumbImage: vUrl('/covers/thumbs/ny_10_starlight_koi.jpg'), pendantImage: vUrl('/covers/pendants/ny_10_starlight_koi_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },

  // 系列三：非遗漆器与鎏金国潮系
  { key: 'ny_11_mother_of_pearl', name: '螺钿百福黑漆', series: 'heritage', tag: '非遗国潮', badge: '金雕包边', top: '#101314', mid: '#1B2324', bot: '#07090A', accent: '#D8B388', text: '#FAF4E8', motif: 'stamp', coverImage: vUrl('/covers/ny_11_mother_of_pearl.jpg'), thumbImage: vUrl('/covers/thumbs/ny_11_mother_of_pearl.jpg'), pendantImage: vUrl('/covers/pendants/frame_baroque_gold.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_12_cloisonne_wealth', name: '景泰蓝金蟾招财', series: 'heritage', tag: '非遗国潮', badge: '破框双层', top: '#131B36', mid: '#1C284D', bot: '#0B1124', accent: '#DCA95D', text: '#FAF4E8', motif: 'stamp', coverImage: vUrl('/covers/ny_12_cloisonne_wealth.jpg'), thumbImage: vUrl('/covers/thumbs/ny_12_cloisonne_wealth.jpg'), pendantImage: vUrl('/covers/pendants/ny_12_cloisonne_wealth_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_13_dunhuang_apsara', name: '朱砂敦煌飞天', series: 'heritage', tag: '非遗国潮', badge: '金雕包边', top: '#1B140E', mid: '#2E1710', bot: '#160806', accent: '#DCA95D', text: '#FAF4E8', motif: 'dunhuang', coverImage: vUrl('/covers/ny_13_dunhuang_apsara.jpg'), thumbImage: vUrl('/covers/thumbs/ny_13_dunhuang_apsara.jpg'), pendantImage: vUrl('/covers/pendants/frame_baroque_gold.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_14_velvet_tangerine', name: '绒花金桔岁朝图', series: 'heritage', tag: '非遗国潮', badge: '金雕包边', top: '#45060D', mid: '#32050A', bot: '#1E0306', accent: '#E8A848', text: '#FAF4E8', motif: 'stamp', coverImage: vUrl('/covers/ny_14_velvet_tangerine.jpg'), thumbImage: vUrl('/covers/thumbs/ny_14_velvet_tangerine.jpg'), pendantImage: vUrl('/covers/pendants/frame_baroque_gold.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_15_palace_lantern', name: '宫灯瑞雪飞檐', series: 'heritage', tag: '非遗国潮', badge: '金雕包边', top: '#0C1722', mid: '#152230', bot: '#0B131B', accent: '#E8B868', text: '#FAF4E8', motif: 'palace', coverImage: vUrl('/covers/ny_15_palace_lantern.jpg'), thumbImage: vUrl('/covers/thumbs/ny_15_palace_lantern.jpg'), pendantImage: vUrl('/covers/pendants/frame_baroque_gold.png'), hasPendant: true, hasRealArt: true, noLantern: true },

  // 系列四：未来赛博与潮玩萌趣破框系
  { key: 'ny_16_cyber_lion', name: '霓虹机甲醒狮', series: 'cyber', tag: '赛博萌宠', badge: '机甲破框', top: '#141313', mid: '#261010', bot: '#120808', accent: '#E2A852', text: '#FAF4E8', motif: 'cyber', coverImage: vUrl('/covers/ny_16_cyber_lion.jpg'), thumbImage: vUrl('/covers/thumbs/ny_16_cyber_lion.jpg'), pendantImage: vUrl('/covers/pendants/ny_16_cyber_lion_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_17_cyber_caishen', name: '赛博鎏金财神', series: 'cyber', tag: '赛博萌宠', badge: '破框双层', top: '#0B0908', mid: '#1D140E', bot: '#0D0907', accent: '#E8B848', text: '#FAF4E8', motif: 'cyber', coverImage: vUrl('/covers/ny_17_cyber_caishen.jpg'), thumbImage: vUrl('/covers/thumbs/ny_17_cyber_caishen.jpg'), pendantImage: vUrl('/covers/pendants/ny_17_cyber_caishen_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_18_liquid_chrome_koi', name: '液态镜面锦鲤', series: 'cyber', tag: '赛博萌宠', badge: '破框双层', top: '#080808', mid: '#1A130D', bot: '#060606', accent: '#E6C478', text: '#FAF4E8', motif: 'cyber', coverImage: vUrl('/covers/ny_18_liquid_chrome_koi.jpg'), thumbImage: vUrl('/covers/thumbs/ny_18_liquid_chrome_koi.jpg'), pendantImage: vUrl('/covers/pendants/ny_18_liquid_chrome_koi_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_19_ragdoll_cat', name: '招财布偶猫仙龛', series: 'cyber', tag: '萌宠贺岁', badge: '金雕包边', top: '#3A070A', mid: '#270507', bot: '#180304', accent: '#DCA95D', text: '#FAF4E8', motif: 'pet_studio', coverImage: vUrl('/covers/ny_19_ragdoll_cat.jpg'), thumbImage: vUrl('/covers/thumbs/ny_19_ragdoll_cat.jpg'), pendantImage: vUrl('/covers/pendants/frame_baroque_gold.png'), hasPendant: true, hasRealArt: true, noLantern: true },
  { key: 'ny_20_shiba_omamori', name: '柴犬御守金框', series: 'cyber', tag: '萌宠贺岁', badge: '破框双层', top: '#0A171D', mid: '#1B1112', bot: '#1C0606', accent: '#DCA95D', text: '#FAF4E8', motif: 'pet_studio', coverImage: vUrl('/covers/ny_20_shiba_omamori.jpg'), thumbImage: vUrl('/covers/thumbs/ny_20_shiba_omamori.jpg'), pendantImage: vUrl('/covers/pendants/ny_20_shiba_omamori_pendant.png'), hasPendant: true, hasRealArt: true, noLantern: true }
];

const FEATURED_PET_COVERS = [
  { key: 'ny_19_ragdoll_cat', name: '招财布偶猫', tag: '穿唐装拜年', thumbImage: vUrl('/covers/thumbs/ny_19_ragdoll_cat.jpg'), bg: '#3A070A', accent: '#DCA95D' },
  { key: 'ny_20_shiba_omamori', name: '柴犬御守框', tag: '吉庆贺岁', thumbImage: vUrl('/covers/thumbs/ny_20_shiba_omamori.jpg'), bg: '#0A171D', accent: '#DCA95D' },
  { key: 'pet_palace', name: '红墙舞狮服', tag: '宫墙瑞雪', thumbImage: '/covers/thumbs/pet_palace.jpg', bg: '#8C1D1A', accent: '#F0D492' },
  { key: 'pet_fortune', name: '招财元宝喵', tag: '喜气招财', thumbImage: '/covers/thumbs/pet_fortune.jpg', bg: '#9E231D', accent: '#F3D287' },
  { key: 'pet_firework', name: '烟花天台宠', tag: '夜空焰火', thumbImage: '/covers/thumbs/pet_firework.jpg', bg: '#181A33', accent: '#F7C97E' }
];

module.exports = {
  COVER_SERIES,
  PENDANT_PRESETS,
  NEWYEAR_20_COVERS,
  FEATURED_PET_COVERS
};
