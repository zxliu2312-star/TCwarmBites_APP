// utils/auth.js
// 统一登录态管理：未登录则跳转登录页，登录后回跳

const TOKEN_KEY = 'token';
const USER_KEY = 'userInfo';

function isLoggedIn() {
  const token = wx.getStorageSync(TOKEN_KEY);
  const user = wx.getStorageSync(USER_KEY);
  return !!(token && user);
}

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || '';
}

function getUser() {
  return wx.getStorageSync(USER_KEY) || null;
}

function getUserId() {
  const user = getUser();
  return user && user.id != null ? String(user.id) : '';
}

function buildCurrentPageFullPath() {
  const pages = getCurrentPages();
  const current = pages[pages.length - 1];
  if (!current) return '/pages/index/index';

  const route = current.route ? '/' + current.route : '/pages/index/index';
  const options = current.options || {};
  const qs = Object.keys(options)
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(options[k])}`)
    .join('&');
  return qs ? `${route}?${qs}` : route;
}

function requireLogin({ redirect } = {}) {
  if (isLoggedIn()) return true;

  const back = redirect || buildCurrentPageFullPath();
  wx.navigateTo({
    url: `/pages/login/index?redirect=${encodeURIComponent(back)}`
  });
  return false;
}

function logout() {
  wx.removeStorageSync(TOKEN_KEY);
  wx.removeStorageSync(USER_KEY);
}

module.exports = {
  isLoggedIn,
  getToken,
  getUser,
  getUserId,
  requireLogin,
  logout,
  TOKEN_KEY,
  USER_KEY
};

