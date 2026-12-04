// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台仪表盘（统计卡片 + 原生 Canvas 分类饼图与近 7 天订单折线图）
// ============================================================

// 函数功能：请求后台汇总数据，写入顶部统计卡片
async function syz_loadStats() {
    const syz_res = await syz_request('/stats/summary');
    if (syz_res.code !== 0 || !syz_res.data) {
        syz_toast('统计数据加载失败：' + syz_res.message);
        return;
    }
    document.getElementById('syz_statMerchant').textContent = syz_res.data.merchants;
    document.getElementById('syz_statDish').textContent = syz_res.data.dishes;
    document.getElementById('syz_statOrder').textContent = syz_res.data.orders;
    document.getElementById('syz_statAmount').textContent = Number(syz_res.data.revenue).toFixed(2);
    console.log('[仪表盘] 统计完成', syz_res.data);
}

// 函数功能：在容器内创建高清 canvas，返回画布与绘图上下文
function syz_createCanvas(syz_boxId, syz_height) {
    const syz_box = document.getElementById(syz_boxId);
    syz_box.innerHTML = '';
    const syz_canvas = document.createElement('canvas');
    const syz_width = syz_box.clientWidth || 440;
    const syz_dpr = window.devicePixelRatio || 1;
    syz_canvas.width = syz_width * syz_dpr;
    syz_canvas.height = syz_height * syz_dpr;
    syz_canvas.style.width = '100%';
    syz_canvas.style.height = syz_height + 'px';
    syz_canvas.style.display = 'block';
    syz_box.appendChild(syz_canvas);
    const syz_ctx = syz_canvas.getContext('2d');
    syz_ctx.scale(syz_dpr, syz_dpr);
    return { syz_ctx: syz_ctx, syz_width: syz_width, syz_height: syz_height };
}

// 函数功能：绘制菜品分类环形饼图并标注分类名称与数量
function syz_drawCategory(syz_rows) {
    const syz_canvas = syz_createCanvas('syz_chartCategory', 240);
    const syz_ctx = syz_canvas.syz_ctx;
    const syz_colors = ['#ffb703', '#ff8f3f', '#ffd166', '#06d6a0', '#118ab2', '#8f7cff', '#ef476f'];
    const syz_total = syz_rows.reduce(function (syz_sum, syz_row) {
        return syz_sum + Number(syz_row.total || 0);
    }, 0);
    if (!syz_total) {
        syz_ctx.fillStyle = '#8a8a94';
        syz_ctx.font = '13px sans-serif';
        syz_ctx.fillText('暂无菜品分类数据', 20, 40);
        return;
    }
    const syz_cx = syz_canvas.syz_width / 2;
    const syz_cy = 104;
    const syz_outer = 74;
    const syz_inner = 46;
    let syz_start = -Math.PI / 2;
    syz_rows.forEach(function (syz_row, syz_i) {
        const syz_angle = Number(syz_row.total || 0) / syz_total * Math.PI * 2;
        syz_ctx.beginPath();
        syz_ctx.arc(syz_cx, syz_cy, syz_outer, syz_start, syz_start + syz_angle);
        syz_ctx.arc(syz_cx, syz_cy, syz_inner, syz_start + syz_angle, syz_start, true);
        syz_ctx.closePath();
        syz_ctx.fillStyle = syz_colors[syz_i % syz_colors.length];
        syz_ctx.fill();
        syz_start += syz_angle;
    });
    syz_ctx.fillStyle = '#33333a';
    syz_ctx.font = 'bold 16px sans-serif';
    syz_ctx.textAlign = 'center';
    syz_ctx.fillText(syz_total + ' 道', syz_cx, syz_cy + 6);
    syz_ctx.font = '11px sans-serif';
    syz_ctx.fillStyle = '#8a8a94';
    syz_ctx.fillText('菜品总数', syz_cx, syz_cy + 22);
    syz_ctx.textAlign = 'left';
    let syz_lx = 12;
    let syz_ly = 196;
    syz_rows.forEach(function (syz_row, syz_i) {
        if (syz_lx > syz_canvas.syz_width - 96) {
            syz_lx = 12;
            syz_ly += 18;
        }
        syz_ctx.fillStyle = syz_colors[syz_i % syz_colors.length];
        syz_ctx.fillRect(syz_lx, syz_ly - 8, 8, 8);
        syz_ctx.fillStyle = '#55555f';
        syz_ctx.font = '11px sans-serif';
        syz_ctx.fillText(syz_row.name + ' ' + syz_row.total, syz_lx + 13, syz_ly);
        syz_lx += 86;
    });
}

