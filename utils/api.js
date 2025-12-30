// utils/api.js
// 统一API请求封装

const BASE_URL = 'http://localhost:8080'; // TODO: 根据实际部署地址修改

const auth = require('./auth');

/**
 * 统一请求方法
 */
function request(options) {
  const { url, method = 'GET', data = {}, success, fail, complete } = options;
  
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        ...(auth.getToken() ? { 'Authorization': 'Bearer ' + auth.getToken() } : {})
      },
      success: (res) => {
        const body = res.data || {};
        if (body.success) {
          success && success(body.data);
          resolve(body.data);
        } else {
          wx.showToast({
            title: body.message || '请求失败',
            icon: 'none'
          });
          fail && fail(body);
          reject(body);
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        fail && fail(err);
        reject(err);
      },
      complete
    });
  });
}

/**
 * 上传文件
 */
function uploadFile(options) {
  const { url, filePath, name = 'file', formData = {}, success, fail } = options;
  
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: BASE_URL + url,
      filePath,
      name,
      formData,
      success: (res) => {
        try {
          const result = JSON.parse(res.data);
          if (result.success) {
            success && success(result.data);
            resolve(result.data);
          } else {
            wx.showToast({
              title: result.message || '上传失败',
              icon: 'none'
            });
            fail && fail(result);
            reject(result);
          }
        } catch (e) {
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
          fail && fail(e);
          reject(e);
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        fail && fail(err);
        reject(err);
      }
    });
  });
}

module.exports = {
  BASE_URL,
  request,
  uploadFile
};

