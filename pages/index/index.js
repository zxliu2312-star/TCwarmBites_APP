// index.js
const { CATEGORIES } = require('../../data/recipes');
const api = require('../../utils/api');
const auth = require('../../utils/auth');

Page({
  data: {
    categories: [],
    customCategories: [], // 用户自定义分类
    allCategories: [], // 所有分类（包括自定义）

    // 数据
    recipes: [],
    filteredRecipes: [],
    leftColumnRecipes: [],
    rightColumnRecipes: [],

    // 筛选
    selectedCategory: '推荐',
    searchQuery: '',

    // 收藏（⭐）
    favoriteIds: [],

    // 喜欢（❤️）- 仅前端演示用，不做存储
    likedIds: [],


    // 点赞动画标记：用于重复触发 CSS 动画
    likeAnimId: '',


    // 状态：为后端/分页预留
    loading: false,
    errorMsg: '',
    pageSize: 10,
    hasMore: true
  },

  onLoad() {
    this.loadCustomCategories();
    this.initRecipes();
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      });
    }
  },

  onShow() {
    // 从自定义分类页面返回时刷新分类列表
    this.loadCustomCategories();
  },

  // 加载用户自定义分类
  loadCustomCategories() {
    // 从本地存储加载
    try {
      const customCats = wx.getStorageSync('customCategories') || [];
      this.setData({ customCategories: customCats });
      this.updateAllCategories();
    } catch (e) {
      console.error('加载自定义分类失败', e);
    }

    // 尝试从云开发加载
    if (wx.cloud) {
      const db = wx.cloud.database();
      db.collection('userCategories')
        .where({
          userId: USER_ID
        })
        .get()
        .then(res => {
          if (res.data && res.data.length > 0) {
            const customCats = res.data[0].categories || [];
            this.setData({ customCategories: customCats });
            // 同步到本地存储
            try {
              wx.setStorageSync('customCategories', customCats);
            } catch (e) {}
            this.updateAllCategories();
          }
        })
        .catch(err => {
          console.log('云开发加载失败，使用本地存储', err);
        });
    }
  },

  // 更新所有分类列表
  updateAllCategories() {
    const { customCategories } = this.data;
    const allCats = [...CATEGORIES, ...customCategories, '更多'];
    this.setData({ 
      allCategories: allCats,
      categories: allCats
    });
  },

  onUnload() {
    if (this._searchDebounceTimer) {
      clearTimeout(this._searchDebounceTimer);
      this._searchDebounceTimer = null;
    }
  },

  initRecipes() {
    // 初始加载：从后端拉取（不再使用前端写死数据）
    this.fetchRecipesFromServer({ reset: true });
  },

  fetchRecipesFromServer({ reset } = {}) {
    if (this.data.loading) return;

    const { pageSize } = this.data;
    const page = reset ? 0 : (this.data.page || 0);

    // 后端搜索接口：/api/recipe/search
    // 这里默认不传 name/tags，先取最新
    this.setData({ loading: true, errorMsg: '' });

    api.request({
      url: '/api/recipe/search',
      method: 'GET',
      data: {
        page,
        size: pageSize
      }
    }).then((pageData) => {
      const content = (pageData && pageData.content) ? pageData.content : [];
      const mapped = this.mapBackendRecipes(content);
      const recipesWithHeight = this.attachStableCardHeight(mapped);

      const nextRecipes = reset ? recipesWithHeight : [...(this.data.recipes || []), ...recipesWithHeight];
      const hasMore = pageData ? !pageData.last : false;

      this.setData({
        recipes: nextRecipes,
        hasMore,
        page: page + 1,
        loading: false
      }, () => {
        this.filterRecipes();
        this.fetchFavoritesFromServer();
      });
    }).catch((err) => {
      console.error('加载菜谱失败', err);
      this.setData({ loading: false, errorMsg: '加载失败' });
    });
  },

  // 后端 RecipeDTO -> 前端页面使用的字段结构
  mapBackendRecipes(list) {
    return (list || []).map((r) => {
      // 兼容后端字段：name/image/likeCount/favoriteCount/tags/ingredients/steps
      // 页面原先用 title/category/likes 等
      const tags = Array.isArray(r.tags) ? r.tags : [];
      const category = tags.length > 0 ? tags[0] : '推荐';

      return {
        id: String(r.id),
        title: r.name,
        image: r.image,
        likes: r.likeCount || 0,
        likeCount: r.likeCount || 0,
        favoriteCount: r.favoriteCount || 0,
        tags,
        category,
        description: r.description || '',
        ingredients: this.safeParseIngredients(r.ingredients),
        steps: this.safeParseSteps(r.steps)
      };
    });
  },

  safeParseIngredients(ingredientsText) {
    // 后端存的是 JSON 字符串：{"ingredients":[{"name":"xx","amount":"yy"}]}
    if (!ingredientsText) return [];
    try {
      const obj = typeof ingredientsText === 'string' ? JSON.parse(ingredientsText) : ingredientsText;
      const arr = (obj && obj.ingredients) ? obj.ingredients : [];
      // 转回 "食材 用量" 形式，复用你原来的 parseIngredient
      return arr.map(x => `${x.name || ''} ${x.amount || ''}`.trim());
    } catch (e) {
      return [];
    }
  },

  safeParseSteps(stepsText) {
    if (!stepsText) return [];
    try {
      const obj = typeof stepsText === 'string' ? JSON.parse(stepsText) : stepsText;
      const arr = (obj && obj.steps) ? obj.steps : [];
      return arr.map(x => x.description || '').filter(Boolean);
    } catch (e) {
      return [];
    }
  },

  // 根据 recipe.id 生成可复现的伪随机高度（避免每次进入瀑布流“抖动/变化”）
  // 同时为“点赞量/收藏量”提供可演示的假数据字段：likeCount / favoriteCount
  attachStableCardHeight(list) {
    return (list || []).map((r) => {
      const seed = this.hashStringToInt(r.id || r.title || '');

      const bucket = seed % 3;
      let baseMin = 240;
      let baseMax = 420;
      if (bucket === 0) {
        baseMax = 300;
      } else if (bucket === 1) {
        baseMin = 280;
        baseMax = 360;
      } else {
        baseMin = 320;
      }
      const range = baseMax - baseMin + 1;
      const cardHeight = baseMin + (seed % range);

      const likeCount = (r.likes != null ? r.likes : 0);
      const favoriteCount = 20 + (seed % 300);

      return {
        ...r,
        cardHeight,
        likeCount,
        favoriteCount
      };
    });
  },

  // 简单字符串 hash（确定性），用于伪随机
  hashStringToInt(str) {
    const s = String(str);
    let hash = 2166136261;
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  },

  // ====== 从后端获取当前用户的收藏列表 ======
  fetchFavoritesFromServer() {
    // 未登录：不允许收藏，收藏状态直接置空
    if (!auth.isLoggedIn()) {
      this.setData({ favoriteIds: [] }, () => this.filterRecipes());
      return;
    }

    const userId = auth.getUserId();
    api.request({
      url: '/api/favorite',
      method: 'GET',
      data: { userId }
    }).then((favoriteIds) => {
      const ids = Array.isArray(favoriteIds) ? favoriteIds.map(String) : [];
      this.setFavoriteIds(ids);
      this.setData({ favoriteIds: ids }, () => this.filterRecipes());
    }).catch(() => {
      // 失败也不要 fallback 本地，统一以“后端为准”
      this.setData({ favoriteIds: [] }, () => this.filterRecipes());
    });
  },

  onSearchInput(e) {
    const value = e.detail.value;
    this.setData({ searchQuery: value });

    if (this._searchDebounceTimer) clearTimeout(this._searchDebounceTimer);
    this._searchDebounceTimer = setTimeout(() => {
      this.filterRecipes();
    }, 300);
  },

  selectCategory(e) {
    const category = e.currentTarget.dataset.cat;
    if (category === '更多') {
      // 跳转到自定义分类页面
      wx.navigateTo({
        url: '/pages/custom-category/index'
      });
      return;
    }
    this.setData({ selectedCategory: category }, () => this.filterRecipes());
  },

  filterRecipes() {
    const { recipes, selectedCategory, searchQuery, favoriteIds, likedIds } = this.data;
    const keyword = (searchQuery || '').trim();

    const filtered = recipes
      .filter((item) => {
        const matchCategory =
          selectedCategory === '推荐' ||
          item.category === selectedCategory ||
          (item.tags && item.tags.includes(selectedCategory));
        const matchSearch =
          !keyword ||
          item.title.includes(keyword) ||
          (item.tags || []).some((t) => t.includes(keyword));
        return matchCategory && matchSearch;
      })
      .map((item) => ({
        ...item,
        isFav: favoriteIds.includes(item.id),
        isLiked: likedIds.includes(item.id)
      }));

    const { left, right } = this.distributeToColumns(filtered);

    this.setData({
      filteredRecipes: filtered,
      leftColumnRecipes: left,
      rightColumnRecipes: right
    });
  },

  distributeToColumns(list) {
    const left = [];
    const right = [];
    let leftHeight = 0;
    let rightHeight = 0;

    list.forEach((item) => {
      const h = item.cardHeight || 320;
      if (leftHeight <= rightHeight) {
        left.push(item);
        leftHeight += h;
      } else {
        right.push(item);
        rightHeight += h;
      }
    });

    return { left, right };
  },

  openRecipe(e) {
    const id = e.currentTarget.dataset.id;
    const recipe = this.data.recipes.find((r) => r.id === id);
    if (!recipe) return;

    // 直接跳转到详情页
    wx.navigateTo({
      url: `/pages/detail/index?id=${id}`
    });
  },

  // ===== 收藏：现在以后端为准，本地仅做缓存 =====
  getFavoriteIds() {
    try {
      const ids = wx.getStorageSync('favoriteIds');
      return Array.isArray(ids) ? ids : [];
    } catch (e) {
      return [];
    }
  },

  setFavoriteIds(ids) {
    try {
      wx.setStorageSync('favoriteIds', ids);
    } catch (e) {
      // ignore
    }
  },

  // 调用后端收藏/取消收藏
  toggleFavorite(e) {
    e?.stopPropagation?.();

    if (!auth.requireLogin()) return;

    const id = e.currentTarget.dataset.id;
    if (!id) return;

    const userId = auth.getUserId();

    wx.showLoading({ title: '操作中...', mask: true });
    api.request({
      url: '/api/favorite/toggle',
      method: 'POST',
      data: {
        userId,
        recipeId: Number(id)
      }
    }).then((msg) => {
      wx.hideLoading();

      // 操作后以“后端为准”重新拉取收藏列表
      this.fetchFavoritesFromServer();

      wx.showToast({
        title: msg || '操作成功',
        icon: 'none'
      });
    }).catch(() => {
      wx.hideLoading();
    });
  },

  // 点赞（❤️）- 使用后端
  toggleLike(e) {
    e?.stopPropagation?.();

    if (!auth.requireLogin()) return;

    const id = e.currentTarget.dataset.id;
    if (!id) return;

    // 触发一次“点赞动画”，保证每次点击都能重复播放
    this.setData({ likeAnimId: id });
    setTimeout(() => {
      this.setData({ likeAnimId: '' });
    }, 300);

    wx.showLoading({ title: '操作中...', mask: true });

    api.request({
      url: '/api/recipe/like',
      method: 'POST',
      data: { recipeId: Number(id) }
    }).then((updatedRecipe) => {
      wx.hideLoading();

      // 以返回的 likeCount 为准刷新当前列表对应项
      const nextRecipes = (this.data.recipes || []).map(r => {
        if (String(r.id) !== String(id)) return r;
        return {
          ...r,
          likeCount: updatedRecipe.likeCount,
          likes: updatedRecipe.likeCount
        };
      });

      this.setData({ recipes: nextRecipes }, () => this.filterRecipes());
    }).catch(() => {
      wx.hideLoading();
    });
  },


  noop() {
    // 占位，阻止遮罩滑动穿透
  }
});
