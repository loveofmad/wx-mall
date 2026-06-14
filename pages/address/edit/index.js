const{toast}=require("../../../utils/util")
const PROVINCES=["北京市","上海市","广东省","浙江省","江苏省"]
const CITIES={"北京市":["东城区","西城区","朝阳区","海淀区"],"上海市":["黄浦区","徐汇区","长宁区","浦东新区"],"广东省":["广州市","深圳市"],"浙江省":["杭州市","宁波市"],"江苏省":["南京市","苏州市"]}
const DISTRICTS={"东城区":["东华门街道"],"西城区":["西长安街街道"],"朝阳区":["朝外街道"],"海淀区":["海淀街道"],"黄浦区":["南京东路街道"],"徐汇区":["湖南路街道"],"长宁区":["华阳路街道"],"浦东新区":["陆家嘴街道"],"广州市":["天河区","越秀区"],"深圳市":["南山区","福田区"],"杭州市":["西湖区","上城区"],"宁波市":["海曙区"],"苏州市":["姑苏区"],"南京市":["玄武区"]}

Page({
  data:{id:null,name:"",tel:"",detail:"",isDefault:false,region:[PROVINCES,[],[]],regionIndex:[0,0,0],regionStr:"",selProv:"北京市",selCity:"东城区",selDist:"东华门街道"},
  onLoad(o){
    if(o.id){const list=wx.getStorageSync("addressList")||[];const a=list.find(i=>i.id===parseInt(o.id));if(a){this.setData({id:a.id,name:a.name,tel:a.tel,detail:a.detail,isDefault:a.isDefault,selProv:a.province,selCity:a.city,selDist:a.district,regionStr:a.province+" "+a.city+" "+a.district});this.updRgn(a.province,a.city)}}
  },
  onInput(e){this.setData({[e.currentTarget.dataset.field]:e.detail.value})},
  toggleDefault(e){this.setData({isDefault:e.detail.value})},
  onColumnChange(e){
    const{column,value}=e.detail;
    if(column===0){
      const p=PROVINCES[value];
      const cs=CITIES[p]||[];
      const ds=DISTRICTS[cs[0]]||[];
      this.setData({selProv:p,selCity:cs[0]||"",selDist:ds[0]||"",region:[PROVINCES,cs,ds],regionIndex:[value,0,0]})
    }else if(column===1){
      const cs=CITIES[this.data.selProv]||[];
      const c=cs[value]||"";
      const ds=DISTRICTS[c]||[];
      this.setData({selCity:c,selDist:ds[0]||"",region:[PROVINCES,cs,ds],regionIndex:[this.data.regionIndex[0],value,0]})
    }
    this.updStr()
  },
  onRegionChange(e){const v=e.detail.value;const p=PROVINCES[v[0]];const cs=CITIES[p]||[];const c=cs[v[1]]||cs[0]||"";const ds=DISTRICTS[c]||[];const d=ds[v[2]]||ds[0]||"";this.setData({regionIndex:v,selProv:p,selCity:c,selDist:d,region:[PROVINCES,cs,ds]});this.updStr()},
  updStr(){this.setData({regionStr:this.data.selProv+" "+this.data.selCity+" "+this.data.selDist})},
  updRgn(p,c){const cs=CITIES[p]||[];const ds=DISTRICTS[c]||[];const pi=PROVINCES.indexOf(p);const ci=cs.indexOf(c);this.setData({region:[PROVINCES,cs,ds],regionIndex:[pi>=0?pi:0,ci>=0?ci:0,0]})},
  save(){const{name,tel,detail,selProv,selCity,selDist,isDefault,id}=this.data;if(!name.trim())return toast("请输入收货人");if(!tel.trim()||tel.length<11)return toast("请输入正确手机号");if(!detail.trim())return toast("请输入详细地址");let list=wx.getStorageSync("addressList")||[];if(isDefault)list.forEach(i=>i.isDefault=false);if(id){const idx=list.findIndex(i=>i.id===id);if(idx>=0)list[idx]={...list[idx],name,tel,province:selProv,city:selCity,district:selDist,detail,isDefault}}else{list.push({id:Date.now(),name,tel,province:selProv,city:selCity,district:selDist,detail,isDefault})}wx.setStorageSync("addressList",list);toast("保存成功","success");setTimeout(()=>wx.navigateBack(),1000)}
})
