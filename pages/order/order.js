const api=require("../../utils/api");const{toast}=require("../../utils/util")
Page({
  data:{items:[],total:"0.00",address:null,showAddressPicker:false,addressList:[]},
  onLoad(o){if(o.items){const items=JSON.parse(decodeURIComponent(o.items));this.setData({items:items.map(i=>({...i,displayPrice:(i.price*i.count).toFixed(2)})),total:o.total||"0.00"});this.loadAddress()}},
  loadAddress(){const list=wx.getStorageSync("addressList")||[];const def=list.find(i=>i.isDefault)||list[0]||null;this.setData({addressList:list,address:def})},
  chooseAddress(){const list=this.data.addressList;if(list.length===0){wx.showToast({title:"请先添加地址",icon:"none"});wx.navigateTo({url:"/pages/address/list/index"})}else{this.setData({showAddressPicker:true})}},
  selectAddress(e){const id=e.currentTarget.dataset.id;const addr=this.data.addressList.find(i=>i.id===id);if(addr)this.setData({address:addr,showAddressPicker:false})},
  closePicker(){this.setData({showAddressPicker:false})},
  addNew(){wx.navigateTo({url:"/pages/address/edit/index"})},
  async submitOrder(){if(!this.data.address)return toast("请选择收货地址");wx.showLoading({title:"支付中...",mask:true});setTimeout(()=>{let orders=wx.getStorageSync("orders")||[];const order={id:Date.now(),orderId:"ORD"+Date.now(),status:"pending_pay",items:this.data.items,totalPrice:this.data.total,totalCount:this.data.items.reduce((s,i)=>s+i.count,0),address:this.data.address,createTime:new Date().toLocaleString("zh-CN"),store:"优选商城"};orders.unshift(order);wx.setStorageSync("orders",orders);const app=getApp();const cart=app.globalData.cartItems;const checkedIds=this.data.items.map(i=>i.id);app.globalData.cartItems=cart.filter(i=>!checkedIds.includes(i.id));wx.setStorageSync("cart",app.globalData.cartItems);wx.hideLoading();wx.showModal({title:"下单成功",content:"订单号: "+order.orderId,success:()=>{wx.navigateTo({url:"/pages/payment/index?orderId="+order.id+"&total="+this.data.total})}})},800)}
})

