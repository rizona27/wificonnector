const { colors } = require('../../utils/theme');

function goFail(ssid, reason) {
    wx.hideToast();
    wx.redirectTo({
        url: `/pages/fail/fail?ssid=${encodeURIComponent(ssid)}&reason=${encodeURIComponent(reason)}`,
    });
}

Page({
    data: {
        displaySsid: '未传入参数，前往生成专属码',
        ssid: '',
        bssid: '',
        password: '',
        hasParams: false,
        navBarHeight: 0,
        navBarTitleTop: 0,
        isConnecting: false,
        buttonText: 'wifi.cr315.com',
        c: colors,
    },

    onLoad: function(options) {
        if (options.ssid) {
            this.setData({
                displaySsid: `SSID:${options.ssid}`,
                ssid: options.ssid,
                bssid: options.bssid || '',
                password: options.password || '',
                hasParams: true,
                buttonText: '点击连接',
            });
        }
        const sysInfo = wx.getSystemInfoSync();
        const menuButton = wx.getMenuButtonBoundingClientRect();
        this.setData({
            navBarHeight: menuButton.top + menuButton.height + (menuButton.top - sysInfo.statusBarHeight),
            navBarTitleTop: sysInfo.statusBarHeight + (menuButton.top - sysInfo.statusBarHeight),
        });
    },

    _cleanup: null,

    onShow: function() {
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },

    onHide: function() {
        if (this._cleanup) {
            this._cleanup();
            this._cleanup = null;
        }
    },

    onUnload: function() {
        if (this._cleanup) {
            this._cleanup();
            this._cleanup = null;
        }
    },

    connectWifi: function() {
        const that = this;
        if (!that.data.hasParams) {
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
            return;
        }
        that.setData({ isConnecting: true, buttonText: '正在连接...' });
        wx.showToast({ title: '请稍等...', icon: 'loading', duration: 20000 });
        that.startWiFi();
    },

    startWiFi: function() {
        const that = this;
        wx.startWifi({
            success: () => that.doConnect(),
            fail: () => {
                that.setData({ isConnecting: false, buttonText: '点击连接' });
                goFail(that.data.ssid, '无法启动 Wi-Fi 模块');
            }
        });
    },

    doConnect: function() {
        const that = this;
        let settled = false;

        function done() {
            if (settled) return;
            settled = true;
            wx.offWifiConnected(listener);
            clearTimeout(timer);
            that._cleanup = null;
        }

        function onSuccess() {
            done();
            wx.hideToast();
            that.setData({ isConnecting: false, buttonText: '点击连接' });
            wx.redirectTo({
                url: `/pages/success/success?ssid=${encodeURIComponent(that.data.ssid)}`,
            });
        }

        function onFail(reason) {
            done();
            that.setData({ isConnecting: false, buttonText: '点击连接' });
            goFail(that.data.ssid, reason);
        }

        // 监听真正的连接成功事件
        const listener = wx.onWifiConnected(function(res) {
            if (res.wifi && res.wifi.SSID === that.data.ssid) {
                onSuccess();
            }
        });

        // 超时（15 秒内未收到连接事件则失败）
        const timer = setTimeout(function() {
            onFail('连接超时，请检查密码是否正确');
        }, 15000);

        that._cleanup = function() {
            done();
            wx.hideToast();
            that.setData({ isConnecting: false, buttonText: '点击连接' });
        };

        wx.connectWifi({
            SSID: that.data.ssid,
            BSSID: that.data.bssid,
            password: that.data.password,
            success: function() {
                // API 调用成功，等待 onWifiConnected 事件
            },
            fail: function(res) {
                done();
                wx.hideToast();
                that.setData({ isConnecting: false, buttonText: '点击连接' });
                const msg = res.errMsg || '';
                if (msg.indexOf('cancel') !== -1 || msg.indexOf('approval') !== -1 || msg.indexOf('用户') !== -1) {
                    wx.showToast({ title: '已取消', icon: 'none', duration: 1500 });
                } else {
                    onFail('请检查名称和密码是否正确');
                }
            }
        });
    },
});
