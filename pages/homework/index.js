// pages/homework/index.js
// 注意：微信小程序开发工具中，localhost可能无法访问
// 如果遇到网络错误，请将localhost改为本机IP地址，例如：http://192.168.1.100:8080
// 获取本机IP：Windows系统在命令行运行 ipconfig，查看IPv4地址
const BASE_URL = 'http://localhost:8080';
const USER_ID = 'demoUser001'; // TODO: 接入登录后替换为真实 userId

Page({
  data: {
    recipeId: '',
    recipeTitle: '',
    imageUrl: '',
    experience: '',
    uploading: false,
    submitting: false,
    canSubmit: false
  },

  onLoad(options) {
    const { id, title } = options || {};
    if (id) {
      this.setData({
        recipeId: id,
        recipeTitle: title || '交作业'
      }, () => {
        this.updateCanSubmit();
      });
      wx.setNavigationBarTitle({ title: '交作业' });
    }
  },

  // 统一计算是否可提交（工程化：集中维护规则）
  updateCanSubmit() {
    const expOk = (this.data.experience || '').trim().length > 0;
    const recipeOk = !!this.data.recipeId;
    const canSubmit = expOk && recipeOk && !this.data.uploading && !this.data.submitting;
    this.setData({ canSubmit });
  },

  // 选择图片
  chooseImage() {
    const that = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFilePath = res.tempFilePaths[0];
        that.uploadImage(tempFilePath);
      }
    });
  },

  // 上传图片
  uploadImage(filePath) {
    this.setData({ uploading: true }, () => this.updateCanSubmit());
    
    wx.uploadFile({
      url: `${BASE_URL}/api/upload/image`,
      filePath: filePath,
      name: 'file',
      header: {
        'Content-Type': 'multipart/form-data'
      },
      success: (res) => {
        try {
          const result = JSON.parse(res.data);
          if (result.success) {
            // 如果是相对路径，需要拼接完整URL
            let imageUrl = result.data;
            if (imageUrl.startsWith('/')) {
              imageUrl = BASE_URL + imageUrl;
            }
            this.setData({
              imageUrl: imageUrl,
              uploading: false
            }, () => this.updateCanSubmit());
            wx.showToast({
              title: '上传成功',
              icon: 'success'
            });
          } else {
            wx.showToast({
              title: result.message || '上传失败',
              icon: 'none',
              duration: 2000
            });
            this.setData({ uploading: false }, () => this.updateCanSubmit());
          }
        } catch (e) {
          console.error('解析响应失败:', e, res.data);
          wx.showToast({
            title: '上传失败：' + (e.message || '解析响应失败'),
            icon: 'none',
            duration: 2000
          });
          this.setData({ uploading: false }, () => this.updateCanSubmit());
        }
      },
      fail: (err) => {
        console.error('上传失败:', err);
        let errorMsg = '网络错误';
        if (err.errMsg) {
          if (err.errMsg.includes('timeout')) {
            errorMsg = '上传超时，请检查网络';
          } else if (err.errMsg.includes('fail')) {
            errorMsg = '连接失败，请检查服务器地址';
          }
        }
        wx.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 2000
        });
        this.setData({ uploading: false }, () => this.updateCanSubmit());
      }
    });
  },

  // 输入心得
  onExperienceInput(e) {
    this.setData({ experience: e.detail.value }, () => this.updateCanSubmit());
  },

  // 提交作业
  submitHomework() {
    const { recipeId, imageUrl, experience } = this.data;
    
    if (!experience.trim()) {
      wx.showToast({
        title: '请输入心得',
        icon: 'none'
      });
      return;
    }

    if (this.data.submitting || !this.data.canSubmit) return;
    this.setData({ submitting: true }, () => this.updateCanSubmit());

    wx.request({
      url: `${BASE_URL}/api/homework/submit`,
      method: 'POST',
      data: {
        recipeId: recipeId,
        userId: USER_ID,
        imageUrl: imageUrl || '',
        experience: experience
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          wx.showToast({
            title: '提交成功',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: result.message || '提交失败',
            icon: 'none'
          });
        }
        this.setData({ submitting: false }, () => this.updateCanSubmit());
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        this.setData({ submitting: false }, () => this.updateCanSubmit());
      }
    });
  }
});

