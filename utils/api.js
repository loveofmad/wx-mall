const MOCK_DELAY = 300;

const MOCK_PRODUCTS = [{"id":1001,"name":"简约纯棉T恤","price":79.9,"originalPrice":159,"sales":2856,"images":["https://picsum.photos/seed/p1/400/400"],"rating":4.8,"category":"服装","tags":["棉质","透气"],"desc":"优质新疆长绒棉，亲肤透气，简约百搭款"},{"id":1002,"name":"无线蓝牙耳机","price":199,"originalPrice":399,"sales":15230,"images":["https://picsum.photos/seed/p2/400/400"],"rating":4.8,"category":"数码","tags":["降噪","续航30h"],"desc":"主动降噪，30小时长续航，IPX5防水"},{"id":1003,"name":"智能运动手环","price":149,"originalPrice":299,"sales":8712,"images":["https://picsum.photos/seed/p3/400/400"],"rating":4.8,"category":"数码","tags":["心率监测","防水"],"desc":"24小时心率血氧监测，IP68防水，14天续航"},{"id":1004,"name":"天然护肤乳液","price":89,"originalPrice":169,"sales":5623,"images":["https://picsum.photos/seed/p4/400/400"],"rating":4.8,"category":"美妆","tags":["保湿","温和"],"desc":"天然植物萃取，深层保湿不油腻"},{"id":1005,"name":"便携充电宝20000mAh","price":129,"originalPrice":259,"sales":21340,"images":["https://picsum.photos/seed/p5/400/400"],"rating":4.8,"category":"数码","tags":["大容量","快充"],"desc":"20000mAh大容量，支持65W快充，轻薄便携"},{"id":1006,"name":"休闲运动鞋","price":259,"originalPrice":499,"sales":4301,"images":["https://picsum.photos/seed/p6/400/400"],"rating":4.8,"category":"运动","tags":["缓震","轻量"],"desc":"轻量缓震，透气网面，适合日常慢跑"},{"id":1007,"name":"保温杯500ml","price":69,"originalPrice":129,"sales":9876,"images":["https://picsum.photos/seed/p7/400/400"],"rating":4.8,"category":"家居","tags":["316不锈钢","保温"],"desc":"316不锈钢内胆，12小时保温，食品级硅胶圈"},{"id":1008,"name":"机械键盘青轴","price":329,"originalPrice":599,"sales":3421,"images":["https://picsum.photos/seed/p8/400/400"],"rating":4.8,"category":"数码","tags":["青轴","RGB"],"desc":"Cherry原厂青轴，RGB背光，PBT键帽"},{"id":1009,"name":"男士商务背包","price":189,"originalPrice":369,"sales":6543,"images":["https://picsum.photos/seed/p9/400/400"],"rating":4.8,"category":"箱包","tags":["防水","大容量"],"desc":"防泼水面料，大容量分区，USB充电口"},{"id":1010,"name":"真无线降噪耳机","price":449,"originalPrice":899,"sales":7821,"images":["https://picsum.photos/seed/p9/400/400"],"rating":4.8,"category":"数码","tags":["降噪","HiFi"],"desc":"自适应降噪，HiFi级音质，支持无线充电"}];

const MOCK_CATEGORIES = [{id:1,name:"推荐",icon:"/images/categories/tuijian.png"},{id:2,name:"服装",icon:"/images/categories/fuzhuang.png"},{id:3,name:"数码",icon:"/images/categories/shuma.png"},{id:4,name:"美妆",icon:"/images/categories/meizhuang.png"},{id:5,name:"运动",icon:"/images/categories/yundong.png"},{id:6,name:"家居",icon:"/images/categories/jiaju.png"},{id:7,name:"箱包",icon:"/images/categories/xiangbao.png"},{id:8,name:"食品",icon:"/images/categories/shipin.png"}];

const MOCK_BANNERS = [{id:1,imageUrl:"https://picsum.photos/seed/b1/720/320",title:"夏季新品7折起"},{id:2,imageUrl:"https://picsum.photos/seed/b2/720/320",title:"数码狂欢节"},{id:3,imageUrl:"https://picsum.photos/seed/b3/720/320",title:"会员专享优惠"}];

function norm(arr) {
  if (!arr || !arr.length) return arr || [];
  arr.forEach(function(item) {
    if (item.categoryName && !item.category) item.category = item.categoryName;
    if (!item.images) item.images = [];
  });
  return arr;
}

// Async request to server - NEVER blocks, always resolves (graceful fallback)
function fetchRemote(path) {
  return new Promise(function(resolve) {
    try {
      wx.request({
        url: "http://127.0.0.1:3000/api/mini" + path,
        method: "GET",
        success: function(res) {
          if (res.data && res.data.code === 0) resolve(res.data.data);
          else resolve(null);
        },
        fail: function() { resolve(null); },
        complete: function() {}
      });
    } catch(e) { resolve(null); }
  });
}

