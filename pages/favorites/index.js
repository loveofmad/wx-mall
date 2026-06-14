const{toast}=require("../../utils/util")
Page({
  data:{list:[]},
  onShow(){this.load()},
  load(){this.setData({list:wx.getStorageSync("favorites")||[]})},
  goDetail(e){wx.navigateTo({url:"/pages/product/product?id="+e.currentTarget.dataset.id})},
  remove(e){const id=parseInt(e.currentTarget.dataset.id);let list=wx.getStorageSync("favorites")||[];list=list.filter(i=>i.id!==id);wx.setStorageSync("favorites",list);this.setData({list});toast("已移除")},
  goHome(){wx.switchTab({url:"/pages/index/index"})}
})