Component({
  properties: {
    product: { type: Object, value: {} }
  },
  methods: {
    goDetail() {
      const id = this.data.product.id
      if (id) wx.navigateTo({ url: `/pages/product/product?id=${id}` })
    }
  }
})