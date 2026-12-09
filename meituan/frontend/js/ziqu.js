// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
// 功能：自取页（爆品特惠、分类入口、自取商家与商品列表）
// ============================================================

// 爆品特惠横向卡片数据（运行时从后端 /api/dishes 加载）
let syz_zqDeals = [];

// 分类入口数据（第一项为自取全部）
const syz_zqCats = [
    { syz_name: '全部', syz_icon: '', syz_all: true },
    { syz_name: '炒菜盖饭', syz_icon: 'images/dishes/dish-04.jpg' },
    { syz_name: '奶茶咖啡', syz_icon: 'images/goods/goods-01.jpg' },
    { syz_name: '汉堡披萨', syz_icon: 'images/dishes/dish-07.jpg' },
    { syz_name: '烧烤小吃', syz_icon: 'images/dishes/dish-12.jpg' },
    { syz_name: '甜品蛋糕', syz_icon: 'images/goods/goods-03.jpg' },
    { syz_name: '米粉面食', syz_icon: 'images/dishes/dish-01.jpg' }
];

// 自取商家数据（运行时从后端 /api/merchants 加载）
let syz_zqShops = [];

// 函数功能：渲染顶部爆品特惠的横向商品卡
function syz_zqRenderDeals() {
    const syz_box = document.getElementById('syz_zqDeals');
    if (!syz_zqDeals.length) {
        syz_box.innerHTML = '<div class="syz_empty">暂无自取商品</div>';
        return;
    }
    syz_box.innerHTML = syz_zqDeals.map(function (syz_deal) {
        const syz_origin = Number(syz_deal.syz_origin) > Number(syz_deal.syz_price)
            ? '<s>¥' + syz_zqMoney(syz_deal.syz_origin) + '</s>'
            : '';
        return '<a class="syz_zq-deal__item" href="detail.html?id=' + syz_deal.syz_shopId + '">' +
            '<div class="syz_zq-deal__pic">' +
            '<img src="' + syz_escape(syz_pic(syz_deal.syz_img)) + '" alt="' + syz_escape(syz_deal.syz_name) + '">' +
            '<i class="syz_zq-deal__brand">' + syz_escape(syz_deal.syz_brand) + '</i>' +
            '<i class="syz_zq-deal__dist">' + syz_escape(syz_deal.syz_dist) + '</i>' +
            '<i class="syz_zq-deal__self">自取价</i>' +
            '</div>' +
            '<p class="syz_zq-deal__name">' + syz_escape(syz_deal.syz_name) + '</p>' +
            '<div class="syz_zq-deal__price"><b>¥' + syz_zqMoney(syz_deal.syz_price) + '</b>' + syz_origin + '</div>' +
            '</a>';
    }).join('');
}

// 函数功能：从后端加载热销菜品，替换顶部爆品特惠卡片
async function syz_zqLoadDeals() {
    const syz_res = await syz_request('/dishes?status=on&sort=sales_desc&limit=6&withMerchant=1');
    if (syz_res.code !== 0 || !Array.isArray(syz_res.data) || !syz_res.data.length) {
        syz_zqDeals = [];
        syz_zqRenderDeals();
        return;
    }
    syz_zqDeals = syz_res.data.map(function (syz_dish) {
        const syz_shop = syz_dish.syz_merchant || {};
        return {
            syz_shopId: syz_shop.id || syz_dish.merchant_id,
            syz_img: syz_dish.image,
            syz_brand: syz_shop.name || '自取商家',
            syz_dist: '月售' + syz_dish.sales,
            syz_name: syz_dish.name,
            syz_price: syz_dish.price,
            syz_origin: syz_dish.origin_price
        };
    });
    syz_zqRenderDeals();
    console.log('[自取] 已加载后台商品 ' + syz_zqDeals.length + ' 个');
}

// 函数功能：把价格格式化为不带多余 0 的文本
function syz_zqMoney(syz_value) {
    return String(Number(syz_value));
}

// 函数功能：渲染分类圆形入口（首项带自取标记）
function syz_zqRenderCats() {
    document.getElementById('syz_zqCats').innerHTML = syz_zqCats.map(function (syz_cat, syz_index) {
        const syz_icon = syz_cat.syz_all
            ? '<span class="syz_zq-cat__all">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.6"></rect><rect x="14" y="3" width="7" height="7" rx="1.6"></rect><rect x="3" y="14" width="7" height="7" rx="1.6"></rect><rect x="14" y="14" width="7" height="7" rx="1.6"></rect></svg>' +
              '</span>'
            : '<img src="' + syz_cat.syz_icon + '" alt="' + syz_escape(syz_cat.syz_name) + '">';
        const syz_flag = syz_index === 0 ? '<i class="syz_zq-cat__flag">自取</i>' : '';
        return '<a class="syz_zq-cat" href="list.html">' + syz_flag + syz_icon +
            '<span>' + syz_escape(syz_cat.syz_name) + '</span></a>';
    }).join('');
}

// 函数功能：渲染一个自取商家的商品小卡
function syz_zqGoods(syz_good) {
    const syz_tag = syz_good.syz_tag ? '<i class="syz_zq-tile__tag">' + syz_escape(syz_good.syz_tag) + '</i>' : '';
    const syz_origin = syz_good.syz_originHide ? '' : '<s>¥' + syz_zqMoney(syz_good.syz_origin) + '</s>';
    return '<div class="syz_zq-tile">' +
        '<img src="' + syz_escape(syz_pic(syz_good.syz_img)) + '" alt="' + syz_escape(syz_good.syz_name) + '">' +
        '<p>' + syz_tag + syz_escape(syz_good.syz_name) + '</p>' +
        '<div class="syz_zq-tile__price"><b>¥' + syz_zqMoney(syz_good.syz_price) + '</b>' + syz_origin + '</div>' +
        '</div>';
}

