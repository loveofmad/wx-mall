const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const url = require("url");

const PORT = 3000;
const DATA_DIR = path.join(__dirname, "data");
const ADMIN_USER = "admin";
const ADMIN_PASS = crypto.createHash("md5").update("admin123").digest("hex");
const TOKEN_SECRET = "wx-mall-admin-secret-2024";

const DB = {
  _tables: {},
  _init() {
    for (const f of fs.readdirSync(DATA_DIR)) {
      if (f.endsWith(".json")) {
        const name = f.replace(".json", "");
        this._tables[name] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), "utf8"));
      }
    }
  },
  _save(name) {
    fs.writeFileSync(path.join(DATA_DIR, name + ".json"), JSON.stringify(this._tables[name], null, 2), "utf8");
  },
  all(name) { return this._tables[name] || []; },
  find(name, pred) { return (this._tables[name] || []).find(pred); },
  insert(name, item) {
    const table = this._tables[name] || [];
    item.id = table.length ? Math.max(...table.map(i => i.id)) + 1 : 1;
    item.createTime = Date.now();
    table.push(item);
    this._save(name);
    return item;
  },
  update(name, id, updates) {
    const table = this._tables[name] || [];
    const idx = table.findIndex(i => i.id === id);
    if (idx === -1) return null;
    Object.assign(table[idx], updates, { id });
    this._save(name);
    return table[idx];
  },
  delete(name, id) {
    const table = this._tables[name] || [];
    const idx = table.findIndex(i => i.id === id);
    if (idx === -1) return false;
    table.splice(idx, 1);
    this._save(name);
    return true;
  },
};
DB._init();

function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 86400000 * 7 })).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(header + "." + body).digest("base64url");
  return header + "." + body + "." + sig;
}

function verifyToken(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(parts[0] + "." + parts[1]).digest("base64url");
    if (sig !== parts[2]) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch { resolve({}); }
    });
  });
}

function sendJSON(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json;charset=utf-8", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" });
  res.end(JSON.stringify(data));
}

function getQuery(req) {
  return Object.fromEntries(new URL(req.url, "http://localhost").searchParams);
}

function requireAdmin(req) {
  const auth = req.headers["authorization"] || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  return verifyToken(token);
}

const routes = {};
function route(method, pathname, handler, needAuth = true) {
  routes[method + ":" + pathname] = { handler, needAuth };
}

route("POST", "/api/admin/login", async (req, res) => {
  const body = await parseBody(req);
  if (body.username !== ADMIN_USER || crypto.createHash("md5").update(body.password || "").digest("hex") !== ADMIN_PASS) {
    return sendJSON(res, 401, { code: 1, msg: "用户名或密码错误" });
  }
  const token = createToken({ id: 1, username: ADMIN_USER, role: "admin" });
  sendJSON(res, 200, { code: 0, data: { token, user: { id: 1, username: ADMIN_USER, nickname: "管理员", role: "admin" } } });
}, false);

route("GET", "/api/admin/check", async (req, res) => {
  const user = requireAdmin(req);
  if (!user) return sendJSON(res, 401, { code: 1, msg: "登录已过期" });
  sendJSON(res, 200, { code: 0, data: { id: user.id, username: user.username, role: user.role } });
});

route("GET", "/api/admin/dashboard/stats", async (req, res) => {
  const orders = DB.all("orders");
  const products = DB.all("products");
  const users = DB.all("users");
  const totalSales = orders.reduce((s, o) => s + o.totalPrice, 0);
  const todayOrders = orders.filter(o => o.createTime > Date.now() - 86400000);
  const todaySales = todayOrders.reduce((s, o) => s + o.totalPrice, 0);
  const salesData = [];
  for (let i = 29; i >= 0; i--) {
    const dayStart = new Date(Date.now() - i * 86400000);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart.getTime() + 86400000);
    const dayOrders = orders.filter(o => o.createTime >= dayStart.getTime() && o.createTime < dayEnd.getTime());
    salesData.push({ date: (dayStart.getMonth() + 1) + "/" + dayStart.getDate(), sales: dayOrders.reduce((s, o) => s + o.totalPrice, 0), orders: dayOrders.length });
  }
  const productSales = {};
  orders.forEach(o => (o.items || []).forEach(item => { productSales[item.name] = (productSales[item.name] || 0) + item.count; }));
  const topProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count }));
  sendJSON(res, 200, { code: 0, data: { totalSales: totalSales.toFixed(2), totalOrders: orders.length, totalProducts: products.length, totalUsers: users.length, todaySales: todaySales.toFixed(2), todayOrders: todayOrders.length, weekOrders: orders.filter(o => o.createTime > Date.now() - 604800000).length, salesData, topProducts } });
});

