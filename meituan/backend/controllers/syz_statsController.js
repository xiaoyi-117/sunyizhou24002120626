// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：后台统计数据接口控制器
// ============================================================

const syz_merchantModel = require('../models/syz_merchantModel');
const syz_dishModel = require('../models/syz_dishModel');
const syz_orderModel = require('../models/syz_orderModel');
const syz_response = require('../utils/syz_response');

// 函数功能：返回菜品分类统计
async function syz_category(syz_req, syz_res, syz_next) {
    try {
        const syz_rows = await syz_dishModel.syz_statsCategory();
        syz_response.syz_ok(syz_res, syz_rows);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：返回近 7 天订单统计，并补齐没有订单的日期
async function syz_daily(syz_req, syz_res, syz_next) {
    try {
        const syz_rows = await syz_orderModel.syz_statsDaily();
        const syz_map = {};
        syz_rows.forEach(function (syz_row) {
            syz_map[syz_row.day] = syz_row;
        });
        const syz_days = [];
        for (let syz_i = 6; syz_i >= 0; syz_i--) {
            const syz_date = new Date();
            syz_date.setDate(syz_date.getDate() - syz_i);
            const syz_day = String(syz_date.getMonth() + 1).padStart(2, '0') + '-' +
                String(syz_date.getDate()).padStart(2, '0');
            const syz_row = syz_map[syz_day];
            syz_days.push({
                day: syz_day,
                orders: syz_row ? Number(syz_row.orders) : 0,
                amount: syz_row ? Number(syz_row.amount) : 0
            });
        }
        syz_response.syz_ok(syz_res, syz_days);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

// 函数功能：返回后台首页汇总数据
async function syz_summary(syz_req, syz_res, syz_next) {
    try {
        const syz_merchantTotal = await syz_merchantModel.syz_count({});
        const syz_dishTotal = await syz_dishModel.syz_count({});
        const syz_order = await syz_orderModel.syz_summary();
        syz_response.syz_ok(syz_res, {
            merchants: syz_merchantTotal,
            dishes: syz_dishTotal,
            orders: Number(syz_order.orders),
            revenue: Number(syz_order.revenue)
        });
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

module.exports = {
    syz_category,
    syz_daily,
    syz_summary
};
