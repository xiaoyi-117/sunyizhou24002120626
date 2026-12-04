// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：自建后端服务（端口 8626），提供商家 / 菜品 / 订单 / 用户 / 统计 / 认证 / AI 接口
// 启动：node server.js
// 数据：db/store.json（首次启动自动写入演示账号与示例订单）
// ============================================================

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const syz_PORT = 8626;
const syz_STORE_PATH = path.join(__dirname, 'db', 'store.json');
const syz_SECRET = 'syz_meituan_24002120626';
const syz_TABLES = ['syz_merchant', 'syz_dish', 'syz_order', 'syz_user_profile'];
const syz_LISTEN_HOST = '0.0.0.0';

let syz_store = syz_loadStore();

// 函数功能：读取本地 JSON 数据库，文件不存在或格式错误时返回空数据结构
function syz_loadStore() {
    try {
        const syz_text = fs.readFileSync(syz_STORE_PATH, 'utf8');
        const syz_data = JSON.parse(syz_text);
        return {
            users: Array.isArray(syz_data.users) ? syz_data.users : [],
            merchants: Array.isArray(syz_data.merchants) ? syz_data.merchants : [],
            dishes: Array.isArray(syz_data.dishes) ? syz_data.dishes : [],
            orders: Array.isArray(syz_data.orders) ? syz_data.orders : []
        };
    } catch (syz_err) {
        console.error('[数据库] 读取失败，使用空数据：', syz_err.message);
        return { users: [], merchants: [], dishes: [], orders: [] };
    }
}

// 函数功能：把内存数据写回本地 JSON 数据库
function syz_saveStore() {
    fs.writeFileSync(syz_STORE_PATH, JSON.stringify(syz_store, null, 2), 'utf8');
}

// 函数功能：使用 scrypt 生成带盐密码哈希
function syz_hashPassword(syz_password) {
    const syz_salt = crypto.randomBytes(16).toString('hex');
    const syz_hash = crypto.scryptSync(String(syz_password), syz_salt, 64).toString('hex');
    return syz_salt + ':' + syz_hash;
}

// 函数功能：校验明文密码与本地保存的哈希是否一致
function syz_checkPassword(syz_password, syz_saved) {
    const syz_parts = String(syz_saved || '').split(':');
    if (syz_parts.length !== 2) {
        return false;
    }
    const syz_hash = crypto.scryptSync(String(syz_password), syz_parts[0], 64).toString('hex');
    const syz_a = Buffer.from(syz_hash, 'hex');
    const syz_b = Buffer.from(syz_parts[1], 'hex');
    return syz_a.length === syz_b.length && crypto.timingSafeEqual(syz_a, syz_b);
}

// 函数功能：把用户对象转成不含密码哈希的资料对象
function syz_profileOf(syz_user) {
    return {
        id: syz_user.id,
        nickname: syz_user.nickname,
        phone: syz_user.phone || null,
        avatar: syz_user.avatar || 'images/avatar/default.png',
        role: syz_user.role || 'user',
        created_at: syz_user.created_at
    };
}

// 函数功能：签发 1 小时有效的本地登录 token
function syz_signToken(syz_user) {
    const syz_payload = Buffer.from(JSON.stringify({
        uid: syz_user.id,
        exp: Date.now() + 3600 * 1000
    })).toString('base64url');
    const syz_sig = crypto.createHmac('sha256', syz_SECRET).update(syz_payload).digest('base64url');
    return syz_payload + '.' + syz_sig;
}

// 函数功能：校验本地登录 token，返回对应用户或 null
function syz_verifyToken(syz_token) {
    const syz_parts = String(syz_token || '').split('.');
    if (syz_parts.length !== 2) {
        return null;
    }
    const syz_sig = crypto.createHmac('sha256', syz_SECRET).update(syz_parts[0]).digest('base64url');
    if (syz_sig !== syz_parts[1]) {
        return null;
    }
    try {
        const syz_payload = JSON.parse(Buffer.from(syz_parts[0], 'base64url').toString('utf8'));
        if (!syz_payload.exp || syz_payload.exp < Date.now()) {
            return null;
        }
        return syz_store.users.find(function (syz_user) {
            return syz_user.id === syz_payload.uid;
        }) || null;
    } catch (syz_err) {
        return null;
    }
}

