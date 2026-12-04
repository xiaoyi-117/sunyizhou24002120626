// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台菜品管理（查询、搜索、分页、新增、编辑、删除）
// ============================================================

const syz_pageSize = 5;

const syz_dstate = {
    keyword: '',
    page: 1,
    rows: [],
    editingId: null,
    shops: []
};

// 函数功能：加载商家列表，填充弹窗里的“所属商家”下拉框
async function syz_loadShopOptions() {
    const syz_res = await syz_request('/merchants?sort=id_asc&limit=100');
    syz_dstate.shops = syz_res.data || [];
    document.getElementById('syz_fMerchant').innerHTML = syz_dstate.shops.map(function (syz_shop) {
        return '<option value="' + syz_shop.id + '">' + syz_escape(syz_shop.name) + '</option>';
    }).join('');
}

// 函数功能：按关键词与页码请求菜品列表，并渲染表格
async function syz_loadDishes() {
    const syz_body = document.getElementById('syz_body');
    syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">正在加载</td></tr>';
    const syz_res = await syz_adminList({
        url: '/dishes',
        keyword: syz_dstate.keyword,
        page: syz_dstate.page,
        pageSize: syz_pageSize,
        sort: 'id_asc',
        withMerchant: true
    });
    if (syz_res.code !== 0) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">加载失败：' +
            syz_escape(syz_res.message) + '</td></tr>';
        return;
    }
    syz_dstate.rows = syz_res.data || [];
    syz_renderRows();
    syz_adminPager('syz_pager', syz_dstate.page, syz_res.total, syz_pageSize, function (syz_next) {
        syz_dstate.page = syz_next;
        syz_loadDishes();
    });
}

// 函数功能：把菜品数据渲染成表格并绑定编辑、删除按钮
function syz_renderRows() {
    const syz_body = document.getElementById('syz_body');
    if (!syz_dstate.rows.length) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">暂无菜品数据</td></tr>';
        return;
    }
    syz_body.innerHTML = syz_dstate.rows.map(function (syz_dish) {
        const syz_shopName = syz_dish.syz_merchant ? syz_dish.syz_merchant.name : '未关联';
        return '<tr>' +
            '<td>' + syz_dish.id + '</td>' +
            '<td>' + syz_escape(syz_dish.name) + '</td>' +
            '<td>' + syz_escape(syz_shopName) + '</td>' +
            '<td>' + syz_escape(syz_dish.category) + '</td>' +
            '<td>¥' + syz_price(syz_dish.price) + '</td>' +
            '<td>' + syz_dish.sales + '</td>' +
            '<td>' + (syz_dish.status === 'on' ? '上架' : '下架') + '</td>' +
            '<td><div class="syz_table-actions">' +
            '<button class="syz_link-btn" data-edit="' + syz_dish.id + '">编辑</button>' +
            '<button class="syz_link-btn syz_link-btn--danger" data-del="' + syz_dish.id + '">删除</button>' +
            '</div></td></tr>';
    }).join('');

    syz_body.querySelectorAll('[data-edit]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            const syz_dish = syz_dstate.rows.find(function (syz_item) {
                return String(syz_item.id) === syz_btn.dataset.edit;
            });
            syz_openForm(syz_dish);
        });
    });
    syz_body.querySelectorAll('[data-del]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_removeDish(Number(syz_btn.dataset.del));
        });
    });
}

// 函数功能：打开新增或编辑菜品弹窗，传入菜品对象表示编辑
function syz_openForm(syz_dish) {
    syz_dstate.editingId = syz_dish ? syz_dish.id : null;
    document.getElementById('syz_modalTitle').textContent = syz_dish ? '编辑菜品' : '新增菜品';
    document.getElementById('syz_fName').value = syz_dish ? syz_dish.name : '';
    document.getElementById('syz_fMerchant').value = syz_dish ? String(syz_dish.merchant_id) : '';
    document.getElementById('syz_fCategory').value = syz_dish ? syz_dish.category : '面食';
    document.getElementById('syz_fPrice').value = syz_dish ? syz_dish.price : 20;
    document.getElementById('syz_fOrigin').value = syz_dish && syz_dish.origin_price ? syz_dish.origin_price : '';
    document.getElementById('syz_fImage').value = syz_dish ? syz_dish.image : 'images/dishes/dish-01.jpg';
    document.getElementById('syz_fSales').value = syz_dish ? syz_dish.sales : 0;
    document.getElementById('syz_fStatus').value = syz_dish ? syz_dish.status : 'on';
    document.getElementById('syz_fIntro').value = syz_dish ? (syz_dish.intro || '') : '';
    syz_openModal('syz_modal');
}

// 函数功能：保存菜品（有 id 走 PATCH，没有走 POST 新增）
async function syz_saveDish() {
    const syz_name = syz_value('syz_fName');
    if (!syz_name) {
        syz_toast('请填写菜品名称');
        return;
    }
    const syz_origin = syz_value('syz_fOrigin');
    const syz_body = {
        name: syz_name,
        merchant_id: Number(syz_value('syz_fMerchant')),
        category: syz_value('syz_fCategory'),
        price: Number(syz_value('syz_fPrice')) || 0,
        origin_price: syz_origin ? Number(syz_origin) : null,
        image: syz_value('syz_fImage') || 'images/dishes/dish-01.jpg',
        sales: Number(syz_value('syz_fSales')) || 0,
        status: syz_value('syz_fStatus'),
        intro: syz_value('syz_fIntro')
    };
    const syz_res = syz_dstate.editingId
        ? await syz_request('/dishes/' + syz_dstate.editingId, { method: 'PATCH', body: syz_body })
        : await syz_request('/dishes', { method: 'POST', body: syz_body });
    if (syz_res.code !== 0) {
        syz_toast('保存失败：' + syz_res.message);
        return;
    }
    syz_toast(syz_dstate.editingId ? '已更新菜品' : '已新增菜品');
    syz_closeModal('syz_modal');
    syz_loadDishes();
}

// 函数功能：删除指定菜品，删除前弹确认框
async function syz_removeDish(syz_id) {
    if (!confirm('确定删除 ID 为 ' + syz_id + ' 的菜品吗？')) {
        return;
    }
    const syz_res = await syz_request('/dishes/' + syz_id, { method: 'DELETE' });
    if (syz_res.code !== 0) {
        syz_toast('删除失败：' + syz_res.message);
        return;
    }
    syz_toast('已删除');
    syz_loadDishes();
}

document.getElementById('syz_keyword').addEventListener('input', function (syz_event) {
    syz_dstate.keyword = syz_event.target.value.trim();
    syz_dstate.page = 1;
    syz_loadDishes();
});
document.getElementById('syz_addBtn').addEventListener('click', function () {
    syz_openForm(null);
});
document.getElementById('syz_cancelBtn').addEventListener('click', function () {
    syz_closeModal('syz_modal');
});
document.getElementById('syz_saveBtn').addEventListener('click', syz_saveDish);

syz_bindModalMask();
if (syz_requireAdmin()) {
    syz_loadShopOptions();
    syz_loadDishes();
}
