import json

products = [
    {"id": 1001, "name": "\u7b80\u7ea6\u7eaf\u68c9T\u6064", "price": 79.9, "originalPrice": 159, "stock": 500, "sales": 2856, "images": ["https://picsum.photos/seed/p1/400/400"], "rating": 4.8, "categoryId": 1, "categoryName": "\u670d\u88c5", "tags": ["\u7b80\u7ea6", "\u7eaf\u68c9"], "desc": "\u7b80\u7ea6\u8212\u9002\u7684\u7eaf\u68c9T\u6064\uff0c\u7ecf\u5178\u767e\u642d\u6b3e\u5f0f\uff0c\u67d4\u8f6f\u900f\u6c14", "status": "on", "createTime": 1780846591082},
    {"id": 1002, "name": "\u84dd\u7259\u65e0\u7ebf\u8033\u673a", "price": 199, "originalPrice": 399, "stock": 1000, "sales": 15230, "images": ["https://picsum.photos/seed/p2/400/400"], "rating": 4.8, "categoryId": 2, "categoryName": "\u6570\u7801", "tags": ["\u84dd\u7259", "\u7eed\u822a30h"], "desc": "\u771f\u65e0\u7ebf\u84dd\u72595.0\uff0c30\u5c0f\u65f6\u8d85\u957f\u7eed\u822a\uff0cIPX5\u9632\u6c34", "status": "on", "createTime": 1780846591082},
    {"id": 1003, "name": "\u667a\u80fd\u8fd0\u52a8\u624b\u8868", "price": 149, "originalPrice": 299, "stock": 800, "sales": 8712, "images": ["https://picsum.photos/seed/p3/400/400"], "rating": 4.8, "categoryId": 2, "categoryName": "\u6570\u7801", "tags": ["\u8fd0\u52a8\u76d1\u6d4b", "\u9632\u6c34"], "desc": "24\u5c0f\u65f6\u5fc3\u7387\u76d1\u6d4b\uff0cIP68\u9632\u6c34\uff0c14\u5929\u8d85\u957f\u7eed\u822a", "status": "on", "createTime": 1780846591082},
    {"id": 1004, "name": "\u8fd0\u52a8\u53cc\u80a9\u80cc\u5305", "price": 89, "originalPrice": 169, "stock": 300, "sales": 5623, "images": ["https://picsum.photos/seed/p4/400/400"], "rating": 4.8, "categoryId": 4, "categoryName": "\u8fd0\u52a8", "tags": ["\u5927\u5bb9\u91cf", "\u8f7b\u4fbf"], "desc": "\u5927\u5bb9\u91cf\u8f7b\u4fbf\u8fd0\u52a8\u80cc\u5305\uff0c\u9632\u6c34\u8010\u78e8\uff0c\u900f\u6c14\u8212\u9002", "status": "on", "createTime": 1780846591082},
    {"id": 1005, "name": "\u5145\u7535\u5b9d20000mAh", "price": 129, "originalPrice": 259, "stock": 2000, "sales": 21340, "images": ["https://picsum.photos/seed/p5/400/400"], "rating": 4.8, "categoryId": 2, "categoryName": "\u6570\u7801", "tags": ["\u5feb\u5145", "\u4fbf\u643a"], "desc": "20000mAh\u5927\u5bb9\u91cf\uff0c65W\u5feb\u5145\uff0c\u8f7b\u8584\u4fbf\u643a\uff0c\u53ef\u4e0a\u98de\u673a", "status": "on", "createTime": 1780846591082}
]

with open(r'E:\wx-mall\server\data\products.json', 'w', encoding='utf-8') as f:
    json.dump(products, f, ensure_ascii=False, indent=2)

print('OK')