// 函数功能：初始化演示账号与示例订单，保证后台和统计页有数据
function syz_seedStore() {
    if (!syz_store.users.some(function (syz_user) { return syz_user.email === 'admin@demo.com'; })) {
        syz_store.users.push({
            id: crypto.randomUUID(),
            email: 'admin@demo.com',
            password: syz_hashPassword('admin123'),
            nickname: '管理员',
            phone: '13800000000',
            avatar: 'images/avatar/default.png',
            role: 'admin',
            created_at: new Date().toISOString()
        });
    }
    if (!syz_store.users.some(function (syz_user) { return syz_user.email === 'user@demo.com'; })) {
        syz_store.users.push({
            id: crypto.randomUUID(),
            email: 'user@demo.com',
            password: syz_hashPassword('user123'),
            nickname: '孙溢周',
            phone: '13900000000',
            avatar: 'images/avatar/default.png',
            role: 'user',
            created_at: new Date().toISOString()
        });
    }
    if (!syz_store.orders.length) {
        const syz_statuses = ['done', 'done', 'delivering', 'pending', 'paid', 'cancel'];
        syz_store.dishes.slice(0, 6).forEach(function (syz_dish, syz_i) {
            const syz_date = new Date();
            syz_date.setDate(syz_date.getDate() - (5 - syz_i));
            syz_date.setHours(11 + syz_i, 20, 0, 0);
            syz_store.orders.push({
                id: syz_i + 1,
                user_id: 'syz_demo_user',
                merchant_id: syz_dish.merchant_id,
                dish_id: syz_dish.id,
                qty: 1 + (syz_i % 2),
                amount: Number(syz_dish.price) * (1 + (syz_i % 2)),
                address: '大连东软信息学院 A3 宿舍',
                status: syz_statuses[syz_i % syz_statuses.length],
                created_at: syz_date.toISOString()
            });
        });
    }
    syz_saveStore();
}

// 函数功能：写入跨域响应头，允许前端在 8080 等端口调用本后端
function syz_setCors(syz_res) {
    syz_res.setHeader('Access-Control-Allow-Origin', '*');
    syz_res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    syz_res.setHeader('Access-Control-Allow-Headers', 'apikey, authorization, content-type, prefer, accept, range, x-client-info');
    syz_res.setHeader('Access-Control-Expose-Headers', 'content-range, content-length');
}

// 函数功能：返回统一 JSON 响应
function syz_json(syz_res, syz_status, syz_body, syz_headers) {
    syz_setCors(syz_res);
    if (syz_headers) {
        Object.keys(syz_headers).forEach(function (syz_key) {
            syz_res.setHeader(syz_key, syz_headers[syz_key]);
        });
    }
    syz_res.writeHead(syz_status, { 'Content-Type': 'application/json; charset=utf-8' });
    syz_res.end(JSON.stringify(syz_body));
}

// 函数功能：读取并解析请求体 JSON
function syz_readBody(syz_req) {
    return new Promise(function (syz_resolve) {
        const syz_chunks = [];
        syz_req.on('data', function (syz_chunk) {
            syz_chunks.push(syz_chunk);
        });
        syz_req.on('end', function () {
            const syz_text = Buffer.concat(syz_chunks).toString('utf8');
            if (!syz_text) {
                syz_resolve({});
                return;
            }
            try {
                syz_resolve(JSON.parse(syz_text));
            } catch (syz_err) {
                syz_resolve({});
            }
        });
    });
}

// 函数功能：把查询参数里的数字转成 Number，非法时返回默认值
function syz_toNumber(syz_value, syz_default) {
    const syz_num = Number(syz_value);
    return Number.isFinite(syz_num) ? syz_num : syz_default;
}

// 函数功能：计算某个集合的下一个自增 id
function syz_nextId(syz_list) {
    return syz_list.reduce(function (syz_max, syz_item) {
        return Math.max(syz_max, Number(syz_item.id) || 0);
    }, 0) + 1;
}

