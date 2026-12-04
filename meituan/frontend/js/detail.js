// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：商家详情页（加载商家与菜品、AI 选餐、下单）
// ============================================================

const syz_shopId = Number(syz_query('id') || 1);
let syz_shop = null;
let syz_dishes = [];
let syz_typeTimer = null;

// 函数功能：请求商家详情，填充头图、名称、简介与经营信息
async function syz_loadShop() {
    const syz_res = await syz_request('/merchants/' + syz_shopId);
    if (syz_res.code !== 0 || !syz_res.data) {
        document.getElementById('syz_name').textContent = '商家不存在';
        return;
    }
    syz_shop = syz_res.data;
    document.title = syz_shop.name + ' · 美团外卖';
    document.getElementById('syz_heroImg').src = syz_pic(syz_shop.banner);
    document.getElementById('syz_name').textContent = syz_shop.name;
    document.getElementById('syz_intro').textContent = syz_shop.intro || '';
    const syz_facts = [
        { syz_label: '评分', syz_value: syz_shop.rating },
        { syz_label: '月售', syz_value: syz_shop.monthly_sales },
        { syz_label: '起送', syz_value: '¥' + syz_price(syz_shop.min_order) },
        { syz_label: '配送', syz_value: '¥' + syz_price(syz_shop.delivery_fee) },
        { syz_label: '时长', syz_value: syz_shop.delivery_time + ' 分' }
    ];
    document.getElementById('syz_facts').innerHTML = syz_facts.map(function (syz_item) {
        return '<div><b>' + syz_escape(syz_item.syz_value) + '</b>' + syz_item.syz_label + '</div>';
    }).join('');
}

// 函数功能：把一条菜品数据拼成菜品卡片的 HTML
function syz_dishCard(syz_dish) {
    const syz_origin = syz_dish.origin_price
        ? '<span class="syz_origin">' + syz_price(syz_dish.origin_price) + '</span>'
        : '';
    return '<div class="syz_dish">' +
        '<img class="syz_dish__pic" src="' + syz_escape(syz_pic(syz_dish.image)) + '" alt="' + syz_escape(syz_dish.name) + '">' +
        '<div class="syz_dish__body">' +
        '<div class="syz_dish__name">' + syz_escape(syz_dish.name) + '</div>' +
        '<div class="syz_dish__intro">' + syz_escape(syz_dish.intro) + '</div>' +
        '<div class="syz_dish__foot">' +
        '<span class="syz_price syz_price-lg">' + syz_price(syz_dish.price) + syz_origin + '</span>' +
        '<button class="syz_dish__add" data-id="' + syz_dish.id + '">加入购物车</button>' +
        '</div></div></div>';
}

// 函数功能：请求该商家的上架菜品，渲染列表并绑定点餐按钮
async function syz_loadDishes() {
    const syz_box = document.getElementById('syz_dishList');
    const syz_res = await syz_request('/merchants/' + syz_shopId + '/dishes?status=on&sort=sales_desc');
    if (syz_res.code !== 0) {
        syz_box.innerHTML = '<div class="syz_empty">菜品加载失败</div>';
        return;
    }
    syz_dishes = syz_res.data || [];
    document.getElementById('syz_dishCount').textContent = '共 ' + syz_dishes.length + ' 道';
    if (!syz_dishes.length) {
        syz_box.innerHTML = '<div class="syz_empty">该商家暂未上架菜品</div>';
        return;
    }
    syz_box.innerHTML = syz_dishes.map(syz_dishCard).join('');
    syz_box.querySelectorAll('.syz_dish__add').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            const syz_dish = syz_dishes.find(function (syz_item) {
                return String(syz_item.id) === syz_btn.dataset.id;
            });
            if (syz_dish) {
                syz_addCartDish(syz_dish);
            }
        });
    });
    console.log('[详情] 菜品数量：', syz_dishes.length);
}

// 函数功能：把当前菜品加入本地购物车，并提示加入结果
function syz_addCartDish(syz_dish) {
    if (!syz_shop) {
        syz_toast('商家信息还没加载好，请稍后再试');
        return;
    }
    syz_addToCart({
        syz_shopId: syz_shopId,
        syz_shop: syz_shop.name,
        syz_shopLogo: syz_pic(syz_shop.banner),
        syz_shopMeta: syz_shop.delivery_time + '分钟',
        syz_dishId: syz_dish.id,
        syz_name: syz_dish.name,
        syz_img: syz_pic(syz_dish.image),
        syz_spec: '1份',
        syz_price: syz_dish.price,
        syz_origin: syz_dish.origin_price,
        syz_discount: '限时折扣'
    });
    syz_toast('已加入购物车：' + syz_dish.name);
}

// 函数功能：请求 AI 选餐接口，把推荐结果逐字显示出来；接口不可用时用本地规则降级
async function syz_aiPick() {
    const syz_btn = document.getElementById('syz_aiBtn');
    const syz_out = document.getElementById('syz_aiOut');
    if (!syz_dishes.length) {
        syz_toast('菜品还没加载完成');
        return;
    }
    syz_btn.disabled = true;
    syz_out.textContent = '';
    syz_out.classList.add('is_loading');
    const syz_menu = syz_dishes.map(function (syz_item) {
        return syz_item.name + ' ¥' + syz_price(syz_item.price);
    }).join('、');
    const syz_mood = '我在外卖平台「' + (syz_shop ? syz_shop.name : '本店') +
        '」点餐，预算 50 元左右，菜单有：' + syz_menu + '。请推荐一份搭配。';
    const syz_res = await syz_callAi({ mood: syz_mood });
    syz_out.classList.remove('is_loading');
    syz_btn.disabled = false;
    if (syz_res.code === 0 && syz_res.data && syz_res.data.reply) {
        syz_typewrite(syz_out, syz_res.data.reply);
        console.log('[AI] 模型：', syz_res.data.model);
        return;
    }
    const syz_fallback = syz_dishes[Math.floor(Math.random() * syz_dishes.length)];
    const syz_reason = syz_res.message || 'AI 服务暂不可用';
    syz_out.textContent = 'AI 服务暂不可用，已用本地规则推荐：' + syz_fallback.name +
        '（¥' + syz_price(syz_fallback.price) + '，已售 ' + syz_fallback.sales +
        ' 单）。失败原因：' + syz_reason;
    console.error('[AI] 调用失败：', syz_reason);
}

// 函数功能：把一段文字按 30 毫秒一个字符逐字写进指定元素
function syz_typewrite(syz_box, syz_text) {
    if (syz_typeTimer) {
        clearInterval(syz_typeTimer);
    }
    let syz_i = 0;
    syz_box.textContent = '';
    syz_typeTimer = setInterval(function () {
        syz_i += 1;
        syz_box.textContent = syz_text.slice(0, syz_i);
        if (syz_i >= syz_text.length) {
            clearInterval(syz_typeTimer);
            syz_typeTimer = null;
        }
    }, 30);
}

document.getElementById('syz_aiBtn').addEventListener('click', syz_aiPick);
syz_loadShop();
syz_loadDishes();
