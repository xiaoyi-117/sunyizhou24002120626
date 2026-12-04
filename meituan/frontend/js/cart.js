// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：购物车页（按店铺分组展示、勾选商品、结算生成订单）
// ============================================================

let syz_cartList = [];

// 函数功能：首次打开购物车时写入演示商品，还原参考图的多店铺购物车
function syz_seedCart() {
    if (localStorage.getItem(syz_cartKey) !== null) {
        return;
    }
    syz_saveCart([
        {
            syz_shopId: 'syz_shop_01', syz_shop: '老碗面·手擀面', syz_shopLogo: 'images/shops/shop-01.jpg',
            syz_shopMeta: '28分钟 1.2km', syz_booking: '明天 06:00 后配送', syz_invalid: true,
            syz_promos: ['33减30', '61减0.7', '80减2', '9.94折起'],
            syz_dishId: 'syz_dish_01', syz_name: '招牌红烧牛肉面', syz_img: 'images/dishes/dish-01.jpg',
            syz_spec: '规格:1份', syz_price: 26, syz_origin: 32, syz_discount: '8.88折 | 限1份',
            syz_qty: 1, syz_checked: false
        },
        {
            syz_shopId: 'syz_shop_01', syz_shop: '老碗面·手擀面', syz_shopLogo: 'images/shops/shop-01.jpg',
            syz_shopMeta: '28分钟 1.2km', syz_booking: '明天 06:00 后配送', syz_invalid: true,
            syz_promos: ['33减30', '61减0.7', '80减2', '9.94折起'],
            syz_dishId: 'syz_dish_02', syz_name: '番茄鸡蛋面', syz_img: 'images/dishes/dish-02.jpg',
            syz_spec: '规格:1份', syz_price: 18, syz_origin: 22, syz_discount: '限时折扣 | 限1份',
            syz_qty: 1, syz_checked: false
        },
        {
            syz_shopId: 'syz_shop_05', syz_shop: '鲜果茶铺', syz_shopLogo: 'images/shops/shop-05.jpg',
            syz_shopMeta: '18分钟 821m', syz_booking: '',
            syz_promos: ['神券', '满32减16'],
            syz_dishId: 'syz_dish_09', syz_name: '满杯百香果', syz_img: 'images/dishes/dish-09.jpg',
            syz_spec: '规格:1杯', syz_price: 15, syz_origin: 18, syz_discount: '7.27折 | 限1份',
            syz_qty: 3, syz_checked: false
        },
        {
            syz_shopId: 'syz_shop_04', syz_shop: '炭火烤肉饭', syz_shopLogo: 'images/shops/shop-04.jpg',
            syz_shopMeta: '22分钟 693m', syz_booking: '',
            syz_promos: ['神券', '满32减16', '39减2', '59减3'],
            syz_dishId: 'syz_dish_07', syz_name: '炭火烤肉饭', syz_img: 'images/dishes/dish-07.jpg',
            syz_spec: '规格:1份', syz_price: 24, syz_origin: 28, syz_discount: '限时折扣 | 限1份',
            syz_qty: 3, syz_checked: false
        },
        {
            syz_shopId: 'syz_shop_06', syz_shop: '深夜食堂·粥铺', syz_shopLogo: 'images/shops/shop-06.jpg',
            syz_shopMeta: '35分钟 2.4km', syz_booking: '',
            syz_promos: ['满30减8', '满45减12'],
            syz_dishId: 'syz_dish_11', syz_name: '皮蛋瘦肉粥', syz_img: 'images/dishes/dish-11.jpg',
            syz_spec: '规格:1份', syz_price: 16, syz_origin: 20, syz_discount: '8折 | 限1份',
            syz_qty: 1, syz_checked: false
        }
    ]);
}

// 函数功能：把价格格式化为不带多余 0 的文本
function syz_cartMoney(syz_value) {
    return Number(syz_value || 0).toFixed(2).replace(/\.?0+$/, '');
}

// 函数功能：按店铺把购物车条目分组，保持加入顺序
function syz_cartGroups(syz_list) {
    const syz_map = {};
    const syz_groups = [];
    syz_list.forEach(function (syz_item) {
        if (!syz_map[syz_item.syz_shopId]) {
            syz_map[syz_item.syz_shopId] = {
                syz_shopId: syz_item.syz_shopId,
                syz_shop: syz_item.syz_shop,
                syz_logo: syz_item.syz_shopLogo,
                syz_meta: syz_item.syz_shopMeta,
                syz_booking: syz_item.syz_booking,
                syz_promos: syz_item.syz_promos || [],
                syz_invalid: !!syz_item.syz_invalid,
                syz_items: []
            };
            syz_groups.push(syz_map[syz_item.syz_shopId]);
        }
        syz_map[syz_item.syz_shopId].syz_items.push(syz_item);
    });
    return syz_groups;
}

