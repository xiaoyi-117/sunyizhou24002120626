# 接口文档

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
说明：本文件只追加，不覆盖已有内容；所有接口以 /api 为前缀，统一返回 { code, msg, data }。
-->

## 2026-12-04 接口总览

通用返回格式：

```json
{ "code": 0, "msg": "ok", "data": {} }
```

列表接口额外返回 `Content-Range: 0-4/20` 与 `X-Total-Count: 20` 响应头，前端据此显示总数。

鉴权方式：登录后前端在请求头携带 `Authorization: Bearer <access_token>`；后台写接口与统计接口要求 `role = 'admin'`。

### 1. 健康检查

- 路径：`GET /api/health`
- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "port": 8626, "mode": "express-mysql", "time": "2026-12-04T08:00:00.000Z" } }
```

### 2. 商家列表

- 路径：`GET /api/merchants`
- 请求参数：`category`、`city`、`status`、`keyword`、`sort`（id_asc/id_desc/rating_desc/monthly_sales_desc/delivery_time_asc/delivery_fee_asc）、`limit`、`offset`
- 请求示例：`/api/merchants?status=open&sort=monthly_sales_desc&limit=10&offset=0`
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "id": 1, "name": "招牌红烧牛肉面", "category": "面食", "rating": 4.9, "monthly_sales": 3200, "min_order": 15, "delivery_fee": 2, "delivery_time": 25, "status": "open" }] }
```

### 3. 商家详情

- 路径：`GET /api/merchants/:id`
- 请求示例：`/api/merchants/1`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 1, "name": "招牌红烧牛肉面" } }`

### 4. 商家菜品

- 路径：`GET /api/merchants/:id/dishes`
- 请求参数：`status`、`category`、`keyword`、`sort`、`limit`、`offset`
- 请求示例：`/api/merchants/1/dishes?status=on&sort=sales_desc`
- 响应示例：`{ "code": 0, "msg": "ok", "data": [{ "id": 1, "merchant_id": 1, "name": "招牌红烧牛肉面", "price": 23.5, "status": "on" }] }`

### 5. 新增 / 修改 / 删除商家（管理员）

- 路径：`POST /api/merchants`、`PATCH /api/merchants/:id`、`DELETE /api/merchants/:id`
- 请求体示例：

```json
{ "name": "新商家", "category": "快餐", "rating": 4.8, "monthly_sales": 0, "min_order": 15, "delivery_fee": 2, "delivery_time": 30, "status": "open", "intro": "简介" }
```

- 响应示例：`{ "code": 0, "msg": "创建成功", "data": { "id": 9, "name": "新商家" } }`

### 6. 菜品列表

- 路径：`GET /api/dishes`
- 请求参数：`merchantId`、`status`、`category`、`keyword`、`sort`（id_asc/id_desc/sales_desc/price_asc/price_desc）、`limit`、`offset`、`withMerchant=1`
- 请求示例：`/api/dishes?status=on&sort=sales_desc&limit=10&withMerchant=1`
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "id": 1, "merchant_id": 1, "name": "招牌红烧牛肉面", "price": 23.5, "image": "images/dishes/dish-01.jpg", "syz_merchant": { "id": 1, "name": "招牌红烧牛肉面", "delivery_fee": 2, "delivery_time": 25 } }] }
```

### 7. 菜品详情

