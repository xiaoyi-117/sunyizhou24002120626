// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：商家相关路由
// ============================================================

const syz_express = require('express');
const syz_router = syz_express.Router();
const syz_controller = require('../controllers/syz_merchantController');
const syz_dishController = require('../controllers/syz_dishController');
const syz_auth = require('../middleware/syz_auth');

syz_router.get('/', syz_controller.syz_list);
syz_router.get('/:id', syz_controller.syz_detail);
syz_router.get('/:id/dishes', syz_dishController.syz_listByMerchant);
syz_router.post('/', syz_auth.syz_requireAdmin, syz_controller.syz_create);
syz_router.patch('/:id', syz_auth.syz_requireAdmin, syz_controller.syz_update);
syz_router.delete('/:id', syz_auth.syz_requireAdmin, syz_controller.syz_remove);

module.exports = syz_router;
