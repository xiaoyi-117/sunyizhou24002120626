// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：个人中心（用户资料、设置入口、消息提示、退出登录）
// ============================================================

// 函数功能：渲染当前登录用户的头像与昵称
function syz_renderUser() {
    const syz_user = syz_getUser();
    if (!syz_user) {
        return;
    }
    document.getElementById('syz_nickname').textContent = syz_user.nickname || '外卖用户';
    if (syz_user.avatar) {
        document.getElementById('syz_avatar').src = syz_pic(syz_user.avatar);
    }
}

// 函数功能：未登录时点击昵称区域跳转登录页
function syz_clickUserInfo() {
    if (!syz_isLogin()) {
        location.href = 'login.html?redirect=' + encodeURIComponent('profile.html');
    }
}

// 函数功能：点击设置图标，弹出设置面板
function syz_openSetting() {
    document.getElementById('syz_setMask').classList.add('is_open');
}

// 函数功能：关闭设置面板
function syz_closeSetting() {
    document.getElementById('syz_setMask').classList.remove('is_open');
}

// 函数功能：点击消息图标，提示暂无新消息
function syz_openMessage() {
    syz_toast('暂无新消息');
}

const syz_addrKey = 'syz_addresses';
const syz_addrLegacyKey = 'syz_address';
let syz_addrEditIndex = -1;

// 函数功能：读取地址列表，兼容旧版单地址数据
function syz_loadAddresses() {
    const syz_raw = localStorage.getItem(syz_addrKey);
    if (syz_raw) {
        try {
            const syz_list = JSON.parse(syz_raw);
            if (Array.isArray(syz_list) && syz_list.length) {
                return syz_list;
            }
        } catch (syz_err) {
            console.error('[地址数据解析失败]', syz_err);
        }
    }
    const syz_legacy = localStorage.getItem(syz_addrLegacyKey);
    return [{
        name: '孙溢周',
        phone: '13888888888',
        text: syz_legacy || '大连东软信息学院 A3 宿舍'
    }];
}

// 函数功能：保存地址列表到本地
function syz_saveAddresses(syz_list) {
    localStorage.setItem(syz_addrKey, JSON.stringify(syz_list));
}

// 函数功能：隐藏手机号中间四位
function syz_maskPhone(syz_phone) {
    const syz_text = String(syz_phone || '');
    return syz_text.length >= 7 ? syz_text.slice(0, 3) + '****' + syz_text.slice(-4) : syz_text;
}

// 函数功能：渲染地址列表，第一条显示为默认地址
function syz_renderAddresses() {
    const syz_box = document.getElementById('syz_addrList');
    const syz_list = syz_loadAddresses();
    syz_box.innerHTML = '';
    syz_list.forEach(function (syz_item, syz_index) {
        const syz_row = document.createElement('div');
        syz_row.className = 'syz_addr-item';

        const syz_body = document.createElement('div');
        syz_body.className = 'syz_addr-item__body';

        const syz_user = document.createElement('div');
        syz_user.className = 'syz_addr-item__user';
        const syz_name = document.createElement('b');
        syz_name.textContent = syz_item.name || '未命名';
        const syz_phone = document.createElement('span');
        syz_phone.textContent = syz_maskPhone(syz_item.phone);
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

        const syz_edit = document.createElement('button');
        syz_edit.type = 'button';
        syz_edit.className = 'syz_addr-edit';
        syz_edit.textContent = '编辑';
        syz_edit.addEventListener('click', function () {
            syz_editAddress(syz_index);
        });

        syz_body.appendChild(syz_user);
        syz_body.appendChild(syz_text);
        syz_row.appendChild(syz_body);
        syz_row.appendChild(syz_edit);
        syz_box.appendChild(syz_row);
    });
}

// 函数功能：打开我的地址弹层并渲染地址列表
function syz_openAddress() {
    syz_addrEditIndex = -1;
    syz_renderAddresses();
    document.getElementById('syz_addrForm').hidden = true;
    document.getElementById('syz_addrMask').classList.add('is_open');
}

