// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：用户数据模型，负责 syz_user 表的查询与注册写入
// ============================================================

const syz_pool = require('./syz_db');

const syz_PROFILE_FIELDS = 'syz_id AS id, syz_email AS email, syz_nickname AS nickname, ' +
    'syz_phone AS phone, syz_avatar AS avatar, syz_role AS role, syz_created_at AS created_at';

// 函数功能：按邮箱查询用户（含密码哈希，仅登录使用）
async function syz_findByEmail(syz_email) {
    const [syz_rows] = await syz_pool.query(
        'SELECT ' + syz_PROFILE_FIELDS + ', syz_password_hash AS password FROM syz_user WHERE syz_email = ?',
        [syz_email]
    );
    return syz_rows[0] || null;
}

// 函数功能：按 id 查询用户公开资料（不含密码哈希）
async function syz_findById(syz_id) {
    const [syz_rows] = await syz_pool.query(
        'SELECT ' + syz_PROFILE_FIELDS + ' FROM syz_user WHERE syz_id = ?',
        [syz_id]
    );
    return syz_rows[0] || null;
}

// 函数功能：新增用户并返回公开资料
async function syz_create(syz_data) {
    const [syz_result] = await syz_pool.query(
        'INSERT INTO syz_user (syz_email, syz_password_hash, syz_nickname, syz_phone, syz_avatar, syz_role) ' +
        'VALUES (?, ?, ?, ?, ?, ?)',
        [
            syz_data.email,
            syz_data.password,
            syz_data.nickname || syz_data.email.split('@')[0],
            syz_data.phone || null,
            syz_data.avatar || 'images/avatar/default.png',
            syz_data.role || 'user'
        ]
    );
    return syz_findById(syz_result.insertId);
}

// 函数功能：查询全部用户公开资料
async function syz_list() {
    const [syz_rows] = await syz_pool.query('SELECT ' + syz_PROFILE_FIELDS + ' FROM syz_user ORDER BY syz_id ASC');
    return syz_rows;
}

module.exports = {
    syz_findByEmail,
    syz_findById,
    syz_create,
    syz_list
};
