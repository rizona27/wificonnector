const { colors } = require('../../utils/theme');

Page({
    data: {
        currentDate: '',
        currentTime: '',
        navBarHeight: 0,
        navBarTitleTop: 0,
        c: colors,
    },

    onLoad: function() {
        const sysInfo = wx.getSystemInfoSync();
        const menuButton = wx.getMenuButtonBoundingClientRect();
        this.setData({
            navBarHeight: menuButton.top + menuButton.height + (menuButton.top - sysInfo.statusBarHeight),
            navBarTitleTop: sysInfo.statusBarHeight + (menuButton.top - sysInfo.statusBarHeight),
        });
        this.updateTime();
        this.intervalId = setInterval(this.updateTime, 1000);
    },

    onShow: function() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 1 });
        }
    },

    updateTime: function() {
        const d = new Date();
        this.setData({
            currentDate: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` + ' ',
            currentTime: `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}` + ' ',
        });
    },

    onUnload: function() {
        if (this.intervalId) clearInterval(this.intervalId);
    },

    copyUrl: function() {
        wx.setClipboardData({
            data: 'wifi.cr315.com',
            success: function() {
                wx.showToast({
                    title: '已复制，前往浏览器打开',
                    icon: 'none',
                    duration: 2000
                });
            }
        });
    },
});