route("GET", "/api/admin/products", async (req, res) => {
  const q = getQuery(req); let list = DB.all("products"); const page = parseInt(q.page) || 1; const pageSize = parseInt(q.pageSize) || 20;
  if (q.keyword) { const kw = q.keyword.toLowerCase(); list = list.filter(p => p.name.toLowerCase().includes(kw) || (p.tags || []).some(t => t.toLowerCase().includes(kw))); }
  if (q.categoryId) list = list.filter(p => p.categoryId === parseInt(q.categoryId));
  if (q.status) list = list.filter(p => p.status === q.status);
  const total = list.length; const start = (page - 1) * pageSize;
  sendJSON(res, 200, { code: 0, data: { list: list.slice(start, start + pageSize), total, page, pageSize } });
});

route("GET", /^\/api\/admin\/products\/(\d+)$/, async (req, res, m) => {
  const p = DB.find("products", i => i.id === parseInt(m[1]));
  if (!p) return sendJSON(res, 404, { code: 1, msg: "商品不存在" });
  sendJSON(res, 200, { code: 0, data: p });
});

route("POST", "/api/admin/products", async (req, res) => {
  const body = await parseBody(req);
  if (!body.name) return sendJSON(res, 400, { code: 1, msg: "请填写商品名称" });
  const cat = DB.find("categories", c => c.id === body.categoryId);
  const product = DB.insert("products", { name: body.name, price: parseFloat(body.price) || 0, originalPrice: parseFloat(body.originalPrice) || 0, stock: parseInt(body.stock) || 0, sales: 0, images: body.images || [], rating: 5.0, categoryId: body.categoryId || 0, categoryName: cat ? cat.name : "", tags: body.tags || [], desc: body.desc || "", status: body.status || "off" });
  sendJSON(res, 200, { code: 0, data: product });
});

route("PUT", /^\/api\/admin\/products\/(\d+)$/, async (req, res, m) => {
  const body = await parseBody(req);
  const id = parseInt(m[1]);
  if (body.categoryId) { const cat = DB.find("categories", c => c.id === body.categoryId); if (cat) body.categoryName = cat.name; }
  const updated = DB.update("products", id, body);
  if (!updated) return sendJSON(res, 404, { code: 1, msg: "商品不存在" });
  sendJSON(res, 200, { code: 0, data: updated });
});

route("DELETE", /^\/api\/admin\/products\/(\d+)$/, async (req, res, m) => {
  DB.delete("products", parseInt(m[1]));
  sendJSON(res, 200, { code: 0, msg: "操作成功" });
});

route("GET", "/api/admin/categories", async (req, res) => {
  sendJSON(res, 200, { code: 0, data: DB.all("categories") });
});
route("POST", "/api/admin/categories", async (req, res) => {
  const body = await parseBody(req);
  if (!body.name) return sendJSON(res, 400, { code: 1, msg: "请填写分类名称" });
  const cat = DB.insert("categories", { name: body.name, icon: body.icon || "", sortOrder: parseInt(body.sortOrder) || 0 });
  sendJSON(res, 200, { code: 0, data: cat });
});
route("PUT", /^\/api\/admin\/categories\/(\d+)$/, async (req, res, m) => {
  const updated = DB.update("categories", parseInt(m[1]), await parseBody(req));
  if (!updated) return sendJSON(res, 404, { code: 1, msg: "分类不存在" });
  sendJSON(res, 200, { code: 0, data: updated });
});
route("DELETE", /^\/api\/admin\/categories\/(\d+)$/, async (req, res, m) => {
  DB.delete("categories", parseInt(m[1]));
  sendJSON(res, 200, { code: 0, msg: "操作成功" });
});

route("GET", "/api/admin/orders", async (req, res) => {
  const q = getQuery(req); let list = DB.all("orders"); const page = parseInt(q.page) || 1; const pageSize = parseInt(q.pageSize) || 20;
  if (q.status) list = list.filter(o => o.status === q.status);
  if (q.keyword) { const kw = q.keyword.toLowerCase(); list = list.filter(o => o.orderId.toLowerCase().includes(kw) || (o.userName || "").toLowerCase().includes(kw)); }
  list.sort((a, b) => b.createTime - a.createTime);
  const total = list.length; const start = (page - 1) * pageSize;
  sendJSON(res, 200, { code: 0, data: { list: list.slice(start, start + pageSize), total, page, pageSize } });
});
route("GET", /^\/api\/admin\/orders\/(\d+)$/, async (req, res, m) => {
  const o = DB.find("orders", i => i.id === parseInt(m[1]));
  if (!o) return sendJSON(res, 404, { code: 1, msg: "订单不存在" });
  sendJSON(res, 200, { code: 0, data: o });
});
route("PUT", /^\/api\/admin\/orders\/(\d+)\/status$/, async (req, res, m) => {
  const body = await parseBody(req);
  const id = parseInt(m[1]);
  const updates = { status: body.status };
  if (body.status === "shipped") updates.shipTime = Date.now();
  if (body.status === "completed") updates.receiveTime = Date.now();
  const updated = DB.update("orders", id, updates);
  if (!updated) return sendJSON(res, 404, { code: 1, msg: "订单不存在" });
  sendJSON(res, 200, { code: 0, data: updated });
});
route("DELETE", /^\/api\/admin\/orders\/(\d+)$/, async (req, res, m) => {
  DB.delete("orders", parseInt(m[1]));
  sendJSON(res, 200, { code: 0, msg: "操作成功" });
});

