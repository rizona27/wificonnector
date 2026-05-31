const { colors } = require('../../utils/theme');

Page({
    data: {
        ssid: '',
        reason: '',
        c: colors,
    },

    onLoad: function(options) {
        if (options.ssid) {
            this.setData({ ssid: decodeURIComponent(options.ssid) });
        }
        if (options.reason) {
            this.setData({ reason: decodeURIComponent(options.reason) });
        }
    },

    onShow: function() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },
});
