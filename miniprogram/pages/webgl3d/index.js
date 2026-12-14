const { getBaseUrl } = require('../../utils/api');

Page({
  data: { url: '' },
  onLoad(options) {
    const holiday = (options && options.holiday) || 'tree';
    this.setData({ url: `${getBaseUrl()}/3d?holiday=${encodeURIComponent(holiday)}` });
  }
});
