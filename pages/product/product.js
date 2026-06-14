const api=require("../../utils/api");const{toast}=require("../../utils/util")
Page({
  data:{product:{},isFavorited:false},
  onLoad(o){if(o.id)this.load(o.id)},
  async load(id){wx.showLoading({title:"加载中..."});const p=await api.getProductDetail(parseInt(id));if(p){wx.setNavigationBarTitle({title:p.name});const favs=wx.getStorageSync("favorites")||[];this.setData({product:p,isFavorited:favs.some(f=>f.id===p.id)})}wx.hideLoading()},
  toggleFav(){const p=this.data.product;if(!p.id)return;let favs=wx.getStorageSync("favorites")||[];if(this.data.isFavorited){favs=favs.filter(f=>f.id!==p.id);toast("已取消收藏")}else{favs.push(p);toast("已收藏","success")}wx.setStorageSync("favorites",favs);this.setData({isFavorited:!this.data.isFavorited})},
  addToCart(){const p=this.data.product;if(!p.id)return;const app=getApp();const cart=app.globalData.cartItems;const ex=cart.find(i=>i.id===p.id);if(ex)ex.count+=1;else cart.push({...p,count:1});app.globalData.cartItems=cart;wx.setStorageSync("cart",cart);toast("已加入购物车","success")},
  buyNow(){this.addToCart();wx.switchTab({url:"/pages/cart/cart"})},
  goCart(){wx.switchTab({url:"/pages/cart/cart"})}
})