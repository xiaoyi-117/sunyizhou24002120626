// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：关于页 canvas 动效（水波纹上升的气泡动画）
// ============================================================

const syz_canvas = document.getElementById('syz_canvas');
const syz_ctx = syz_canvas.getContext('2d');
let syz_bubbles = [];

// 函数功能：按画布尺寸生成一批随机位置、半径与速度的气泡对象
function syz_initBubbles() {
    syz_bubbles = [];
    for (let syz_i = 0; syz_i < 26; syz_i++) {
        syz_bubbles.push({
            syz_x: Math.random() * syz_canvas.width,
            syz_y: syz_canvas.height + Math.random() * syz_canvas.height,
            syz_r: 2 + Math.random() * 6,
            syz_speed: 0.3 + Math.random() * 0.9,
            syz_alpha: 0.15 + Math.random() * 0.35
        });
    }
}

// 函数功能：每帧清屏并重绘所有气泡，气泡升到顶部后回到底部循环
function syz_drawBubbles() {
    syz_ctx.clearRect(0, 0, syz_canvas.width, syz_canvas.height);
    syz_bubbles.forEach(function (syz_item) {
        syz_ctx.beginPath();
        syz_ctx.fillStyle = 'rgba(255, 255, 255, ' + syz_item.syz_alpha + ')';
        syz_ctx.arc(syz_item.syz_x, syz_item.syz_y, syz_item.syz_r, 0, Math.PI * 2);
        syz_ctx.fill();
        syz_item.syz_y -= syz_item.syz_speed;
        if (syz_item.syz_y < -10) {
            syz_item.syz_y = syz_canvas.height + 10;
            syz_item.syz_x = Math.random() * syz_canvas.width;
        }
    });
    requestAnimationFrame(syz_drawBubbles);
}

syz_initBubbles();
syz_drawBubbles();
