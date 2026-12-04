# 美团外卖 · 移动端（高级网页设计I 三级项目）

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->

## 项目概况

模仿美团外卖 App 实现的移动端外卖网站，包含首页、商家列表、商家详情、搜索、登录、注册、个人中心、关于，
以及商家 / 菜品 / 订单三实体后台管理与数据仪表盘。后端为 Node.js + Express（端口 8626），
数据存 MySQL，前端由 Express 通过 `express.static` 托管，全部接口以 `/api` 为前缀。

## 技术架构

| 层 | 技术 |
|---|---|
| 结构 | 原生 HTML5，前台页面 + 4 个后台页面，移动端 480px 基准 |
| 样式 | 原生 CSS3（Flex/Grid、transition、animation、Canvas 动效），唯一外部样式 `css/sunyizhou.css` |
| 交互 | 原生 ES6+，fetch 异步请求，localStorage 保存 token，无任何第三方库与 CDN |
| 后端 | Node.js + Express，RESTful + MVC（routes / controllers / models），统一 `{ code, msg, data }` 包装 |
| 数据库 | MySQL：`syz_user`、`syz_merchant`、`syz_dish`、`syz_order` |
| 图表 | 原生 Canvas 绘制，数据来自 `/api/stats/category`、`/api/stats/daily` |
| AI | `/api/ai/pick`，后端配置 `SILICONFLOW_API_KEY` 时调用大模型，否则使用本地规则推荐 |

## 本地运行步骤

1. 安装后端依赖（首次执行）
   ```bash
   cd backend
   npm i
   ```
2. 配置数据库凭据：在 `backend/.env` 中填写 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`
3. 初始化数据库（建表并写入测试数据，SQL 见 `backend/syz_database.md`）
   ```bash
   node backend/scripts/syz_initDb.js
   ```
4. 启动服务（端口 8626）
   ```bash
   node backend/app.js
   ```
   启动后访问 `http://localhost:8626/index.html`，健康检查为 `http://localhost:8626/api/health`
5. 登录账号
   - 管理员：`admin@demo.com` / `admin123`
   - 普通用户：`user@demo.com` / `user123`
6. 如需真实调用大模型，启动前在 `backend/.env` 设置 `SILICONFLOW_API_KEY`；不设置则使用本地规则推荐

## 页面清单

| 页面 | 层级 | 功能 |
|---|---|---|
| index.html | 一级 | 轮播、金刚区、推荐商家、底部导航 |
| list.html | 二级 | 分类筛选、商家卡片列表、分页 |
| detail.html | 三级 | URL 传 id，商家信息 + 菜品列表 + AI 选餐 |
| search.html | 二级 | 关键词搜索商家与菜品、搜索历史 |
| login.html | — | 表单校验、图形验证码、登录态保持 |
| register.html | — | 邮箱注册、校验 |
| profile.html | — | 个人中心：资产、收藏、钱包、功能入口、地址管理 |
| pinhaofan.html | 二级 | 美团拼好饭：分类入口、爆品推荐、拼单商品列表 |
| shenqiangshou.html | 二级 | 美团神抢手：整点抢购、三卡楼层、倒计时 |
| goods.html | 二级 | 闪购分类页：每日神价、分类切换、商家商品列表 |
| paotui.html | 二级 | 美团跑腿：帮取送下单、服务入口、优惠活动 |
| orders.html | 二级 | 我的订单列表（按时间倒序） |
| cart.html | 二级 | 购物车：按店铺分组、勾选结算、生成订单 |
| coupon.html | 二级 | 神券中心、领取优惠券 |
| about.html | — | 项目介绍、技术说明 |
| admin/index.html | 后台 | 仪表盘（原生 Canvas 图表） |
| admin/merchant.html | 后台 | 商家增删改查 + 搜索 + 分页 |
| admin/dish.html | 后台 | 菜品增删改查 + 搜索 + 分页 |
| admin/order.html | 后台 | 订单增删改查 + 搜索 + 分页 |

## 发布

- 源码：GitHub 仓库（公开）
- 演示：运行 `node backend/app.js` 后，直接访问 `http://localhost:8626/index.html`（前端与接口同源）
