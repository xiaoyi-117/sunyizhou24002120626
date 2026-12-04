// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台商家管理（查询、搜索、分页、新增、编辑、删除）
// ============================================================

const syz_pageSize = 5;

const syz_mstate = {
    keyword: '',
    page: 1,
    rows: [],
    editingId: null
};

// 函数功能：按当前关键词与页码请求商家列表并渲染表格
async function syz_loadMerchants() {
    const syz_body = document.getElementById('syz_body');
    syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">正在加载</td></tr>';
    const syz_res = await syz_adminList({
        url: '/merchants',
        keyword: syz_mstate.keyword,
        page: syz_mstate.page,
        pageSize: syz_pageSize,
        sort: 'id_asc'
    });
    if (syz_res.code !== 0) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">加载失败：' +
            syz_escape(syz_res.message) + '</td></tr>';
        return;
    }
    syz_mstate.rows = syz_res.data || [];
    syz_renderRows();
    syz_adminPager('syz_pager', syz_mstate.page, syz_res.total, syz_pageSize, function (syz_next) {
        syz_mstate.page = syz_next;
        syz_loadMerchants();
    });
}

// 函数功能：把当前数据行渲染成表格内容并绑定编辑、删除按钮
function syz_renderRows() {
    const syz_body = document.getElementById('syz_body');
    if (!syz_mstate.rows.length) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">暂无商家数据</td></tr>';
        return;
    }
    syz_body.innerHTML = syz_mstate.rows.map(function (syz_shop) {
        const syz_status = syz_shop.status === 'open' ? '营业' : '休息';
        return '<tr>' +
            '<td>' + syz_shop.id + '</td>' +
            '<td>' + syz_escape(syz_shop.name) + '</td>' +
            '<td>' + syz_escape(syz_shop.category) + '</td>' +
            '<td>' + syz_shop.rating + '</td>' +
            '<td>' + syz_shop.monthly_sales + '</td>' +
            '<td>¥' + syz_price(syz_shop.min_order) + '</td>' +
            '<td>' + syz_status + '</td>' +
            '<td><div class="syz_table-actions">' +
            '<button class="syz_link-btn" data-edit="' + syz_shop.id + '">编辑</button>' +
            '<button class="syz_link-btn syz_link-btn--danger" data-del="' + syz_shop.id + '">删除</button>' +
            '</div></td></tr>';
    }).join('');

    syz_body.querySelectorAll('[data-edit]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            const syz_shop = syz_mstate.rows.find(function (syz_item) {
                return String(syz_item.id) === syz_btn.dataset.edit;
            });
            syz_openForm(syz_shop);
        });
    });
    syz_body.querySelectorAll('[data-del]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_removeMerchant(Number(syz_btn.dataset.del));
        });
    });
}

// 函数功能：打开新增或编辑弹窗，传入商家对象表示编辑，传 null 表示新增
function syz_openForm(syz_shop) {
    syz_mstate.editingId = syz_shop ? syz_shop.id : null;
    document.getElementById('syz_modalTitle').textContent = syz_shop ? '编辑商家' : '新增商家';
    document.getElementById('syz_fName').value = syz_shop ? syz_shop.name : '';
    document.getElementById('syz_fCategory').value = syz_shop ? syz_shop.category : '面食';
    document.getElementById('syz_fRating').value = syz_shop ? syz_shop.rating : 4.8;
    document.getElementById('syz_fSales').value = syz_shop ? syz_shop.monthly_sales : 0;
    document.getElementById('syz_fMinOrder').value = syz_shop ? syz_shop.min_order : 15;
    document.getElementById('syz_fFee').value = syz_shop ? syz_shop.delivery_fee : 2;
    document.getElementById('syz_fTime').value = syz_shop ? syz_shop.delivery_time : 30;
    document.getElementById('syz_fStatus').value = syz_shop ? syz_shop.status : 'open';
    document.getElementById('syz_fIntro').value = syz_shop ? (syz_shop.intro || '') : '';
    syz_openModal('syz_modal');
}

// 函数功能：保存商家（有 id 走 PATCH 更新，没有走 POST 新增）
async function syz_saveMerchant() {
    const syz_name = syz_value('syz_fName');
    if (!syz_name) {
        syz_toast('请填写商家名称');
        return;
    }
    const syz_body = {
        name: syz_name,
        category: syz_value('syz_fCategory'),
        rating: Number(syz_value('syz_fRating')) || 4.5,
        monthly_sales: Number(syz_value('syz_fSales')) || 0,
        min_order: Number(syz_value('syz_fMinOrder')) || 0,
        delivery_fee: Number(syz_value('syz_fFee')) || 0,
        delivery_time: Number(syz_value('syz_fTime')) || 30,
        status: syz_value('syz_fStatus'),
        intro: syz_value('syz_fIntro')
    };
    const syz_res = syz_mstate.editingId
        ? await syz_request('/merchants/' + syz_mstate.editingId, { method: 'PATCH', body: syz_body })
        : await syz_request('/merchants', { method: 'POST', body: syz_body });
    if (syz_res.code !== 0) {
        syz_toast('保存失败：' + syz_res.message);
        return;
    }
    syz_toast(syz_mstate.editingId ? '已更新商家' : '已新增商家');
    syz_closeModal('syz_modal');
    syz_loadMerchants();
}

// 函数功能：删除指定商家，删除前弹确认框
async function syz_removeMerchant(syz_id) {
    if (!confirm('确定删除 ID 为 ' + syz_id + ' 的商家吗？其菜品与订单会一并删除。')) {
        return;
    }
    const syz_res = await syz_request('/merchants/' + syz_id, { method: 'DELETE' });
    if (syz_res.code !== 0) {
        syz_toast('删除失败：' + syz_res.message);
        return;
    }
    syz_toast('已删除');
    syz_loadMerchants();
}

document.getElementById('syz_keyword').addEventListener('input', function (syz_event) {
    syz_mstate.keyword = syz_event.target.value.trim();
    syz_mstate.page = 1;
    syz_loadMerchants();
});
document.getElementById('syz_addBtn').addEventListener('click', function () {
    syz_openForm(null);
});
document.getElementById('syz_cancelBtn').addEventListener('click', function () {
    syz_closeModal('syz_modal');
});
document.getElementById('syz_saveBtn').addEventListener('click', syz_saveMerchant);

syz_bindModalMask();
if (syz_requireAdmin()) {
    syz_loadMerchants();
}
