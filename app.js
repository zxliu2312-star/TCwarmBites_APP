// app.js
App({
  onLaunch() {
    // 初始化云开发
    this.initCloud();
    
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
        if (res.code) {
          // 可以在这里调用后端接口获取用户信息
        }
      }
    })
  },

  // 初始化云开发
  initCloud() {
    if (!wx.cloud) {
      console.warn('请使用 2.2.3 或以上的基础库以使用云能力，当前将使用本地存储');
      return;
    }

    try {
      // 注意：这里需要替换为你的云开发环境ID
      // 在微信开发者工具中：云开发 -> 设置 -> 环境ID
      // 或者在 project.config.json 中配置
      wx.cloud.init({
        // env: 'your-env-id', // 云开发环境ID，需要替换
        // 如果不指定env，会使用默认环境
        traceUser: true, // 是否在将用户访问记录到用户管理中
      });

      console.log('云开发初始化成功');
      
      // 延迟测试连接，避免初始化未完成
      setTimeout(() => {
        this.testCloudConnection();
      }, 1000);
    } catch (err) {
      console.error('云开发初始化失败', err);
    }
  },

  // 测试云开发连接
  testCloudConnection() {
    if (!wx.cloud) {
      console.log('云开发不可用，将使用本地存储');
      return;
    }
    
    try {
      const db = wx.cloud.database();
      // 尝试查询一个不存在的集合来测试连接
      db.collection('recipes')
        .limit(1)
        .get()
        .then(() => {
          console.log('云开发连接成功');
        })
        .catch(err => {
          console.error('云开发连接失败:', err);
          // 不弹出错误提示，静默失败，使用本地存储
          if (err.errMsg && err.errMsg.includes('system error')) {
            console.warn('云开发系统错误，请检查：1. 是否已开通云开发 2. 环境ID是否正确 3. 数据库集合是否已创建');
          }
        });
    } catch (err) {
      console.error('云开发测试异常', err);
    }
  },

  globalData: {
    userInfo: null,
    userId: 'demoUser001' // 临时用户ID，实际应从登录获取
  }
})

