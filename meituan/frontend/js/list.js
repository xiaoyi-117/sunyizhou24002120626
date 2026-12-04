// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：商家列表页（分类筛选、排序、分页请求接口）
// ============================================================

const syz_pageSize = 5;

const syz_state = {
    category: syz_query('category') || '全部',
    sort: syz_query('sort') || 'default',
    page: 1,
    total: 0
};

// 函数功能：渲染分类筛选标签，并给当前分类加上选中态
function syz_renderTags() {
    const syz_box = document.getElementById('syz_tags');
    const syz_list = ['全部', '面食', '川菜', '轻食', '快餐', '饮品', '夜宵'];
    syz_box.innerHTML = syz_list.map(function (syz_name) {
        const syz_active = syz_name === syz_state.category ? ' is_active' : '';
        return '<button class="syz_tag' + syz_active + '" data-category="' +
            syz_escape(syz_name) + '">' + syz_escape(syz_name) + '</button>';
    }).join('');
    syz_box.querySelectorAll('.syz_tag').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_state.category = syz_btn.dataset.category;
            syz_state.page = 1;
            syz_syncUrl();
            syz_renderTags();
            syz_loadList();
        });
    });
}

// 函数功能：渲染排序标签，并给当前排序加上选中态
function syz_renderSorts() {
    const syz_box = document.getElementById('syz_sorts');
    const syz_list = [
        { syz_key: 'default', syz_name: '综合排序' },
        { syz_key: 'sales', syz_name: '月销优先' },
        { syz_key: 'rating', syz_name: '评分优先' }
    ];
    syz_box.innerHTML = syz_list.map(function (syz_item) {
        const syz_active = syz_item.syz_key === syz_state.sort ? ' is_active' : '';
        return '<button class="syz_tag' + syz_active + '" data-sort="' +
            syz_item.syz_key + '">' + syz_item.syz_name + '</button>';
    }).join('');
    syz_box.querySelectorAll('.syz_tag').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_state.sort = syz_btn.dataset.sort;
            syz_state.page = 1;
            syz_syncUrl();
            syz_renderSorts();
            syz_loadList();
        });
    });
}

// 函数功能：把当前筛选条件同步到浏览器地址栏，便于刷新和分享
function syz_syncUrl() {
    const syz_params = new URLSearchParams();
    if (syz_state.category !== '全部') {
        syz_params.set('category', syz_state.category);
    }
    if (syz_state.sort !== 'default') {
        syz_params.set('sort', syz_state.sort);
    }
    const syz_qs = syz_params.toString();
    history.replaceState(null, '', location.pathname + (syz_qs ? '?' + syz_qs : ''));
}

// 函数功能：拼出商家列表接口的查询串（分类、排序、分页）
function syz_buildQuery() {
    const syz_partList = ['status=open'];
    if (syz_state.category !== '全部') {
        syz_partList.push('category=' + encodeURIComponent(syz_state.category));
    }
    const syz_orders = {
        default: 'id_asc',
        sales: 'monthly_sales_desc',
        rating: 'rating_desc'
    };
    syz_partList.push('sort=' + syz_orders[syz_state.sort]);
    syz_partList.push('limit=' + syz_pageSize);
    syz_partList.push('offset=' + (syz_state.page - 1) * syz_pageSize);
    return '/merchants?' + syz_partList.join('&');
}

// 函数功能：请求商家列表接口并渲染卡片与分页
async function syz_loadList() {
    const syz_box = document.getElementById('syz_shopList');
    syz_box.innerHTML = '<div class="syz_loading">正在加载商家</div>';
    const syz_res = await syz_request(syz_buildQuery());
    if (syz_res.code !== 0) {
        syz_box.innerHTML = '<div class="syz_empty">' + syz_escape(syz_res.message) + '</div>';
        return;
    }
    syz_state.total = syz_res.total || 0;
    const syz_shopList = syz_res.data || [];
    if (!syz_shopList.length) {
        syz_box.innerHTML = '<div class="syz_empty">该分类下暂无营业商家</div>';
        syz_renderPager();
        return;
    }
    syz_box.innerHTML = syz_shopList.map(syz_shopCard).join('');
    syz_renderPager();
    console.log('[列表] 第 ' + syz_state.page + ' 页，共 ' + syz_state.total + ' 家');
}

// 函数功能：渲染翻页按钮，并绑定上一页、下一页事件
function syz_renderPager() {
    const syz_box = document.getElementById('syz_pager');
    const syz_pages = Math.max(1, Math.ceil(syz_state.total / syz_pageSize));
    syz_box.innerHTML = '<button id="syz_prev">上一页</button>' +
        '<span>第 ' + syz_state.page + ' / ' + syz_pages + ' 页 · 共 ' + syz_state.total + ' 家</span>' +
        '<button id="syz_next">下一页</button>';
    const syz_prev = document.getElementById('syz_prev');
    const syz_next = document.getElementById('syz_next');
    syz_prev.disabled = syz_state.page <= 1;
    syz_next.disabled = syz_state.page >= syz_pages;
    syz_prev.addEventListener('click', function () {
        if (syz_state.page > 1) {
            syz_state.page -= 1;
            syz_loadList();
        }
    });
    syz_next.addEventListener('click', function () {
        if (syz_state.page < syz_pages) {
            syz_state.page += 1;
            syz_loadList();
        }
    });
}

syz_renderTags();
syz_renderSorts();
syz_loadList();
syz_renderTabbar('index');
