# 接口文档（学号 24002120626 · 孙溢周）

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
-->

- 接口基地址：`http://localhost:8626`
- 数据接口：自建 Node 服务，前缀 `/rest/v1/`
- 鉴权接口：自建 Node 服务，前缀 `/auth/v1/`
- 大模型代理：自建 Node 服务，前缀 `/functions/v1/`
- 前端统一请求封装：`js/common.js` 的 `syz_request()`，把响应包装成 `{ code, message, data }`

| 公共请求头 | 值 |
|---|---|
| apikey | 可省略（本地后端不校验） |
| Authorization | `Bearer <登录后的 access_token>`，查询公开数据时可省略 |
| Content-Type | `application/json` |

---

## 1. 商家列表（分页）

`GET /rest/v1/syz_merchant?select=*&status=eq.open&order=monthly_sales.desc&limit=5&offset=0`

响应示例：

```json
[
  { "id": 5, "name": "鲜果茶铺", "category": "饮品", "rating": 4.9, "monthly_sales": 4260, "delivery_fee": 0, "min_order": 10, "delivery_time": 18, "banner": "images/shops/shop-05.jpg", "status": "open" }
]
```

## 2. 商家详情（按 id）

`GET /rest/v1/syz_merchant?select=*&id=eq.3`

响应示例：

```json
[
  { "id": 3, "name": "轻食日记", "category": "轻食", "city": "大连", "rating": 4.8, "monthly_sales": 880, "intro": "低卡轻食……", "status": "open" }
]
```

## 3. 商家搜索

`GET /rest/v1/syz_merchant?select=*&name=ilike.*面*&order=rating.desc`

响应示例：

```json
[
  { "id": 2, "name": "番茄鸡蛋面馆", "category": "快餐", "rating": 4.7, "monthly_sales": 1600, "delivery_fee": 2, "min_order": 15, "delivery_time": 25, "status": "open" }
]
```

## 4. 商家下的菜品列表

`GET /rest/v1/syz_dish?select=*&merchant_id=eq.3&status=eq.on&order=sales.desc`

响应示例：

```json
[
  { "id": 8, "merchant_id": 3, "name": "鸡胸沙拉", "category": "轻食", "price": 26, "origin_price": 32, "image": "images/dishes/dish-05.jpg", "sales": 320, "status": "on" }
]
```

## 5. 菜品搜索

`GET /rest/v1/syz_dish?select=*,syz_merchant(name)&name=ilike.*沙拉*`

响应示例：

```json
[
  { "id": 5, "name": "凯撒沙拉", "price": 28, "sales": 210, "syz_merchant": { "name": "轻食日记" } }
]
```

## 6. 注册

`POST /auth/v1/signup`

```json
{ "email": "syz@example.com", "password": "Syz123456" }
```

响应示例：

```json
{ "access_token": "eyJhbGciOi...", "token_type": "bearer", "expires_in": 3600, "user": { "id": "8f1c...", "email": "syz@example.com" } }
```

注册成功后后端写入 `db/store.json` 的 `users` 集合，并通过 `syz_user_profile` 接口对外提供资料。

## 7. 登录

`POST /auth/v1/token?grant_type=password`

```json
{ "email": "syz@example.com", "password": "Syz123456" }
```

响应示例：

```json
{ "access_token": "eyJhbGciOi...", "token_type": "bearer", "expires_in": 3600, "user": { "id": "8f1c...", "email": "syz@example.com" } }
```

## 8. 我的资料

`GET /rest/v1/syz_user_profile?select=*&id=eq.<uid>`（请求头带用户 token）

响应示例：

```json
[
  { "id": "8f1c...", "nickname": "孙溢周", "phone": "13800000000", "avatar": "images/avatar/default.png", "role": "user" }
]
```

## 9. 我的订单

`GET /rest/v1/syz_order?select=*,syz_dish(name,price)&user_id=eq.<uid>&order=created_at.desc`

响应示例：

```json
[
  { "id": 12, "merchant_id": 1, "dish_id": 1, "qty": 1, "amount": 26, "status": "done", "created_at": "2026-12-01T12:30:00Z", "syz_dish": { "name": "牛肉面", "price": 26 } }
]
```

## 10. 下单（需登录）

`POST /rest/v1/syz_order`

```json
{ "merchant_id": 1, "dish_id": 1, "qty": 1, "amount": 26, "address": "大连东软信息学院 A3 宿舍" }
```

响应示例：

```json
[
  { "id": 21, "user_id": "8f1c...", "merchant_id": 1, "dish_id": 1, "qty": 1, "amount": 26, "address": "大连东软信息学院 A3 宿舍", "status": "pending" }
]
```

## 11. 后台新增 / 修改 / 删除（需管理员 token）

| 操作 | 方法与路径 | 示例 |
|---|---|---|
| 新增商家 | `POST /rest/v1/syz_merchant` | body 为完整字段 JSON |
| 修改商家 | `PATCH /rest/v1/syz_merchant?id=eq.3` | body 为要改的字段 |
| 删除商家 | `DELETE /rest/v1/syz_merchant?id=eq.3` | — |
| 新增菜品 | `POST /rest/v1/syz_dish` | body 为完整字段 JSON |
| 修改菜品 | `PATCH /rest/v1/syz_dish?id=eq.8` | body 为要改的字段 |
| 删除菜品 | `DELETE /rest/v1/syz_dish?id=eq.8` | — |
| 修改订单状态 | `PATCH /rest/v1/syz_order?id=eq.4` | `{ "status": "done" }` |

响应示例（返回被新增 / 修改的记录）：

```json
[
  { "id": 3, "name": "轻食日记", "category": "轻食", "status": "open" }
]
```

当前课程演示版后端开放写接口，管理员权限由前端登录态拦截；如需严格权限，可在 `server.js` 中校验 `role === 'admin'`。

## 12. 仪表盘统计

`GET /rest/v1/syz_stat_category?select=*` —— 各菜品分类数量

```json
[ { "name": "面食", "total": 5 }, { "name": "轻食", "total": 4 } ]
```

`GET /rest/v1/syz_stat_daily?select=*` —— 近 7 天订单量与金额

```json
[ { "day": "11-25", "orders": 0, "amount": 0 }, { "day": "12-01", "orders": 7, "amount": 223 } ]
```

## 13. AI 选餐（大模型代理）

`POST /functions/v1/ai-pick`

```json
{ "mood": "今天想吃得清淡一点，预算 30 元以内" }
```

响应示例：

```json
{ "code": 0, "message": "ok", "data": { "reply": "推荐「轻食日记」的糙米鸡胸沙拉……", "model": "local-rule" } }
```

密钥 `SILICONFLOW_API_KEY` 只作为后端启动环境变量读取，前端不出现；未配置时返回本地规则推荐。
