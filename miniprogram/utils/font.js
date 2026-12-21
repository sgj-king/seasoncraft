const { SERIF_FONT_URL } = require('./config');

let loaded = false;

function loadSerifFont() {
  if (loaded || !SERIF_FONT_URL) return;
  if (typeof wx === 'undefined' || typeof wx.loadFontFace !== 'function') return;
  loaded = true;
  wx.loadFontFace({
    global: true,
    family: 'Source Han Serif SC',
    source: `url("${SERIF_FONT_URL}")`,
    fail: () => {
      loaded = false;
    }
  });
}

module.exports = { loadSerifFont };
