const{toast}=require("../../utils/util")
Page({
  data:{cartItems:[],totalPrice:"0.00",checkedCount:0,allChecked:true},
  onShow(){this.loadCart()},
  loadCart(){const app=getApp();const items=app.globalData.cartItems||[];items.forEach(i=>{if(i.checked===undefined)i.checked=true});this.setData({cartItems:items});this.calcTotal()},
  calcTotal(){const items=this.data.cartItems;let total=0,count=0;items.forEach(i=>{if(i.checked){total+=i.price*i.count;count+=i.count}});const all=items.length>0&&items.every(i=>i.checked);this.setData({totalPrice:total.toFixed(2),checkedCount:count,allChecked:all})},
  toggleCheck(e){const id=e.currentTarget.dataset.id;const item=this.data.cartItems.find(i=>i.id===id);if(item)item.checked=!item.checked;this.setData({cartItems:this.data.cartItems});this.saveCart();this.calcTotal()},
  toggleAll(){const all=!this.data.allChecked;this.data.cartItems.forEach(i=>i.checked=all);this.setData({cartItems:this.data.cartItems});this.saveCart();this.calcTotal()},
  increase(e){const id=e.currentTarget.dataset.id;const item=this.data.cartItems.find(i=>i.id===id);if(item)item.count+=1;this.setData({cartItems:this.data.cartItems});this.saveCart();this.calcTotal()},
  decrease(e){const id=e.currentTarget.dataset.id;const item=this.data.cartItems.find(i=>i.id===id);if(item){item.count-=1;if(item.count<=0)this.data.cartItems.splice(this.data.cartItems.indexOf(item),1)}this.setData({cartItems:this.data.cartItems});this.saveCart();this.calcTotal()},
  saveCart(){wx.setStorageSync("cart",this.data.cartItems);getApp().globalData.cartItems=this.data.cartItems},
  checkout(){const checked=this.data.cartItems.filter(i=>i.checked);if(checked.length===0)return toast("请选择要结算的商品");const total=this.data.totalPrice;wx.navigateTo({url:"/pages/order/order?items="+encodeURIComponent(JSON.stringify(checked))+"&total="+total})},
  goHome(){wx.switchTab({url:"/pages/index/index"})}
})