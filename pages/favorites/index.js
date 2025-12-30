const api = require('../../utils/api');
const auth = require('../../utils/auth');

Page({
  data: {
    favorites: [],
    loading: false
  },

  onShow() {
    // 每次进入都刷新，确保和首页收藏状态一致
    this.loadFavorites();
  },

  loadFavorites() {
    this.setData({ loading: true });
    
    // 优先从后端获取，失败则使用本地存储
    wx.request({
      url: `${BASE_URL}/api/favorite`,
      method: 'GET',
      data: {
        userId: USER_ID
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          const ids = result.data || [];
          this.loadRecipesByIds(ids);
        } else {
          // 后端失败，使用本地存储
          this.loadFromLocal();
        }
      },
      fail: () => {
        // 网络错误，使用本地存储
        this.loadFromLocal();
      }
    });
  },

  loadFromLocal() {
    let ids = [];
    try {
      const v = wx.getStorageSync('favoriteIds');
      ids = Array.isArray(v) ? v : [];
    } catch (e) {
      ids = [];
    }
    this.loadRecipesByIds(ids);
  },

  loadRecipesByIds(ids) {
    // 从本地RECIPES和云数据库加载
    const localFavorites = ids
      .map((id) => RECIPES.find((r) => r.id === id))
      .filter(Boolean);

    // 尝试从云数据库加载用户上传的菜谱
    this.loadCloudRecipes(ids, localFavorites);
  },

  loadCloudRecipes(ids, localFavorites) {
    // 检查是否启用云开发
    if (!wx.cloud) {
      this.setData({ 
        favorites: localFavorites,
        loading: false 
      });
      return;
    }

    const db = wx.cloud.database();
    const _ = db.command;
    
    // 查询云数据库中的菜谱
    db.collection('recipes')
      .where({
        _id: _.in(ids.filter(id => !RECIPES.find(r => r.id === id)))
      })
      .get()
      .then(res => {
        const cloudRecipes = res.data || [];
        const allFavorites = [...localFavorites, ...cloudRecipes];
        this.setData({ 
          favorites: allFavorites,
          loading: false 
        });
      })
      .catch(err => {
        console.error('加载云数据失败', err);
        this.setData({ 
          favorites: localFavorites,
          loading: false 
        });
      });
  },

  openRecipe(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    // 跳转到详情页
    wx.navigateTo({ url: `/pages/detail/index?id=${id}` });
  },

  removeFavorite(e) {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    const that = this;
    wx.showModal({
      title: '确认取消',
      content: '确定要取消收藏吗？',
      success(res) {
        if (res.confirm) {
          that.doRemoveFavorite(id);
        }
      }
    });
  },

  doRemoveFavorite(id) {
    wx.request({
      url: `${BASE_URL}/api/favorite/toggle`,
      method: 'POST',
      data: {
        userId: USER_ID,
        recipeId: id
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          // 更新本地存储
          let ids = [];
          try {
            const v = wx.getStorageSync('favoriteIds');
            ids = Array.isArray(v) ? v : [];
          } catch (e) {
            ids = [];
          }
          const next = ids.filter((x) => x !== id);
          try {
            wx.setStorageSync('favoriteIds', next);
          } catch (e) {
            // ignore
          }

          this.loadFavorites();
          wx.showToast({ title: '已取消收藏', icon: 'success' });
        } else {
          wx.showToast({ title: '操作失败', icon: 'none' });
        }
      },
      fail: () => {
        // 网络错误，只更新本地
        let ids = [];
        try {
          const v = wx.getStorageSync('favoriteIds');
          ids = Array.isArray(v) ? v : [];
        } catch (e) {
          ids = [];
        }
        const next = ids.filter((x) => x !== id);
        try {
          wx.setStorageSync('favoriteIds', next);
        } catch (e) {
          // ignore
        }
        this.loadFavorites();
        wx.showToast({ title: '已取消收藏', icon: 'success' });
      }
    });
  }
});

