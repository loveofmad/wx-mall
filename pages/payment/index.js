const{toast}=require("../../utils/util")
Page({
  data:{orderId:"",total:"0.00"},
  onLoad(o){this.setData({orderId:o.orderId||"",total:o.total||"0.00"})},
  confirmPay(){wx.showLoading({title:"支付中...",mask:true});setTimeout(()=>{wx.hideLoading();let orders=wx.getStorageSync("orders")||[];const idx=orders.findIndex(o=>o.id===parseInt(this.data.orderId));if(idx>=0)orders[idx].status="pending_ship";wx.setStorageSync("orders",orders);toast("支付成功","success");setTimeout(()=>{wx.redirectTo({url:"/pages/order/list/index"})},1500)},1500)}
})