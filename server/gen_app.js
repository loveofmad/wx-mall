var fs = require("fs");
var T = {};
var labels = [
  ["title","\\u4f18\\u9009\\u5546\\u57ce\\u7ba1\\u7406\\u7cfb\\u7edf"],
  ["desc","\\u5fae\\u4fe1\\u5546\\u57ce\\u540e\\u53f0\\u7ba1\\u7406\\u5e73\\u53f0"],
  ["uname","\\u7528\\u6237\\u540d"],
  ["pwd","\\u5bc6\\u7801"],
  ["login","\\u767b\\u5f55"],
  ["logout","\\u9000\\u51fa\\u767b\\u5f55"],
  ["logout_msg","\\u786e\\u5b9a\\u8981\\u9000\\u51fa\\u5f53\\u524d\\u8d26\\u53f7\\u5417\\uff1f"],
  ["logged_out","\\u5df2\\u9000\\u51fa\\u767b\\u5f55"],
  ["login_ok","\\u767b\\u5f55\\u6210\\u529f"],
  ["login_warn","\\u8bf7\\u8f93\\u5165\\u7528\\u6237\\u540d\\u548c\\u5bc6\\u7801"],
  ["cancel","\\u53d6\\u6d88"],
  ["confirm","\\u786e\\u5b9a"],
  ["dash","\\u63a7\\u5236\\u53f0"],
  ["prods","\\u5546\\u54c1\\u7ba1\\u7406"],
  ["cats","\\u5206\\u7c7b\\u7ba1\\u7406"],
  ["ords","\\u8ba2\\u5355\\u7ba1\\u7406"],
  ["usrs","\\u7528\\u6237\\u7ba1\\u7406"],
  ["banns","\\u8f6e\\u64ad\\u56fe\\u7ba1\\u7406"],
  ["coups","\\u4f18\\u60e0\\u5238\\u7ba1\\u7406"],
  ["shop","\\u4f18\\u9009\\u5546\\u57ce"],
  ["sales","\\u603b\\u9500\\u552e\\u989d"],
  ["orders","\\u603b\\u8ba2\\u5355\\u6570"],
  ["prods_total","\\u5546\\u54c1\\u603b\\u6570"],
  ["users_total","\\u7528\\u6237\\u6570"],
  ["today","\\u4eca\\u65e5"],
  ["trend","\\u8fd130\\u5929\\u9500\\u552e\\u8d8b\\u52bf"],
  ["dist","\\u8ba2\\u5355\\u72b6\\u6001\\u5206\\u5e03"],
  ["hot","\\u70ed\\u9500\\u5546\\u54c1\\u6392\\u884c"],
  ["rank","\\u6392\\u540d"],
  ["name","\\u5546\\u54c1\\u540d\\u79f0"],
  ["sales_count","\\u9500\\u91cf"],
  ["nodata","\\u6682\\u65e0\\u6570\\u636e"],
  ["add_prod","+ \\u65b0\\u589e\\u5546\\u54c1"],
  ["edit","\\u7f16\\u8f91"],
  ["del","\\u5220\\u9664"],
  ["search","\\u641c\\u7d22"],
  ["all","\\u5168\\u90e8"],
  ["pp","\\u5f85\\u4ed8\\u6b3e"],
  ["ps","\\u5f85\\u53d1\\u8d27"],
  ["sh","\\u5f85\\u6536\\u8d27"],
  ["co","\\u5df2\\u5b8c\\u6210"],
  ["ca","\\u5df2\\u53d6\\u6d88"],
  ["on","\\u4e0a\\u67b6"],
  ["off","\\u4e0b\\u67b6"],
  ["save","\\u4fdd\\u5b58"],
  ["add","\\u6dfb\\u52a0"],
  ["deleted","\\u5df2\\u5220\\u9664"],
  ["saved","\\u4fdd\\u5b58\\u6210\\u529f"],
  ["added","\\u6dfb\\u52a0\\u6210\\u529f"],
];
for (var i = 0; i < labels.length; i++) { T[labels[i][0]] = labels[i][1]; }

