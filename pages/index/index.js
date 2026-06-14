const api = require('../../utils/api')

Page({
  data: {
    banners: [],
    categories: [],
    hotProducts: [],
    recommendProducts: []
  },

  onLoad() {
    this.loadData()
  },

  async loadData() {
    wx.showLoading({ title: '加载中...' })
    try {
      const data = await api.getHomeData()
      this.setData(data)
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'error' })
    }
    wx.hideLoading()
  },

  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' })
  },

  goCategory(e) {
    const cat = e.currentTarget.dataset.cat || ''
    getApp().globalData.selectedCategory = cat
    wx.switchTab({ url: '/pages/category/category' })
  },

  goProduct(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/product/product?id=${id}` })
  }
})