route("GET", "/api/admin/users", async (req, res) => {
  const q = getQuery(req); let list = DB.all("users"); const page = parseInt(q.page) || 1; const pageSize = parseInt(q.pageSize) || 20;
  if (q.keyword) { const kw = q.keyword.toLowerCase(); list = list.filter(u => (u.nickName || "").toLowerCase().includes(kw) || (u.phone || "").includes(kw)); }
  list.sort((a, b) => b.createTime - a.createTime);
  const total = list.length; const start = (page - 1) * pageSize;
  sendJSON(res, 200, { code: 0, data: { list: list.slice(start, start + pageSize), total, page, pageSize } });
});

route("GET", "/api/admin/banners", async (req, res) => {
  sendJSON(res, 200, { code: 0, data: DB.all("banners").sort((a, b) => a.sortOrder - b.sortOrder) });
});
route("POST", "/api/admin/banners", async (req, res) => {
  const body = await parseBody(req);
  if (!body.title || !body.imageUrl) return sendJSON(res, 400, { code: 1, msg: "请填写标题和图片" });
  const banner = DB.insert("banners", { title: body.title, imageUrl: body.imageUrl, linkUrl: body.linkUrl || "", sortOrder: parseInt(body.sortOrder) || 0, status: body.status || "on" });
  sendJSON(res, 200, { code: 0, data: banner });
});
route("PUT", /^\/api\/admin\/banners\/(\d+)$/, async (req, res, m) => {
  const updated = DB.update("banners", parseInt(m[1]), await parseBody(req));
  if (!updated) return sendJSON(res, 404, { code: 1, msg: "轮播图不存在" });
  sendJSON(res, 200, { code: 0, data: updated });
});
route("DELETE", /^\/api\/admin\/banners\/(\d+)$/, async (req, res, m) => {
  DB.delete("banners", parseInt(m[1]));
  sendJSON(res, 200, { code: 0, msg: "操作成功" });
});

route("GET", "/api/admin/coupons", async (req, res) => { sendJSON(res, 200, { code: 0, data: DB.all("coupons") }); });
route("POST", "/api/admin/coupons", async (req, res) => {
  const body = await parseBody(req);
  if (!body.name) return sendJSON(res, 400, { code: 1, msg: "请填写优惠券名称" });
  const coupon = DB.insert("coupons", { name: body.name, type: body.type || "cash", discount: parseFloat(body.discount) || 0, minAmount: parseFloat(body.minAmount) || 0, totalCount: parseInt(body.totalCount) || 0, usedCount: 0, startTime: body.startTime || Date.now(), endTime: body.endTime || (Date.now() + 2592000000), status: body.status || "on" });
  sendJSON(res, 200, { code: 0, data: coupon });
});
route("PUT", /^\/api\/admin\/coupons\/(\d+)$/, async (req, res, m) => {
  const updated = DB.update("coupons", parseInt(m[1]), await parseBody(req));
  if (!updated) return sendJSON(res, 404, { code: 1, msg: "优惠券不存在" });
  sendJSON(res, 200, { code: 0, data: updated });
});
route("DELETE", /^\/api\/admin\/coupons\/(\d+)$/, async (req, res, m) => {
  DB.delete("coupons", parseInt(m[1]));
  sendJSON(res, 200, { code: 0, msg: "操作成功" });
});

route("GET", "/api/mini/home", async (req, res) => {
  const banners = DB.all("banners").filter(b => b.status === "on").sort((a, b) => a.sortOrder - b.sortOrder);
  const categories = DB.all("categories").sort((a, b) => a.sortOrder - b.sortOrder);
  const products = DB.all("products").filter(p => p.status === "on");
  sendJSON(res, 200, { code: 0, data: { banners, categories, hotProducts: products.sort((a, b) => b.sales - a.sales).slice(0, 6), recommendProducts: products.slice(0, 20) } });
}, false);

route("GET", "/api/mini/products", async (req, res) => {
  const q = getQuery(req); let list = DB.all("products").filter(p => p.status === "on");
  const page = parseInt(q.page) || 1; const pageSize = parseInt(q.pageSize) || 20;
  if (q.category && q.category !== "全部") list = list.filter(p => p.categoryName === q.category);
  if (q.keyword) { const kw = q.keyword.toLowerCase(); list = list.filter(p => p.name.toLowerCase().includes(kw) || (p.tags || []).some(t => t.includes(kw))); }
  const total = list.length; const start = (page - 1) * pageSize;
  sendJSON(res, 200, { code: 0, data: { list: list.slice(start, start + pageSize), total } });
}, false);

