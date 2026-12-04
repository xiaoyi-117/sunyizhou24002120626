// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：统一 JSON 响应与分页总数响应头
// ============================================================

// 函数功能：返回成功响应 { code, msg, data }
function syz_ok(syz_res, syz_data, syz_msg) {
    syz_res.status(200).json({
        code: 0,
        msg: syz_msg || 'ok',
        data: syz_data === undefined ? null : syz_data
    });
}

// 函数功能：返回创建成功响应 { code, msg, data }
function syz_created(syz_res, syz_data, syz_msg) {
    syz_res.status(201).json({
        code: 0,
        msg: syz_msg || '创建成功',
        data: syz_data === undefined ? null : syz_data
    });
}

// 函数功能：返回失败响应，HTTP 状态码与业务 code 保持一致
function syz_fail(syz_res, syz_code, syz_msg, syz_data) {
    const syz_status = syz_code >= 400 && syz_code < 600 ? syz_code : 400;
    syz_res.status(syz_status).json({
        code: syz_code,
        msg: syz_msg || '请求失败',
        data: syz_data === undefined ? null : syz_data
    });
}

// 函数功能：写入 Content-Range 响应头，供前端读取分页总数
function syz_setTotal(syz_res, syz_total, syz_offset, syz_limit) {
    const syz_start = syz_total ? syz_offset : 0;
    const syz_end = syz_total
        ? Math.min(syz_offset + syz_limit, syz_total) - 1
        : 0;
    syz_res.setHeader('Content-Range', syz_start + '-' + syz_end + '/' + syz_total);
    syz_res.setHeader('X-Total-Count', syz_total);
}

module.exports = {
    syz_ok,
    syz_created,
    syz_fail,
    syz_setTotal
};
