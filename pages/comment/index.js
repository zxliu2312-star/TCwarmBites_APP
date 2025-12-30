// pages/comment/index.js
const api = require('../../utils/api');
const auth = require('../../utils/auth');
const guard = require('../../utils/guard');

Page({
  data: {
    recipeId: '',
    recipeTitle: '',
    comments: [],
    commentCount: 0,
    commentInput: '',
    submitting: false,
    loading: false,
    page: 0,
    size: 10,
    hasMore: true
  },

  onLoad(options) {
    const { id, title } = options || {};
    if (id) {
      this.setData({
        recipeId: id,
        recipeTitle: title || '评论区'
      });
      wx.setNavigationBarTitle({ title: '评论区' });
      this.loadComments();
      this.loadCommentCount();
    }
  },

  // 加载评论列表
  loadComments() {
    if (this.data.loading || !this.data.hasMore) return;
    
    this.setData({ loading: true });
    
    api.request({
      url: '/api/comment/list',
      method: 'GET',
      data: {
        recipeId: this.data.recipeId,
        page: this.data.page,
        size: this.data.size
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          const newComments = (result.data.content || []).map(item => ({
            ...item,
            expanded: false
          }));
          const hasMore = !result.data.last;
          
          this.setData({
            comments: [...this.data.comments, ...newComments],
            page: this.data.page + 1,
            hasMore: hasMore,
            loading: false
          });
        } else {
          wx.showToast({
            title: result.message || '加载失败',
            icon: 'none'
          });
          this.setData({ loading: false });
        }
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    });
  },

  // 输入评论
  onCommentInput(e) {
    this.setData({ commentInput: e.detail.value });
  },

  // 提交评论（关键操作：随时检查登录）
  submitComment() {
    // 先检查登录状态
    if (!auth.requireLogin()) return;

    const content = (this.data.commentInput || '').trim();
    if (!content) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      });
      return;
    }

    if (this.data.submitting) return;
    this.setData({ submitting: true });

    api.request({
      url: '/api/comment/add',
      method: 'POST',
      data: {
        recipeId: this.data.recipeId,
        userId: auth.getUserId(),
        content: content
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          wx.showToast({
            title: '评论成功',
            icon: 'success'
          });
          this.setData({
            commentInput: '',
            comments: [],
            page: 0,
            hasMore: true,
            commentCount: this.data.commentCount + 1
          });
          this.loadComments();
        } else {
          wx.showToast({
            title: result.message || '评论失败',
            icon: 'none'
          });
        }
        this.setData({ submitting: false });
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        this.setData({ submitting: false });
      }
    });
  },

  // 加载评论总数
  loadCommentCount() {
    api.request({
      url: '/api/comment/count',
      method: 'GET',
      data: {
        recipeId: this.data.recipeId
      },
      success: (res) => {
        const result = res.data || {};
        if (result.success) {
          this.setData({
            commentCount: result.data || 0
          });
        }
      }
    });
  },

  // 切换展开/收起
  toggleExpand(e) {
    const index = e.currentTarget.dataset.index;
    const comments = this.data.comments;
    comments[index].expanded = !comments[index].expanded;
    this.setData({ comments });
  },

  // 删除评论
  deleteComment(e) {
    const commentId = e.currentTarget.dataset.id;
    const that = this;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条评论吗？',
      success(res) {
        if (res.confirm) {
          api.request({
            url: '/api/comment/delete',
            method: 'DELETE',
            data: {
              commentId: commentId,
              userId: USER_ID
            },
            success: (res) => {
              const result = res.data || {};
              if (result.success) {
                wx.showToast({
                  title: '删除成功',
                  icon: 'success'
                });
                that.setData({
                  comments: [],
                  page: 0,
                  hasMore: true
                });
                that.loadComments();
              } else {
                wx.showToast({
                  title: result.message || '删除失败',
                  icon: 'none'
                });
              }
            }
          });
        }
      }
    });
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadComments();
    }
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
  }
});

