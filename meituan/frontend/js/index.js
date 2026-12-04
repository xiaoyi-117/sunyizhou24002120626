// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：首页交互（双卡轮播自动轮换、金刚区渲染、推荐商家列表）
// ============================================================

let syz_skIndex = 0;
let syz_skTimer = null;

// 双卡轮播数据：每屏两张卡（神抢手 + 拼好饭精选），每卡两条商品，切屏时商品整组轮换
const syz_skSlides = [
    {
        syz_deal: [
            { syz_name: '招牌红烧牛肉面', syz_img: 'images/dishes/dish-01.jpg', syz_price: '23.5', syz_note: '买贵必赔', syz_free: false },
            { syz_name: '番茄鸡蛋面', syz_img: 'images/dishes/dish-02.jpg', syz_price: '22.8', syz_note: '一口价', syz_free: true }
        ],
        syz_pin: [
            { syz_name: '满杯百香果', syz_img: 'images/dishes/dish-09.jpg', syz_price: '11.7', syz_note: '到手价', syz_free: true },
            { syz_name: '杨枝甘露', syz_img: 'images/dishes/dish-10.jpg', syz_price: '14.8', syz_note: '到手价', syz_free: true }
        ]
    },
    {
        syz_deal: [
            { syz_name: '水煮鱼片', syz_img: 'images/dishes/dish-03.jpg', syz_price: '32.9', syz_note: '买贵必赔', syz_free: false },
            { syz_name: '回锅肉盖饭', syz_img: 'images/dishes/dish-04.jpg', syz_price: '21.9', syz_note: '一口价', syz_free: true }
        ],
        syz_pin: [
            { syz_name: '炭火烤肉饭', syz_img: 'images/dishes/dish-07.jpg', syz_price: '13.9', syz_note: '到手价', syz_free: true },
            { syz_name: '照烧鸡腿饭', syz_img: 'images/dishes/dish-08.jpg', syz_price: '12.9', syz_note: '到手价', syz_free: true }
        ]
    },
    {
        syz_deal: [
            { syz_name: '酸菜猪肉水饺', syz_img: 'images/dishes/dish-13.jpg', syz_price: '18.9', syz_note: '买贵必赔', syz_free: false },
            { syz_name: '三鲜蒸饺', syz_img: 'images/dishes/dish-14.jpg', syz_price: '16.9', syz_note: '一口价', syz_free: true }
        ],
        syz_pin: [
            { syz_name: '锅贴小份', syz_img: 'images/dishes/dish-12.jpg', syz_price: '9.9', syz_note: '到手价', syz_free: true },
            { syz_name: '皮蛋瘦肉粥', syz_img: 'images/dishes/dish-11.jpg', syz_price: '8.9', syz_note: '到手价', syz_free: true }
        ]
    }
];

// 函数功能：把一条商品数据拼成双卡里的一行（图片、免配送费角标、名称、价格）
function syz_skRow(syz_item) {
    const syz_free = syz_item.syz_free ? '<span class="syz_sk__free">免配送费</span>' : '';
    return '<div class="syz_sk__row">' +
        '<span class="syz_sk__pic-wrap">' +
        '<img class="syz_sk__pic" src="' + syz_escape(syz_item.syz_img) + '" alt="' + syz_escape(syz_item.syz_name) + '">' +
        syz_free + '</span>' +
        '<span class="syz_sk__body">' +
        '<span class="syz_sk__name">' + syz_escape(syz_item.syz_name) + '</span>' +
        '<span class="syz_sk__price"><b><small>¥</small>' + syz_escape(syz_item.syz_price) + '</b><i>' +
        syz_escape(syz_item.syz_note) + '</i></span>' +
        '</span></div>';
}

// 函数功能：拼出一张可点击的双卡（标题、副标题、两条商品、跳转地址）
function syz_skCard(syz_title, syz_sub, syz_items, syz_href) {
    return '<a class="syz_sk__card" href="' + syz_href + '">' +
        '<div class="syz_sk__head"><b>' + syz_title + '</b><span>' + syz_sub + '</span></div>' +
        syz_items.map(syz_skRow).join('') +
        '</a>';
}

// 函数功能：把一屏数据拼成左右两张卡（神抢手、拼好饭精选各跳到对应频道页）
function syz_skSlide(syz_slide) {
    return '<div class="syz_sk__item"><div class="syz_sk__pair">' +
        syz_skCard('神抢手', '限时秒杀中', syz_slide.syz_deal, 'shenqiangshou.html') +
        syz_skCard('拼好饭精选', '0元起送', syz_slide.syz_pin, 'pinhaofan.html') +
        '</div></div>';
}

