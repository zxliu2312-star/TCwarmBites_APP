// pages/publish/index.js
const BASE_URL = 'http://localhost:8080';
const USER_ID = 'demoUser001';

Page({
  data: {
    // 图片相关
    images: [],
    coverImage: '', // 封面图（第一张）
    
    // 基本信息
    title: '',
    story: '',
    
    // 用料
    ingredients: [],
    
    // 步骤
    steps: [],
    
    // UI状态
    currentIngredientName: '',
    currentIngredientAmount: '',
    currentStepIndex: 0,
    currentStepImage: '',
    currentStepDesc: '',
    publishing: false
  },

  onLoad() {
    // 初始化一个空的用料和步骤
    this.addIngredient();
    this.addStep();
  },

  // ========== 图片相关 ==========
  chooseImages() {
    const that = this;
    const maxCount = 5 - this.data.images.length;
    if (maxCount <= 0) {
      wx.showToast({
        title: '最多上传5张图片',
        icon: 'none'
      });
      return;
    }

    wx.chooseImage({
      count: maxCount,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFiles = res.tempFilePaths;
        that.uploadImages(tempFiles);
      }
    });
  },

  uploadImages(filePaths) {
    const that = this;
    let uploadedCount = 0;
    const newImages = [];

    filePaths.forEach((filePath, index) => {
      wx.uploadFile({
        url: `${BASE_URL}/api/upload/image`,
        filePath: filePath,
        name: 'file',
        success: (res) => {
          try {
            const result = JSON.parse(res.data);
            if (result.success) {
              newImages.push(result.data);
              uploadedCount++;
              
              if (uploadedCount === filePaths.length) {
                const allImages = [...that.data.images, ...newImages];
                that.setData({
                  images: allImages,
                  coverImage: allImages.length > 0 ? allImages[0] : ''
                });
                wx.showToast({
                  title: '上传成功',
                  icon: 'success'
                });
              }
            }
          } catch (e) {
            console.error('上传失败', e);
          }
        },
        fail: () => {
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
        }
      });
    });
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    
    this.setData({
      images: images,
      coverImage: images.length > 0 ? images[0] : ''
    });
  },

  // ========== 基本信息 ==========
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onStoryInput(e) {
    this.setData({ story: e.detail.value });
  },

  // ========== 用料相关 ==========
  onIngredientNameInput(e) {
    this.setData({ currentIngredientName: e.detail.value });
  },

  onIngredientAmountInput(e) {
    this.setData({ currentIngredientAmount: e.detail.value });
  },

  addIngredient() {
    const { currentIngredientName, currentIngredientAmount, ingredients } = this.data;
    
    if (!currentIngredientName.trim()) {
      wx.showToast({
        title: '请输入食材名称',
        icon: 'none'
      });
      return;
    }

    ingredients.push({
      name: currentIngredientName.trim(),
      amount: currentIngredientAmount.trim() || ''
    });

    this.setData({
      ingredients: ingredients,
      currentIngredientName: '',
      currentIngredientAmount: ''
    });
  },

  deleteIngredient(e) {
    const index = e.currentTarget.dataset.index;
    const ingredients = this.data.ingredients;
    ingredients.splice(index, 1);
    this.setData({ ingredients: ingredients });
  },

  // ========== 步骤相关 ==========
  addStep() {
    const steps = this.data.steps;
    steps.push({
      image: '',
      description: '',
      order: steps.length
    });
    this.setData({ steps: steps });
  },

  deleteStep(e) {
    const index = e.currentTarget.dataset.index;
    const steps = this.data.steps;
    steps.splice(index, 1);
    // 重新排序
    steps.forEach((step, i) => {
      step.order = i;
    });
    this.setData({ steps: steps });
  },

  chooseStepImage(e) {
    const index = e.currentTarget.dataset.index;
    const that = this;
    
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const filePath = res.tempFilePaths[0];
        wx.uploadFile({
          url: `${BASE_URL}/api/upload/image`,
          filePath: filePath,
          name: 'file',
          success: (res) => {
            try {
              const result = JSON.parse(res.data);
              if (result.success) {
                const steps = that.data.steps;
                steps[index].image = result.data;
                that.setData({ steps: steps });
              }
            } catch (e) {
              console.error('上传失败', e);
            }
          }
        });
      }
    });
  },

  onStepDescInput(e) {
    const index = e.currentTarget.dataset.index;
    const steps = this.data.steps;
    steps[index].description = e.detail.value;
    this.setData({ steps: steps });
  },

  // 调整步骤顺序
  moveStepUp(e) {
    const index = e.currentTarget.dataset.index;
    if (index === 0) return;
    
    const steps = this.data.steps;
    [steps[index], steps[index - 1]] = [steps[index - 1], steps[index]];
    steps.forEach((step, i) => {
      step.order = i;
    });
    this.setData({ steps: steps });
  },

  moveStepDown(e) {
    const index = e.currentTarget.dataset.index;
    const steps = this.data.steps;
    if (index === steps.length - 1) return;
    
    [steps[index], steps[index + 1]] = [steps[index + 1], steps[index]];
    steps.forEach((step, i) => {
      step.order = i;
    });
    this.setData({ steps: steps });
  },

  // ========== 发布 ==========
  publishRecipe() {
    const { images, coverImage, title, story, ingredients, steps } = this.data;

    // 验证
    if (!coverImage) {
      wx.showToast({
        title: '请至少上传一张图片',
        icon: 'none'
      });
      return;
    }

    if (!title.trim()) {
      wx.showToast({
        title: '请输入菜谱标题',
        icon: 'none'
      });
      return;
    }

    if (ingredients.length === 0) {
      wx.showToast({
        title: '请至少添加一个用料',
        icon: 'none'
      });
      return;
    }

    if (steps.length === 0 || steps.some(s => !s.description.trim())) {
      wx.showToast({
        title: '请完善所有步骤',
        icon: 'none'
      });
      return;
    }

    if (this.data.publishing) return;
    this.setData({ publishing: true });

    // 构建数据
    const recipeData = {
      id: 'user_' + Date.now(), // 生成唯一ID
      userId: USER_ID,
      title: title.trim(),
      story: story.trim(),
      coverImage: coverImage,
      image: coverImage, // 兼容字段
      images: images,
      ingredients: ingredients.map(ing => `${ing.name} ${ing.amount}`.trim()),
      steps: steps.map(s => s.description.trim()),
      category: '用户上传',
      time: '待定',
      likes: 0,
      tags: ['用户上传']
    };

    // 优先使用云开发，失败则使用后端API
    this.saveToCloud(recipeData);
  },

  // 保存到云开发
  saveToCloud(recipeData) {
    if (!wx.cloud) {
      // 云开发不可用，使用后端API
      this.saveToBackend(recipeData);
      return;
    }

    const db = wx.cloud.database();
    db.collection('recipes')
      .add({
        data: {
          ...recipeData,
          createTime: db.serverDate(),
          updateTime: db.serverDate()
        }
      })
      .then(() => {
        // 同时保存到本地存储作为备份
        this.saveToLocal(recipeData);
        
        wx.showToast({
          title: '发布成功',
          icon: 'success'
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
        this.setData({ publishing: false });
      })
      .catch(err => {
        console.error('云开发保存失败', err);
        // 降级到后端API
        this.saveToBackend(recipeData);
      });
  },

  // 保存到后端
  saveToBackend(recipeData) {
    wx.request({
      url: `${BASE_URL}/api/recipe/publish`,
      method: 'POST',
      data: recipeData,
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          // 同时保存到本地存储
          this.saveToLocal(recipeData);
          
          wx.showToast({
            title: '发布成功',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: result.message || '发布失败',
            icon: 'none'
          });
          this.setData({ publishing: false });
        }
      },
      fail: () => {
        // 后端也失败，只保存到本地
        this.saveToLocal(recipeData);
        wx.showToast({
          title: '已保存到本地',
          icon: 'none'
        });
        this.setData({ publishing: false });
      }
    });
  },

  // 保存到本地存储
  saveToLocal(recipeData) {
    try {
      const userRecipes = wx.getStorageSync('userRecipes') || [];
      userRecipes.push(recipeData);
      wx.setStorageSync('userRecipes', userRecipes);
    } catch (e) {
      console.error('本地存储失败', e);
    }
  }
});

