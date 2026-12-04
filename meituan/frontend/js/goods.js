// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：闪购分类页（每日神价、分类切换、商家商品列表）
// ============================================================

// 各分类的搜索提示、横幅文案、展示图片与商家商品数据
const syz_mgData = {
    '甜点饮品': {
        syz_placeholder: '奶茶蛋糕，最快30分钟送达',
        syz_banner: '冬日热饮 即刻到家',
        syz_pics: ['goods-01.jpg', 'goods-03.jpg', 'goods-02.jpg'],
        syz_shops: [
            {
                syz_name: '茶百道·鲜果茶', syz_branch: '(大连中心店)', syz_rating: '4.8',
                syz_min: 20, syz_fee: 2, syz_dist: '3.2km', syz_time: '32分钟',
                syz_rank: '奶茶果汁销量第2名', syz_sales: '月售2000+',
                syz_goods: [
                    { syz_name: '珍珠奶茶', syz_img: 'goods-01.jpg', syz_price: 12, syz_label: '第1件¥0.1' },
                    { syz_name: '芝士奶盖茶', syz_img: 'goods-02.jpg', syz_price: 16, syz_label: '第2件¥1' }
                ]
            },
            {
                syz_name: '甜心蛋糕工坊', syz_branch: '(万达店)', syz_rating: '4.9',
                syz_min: 25, syz_fee: 3, syz_dist: '2.6km', syz_time: '28分钟',
                syz_rank: '蛋糕甜点销量第1名', syz_sales: '月售1500+',
                syz_goods: [
                    { syz_name: '草莓奶油蛋糕', syz_img: 'goods-03.jpg', syz_price: 28, syz_label: '第1件¥9.9' },
                    { syz_name: '提拉米苏', syz_img: 'goods-04.jpg', syz_price: 24, syz_label: '第2件¥12' }
                ]
            }
        ]
    },
    '超市便利': {
        syz_placeholder: '毛孩生病，药品最快30分钟送达',
        syz_banner: '冬日暖锅 即刻到家',
        syz_pics: ['goods-06.jpg', 'goods-05.jpg', 'goods-07.jpg'],
        syz_shops: [
            {
                syz_name: '惠民生活超市', syz_branch: '(大连中心店)', syz_rating: '4.7',
                syz_min: 25, syz_fee: 2, syz_dist: '5.4km', syz_time: '39分钟',
                syz_rank: '零食酒饮销量第6名', syz_sales: '月售2000+',
                syz_goods: [
                    { syz_name: '乐事薯片', syz_img: 'goods-05.jpg', syz_price: 6.5, syz_label: '第1件¥0.1' },
                    { syz_name: '可口可乐', syz_img: 'goods-06.jpg', syz_price: 3.5, syz_label: '第1件¥0.88' }
                ]
            },
            {
                syz_name: '24h便利店', syz_branch: '(旅顺口店)', syz_rating: '4.8',
                syz_min: 20, syz_fee: 2, syz_dist: '1.8km', syz_time: '25分钟',
                syz_rank: '便利店销量第3名', syz_sales: '月售1200+',
                syz_goods: [
                    { syz_name: '关东煮', syz_img: 'goods-07.jpg', syz_price: 9.9, syz_label: '第1件¥0.1' },
                    { syz_name: '原味酸奶', syz_img: 'goods-08.jpg', syz_price: 5, syz_label: '第1件¥0.3' }
                ]
            }
        ]
    },
    '蔬菜水果': {
        syz_placeholder: '新鲜果蔬，最快30分钟送达',
        syz_banner: '新鲜果蔬 即刻到家',
        syz_pics: ['goods-09.jpg', 'goods-10.jpg', 'goods-11.jpg'],
        syz_shops: [
            {
                syz_name: '鲜果时光', syz_branch: '(大连中心店)', syz_rating: '4.8',
                syz_min: 15, syz_fee: 2, syz_dist: '2.1km', syz_time: '26分钟',
                syz_rank: '水果销量第1名', syz_sales: '月售1800+',
                syz_goods: [
                    { syz_name: '红富士苹果', syz_img: 'goods-09.jpg', syz_price: 12.9, syz_label: '第1件¥2.9' },
                    { syz_name: '海南香蕉', syz_img: 'goods-10.jpg', syz_price: 9.9, syz_label: '第2件¥3.9' }
                ]
            },
            {
                syz_name: '绿源生鲜', syz_branch: '(旅顺口店)', syz_rating: '4.7',
                syz_min: 20, syz_fee: 3, syz_dist: '3.0km', syz_time: '31分钟',
                syz_rank: '蔬菜销量第2名', syz_sales: '月售900+',
                syz_goods: [
                    { syz_name: '有机西兰花', syz_img: 'goods-11.jpg', syz_price: 6.9, syz_label: '第1件¥0.9' },
                    { syz_name: '新鲜番茄', syz_img: 'goods-12.jpg', syz_price: 5.9, syz_label: '第2件¥1.9' }
                ]
            }
        ]
    },
    '看病买药': {
        syz_placeholder: '常备药品，最快30分钟送达',
        syz_banner: '常备药品 即刻到家',
        syz_pics: ['goods-13.jpg', 'goods-14.jpg', 'goods-16.jpg'],
        syz_shops: [
            {
                syz_name: '康健大药房', syz_branch: '(大连中心店)', syz_rating: '4.9',
                syz_min: 20, syz_fee: 0, syz_dist: '1.5km', syz_time: '22分钟',
                syz_rank: '药品销量第1名', syz_sales: '月售3000+',
                syz_goods: [
                    { syz_name: '布洛芬缓释胶囊', syz_img: 'goods-13.jpg', syz_price: 18, syz_label: '第1件¥9.9' },
                    { syz_name: '感冒灵颗粒', syz_img: 'goods-14.jpg', syz_price: 15, syz_label: '第2件¥7.9' }
                ]
            },
            {
                syz_name: '益民药店', syz_branch: '(旅顺口店)', syz_rating: '4.8',
                syz_min: 15, syz_fee: 2, syz_dist: '2.8km', syz_time: '30分钟',
                syz_rank: '药店销量第2名', syz_sales: '月售1600+',
                syz_goods: [
                    { syz_name: '维生素C片', syz_img: 'goods-15.jpg', syz_price: 29, syz_label: '第1件¥19.9' },
                    { syz_name: '医用外科口罩', syz_img: 'goods-16.jpg', syz_price: 9.9, syz_label: '第2件¥4.9' }
                ]
            }
        ]
    }
};

