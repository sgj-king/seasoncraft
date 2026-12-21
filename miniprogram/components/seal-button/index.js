Component({
  properties: {
    label: { type: String, value: '确定' },
    loadingLabel: { type: String, value: '处理中…' },
    doneLabel: { type: String, value: '已完成' },
    status: { type: String, value: 'idle' }, // idle | loading | done
    tint: { type: String, value: 'vermilion' }, // vermilion | ghost
    disabled: { type: Boolean, value: false }
  },
  methods: {
    onTap() {
      if (this.data.disabled || this.data.status === 'loading') return;
      this.triggerEvent('action');
    }
  }
});
