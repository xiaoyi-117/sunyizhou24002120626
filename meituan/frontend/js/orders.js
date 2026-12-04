// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：订单页（全部/待评价/售后切换、历史订单展示、再来一单）
// ============================================================

// 函数功能：首次打开订单页时写入演示历史订单，保证有订单可查看
function syz_seedOrders() {
    if (localStorage.getItem(syz_orderKey) !== null) {
        return;
    }
    syz_saveLocalOrders([
        {
            syz_no: 'SYZ20261130122831', syz_shop: '老碗面·手擀面', syz_logo: 'images/shops/shop-01.jpg',
            syz_status: '已完成', syz_time: '2026-11-30 12:28',
            syz_tags: ['有新低折扣', '56减2', '79减4', '配送费满减', '3.94折起'],
            syz_goods: [
                { syz_name: '招牌红烧牛肉面', syz_img: 'images/dishes/dish-01.jpg', syz_price: 26, syz_badge: '已减¥2.5' },
                { syz_name: '番茄鸡蛋面', syz_img: 'images/dishes/dish-02.jpg', syz_price: 18, syz_badge: '已减¥1.5' }
            ],
            syz_amount: 40, syz_count: 2, syz_review: true, syz_rated: false
        },
        {
            syz_no: 'SYZ20261128190612', syz_shop: '川味小厨', syz_logo: 'images/shops/shop-02.jpg',
            syz_status: '已完成', syz_time: '2026-11-28 19:06',
            syz_tags: ['35减4', '40减5', '80减10'],
            syz_goods: [
                { syz_name: '水煮鱼片', syz_img: 'images/dishes/dish-03.jpg', syz_price: 48, syz_badge: '已减¥6' },
                { syz_name: '回锅肉盖饭', syz_img: 'images/dishes/dish-04.jpg', syz_price: 32, syz_badge: '已减¥4' }
            ],
            syz_amount: 70, syz_count: 2, syz_review: false, syz_rated: false
        },
        {
            syz_no: 'SYZ20261126154207', syz_shop: '鲜果茶铺', syz_logo: 'images/shops/shop-05.jpg',
            syz_status: '已完成', syz_time: '2026-11-26 15:42',
            syz_tags: ['满30减8', '新客立减'],
            syz_goods: [
                { syz_name: '满杯百香果', syz_img: 'images/dishes/dish-09.jpg', syz_price: 15, syz_badge: '已减¥2' },
                { syz_name: '杨枝甘露', syz_img: 'images/dishes/dish-10.jpg', syz_price: 19, syz_badge: '已减¥3' }
            ],
            syz_amount: 49, syz_count: 3, syz_review: false, syz_rated: false
        }
    ]);
}

let syz_odOrders = [];
let syz_odFilter = 'all';

// 函数功能：把订单金额格式化为不带多余 0 的文本
function syz_odMoney(syz_value) {
    return Number(syz_value || 0).toFixed(2).replace(/\.?0+$/, '');
}

// 函数功能：生成五颗待评价灰星
function syz_odStars() {
    let syz_html = '';
    for (let syz_i = 0; syz_i < 5; syz_i++) {
        syz_html += '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
    }
    return syz_html;
}

// 函数功能：生成订单商品图块（图片 + 优惠角标 + 菜名）
function syz_odTile(syz_good) {
    const syz_badge = syz_good.syz_badge
        ? '<i class="syz_od-tile__badge">' + syz_escape(syz_good.syz_badge) + '</i>'
        : '';
    return '<div class="syz_od-tile">' +
        '<div class="syz_od-tile__pic"><img src="' + syz_escape(syz_good.syz_img) + '" alt="' +
        syz_escape(syz_good.syz_name) + '">' + syz_badge + '</div>' +
        '<span class="syz_od-tile__name">' + syz_escape(syz_good.syz_name) + '</span>' +
        '</div>';
}