let syz_mgTag = syz_query('tag');

// 函数功能：标签不在支持范围内时，默认展示超市便利
if (!syz_mgData[syz_mgTag]) {
    syz_mgTag = '超市便利';
}

const syz_mgCurrent = syz_mgData[syz_mgTag];

// 函数功能：把价格格式化为不带多余小数的文本
function syz_mgPrice(syz_value) {
    return String(Number(syz_value));
}

// 函数功能：渲染顶部横幅文字和右侧三张商品图
function syz_renderBanner() {
    document.getElementById('syz_mgBannerTitle').textContent = syz_mgCurrent.syz_banner;
    document.getElementById('syz_mgSearch').placeholder = syz_mgCurrent.syz_placeholder;
    document.getElementById('syz_mgBannerPics').innerHTML = syz_mgCurrent.syz_pics.map(function (syz_img) {
        return '<img src="images/goods/' + syz_img + '" alt="">';
    }).join('');
}

// 函数功能：渲染每日神价的四个商品及到手价
function syz_renderDeal() {
    const syz_all = [];
    syz_mgCurrent.syz_shops.forEach(function (syz_shop) {
        syz_shop.syz_goods.forEach(function (syz_good) {
            syz_all.push(syz_good);
        });
    });
    document.getElementById('syz_mgDeal').innerHTML = syz_all.slice(0, 4).map(function (syz_good) {
        return '<div class="syz_mg-deal__item">' +
            '<img src="images/goods/' + syz_good.syz_img + '" alt="' + syz_escape(syz_good.syz_name) + '">' +
            '<span class="syz_mg-deal__badge"><i>到手价</i><b>¥' + syz_mgPrice(syz_good.syz_price) + '</b></span>' +
            '</div>';
    }).join('');
}

