const { colors } = require('../utils/theme');

Component({
    data: {
        selected: 0,
        color: colors.textMuted,
        selectedColor: colors.textPrimary,
        tabBarBg: colors.tabBarBg,
        tabBarBorder: colors.cardBorder,
        list: [
            {
                pagePath: '/pages/connect/connect',
                text: '海内存知己',
                iconPath: '/icons/connect_icon.png',
                selectedIconPath: '/icons/connect_icon_selected.png'
            },
            {
                pagePath: '/pages/about/about',
                text: '天涯若比邻',
                iconPath: '/icons/about_icon.png',
                selectedIconPath: '/icons/about_icon_selected.png'
            }
        ]
    },

    methods: {
        switchTab(e) {
            const { index, path } = e.currentTarget.dataset;
            wx.switchTab({ url: path });
        }
    }
});
