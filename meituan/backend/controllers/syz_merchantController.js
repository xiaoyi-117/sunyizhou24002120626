// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：商家接口控制器
// ============================================================

const syz_merchantModel = require('../models/syz_merchantModel');
const syz_response = require('../utils/syz_response');

// 函数功能：分页查询商家列表
async function syz_list(syz_req, syz_res, syz_next) {
    try {
        const syz_query = {
            category: syz_req.query.category,
            city: syz_req.query.city,
            status: syz_req.query.status,
            keyword: syz_req.query.keyword,
            sort: syz_req.query.sort,
            limit: syz_req.query.limit,
            offset: syz_req.query.offset
        };
        const syz_rows = await syz_merchantModel.syz_list(syz_query);
        const syz_total = await syz_merchantModel.syz_count(syz_query);
        syz_response.syz_setTotal(syz_res, syz_total, Number(syz_req.query.offset) || 0, Number(syz_req.query.limit) || 100);
        syz_response.syz_ok(syz_res, syz_rows);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：查询单个商家详情
async function syz_detail(syz_req, syz_res, syz_next) {
    try {
        const syz_row = await syz_merchantModel.syz_findById(syz_req.params.id);
        if (!syz_row) {
            syz_response.syz_fail(syz_res, 404, '商家不存在');
            return;
        }
        syz_response.syz_ok(syz_res, syz_row);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：新增商家
async function syz_create(syz_req, syz_res, syz_next) {
    try {
        const syz_row = await syz_merchantModel.syz_create(syz_req.body || {});
        syz_response.syz_created(syz_res, syz_row);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：修改商家
async function syz_update(syz_req, syz_res, syz_next) {
    try {
        const syz_old = await syz_merchantModel.syz_findById(syz_req.params.id);
        if (!syz_old) {
            syz_response.syz_fail(syz_res, 404, '商家不存在');
            return;
        }
        const syz_row = await syz_merchantModel.syz_update(syz_req.params.id, syz_req.body || {});
        syz_response.syz_ok(syz_res, syz_row, '修改成功');
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：删除商家
async function syz_remove(syz_req, syz_res, syz_next) {
    try {
        const syz_affected = await syz_merchantModel.syz_remove(syz_req.params.id);
        if (!syz_affected) {
            syz_response.syz_fail(syz_res, 404, '商家不存在');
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
