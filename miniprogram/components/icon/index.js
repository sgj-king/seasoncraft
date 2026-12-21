const DARK_COLORS = {
  ink: '#F3E9D8',
  soft: '#A89A88',
  paper: '#FAF4E8',
  vermilion: '#C84234',
  ochre: '#DCA95D'
};

const LIGHT_COLORS = {
  ink: '#1E1A16',
  soft: '#6E655A',
  paper: '#FAF6EE',
  vermilion: '#B83A2E',
  ochre: '#9C7A3C'
};

const PATHS = {
  firework: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/><circle cx="12" cy="12" r="2.2"/>',
  envelope: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  stamp: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6M12 9v6M9 15h6"/>',
  mic: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 10a6 6 0 0 0 12 0M12 16v5M9 21h6"/>',
  play: '<polygon points="8,5 19,12 8,19"/>',
  pause: '<line x1="8" y1="5" x2="8" y2="19"/><line x1="16" y1="5" x2="16" y2="19"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5-6 6-3-3-4 4"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>'
};

function buildSvgDataUri(name, colorKey) {
  const app = typeof getApp === 'function' ? getApp() : null;
  const isLight = Boolean(app && app.globalData && app.globalData.themeMode === 'light');
  const map = isLight ? LIGHT_COLORS : DARK_COLORS;
  const stroke = map[colorKey] || colorKey || map.ink;
  const body = PATHS[name] || PATHS.stamp;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

Component({
  properties: {
    name: { type: String, value: 'stamp' },
    color: { type: String, value: 'ink' },
    size: { type: Number, value: 32 }
  },
  data: {
    src: ''
  },
  observers: {
    'name, color': function (name, color) {
      this.setData({ src: buildSvgDataUri(name, color) });
    }
  },
  lifetimes: {
    attached() {
      this.setData({ src: buildSvgDataUri(this.data.name, this.data.color) });
    }
  },
  pageLifetimes: {
    show() {
      this.setData({ src: buildSvgDataUri(this.data.name, this.data.color) });
    }
  }
});
