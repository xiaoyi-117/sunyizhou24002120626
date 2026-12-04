// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：统计与 AI 接口路由
// ============================================================

const syz_express = require('express');
const syz_router = syz_express.Router();
const syz_statsController = require('../controllers/syz_statsController');
const syz_aiController = require('../controllers/syz_aiController');
const syz_auth = require('../middleware/syz_auth');

syz_router.get('/stats/category', syz_auth.syz_requireAdmin, syz_statsController.syz_category);
syz_router.get('/stats/daily', syz_auth.syz_requireAdmin, syz_statsController.syz_daily);
syz_router.get('/stats/summary', syz_auth.syz_requireAdmin, syz_statsController.syz_summary);
syz_router.post('/ai/pick', syz_aiController.syz_pick);

module.exports = syz_router;