route("GET", /^\/api\/mini\/products\/(\d+)$/, async (req, res, m) => {
  const p = DB.find("products", i => i.id === parseInt(m[1]));
  if (!p || p.status !== "on") return sendJSON(res, 404, { code: 1, msg: "商品不存在" });
  sendJSON(res, 200, { code: 0, data: p });
}, false);

route("GET", "/api/mini/categories", async (req, res) => {
  sendJSON(res, 200, { code: 0, data: DB.all("categories").sort((a, b) => a.sortOrder - b.sortOrder) });
}, false);

route("GET", "/api/mini/search", async (req, res) => {
  const q = getQuery(req);
  if (!q.keyword) return sendJSON(res, 200, { code: 0, data: [] });
  const kw = q.keyword.toLowerCase();
  sendJSON(res, 200, { code: 0, data: DB.all("products").filter(p => p.status === "on" && (p.name.toLowerCase().includes(kw) || (p.tags || []).some(t => t.toLowerCase().includes(kw)))).slice(0, 20) });
}, false);

route("POST", "/api/mini/order", async (req, res) => {
  const body = await parseBody(req);
  if (!body.items || !body.items.length) return sendJSON(res, 400, { code: 1, msg: "请添加商品" });
  const order = DB.insert("orders", { orderId: "ORD" + Date.now(), userId: body.userId || 0, userName: body.userName || "微信用户", status: "pending_pay", items: body.items, totalPrice: body.totalPrice || body.items.reduce((s, i) => s + i.price * i.count, 0), totalCount: body.items.reduce((s, i) => s + i.count, 0), address: body.address || {}, remark: body.remark || "", payTime: null, shipTime: null, receiveTime: null, store: "优选商城" });
  sendJSON(res, 200, { code: 0, data: { success: true, orderId: order.orderId, payAmount: order.totalPrice } });
}, false);

route("POST", "/api/mini/pay", async (req, res) => {
  const body = await parseBody(req);
  const order = DB.find("orders", o => o.id === body.orderId);
  if (!order) return sendJSON(res, 404, { code: 1, msg: "订单不存在" });
  DB.update("orders", order.id, { status: "pending_ship", payTime: Date.now() });
  sendJSON(res, 200, { code: 0, data: { success: true, msg: "支付成功" } });
}, false);

async function handleRequest(req, res) {
  const parsed = url.parse(req.url);
  const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  if (req.method === "OPTIONS") return sendJSON(res, 204, "");

  if (pathname.startsWith("/admin") || pathname === "/") {
    let filePath = pathname === "/" || pathname === "/admin" ? "/admin/index.html" : pathname;
    filePath = path.join(__dirname, "..", filePath);
    const ext = path.extname(filePath);
    const mime = { ".html": "text/html;charset=utf-8", ".css": "text/css;charset=utf-8", ".js": "application/javascript;charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
    try {
      const content = fs.readFileSync(filePath);
      res.writeHead(200, { "Content-Type": mime[ext] || "application/octet-stream" });
      res.end(content);
    } catch {
      try {
        const index = fs.readFileSync(path.join(__dirname, "..", "admin", "index.html"));
        res.writeHead(200, { "Content-Type": "text/html;charset=utf-8" });
        res.end(index);
      } catch { sendJSON(res, 404, { code: 1, msg: "Not Found" }); }
    }
    return;
  }

  for (const [key, r] of Object.entries(routes)) {
    const [rmethod, rpath] = key.split(":");
    if (rmethod !== req.method) continue;
    let match = null;
    if (typeof rpath === "string" && rpath === pathname) match = [];
    else if (rpath instanceof RegExp) match = pathname.match(rpath);
    if (match !== null && match !== undefined) {
      if (r.needAuth && !requireAdmin(req)) return sendJSON(res, 401, { code: 1, msg: "登录已过期" });
      return await r.handler(req, res, match);
    }
  }
  sendJSON(res, 404, { code: 1, msg: "页面不存在" });
}

const server = http.createServer(handleRequest);
server.listen(PORT, "0.0.0.0", () => {
  console.log("┌────────────────────────────────────┐");
  console.log("│  优选商城管理系统                    │");
  console.log("├────────────────────────────────────┤");
  console.log("│  地址: http://localhost:" + PORT + "/       │");
  console.log("│  API接口:  http://localhost:" + PORT + "/api/│");
  console.log("├────────────────────────────────────┤");
  console.log("│  账号: admin / admin123             │");
  console.log("└────────────────────────────────────┘");
});
