const { colors } = require('../../utils/theme');

Page({
    data: {
        ssid: '',
        c: colors,
    },

    onLoad: function(options) {
        if (options.ssid) {
            this.setData({ ssid: decodeURIComponent(options.ssid) });
        }
    },

    onShow: function() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },
});