// 函数功能：渲染双卡轮播内容，生成圆点并开启 3.2 秒自动轮换商品
function syz_initSk() {
    const syz_track = document.getElementById('syz_skTrack');
    const syz_dots = document.getElementById('syz_skDots');
    if (!syz_track || !syz_dots) {
        return;
    }
    syz_track.innerHTML = syz_skSlides.map(syz_skSlide).join('');
    syz_skSlides.forEach(function (syz_slide, syz_i) {
        const syz_dot = document.createElement('span');
        syz_dot.className = 'syz_sk__dot' + (syz_i === 0 ? ' is_active' : '');
        syz_dot.addEventListener('click', function () {
            syz_goSk(syz_i);
        });
        syz_dots.appendChild(syz_dot);
    });
    syz_skTimer = setInterval(function () {
        syz_goSk((syz_skIndex + 1) % syz_skSlides.length);
    }, 3200);
}

// 函数功能：切换到第 index 屏双卡，同时同步圆点选中态
function syz_goSk(syz_index) {
    const syz_track = document.getElementById('syz_skTrack');
    const syz_dots = document.querySelectorAll('.syz_sk__dot');
    if (!syz_track || !syz_dots.length) {
        return;
    }
    syz_skIndex = syz_index;
    syz_track.style.transform = 'translateX(-' + syz_index * 100 + '%)';
    syz_dots.forEach(function (syz_dot, syz_i) {
        syz_dot.classList.toggle('is_active', syz_i === syz_index);
    });
}

// 函数功能：渲染首页金刚区入口，按分类跳转到商家列表
function syz_renderKingkong() {
    const syz_box = document.getElementById('syz_kingkong');
    if (!syz_box) {
        return;
    }
    const syz_list = [
        { syz_name: '美食', syz_href: 'list.html', syz_icon: 'images/icons/icon-01.png' },
        { syz_name: '甜点饮品', syz_href: 'goods.html?tag=' + encodeURIComponent('甜点饮品'), syz_icon: 'images/icons/icon-02.png' },
        { syz_name: '超市便利', syz_href: 'goods.html?tag=' + encodeURIComponent('超市便利'), syz_icon: 'images/icons/icon-03.png' },
        { syz_name: '蔬菜水果', syz_href: 'goods.html?tag=' + encodeURIComponent('蔬菜水果'), syz_icon: 'images/icons/icon-04.png' },
        { syz_name: '看病买药', syz_href: 'goods.html?tag=' + encodeURIComponent('看病买药'), syz_icon: 'images/icons/icon-05.png' },
        { syz_name: '下午茶', syz_href: 'goods.html?tag=' + encodeURIComponent('甜点饮品'), syz_icon: 'images/icons/icon-06.png' },
        { syz_name: '拼好饭', syz_href: 'pinhaofan.html', syz_icon: 'images/icons/icon-07.png' },
        { syz_name: '跑腿', syz_href: 'paotui.html', syz_icon: 'images/icons/icon-08.png' },
        { syz_name: '快食简餐', syz_href: 'list.html?category=' + encodeURIComponent('快餐'), syz_icon: 'images/icons/icon-09.png' },
        { syz_name: '家常菜', syz_href: 'list.html', syz_icon: 'images/icons/icon-10.png' }
    ];
    syz_box.innerHTML = syz_list.map(function (syz_item) {
        return '<a class="syz_kingkong__item" href="' + syz_item.syz_href + '">' +
            '<img class="syz_kingkong__icon" src="' + syz_item.syz_icon + '" alt="' + syz_escape(syz_item.syz_name) + '">' +
            '<span>' + syz_escape(syz_item.syz_name) + '</span>' +
            '</a>';
    }).join('');
}

let syz_nearbyKey = 'deal';
let syz_dealData = [];
let syz_shopData = [];

