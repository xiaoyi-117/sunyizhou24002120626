// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：公共请求封装、登录态管理、通用渲染工具
// ============================================================

// 函数功能：读取本地保存的登录 token，未登录返回空字符串
function syz_getToken() {
    return localStorage.getItem(syz_CONFIG.syz_tokenKey) || '';
}

// 函数功能：读取本地保存的登录用户信息，未登录返回 null
function syz_getUser() {
    const syz_text = localStorage.getItem(syz_CONFIG.syz_userKey);
    if (!syz_text) {
        return null;
    }
    try {
        return JSON.parse(syz_text);
    } catch (syz_err) {
        return null;
    }
}

// 函数功能：保存登录结果（token、用户、角色）到本地
function syz_setSession(syz_token, syz_user, syz_role) {
    localStorage.setItem(syz_CONFIG.syz_tokenKey, syz_token);
    localStorage.setItem(syz_CONFIG.syz_userKey, JSON.stringify(syz_user));
    localStorage.setItem(syz_CONFIG.syz_roleKey, syz_role || (syz_user && syz_user.role) || 'user');
}

// 函数功能：清除本地登录态
function syz_clearSession() {
    localStorage.removeItem(syz_CONFIG.syz_tokenKey);
    localStorage.removeItem(syz_CONFIG.syz_userKey);
    localStorage.removeItem(syz_CONFIG.syz_roleKey);
}

// 函数功能：判断当前是否已登录（存在后端签发的 token）
function syz_isLogin() {
    return !!syz_getToken();
}

// 函数功能：当前登录用户是否为管理员
function syz_isAdmin() {
    return localStorage.getItem(syz_CONFIG.syz_roleKey) === 'admin';
}

// 函数功能：未登录时跳转登录页，并把当前地址作为登录后的回跳地址
function syz_requireLogin() {
    if (syz_isLogin()) {
        return true;
    }
    const syz_back = encodeURIComponent(location.pathname + location.search);
    location.href = '../login.html?redirect=' + syz_back;
    return false;
}

// 函数功能：请求 Express 接口，统一解析 { code, msg, data } 并返回 { code, message, data, total }
async function syz_request(syz_path, syz_options) {
    const syz_opt = syz_options || {};
    const syz_headers = {
        'Content-Type': 'application/json'
    };
    const syz_tokenText = syz_getToken();
    if (syz_tokenText) {
        syz_headers['Authorization'] = 'Bearer ' + syz_tokenText;
    }
    if (syz_opt.headers) {
        Object.keys(syz_opt.headers).forEach(function (syz_key) {
            syz_headers[syz_key] = syz_opt.headers[syz_key];
        });
    }
    try {
        const syz_res = await fetch(syz_CONFIG.syz_apiUrl + syz_path, {
            method: syz_opt.method || 'GET',
            headers: syz_headers,
            body: syz_opt.body ? JSON.stringify(syz_opt.body) : undefined
        });
        const syz_payload = await syz_res.json();
        if (syz_payload.code !== 0) {
            console.error('[接口失败]', syz_opt.method || 'GET', syz_path, syz_payload);
            return {
                code: syz_payload.code || syz_res.status,
                message: syz_payload.msg || '请求失败',
                data: syz_payload.data || null,
                total: 0
            };
        }
        console.log('[接口成功]', syz_opt.method || 'GET', syz_path, syz_payload.data);
        return {
            code: 0,
            message: syz_payload.msg || 'ok',
            data: syz_payload.data,
            total: syz_readTotal(syz_res)
        };
    } catch (syz_err) {
        console.error('[网络异常]', syz_path, syz_err);
        return { code: -1, message: '网络异常：' + syz_err.message, data: null, total: 0 };
    }
}

// 函数功能：从响应头的 content-range 中读出记录总数，取不到时返回 0
function syz_readTotal(syz_res) {
    const syz_range = syz_res.headers.get('content-range') || '';
    const syz_num = syz_range.split('/')[1];
    return syz_num && syz_num !== '*' ? Number(syz_num) : 0;
}

// 函数功能：请求注册、登录接口，统一返回 { code, message, data }
async function syz_authRequest(syz_path, syz_body) {
    return await syz_request('/auth' + syz_path, { method: 'POST', body: syz_body || {} });
}

// 函数功能：发起 AI 选餐请求，返回 { reply, model }
async function syz_callAi(syz_body) {
    return await syz_request('/ai/pick', { method: 'POST', body: syz_body || {} });
}