// 函数功能：从后端加载营业中的商家及其在售菜品，替换页面商家列表
async function syz_zqLoadShops() {
    const syz_box = document.getElementById('syz_zqShops');
    syz_box.innerHTML = '<div class="syz_loading">正在加载自取商家</div>';
    const syz_res = await syz_request('/merchants?status=open&limit=8&sort=monthly_sales_desc');
    if (syz_res.code !== 0 || !Array.isArray(syz_res.data) || !syz_res.data.length) {
        syz_box.innerHTML = '<div class="syz_empty">' + syz_escape(syz_res.message || '暂无自取商家') + '</div>';
        return;
    }
    const syz_list = await Promise.all(syz_res.data.map(async function (syz_shop) {
        const syz_dishRes = await syz_request('/merchants/' + syz_shop.id + '/dishes?status=on&limit=4&sort=sales_desc');
        const syz_goods = (syz_dishRes.data || []).map(function (syz_dish) {
            return {
                syz_name: syz_dish.name,
                syz_img: syz_dish.image,
                syz_price: syz_dish.price,
                syz_origin: syz_dish.origin_price,
                syz_tag: Number(syz_dish.price) < Number(syz_dish.origin_price) ? '一口价' : ''
            };
        });
        return {
            syz_id: syz_shop.id,
            syz_name: syz_shop.name,
            syz_rating: syz_shop.rating,
            syz_label: syz_shop.category,
            syz_pic: syz_shop.banner,
            syz_dist: '约' + syz_shop.delivery_time + '分钟',
            syz_min_order: syz_shop.min_order,
            syz_delivery_fee: syz_shop.delivery_fee,
            syz_tags: [
                { syz_text: '月售' + syz_shop.monthly_sales, syz_red: true },
                { syz_text: '约' + syz_shop.delivery_time + '分钟可取餐' },
                { syz_text: '配送¥' + syz_zqMoney(syz_shop.delivery_fee) }
            ],
            syz_goods: syz_goods
        };
    }));
    syz_zqShops = syz_list;
    syz_zqRenderShops();
    console.log('[自取] 已加载后台商家 ' + syz_list.length + ' 家');
}

// 函数功能：渲染全部自取商家卡片（门店图 + 信息 + 商品 + 购物车按钮）
function syz_zqRenderShops() {
    document.getElementById('syz_zqShops').innerHTML = syz_zqShops.map(function (syz_shop) {
        const syz_tags = syz_shop.syz_tags.map(function (syz_tag) {
            return '<i class="syz_zq-tag' + (syz_tag.syz_red ? ' is_red' : '') + '">' + syz_escape(syz_tag.syz_text) + '</i>';
        }).join('');
        const syz_goods = syz_shop.syz_goods.length
            ? syz_shop.syz_goods.map(syz_zqGoods).join('')
            : '<span class="syz_zq-shop__none">暂无在售商品</span>';
        return '<article class="syz_zq-shop" data-id="' + syz_shop.syz_id + '" role="link" tabindex="0">' +
            '<div class="syz_zq-shop__left">' +
            '<img class="syz_zq-shop__pic" src="' + syz_escape(syz_pic(syz_shop.syz_pic)) + '" alt="' + syz_escape(syz_shop.syz_name) + '">' +
            '<i class="syz_zq-shop__good">自取好价</i>' +
            '<i class="syz_zq-shop__label">' + syz_escape(syz_shop.syz_label) + '</i>' +
            '</div>' +
            '<div class="syz_zq-shop__body">' +
            '<h3 class="syz_zq-shop__name">' + syz_escape(syz_shop.syz_name) + '</h3>' +
            '<div class="syz_zq-shop__meta"><b>' + syz_escape(syz_shop.syz_rating) + '分</b><span>起送¥' + syz_zqMoney(syz_shop.syz_min_order) + '</span>' +
            '<span>配送¥' + syz_zqMoney(syz_shop.syz_delivery_fee) + '</span>' +
            '<em>丨</em><span class="syz_zq-shop__dist">' + syz_escape(syz_shop.syz_dist) + '</span></div>' +
            '<div class="syz_zq-shop__tags">' + syz_tags + '</div>' +
            '<div class="syz_zq-shop__goods">' + syz_goods + '</div>' +
            '<button class="syz_zq-shop__cart" type="button" aria-label="购物车">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M3.2 4.2h2.2l2.3 10.2h9.4l2-7.2H6.5"></path>' +
            '<circle cx="9.2" cy="18.8" r="1.4"></circle><circle cx="16.8" cy="18.8" r="1.4"></circle></svg>' +
            '</button>' +
            '</div>' +
            '</article>';
    }).join('');
}

// 函数功能：点击商家卡片跳转商家详情，点击购物车按钮跳转购物车
document.getElementById('syz_zqShops').addEventListener('click', function (syz_event) {
    if (syz_event.target.closest('.syz_zq-shop__cart')) {
        location.href = 'cart.html';
        return;
    }
    const syz_card = syz_event.target.closest('.syz_zq-shop');
    if (syz_card && syz_card.dataset.id) {
        location.href = 'detail.html?id=' + syz_card.dataset.id;
    }
});

// 函数功能：键盘回车或空格也能打开商家详情
document.getElementById('syz_zqShops').addEventListener('keydown', function (syz_event) {
    if ((syz_event.key === 'Enter' || syz_event.key === ' ') && syz_event.target.classList.contains('syz_zq-shop')) {
        syz_event.preventDefault();
        location.href = 'detail.html?id=' + syz_event.target.dataset.id;
    }
});

syz_zqLoadDeals();
syz_zqRenderCats();
syz_zqLoadShops();
syz_renderTabbar('index');
