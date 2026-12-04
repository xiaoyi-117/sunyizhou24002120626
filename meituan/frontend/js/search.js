// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：搜索页（关键词搜索商家与菜品、搜索历史本地保存）
// ============================================================

const syz_historyKey = 'syz_searchHistory';

// 函数功能：读取本地搜索历史，最多保留 8 条
function syz_getHistory() {
    try {
        const syz_list = JSON.parse(localStorage.getItem(syz_historyKey) || '[]');
        return Array.isArray(syz_list) ? syz_list.slice(0, 8) : [];
    } catch (syz_err) {
        return [];
    }
}

// 函数功能：把关键词写入搜索历史，重复的词提到最前面
function syz_addHistory(syz_word) {
    const syz_list = syz_getHistory().filter(function (syz_item) {
        return syz_item !== syz_word;
    });
    syz_list.unshift(syz_word);
    localStorage.setItem(syz_historyKey, JSON.stringify(syz_list.slice(0, 8)));
    syz_renderHistory();
}

// 函数功能：渲染搜索历史标签，并绑定点击再次搜索
function syz_renderHistory() {
    const syz_box = document.getElementById('syz_history');
    const syz_list = syz_getHistory();
    document.getElementById('syz_historyCount').textContent = syz_list.length ? '共 ' + syz_list.length + ' 条' : '';
    if (!syz_list.length) {
        syz_box.innerHTML = '<span class="syz_empty" style="padding: 8px 0;">还没有搜索记录</span>';
        return;
    }
    syz_box.innerHTML = syz_list.map(function (syz_word) {
        return '<button class="syz_history__item" data-word="' + syz_escape(syz_word) + '">' +
            syz_escape(syz_word) + '</button>';
    }).join('');
    syz_box.querySelectorAll('.syz_history__item').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            document.getElementById('syz_kw').value = syz_btn.dataset.word;
            syz_search(syz_btn.dataset.word);
        });
    });
}

// 函数功能：渲染热门搜索词，并绑定点击搜索
function syz_renderHot() {
    const syz_box = document.getElementById('syz_hot');
    const syz_list = ['牛肉面', '川菜', '沙拉', '烤肉饭', '饺子', '百香果', '粥', '饮品'];
    syz_box.innerHTML = syz_list.map(function (syz_word) {
        return '<button class="syz_history__item" data-word="' + syz_escape(syz_word) + '">' +
            syz_escape(syz_word) + '</button>';
    }).join('');
    syz_box.querySelectorAll('.syz_history__item').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            document.getElementById('syz_kw').value = syz_btn.dataset.word;
            syz_search(syz_btn.dataset.word);
        });
    });
}

// 函数功能：把一条菜品结果拼成可点击跳转的卡片 HTML
function syz_dishResultCard(syz_dish) {
    const syz_shopName = syz_dish.syz_merchant ? syz_dish.syz_merchant.name : '未知商家';
    return '<a class="syz_shop" href="detail.html?id=' + syz_dish.merchant_id + '">' +
        '<img class="syz_shop__pic" src="' + syz_escape(syz_pic(syz_dish.image)) + '" alt="' + syz_escape(syz_dish.name) + '">' +
        '<div class="syz_shop__body">' +
        '<div class="syz_shop__name">' + syz_escape(syz_dish.name) + '</div>' +
        '<div class="syz_shop__meta">' + syz_escape(syz_shopName) + ' · 已售 ' + syz_dish.sales + ' 份</div>' +
        '<div class="syz_shop__foot"><span class="syz_price">' + syz_price(syz_dish.price) +
        '</span><span>' + syz_escape(syz_dish.category) + '</span></div>' +
        '</div></a>';
}

// 函数功能：按关键词同时请求商家与菜品接口，并渲染结果
async function syz_search(syz_word) {
    const syz_kw = String(syz_word || '').trim();
    if (!syz_kw) {
        syz_toast('请输入搜索关键词');
        return;
    }
    syz_addHistory(syz_kw);
    document.getElementById('syz_historyBox').style.display = 'none';
    const syz_box = document.getElementById('syz_resultBox');
    syz_box.style.display = 'block';
    document.getElementById('syz_shopResult').innerHTML = '<div class="syz_loading">搜索中</div>';
    document.getElementById('syz_dishResult').innerHTML = '<div class="syz_loading">搜索中</div>';

    const syz_key = encodeURIComponent(syz_kw);
    const syz_shopUrl = '/merchants?keyword=' + syz_key + '&limit=50';
    const syz_dishUrl = '/dishes?keyword=' + syz_key + '&withMerchant=1&limit=50';

    const syz_all = await Promise.all([syz_request(syz_shopUrl), syz_request(syz_dishUrl)]);
    const syz_shops = syz_all[0].data || [];
    const syz_dishes = syz_all[1].data || [];

    document.getElementById('syz_shopCount').textContent = syz_shops.length + ' 家';
    document.getElementById('syz_shopResult').innerHTML = syz_shops.length
        ? syz_shops.map(syz_shopCard).join('')
        : '<div class="syz_empty">没有找到相关商家</div>';

    document.getElementById('syz_dishCount').textContent = syz_dishes.length + ' 道';
    document.getElementById('syz_dishResult').innerHTML = syz_dishes.length
        ? syz_dishes.map(syz_dishResultCard).join('')
        : '<div class="syz_empty">没有找到相关菜品</div>';

    console.log('[搜索] 关键词：' + syz_kw + '，商家 ' + syz_shops.length + '，菜品 ' + syz_dishes.length);
}

document.getElementById('syz_searchBtn').addEventListener('click', function () {
    syz_search(document.getElementById('syz_kw').value);
});

document.getElementById('syz_kw').addEventListener('keydown', function (syz_event) {
    if (syz_event.key === 'Enter') {
        syz_search(syz_event.target.value);
    }
});

document.getElementById('syz_clearHistory').addEventListener('click', function () {
    localStorage.removeItem(syz_historyKey);
    syz_renderHistory();
    syz_toast('搜索历史已清空');
});

syz_renderHistory();
syz_renderHot();
