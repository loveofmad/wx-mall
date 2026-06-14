const{toast}=require("../../../utils/util")
Page({
  data:{list:[]},
  onShow(){this.load()},
  load(){const list=wx.getStorageSync("addressList")||[];this.setData({list})},
  addAddress(){wx.navigateTo({url:"/pages/address/edit/index"})},
  editAddress(e){wx.navigateTo({url:"/pages/address/edit/index?id="+e.currentTarget.dataset.id})},
  setDefault(e){const id=parseInt(e.currentTarget.dataset.id);let list=this.data.list;list.forEach(i=>i.isDefault=i.id===id);wx.setStorageSync("addressList",list);this.setData({list});toast("已设为默认","success")},
  deleteAddress(e){const id=parseInt(e.currentTarget.dataset.id);wx.showModal({title:"确认删除",content:"确定要删除这个地址吗？",success:res=>{if(res.confirm){let list=this.data.list.filter(i=>i.id!==id);wx.setStorageSync("addressList",list);this.setData({list});toast("已删除")}}})}
})