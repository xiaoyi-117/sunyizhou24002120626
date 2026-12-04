// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：把数据库联表查询结果整理成前端需要的嵌套对象
// ============================================================

// 函数功能：整理菜品行，按需附加 syz_merchant 商家对象
function syz_shapeDish(syz_row, syz_withMerchant) {
    const syz_dish = Object.assign({}, syz_row);
    const syz_shop = {
        id: syz_dish.shop_id,
        name: syz_dish.shop_name,
        category: syz_dish.shop_category,
        city: syz_dish.shop_city,
        rating: syz_dish.shop_rating,
        monthly_sales: syz_dish.shop_monthly_sales,
        delivery_fee: syz_dish.shop_delivery_fee,
        min_order: syz_dish.shop_min_order,
        delivery_time: syz_dish.shop_delivery_time,
        banner: syz_dish.shop_banner,
        intro: syz_dish.shop_intro,
        status: syz_dish.shop_status
    };
    Object.keys(syz_dish).forEach(function (syz_key) {
        if (syz_key.indexOf('shop_') === 0) {
            delete syz_dish[syz_key];
        }
    });
    if (syz_withMerchant) {
        syz_dish.syz_merchant = syz_shop;
    }
    return syz_dish;
}

// 函数功能：整理订单行，按需附加 syz_merchant 与 syz_dish 对象
function syz_shapeOrder(syz_row, syz_withRelations) {
    const syz_order = Object.assign({}, syz_row);
    const syz_shop = {
        id: syz_order.merchant_id,
        name: syz_order.merchant_name
    };
    const syz_dish = {
        id: syz_order.dish_id,
        name: syz_order.dish_name,
        price: syz_order.dish_price
    };
    delete syz_order.merchant_name;
    delete syz_order.dish_name;
    delete syz_order.dish_price;
    if (syz_withRelations) {
        syz_order.syz_merchant = syz_shop;
        syz_order.syz_dish = syz_dish;
    }
    return syz_order;
}

module.exports = {
    syz_shapeDish,
    syz_shapeOrder
};
