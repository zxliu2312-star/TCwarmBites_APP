// pages/profile/index.js
const auth = require('../../utils/auth');
const app = getApp();

const EMPTY_USER = {
  id: '',
  name: '',
  motto: '',
  avatar: '',
  stats: {
    favorites: 0,
    likes: 0,
    cooks: 0
  }
};

Page({
  data: {
    isLogin: false,
    user: { ...EMPTY_USER }
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    // 每次回到页面都重新判断登录态
    this.checkLoginStatus();

    if (this.data.isLogin) {
      this.refreshUserStats();
    }
  },

  checkLoginStatus() {
    // 以本地是否存在 token + userInfo.id 为准，避免出现默认 demo 用户信息
    const token = auth.getToken();
    const user = auth.getUser();
    const userId = user && user.id != null ? String(user.id) : '';

    const isLogin = !!(token && userId);

    if (!isLogin) {
      this.setData({
        isLogin: false,
        user: { ...EMPTY_USER }
      });
      return;
    }

    this.setData({
      isLogin: true,
      user: {
        ...EMPTY_USER,
        id: userId,
        name: user.name || '',
        motto: user.motto || '',
        avatar: user.avatar || ''
      }
    });
  },

  refreshUserStats() {
    if (!this.data.isLogin) return;

    const userId = this.data.user.id;
    if (!userId) return;

    // 获取收藏数量
    wx.request({
      url: 'http://localhost:8080/api/favorite',
      method: 'GET',
      data: { userId },
      success: (res) => {
        if (res.data && res.data.success) {
          const favoriteIds = res.data.data || [];
          this.setData({
            'user.stats.favorites': Array.isArray(favoriteIds) ? favoriteIds.length : 0
          });
        }
      }
    });

    // 其他统计数据可以在这里添加
  },

  goToLogin() {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    let redirectUrl = `/${currentPage.route}`;

    // 添加当前页面参数
    if (currentPage.options) {
      const params = Object.entries(currentPage.options)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');
      if (params) {
        redirectUrl += `?${params}`;
      }
    }

    wx.navigateTo({
      url: `/pages/login/index?redirect=${encodeURIComponent(redirectUrl)}`
    });
  },

  goFavorites() {
    if (!auth.requireLogin()) return;
    wx.navigateTo({
      url: '/pages/favorites/index'
    });
  },

  copyUserId() {
    const id = this.data.user.id;
    if (!id) return;

    wx.setClipboardData({
      data: id,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'none'
        });
      }
    });
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          auth.logout();
          this.setData({
            isLogin: false,
            user: { ...EMPTY_USER }
          });
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  }
});
