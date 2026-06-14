# 优选商城 (wx-mall)

微信小程序电商项目，包含用户端小程序和管理后台。

## 功能特性

### 用户端
- 首页展示（轮播图、分类、热门商品、推荐商品）
- 商品分类浏览
- 商品搜索（支持搜索历史）
- 商品详情（图片、描述、评分）
- 购物车管理（添加、删除、数量调整）
- 订单创建与支付模拟
- 订单管理（列表、详情、状态跟踪）
- 收藏夹功能
- 地址管理（增删改查、默认地址）
- 优惠券领取与管理
- 用户登录（微信授权）

### 管理后台
- 数据仪表盘（销售额统计、订单趋势、热销排行）
- 商品管理（增删改查、上下架）
- 分类管理（增删改查、排序）
- 订单管理（列表、详情、发货/完成/取消）
- 用户管理（列表、搜索）
- 轮播图管理（增删改查、排序）
- 优惠券管理（增删改查、类型、有效期）

## 技术架构

- **前端**: 微信小程序原生开发
- **后端**: Node.js HTTP服务
- **数据库**: JSON文件存储
- **管理后台**: 纯JavaScript SPA

## 项目结构

```
wx-mall/
├── pages/           # 小程序页面
├── components/      # 可复用组件
├── utils/           # 工具函数
├── server/          # Node.js后端服务
├── admin/           # 管理后台Web应用
├── images/          # 图片资源
└── styles/          # 全局样式
```

## 快速开始

### 启动后端服务

```bash
cd server
node server.js
```

服务将在 http://localhost:3000 启动

### 管理后台

访问 http://localhost:3000 进入管理后台

- 用户名: admin
- 密码: admin123

### 小程序开发

1. 使用微信开发者工具打开项目
2. 配置 AppID（项目已配置: wx6782c3da65d3fe62）
3. 编译运行

## API接口

### 用户端接口（无需认证）
- `GET /api/mini/home` - 首页数据
- `GET /api/mini/products` - 商品列表
- `GET /api/mini/products/:id` - 商品详情
- `GET /api/mini/categories` - 分类列表
- `GET /api/mini/search` - 搜索商品
- `POST /api/mini/order` - 创建订单
- `POST /api/mini/pay` - 支付订单

### 管理端接口（需要JWT认证）
- `POST /api/admin/login` - 管理员登录
- `GET /api/admin/check` - 验证登录状态
- `GET /api/admin/dashboard/stats` - 仪表盘统计
- 商品、分类、订单、用户、轮播图、优惠券的CRUD接口

## 数据存储

- **本地存储**: 购物车、收藏、地址、搜索历史、订单
- **服务端存储**: JSON文件（server/data/目录下）

## 注意事项

1. 项目支持离线模式，无后端时使用本地Mock数据
2. 管理后台密码建议在生产环境中修改
3. JSON文件存储适合小型项目，生产环境建议使用数据库

## License

MIT