// 函数功能：实现 PostgREST 风格的 ilike 模糊匹配
function syz_ilike(syz_text, syz_pattern) {
    const syz_regex = '^' + String(syz_pattern).split('*').map(function (syz_part) {
        return syz_part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('.*') + '$';
    return new RegExp(syz_regex, 'i').test(String(syz_text == null ? '' : syz_text));
}

// 函数功能：按运算符比较单个字段值
function syz_matchValue(syz_rowValue, syz_op, syz_value) {
    if (syz_op === 'eq') {
        return String(syz_rowValue) === String(syz_value);
    }
    if (syz_op === 'neq') {
        return String(syz_rowValue) !== String(syz_value);
    }
    if (syz_op === 'gt') {
        return Number(syz_rowValue) > Number(syz_value);
    }
    if (syz_op === 'gte') {
        return Number(syz_rowValue) >= Number(syz_value);
    }
    if (syz_op === 'lt') {
        return Number(syz_rowValue) < Number(syz_value);
    }
    if (syz_op === 'lte') {
        return Number(syz_rowValue) <= Number(syz_value);
    }
    if (syz_op === 'ilike') {
        return syz_ilike(syz_rowValue, syz_value);
    }
    return true;
}

// 函数功能：解析 or=(field.ilike.*关键词*,...) 条件
function syz_matchOr(syz_row, syz_expr) {
    const syz_inner = String(syz_expr).replace(/^\(/, '').replace(/\)$/, '');
    return syz_inner.split(',').some(function (syz_cond) {
        const syz_first = syz_cond.indexOf('.');
        const syz_second = syz_cond.indexOf('.', syz_first + 1);
        if (syz_first < 0 || syz_second < 0) {
            return false;
        }
        const syz_field = syz_cond.slice(0, syz_first);
        const syz_op = syz_cond.slice(syz_first + 1, syz_second);
        const syz_value = syz_cond.slice(syz_second + 1);
        return syz_matchValue(syz_row[syz_field], syz_op, syz_value);
    });
}

// 函数功能：判断一行数据是否满足全部查询条件
function syz_matchRow(syz_row, syz_params) {
    const syz_skip = ['select', 'order', 'limit', 'offset', 'or'];
    for (const syz_entry of syz_params.entries()) {
        const syz_key = syz_entry[0];
        const syz_value = syz_entry[1];
        if (syz_skip.indexOf(syz_key) >= 0) {
            continue;
        }
        const syz_dot = syz_value.indexOf('.');
        if (syz_dot < 0) {
            continue;
        }
        const syz_op = syz_value.slice(0, syz_dot);
        const syz_target = syz_value.slice(syz_dot + 1);
        if (!syz_matchValue(syz_row[syz_key], syz_op, syz_target)) {
            return false;
        }
    }
    const syz_or = syz_params.get('or');
    if (syz_or && !syz_matchOr(syz_row, syz_or)) {
        return false;
    }
    return true;
}

// 函数功能：对集合执行筛选、排序、分页，并返回总数
function syz_applyQuery(syz_list, syz_params) {
    let syz_rows = syz_list.filter(function (syz_row) {
        return syz_matchRow(syz_row, syz_params);
    });
    const syz_total = syz_rows.length;
    const syz_order = syz_params.get('order');
    if (syz_order) {
        const syz_parts = syz_order.split('.');
        const syz_field = syz_parts[0];
        const syz_desc = syz_parts[1] === 'desc';
        syz_rows.sort(function (syz_a, syz_b) {
            const syz_av = syz_a[syz_field];
            const syz_bv = syz_b[syz_field];
            let syz_cmp = 0;
            if (typeof syz_av === 'number' && typeof syz_bv === 'number') {
                syz_cmp = syz_av - syz_bv;
            } else {
                syz_cmp = String(syz_av == null ? '' : syz_av)
                    .localeCompare(String(syz_bv == null ? '' : syz_bv), 'zh-CN');
            }
            return syz_desc ? -syz_cmp : syz_cmp;
        });
    }
    const syz_offset = syz_toNumber(syz_params.get('offset'), 0);
    const syz_limit = syz_params.has('limit') ? syz_toNumber(syz_params.get('limit'), 0) : null;
    if (syz_limit !== null) {
        syz_rows = syz_rows.slice(syz_offset, syz_offset + syz_limit);
    } else if (syz_offset) {
        syz_rows = syz_rows.slice(syz_offset);
    }
    return {
        rows: syz_rows,
        total: syz_total,
        offset: syz_offset,
        limit: syz_limit
    };
}

// 函数功能：按 select 里的关联字段附加 syz_merchant / syz_dish 对象
function syz_attachRelations(syz_rows, syz_select) {
    const syz_text = String(syz_select || '');
    return syz_rows.map(function (syz_row) {
        const syz_copy = Object.assign({}, syz_row);
        if (syz_text.indexOf('syz_merchant') >= 0) {
            syz_copy.syz_merchant = syz_store.merchants.find(function (syz_shop) {
                return String(syz_shop.id) === String(syz_row.merchant_id);
            }) || null;
        }
        if (syz_text.indexOf('syz_dish') >= 0) {
            syz_copy.syz_dish = syz_store.dishes.find(function (syz_dish) {
                return String(syz_dish.id) === String(syz_row.dish_id);
            }) || null;
        }
        return syz_copy;
    });
}

// 函数功能：写入 Content-Range 响应头，供前端读取总数
function syz_setCountHeader(syz_req, syz_res, syz_total, syz_offset, syz_limit) {
    if (String(syz_req.headers['prefer'] || '').indexOf('count=exact') >= 0) {
        const syz_start = syz_total ? syz_offset : 0;
        const syz_end = syz_total
            ? (syz_limit === null ? syz_total - 1 : Math.min(syz_offset + syz_limit, syz_total) - 1)
            : 0;
        syz_res.setHeader('Content-Range', syz_start + '-' + syz_end + '/' + syz_total);
    }
}

// 函数功能：根据表名取对应的数据集合
function syz_collectionOf(syz_table) {
    if (syz_table === 'syz_merchant') {
        return syz_store.merchants;
    }
    if (syz_table === 'syz_dish') {
        return syz_store.dishes;
    }
    if (syz_table === 'syz_order') {
        return syz_store.orders;
    }
    return syz_store.users;
}

// 函数功能：为新增商家补齐默认字段
function syz_newMerchant(syz_body) {
    const syz_id = syz_nextId(syz_store.merchants);
    return {
        id: syz_id,
        name: String(syz_body.name || '新商家'),
        category: String(syz_body.category || '快餐'),
        city: String(syz_body.city || '大连'),
        rating: syz_toNumber(syz_body.rating, 4.8),
        monthly_sales: syz_toNumber(syz_body.monthly_sales, 0),
        delivery_fee: syz_toNumber(syz_body.delivery_fee, 0),
        min_order: syz_toNumber(syz_body.min_order, 0),
        delivery_time: syz_toNumber(syz_body.delivery_time, 30),
        banner: String(syz_body.banner || 'images/shops/shop-01.jpg'),
        intro: String(syz_body.intro || ''),
        status: String(syz_body.status || 'open'),
        created_at: new Date().toISOString()
    };
}

// 函数功能：为新增菜品补齐默认字段
function syz_newDish(syz_body) {
    const syz_id = syz_nextId(syz_store.dishes);
    return {
        id: syz_id,
        merchant_id: syz_toNumber(syz_body.merchant_id, 0),
        name: String(syz_body.name || '新菜品'),
        category: String(syz_body.category || '快餐'),
        price: syz_toNumber(syz_body.price, 0),
        origin_price: syz_body.origin_price == null ? null : syz_toNumber(syz_body.origin_price, 0),
        image: String(syz_body.image || 'images/dishes/dish-01.jpg'),
        intro: String(syz_body.intro || ''),
        sales: syz_toNumber(syz_body.sales, 0),
        status: String(syz_body.status || 'on'),
        created_at: new Date().toISOString()
    };
}

// 函数功能：为新增订单补齐默认字段
function syz_newOrder(syz_body) {
    const syz_id = syz_nextId(syz_store.orders);
    return {
        id: syz_id,
        user_id: syz_body.user_id || null,
        merchant_id: syz_toNumber(syz_body.merchant_id, 0),
        dish_id: syz_toNumber(syz_body.dish_id, 0),
        qty: syz_toNumber(syz_body.qty, 1),
        amount: syz_toNumber(syz_body.amount, 0),
        address: String(syz_body.address || '大连东软信息学院'),
        status: String(syz_body.status || 'pending'),
        created_at: new Date().toISOString()
    };
}

// 函数功能：统计各菜品分类数量，供后台饼图使用
function syz_statCategory() {
    const syz_map = {};
    syz_store.dishes.forEach(function (syz_dish) {
        syz_map[syz_dish.category] = (syz_map[syz_dish.category] || 0) + 1;
    });
    return Object.keys(syz_map).map(function (syz_name) {
        return { name: syz_name, total: syz_map[syz_name] };
    }).sort(function (syz_a, syz_b) {
        return syz_b.total - syz_a.total;
    });
}

// 函数功能：统计近 7 天订单量与金额，供后台折线图使用
function syz_statDaily() {
    const syz_days = [];
    for (let syz_i = 6; syz_i >= 0; syz_i--) {
        const syz_start = new Date();
        syz_start.setHours(0, 0, 0, 0);
        syz_start.setDate(syz_start.getDate() - syz_i);
        const syz_end = new Date(syz_start);
        syz_end.setDate(syz_end.getDate() + 1);
        const syz_orders = syz_store.orders.filter(function (syz_order) {
            const syz_time = new Date(syz_order.created_at);
            return syz_time >= syz_start && syz_time < syz_end;
        });
        const syz_amount = syz_orders.reduce(function (syz_sum, syz_order) {
            return syz_sum + Number(syz_order.amount || 0);
        }, 0);
        syz_days.push({
            day: String(syz_start.getMonth() + 1).padStart(2, '0') + '-' +
                String(syz_start.getDate()).padStart(2, '0'),
            orders: syz_orders.length,
            amount: Number(syz_amount.toFixed(2))
        });
    }
    return syz_days;
}

// 函数功能：处理注册请求，创建本地用户并直接返回登录 token
async function syz_handleSignup(syz_req, syz_res) {
    const syz_body = await syz_readBody(syz_req);
    const syz_email = String(syz_body.email || '').trim().toLowerCase();
    const syz_password = String(syz_body.password || '');
    if (!syz_email || syz_password.length < 6) {
        syz_json(syz_res, 400, { msg: '邮箱或密码格式不正确' });
        return;
    }
    if (syz_store.users.some(function (syz_user) { return syz_user.email === syz_email; })) {
        syz_json(syz_res, 400, { msg: '该邮箱已注册' });
        return;
    }
    const syz_nickname = String((syz_body.data && syz_body.data.nickname) || syz_email.split('@')[0]);
    const syz_user = {
        id: crypto.randomUUID(),
        email: syz_email,
        password: syz_hashPassword(syz_password),
        nickname: syz_nickname,
        phone: null,
        avatar: 'images/avatar/default.png',
        role: 'user',
        created_at: new Date().toISOString()
    };
    syz_store.users.push(syz_user);
    syz_saveStore();
    syz_json(syz_res, 200, {
        access_token: syz_signToken(syz_user),
        token_type: 'bearer',
        expires_in: 3600,
        user: {
            id: syz_user.id,
            email: syz_user.email,
            user_metadata: { nickname: syz_user.nickname, avatar: syz_user.avatar }
        }
    });
}

// 函数功能：处理登录请求，校验邮箱密码并返回登录 token
async function syz_handleLogin(syz_req, syz_res) {
    const syz_body = await syz_readBody(syz_req);
    const syz_email = String(syz_body.email || '').trim().toLowerCase();
    const syz_password = String(syz_body.password || '');
    const syz_user = syz_store.users.find(function (syz_item) {
        return syz_item.email === syz_email;
    });
    if (!syz_user || !syz_checkPassword(syz_password, syz_user.password)) {
        syz_json(syz_res, 400, { msg: '邮箱或密码不正确' });
        return;
    }
    syz_json(syz_res, 200, {
        access_token: syz_signToken(syz_user),
        token_type: 'bearer',
        expires_in: 3600,
        user: {
            id: syz_user.id,
            email: syz_user.email,
            user_metadata: { nickname: syz_user.nickname, avatar: syz_user.avatar }
        }
    });
}

// 函数功能：处理 AI 选餐，配置了硅基流动密钥就调用大模型，否则用本地规则推荐
async function syz_handleAi(syz_req, syz_res) {
    const syz_body = await syz_readBody(syz_req);
    const syz_mood = String(syz_body.mood || '').slice(0, 200);
    if (!syz_mood) {
        syz_json(syz_res, 400, { code: 400, message: '请描述想吃什么', data: null });
        return;
    }
    const syz_key = process.env.SILICONFLOW_API_KEY;
    if (syz_key) {
        try {
            const syz_model = 'Qwen/Qwen2.5-7B-Instruct';
            const syz_resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + syz_key,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: syz_model,
                    messages: [
                        { role: 'system', content: '你是外卖点餐助手，回答不超过 120 字，语气自然，直接给出 1-2 个具体菜品建议并说明理由。' },
                        { role: 'user', content: syz_mood }
                    ],
                    temperature: 0.7
                })
            });
            const syz_data = await syz_resp.json();
            if (syz_resp.ok) {
                syz_json(syz_res, 200, {
                    code: 0,
                    message: 'ok',
                    data: {
                        reply: (syz_data.choices && syz_data.choices[0] && syz_data.choices[0].message.content) || '',
                        model: syz_data.model || syz_model
                    }
                });
                return;
            }
        } catch (syz_err) {
            console.error('[AI] 远程调用失败：', syz_err.message);
        }
    }
    const syz_dishes = syz_store.dishes.filter(function (syz_dish) {
        return syz_dish.status === 'on';
    }).sort(function (syz_a, syz_b) {
        return syz_b.sales - syz_a.sales;
    }).slice(0, 2);
    const syz_reply = syz_dishes.length
        ? '按你的口味和预算，推荐' + syz_dishes.map(function (syz_dish) {
            const syz_shop = syz_store.merchants.find(function (syz_item) {
                return String(syz_item.id) === String(syz_dish.merchant_id);
            });
            return '「' + (syz_shop ? syz_shop.name : '本店') + '」的' + syz_dish.name +
                '（¥' + Number(syz_dish.price).toFixed(2) + '）';
        }).join('，') + '，主食和饮品搭配更均衡。'
        : '当前菜单还没有上架菜品，请稍后再试。';
    syz_json(syz_res, 200, {
        code: 0,
        message: 'ok',
        data: { reply: syz_reply, model: 'local-rule' }
    });
}

