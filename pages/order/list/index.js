const{toast}=require("../../../utils/util")
const TABS=[{label:"全部",value:""},{label:"待付款",value:"pending_pay"},{label:"待发货",value:"pending_ship"},{label:"待收货",value:"shipped"},{label:"待评价",value:"completed"}]
const STATUS_MAP={"pending_pay":"待付款","pending_ship":"待发货","shipped":"待收货","completed":"已完成","cancelled":"已取消"}
Page({
  data:{tabs:TABS,activeTab:0,list:[]},
  onShow(){this.loadOrders()},
  switchTab(e){this.setData({activeTab:e.currentTarget.dataset.index});this.loadOrders()},
  loadOrders(){
    const all=wx.getStorageSync("orders")||[];
    const v=TABS[this.data.activeTab].value;
    let list=v?all.filter(o=>o.status===v):all;
    list=list.map(o=>({...o,statusLabel:STATUS_MAP[o.status]||o.status,statusClass:o.status}));
    this.setData({list})
  },
  goDetail(e){wx.navigateTo({url:"/pages/order/detail/index?id="+e.currentTarget.dataset.id})},
  cancelOrder(e){const id=e.currentTarget.dataset.id;wx.showModal({title:"取消订单",content:"确定要取消这个订单吗？",success:res=>{if(res.confirm){let orders=wx.getStorageSync("orders")||[];const o=orders.find(i=>i.id===id);if(o){o.status="cancelled";wx.setStorageSync("orders",orders);this.loadOrders();toast("已取消")}}}})},
  goPay(e){const id=e.currentTarget.dataset.id;const orders=wx.getStorageSync("orders")||[];const o=orders.find(i=>i.id===id);if(o){wx.navigateTo({url:"/pages/payment/index?orderId="+id+"&total="+o.totalPrice})}}
})
