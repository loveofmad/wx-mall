App({
  globalData:{userInfo:null,cartItems:[],hasLogin:false},
  onLaunch(){const cart=wx.getStorageSync("cart");if(cart)this.globalData.cartItems=cart}
})