// 函数功能：生成一张订单卡片（店铺、优惠、商品、金额与操作按钮）
function syz_odCard(syz_order, syz_index) {
    const syz_statusClass = syz_order.syz_status === '已完成' ? '' : ' is_doing';
    const syz_tags = (syz_order.syz_tags || []).map(function (syz_tag) {
        return '<span>' + syz_escape(syz_tag) + '</span>';
    }).join('');
    const syz_goods = (syz_order.syz_goods || []).slice(0, 3).map(syz_odTile).join('');
    const syz_review = syz_order.syz_review && !syz_order.syz_rated
        ? '<div class="syz_od-review"><span>评价可帮助6人选购</span><span class="syz_od-stars">' +
        syz_odStars() + '</span></div>' +
        '<div class="syz_od-actions">' +
        '<button class="syz_od-btn" type="button" data-action="survey" data-index="' + syz_index + '">小问卷</button>' +
        '<button class="syz_od-btn" type="button" data-action="rate" data-index="' + syz_index + '">评价</button>' +
        '<button class="syz_od-btn syz_od-btn--main" type="button" data-action="again" data-index="' + syz_index + '">再来一单</button>' +
        '</div>'
        : '<div class="syz_od-actions">' +
        '<button class="syz_od-btn syz_od-btn--main" type="button" data-action="again" data-index="' + syz_index + '">再来一单</button>' +
        '</div>';
    return '<article class="syz_od-card">' +
        '<div class="syz_od-card__head">' +
        '<img class="syz_od-logo" src="' + syz_escape(syz_order.syz_logo) + '" alt="' + syz_escape(syz_order.syz_shop) + '">' +
        '<b>' + syz_escape(syz_order.syz_shop) + '</b><i>›</i>' +
        '<span class="syz_od-status' + syz_statusClass + '">' + syz_escape(syz_order.syz_status) + '</span>' +
        '</div>' +
        '<div class="syz_od-tags">' + syz_tags + '</div>' +
        '<div class="syz_od-goods">' +
        '<div class="syz_od-goods__list">' + syz_goods + '</div>' +
        '<div class="syz_od-sum"><b>¥' + syz_odMoney(syz_order.syz_amount) + '</b>' +
        '<span>共 ' + syz_order.syz_count + ' 件</span></div>' +
        '</div>' +
        syz_review +
        '</article>';
}

// 函数功能：按当前标签筛选订单并渲染列表与待评价角标
function syz_renderOrders() {
    const syz_box = document.getElementById('syz_odList');
    const syz_reviewCount = syz_odOrders.filter(function (syz_order) {
        return syz_order.syz_review && !syz_order.syz_rated;
    }).length;
    document.getElementById('syz_odReviewBadge').textContent = syz_reviewCount;
    document.getElementById('syz_odReviewBadge').hidden = syz_reviewCount === 0;

    let syz_list = syz_odOrders;
    if (syz_odFilter === 'review') {
        syz_list = syz_odOrders.filter(function (syz_order) {
            return syz_order.syz_review && !syz_order.syz_rated;
        });
    } else if (syz_odFilter === 'refund') {
        syz_list = [];
    }

    if (!syz_list.length) {
        const syz_text = syz_odFilter === 'refund'
            ? '暂无退款/售后订单'
            : (syz_odFilter === 'review' ? '没有待评价的订单' : '还没有订单，去首页点一份吧');
        syz_box.innerHTML = '<div class="syz_od-empty">' + syz_text + '</div>';
        return;
    }
    syz_box.innerHTML = syz_list.map(function (syz_order) {
        return syz_odCard(syz_order, syz_odOrders.indexOf(syz_order));
    }).join('');
}

// 函数功能：把历史订单里的菜品重新加入购物车并跳转购物车
function syz_orderAgain(syz_index) {
    const syz_order = syz_odOrders[syz_index];
    if (!syz_order) {
        return;
    }
    syz_order.syz_goods.forEach(function (syz_good) {
        syz_addToCart({
            syz_shopId: 'again_' + syz_order.syz_shop,
            syz_shop: syz_order.syz_shop,
            syz_shopLogo: syz_order.syz_logo,
            syz_shopMeta: '',
            syz_dishId: syz_good.syz_name,
            syz_name: syz_good.syz_name,
            syz_img: syz_good.syz_img,
            syz_spec: '1份',
            syz_price: syz_good.syz_price || 0,
            syz_origin: 0,
            syz_discount: '再来一单'
        });
    });
    syz_toast('已加入购物车');
    setTimeout(function () {
        location.href = 'cart.html';
    }, 700);
}

syz_seedOrders();
syz_odOrders = syz_getLocalOrders();
syz_renderTabbar('order');
syz_renderOrders();

document.querySelectorAll('.syz_od-tab').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        document.querySelectorAll('.syz_od-tab').forEach(function (syz_tab) {
            syz_tab.classList.toggle('is_active', syz_tab === syz_btn);
        });
        syz_odFilter = syz_btn.dataset.tab;
        syz_renderOrders();
    });
});

document.getElementById('syz_odList').addEventListener('click', function (syz_event) {
    const syz_btn = syz_event.target.closest('[data-action]');
    if (!syz_btn) {
        return;
    }
    const syz_index = Number(syz_btn.dataset.index);
    if (syz_btn.dataset.action === 'again') {
        syz_orderAgain(syz_index);
    } else if (syz_btn.dataset.action === 'rate') {
        syz_odOrders[syz_index].syz_rated = true;
        syz_saveLocalOrders(syz_odOrders);
        syz_renderOrders();
        syz_toast('感谢你的评价');
    } else {
        syz_toast('问卷功能开发中');
    }
});

document.getElementById('syz_odSearch').addEventListener('click', function () {
    syz_toast('搜索订单功能开发中');
});

document.getElementById('syz_odMessage').addEventListener('click', function () {
    syz_toast('暂无新消息');
});
