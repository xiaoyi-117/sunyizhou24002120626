// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：神抢手页交互（秒杀倒计时、分类与筛选切换、底部导航）
// ============================================================

// 函数功能：把秒数格式化为 HH:MM:SS 的倒计时文本
function syz_sqsClockText(syz_seconds) {
    const syz_h = String(Math.floor(syz_seconds / 3600)).padStart(2, '0');
    const syz_m = String(Math.floor((syz_seconds % 3600) / 60)).padStart(2, '0');
    const syz_s = String(syz_seconds % 60).padStart(2, '0');
    return syz_h + ':' + syz_m + ':' + syz_s;
}

// 函数功能：启动本场秒杀倒计时，每秒刷新一次，归零后停留在 00:00:00
function syz_sqsCountdown() {
    const syz_clock = document.getElementById('syz_sqsClock');
    if (!syz_clock) {
        return;
    }
    let syz_left = 1 * 3600 + 2 * 60 + 12;
    syz_clock.textContent = syz_sqsClockText(syz_left);
    setInterval(function () {
        if (syz_left <= 0) {
            return;
        }
        syz_left -= 1;
        syz_clock.textContent = syz_sqsClockText(syz_left);
    }, 1000);
}

// 函数功能：绑定分类标签与筛选标签的点击切换（单选高亮）
function syz_sqsBindChips(syz_boxId, syz_itemClass) {
    const syz_box = document.getElementById(syz_boxId);
    if (!syz_box) {
        return;
    }
    syz_box.querySelectorAll('.' + syz_itemClass).forEach(function (syz_item) {
        syz_item.addEventListener('click', function () {
            syz_box.querySelectorAll('.' + syz_itemClass).forEach(function (syz_other) {
                syz_other.classList.toggle('is_active', syz_other === syz_item);
            });
        });
    });
}

syz_sqsCountdown();
syz_sqsBindChips('syz_sqsTabs', 'syz_sqs-tab');
syz_sqsBindChips('syz_sqsChips', 'syz_sqs-chip');
syz_renderTabbar('index');
