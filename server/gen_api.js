const fs = require("fs");

// Chinese product names as direct Unicode (these are safe, they decode correctly)
const PRODS = [
  { id: 1001, name: "简约纯棉T恤", price: 79.9, originalPrice: 159, sales: 2856, images: ["https://picsum.photos/seed/p1/400/400"], rating: 4.8, category: "服装", tags: ["棉质", "透气"], desc: "优质新疆长绒棉，亲肤透气，简约百搭款" },
  { id: 1002, name: "无线蓝牙耳机", price: 199, originalPrice: 399, sales: 15230, images: ["https://picsum.photos/seed/p2/400/400"], rating: 4.8, category: "数码", tags: ["降噪", "续航30h"], desc: "主动降噪，30小时长续航，IPX5防水" },
  { id: 1003, name: "智能运动手环", price: 149, originalPrice: 299, sales: 8712, images: ["https://picsum.photos/seed/p3/400/400"], rating: 4.8, category: "数码", tags: ["心率监测", "防水"], desc: "24小时心率血氧监测，IP68防水，14天续航" },
  { id: 1004, name: "天然护肤乳液", price: 89, originalPrice: 169, sales: 5623, images: ["https://picsum.photos/seed/p4/400/400"], rating: 4.8, category: "美妆", tags: ["保湿", "温和"], desc: "天然植物萃取，深层保湿不油腻" },
  { id: 1005, name: "便携充电宝20000mAh", price: 129, originalPrice: 259, sales: 21340, images: ["https://picsum.photos/seed/p5/400/400"], rating: 4.8, category: "数码", tags: ["大容量", "快充"], desc: "20000mAh大容量，支持65W快充，轻薄便携" },
  { id: 1006, name: "休闲运动鞋", price: 259, originalPrice: 499, sales: 4301, images: ["https://picsum.photos/seed/p6/400/400"], rating: 4.8, category: "运动", tags: ["缓震", "轻量"], desc: "轻量缓震，透气网面，适合日常慢跑" },
  { id: 1007, name: "保温杯500ml", price: 69, originalPrice: 129, sales: 9876, images: ["https://picsum.photos/seed/p7/400/400"], rating: 4.8, category: "家居", tags: ["316不锈钢", "保温"], desc: "316不锈钢内胆，12小时保温，食品级硅胶圈" },
  { id: 1008, name: "机械键盘青轴", price: 329, originalPrice: 599, sales: 3421, images: ["https://picsum.photos/seed/p8/400/400"], rating: 4.8, category: "数码", tags: ["青轴", "RGB"], desc: "Cherry原厂青轴，RGB背光，PBT键帽" },
  { id: 1009, name: "男士商务背包", price: 189, originalPrice: 369, sales: 6543, images: ["https://picsum.photos/seed/p9/400/400"], rating: 4.8, category: "箱包", tags: ["防水", "大容量"], desc: "防泼水面料，大容量分区，USB充电口" },
  { id: 1010, name: "真无线降噪耳机", price: 449, originalPrice: 899, sales: 7821, images: ["https://picsum.photos/seed/p9/400/400"], rating: 4.8, category: "数码", tags: ["降噪", "HiFi"], desc: "自适应降噪，HiFi级音质，支持无线充电" },
];

// For category names and banner titles, use \\uXXXX strings 
// In the output file, these become literal \uXXXX which JS decodes correctly
const CATS = [
  { id: 1, name: "\\u63a8\\u8350", icon: "\\U0001f525" },
  { id: 2, name: "\\u670d\\u88c5", icon: "\\U0001f454" },
  { id: 3, name: "\\u6570\\u7801", icon: "\\U0001f4f1" },
  { id: 4, name: "\\u7f8e\\u5986", icon: "\\U0001f495" },
  { id: 5, name: "\\u8fd0\\u52a8", icon: "\\u26bd" },
  { id: 6, name: "\\u5bb6\\u5c45", icon: "\\U0001f3d4" },
  { id: 7, name: "\\u7bb1\\u5305", icon: "\\U0001f392" },
  { id: 8, name: "\\u98df\\u54c1", icon: "\\U0001f36a" },
];

const BANNERS = [
  { id: 1, imageUrl: "https://picsum.photos/seed/p1/400/400", title: "\\u590f\\u5b63\\u65b0\\u54c17\\u6298\\u8d77" },
  { id: 2, imageUrl: "https://picsum.photos/seed/p2/400/400", title: "\\u6570\\u7801\\u72c2\\u6b22\\u8282" },
  { id: 3, imageUrl: "https://picsum.photos/seed/p3/400/400", title: "\\u4f1a\\u5458\\u4e13\\u4eab\\u4f18\\u60e0" },
];

let code = "const MOCK_DELAY = 300\\n\\n";
code += "const MOCK_PRODUCTS = " + JSON.stringify(PRODS, null, 2) + ";\\n\\n";

// For categories, write raw JS with \\u escapes (JSON.stringify would double-escape)
code += "const MOCK_CATEGORIES = [\\n";
for (const c of CATS) {
  code += "  { id: " + c.id + ", name: '" + c.name + "', icon: '" + c.icon + "' },\\n";
}
code += "];\\n\\n";

code += "const MOCK_BANNERS = [\\n";
for (const b of BANNERS) {
  code += "  { id: " + b.id + ", imageUrl: '" + b.imageUrl + "', title: '" + b.title + "' },\\n";
}
code += "];\\n\\n";

code += "const delay = ms => new Promise(r => setTimeout(r, ms));\\n\\n";
code += "const api = {\\n";
code += "  async getHomeData() {\\n";
code += "    await delay(MOCK_DELAY);\\n";
code += "    return {banners: MOCK_BANNERS, categories: MOCK_CATEGORIES, hotProducts: MOCK_PRODUCTS.slice(0, 6), recommendProducts: MOCK_PRODUCTS};\\n";
code += "  },\\n";
code += "  async getProducts(category, page, pageSize) {\\n";
code += "    await delay(MOCK_DELAY);\\n";
code += "    let list = MOCK_PRODUCTS;\\n";
code += "    if (category && category !== '推荐') {\\n";
code += "      list = list.filter(p => p.category === category);\\n";
code += "    }\\n";
code += "    const start = (page - 1) * pageSize;\\n";
code += "    return { list: list.slice(start, start + pageSize), total: list.length };\\n";
code += "  },\\n";
code += "  async getProductDetail(id) { await delay(200); return MOCK_PRODUCTS.find(item => item.id === id) || null },\\n";
code += "  async getCategories() { await delay(MOCK_DELAY); return MOCK_CATEGORIES },\\n";
code += "  async searchProducts(keyword) {\\n";
code += "    await delay(MOCK_DELAY);\\n";
code += "    if (!keyword) return [];\\n";
code += "    const kw = keyword.toLowerCase();\\n";
code += "    return MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(kw) || p.tags.some(t => t.toLowerCase().includes(kw)));\\n";
code += "  },\\n";
code += "  async submitOrder(items, total) { await delay(800); return { success: true, orderId: 'ORD' + Date.now(), payAmount: total } }\\n";
code += "};\\n\\n";
code += "module.exports = api;\\n";

fs.writeFileSync("E:/wx-mall/utils/api.js", code, "utf8");
console.log("Written OK");
console.log("File size:", code.length);