// 函数功能：把一条菜品数据拼成特价外卖卡片，价格与优惠直接标在卡片上
function syz_dealCard(syz_dish) {
    const syz_shop = syz_dish.syz_merchant || {};
    const syz_priceNum = Number(syz_dish.price || 0);
    const syz_origin = Number(syz_dish.origin_price || 0);
    const syz_save = syz_origin > syz_priceNum ? syz_origin - syz_priceNum : 0;
    const syz_fee = Number(syz_shop.delivery_fee || 0);
    const syz_feeText = syz_fee > 0 ? '配送 ¥' + syz_price(syz_fee) : '免配送费';
    const syz_saveHtml = syz_save > 0 ? '<span class="syz_deal__save">约省' + syz_price(syz_save) + '元</span>' : '';
    const syz_originHtml = syz_save > 0 ? '<del class="syz_deal__origin">¥' + syz_price(syz_origin) + '</del>' : '';
    return '<div class="syz_deal">' +
        '<a class="syz_deal__pic-wrap" href="detail.html?id=' + syz_dish.merchant_id + '">' +
        '<img class="syz_deal__pic" src="' + syz_escape(syz_pic(syz_dish.image)) + '" alt="' + syz_escape(syz_dish.name) + '">' +
        '<span class="syz_deal__badge">特价</span></a>' +
        '<div class="syz_deal__body">' +
        '<a class="syz_deal__name" href="detail.html?id=' + syz_dish.merchant_id + '">' +
        '<span class="syz_deal__shop">' + syz_escape(syz_shop.name || '') + '</span> · ' + syz_escape(syz_dish.name) + '</a>' +
        '<div class="syz_deal__meta">月售 ' + (syz_dish.sales || 0) + ' · ' + syz_feeText +
        ' · 约 ' + (syz_shop.delivery_time || 30) + ' 分钟达</div>' +
        '<div class="syz_deal__tagline"><span>超值特惠 · 近60天低价</span></div>' +
        '<div class="syz_deal__foot">' +
        '<div class="syz_deal__price"><span class="syz_price syz_price-lg">' + syz_price(syz_priceNum) + '</span>' +
        syz_saveHtml + syz_originHtml + '</div>' +
        '<button class="syz_deal__btn" type="button" data-id="' + syz_dish.id + '">去抢购</button>' +
        '</div></div></div>';
}

// 函数功能：把一条商家数据拼成附近商家卡片，展示名称、月售、评分、距离与配送用时
function syz_nearCard(syz_shop) {
    const syz_km = (Number(syz_shop.delivery_time || 30) / 10).toFixed(1);
    return '<a class="syz_shop" href="detail.html?id=' + syz_shop.id + '">' +
        '<img class="syz_shop__pic" src="' + syz_escape(syz_pic(syz_shop.banner)) + '" alt="' + syz_escape(syz_shop.name) + '">' +
        '<div class="syz_shop__body">' +
        '<div class="syz_shop__name">' + syz_escape(syz_shop.name) + '</div>' +
        '<div class="syz_shop__meta">月售 ' + syz_shop.monthly_sales + ' 单 · 评分 ' + syz_shop.rating + '</div>' +
        '<div class="syz_shop__meta">距您 ' + syz_km + 'km · 配送约 ' + syz_shop.delivery_time + ' 分钟</div>' +
        '<div class="syz_shop__foot"><span>起送 ¥' + syz_price(syz_shop.min_order) +
        ' · 配送 ¥' + syz_price(syz_shop.delivery_fee) + '</span><span>' + syz_escape(syz_shop.category) + '</span></div>' +
        '</div></a>';
}

// 函数功能：根据当前标签渲染附近商家卡片或特价外卖卡片
function syz_renderNearby() {
    const syz_box = document.getElementById('syz_nearbyList');
    if (syz_nearbyKey === 'shop') {
        const syz_shops = syz_shopData.slice().sort(function (syz_a, syz_b) {
            return (syz_b.monthly_sales || 0) - (syz_a.monthly_sales || 0);
        });
        if (!syz_shops.length) {
            syz_box.innerHTML = '<div class="syz_empty">附近暂无商家</div>';
            return;
        }
        syz_box.innerHTML = syz_shops.map(syz_nearCard).join('');
        console.log('[首页] 附近商家数量：', syz_shops.length);
        return;
    }
    const syz_list = syz_dealData.slice().sort(function (syz_a, syz_b) {
        return (Number(syz_b.origin_price || 0) - Number(syz_b.price)) -
            (Number(syz_a.origin_price || 0) - Number(syz_a.price));
    });
    if (!syz_list.length) {
        syz_box.innerHTML = '<div class="syz_empty">附近暂无特价菜品</div>';
        return;
    }
    syz_box.innerHTML = syz_list.map(syz_dealCard).join('');
    syz_box.querySelectorAll('.syz_deal__btn').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            const syz_dish = syz_dealData.find(function (syz_item) {
                return String(syz_item.id) === syz_btn.dataset.id;
            });
            if (syz_dish) {
                syz_quickOrder(syz_dish, syz_btn);
            }
        });
    });
    console.log('[首页] 特价菜品数量：', syz_list.length);
}

