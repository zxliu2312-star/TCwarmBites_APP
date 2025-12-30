// utils/guard.js
// 页面级“随时检查登录”守卫：在 onShow / onLoad 调用即可

const auth = require('./auth');

function guardLogin({ redirect } = {}) {
  // 只要没有 user 数据（或 token），就认为未登录并跳登录
  if (auth.isLoggedIn()) return true;

  auth.requireLogin({ redirect });
  return false;
}

module.exports = {
  guardLogin
};

