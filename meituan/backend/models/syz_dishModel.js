// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：菜品数据模型，负责 syz_dish 表的查询与增删改
// ============================================================

const syz_pool = require('./syz_db');

const syz_FIELDS = 'd.syz_id AS id, d.syz_merchant_id AS merchant_id, d.syz_name AS name, ' +
    'd.syz_category AS category, d.syz_price AS price, d.syz_origin_price AS origin_price, ' +
    'd.syz_image AS image, d.syz_intro AS intro, d.syz_sales AS sales, d.syz_status AS status, ' +
    'd.syz_created_at AS created_at, m.syz_id AS shop_id, m.syz_name AS shop_name, ' +
    'm.syz_category AS shop_category, m.syz_city AS shop_city, m.syz_rating AS shop_rating, ' +
    'm.syz_monthly_sales AS shop_monthly_sales, m.syz_delivery_fee AS shop_delivery_fee, ' +
    'm.syz_min_order AS shop_min_order, m.syz_delivery_time AS shop_delivery_time, ' +
    'm.syz_banner AS shop_banner, m.syz_intro AS shop_intro, m.syz_status AS shop_status';

const syz_JOIN = ' FROM syz_dish d LEFT JOIN syz_merchant m ON m.syz_id = d.syz_merchant_id';

const syz_COLUMNS = {
    merchant_id: 'syz_merchant_id',
    name: 'syz_name',
    category: 'syz_category',
    price: 'syz_price',
    origin_price: 'syz_origin_price',
    image: 'syz_image',
    intro: 'syz_intro',
    sales: 'syz_sales',
    status: 'syz_status'
};

// 函数功能：根据查询条件生成 WHERE 子句与参数
function syz_buildWhere(syz_query) {
    const syz_where = [];
    const syz_params = [];
    if (syz_query.merchantId) {
        syz_where.push('d.syz_merchant_id = ?');
        syz_params.push(syz_query.merchantId);
    }
    if (syz_query.status) {
        syz_where.push('d.syz_status = ?');
        syz_params.push(syz_query.status);
    }
    if (syz_query.category) {
        syz_where.push('d.syz_category = ?');
        syz_params.push(syz_query.category);
    }
    if (syz_query.keyword) {
        const syz_like = '%' + syz_query.keyword + '%';
        syz_where.push('(d.syz_name LIKE ? OR d.syz_intro LIKE ? OR d.syz_category LIKE ?)');
        syz_params.push(syz_like, syz_like, syz_like);
    }
    return {
        sql: syz_where.length ? ' WHERE ' + syz_where.join(' AND ') : '',
        params: syz_params
    };
}

// 函数功能：把排序参数转成安全的 SQL 排序子句
function syz_orderBy(syz_sort) {
    const syz_map = {
        sales_desc: 'd.syz_sales DESC',
        price_asc: 'd.syz_price ASC',
        price_desc: 'd.syz_price DESC',
        id_asc: 'd.syz_id ASC',
        id_desc: 'd.syz_id DESC'
    };
    return syz_map[syz_sort] || 'd.syz_id ASC';
}

// 函数功能：分页查询菜品列表
async function syz_list(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const syz_limit = Math.min(Math.max(Number(syz_query.limit) || 100, 1), 1000);
    const syz_offset = Math.max(Number(syz_query.offset) || 0, 0);
    const syz_sql = 'SELECT ' + syz_FIELDS + syz_JOIN + syz_filter.sql +
        ' ORDER BY ' + syz_orderBy(syz_query.sort) + ' LIMIT ' + syz_limit + ' OFFSET ' + syz_offset;
    const [syz_rows] = await syz_pool.query(syz_sql, syz_filter.params);
    return syz_rows;
}

// 函数功能：统计符合条件的菜品总数
async function syz_count(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const [syz_rows] = await syz_pool.query('SELECT COUNT(*) AS total FROM syz_dish d' + syz_filter.sql, syz_filter.params);
    return syz_rows[0].total;
}

// 函数功能：按 id 查询单个菜品
async function syz_findById(syz_id) {
    const [syz_rows] = await syz_pool.query('SELECT ' + syz_FIELDS + syz_JOIN + ' WHERE d.syz_id = ?', [syz_id]);
    return syz_rows[0] || null;
}

// 函数功能：新增菜品并返回新记录
async function syz_create(syz_data) {
    const [syz_result] = await syz_pool.query(
        'INSERT INTO syz_dish ' +
        '(syz_merchant_id, syz_name, syz_category, syz_price, syz_origin_price, syz_image, syz_intro, syz_sales, syz_status) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
            Number(syz_data.merchant_id) || 1,
            syz_data.name || '新菜品',
            syz_data.category || '快餐',
            Number(syz_data.price) || 0,
            syz_data.origin_price === null || syz_data.origin_price === undefined || syz_data.origin_price === ''
                ? null : Number(syz_data.origin_price),
            syz_data.image || 'images/dishes/dish-01.jpg',
            syz_data.intro || '',
            Number(syz_data.sales) || 0,
            syz_data.status || 'on'
        ]
    );
    return syz_findById(syz_result.insertId);
}

// 函数功能：按 id 修改菜品并返回修改后的记录
async function syz_update(syz_id, syz_data) {
    const syz_sets = [];
    const syz_params = [];
    Object.keys(syz_COLUMNS).forEach(function (syz_key) {
        if (Object.prototype.hasOwnProperty.call(syz_data, syz_key)) {
            syz_sets.push(syz_COLUMNS[syz_key] + ' = ?');
            syz_params.push(syz_data[syz_key]);
        }
    });
    if (!syz_sets.length) {
        return syz_findById(syz_id);
    }
    syz_params.push(syz_id);
    await syz_pool.query('UPDATE syz_dish SET ' + syz_sets.join(', ') + ' WHERE syz_id = ?', syz_params);
    return syz_findById(syz_id);
}

// 函数功能：按 id 删除菜品，返回受影响行数
async function syz_remove(syz_id) {
    const [syz_result] = await syz_pool.query('DELETE FROM syz_dish WHERE syz_id = ?', [syz_id]);
    return syz_result.affectedRows;
}

// 函数功能：按菜品分类统计数量
async function syz_statsCategory() {
    const [syz_rows] = await syz_pool.query(
        'SELECT syz_category AS name, COUNT(*) AS total FROM syz_dish GROUP BY syz_category ORDER BY total DESC'
    );
    return syz_rows;
}

module.exports = {
    syz_list,
    syz_count,
    syz_findById,
    syz_create,
    syz_update,
    syz_remove,
    syz_statsCategory
};
