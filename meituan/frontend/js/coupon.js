// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：神券中心（渲染底部导航、领取优惠券的交互）
// ============================================================

// 函数功能：给所有领取按钮绑定点击事件，领取后按钮变为已领取
function syz_bindCoupons() {
    document.querySelectorAll('.syz_coupon__btn').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            if (syz_btn.disabled) {
                return;
            }
            syz_btn.disabled = true;
            syz_btn.textContent = '已领取';
            syz_toast('优惠券已放入账户，下单自动抵扣');
        });
    });
}

// 函数功能：给神券包区域的购买按钮绑定购买提示
function syz_bindPacks() {
    document.querySelectorAll('.syz_cp-buy, .syz_cp-pack__btn').forEach(function (syz_btn) {
        syz_btn.addEventListener('click', function () {
            syz_toast('购买成功，神券已放入账户');
        });
    });
}

// 函数功能：收起或展开神券包的商品卡
function syz_bindPackToggle() {
    const syz_btn = document.getElementById('syz_cpToggle');
    const syz_grid = document.getElementById('syz_cpGrid');
    if (!syz_btn || !syz_grid) {
        return;
    }
    syz_btn.addEventListener('click', function () {
        syz_grid.hidden = !syz_grid.hidden;
        syz_btn.textContent = syz_grid.hidden ? '展开 ⌄' : '收起 ⌃';
    });
}

syz_renderTabbar('coupon');
syz_bindCoupons();
syz_bindPacks();
syz_bindPackToggle();
