// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台订单管理（状态筛选、地址搜索、分页、修改状态、删除）
// ============================================================

const syz_pageSize = 6;

const syz_ostate = {
    keyword: '',
    status: '',
    page: 1,
    rows: [],
    editingId: null
};

const syz_orderStatus = {
    pending: '待付款',
    paid: '已支付',
    delivering: '配送中',
    done: '已完成',
    cancel: '已取消'
};

// 函数功能：按关键词、状态与页码请求订单列表，并渲染表格
async function syz_loadOrders() {
    const syz_body = document.getElementById('syz_body');
    syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">正在加载</td></tr>';
    const syz_res = await syz_adminList({
        url: '/orders',
        keyword: syz_ostate.keyword,
        status: syz_ostate.status,
        page: syz_ostate.page,
        pageSize: syz_pageSize,
        sort: 'id_desc',
        withRelations: true
    });
    if (syz_res.code !== 0) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">加载失败：' +
            syz_escape(syz_res.message) + '</td></tr>';
        return;
    }
    syz_ostate.rows = syz_res.data || [];
    syz_renderRows();
    syz_adminPager('syz_pager', syz_ostate.page, syz_res.total, syz_pageSize, function (syz_next) {
        syz_ostate.page = syz_next;
        syz_loadOrders();
    });
}

// 函数功能：把订单数据渲染成表格并绑定修改、删除按钮
function syz_renderRows() {
    const syz_body = document.getElementById('syz_body');
    if (!syz_ostate.rows.length) {
        syz_body.innerHTML = '<tr><td colspan="8" class="syz_empty">暂无订单数据</td></tr>';
        return;
    }
    syz_body.innerHTML = syz_ostate.rows.map(function (syz_order) {
        const syz_shopName = syz_order.syz_merchant ? syz_order.syz_merchant.name : '已下线';
        const syz_dishName = syz_order.syz_dish ? syz_order.syz_dish.name : '已下架';
        const syz_time = String(syz_order.created_at || '').replace('T', ' ').slice(5, 16);
        return '<tr>' +
            '<td>' + syz_order.id + '</td>' +
            '<td>' + syz_escape(syz_shopName) + '</td>' +
            '<td>' + syz_escape(syz_dishName) + '</td>' +
            '<td>' + syz_order.qty + '</td>' +
            '<td>¥' + syz_price(syz_order.amount) + '</td>' +
            '<td>' + (syz_orderStatus[syz_order.status] || syz_order.status) + '</td>' +
            '<td>' + syz_escape(syz_time) + '</td>' +
            '<td><div class="syz_table-actions">' +
            '<button class="syz_link-btn" data-edit="' + syz_order.id + '">修改</button>' +
            '<button class="syz_link-btn syz_link-btn--danger" data-del="' + syz_order.id + '">删除</button>' +
            '</div></td></tr>';
    }).join('');

    syz_body.querySelectorAll('[data-edit]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            const syz_order = syz_ostate.rows.find(function (syz_item) {
                return String(syz_item.id) === syz_btn.dataset.edit;
            });
            syz_openForm(syz_order);
        });
    });
    syz_body.querySelectorAll('[data-del]').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_removeOrder(Number(syz_btn.dataset.del));
        });
    });
}

// 函数功能：打开订单修改弹窗并回填订单数据
function syz_openForm(syz_order) {
    syz_ostate.editingId = syz_order.id;
    document.getElementById('syz_fStatus').value = syz_order.status;
    document.getElementById('syz_fAddress').value = syz_order.address;
    document.getElementById('syz_fQty').value = syz_order.qty;
    syz_openModal('syz_modal');
}

// 函数功能：保存订单修改（状态、地址、数量）
async function syz_saveOrder() {
    const syz_qty = Number(syz_value('syz_fQty')) || 1;
    const syz_res = await syz_request('/orders/' + syz_ostate.editingId, {
        method: 'PATCH',
        body: {
            status: syz_value('syz_fStatus'),
            address: syz_value('syz_fAddress') || '大连东软信息学院',
            qty: syz_qty
        }
    });
    if (syz_res.code !== 0) {
        syz_toast('保存失败：' + syz_res.message);
        return;
    }
    syz_toast('订单已更新');
    syz_closeModal('syz_modal');
    syz_loadOrders();
}

// 函数功能：删除指定订单，删除前弹确认框
async function syz_removeOrder(syz_id) {
    if (!confirm('确定删除 ID 为 ' + syz_id + ' 的订单吗？')) {
        return;
    }
    const syz_res = await syz_request('/orders/' + syz_id, { method: 'DELETE' });
    if (syz_res.code !== 0) {
        syz_toast('删除失败：' + syz_res.message);
        return;
    }
    syz_toast('已删除');
    syz_loadOrders();
}

document.getElementById('syz_keyword').addEventListener('input', function (syz_event) {
    syz_ostate.keyword = syz_event.target.value.trim();
    syz_ostate.page = 1;
    syz_loadOrders();
});
document.getElementById('syz_statusFilter').addEventListener('change', function (syz_event) {
    syz_ostate.status = syz_event.target.value;
    syz_ostate.page = 1;
    syz_loadOrders();
});
document.getElementById('syz_cancelBtn').addEventListener('click', function () {
    syz_closeModal('syz_modal');
});
document.getElementById('syz_saveBtn').addEventListener('click', syz_saveOrder);

syz_bindModalMask();
if (syz_requireAdmin()) {
    syz_loadOrders();
}
