// 上线前请将 trial 与 release 替换为已 ICP 备案的 HTTPS 域名，并在小程序后台配置合法域名
const API_ENDPOINTS = {
  develop: 'http://127.0.0.1:3000',
  trial: 'https://api.example.com',
  release: 'https://api.example.com'
};

// 流量主广告位 ID（开通累计 1000 UV 流量主后填入；留空时自动无感直通/隐藏）
const AD_UNITS = {
  finaleName: '',
  cleanCover: '',
  limitedPreset: '',
  petExtraScenes: '',
  particlesMultiPhoto: '', // 3D 粒子挂载 3-9 张多图影集激励视频
  openBottomNative: ''     // 拆封页信纸底部原生模板广告 (<ad-custom>)
};

// 微信一次性订阅消息模板 ID（在公众平台申请后填入）
const SUBSCRIBE_TMPL_IDS = {
  capsuleUnlock: '',
  birthdayRemind: ''
};

// P2 安卓端虚拟支付试点开关（开通小程序虚拟支付后设为 true；iOS 端始终强制关闭且不展示付费入口）
const VIRTUAL_PAY = {
  enabled: false,
  offerId: '',
  env: 0 // 0 正式环境 | 1 沙箱环境
};

// 可选：企业主体在微信红包封面开放平台申请的自有官方封面免费领取链接（留空自动隐藏入口）
const OFFICIAL_COVER_URL = '';

// 可选：思源宋体子集 CDN 字体地址（HTTPS，≤ 80KB），留空自动回落系统宋体
const SERIF_FONT_URL = '';

function getEnvVersion() {
  try {
    const info = wx.getAccountInfoSync && wx.getAccountInfoSync();
    return (info && info.miniProgram && info.miniProgram.envVersion) || 'develop';
  } catch (e) {
    return 'develop';
  }
}

function getApiBase() {
  const env = getEnvVersion();
  const base = API_ENDPOINTS[env] || API_ENDPOINTS.release;
  if (env !== 'develop' && /example\.com/i.test(base)) {
    console.error('[SeasonCraft] 请先将 miniprogram/utils/config.js 中 trial/release 的 API_ENDPOINTS 替换为正式 HTTPS 域名');
  }
  return base;
}

module.exports = {
  API_ENDPOINTS,
  AD_UNITS,
  SUBSCRIBE_TMPL_IDS,
  VIRTUAL_PAY,
  OFFICIAL_COVER_URL,
  SERIF_FONT_URL,
  getEnvVersion,
  getApiBase,
  // 祝福墙涉及多人 UGC，个人主体请保持 false；企业主体补齐对应社交类目后再开启
  ENABLE_WALL: false
};
