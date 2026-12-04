// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：密码加盐哈希与校验
// ============================================================

const syz_crypto = require('crypto');

// 函数功能：使用 scrypt 生成 salt:hash 格式的密码哈希
function syz_hashPassword(syz_password) {
    const syz_salt = syz_crypto.randomBytes(16).toString('hex');
    const syz_hash = syz_crypto.scryptSync(String(syz_password), syz_salt, 64).toString('hex');
    return syz_salt + ':' + syz_hash;
}

// 函数功能：校验明文密码与 salt:hash 是否匹配
function syz_checkPassword(syz_password, syz_saved) {
    const syz_parts = String(syz_saved || '').split(':');
    if (syz_parts.length !== 2) {
        return false;
    }
    const syz_hash = syz_crypto.scryptSync(String(syz_password), syz_parts[0], 64).toString('hex');
    const syz_a = Buffer.from(syz_hash, 'hex');
    const syz_b = Buffer.from(syz_parts[1], 'hex');
    return syz_a.length === syz_b.length && syz_crypto.timingSafeEqual(syz_a, syz_b);
}

module.exports = {
    syz_hashPassword,
    syz_checkPassword
};
