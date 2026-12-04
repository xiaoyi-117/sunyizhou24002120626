// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：美团跑腿页交互（标签切换、地址下单、提示）
// ============================================================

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

document.querySelectorAll('.syz_pt-book').forEach(function (syz_btn) {
    syz_btn.addEventListener('click', function () {
        syz_toast('地址簿功能开发中');
    });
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
