const api=require("../../utils/api");const{toast}=require("../../utils/util")
Page({
  data:{keyword:"",products:[],history:[],showResult:false},
  onLoad(){this.setData({history:wx.getStorageSync("searchHistory")||[]})},
  onInput(e){this.setData({keyword:e.detail.value})},
  doSearch(){const kw=this.data.keyword.trim();if(!kw)return toast("请输入关键词");wx.showLoading({title:"搜索中..."});api.searchProducts(kw).then(products=>{this.setData({products,showResult:true});wx.hideLoading();this.saveHistory(kw)})},
  searchHistory(e){this.setData({keyword:e.currentTarget.dataset.kw});this.doSearch()},
  saveHistory(kw){let h=this.data.history;h=h.filter(i=>i!==kw);h.unshift(kw);if(h.length>10)h=h.slice(0,10);this.setData({history:h});wx.setStorageSync("searchHistory",h)},
  clearHistory(){this.setData({history:[]});wx.setStorageSync("searchHistory",[])},
  clearInput(){this.setData({keyword:"",showResult:false})},
  goProduct(e){wx.navigateTo({url:"/pages/product/product?id="+e.currentTarget.dataset.id})}
})