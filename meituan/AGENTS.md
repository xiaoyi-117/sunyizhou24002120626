# AGENTS.md — 美团外卖移动端（三级项目）

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->

## 一、项目概况

- 选题：美团外卖（移动端），模仿对象为美团外卖 App 首页、商家列表、商家详情
- 端：移动端，设计基准宽度 480px，不要求响应式
- 前端技术栈：原生 HTML5 / CSS3 / ES6+
  - 禁止使用任何第三方库、框架、CDN 链接
  - `frontend/fonts/` 可存放本地 iconfont 图标文件（如果有）
- 后端技术栈：Node.js + Express，RESTful + MVC 风格
  - 代码放在 `backend/` 目录
  - 所有接口以 `/api/` 为前缀
  - 端口固定为 `8626`（本人学号后三位为 `626`，按规则对应端口 `8626`）
- 数据库：MySQL
- 静态资源：使用 `express.static` 托管 `frontend/` 目录
- 跨域：后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业

## 二、目录约定

```
meituan/
├── AGENTS.md
├── README.md
├── sunyizhou_prompt.md      # 提示词记录（只追加，不覆盖）
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── sunyizhou.css    # 唯一外部样式表（本人姓名全拼）
│   ├── js/
│   ├── fonts/               # iconfont 图标文件（如果有）
│   ├── images/
│   └── admin/               # 后台管理页面（仪表盘、商家、菜品、订单）
└── backend/
    ├── app.js               # Express 入口
    ├── routes/
    ├── controllers/
    ├── models/
    ├── .env                 # 数据库凭据（不提交）
    ├── syz_interface.md
    └── syz_database.md
```

- 文件名、目录名除 `AGENTS.md`、`README.md` 外一律英文小写，禁止中文
- 旧的 `server.js`、`db/`、`supabase/`、`docs/` 等文件保留作参考，新功能按上述结构开发

## 三、命名约定

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `syz_` 开头
  - 示例：`syz_header`、`syz_shop-card`、`syz_loadShops()`、`syz_merchant`、`syz_dish`
- HTML 的 id：`syz_` 前缀 + 语义，如 `syz_shopList`
- 布尔变量用 `is/has` 语义，如 `syz_isLogin`

## 四、代码风格

- 缩进 4 空格；字符串统一单引号；语句必须带分号
- 每个文件头部包含注释块：

  ```
  姓名：孙溢周 | 学号：24002120626 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
  ```

- 每个 `<script>` 内的函数上方写一行注释：`// 函数功能：……`
- 每个 HTML 文件头部注释块写：姓名、学号、时间、使用大模型、功能名称
- 所有接口返回统一结构：`{ "code": 0, "msg": "提示信息", "data": {...} }`
  - `code = 0` 表示成功，非 0 表示失败
- 控制台输出：成功用 `console.log`，失败用 `console.error`
- 页面结构：页头 `header` + 主体 `main` + 底部 `footer`，`<meta name="viewport" content="width=device-width, initial-scale=1.0">`

## 五、数据与鉴权

- 数据库：MySQL
  - 数据库凭据只写入 `backend/.env`，变量名为 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`
  - 凭据不得出现在代码或本文件中
  - `.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表
- 每张表建立后，插入至少 8 条有真实业务意义的测试数据
- 前台只读商家与菜品；写操作通过后台接口完成
- 登录：邮箱 + 密码，密码在数据库中加盐哈希存储，不存明文；登录后 token 存 localStorage
- 后台（admin）接口和页面要求登录且 `role = 'admin'`
- 未登录访问后台页面跳转 `login.html?redirect=...`
- 大模型调用经后端 `/api/` 接口，密钥只从后端环境变量读取，前端不出现

## 六、记录文件（一律追加写入，禁止覆盖已有内容）

- `sunyizhou_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `backend/syz_interface.md`：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间
- `backend/syz_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库

## 七、前端约定

- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外

## 八、后端依赖与安装

- 安装依赖前，先把 npm 源切换为国内镜像：

  ```bash
  npm config set registry https://registry.npmmirror.com
  ```

- 后端依赖安装：`npm i 包名`

## 九、提交规范

- Conventional Commits：`feat:` / `fix:` / `docs:` / `style:` / `chore:`
- 每完成一个功能提交一次，禁止一次性推送全部代码
- 不提交 `node_modules/`、`.env`、`.supabase/`
