// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：Express 入口，托管 frontend/ 静态资源并提供 /api 接口，端口 8626
// ============================================================

const syz_path = require('path');
const syz_express = require('express');
const syz_cors = require('cors');
const syz_auth = require('./middleware/syz_auth');
const syz_response = require('./utils/syz_response');
const syz_merchantRoutes = require('./routes/syz_merchantRoutes');
const syz_dishRoutes = require('./routes/syz_dishRoutes');
const syz_orderRoutes = require('./routes/syz_orderRoutes');
const syz_authRoutes = require('./routes/syz_authRoutes');
const syz_apiRoutes = require('./routes/syz_apiRoutes');

const syz_app = syz_express();
const syz_PORT = 8626;

syz_app.use(syz_cors());
syz_app.use(syz_express.json({ limit: '1mb' }));
syz_app.use(syz_auth.syz_optionalAuth);

syz_app.use(syz_express.static(syz_path.join(__dirname, '..', 'frontend')));

syz_app.get('/api/health', function (syz_req, syz_res) {
    syz_response.syz_ok(syz_res, {
        port: syz_PORT,
        mode: 'express-mysql',
        time: new Date().toISOString()
    });
});

syz_app.use('/api/merchants', syz_merchantRoutes);
syz_app.use('/api/dishes', syz_dishRoutes);
syz_app.use('/api/orders', syz_orderRoutes);
syz_app.use('/api', syz_authRoutes);
syz_app.use('/api', syz_apiRoutes);

syz_app.use(function (syz_req, syz_res) {
    syz_response.syz_fail(syz_res, 404, '接口或页面不存在：' + syz_req.originalUrl);
});

syz_app.use(function (syz_err, syz_req, syz_res, syz_next) {
    console.error('[后端异常]', syz_req.method, syz_req.originalUrl, syz_err);
    if (syz_err && syz_err.code === 'ER_DUP_ENTRY') {
        syz_response.syz_fail(syz_res, 400, '数据已存在，请勿重复提交');
        return;
    }
    if (syz_err && syz_err.code === 'ER_NO_REFERENCED_ROW_2') {
        syz_response.syz_fail(syz_res, 400, '关联的商家或菜品不存在');
        return;
    }
    syz_response.syz_fail(syz_res, 500, '服务器错误：' + (syz_err.message || '未知错误'));
});

syz_app.listen(syz_PORT, '0.0.0.0', function () {
    console.log('[后端] Express + MySQL 已启动：http://localhost:' + syz_PORT);
    console.log('[后端] 健康检查：http://localhost:' + syz_PORT + '/api/health');
    console.log('[后端] 前台首页：http://localhost:' + syz_PORT + '/index.html');
    console.log('[后端] 管理员：admin@demo.com / admin123');
});
