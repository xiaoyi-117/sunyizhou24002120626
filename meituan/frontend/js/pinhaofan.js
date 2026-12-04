// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：美团拼好饭（加载拼单商品、搜索跳转）
// ============================================================

// 函数功能：把一条菜品数据拼成拼好饭商品卡片
function syz_phfCard(syz_dish) {
    const syz_shop = syz_dish.syz_merchant || {};
    const syz_km = (Number(syz_shop.delivery_time || 30) / 10).toFixed(1);
    const syz_pin = Math.max(10, Math.round(Number(syz_dish.sales || 0) / 50));
    return '<a class="syz_phf-item" href="detail.html?id=' + syz_dish.merchant_id + '">' +
        '<div class="syz_phf-item__pic"><img src="' + syz_escape(syz_pic(syz_dish.image)) +
        '" alt="' + syz_escape(syz_dish.name) + '"></div>' +
        '<div class="syz_phf-item__body">' +
        '<div class="syz_phf-item__tags">' +
        '<span class="syz_phf-tag syz_phf-tag--red">超值补贴</span>' +
        '<span class="syz_phf-tag syz_phf-tag--orange">连锁</span>' +
        '<span class="syz_phf-tag syz_phf-tag--green">亮厨</span>' +
        '</div>' +
        '<div class="syz_phf-item__name">' + syz_escape(syz_shop.name || '') + ' ' +
        syz_escape(syz_dish.name) + '</div>' +
        '<div class="syz_phf-item__rate"><b>' + (syz_shop.rating || 4.8) + '分</b>' +
        '<span>超40%用户复购</span></div>' +
        '<div class="syz_phf-item__meta">' + syz_escape(syz_shop.name || '') +
        '（大连天地软件园） 收录7年 · ' + (syz_shop.delivery_time || 25) + '分钟 · ' +
        Math.round(Number(syz_km) * 1000) + 'm</div>' +
        '<div class="syz_phf-item__foot">' +
        '<span class="syz_phf-price">¥' + syz_price(syz_dish.price) + '<span>到手价</span></span>' +
        '<span class="syz_phf-pin">已拼' + syz_pin + '+</span>' +
        '</div></div></a>';
}

// 函数功能：请求上架菜品（带商家信息），按销量排序渲染拼好饭列表
async function syz_phfLoad() {
    const syz_box = document.getElementById('syz_phfList');
    const syz_res = await syz_request('/dishes?status=on&sort=sales_desc&limit=10&withMerchant=1');
    if (syz_res.code !== 0 || !syz_res.data || !syz_res.data.length) {
        syz_box.innerHTML = '<div class="syz_empty">拼好饭加载失败，请稍后重试</div>';
        return;
    }
    syz_box.innerHTML = syz_res.data.map(syz_phfCard).join('');
    console.log('[拼好饭] 商品数量：', syz_res.data.length);
}

// 函数功能：点击搜索按钮或按回车，跳转搜索页
function syz_phfSearch(syz_event) {
    if (syz_event && syz_event.type === 'keydown' && syz_event.key !== 'Enter') {
        return;
    }
    location.href = 'search.html';
}

document.getElementById('syz_phfSearchBtn').addEventListener('click', syz_phfSearch);
document.getElementById('syz_phfKw').addEventListener('keydown', syz_phfSearch);
syz_phfLoad();
