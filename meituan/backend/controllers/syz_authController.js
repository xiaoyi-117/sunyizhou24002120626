// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：注册、登录、当前用户资料与用户查询控制器
// ============================================================

const syz_userModel = require('../models/syz_userModel');
const syz_password = require('../utils/syz_password');
const syz_token = require('../utils/syz_token');
const syz_response = require('../utils/syz_response');

// 函数功能：把用户资料包装成登录响应
function syz_loginData(syz_user) {
    return {
        access_token: syz_token.syz_signToken(syz_user),
        token_type: 'bearer',
        expires_in: 7200,
        user: {
            id: syz_user.id,
            email: syz_user.email,
            nickname: syz_user.nickname,
            avatar: syz_user.avatar,
            role: syz_user.role
        }
    };
}

// 函数功能：注册新用户并直接返回登录 token
async function syz_register(syz_req, syz_res, syz_next) {
    try {
        const syz_body = syz_req.body || {};
        const syz_email = String(syz_body.email || '').trim().toLowerCase();
        const syz_passwordText = String(syz_body.password || '');
        const syz_nickname = String(syz_body.nickname || (syz_body.data && syz_body.data.nickname) || '');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(syz_email)) {
            syz_response.syz_fail(syz_res, 400, '邮箱格式不正确');
            return;
        }
        if (syz_passwordText.length < 6) {
            syz_response.syz_fail(syz_res, 400, '密码至少 6 位');
            return;
        }
        const syz_existing = await syz_userModel.syz_findByEmail(syz_email);
        if (syz_existing) {
            syz_response.syz_fail(syz_res, 400, '该邮箱已注册');
            return;
        }
        const syz_user = await syz_userModel.syz_create({
            email: syz_email,
            password: syz_password.syz_hashPassword(syz_passwordText),
            nickname: syz_nickname || syz_email.split('@')[0],
            role: 'user'
        });
        syz_response.syz_created(syz_res, syz_loginData(syz_user), '注册成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：邮箱密码登录并返回 token
async function syz_login(syz_req, syz_res, syz_next) {
    try {
        const syz_body = syz_req.body || {};
        const syz_email = String(syz_body.email || '').trim().toLowerCase();
        const syz_passwordText = String(syz_body.password || '');
        const syz_user = await syz_userModel.syz_findByEmail(syz_email);
        if (!syz_user || !syz_password.syz_checkPassword(syz_passwordText, syz_user.password)) {
            syz_response.syz_fail(syz_res, 400, '邮箱或密码不正确');
            return;
        }
        syz_response.syz_ok(syz_res, syz_loginData(syz_user), '登录成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：返回当前 token 对应的用户资料
async function syz_profile(syz_req, syz_res, syz_next) {
    try {
        if (!syz_req.syz_auth) {
            syz_response.syz_fail(syz_res, 401, '请先登录');
            return;
        }
        const syz_user = await syz_userModel.syz_findById(syz_req.syz_auth.uid);
        if (!syz_user) {
            syz_response.syz_fail(syz_res, 404, '用户不存在');
            return;
        }
        syz_response.syz_ok(syz_res, syz_user);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：按 id 查询用户公开资料
async function syz_detail(syz_req, syz_res, syz_next) {
    try {
        const syz_user = await syz_userModel.syz_findById(syz_req.params.id);
        if (!syz_user) {
            syz_response.syz_fail(syz_res, 404, '用户不存在');
            return;
        }
        syz_response.syz_ok(syz_res, syz_user);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

module.exports = {
    syz_register,
    syz_login,
    syz_profile,
    syz_detail
};