// 函数功能：同时请求附近商家与特价菜品，供两个标签切换使用
async function syz_loadNearby() {
    const syz_box = document.getElementById('syz_nearbyList');
    const syz_shopRes = await syz_request('/merchants?status=open&sort=monthly_sales_desc&limit=10');
    const syz_dealRes = await syz_request('/dishes?status=on&sort=sales_desc&limit=20&withMerchant=1');
    if (syz_shopRes.code === 0 && syz_shopRes.data) {
        syz_shopData = syz_shopRes.data;
    }
    if (syz_dealRes.code === 0 && syz_dealRes.data) {
        syz_dealData = syz_dealRes.data;
    }
    if (!syz_shopData.length && !syz_dealData.length) {
        syz_box.innerHTML = '<div class="syz_empty">商家加载失败：请确认后端已启动（http://localhost:8626）后刷新页面</div>';
        return;
    }
    syz_renderNearby();
}

// 函数功能：绑定附近商家「附近商家 / 特价外卖」两个标签的切换
function syz_initNearbyTabs() {
    document.querySelectorAll('.syz_nearby-tab').forEach(function (syz_tab) {
        syz_tab.addEventListener('click', function () {
            if (syz_tab.dataset.key === syz_nearbyKey) {
                return;
            }
            syz_nearbyKey = syz_tab.dataset.key;
            document.querySelectorAll('.syz_nearby-tab').forEach(function (syz_item) {
                syz_item.classList.toggle('is_active', syz_item === syz_tab);
            });
            syz_renderNearby();
        });
    });
}

// 函数功能：按卡片上标好的价格直接下单，未登录时先跳转登录页
async function syz_quickOrder(syz_dish, syz_btn) {
    if (!syz_isLogin()) {
        syz_toast('请先登录再下单');
        setTimeout(function () {
            location.href = 'login.html?redirect=' + encodeURIComponent('index.html');
        }, 700);
        return;
    }
    const syz_user = syz_getUser();
    syz_btn.disabled = true;
    const syz_res = await syz_request('/orders', {
        method: 'POST',
        body: {
            user_id: syz_user ? syz_user.id : null,
            merchant_id: syz_dish.merchant_id,
            dish_id: syz_dish.id,
            qty: 1,
            amount: Number(syz_dish.price),
            address: '大连东软信息学院 A3 宿舍',
            status: 'pending'
        }
    });
    if (syz_res.code === 0) {
        syz_toast('下单成功：' + syz_dish.name);
        syz_btn.textContent = '已下单';
        console.log('[一键下单成功]', syz_res.data);
    } else {
        syz_btn.disabled = false;
        syz_toast('下单失败：' + syz_res.message);
    }
}

// 函数功能：切换首页顶部的「首页 / 自取」入口选中状态
function syz_switchHomeMode(syz_mode) {
    const syz_homeTab = document.getElementById('syz_homeTab');
    const syz_pickTab = document.getElementById('syz_pickTab');
    if (!syz_homeTab || !syz_pickTab) {
        return;
    }
    syz_homeTab.classList.toggle('is_active', syz_mode === 'home');
    syz_pickTab.classList.toggle('is_active', syz_mode === 'pick');
    syz_toast(syz_mode === 'pick' ? '已切换到自取模式，到店取餐更优惠' : '已切换到外卖配送模式');
}

// 函数功能：点击顶部消息图标，提示当前未读消息内容
function syz_openMessage() {
    syz_toast('您有 3 条未读消息：神券到账、订单优惠、配送通知');
}

document.getElementById('syz_homeTab').addEventListener('click', function () {
    syz_switchHomeMode('home');
});

document.getElementById('syz_pickTab').addEventListener('click', function () {
    location.href = 'ziqu.html';
});

document.getElementById('syz_msgBtn').addEventListener('click', syz_openMessage);

syz_renderKingkong();
syz_initSk();
syz_initNearbyTabs();
syz_loadNearby();
syz_renderTabbar('index');
