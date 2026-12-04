// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
// 功能：自取页（爆品特惠、分类入口、自取商家与商品列表）
// ============================================================

// 爆品特惠横向卡片数据
const syz_zqDeals = [
    {
        syz_img: 'images/dishes/dish-02.jpg', syz_brand: '财福星', syz_dist: '距离/79m',
        syz_name: '财福星铁板鸡架砂锅米线', syz_price: 12.0, syz_origin: 21.5
    },
    {
        syz_img: 'images/dishes/dish-12.jpg', syz_brand: '顺城家', syz_dist: '距离/116m',
        syz_name: '顺城家香鲜羊油饼', syz_price: 4.0, syz_origin: 8
    },
    {
        syz_img: 'images/goods/goods-02.jpg', syz_brand: '沪上阿姨', syz_dist: '距离/1.5km',
        syz_name: '沪上阿姨·精厚芋泥波波奶茶', syz_price: 9.77, syz_origin: 15
    },
    {
        syz_img: 'images/goods/goods-01.jpg', syz_brand: 'CoCo都可', syz_dist: '距离/1.6km',
        syz_name: 'CoCo都可（天... 黑糖珍珠拿铁咖啡', syz_price: 7.97, syz_origin: 16
    }
];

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

// 自取商家数据（含门店图、标签、优惠与在售商品）
const syz_zqShops = [
    {
        syz_name: '瑞幸咖啡（大连天地软件园金翘楼店）', syz_rating: '4.6', syz_label: '金鹏楼',
        syz_pic: 'images/shops/shop-04.jpg', syz_dist: '距您1.6km',
        syz_tags: [
            { syz_text: '全店满25减3', syz_red: true },
            { syz_text: '6分钟可取餐' },
            { syz_text: '买过2次' },
            { syz_text: '近30天401人复购' }
        ],
        syz_goods: [
            { syz_name: '标准美式', syz_img: 'images/goods/goods-02.jpg', syz_price: 9.9, syz_origin: 13, syz_tag: '一口价' },
            { syz_name: '苹果C冰茶', syz_img: 'images/dishes/dish-09.jpg', syz_price: 10.3, syz_origin: 13, syz_tag: '一口价' },
            { syz_name: '全冰经典拿铁', syz_img: 'images/goods/goods-01.jpg', syz_price: 10.3, syz_origin: 13 },
            { syz_name: '橙C美式', syz_img: 'images/dishes/dish-10.jpg', syz_price: 10.8, syz_origin: 13, syz_originHide: true }
        ]
    },
    {
        syz_name: '沪上阿姨·精选茶饮（大连天地软件园...', syz_rating: '4.9', syz_label: '瑞安天地软件园',
        syz_pic: 'images/shops/shop-05.jpg', syz_dist: '距您1.5km',
        syz_tags: [
            { syz_text: '全店8.8折', syz_red: true },
            { syz_text: '14分钟可取餐' },
            { syz_text: '自取4次' }
        ],
        syz_goods: [
            { syz_name: '波波奶茶（...', syz_img: 'images/goods/goods-01.jpg', syz_price: 4.9, syz_origin: 10.2, syz_tag: '一口价' },
            { syz_name: '糖烤板栗黑...', syz_img: 'images/dishes/dish-12.jpg', syz_price: 8.5, syz_origin: 12, syz_tag: '一口价' },
            { syz_name: '经典美式', syz_img: 'images/dishes/dish-09.jpg', syz_price: 4.22, syz_origin: 9 },
            { syz_name: '手作黑糖波波', syz_img: 'images/dishes/dish-10.jpg', syz_price: 5.72, syz_origin: 12 }
        ]
    },
    {
        syz_name: '财福星铁板鸡架砂锅米线', syz_rating: '4.7', syz_label: '金鹏楼',
        syz_pic: 'images/shops/shop-06.jpg', syz_dist: '距您831m',
        syz_tags: [
            { syz_text: '全店满20减5', syz_red: true },
            { syz_text: '8分钟可取餐' },
            { syz_text: '买过5次' }
        ],
        syz_goods: [
            { syz_name: '铁板鸡架', syz_img: 'images/dishes/dish-07.jpg', syz_price: 12.0, syz_origin: 21.5, syz_tag: '一口价' },
            { syz_name: '砂锅米线', syz_img: 'images/dishes/dish-01.jpg', syz_price: 9.9, syz_origin: 16, syz_tag: '一口价' },
            { syz_name: '手抓饼', syz_img: 'images/dishes/dish-12.jpg', syz_price: 4.0, syz_origin: 8 },
            { syz_name: '酸梅汤', syz_img: 'images/dishes/dish-09.jpg', syz_price: 3.5, syz_origin: 7 }
        ]
    }
];