// 函数功能：处理商家 / 菜品 / 订单 / 用户资料 / 统计接口
async function syz_handleRest(syz_req, syz_res, syz_url) {
    const syz_table = syz_url.pathname.replace('/rest/v1/', '');
    const syz_params = syz_url.searchParams;

    if (syz_table === 'syz_stat_category' || syz_table === 'syz_stat_daily') {
        if (syz_req.method !== 'GET') {
            syz_json(syz_res, 405, { message: '仅支持 GET 请求' });
            return;
        }
        const syz_rows = syz_table === 'syz_stat_category' ? syz_statCategory() : syz_statDaily();
        syz_json(syz_res, 200, syz_rows);
        return;
    }

    if (syz_TABLES.indexOf(syz_table) < 0) {
        syz_json(syz_res, 404, { message: '数据表不存在：' + syz_table });
        return;
    }

    const syz_select = syz_params.get('select') || '*';

    if (syz_table === 'syz_user_profile') {
        if (syz_req.method !== 'GET') {
            syz_json(syz_res, 405, { message: '用户资料仅支持查询' });
            return;
        }
        const syz_profiles = syz_store.users.map(syz_profileOf);
        const syz_result = syz_applyQuery(syz_profiles, syz_params);
        syz_setCountHeader(syz_req, syz_res, syz_result.total, syz_result.offset, syz_result.limit);
        syz_json(syz_res, 200, syz_result.rows);
        return;
    }

    const syz_list = syz_collectionOf(syz_table);

    if (syz_req.method === 'GET') {
        const syz_result = syz_applyQuery(syz_list, syz_params);
        syz_setCountHeader(syz_req, syz_res, syz_result.total, syz_result.offset, syz_result.limit);
        syz_json(syz_res, 200, syz_attachRelations(syz_result.rows, syz_select));
        return;
    }

    if (syz_req.method === 'POST') {
        const syz_body = await syz_readBody(syz_req);
        let syz_row;
        if (syz_table === 'syz_merchant') {
            syz_row = syz_newMerchant(syz_body);
        } else if (syz_table === 'syz_dish') {
            syz_row = syz_newDish(syz_body);
        } else {
            syz_row = syz_newOrder(syz_body);
        }
        syz_list.push(syz_row);
        syz_saveStore();
        syz_json(syz_res, 201, [syz_row]);
        return;
    }

    const syz_idFilter = syz_params.get('id') || '';
    const syz_id = syz_idFilter.indexOf('eq.') === 0 ? syz_idFilter.slice(3) : '';
    if (!syz_id) {
        syz_json(syz_res, 400, { message: '缺少 id=eq.x 条件' });
        return;
    }

    if (syz_req.method === 'PATCH') {
        const syz_body = await syz_readBody(syz_req);
        const syz_updated = [];
        syz_list.forEach(function (syz_row) {
            if (String(syz_row.id) === String(syz_id)) {
                Object.keys(syz_body).forEach(function (syz_key) {
                    if (syz_key !== 'id' && syz_key !== 'created_at') {
                        syz_row[syz_key] = syz_body[syz_key];
                    }
                });
                syz_updated.push(syz_row);
            }
        });
        syz_saveStore();
        syz_json(syz_res, 200, syz_updated);
        return;
    }

    if (syz_req.method === 'DELETE') {
        const syz_deleted = [];
        for (let syz_i = syz_list.length - 1; syz_i >= 0; syz_i--) {
            if (String(syz_list[syz_i].id) === String(syz_id)) {
                syz_deleted.push(syz_list[syz_i]);
                syz_list.splice(syz_i, 1);
            }
        }
        if (syz_table === 'syz_merchant') {
            syz_store.dishes = syz_store.dishes.filter(function (syz_dish) {
                return String(syz_dish.merchant_id) !== String(syz_id);
            });
            syz_store.orders = syz_store.orders.filter(function (syz_order) {
                return String(syz_order.merchant_id) !== String(syz_id);
            });
        }
        if (syz_table === 'syz_dish') {
            syz_store.orders = syz_store.orders.filter(function (syz_order) {
                return String(syz_order.dish_id) !== String(syz_id);
            });
        }
        syz_saveStore();
        syz_json(syz_res, 200, syz_deleted);
        return;
    }

    syz_json(syz_res, 405, { message: '不支持的请求方法：' + syz_req.method });
}

