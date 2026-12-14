Component({
  properties: {
    label: { type: String, value: '盖印发布' },
    loadingLabel: { type: String, value: '正在封存…' },
    doneLabel: { type: String, value: '已封存 ✓' },
    status: { type: String, value: 'idle' }, // idle | loading | done
    tint: { type: String, value: 'gold' }    // clear | gold | crimson | emerald
  },
  methods: {
    onTapAction() {
      if (this.data.status === 'loading') return;
      if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
      this.triggerEvent('action');
    }
  }
});
