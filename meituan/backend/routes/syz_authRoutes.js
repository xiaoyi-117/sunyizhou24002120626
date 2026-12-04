// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：注册、登录、用户资料路由
// ============================================================

const syz_express = require('express');
const syz_router = syz_express.Router();
const syz_authRouter = syz_express.Router();
const syz_controller = require('../controllers/syz_authController');

syz_authRouter.post('/register', syz_controller.syz_register);
syz_authRouter.post('/login', syz_controller.syz_login);
syz_authRouter.get('/profile', syz_controller.syz_profile);

syz_router.use('/auth', syz_authRouter);
syz_router.get('/users/:id', syz_controller.syz_detail);

module.exports = syz_router;
