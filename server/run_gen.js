var f = require("fs");
var c = f.readFileSync("E:/wx-mall/server/gen_app.js", "utf8");
// The problem: the for loop uses backslash-quotes which is wrong
// Old: for (var k in [\"categories\",\"orders\",\"users\",\"banners\",\"coupons\"]) {
// New: for (var k in ["categories","orders","users","banners","coupons"]) {
c = c.replace(
  '[\"categories\",\"orders\",\"users\",\"banners\",\"coupons\"]',
  '["categories","orders","users","banners","coupons"]'
);
f.writeFileSync("E:/wx-mall/server/gen_app.js", c, "utf8");
console.log("fixed and executed");
// Now run the generator
require("./gen_app.js");
