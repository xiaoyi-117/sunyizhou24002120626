// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：订单接口控制器
// ============================================================

const syz_orderModel = require('../models/syz_orderModel');
const syz_response = require('../utils/syz_response');
const syz_shape = require('../utils/syz_shape');

// 函数功能：整理订单查询参数
function syz_queryOf(syz_req) {
    return {
        userId: syz_req.query.userId,
        merchantId: syz_req.query.merchantId,
        status: syz_req.query.status,
        keyword: syz_req.query.keyword,
        sort: syz_req.query.sort,
        limit: syz_req.query.limit,
        offset: syz_req.query.offset
    };
}

// 函数功能：分页查询订单列表，可按需附带商家与菜品
async function syz_list(syz_req, syz_res, syz_next) {
    try {
        const syz_query = syz_queryOf(syz_req);
        const syz_withRelations = syz_req.query.withRelations === '1';
        const syz_rows = await syz_orderModel.syz_list(syz_query);
        const syz_total = await syz_orderModel.syz_count(syz_query);
        syz_response.syz_setTotal(syz_res, syz_total, Number(syz_req.query.offset) || 0, Number(syz_req.query.limit) || 100);
        syz_response.syz_ok(syz_res, syz_rows.map(function (syz_row) {
            return syz_shape.syz_shapeOrder(syz_row, syz_withRelations);
        }));
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：查询单个订单详情
async function syz_detail(syz_req, syz_res, syz_next) {
    try {
        const syz_row = await syz_orderModel.syz_findById(syz_req.params.id);
        if (!syz_row) {
            syz_response.syz_fail(syz_res, 404, '订单不存在');
            return;
        }
        syz_response.syz_ok(syz_res, syz_shape.syz_shapeOrder(syz_row, true));
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：新增订单，登录用户优先使用 token 中的用户 id
async function syz_create(syz_req, syz_res, syz_next) {
    try {
        const syz_body = Object.assign({}, syz_req.body || {});
        if (syz_req.syz_auth) {
            syz_body.user_id = syz_req.syz_auth.uid;
        } else if (!Number(syz_body.user_id)) {
            syz_body.user_id = null;
        }
        const syz_row = await syz_orderModel.syz_create(syz_body);
        syz_response.syz_created(syz_res, syz_shape.syz_shapeOrder(syz_row, true), '下单成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：修改订单状态或配送信息
async function syz_update(syz_req, syz_res, syz_next) {
    try {
        const syz_old = await syz_orderModel.syz_findById(syz_req.params.id);
        if (!syz_old) {
            syz_response.syz_fail(syz_res, 404, '订单不存在');
            return;
        }
        const syz_row = await syz_orderModel.syz_update(syz_req.params.id, syz_req.body || {});
        syz_response.syz_ok(syz_res, syz_shape.syz_shapeOrder(syz_row, true), '修改成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：删除订单
async function syz_remove(syz_req, syz_res, syz_next) {
    try {
        const syz_affected = await syz_orderModel.syz_remove(syz_req.params.id);
        if (!syz_affected) {
            syz_response.syz_fail(syz_res, 404, '订单不存在');
            return;
        }
        syz_response.syz_ok(syz_res, { id: Number(syz_req.params.id) }, '删除成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

module.exports = {
    syz_list,
    syz_detail,
    syz_create,
    syz_update,
    syz_remove
};