// 函数功能：页面上弹出一条轻提示，1.6 秒后自动消失
function syz_toast(syz_message) {
    const syz_old = document.querySelector('.syz_toast');
    if (syz_old) {
        syz_old.remove();
    }
    const syz_box = document.createElement('div');
    syz_box.className = 'syz_toast';
    syz_box.textContent = syz_message;
    document.body.appendChild(syz_box);
    setTimeout(function () {
        syz_box.remove();
    }, 1600);
}

// 函数功能：转义用户输入中的特殊字符，防止渲染 HTML 时被注入
function syz_escape(syz_text) {
    return String(syz_text == null ? '' : syz_text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// 函数功能：把旧的矢量图地址换成新的图片地址（兼容数据库与本地存储里的旧路径）
function syz_pic(syz_url) {
    return String(syz_url || '')
        .replace(/images\/(dishes|goods|shops)\/([^/]+)\.svg$/i, 'images/$1/$2.jpg')
        .replace(/(images\/(?:avatar\/default|paotui\/mascot))\.svg$/i, '$1.png');
}

// 函数功能：批量修正本地缓存记录里的图片地址，统一指向真实照片
function syz_fixPics(syz_list) {
    return syz_list.map(function (syz_row) {
        if (syz_row.syz_img) {
            syz_row.syz_img = syz_pic(syz_row.syz_img);
        }
        if (syz_row.syz_shopLogo) {
            syz_row.syz_shopLogo = syz_pic(syz_row.syz_shopLogo);
        }
        if (syz_row.syz_logo) {
            syz_row.syz_logo = syz_pic(syz_row.syz_logo);
        }
        if (Array.isArray(syz_row.syz_goods)) {
            syz_row.syz_goods.forEach(function (syz_good) {
                if (syz_good.syz_img) {
                    syz_good.syz_img = syz_pic(syz_good.syz_img);
                }
            });
        }
        return syz_row;
    });
}

// 函数功能：把价格格式化成两位小数展示
function syz_price(syz_value) {
    return Number(syz_value || 0).toFixed(2);
}

// 函数功能：读取地址栏查询参数
function syz_query(syz_name) {
    return new URLSearchParams(location.search).get(syz_name) || '';
}

// 函数功能：高亮底部导航当前项（传入 index/list/profile 等关键字）
function syz_setActiveNav(syz_key) {
    document.querySelectorAll('.syz_tabbar__item').forEach(function (syz_item) {
        syz_item.classList.toggle('is_active', syz_item.dataset.key === syz_key);
    });
}

// 函数功能：把一条商家数据拼成商家卡片的 HTML（首页、列表页、搜索页共用）
function syz_shopCard(syz_shop) {
    return '<a class="syz_shop" href="detail.html?id=' + syz_shop.id + '">' +
        '<img class="syz_shop__pic" src="' + syz_escape(syz_pic(syz_shop.banner)) + '" alt="' + syz_escape(syz_shop.name) + '">' +
        '<div class="syz_shop__body">' +
        '<div class="syz_shop__name">' + syz_escape(syz_shop.name) + '</div>' +
        '<div class="syz_shop__meta">评分 ' + syz_shop.rating + ' · 月售 ' + syz_shop.monthly_sales + ' 单</div>' +
        '<div class="syz_shop__foot"><span>起送 ¥' + syz_price(syz_shop.min_order) +
        ' · 配送 ¥' + syz_price(syz_shop.delivery_fee) + '</span><span>' + syz_shop.delivery_time + ' 分钟</span></div>' +
        '</div></a>';
}

let syz_captchaCode = '';

// 函数功能：在指定 canvas 上随机绘制 4 位字符验证码，包含干扰线与噪点
function syz_drawCaptcha(syz_canvasId) {
    const syz_canvas = document.getElementById(syz_canvasId);
    if (!syz_canvas) {
        return;
    }
    const syz_ctx = syz_canvas.getContext('2d');
    const syz_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const syz_width = syz_canvas.width;
    const syz_height = syz_canvas.height;

    syz_ctx.clearRect(0, 0, syz_width, syz_height);
    syz_ctx.fillStyle = '#fafafa';
    syz_ctx.fillRect(0, 0, syz_width, syz_height);

    syz_captchaCode = '';
    for (let syz_i = 0; syz_i < 4; syz_i++) {
        const syz_char = syz_chars.charAt(Math.floor(Math.random() * syz_chars.length));
        syz_captchaCode += syz_char;
        syz_ctx.save();
        syz_ctx.translate(14 + syz_i * 20, syz_height / 2 + 2);
        syz_ctx.rotate((Math.random() - 0.5) * 0.5);
        syz_ctx.font = 'bold 22px Georgia, serif';
        syz_ctx.fillStyle = 'hsl(' + Math.floor(Math.random() * 360) + ', 62%, 42%)';
        syz_ctx.textAlign = 'center';
        syz_ctx.textBaseline = 'middle';
        syz_ctx.fillText(syz_char, 0, 0);
        syz_ctx.restore();
    }

    for (let syz_i = 0; syz_i < 4; syz_i++) {
        syz_ctx.beginPath();
        syz_ctx.strokeStyle = 'rgba(120, 120, 140, 0.35)';
        syz_ctx.moveTo(Math.random() * syz_width, Math.random() * syz_height);
        syz_ctx.lineTo(Math.random() * syz_width, Math.random() * syz_height);
        syz_ctx.stroke();
    }
    for (let syz_i = 0; syz_i < 28; syz_i++) {
        syz_ctx.beginPath();
        syz_ctx.fillStyle = 'rgba(160, 160, 180, 0.5)';
        syz_ctx.arc(Math.random() * syz_width, Math.random() * syz_height, 1, 0, Math.PI * 2);
        syz_ctx.fill();
    }
}

// 函数功能：返回底部导航图标的双层结构（底层为填充色块，上层为深色描边）
function syz_tabIcon(syz_name) {
    const syz_icons = {
        home: syz_tabPic('tab-home'),
        coupon: syz_tabPic('tab-coupon'),
        order: syz_tabPic('tab-order'),
        user: syz_tabPic('tab-user')
    };
    return syz_icons[syz_name] || '';
}

// 函数功能：拼出图标的两张状态图（未选中灰底、选中黄底），由 CSS 按选中态切换
function syz_tabPic(syz_name) {
    return '<span class="syz_tabbar__pic">' +
        '<img class="syz_tabbar__img" src="images/icons/' + syz_name + '.png" alt="">' +
        '<img class="syz_tabbar__img syz_tabbar__img--on" src="images/icons/' + syz_name + '-on.png" alt="">' +
        '</span>';
}

// 函数功能：渲染底部四项导航（首页 / 神券 / 订单 / 我的）并高亮当前项
function syz_renderTabbar(syz_key) {
    const syz_items = [
        { syz_key: 'index', syz_name: '首页', syz_href: 'index.html', syz_icon: 'home' },
        { syz_key: 'coupon', syz_name: '神券', syz_href: 'coupon.html', syz_icon: 'coupon' },
        { syz_key: 'order', syz_name: '订单', syz_href: 'orders.html', syz_icon: 'order' },
        { syz_key: 'profile', syz_name: '我的', syz_href: 'profile.html', syz_icon: 'user' }
    ];
    const syz_box = document.getElementById('syz_tabbar');
    if (!syz_box) {
        return;
    }
    syz_box.innerHTML = syz_items.map(function (syz_item) {
        const syz_active = syz_item.syz_key === syz_key ? ' is_active' : '';
        return '<a class="syz_tabbar__item' + syz_active + '" data-key="' + syz_item.syz_key +
            '" href="' + syz_item.syz_href + '">' + syz_tabIcon(syz_item.syz_icon) +
            '<span>' + syz_item.syz_name + '</span></a>';
    }).join('');
}

// 购物车在 localStorage 中的键名
const syz_cartKey = 'syz_cart';

// 函数功能：读取本地购物车数组，内容异常时返回空数组
function syz_getCart() {
    try {
        const syz_list = JSON.parse(localStorage.getItem(syz_cartKey) || '[]');
        return Array.isArray(syz_list) ? syz_fixPics(syz_list) : [];
    } catch (syz_err) {
        return [];
    }
}

// 函数功能：把购物车数组写回本地存储
function syz_saveCart(syz_list) {
    localStorage.setItem(syz_cartKey, JSON.stringify(syz_list));
}

// 函数功能：统计购物车内菜品总件数
function syz_cartCount() {
    return syz_getCart().reduce(function (syz_sum, syz_item) {
        return syz_sum + Number(syz_item.syz_qty || 0);
    }, 0);
}

// 函数功能：把一份菜品加入购物车，同店同菜品只累加数量
function syz_addToCart(syz_item) {
    const syz_list = syz_getCart();
    const syz_found = syz_list.find(function (syz_row) {
        return syz_row.syz_shopId === syz_item.syz_shopId && syz_row.syz_dishId === syz_item.syz_dishId;
    });
    if (syz_found) {
        syz_found.syz_qty += Number(syz_item.syz_qty || 1);
    } else {
        syz_list.push({
            syz_shopId: syz_item.syz_shopId,
            syz_shop: syz_item.syz_shop,
            syz_shopLogo: syz_item.syz_shopLogo,
            syz_shopMeta: syz_item.syz_shopMeta || '',
            syz_dishId: syz_item.syz_dishId,
            syz_name: syz_item.syz_name,
            syz_img: syz_item.syz_img,
            syz_spec: syz_item.syz_spec || '1份',
            syz_price: Number(syz_item.syz_price || 0),
            syz_origin: Number(syz_item.syz_origin || 0),
            syz_discount: syz_item.syz_discount || '',
            syz_booking: syz_item.syz_booking || '',
            syz_qty: Number(syz_item.syz_qty || 1),
            syz_checked: true
        });
    }
    syz_saveCart(syz_list);
}

// 函数功能：绑定购物车浮标点击，有商品时进购物车，没有时引导去点餐
function syz_initCart() {
    const syz_btn = document.getElementById('syz_cart');
    if (!syz_btn) {
        return;
    }
    syz_btn.addEventListener('click', function () {
        if (syz_cartCount() > 0) {
            location.href = 'cart.html';
            return;
        }
        syz_toast('购物车是空的，去挑点什么吧');
        setTimeout(function () {
            location.href = 'list.html';
        }, 700);
    });
}

syz_initCart();

// 本地订单在 localStorage 中的键名
const syz_orderKey = 'syz_orders';

// 函数功能：读取本地订单数组，内容异常时返回空数组
function syz_getLocalOrders() {
    try {
        const syz_list = JSON.parse(localStorage.getItem(syz_orderKey) || '[]');
        return Array.isArray(syz_list) ? syz_fixPics(syz_list) : [];
    } catch (syz_err) {
        return [];
    }
}

// 函数功能：把本地订单数组写回存储
function syz_saveLocalOrders(syz_list) {
    localStorage.setItem(syz_orderKey, JSON.stringify(syz_list));
}

// 函数功能：把当前时间格式化成「YYYY-MM-DD HH:mm」文本
function syz_nowText() {
    const syz_date = new Date();
    const syz_pad = function (syz_num) {
        return String(syz_num).padStart(2, '0');
    };
    return syz_date.getFullYear() + '-' + syz_pad(syz_date.getMonth() + 1) + '-' + syz_pad(syz_date.getDate()) +
        ' ' + syz_pad(syz_date.getHours()) + ':' + syz_pad(syz_date.getMinutes());
}

// 订单状态与中文文案的对应表（个人中心、订单页共用）
const syz_statusMap = {
    pending: { syz_text: '待付款', syz_class: '' },
    paid: { syz_text: '已支付', syz_class: '' },
    delivering: { syz_text: '配送中', syz_class: '' },
    done: { syz_text: '已完成', syz_class: ' is_done' },
    cancel: { syz_text: '已取消', syz_class: ' is_cancel' }
};

// 函数功能：把一条订单数据拼成订单条目的 HTML
function syz_orderRow(syz_order) {
    const syz_dishName = syz_order.syz_dish ? syz_order.syz_dish.name : '菜品已下架';
    const syz_shopName = syz_order.syz_merchant ? syz_order.syz_merchant.name : '商家已下线';
    const syz_picUrl = syz_order.syz_dish ? syz_order.syz_dish.image : 'images/dishes/dish-01.jpg';
    const syz_status = syz_statusMap[syz_order.status] || { syz_text: syz_order.status, syz_class: '' };
    const syz_time = String(syz_order.created_at || '').replace('T', ' ').slice(0, 16);
    return '<div class="syz_order">' +
        '<img class="syz_order__pic" src="' + syz_escape(syz_pic(syz_picUrl)) + '" alt="' + syz_escape(syz_dishName) + '">' +
        '<div class="syz_order__body">' +
        '<div class="syz_order__title">' + syz_escape(syz_dishName) + ' × ' + syz_order.qty + '</div>' +
        '<div class="syz_order__meta">' + syz_escape(syz_shopName) + ' · ' + syz_escape(syz_time) + '</div>' +
        '<div class="syz_order__meta">合计 ¥' + syz_price(syz_order.amount) + ' · ' + syz_escape(syz_order.address) + '</div>' +
        '</div>' +
        '<span class="syz_order__status' + syz_status.syz_class + '">' + syz_status.syz_text + '</span>' +
        '</div>';
}