// 函数功能：生成一组店铺优惠文字（含神券标签）
function syz_cartPromos(syz_groups) {
    return syz_groups.map(function (syz_text) {
        if (syz_text === '神券') {
            return '<span class="syz_cart-shenquan">神券</span>';
        }
        return '<span>' + syz_escape(syz_text) + '</span>';
    }).join('');
}

// 函数功能：生成一条购物车商品的 HTML
function syz_cartItem(syz_item) {
    const syz_origin = syz_originHtml(syz_item);
    return '<div class="syz_cart-item">' +
        '<button class="syz_cart-radio' + (syz_item.syz_checked ? ' is_checked' : '') + '" type="button" ' +
        'data-shop="' + syz_escape(syz_item.syz_shopId) + '" data-dish="' + syz_escape(syz_item.syz_dishId) + '" aria-label="选择商品"></button>' +
        '<img src="' + syz_escape(syz_item.syz_img) + '" alt="' + syz_escape(syz_item.syz_name) + '">' +
        '<div class="syz_cart-item__body">' +
        '<div class="syz_cart-item__name">' + syz_escape(syz_item.syz_name) + '</div>' +
        '<div class="syz_cart-item__spec">' + syz_escape(syz_item.syz_spec) + '</div>' +
        '<div class="syz_cart-item__disc">' + syz_escape(syz_item.syz_discount) + '</div>' +
        '<div class="syz_cart-item__price"><b>¥' + syz_cartMoney(syz_item.syz_price) + '</b>' + syz_origin + '</div>' +
        '</div>' +
        '<span class="syz_cart-item__qty">×' + syz_item.syz_qty + '</span>' +
        '</div>';
}

// 函数功能：商品有原价时生成带删除线的原价标签
function syz_originHtml(syz_item) {
    if (!syz_item.syz_origin || Number(syz_item.syz_origin) <= Number(syz_item.syz_price)) {
        return '';
    }
    return '<del>¥' + syz_cartMoney(syz_item.syz_origin) + '</del>';
}

// 函数功能：生成一张店铺购物车卡片（店铺信息 + 优惠 + 商品列表）
function syz_cartShop(syz_group) {
    const syz_allChecked = syz_group.syz_items.every(function (syz_item) {
        return syz_item.syz_checked;
    });
    const syz_booking = syz_group.syz_booking
        ? '<div class="syz_cart-booking"><span class="syz_cart-booking__tag">接受预订</span>' +
        '<span class="syz_cart-booking__txt">' + syz_escape(syz_group.syz_booking) + '</span></div>'
        : '';
    return '<section class="syz_cart-shop">' +
        '<div class="syz_cart-shop__head">' +
        '<button class="syz_cart-radio' + (syz_allChecked ? ' is_checked' : '') + '" type="button" ' +
        'data-shop="' + syz_escape(syz_group.syz_shopId) + '" aria-label="选择店铺"></button>' +
        '<b>' + syz_escape(syz_group.syz_shop) + '</b><i>›</i>' +
        '<span class="syz_cart-shop__meta">' + syz_escape(syz_group.syz_meta) + '</span>' +
        '</div>' +
        syz_booking +
        '<div class="syz_cart-promos">' + syz_cartPromos(syz_group.syz_promos) + '</div>' +
        '<div class="syz_cart-items">' + syz_group.syz_items.map(syz_cartItem).join('') + '</div>' +
        (syz_group.syz_invalid
            ? '<button class="syz_cart-invalid" type="button">查看失效商品 <span>⌄</span></button>'
            : '') +
        '</section>';
}

// 函数功能：渲染购物车页面并刷新合计与结算按钮状态
function syz_renderCart() {
    const syz_box = document.getElementById('syz_cartList');
    if (!syz_cartList.length) {
        syz_box.innerHTML = '<div class="syz_cart-empty">购物车还是空的，去挑点什么吧<br><br>' +
            '<a class="syz_btn" href="list.html">去点餐</a></div>';
    } else {
        syz_box.innerHTML = syz_cartGroups(syz_cartList).map(syz_cartShop).join('');
    }

    const syz_total = syz_cartList.reduce(function (syz_sum, syz_item) {
        return syz_sum + syz_item.syz_qty;
    }, 0);
    document.getElementById('syz_cartTotal').textContent = '(' + syz_total + ')';

    const syz_checked = syz_cartList.filter(function (syz_item) {
        return syz_item.syz_checked;
    });
    const syz_money = syz_checked.reduce(function (syz_sum, syz_item) {
        return syz_sum + syz_item.syz_price * syz_item.syz_qty;
    }, 0);
    document.getElementById('syz_cartSum').textContent = syz_cartMoney(syz_money);

    const syz_all = syz_cartList.length > 0 && syz_checked.length === syz_cartList.length;
    document.getElementById('syz_cartAllDot').classList.toggle('is_checked', syz_all);
    const syz_submit = document.getElementById('syz_cartSubmit');
    syz_submit.disabled = syz_checked.length === 0;
}

