// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台公共逻辑（管理员鉴权、列表查询、分页、弹窗）
// ============================================================

// 函数功能：校验当前用户是否为管理员，不是则带上回跳地址跳转登录页
function syz_requireAdmin() {
    if (syz_isLogin() && syz_isAdmin()) {
        return true;
    }
    const syz_file = location.pathname.split('/').pop() || 'index.html';
    location.href = '../login.html?redirect=' + encodeURIComponent('admin/' + syz_file);
    return false;
}

// 函数功能：请求后台列表数据，支持关键词模糊搜索、状态筛选与分页
async function syz_adminList(syz_cfg) {
    const syz_partList = [];
    if (syz_cfg.keyword) {
        syz_partList.push('keyword=' + encodeURIComponent(syz_cfg.keyword));
    }
    if (syz_cfg.status) {
        syz_partList.push('status=' + encodeURIComponent(syz_cfg.status));
    }
    if (syz_cfg.withMerchant) {
        syz_partList.push('withMerchant=1');
    }
    if (syz_cfg.withRelations) {
        syz_partList.push('withRelations=1');
    }
    syz_partList.push('sort=' + (syz_cfg.sort || 'id_asc'));
    syz_partList.push('limit=' + syz_cfg.pageSize);
    syz_partList.push('offset=' + (syz_cfg.page - 1) * syz_cfg.pageSize);
    return await syz_request(syz_cfg.url + '?' + syz_partList.join('&'));
}

// 函数功能：渲染后台分页控件，翻页时回调传入的函数
function syz_adminPager(syz_boxId, syz_page, syz_total, syz_pageSize, syz_onChange) {
    const syz_box = document.getElementById(syz_boxId);
    const syz_pages = Math.max(1, Math.ceil(syz_total / syz_pageSize));
    syz_box.innerHTML = '<button id="' + syz_boxId + 'Prev">上一页</button>' +
        '<span>第 ' + syz_page + ' / ' + syz_pages + ' 页 · 共 ' + syz_total + ' 条</span>' +
        '<button id="' + syz_boxId + 'Next">下一页</button>';
    const syz_prev = document.getElementById(syz_boxId + 'Prev');
    const syz_next = document.getElementById(syz_boxId + 'Next');
    syz_prev.disabled = syz_page <= 1;
    syz_next.disabled = syz_page >= syz_pages;
    syz_prev.addEventListener('click', function () {
        if (syz_page > 1) {
            syz_onChange(syz_page - 1);
        }
    });
    syz_next.addEventListener('click', function () {
        if (syz_page < syz_pages) {
            syz_onChange(syz_page + 1);
        }
    });
}

// 函数功能：打开指定 id 的弹窗
function syz_openModal(syz_id) {
    document.getElementById(syz_id).classList.add('is_show');
}

// 函数功能：关闭指定 id 的弹窗
function syz_closeModal(syz_id) {
    document.getElementById(syz_id).classList.remove('is_show');
}

// 函数功能：读取输入框的值并去掉首尾空格
function syz_value(syz_id) {
    const syz_el = document.getElementById(syz_id);
    return syz_el ? String(syz_el.value).trim() : '';
}

// 函数功能：给后台弹窗绑定点击遮罩关闭的行为
function syz_bindModalMask() {
    document.querySelectorAll('.syz_modal').forEach(function (syz_modal) {
        syz_modal.addEventListener('click', function (syz_event) {
            if (syz_event.target === syz_modal) {
                syz_modal.classList.remove('is_show');
            }
        });
    });
}
