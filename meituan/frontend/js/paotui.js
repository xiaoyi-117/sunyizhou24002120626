// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：美团跑腿页交互（标签切换、地址下单、提示）
// ============================================================

let syz_ptAddrTarget = 'recv';

// 函数功能：切换顶部帮取送/帮我买/帮个忙标签的选中态
function syz_ptSwitchTab(syz_btn) {
    document.querySelectorAll('.syz_pt-tab').forEach(function (syz_item) {
        syz_item.classList.toggle('is_active', syz_item === syz_btn);
    });
}

// 函数功能：切换帮送/帮取/1对1急送服务类型
function syz_ptSwitchType(syz_btn) {
    document.querySelectorAll('.syz_pt-type').forEach(function (syz_item) {
        syz_item.classList.toggle('is_active', syz_item === syz_btn);
    });
}

// 函数功能：切换两轮车/汽车配送方式
function syz_ptSwitchVehicle(syz_btn) {
    document.querySelectorAll('.syz_pt-vehicle').forEach(function (syz_item) {
        syz_item.classList.toggle('is_active', syz_item === syz_btn);
    });
}

// 函数功能：校验收货地址和登录状态后提交跑腿订单
function syz_ptSubmit() {
    const syz_input = document.getElementById('syz_ptAddress');
    const syz_addr = syz_input.value.trim();
    if (!syz_addr) {
        syz_toast('请填写收货地址');
        syz_input.focus();
        return;
    }
    if (!syz_isLogin()) {
        syz_toast('请先登录后再下单');
        return;
    }
    syz_toast('跑腿订单已提交，正在为你呼叫骑手');
}

// 函数功能：读取地址列表，兼容旧版单地址数据
function syz_ptLoadAddresses() {
    const syz_raw = localStorage.getItem('syz_addresses');
    if (syz_raw) {
        try {
            const syz_list = JSON.parse(syz_raw);
            if (Array.isArray(syz_list) && syz_list.length) {
                return syz_list;
            }
        } catch (syz_err) {
            console.error('[跑腿地址解析失败]', syz_err);
        }
    }
    const syz_legacy = localStorage.getItem('syz_address');
    return [{
        name: '孙溢周',
        phone: '13888888888',
        text: syz_legacy || '大连东软信息学院 A3 宿舍'
    }];
}

// 函数功能：保存地址列表到本地
function syz_ptSaveAddresses(syz_list) {
    localStorage.setItem('syz_addresses', JSON.stringify(syz_list));
}

// 函数功能：隐藏手机号中间四位
function syz_ptMaskPhone(syz_phone) {
    const syz_text = String(syz_phone || '');
    return syz_text.length >= 7 ? syz_text.slice(0, 3) + '****' + syz_text.slice(-4) : syz_text;
}

// 函数功能：渲染跑腿地址簿列表，点击“选择”回填取件或收件地址
function syz_ptRenderAddrList() {
    const syz_box = document.getElementById('syz_ptAddrList');
    const syz_list = syz_ptLoadAddresses();
    syz_box.innerHTML = '';
    syz_list.forEach(function (syz_item, syz_index) {
        const syz_row = document.createElement('div');
        syz_row.className = 'syz_addr-item is_selectable';

        const syz_body = document.createElement('div');
        syz_body.className = 'syz_addr-item__body';

        const syz_user = document.createElement('div');
        syz_user.className = 'syz_addr-item__user';
        const syz_name = document.createElement('b');
        syz_name.textContent = syz_item.name || '未命名';
        const syz_phone = document.createElement('span');
        syz_phone.textContent = syz_ptMaskPhone(syz_item.phone);
        syz_user.appendChild(syz_name);
        syz_user.appendChild(syz_phone);
        if (syz_index === 0) {
            const syz_tag = document.createElement('i');
            syz_tag.textContent = '默认';
            syz_user.appendChild(syz_tag);
        }

        const syz_text = document.createElement('p');
        syz_text.className = 'syz_addr-item__text';
        syz_text.textContent = syz_item.text || '';

        const syz_pick = document.createElement('button');
        syz_pick.type = 'button';
        syz_pick.className = 'syz_addr-edit';
        syz_pick.textContent = '选择';

        syz_row.addEventListener('click', function () {
            syz_ptChooseAddress(syz_item);
        });

        syz_body.appendChild(syz_user);
        syz_body.appendChild(syz_text);
        syz_row.appendChild(syz_body);
        syz_row.appendChild(syz_pick);
        syz_box.appendChild(syz_row);
    });
}