// 函数功能：统一路由入口
async function syz_handle(syz_req, syz_res) {
    syz_setCors(syz_res);
    if (syz_req.method === 'OPTIONS') {
        syz_res.writeHead(204);
        syz_res.end();
        return;
    }
    const syz_url = new URL(syz_req.url, 'http://localhost:' + syz_PORT);
    const syz_path = syz_url.pathname;

    if (syz_path === '/health') {
        syz_json(syz_res, 200, {
            code: 0,
            message: 'ok',
            data: {
                port: syz_PORT,
                mode: 'self-hosted',
                merchants: syz_store.merchants.length,
                dishes: syz_store.dishes.length,
                orders: syz_store.orders.length
            }
        });
        return;
    }

    if (syz_path === '/auth/v1/signup' && syz_req.method === 'POST') {
        await syz_handleSignup(syz_req, syz_res);
        return;
    }
    if (syz_path === '/auth/v1/token' && syz_req.method === 'POST') {
        await syz_handleLogin(syz_req, syz_res);
        return;
    }
    if (syz_path === '/functions/v1/ai-pick' && syz_req.method === 'POST') {
        await syz_handleAi(syz_req, syz_res);
        return;
    }
    if (syz_path.indexOf('/rest/v1/') === 0) {
        await syz_handleRest(syz_req, syz_res, syz_url);
        return;
    }

    syz_json(syz_res, 404, { code: 404, message: '接口不存在：' + syz_path, data: null });
}

// 函数功能：启动自建后端服务
syz_seedStore();
const syz_server = http.createServer(function (syz_req, syz_res) {
    syz_handle(syz_req, syz_res).catch(function (syz_err) {
        console.error('[后端异常]', syz_req.method, syz_req.url, syz_err);
        syz_json(syz_res, 500, { code: 500, message: '服务器错误：' + syz_err.message, data: null });
    });
});

syz_server.listen(syz_PORT, syz_LISTEN_HOST, function () {
    console.log('[后端] 自建接口已启动：http://localhost:' + syz_PORT);
    console.log('[后端] 健康检查：http://localhost:' + syz_PORT + '/health');
    console.log('[后端] 演示管理员：admin@demo.com / admin123');
    console.log('[后端] 演示用户：user@demo.com / user123');
});