// 函数功能：渲染附近的分类入口（附近商家 + 四个商品分类）
function syz_renderCats() {
    const syz_list = [
        { syz_name: '附近商家', syz_href: 'list.html', syz_shop: true },
        { syz_name: '超市便利', syz_href: 'goods.html?tag=' + encodeURIComponent('超市便利'), syz_img: 'images/icons/icon-03.png' },
        { syz_name: '蔬菜水果', syz_href: 'goods.html?tag=' + encodeURIComponent('蔬菜水果'), syz_img: 'images/icons/icon-04.png' },
        { syz_name: '看病买药', syz_href: 'goods.html?tag=' + encodeURIComponent('看病买药'), syz_img: 'images/icons/icon-05.png' },
        { syz_name: '甜点饮品', syz_href: 'goods.html?tag=' + encodeURIComponent('甜点饮品'), syz_img: 'images/icons/icon-02.png' }
    ];
    document.getElementById('syz_mgCats').innerHTML = syz_list.map(function (syz_item) {
        const syz_active = syz_item.syz_name === syz_mgTag ? ' is_active' : '';
        const syz_icon = syz_item.syz_shop
            ? '<span class="syz_mg-cat__shop">SHOP</span>'
            : '<img src="' + syz_item.syz_img + '" alt="' + syz_escape(syz_item.syz_name) + '">';
        return '<a class="syz_mg-cat' + syz_active + '" href="' + syz_item.syz_href + '">' +
            syz_icon + '<span>' + syz_escape(syz_item.syz_name) + '</span></a>';
    }).join('');
}

// 函数功能：渲染一条商家卡片（商家信息 + 商品图 + 满减券）
function syz_mgShopCard(syz_shop) {
    const syz_goods = syz_shop.syz_goods.map(function (syz_good) {
        return '<div class="syz_mg-tile">' +
            '<img src="images/goods/' + syz_good.syz_img + '" alt="' + syz_escape(syz_good.syz_name) + '">' +
            '<span>' + syz_escape(syz_good.syz_label) + '</span>' +
            '</div>';
    }).join('');
    return '<article class="syz_mg-card">' +
        '<div class="syz_mg-card__head">' +
        '<i class="syz_mg-chain">连锁</i>' +
        '<b>' + syz_escape(syz_shop.syz_name) + '</b>' +
        '<span class="syz_mg-branch">' + syz_escape(syz_shop.syz_branch) + '</span>' +
        '<span class="syz_mg-self">商家自配</span>' +
        '</div>' +
        '<div class="syz_mg-card__meta">' +
        '<b>' + syz_shop.syz_rating + '分</b>' +
        '<span>起送¥' + syz_mgPrice(syz_shop.syz_min) + ' 配送¥' + syz_mgPrice(syz_shop.syz_fee) + '</span>' +
        '<span class="syz_mg-card__right">' + syz_shop.syz_dist + ' ' + syz_shop.syz_time + '</span>' +
        '</div>' +
        '<div class="syz_mg-card__sub">' +
        '<span>' + syz_escape(syz_shop.syz_rank) + '</span>' +
        '<span class="syz_mg-card__sales">' + syz_escape(syz_shop.syz_sales) + '</span>' +
        '</div>' +
        '<div class="syz_mg-card__goods">' + syz_goods +
        '<button class="syz_mg-tile syz_mg-tile--coupon" type="button">' +
        '<b>大牌商品满 ¥15</b><span>满59可用</span><i>去领取</i></button>' +
        '</div></article>';
}

// 函数功能：渲染当前分类下的所有商家卡片
function syz_renderShops() {
    document.getElementById('syz_mgShops').innerHTML = syz_mgCurrent.syz_shops.map(syz_mgShopCard).join('');
}

// 函数功能：点击满减券时提示领取成功
document.getElementById('syz_mgShops').addEventListener('click', function (syz_event) {
    if (syz_event.target.closest('.syz_mg-tile--coupon')) {
        syz_toast('优惠券已领取');
    }
});

syz_renderBanner();
syz_renderDeal();
syz_renderCats();
syz_renderShops();
