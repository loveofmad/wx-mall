const { toast } = require("../../utils/util")

Page({
  data: {
    nickName: "",
    avatarUrl: "",
    hasLogin: false,
    stats: { pendingPay: 0, pendingShip: 0, shipped: 0, completed: 0 }
  },

  onShow() {
    const app = getApp()
    this.setData({
      hasLogin: app.globalData.hasLogin,
      nickName: app.globalData.userInfo?.nickName || "",
      avatarUrl: app.globalData.userInfo?.avatarUrl || ""
    })
    this.loadStats()
  },

  loadStats() {
    const orders = wx.getStorageSync("orders") || []
    this.setData({
      stats: {
        pendingPay: orders.filter(o => o.status === "pending_pay").length,
        pendingShip: orders.filter(o => o.status === "pending_ship").length,
        shipped: orders.filter(o => o.status === "shipped").length,
        completed: orders.filter(o => o.status === "completed").length
      }
    })
  },

  onGetUserInfo(e) {
    if (e.detail && e.detail.userInfo) {
      const app = getApp()
      app.globalData.userInfo = e.detail.userInfo
      app.globalData.hasLogin = true
      this.setData({
        hasLogin: true,
        nickName: e.detail.userInfo.nickName,
        avatarUrl: e.detail.userInfo.avatarUrl
      })
      toast("登录成功", "success")
    } else {
      toast("用户取消了授权")
    }
  },

  viewOrders() { wx.navigateTo({ url: "/pages/order/list/index" }) },
  gotoFavorites() { wx.navigateTo({ url: "/pages/favorites/index" }) },
  gotoCoupons() { wx.navigateTo({ url: "/pages/coupons/mine/index" }) },
  gotoAddress() { wx.navigateTo({ url: "/pages/address/list/index" }) },
  gotoAbout() { wx.navigateTo({ url: "/pages/about/index" }) }
})
