// custom-tab-bar/index.js
Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: '/pages/index/index',
        text: '主页',
        iconPath: '/data/components/homePage.png',
        selectedIconPath: '/data/components/homePage.png'
      },
      {
        pagePath: '/pages/profile/index',
        text: '我的',
        iconPath: '/data/components/userPage.png',
        selectedIconPath: '/data/components/userPage.png'
      }
    ]
  },
  attached() {
  },
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset;
      const url = data.path;
      wx.switchTab({ url });
      this.setData({
        selected: data.index
      });
    },
    goToPublish() {
      wx.navigateTo({
        url: '/pages/publish/index'
      });
    }
  }
});

