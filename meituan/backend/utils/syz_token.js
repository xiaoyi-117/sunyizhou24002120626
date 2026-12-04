// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：签发与校验登录 token
// ============================================================

const syz_crypto = require('crypto');

const syz_SECRET = 'syz_meituan_24002120626';

// 函数功能：为登录用户签发 2 小时有效的 token
function syz_signToken(syz_user) {
    const syz_payload = Buffer.from(JSON.stringify({
        uid: syz_user.id,
        role: syz_user.role,
        exp: Date.now() + 2 * 3600 * 1000
    })).toString('base64url');
    const syz_sig = syz_crypto.createHmac('sha256', syz_SECRET).update(syz_payload).digest('base64url');
    return syz_payload + '.' + syz_sig;
}

// 函数功能：校验 token 签名与有效期，返回载荷或 null
function syz_verifyToken(syz_token) {
    const syz_parts = String(syz_token || '').split('.');
    if (syz_parts.length !== 2) {
        return null;
    }
    const syz_sig = syz_crypto.createHmac('sha256', syz_SECRET).update(syz_parts[0]).digest('base64url');
    if (syz_sig !== syz_parts[1]) {
        return null;
    }
    try {
        const syz_payload = JSON.parse(Buffer.from(syz_parts[0], 'base64url').toString('utf8'));
        if (!syz_payload.exp || syz_payload.exp < Date.now()) {
            return null;
        }
        return syz_payload;
    } catch (syz_err) {
        return null;
    }
}

module.exports = {
    syz_signToken,
    syz_verifyToken
};
