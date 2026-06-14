const{toast}=require("../../../utils/util")
Page({
  data:{list:[
    {id:1,name:"新人专享券",amount:30,minAmount:200,expire:"2026-07-07到期",claimed:false},
    {id:2,name:"满减优惠券",amount:50,minAmount:300,expire:"2026-07-15到期",claimed:false},
    {id:3,name:"全场通用券",amount:10,minAmount:100,expire:"2026-07-31到期",claimed:false},
    {id:4,name:"数码品类券",amount:100,minAmount:800,expire:"2026-07-20到期",claimed:false}
  ]},
  claim(e){
    const id=e.currentTarget.dataset.id
    let list=this.data.list
    const idx=list.findIndex(i=>i.id===id)
    if(list[idx].claimed)return toast("已领取过了")
    list[idx].claimed=true
    this.setData({list})
    let mine=wx.getStorageSync("myCoupons")||[]
    mine.push({...list[idx],claimedAt:new Date().toLocaleDateString()})
    wx.setStorageSync("myCoupons",mine)
    toast("领取成功","success")
  }
})