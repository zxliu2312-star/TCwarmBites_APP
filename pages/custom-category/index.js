// pages/custom-category/index.js
const BASE_URL = 'http://localhost:8080';
const USER_ID = 'demoUser001';

Page({
  data: {
    customCategories: [],
    newCategory: '',
    editingIndex: -1,
    editingName: ''
  },

  onLoad() {
    this.loadCustomCategories();
  },

  // 加载自定义分类
  loadCustomCategories() {
    // 从本地存储加载
    try {
      const customCats = wx.getStorageSync('customCategories') || [];
      this.setData({ customCategories: customCats });
    } catch (e) {
      console.error('加载失败', e);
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
            try {
              wx.setStorageSync('customCategories', customCats);
            } catch (e) {}
          }
        })
        .catch(err => {
          console.log('云开发加载失败', err);
        });
    }
  },

  // 输入新分类
  onNewCategoryInput(e) {
    this.setData({ newCategory: e.detail.value });
  },

  // 添加分类
  addCategory() {
    const { newCategory, customCategories } = this.data;
    const category = (newCategory || '').trim();

    if (!category) {
      wx.showToast({
        title: '请输入分类名称',
        icon: 'none'
      });
      return;
    }

    if (customCategories.includes(category)) {
      wx.showToast({
        title: '分类已存在',
        icon: 'none'
      });
      return;
    }

    const newCategories = [...customCategories, category];
    this.saveCategories(newCategories);
    this.setData({
      customCategories: newCategories,
      newCategory: ''
    });
  },

  // 开始编辑
  startEdit(e) {
    const index = e.currentTarget.dataset.index;
    const category = this.data.customCategories[index];
    this.setData({
      editingIndex: index,
      editingName: category
    });
  },

  // 编辑输入
  onEditInput(e) {
    this.setData({ editingName: e.detail.value });
  },

  // 保存编辑
  saveEdit() {
    const { editingIndex, editingName, customCategories } = this.data;
    const category = (editingName || '').trim();

    if (!category) {
      wx.showToast({
        title: '分类名称不能为空',
        icon: 'none'
      });
      return;
    }

    if (customCategories.includes(category) && customCategories[editingIndex] !== category) {
      wx.showToast({
        title: '分类已存在',
        icon: 'none'
      });
      return;
    }

    const newCategories = [...customCategories];
    newCategories[editingIndex] = category;
    this.saveCategories(newCategories);
    this.setData({
      customCategories: newCategories,
      editingIndex: -1,
      editingName: ''
    });
  },

  // 取消编辑
  cancelEdit() {
    this.setData({
      editingIndex: -1,
      editingName: ''
    });
  },

  // 删除分类
  deleteCategory(e) {
    const index = e.currentTarget.dataset.index;
    const category = this.data.customCategories[index];
    const that = this;

    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${category}"分类吗？`,
      success(res) {
        if (res.confirm) {
          const newCategories = that.data.customCategories.filter((_, i) => i !== index);
          that.saveCategories(newCategories);
          that.setData({ customCategories: newCategories });
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  // 保存分类到云开发和本地存储
  saveCategories(categories) {
    // 保存到本地存储
    try {
      wx.setStorageSync('customCategories', categories);
    } catch (e) {
      console.error('本地存储失败', e);
    }

    // 保存到云开发
    if (wx.cloud) {
      const db = wx.cloud.database();
      db.collection('userCategories')
        .where({
          userId: USER_ID
        })
        .get()
        .then(res => {
          if (res.data && res.data.length > 0) {
            // 更新现有记录
            db.collection('userCategories')
              .doc(res.data[0]._id)
              .update({
                data: {
                  categories: categories,
                  updateTime: db.serverDate()
                }
              });
          } else {
            // 创建新记录
            db.collection('userCategories')
              .add({
                data: {
                  userId: USER_ID,
                  categories: categories,
                  createTime: db.serverDate(),
                  updateTime: db.serverDate()
                }
              });
          }
        })
        .catch(err => {
          console.log('云开发保存失败', err);
        });
    }
  }
});