// 函数功能：把选中的地址回填到取件信息或收件输入框
function syz_ptChooseAddress(syz_item) {
    if (syz_ptAddrTarget === 'pick') {
        const syz_row = document.querySelector('.syz_pt-addr__row');
        const syz_title = syz_row.querySelector('.syz_pt-addr__title');
        const syz_sub = syz_row.querySelector('.syz_pt-addr__sub');
        syz_title.textContent = syz_item.text || '';
        syz_sub.textContent = '× ' + (syz_item.phone || '');
    } else {
        document.getElementById('syz_ptAddress').value = syz_item.text || '';
    }
    syz_ptCloseAddrBook();
    syz_toast('已选择地址');
}

// 函数功能：打开地址簿弹层
function syz_ptOpenAddrBook(syz_target) {
    syz_ptAddrTarget = syz_target || 'recv';
    syz_ptRenderAddrList();
    document.getElementById('syz_ptAddrForm').hidden = true;
    document.getElementById('syz_ptAddrMask').classList.add('is_open');
}

// 函数功能：关闭地址簿弹层
function syz_ptCloseAddrBook() {
    document.getElementById('syz_ptAddrMask').classList.remove('is_open');
}

// 函数功能：展开新增地址表单
function syz_ptOpenAddAddr() {
    document.getElementById('syz_ptAddrName').value = '';
    document.getElementById('syz_ptAddrPhone').value = '';
    document.getElementById('syz_ptAddrText').value = '';
    document.getElementById('syz_ptAddrForm').hidden = false;
    document.getElementById('syz_ptAddrName').focus();
}

// 函数功能：校验并保存新地址，保存后刷新地址列表
function syz_ptSaveAddr() {
    const syz_name = document.getElementById('syz_ptAddrName').value.trim();
    const syz_phone = document.getElementById('syz_ptAddrPhone').value.trim();
    const syz_text = document.getElementById('syz_ptAddrText').value.trim();
    if (!syz_name) {
        syz_toast('请输入联系人姓名');
        return;
    }
    if (!/^1\d{10}$/.test(syz_phone)) {
        syz_toast('请输入 11 位手机号');
        return;
    }
    if (!syz_text) {
        syz_toast('请输入详细地址');
        return;
    }
    const syz_list = syz_ptLoadAddresses();
    syz_list.push({ name: syz_name, phone: syz_phone, text: syz_text });
    syz_ptSaveAddresses(syz_list);
    syz_ptRenderAddrList();
    document.getElementById('syz_ptAddrForm').hidden = true;
    syz_toast('地址已保存');
}

document.querySelectorAll('.syz_pt-tab').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        syz_ptSwitchTab(syz_btn);
    });
});

document.querySelectorAll('.syz_pt-type').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        syz_ptSwitchType(syz_btn);
    });
});

document.querySelectorAll('.syz_pt-vehicle').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        syz_ptSwitchVehicle(syz_btn);
    });
});

document.querySelector('.syz_pt-swap').addEventListener('click', function () {
    syz_toast('已交换收寄地址');
});

document.querySelectorAll('.syz_pt-book').forEach(function (syz_btn, syz_index) {
    syz_btn.addEventListener('click', function () {
        syz_ptOpenAddrBook(syz_index === 0 ? 'pick' : 'recv');
    });
});

document.getElementById('syz_ptAddrClose').addEventListener('click', syz_ptCloseAddrBook);
document.getElementById('syz_ptAddrAdd').addEventListener('click', syz_ptOpenAddAddr);
document.getElementById('syz_ptAddrSave').addEventListener('click', syz_ptSaveAddr);
document.getElementById('syz_ptAddrMask').addEventListener('click', function (syz_event) {
    if (syz_event.target === syz_event.currentTarget) {
        syz_ptCloseAddrBook();
    }
});

document.querySelectorAll('.syz_pt-service').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        syz_toast('该服务即将上线');
    });
});

document.querySelector('.syz_pt-recharge').addEventListener('click', function () {
    syz_toast('充值功能开发中');
});

document.getElementById('syz_ptOrder').addEventListener('click', syz_ptSubmit);
document.getElementById('syz_ptCarOrder').addEventListener('click', function () {
    syz_toast('汽车配送需求已提交');
});
document.getElementById('syz_ptAddress').addEventListener('keydown', function (syz_event) {
    if (syz_event.key === 'Enter') {
        syz_ptSubmit();
    }
});
document.getElementById('syz_ptTipClose').addEventListener('click', function () {
    document.getElementById('syz_ptTip').remove();
});