// 函数功能：绘制近 7 天订单量折线图（带渐变填充）
function syz_drawDaily(syz_rows) {
    const syz_canvas = syz_createCanvas('syz_chartDaily', 220);
    const syz_ctx = syz_canvas.syz_ctx;
    const syz_padLeft = 34;
    const syz_padRight = 14;
    const syz_padTop = 18;
    const syz_padBottom = 28;
    const syz_plotW = syz_canvas.syz_width - syz_padLeft - syz_padRight;
    const syz_plotH = syz_canvas.syz_height - syz_padTop - syz_padBottom;
    const syz_max = Math.max(1, Math.max.apply(null, syz_rows.map(function (syz_row) {
        return Number(syz_row.orders || 0);
    })));
    syz_ctx.strokeStyle = '#f2f2f5';
    syz_ctx.fillStyle = '#8a8a94';
    syz_ctx.font = '10px sans-serif';
    for (let syz_i = 0; syz_i <= 4; syz_i++) {
        const syz_y = syz_padTop + syz_plotH - syz_plotH * syz_i / 4;
        syz_ctx.beginPath();
        syz_ctx.moveTo(syz_padLeft, syz_y);
        syz_ctx.lineTo(syz_canvas.syz_width - syz_padRight, syz_y);
        syz_ctx.stroke();
        syz_ctx.fillText(String(Math.round(syz_max * syz_i / 4)), 8, syz_y + 3);
    }
    const syz_points = syz_rows.map(function (syz_row, syz_i) {
        const syz_x = syz_padLeft + (syz_rows.length <= 1 ? syz_plotW / 2 : syz_plotW * syz_i / (syz_rows.length - 1));
        const syz_y = syz_padTop + syz_plotH - syz_plotH * Number(syz_row.orders || 0) / syz_max;
        return { x: syz_x, y: syz_y };
    });
    if (syz_points.length) {
        const syz_grad = syz_ctx.createLinearGradient(0, syz_padTop, 0, syz_padTop + syz_plotH);
        syz_grad.addColorStop(0, 'rgba(255, 209, 0, 0.45)');
        syz_grad.addColorStop(1, 'rgba(255, 209, 0, 0.02)');
        syz_ctx.beginPath();
        syz_ctx.moveTo(syz_points[0].x, syz_padTop + syz_plotH);
        syz_points.forEach(function (syz_point) {
            syz_ctx.lineTo(syz_point.x, syz_point.y);
        });
        syz_ctx.lineTo(syz_points[syz_points.length - 1].x, syz_padTop + syz_plotH);
        syz_ctx.closePath();
        syz_ctx.fillStyle = syz_grad;
        syz_ctx.fill();
        syz_ctx.beginPath();
        syz_points.forEach(function (syz_point, syz_i) {
            if (syz_i === 0) {
                syz_ctx.moveTo(syz_point.x, syz_point.y);
            } else {
                syz_ctx.lineTo(syz_point.x, syz_point.y);
            }
        });
        syz_ctx.strokeStyle = '#ffb703';
        syz_ctx.lineWidth = 3;
        syz_ctx.lineJoin = 'round';
        syz_ctx.stroke();
        syz_points.forEach(function (syz_point) {
            syz_ctx.beginPath();
            syz_ctx.arc(syz_point.x, syz_point.y, 3.5, 0, Math.PI * 2);
            syz_ctx.fillStyle = '#ffb703';
            syz_ctx.fill();
        });
    }
    syz_ctx.fillStyle = '#8a8a94';
    syz_ctx.font = '10px sans-serif';
    syz_ctx.textAlign = 'center';
    syz_rows.forEach(function (syz_row, syz_i) {
        const syz_x = syz_padLeft + (syz_rows.length <= 1 ? syz_plotW / 2 : syz_plotW * syz_i / (syz_rows.length - 1));
        syz_ctx.fillText(syz_row.day, syz_x, syz_canvas.syz_height - 8);
    });
    syz_ctx.textAlign = 'left';
}

// 函数功能：请求统计接口并绘制两张图表
async function syz_loadCharts() {
    const syz_res = await Promise.all([
        syz_request('/stats/category'),
        syz_request('/stats/daily')
    ]);
    const syz_category = syz_res[0].data || [];
    const syz_daily = syz_res[1].data || [];
    syz_drawCategory(syz_category);
    syz_drawDaily(syz_daily);
    console.log('[仪表盘] 图表数据', syz_category.length, syz_daily.length);
}

if (syz_requireAdmin()) {
    syz_loadStats();
    syz_loadCharts();
}
