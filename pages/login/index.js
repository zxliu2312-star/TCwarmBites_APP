// pages/login/index.js
const api = require('../../utils/api');
const auth = require('../../utils/auth');

Page({
  data: {
    username: '',
    password: '',
    redirect: ''
  },

  onLoad(options) {
    this.setData({ redirect: options.redirect ? decodeURIComponent(options.redirect) : '' });
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  doLogin() {
    const username = (this.data.username || '').trim();
    const password = (this.data.password || '').trim();
    if (!username || !password) {
      wx.showToast({ title: '请输入用户名和密码', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '登录中...', mask: true });

    // 后端目前还没有 /api/user/login，这里先占位。
    // 我下一步会在后端补齐登录接口 + token。
    api.request({
      url: '/api/user/login',
      method: 'POST',
      data: { username, password }
    }).then((data) => {
      wx.hideLoading();

      // 约定 data = { token, user }
      const token = data && data.token ? data.token : '';
      const user = data && data.user ? data.user : null;

      if (!token || !user) {
        wx.showToast({ title: '登录返回数据异常', icon: 'none' });
        return;
      }

      wx.setStorageSync(auth.TOKEN_KEY, token);
      wx.setStorageSync(auth.USER_KEY, user);

      const back = this.data.redirect || '/pages/index/index';

      // 如果是 tab 页，优先 switchTab
      if (back.startsWith('/pages/index/index') || back.startsWith('/pages/profile/index')) {
        wx.reLaunch({ url: back });
      } else {
        wx.redirectTo({ url: back });
      }

    }).catch((err) => {
      wx.hideLoading();
      console.error(err);
    });
  }
});

