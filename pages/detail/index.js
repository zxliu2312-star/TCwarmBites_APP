// pages/detail/index.js
const api = require('../../utils/api');
const auth = require('../../utils/auth');
const guard = require('../../utils/guard');

Page({
  data: {
    recipe: null,
    currentImageIndex: 0,
    isFollowing: false,
    isFavorited: false,
    favoriteCount: 0,
    commentCount: 0,
    homeworkCount: 0,
    homeworks: [],
    comments: [],
    loadingHomeworks: false,
    loadingComments: false,
    homeworkPage: 0,
    commentPage: 0,
    hasMoreHomeworks: true,
    hasMoreComments: true
  },

  onLoad(options) {
    const { id } = options || {};

    // 详情页不强制登录，但会在关键操作时强制登录
    this.recipeId = id;

    // 从后端加载菜谱详情（不再使用静态RECIPES）
    api.request({
      url: '/api/recipe/detail',
      method: 'GET',
      data: { id: Number(id) }
    }).then((r) => {
      const recipe = this.mapBackendRecipe(r);
      if (!recipe) return;

      // 生成多张图片（如果后端没有多图，就用封面图占位）
      const images = this.generateImages(recipe);
      const parsedIngredients = (recipe.ingredients || []).map(item => this.parseIngredient(item));

      const recipeWithImages = {
        ...recipe,
        images: images && images.length > 0 ? images : [recipe.image || '']
      };

      this.setData({ recipe: recipeWithImages, parsedIngredients });
      wx.setNavigationBarTitle({ title: recipe.title || '菜谱详情' });

      this.loadHomeworks();
      this.loadComments();
      this.checkFavorite();

    }).catch((err) => {
      console.error('加载菜谱详情失败', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    });

  },

  mapBackendRecipe(r) {
    if (!r) return null;
    const tags = Array.isArray(r.tags) ? r.tags : [];
    const category = tags.length > 0 ? tags[0] : '推荐';

    // ingredients/steps 为 JSON 字符串
    let ingredients = [];
    try {
      const obj = typeof r.ingredients === 'string' ? JSON.parse(r.ingredients) : r.ingredients;
      ingredients = (obj && obj.ingredients) ? obj.ingredients.map(x => `${x.name || ''} ${x.amount || ''}`.trim()) : [];
    } catch (e) {
      ingredients = [];
    }

    let steps = [];
    try {
      const obj = typeof r.steps === 'string' ? JSON.parse(r.steps) : r.steps;
      steps = (obj && obj.steps) ? obj.steps.map(x => x.description || '').filter(Boolean) : [];
    } catch (e) {
      steps = [];
    }

    return {
      id: String(r.id),
      title: r.name,
      image: r.image,
      likes: r.likeCount || 0,
      likeCount: r.likeCount || 0,
      favoriteCount: r.favoriteCount || 0,
      tags,
      category,
      ingredients,
      steps
    };
  }

  // 原来的静态RECIPES逻辑已删除
  // if (recipe) {"
      // 生成多张图片（模拟，实际可以从后端获取）
      const images = this.generateImages(recipe);
      // 解析用料
      const parsedIngredients = recipe.ingredients.map(item => this.parseIngredient(item));
      // 确保图片数组不为空
      const recipeWithImages = {
        ...recipe,
        images: images && images.length > 0 ? images : [recipe.image || '']
      };
      this.setData({
        recipe: recipeWithImages,
        parsedIngredients
      });
      wx.setNavigationBarTitle({ title: recipe.title || '菜谱详情' });
      this.loadHomeworks();
      this.loadHomeworkCount();
      this.loadComments();
      this.checkFavorite();
    }
  },

  // 生成多张图片（模拟数据）
  generateImages(recipe) {
    // 实际项目中，图片应该从后端获取
    // 这里用同一张图片模拟多张
    if (!recipe || !recipe.image) {
      return [];
    }
    return [recipe.image, recipe.image, recipe.image];
  },

  // 图片轮播切换
  onImageChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    });
  },

  // 关注/取消关注
  toggleFollow() {
    this.setData({
      isFollowing: !this.data.isFollowing
    });
    wx.showToast({
      title: this.data.isFollowing ? '已关注' : '已取消关注',
      icon: 'none'
    });
  },

  // 检查是否已收藏
  checkFavorite() {
    // 未登录不检查收藏
    if (!auth.isLoggedIn()) {
      this.setData({ isFavorited: false });
      return;
    }

    api.request({
      url: '/api/favorite',
      method: 'GET',
      data: { userId: auth.getUserId() }
    }).then((favoriteIds) => {
      const ids = Array.isArray(favoriteIds) ? favoriteIds.map(String) : [];
      const isFavorited = ids.includes(this.recipeId);
      this.setData({ 
        isFavorited,
        favoriteCount: ids.length
      });
    }).catch(() => {
      this.setData({ isFavorited: false });
    });
  },

  // 切换收藏（关键操作：随时检查登录）
  toggleFavorite() {
    if (!auth.requireLogin()) return;

    const { recipe } = this.data;
    if (!recipe) return;

    wx.showLoading({ title: '操作中...', mask: true });

    api.request({
      url: '/api/favorite/toggle',
      method: 'POST',
      data: {
        userId: auth.getUserId(),
        recipeId: Number(recipe.id)
      }
    }).then((msg) => {
      wx.hideLoading();
      wx.showToast({ title: msg || '操作成功', icon: 'none' });
      this.checkFavorite();
    }).catch(() => {
      wx.hideLoading();
    });
  },

  // 开始做菜
  startCook() {
    const { recipe } = this.data;
    if (recipe) {
      wx.navigateTo({
        url: `/pages/steps/index?id=${recipe.id}`
      });
    }
  },

  // 加载作业列表
  loadHomeworks() {
    if (this.data.loadingHomeworks || !this.data.hasMoreHomeworks) return;
    
    this.setData({ loadingHomeworks: true });
    
    wx.request({
      url: `${BASE_URL}/api/homework/list`,
      method: 'GET',
      data: {
        recipeId: this.data.recipe.id,
        page: this.data.homeworkPage,
        size: 5
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          const newHomeworks = result.data.content || [];
          const hasMore = !result.data.last;
          const totalElements = result.data.totalElements || 0;
          
          this.setData({
            homeworks: [...this.data.homeworks, ...newHomeworks],
            homeworkPage: this.data.homeworkPage + 1,
            hasMoreHomeworks: hasMore,
            loadingHomeworks: false,
            homeworkCount: totalElements
          });
        } else {
          this.setData({ loadingHomeworks: false });
        }
      },
      fail: () => {
        this.setData({ loadingHomeworks: false });
      }
    });
  },

  // 加载评论列表
  loadComments() {
    if (this.data.loadingComments || !this.data.hasMoreComments) return;
    
    this.setData({ loadingComments: true });
    
    wx.request({
      url: `${BASE_URL}/api/comment/list`,
      method: 'GET',
      data: {
        recipeId: this.data.recipe.id,
        page: this.data.commentPage,
        size: 10
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          const newComments = result.data.content || [];
          const hasMore = !result.data.last;
          // 获取评论总数，如果没有totalElements，则使用当前加载的评论数
          const totalComments = result.data.totalElements !== undefined 
            ? result.data.totalElements 
            : (this.data.comments.length + newComments.length);
          
          this.setData({
            comments: [...this.data.comments, ...newComments],
            commentPage: this.data.commentPage + 1,
            hasMoreComments: hasMore,
            loadingComments: false,
            commentCount: totalComments
          });
        } else {
          this.setData({ loadingComments: false });
        }
      },
      fail: () => {
        this.setData({ loadingComments: false });
      }
    });
  },

  // 跳转到评论区
  goToComment() {
    const { recipe } = this.data;
    if (recipe) {
      wx.navigateTo({
        url: `/pages/comment/index?id=${recipe.id}&title=${recipe.title}`
      });
    }
  },

  // 跳转到交作业
  goToHomework() {
    const { recipe } = this.data;
    if (recipe) {
      wx.navigateTo({
        url: `/pages/homework/index?id=${recipe.id}&title=${recipe.title}`
      });
    }
  },

  // 跳转到作业列表
  goToHomeworkList() {
    const { recipe } = this.data;
    if (recipe) {
      wx.navigateTo({
        url: `/pages/homework/list?id=${recipe.id}&title=${recipe.title}`
      });
    }
  },

  // 加载作业总数（从列表接口获取）
  loadHomeworkCount() {
    // 总数会从loadHomeworks接口的totalElements获取
  },

  // 跳转到发布菜谱
  goToPublish() {
    wx.navigateTo({
      url: '/pages/publish/index'
    });
  },

  // 格式化时间
  formatTime(dateTime) {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 解析用料和用量
  parseIngredient(ingredient) {
    // 格式：食材 用量，例如 "猪肋排 500g"
    const parts = ingredient.split(/\s+/);
    if (parts.length >= 2) {
      return {
        name: parts[0],
        amount: parts.slice(1).join(' ')
      };
    }
    return {
      name: ingredient,
      amount: ''
    };
  }
});

