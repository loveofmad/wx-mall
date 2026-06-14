Page({
  data:{tab:0,list:[]},
  onShow(){this.load()},
  switchTab(e){this.setData({tab:e.currentTarget.dataset.index})},
  load(){const list=wx.getStorageSync("myCoupons")||[];this.setData({list})}
})