function postRemote(path, data) {
  return new Promise(function(resolve) {
    try {
      wx.request({
        url: "http://127.0.0.1:3000/api/mini" + path,
        method: "POST",
        data: data,
        success: function(res) { resolve(res.data || null); },
        fail: function() { resolve(null); },
        complete: function() {}
      });
    } catch(e) { resolve(null); }
  });
}

function cacheSet(key, val) { try { wx.setStorageSync(key, val); } catch(e) {} }
function cacheGet(key) { try { return wx.getStorageSync(key); } catch(e) { return null; } }
var api = {
  // Home: instant return, background server sync
  getHomeData: function() {
    var cached = cacheGet("api_home");
    if (cached && cached.banners && cached.categories) {
      // Return cached data now, still sync in background
      fetchRemote("/home").then(function(d) {
        if (d) { cacheSet("api_home", {banners: d.banners||[], categories: d.categories||[], hotProducts: norm(d.hotProducts||[]), recommendProducts: norm(d.recommendProducts||[])}); }
      });
      return cached;
    }
    // No cache: return mock, sync in background
    fetchRemote("/home").then(function(d) {
      if (d) { cacheSet("api_home", {banners: d.banners||[], categories: d.categories||[], hotProducts: norm(d.hotProducts||[]), recommendProducts: norm(d.recommendProducts||[])}); }
    });
    return {banners: MOCK_BANNERS, categories: MOCK_CATEGORIES, hotProducts: MOCK_PRODUCTS.slice(0,6), recommendProducts: MOCK_PRODUCTS};
  },

  getCategories: function() {
    var cached = cacheGet("api_cats");
    if (cached) return cached;
    fetchRemote("/categories").then(function(d) { if (d) cacheSet("api_cats", d); });
    return MOCK_CATEGORIES;
  },

  getProducts: function(category, page, pageSize) {
    var q = "?page=" + (page||1) + "&pageSize=" + (pageSize||20);
    if (category) q += "&category=" + encodeURIComponent(category);
    var cacheKey = "api_prods_" + (category||"all") + "_" + (page||1);
    var cached = cacheGet(cacheKey);
    if (cached) return cached;
    var self = this;
    fetchRemote("/products" + q).then(function(d) {
      if (d) {
        norm(d.list);
        cacheSet(cacheKey, {list: d.list||[], total: d.total||0});
        // Also update or clear other cached pages
        cacheSet("api_prods_all_1", {list: d.list||[], total: d.total||0});
      }
    });
    var list = MOCK_PRODUCTS;
    if (category && category !== "推荐") list = list.filter(function(p) { return p.category === category; });
    var start = ((page||1)-1) * (pageSize||20);
    return {list: list.slice(start, start+(pageSize||20)), total: list.length};
  },

  getProductDetail: function(id) {
    var cached = cacheGet("api_prod_" + id);
    if (cached) return cached;
    fetchRemote("/products/" + id).then(function(d) { if (d) { norm([d]); cacheSet("api_prod_" + id, d); } });
    return MOCK_PRODUCTS.find(function(p) { return p.id === id; }) || null;
  },

  searchProducts: function(keyword) {
    if (!keyword) return [];
    var cached = cacheGet("api_search_" + keyword);
    if (cached) return cached;
    fetchRemote("/search?keyword=" + encodeURIComponent(keyword)).then(function(d) { if (d) { norm(d); cacheSet("api_search_" + keyword, d); } });
    var kw = keyword.toLowerCase();
    return MOCK_PRODUCTS.filter(function(p) { return p.name.toLowerCase().includes(kw) || p.tags.some(function(t) { return t.toLowerCase().includes(kw); }); });
  },

  submitOrder: function(items, total) {
    // Try POST to server first (fire & forget)
    postRemote("/order", {items: items, totalPrice: total}).then(function(r) {
      if (r && r.data) {
        // Server accepted order
        var localOrders = cacheGet("orders") || [];
        var order = {id: Date.now(), orderId: r.data.orderId || ("ORD"+Date.now()), status: "pending_pay", items: items, totalPrice: total, createTime: Date.now()};
        localOrders.unshift(order);
        cacheSet("orders", localOrders);
      }
    });
    // Always save locally too (offline fallback)
    var localOrders = cacheGet("orders") || [];
    var order = {id: Date.now(), orderId: "ORD"+Date.now(), status: "pending_pay", items: items, totalPrice: total, createTime: Date.now()};
    localOrders.unshift(order);
    cacheSet("orders", localOrders);
    return {success: true, orderId: order.orderId, payAmount: total};
  }
};

module.exports = api;