// 函数功能：切换单个商品或整店商品的勾选状态
function syz_toggleCart(syz_shopId, syz_dishId) {
    if (!syz_dishId) {
        const syz_group = syz_cartList.filter(function (syz_item) {
            return syz_item.syz_shopId === syz_shopId;
        });
        const syz_allChecked = syz_group.every(function (syz_item) {
            return syz_item.syz_checked;
        });
        syz_group.forEach(function (syz_item) {
            syz_item.syz_checked = !syz_allChecked;
        });
    } else {
        const syz_item = syz_cartList.find(function (syz_row) {
            return syz_row.syz_shopId === syz_shopId && syz_row.syz_dishId === syz_dishId;
        });
        if (syz_item) {
            syz_item.syz_checked = !syz_item.syz_checked;
        }
    }
    syz_saveCart(syz_cartList);
    syz_renderCart();
}

// 函数功能：把勾选的商品按店铺生成订单，并清空已结算商品后跳转订单页
function syz_cartCheckout() {
    const syz_checked = syz_cartList.filter(function (syz_item) {
        return syz_item.syz_checked;
    });
    if (!syz_checked.length) {
        syz_toast('请先选择要结算的商品');
        return;
    }
    const syz_orders = syz_getLocalOrders();
    syz_cartGroups(syz_checked).forEach(function (syz_group) {
        const syz_count = syz_group.syz_items.reduce(function (syz_sum, syz_item) {
            return syz_sum + syz_item.syz_qty;
        }, 0);
        const syz_amount = syz_group.syz_items.reduce(function (syz_sum, syz_item) {
            return syz_sum + syz_item.syz_price * syz_item.syz_qty;
        }, 0);
        syz_orders.unshift({
            syz_no: 'SYZ' + Date.now() + Math.floor(Math.random() * 90 + 10),
            syz_shop: syz_group.syz_shop,
            syz_logo: syz_group.syz_logo,
            syz_status: '待配送',
            syz_time: syz_nowText(),
            syz_tags: ['满减优惠', '配送费减免', '准时宝'],
            syz_goods: syz_group.syz_items.map(function (syz_item) {
                const syz_save = Number(syz_item.syz_origin) > Number(syz_item.syz_price)
                    ? '省¥' + syz_cartMoney(Number(syz_item.syz_origin) - Number(syz_item.syz_price))
                    : '限时折扣';
                return {
                    syz_name: syz_item.syz_name,
                    syz_img: syz_item.syz_img,
                    syz_price: syz_item.syz_price,
                    syz_badge: syz_save
                };
            }),
            syz_amount: syz_amount,
            syz_count: syz_count,
            syz_review: false,
            syz_rated: false
        });
    });
    syz_saveLocalOrders(syz_orders);
    syz_cartList = syz_cartList.filter(function (syz_item) {
        return !syz_item.syz_checked;
    });
    syz_saveCart(syz_cartList);
    syz_toast('下单成功，正在为你安排配送');
    setTimeout(function () {
        location.href = 'orders.html';
    }, 700);
}

syz_seedCart();
syz_cartList = syz_getCart();
syz_renderCart();

document.getElementById('syz_cartList').addEventListener('click', function (syz_event) {
    const syz_radio = syz_event.target.closest('.syz_cart-radio');
    if (syz_radio) {
        syz_toggleCart(syz_radio.dataset.shop, syz_radio.dataset.dish || '');
        return;
    }
    if (syz_event.target.closest('.syz_cart-invalid')) {
        syz_toast('暂无失效商品');
    }
});

document.getElementById('syz_cartAll').addEventListener('click', function () {
    const syz_all = syz_cartList.length > 0 && syz_cartList.every(function (syz_item) {
        return syz_item.syz_checked;
    });
    syz_cartList.forEach(function (syz_item) {
        syz_item.syz_checked = !syz_all;
    });
    syz_saveCart(syz_cartList);
    syz_renderCart();
});

document.getElementById('syz_cartManage').addEventListener('click', function () {
    syz_toast('管理功能开发中');
});

document.getElementById('syz_cartSubmit').addEventListener('click', syz_cartCheckout);
