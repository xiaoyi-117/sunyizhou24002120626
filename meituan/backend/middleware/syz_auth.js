// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：登录态解析与管理员权限校验中间件
// ============================================================

const syz_token = require('../utils/syz_token');
const syz_response = require('../utils/syz_response');

// 函数功能：解析 Authorization 头，把登录用户挂到 req.syz_auth
function syz_optionalAuth(syz_req, syz_res, syz_next) {
    const syz_header = String(syz_req.headers.authorization || '');
    const syz_tokenText = syz_header.replace(/^Bearer\s+/i, '');
    syz_req.syz_auth = syz_tokenText ? syz_token.syz_verifyToken(syz_tokenText) : null;
    syz_next();
}

// 函数功能：要求管理员登录，未登录返回 401，已登录但非管理员返回 403
function syz_requireAdmin(syz_req, syz_res, syz_next) {
    if (!syz_req.syz_auth) {
        syz_response.syz_fail(syz_res, 401, '请先登录');
        return;
    }
    if (syz_req.syz_auth.role !== 'admin') {
        syz_response.syz_fail(syz_res, 403, '需要管理员权限');
        return;
    }
    syz_next();
}

// 函数功能：要求已登录，否则返回 401
function syz_requireLogin(syz_req, syz_res, syz_next) {
    if (!syz_req.syz_auth) {
        syz_response.syz_fail(syz_res, 401, '请先登录');
        return;
    }
    syz_next();
}

module.exports = {
    syz_optionalAuth,
    syz_requireAdmin,
    syz_requireLogin
};
