const api = require('../../utils/api')

Page({
  data: {
    categories: [],
    products: [],
    activeIndex: 0
  },

  onShow() {
    const selectedCat = getApp().globalData.selectedCategory || ''
    if (selectedCat) {
        this.setData({ activeCategory: selectedCat })
        getApp().globalData.selectedCategory = ''
        this.loadCategories()
    }
  },

  onLoad() {
    if (!this.data.categories.length) {
        this.loadCategories()
    }
  },

  async loadCategories() {
    const cats = await api.getCategories()
    this.setData({ categories: cats })
    if (this.data.activeCategory) {
        const idx = cats.findIndex(c => c.name === this.data.activeCategory)
        this.switchCategory({ currentTarget: { dataset: { index: idx >= 0 ? idx : 0 } } })
    } else {
        this.switchCategory({ currentTarget: { dataset: { index: 0 } } })
    }
  },

  async switchCategory(e) {
    const index = e.currentTarget.dataset.index
    const cat = this.data.categories[index]
    this.setData({ activeIndex: index })
    wx.showLoading({ title: '加载中...' })
    const result = await api.getProducts(cat.name)
    this.setData({ products: result.list })
    wx.hideLoading()
  },

  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' })
  }
})