// 函数功能：渲染顶部爆品特惠的横向商品卡
function syz_zqRenderDeals() {
    document.getElementById('syz_zqDeals').innerHTML = syz_zqDeals.map(function (syz_deal) {
        return '<a class="syz_zq-deal__item" href="detail.html?id=1">' +
            '<div class="syz_zq-deal__pic">' +
            '<img src="' + syz_deal.syz_img + '" alt="' + syz_escape(syz_deal.syz_name) + '">' +
            '<i class="syz_zq-deal__brand">品牌 ' + syz_escape(syz_deal.syz_brand) + '</i>' +
            '<i class="syz_zq-deal__dist">' + syz_escape(syz_deal.syz_dist) + '</i>' +
            '<i class="syz_zq-deal__self">自取价</i>' +
            '</div>' +
            '<p class="syz_zq-deal__name">' + syz_escape(syz_deal.syz_name) + '</p>' +
            '<div class="syz_zq-deal__price"><b>¥' + syz_zqMoney(syz_deal.syz_price) + '</b>' +
            '<s>¥' + syz_zqMoney(syz_deal.syz_origin) + '</s></div>' +
            '</a>';
    }).join('');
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
        '<img src="' + syz_good.syz_img + '" alt="' + syz_escape(syz_good.syz_name) + '">' +
        '<p>' + syz_tag + syz_escape(syz_good.syz_name) + '</p>' +
        '<div class="syz_zq-tile__price"><b>¥' + syz_zqMoney(syz_good.syz_price) + '</b>' + syz_origin + '</div>' +
        '</div>';
}

// 函数功能：渲染全部自取商家卡片（门店图 + 信息 + 商品 + 购物车按钮）
function syz_zqRenderShops() {
    document.getElementById('syz_zqShops').innerHTML = syz_zqShops.map(function (syz_shop) {
        const syz_tags = syz_shop.syz_tags.map(function (syz_tag) {
            return '<i class="syz_zq-tag' + (syz_tag.syz_red ? ' is_red' : '') + '">' + syz_escape(syz_tag.syz_text) + '</i>';
        }).join('');
        return '<article class="syz_zq-shop">' +
            '<div class="syz_zq-shop__left">' +
            '<img class="syz_zq-shop__pic" src="' + syz_shop.syz_pic + '" alt="' + syz_escape(syz_shop.syz_name) + '">' +
            '<i class="syz_zq-shop__good">自取好价</i>' +
            '<i class="syz_zq-shop__label">' + syz_escape(syz_shop.syz_label) + '</i>' +
            '</div>' +
            '<div class="syz_zq-shop__body">' +
            '<h3 class="syz_zq-shop__name">' + syz_escape(syz_shop.syz_name) + '</h3>' +
            '<div class="syz_zq-shop__meta"><b>' + syz_shop.syz_rating + '分</b><span>0元起购</span><span>无明厨亮灶</span>' +
            '<em>丨</em><span class="syz_zq-shop__dist">' + syz_escape(syz_shop.syz_dist) + '</span></div>' +
            '<div class="syz_zq-shop__tags">' + syz_tags + '</div>' +
            '<div class="syz_zq-shop__goods">' + syz_shop.syz_goods.map(syz_zqGoods).join('') + '</div>' +
            '<button class="syz_zq-shop__cart" type="button" aria-label="购物车">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M3.2 4.2h2.2l2.3 10.2h9.4l2-7.2H6.5"></path>' +
            '<circle cx="9.2" cy="18.8" r="1.4"></circle><circle cx="16.8" cy="18.8" r="1.4"></circle></svg>' +
            '</button>' +
            '</div>' +
            '</article>';
    }).join('');
}

// 函数功能：点击商家卡片内的购物车按钮时跳转购物车页
document.getElementById('syz_zqShops').addEventListener('click', function (syz_event) {
    if (syz_event.target.closest('.syz_zq-shop__cart')) {
        location.href = 'cart.html';
    }
});

syz_zqRenderDeals();
syz_zqRenderCats();
syz_zqRenderShops();
syz_renderTabbar('index');