- 路径：`GET /api/dishes/:id`
- 请求示例：`/api/dishes/1`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 1, "name": "招牌红烧牛肉面", "syz_merchant": { "id": 1, "name": "招牌红烧牛肉面" } } }`

### 8. 新增 / 修改 / 删除菜品（管理员）

- 路径：`POST /api/dishes`、`PATCH /api/dishes/:id`、`DELETE /api/dishes/:id`
- 请求体示例：

```json
{ "merchant_id": 1, "name": "新菜品", "category": "面食", "price": 20, "origin_price": 25, "image": "images/dishes/dish-01.jpg", "sales": 0, "status": "on", "intro": "简介" }
```

- 响应示例：`{ "code": 0, "msg": "创建成功", "data": { "id": 17, "name": "新菜品" } }`

### 9. 订单列表

- 路径：`GET /api/orders`
- 请求参数：`userId`、`merchantId`、`status`、`keyword`、`sort`（created_at_desc/created_at_asc/amount_desc/id_desc/id_asc）、`limit`、`offset`、`withRelations=1`
- 请求示例：`/api/orders?status=paid&sort=id_desc&limit=6&withRelations=1`
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "id": 10, "user_id": 2, "merchant_id": 1, "dish_id": 1, "qty": 1, "amount": 23.5, "address": "大连东软信息学院 A3 宿舍", "status": "paid", "syz_merchant": { "id": 1, "name": "招牌红烧牛肉面" }, "syz_dish": { "id": 1, "name": "招牌红烧牛肉面", "price": 23.5 } }] }
```

### 10. 订单详情

- 路径：`GET /api/orders/:id`
- 请求示例：`/api/orders/1`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 1, "status": "pending", "syz_merchant": {}, "syz_dish": {} } }`

### 11. 创建订单

- 路径：`POST /api/orders`
- 请求体示例：

```json
{ "merchant_id": 1, "dish_id": 1, "qty": 1, "amount": 23.5, "address": "大连东软信息学院 A3 宿舍", "status": "pending" }
```

- 说明：已登录时后端自动使用 token 中的用户 id，未登录写 null
- 响应示例：`{ "code": 0, "msg": "下单成功", "data": { "id": 11, "qty": 1, "amount": 23.5 } }`

### 12. 修改 / 删除订单（管理员）

- 路径：`PATCH /api/orders/:id`、`DELETE /api/orders/:id`
- 请求体示例：`{ "status": "done", "address": "大连东软信息学院", "qty": 2 }`
- 响应示例：`{ "code": 0, "msg": "修改成功", "data": { "id": 1, "status": "done" } }`

### 13. 注册

- 路径：`POST /api/auth/register`
- 请求体示例：`{ "email": "new@demo.com", "password": "123456", "nickname": "新用户" }`
- 响应示例：

```json
{ "code": 0, "msg": "注册成功", "data": { "access_token": "xxx", "token_type": "bearer", "expires_in": 7200, "user": { "id": 9, "email": "new@demo.com", "nickname": "新用户", "role": "user" } } }
```

### 14. 登录

- 路径：`POST /api/auth/login`
- 请求体示例：`{ "email": "admin@demo.com", "password": "admin123" }`
- 响应示例：`{ "code": 0, "msg": "登录成功", "data": { "access_token": "xxx", "token_type": "bearer", "expires_in": 7200, "user": { "id": 1, "email": "admin@demo.com", "nickname": "管理员", "role": "admin" } } }`

### 15. 当前用户资料

- 路径：`GET /api/auth/profile`
- 请求头：`Authorization: Bearer <access_token>`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 1, "email": "admin@demo.com", "nickname": "管理员", "role": "admin" } }`

### 16. 用户公开资料

- 路径：`GET /api/users/:id`
- 请求示例：`/api/users/1`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "id": 1, "email": "admin@demo.com", "nickname": "管理员", "role": "admin" } }`

### 17. 菜品分类统计（管理员）

- 路径：`GET /api/stats/category`
- 响应示例：`{ "code": 0, "msg": "ok", "data": [{ "name": "面食", "total": 4 }, { "name": "饮品", "total": 3 }] }`

### 18. 近 7 天订单统计（管理员）

- 路径：`GET /api/stats/daily`
- 响应示例：`{ "code": 0, "msg": "ok", "data": [{ "day": "12-04", "orders": 2, "amount": 47 }] }`

### 19. 后台汇总统计（管理员）

- 路径：`GET /api/stats/summary`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "merchants": 8, "dishes": 16, "orders": 10, "revenue": 326 } }`

### 20. AI 选餐

- 路径：`POST /api/ai/pick`
- 请求体示例：`{ "mood": "预算 50 元，想吃面和饮品" }`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "reply": "推荐……", "model": "local-rule" } }`