var appJS = "";
appJS += "var T=" + JSON.stringify(T) + ";";
appJS += "var Toast={container:null,init:function(){this.container=document.createElement(\"div\");this.container.className=\"toast-container\";document.body.appendChild(this.container)},show:function(m,t,d){if(!t)t=\"success\";if(!d)d=2500;if(!this.container)this.init();var e=document.createElement(\"div\");e.className=\"toast toast-\"+t;e.innerHTML=m;this.container.appendChild(e);setTimeout(function(){e.style.opacity=\"0\";setTimeout(function(){e.remove()},300)},d)}};";
appJS += "function showConfirm(t,m){return new Promise(function(r){var o=document.createElement(\"div\");o.className=\"modal-overlay\";o.innerHTML=\"<div class=\\\\\"modal modal-sm\\\\\"><div class=\\\\\"modal-header\\\\\">\"+t+\"<button class=\\\\\"modal-close\\\\\" onclick=\\\\\"this.parentElement.remove()\\\\\">\\u00d7</button></div><div class=\\\\\"modal-body\\\\\">\"+m+\"</div><div class=\\\\\"modal-footer\\\\\"><button class=\\\\\"btn\\\\\" onclick=\\\\\"this.parentElement.parentElement.remove()\\\\\">\"+T.cancel+\"</button><button class=\\\\\"btn btn-primary\\\\\" onclick=\\\\\"this.parentElement.parentElement.remove();window._cr(true)\\\\\">\"+T.confirm+\"</button></div></div>\";document.body.appendChild(o);window._cr=r})};";
appJS += "var App={state:{loggedIn:false,user:null,page:\"dashboard\"},init:function(){var t=Api.getToken();var s=this;if(t){Api.checkLogin().then(function(r){if(r.code===0){s.state.loggedIn=true;s.state.user=r.data;s.render()}else{Api.clearAuth();s.render()}}).catch(function(){s.render()})}else{this.render()}},requireLogin:function(){this.state.loggedIn=false;this.state.user=null;this.state.page=\"login\";this.render()},navigate:function(p){this.state.page=p;this.render()},logout:function(){var s=this;showConfirm(T.logout,T.logout_msg).then(function(ok){if(ok){Api.clearAuth();s.requireLogin();Toast.show(T.logged_out)}})},handleLogin:function(u,p){if(!u||!p){Toast.show(T.login_warn,\"warning\");return}var s=this;Api.login(u,p).then(function(d){s.state.loggedIn=true;s.state.user=d.user;Toast.show(T.login_ok);s.navigate(\"dashboard\")}).catch(function(e){Toast.show(e.message,\"error\")})},";
appJS += "render:function(){var el=document.getElementById(\"app\");if(this.state.loggedIn){el.innerHTML=this.renderLayout();this.renderPage()}else{el.innerHTML=this.renderLogin();this.bindLogin()}},";
appJS += "renderLogin:function(){return \"<div class=\\\\\"login-page\\\\\"><div class=\\\\\"login-card\\\\\"><div class=\\\\\"logo\\\\\"><h2>\"+T.title+\"</h2><p>\"+T.desc+\"</p></div><form id=\\\\\"loginForm\\\\\"><div class=\\\\\"form-group\\\\\"><label>\"+T.uname+\"</label><input type=\\\\\"text\\\\\" id=\\\\\"loginUsername\\\\\" class=\\\\\"input\\\\\" value=\\\\\"admin\\\\\"/></div><div class=\\\\\"form-group\\\\\"><label>\"+T.pwd+\"</label><input type=\\\\\"password\\\\\" id=\\\\\"loginPassword\\\\\" class=\\\\\"input\\\\\" value=\\\\\"admin123\\\\\"/></div><button class=\\\\\"btn btn-primary\\\\\" onclick=\\\\\"App.handleLogin(document.getElementById('loginUsername').value,document.getElementById('loginPassword').value)\\\\\">\"+T.login+\"</button></form></div></div>\"},";
appJS += "bindLogin:function(){var s=this;document.getElementById(\"loginForm\").addEventListener(\"submit\",function(e){e.preventDefault();s.handleLogin(document.getElementById(\"loginUsername\").value,document.getElementById(\"loginPassword\").value)})},";
appJS += "renderLayout:function(){var u=this.state.user;return \"<div class=\\\\\"admin-layout\\\\\"><div class=\\\\\"sidebar\\\\\"><div class=\\\\\"sidebar-logo\\\\\">\"+T.shop+\"</div><div class=\\\\\"sidebar-menu\\\\\">\"+[[\"dashboard\",T.dash],[\"products\",T.prods],[\"categories\",T.cats],[\"orders\",T.ords],[\"users\",T.usrs],[\"banners\",T.banns],[\"coupons\",T.coups]].map(function(a){return \"<div class=\\\\\"menu-item \"+(App.state.page===a[0]?\"active\":\"\")+\"\\\\\" onclick=\\\\\"App.navigate('\"+a[0]+\"')\\\\\">\"+a[1]+\"</div>\"}).join(\"\")+\"</div></div><div class=\\\\\"main-area\\\\\"><div class=\\\\\"main-header\\\\\"><span id=\\\\\"pageTitle\\\\\">\"+T.dash+\"</span><span onclick=\\\\\"App.logout()\\\\\">\"+T.logout+\"</span></div><div class=\\\\\"main-content\\\\\" id=\\\\\"mainContent\\\\\"></div></div></div>\"},";
appJS += "renderPage:function(){var m={dash:T.dash,prods:T.prods,cats:T.cats,ords:T.ords,usrs:T.usrs,banns:T.banns,coups:T.coups};var el=document.getElementById(\"pageTitle\");if(el)el.textContent=m[this.state.page]||\"\";if(this.state.page===\"dashboard\")Pages.dashboard();else if(this.state.page===\"products\")Pages.products();else if(this.state.page===\"categories\")Pages.categories();else if(this.state.page===\"orders\")Pages.orders();else if(this.state.page===\"users\")Pages.users();else if(this.state.page===\"banners\")Pages.banners();else if(this.state.page===\"coupons\")Pages.coupons()}};var Pages={};";
appJS += "Pages.dashboard=function(){var mc=document.getElementById(\"mainContent\");mc.innerHTML=\"<div class=\\\\\"skeleton\\\\\" style=\\\\\"height:120px\\\\\"></div>\";Api.getDashboardStats().then(function(data){mc.innerHTML=\"<div class=\\\\\"stats-grid\\\\\"><div class=\\\\\"stat-card\\\\\"><div class=\\\\\"stat-label\\\\\">\"+T.sales+\"</div><div class=\\\\\"stat-value\\\\\" style=\\\\\"color:var(--primary)\\\\\">\\u00a5\"+data.totalSales+\"</div></div><div class=\\\\\"stat-card\\\\\"><div class=\\\\\"stat-label\\\\\">\"+T.orders+\"</div><div class=\\\\\"stat-value\\\\\">\"+data.totalOrders+\"</div></div><div class=\\\\\"stat-card\\\\\"><div class=\\\\\"stat-label\\\\\">\"+T.prods_total+\"</div><div class=\\\\\"stat-value\\\\\">\"+data.totalProducts+\"</div></div><div class=\\\\\"stat-card\\\\\"><div class=\\\\\"stat-label\\\\\">\"+T.users_total+\"</div><div class=\\\\\"stat-value\\\\\">\"+data.totalUsers+\"</div></div></div>\"}).catch(function(e){mc.innerHTML=\"<p>\"+e.message+\"</p>\"})};";
appJS += "Pages.products=function(){var mc=document.getElementById(\"mainContent\");mc.innerHTML=\"<div class=\\\\\"skeleton\\\\\" style=\\\\\"height:200px\\\\\"></div>\";Api.getProducts({page:1,pageSize:20}).then(function(d){var r=\"\";for(var i=0;i<d.list.length;i++){var p=d.list[i];r+=\"<tr><td>\"+p.id+\"</td><td>\"+p.name+\"</td><td>\\u00a5\"+p.price+\"</td><td>\"+(p.status===\"on\"?T.on:T.off)+\"</td></tr>\"}mc.innerHTML=\"<div class=\\\\\"page-header\\\\\"><h2>\"+T.prods+\"</h2></div><div class=\\\\\"table-wrap\\\\\"><table class=\\\\\"table\\\\\"><thead><tr><th>ID</th><th>\"+T.name+\"</th><th>\\u00a5</th><th>\"+T.dash.slice(0,2)+\"</th></tr></thead><tbody>\"+r+\"</tbody></table></div>\"}).catch(function(e){mc.innerHTML=\"<p>\"+e.message+\"</p>\"})};";
for (var k in ["categories","orders","users","banners","coupons"]) {
  appJS += \"Pages.\"+k+\"=function(){var mc=document.getElementById(\\\"mainContent\\\");mc.innerHTML=\\\"<p>\\\"+T.\"+k.slice(0,4)+\"+\\\" - \\\"+T.nodata+\\\"</p>\\\"};\\n\";
}
appJS += "document.addEventListener(\"DOMContentLoaded\",function(){App.init()});";

fs.writeFileSync("E:/wx-mall/admin/js/app.js", appJS, "utf8");
console.log("app.js written: " + appJS.length);
