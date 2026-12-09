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

const syz_addrKey = 'syz_address';

// 函数功能：读取本地保存的收货地址，没有时返回默认地址
function syz_getAddress() {
    return localStorage.getItem(syz_addrKey) || '大连东软信息学院 A3 宿舍';
}

// 函数功能：打开我的地址弹层并显示当前地址
function syz_openAddress() {
    document.getElementById('syz_addrText').textContent = syz_getAddress();
    document.getElementById('syz_addrForm').hidden = true;
    document.getElementById('syz_addrMask').classList.add('is_open');
}

// 函数功能：关闭我的地址弹层
function syz_closeAddress() {
    document.getElementById('syz_addrMask').classList.remove('is_open');
}

// 函数功能：展开地址编辑输入框并填入当前地址
function syz_editAddress() {
    const syz_input = document.getElementById('syz_addrInput');
    syz_input.value = syz_getAddress();
    document.getElementById('syz_addrForm').hidden = false;
    syz_input.focus();
}

// 函数功能：保存编辑后的地址到本地并刷新弹层显示
function syz_saveAddress() {
    const syz_value = document.getElementById('syz_addrInput').value.trim();
    if (!syz_value) {
        syz_toast('请输入详细地址');
        return;
    }
    localStorage.setItem(syz_addrKey, syz_value);
    document.getElementById('syz_addrText').textContent = syz_value;
    document.getElementById('syz_addrForm').hidden = true;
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
document.getElementById('syz_addrEdit').addEventListener('click', syz_editAddress);
document.getElementById('syz_addrSave').addEventListener('click', syz_saveAddress);
document.getElementById('syz_addrMask').addEventListener('click', function (syz_event) {
    if (syz_event.target === syz_event.currentTarget) {
        syz_closeAddress();
    }
});
