var fs = require("fs");
fs.writeFileSync("E:/wx-mall/admin/index.html", "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><title>优选商城管理系统</title><link rel=\"stylesheet\" href=\"/admin/css/admin.css\"></head><body><div id=\"app\"></div><script src=\"/admin/js/api.js\"></script><script src=\"/admin/js/app.js\"></script></body></html>", "utf8");
console.log("OK");
