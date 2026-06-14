const{toast}=require("../../../utils/util")
const STATUS_MAP={"pending_pay":{"label":"等待付款","desc":"请尽快完成支付","icon":"⏳"},"pending_ship":{"label":"已付款","desc":"等待商家发货","icon":"📦"},"shipped":{"label":"已发货","desc":"商品正在路上","icon":"🚚"},"completed":{"label":"已完成","desc":"感谢您的购买","icon":"✅"},"cancelled":{"label":"已取消","desc":"订单已取消","icon":"❌"}}
Page({
  data:{orderId:"",status:"",statusLabel:"",statusDesc:"",statusIcon:"",address:{},items:[],totalPrice:"0.00",createTime:""},
  onLoad(o){if(o.id)this.load(parseInt(o.id))},
  load(id){const all=wx.getStorageSync("orders")||[];const order=all.find(i=>i.id===id);if(order){const s=STATUS_MAP[order.status]||{};this.setData({orderId:order.id,...order,...s})}},
  goPay(){const id=this.data.orderId;if(id)wx.navigateTo({url:"/pages/payment/index?orderId="+id+"&total="+this.data.totalPrice})},
  cancelOrder(){const id=this.data.orderId;wx.showModal({title:"取消订单",content:"确定要取消吗？",success:res=>{if(res.confirm){let orders=wx.getStorageSync("orders")||[];const o=orders.find(i=>i.id===id);if(o){o.status="cancelled";wx.setStorageSync("orders",orders);this.load(id);toast("已取消")}}}})}
})
