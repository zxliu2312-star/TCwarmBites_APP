// utils/cloud.js
// 云开发工具类

/**
 * 检查云开发是否可用
 */
function isCloudAvailable() {
  return wx.cloud && typeof wx.cloud.database === 'function';
}

/**
 * 获取数据库实例
 */
function getDB() {
  if (!isCloudAvailable()) {
    throw new Error('云开发未初始化');
  }
  return wx.cloud.database();
}

/**
 * 保存用户上传的菜谱
 */
function saveUserRecipe(recipe) {
  if (!isCloudAvailable()) {
    // 降级到本地存储
    return saveToLocal('userRecipes', recipe);
  }

  const db = getDB();
  return db.collection('recipes').add({
    data: {
      ...recipe,
      userId: getApp().globalData.userId,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    }
  });
}

/**
 * 获取用户上传的菜谱
 */
function getUserRecipes(userId) {
  if (!isCloudAvailable()) {
    return getFromLocal('userRecipes');
  }

  const db = getDB();
  return db.collection('recipes')
    .where({
      userId: userId
    })
    .orderBy('createTime', 'desc')
    .get();
}

/**
 * 保存收藏的菜谱ID
 */
function saveFavorite(recipeId) {
  if (!isCloudAvailable()) {
    return saveToLocal('favorites', recipeId);
  }

  const db = getDB();
  const userId = getApp().globalData.userId;
  
  return db.collection('favorites').add({
    data: {
      userId: userId,
      recipeId: recipeId,
      createTime: db.serverDate()
    }
  });
}

/**
 * 获取收藏的菜谱ID列表
 */
function getFavorites(userId) {
  if (!isCloudAvailable()) {
    return getFromLocal('favorites');
  }

  const db = getDB();
  return db.collection('favorites')
    .where({
      userId: userId
    })
    .get();
}

/**
 * 保存喜欢的菜谱ID
 */
function saveLike(recipeId) {
  if (!isCloudAvailable()) {
    return saveToLocal('likes', recipeId);
  }

  const db = getDB();
  const userId = getApp().globalData.userId;
  
  return db.collection('likes').add({
    data: {
      userId: userId,
      recipeId: recipeId,
      createTime: db.serverDate()
    }
  });
}

/**
 * 获取喜欢的菜谱ID列表
 */
function getLikes(userId) {
  if (!isCloudAvailable()) {
    return getFromLocal('likes');
  }

  const db = getDB();
  return db.collection('likes')
    .where({
      userId: userId
    })
    .get();
}

/**
 * 本地存储降级方案
 */
function saveToLocal(key, value) {
  try {
    const data = wx.getStorageSync(key) || [];
    if (Array.isArray(data)) {
      data.push(value);
      wx.setStorageSync(key, data);
    }
    return Promise.resolve({ _id: Date.now().toString() });
  } catch (e) {
    console.error('本地存储失败', e);
    return Promise.reject(e);
  }
}

function getFromLocal(key) {
  try {
    const data = wx.getStorageSync(key) || [];
    return Promise.resolve({ data: data });
  } catch (e) {
    console.error('本地读取失败', e);
    return Promise.resolve({ data: [] });
  }
}

module.exports = {
  isCloudAvailable,
  getDB,
  saveUserRecipe,
  getUserRecipes,
  saveFavorite,
  getFavorites,
  saveLike,
  getLikes
};

