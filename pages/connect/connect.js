const { colors } = require('../../utils/theme');

Page({
    data: {
        ssid: 'WIFI SSID',
        bssid: '设备MAC',
        password: '密码',
        navBarHeight: 0,
        navBarTitleTop: 0,
        isConnecting: false,
        buttonText: '点击连接',
        c: colors,
    },

    onLoad: function(options) {
        if (options.ssid) {
            this.setData({
                ssid: options.ssid,
                bssid: options.bssid || '',
                password: options.password || ''
            });
        }
        const sysInfo = wx.getSystemInfoSync();
        const menuButton = wx.getMenuButtonBoundingClientRect();
        this.setData({
            navBarHeight: menuButton.top + menuButton.height + (menuButton.top - sysInfo.statusBarHeight),
            navBarTitleTop: sysInfo.statusBarHeight + (menuButton.top - sysInfo.statusBarHeight),
        });
    },

    onShow: function() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },

    connectWifi: function() {
        const that = this;
        if (that.data.ssid === 'WIFI SSID') {
            wx.showModal({
                title: '配置错误',
                content: '请联系作者，获取正确的小程序码。',
                showCancel: false, confirmText: '确定'
            });
            return;
        }
        that.setData({ isConnecting: true, buttonText: '正在连接...' });
        wx.showToast({ title: '请稍等...', icon: 'loading', duration: 20000 });
        that.startWiFi();
    },

    startWiFi: function() {
        const that = this;
        wx.startWifi({ complete: () => that.connected() });
    },

    connected: function() {
        const that = this;
        wx.connectWifi({
            SSID: that.data.ssid,
            BSSID: that.data.bssid,
            password: that.data.password,
            success: () => {
                that.setData({ isConnecting: false, buttonText: '点击连接' });
                wx.redirectTo({
                    url: `/pages/success/success?ssid=${encodeURIComponent(that.data.ssid)}`,
                });
            },
            fail: (res) => {
                that.setData({ isConnecting: false, buttonText: '点击连接' });
                let content = '请检查网络或稍后再试。';
                if (res.errMsg && res.errMsg.includes('fail to get user\'s approval')) {
                    content = '连接被用户取消。';
                }
                wx.showModal({
                    title: '连接失败', content: content,
                    showCancel: false, confirmText: '确定'
                });
            }
        });
    },
});