// 函数功能：关闭我的地址弹层
function syz_closeAddress() {
    document.getElementById('syz_addrMask').classList.remove('is_open');
}

// 函数功能：进入新增地址模式，清空表单并展开输入框
function syz_openAddAddress() {
    syz_addrEditIndex = -1;
    document.getElementById('syz_addrName').value = '';
    document.getElementById('syz_addrPhone').value = '';
    document.getElementById('syz_addrInput').value = '';
    document.getElementById('syz_addrForm').hidden = false;
    document.getElementById('syz_addrName').focus();
}

// 函数功能：进入编辑地址模式，把选中地址填入表单
function syz_editAddress(syz_index) {
    const syz_item = syz_loadAddresses()[syz_index];
    if (!syz_item) {
        return;
    }
    syz_addrEditIndex = syz_index;
    document.getElementById('syz_addrName').value = syz_item.name || '';
    document.getElementById('syz_addrPhone').value = syz_item.phone || '';
    document.getElementById('syz_addrInput').value = syz_item.text || '';
    document.getElementById('syz_addrForm').hidden = false;
    document.getElementById('syz_addrName').focus();
}

// 函数功能：校验并保存地址，新增时追加到列表，编辑时更新原地址
function syz_saveAddress() {
    const syz_name = document.getElementById('syz_addrName').value.trim();
    const syz_phone = document.getElementById('syz_addrPhone').value.trim();
    const syz_value = document.getElementById('syz_addrInput').value.trim();
    if (!syz_name) {
        syz_toast('请输入联系人姓名');
        return;
    }
    if (!/^1\d{10}$/.test(syz_phone)) {
        syz_toast('请输入 11 位手机号');
        return;
    }
    if (!syz_value) {
        syz_toast('请输入详细地址');
        return;
    }

    const syz_list = syz_loadAddresses();
    const syz_item = { name: syz_name, phone: syz_phone, text: syz_value };
    if (syz_addrEditIndex >= 0) {
        syz_list[syz_addrEditIndex] = syz_item;
    } else {
        syz_list.push(syz_item);
    }
    syz_saveAddresses(syz_list);
    syz_renderAddresses();
    document.getElementById('syz_addrForm').hidden = true;
    syz_addrEditIndex = -1;
    syz_toast('地址已保存');
}

// 函数功能：退出账号，清除本地登录态并跳转登录/注册页
function syz_logout() {
    syz_clearSession();
    location.href = 'login.html';
}

if (syz_isLogin()) {
    syz_renderUser();
} else {
    document.querySelector('.syz_profile-info').classList.add('is_unlogin');
}
// 函数功能：仅登录后显示设置面板中的“退出账号”，未登录时隐藏
document.getElementById('syz_setLogout').hidden = !syz_isLogin();
syz_renderTabbar('profile');

// 函数功能：从首页地址入口进入时，自动打开“我的地址”弹层
if (location.hash === '#address') {
    syz_openAddress();
}

document.querySelector('.syz_profile-info').addEventListener('click', syz_clickUserInfo);

document.getElementById('syz_settingBtn').addEventListener('click', syz_openSetting);
document.getElementById('syz_bellBtn').addEventListener('click', syz_openMessage);
document.getElementById('syz_setLogout').addEventListener('click', syz_logout);
document.getElementById('syz_setClose').addEventListener('click', syz_closeSetting);
document.getElementById('syz_setCancel').addEventListener('click', syz_closeSetting);
document.getElementById('syz_setMask').addEventListener('click', function (syz_event) {
    if (syz_event.target === syz_event.currentTarget) {
        syz_closeSetting();
    }
});
document.getElementById('syz_addrBtn').addEventListener('click', syz_openAddress);
document.getElementById('syz_addrClose').addEventListener('click', syz_closeAddress);
document.getElementById('syz_addrAdd').addEventListener('click', syz_openAddAddress);
document.getElementById('syz_addrSave').addEventListener('click', syz_saveAddress);
document.getElementById('syz_addrMask').addEventListener('click', function (syz_event) {
    if (syz_event.target === syz_event.currentTarget) {
        syz_closeAddress();
    }
});
