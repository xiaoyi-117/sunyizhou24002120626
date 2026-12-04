// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：商家数据模型，负责 syz_merchant 表的查询与增删改
// ============================================================

const syz_pool = require('./syz_db');

const syz_FIELDS = 'syz_id AS id, syz_name AS name, syz_category AS category, syz_city AS city, ' +
    'syz_rating AS rating, syz_monthly_sales AS monthly_sales, syz_delivery_fee AS delivery_fee, ' +
    'syz_min_order AS min_order, syz_delivery_time AS delivery_time, syz_banner AS banner, ' +
    'syz_intro AS intro, syz_status AS status, syz_created_at AS created_at';

const syz_COLUMNS = {
    name: 'syz_name',
    category: 'syz_category',
    city: 'syz_city',
    rating: 'syz_rating',
    monthly_sales: 'syz_monthly_sales',
    delivery_fee: 'syz_delivery_fee',
    min_order: 'syz_min_order',
    delivery_time: 'syz_delivery_time',
    banner: 'syz_banner',
    intro: 'syz_intro',
    status: 'syz_status'
};

// 函数功能：根据查询条件生成 WHERE 子句与参数
function syz_buildWhere(syz_query) {
    const syz_where = [];
    const syz_params = [];
    if (syz_query.category) {
        syz_where.push('syz_category = ?');
        syz_params.push(syz_query.category);
    }
    if (syz_query.city) {
        syz_where.push('syz_city = ?');
        syz_params.push(syz_query.city);
    }
    if (syz_query.status) {
        syz_where.push('syz_status = ?');
        syz_params.push(syz_query.status);
    }
    if (syz_query.keyword) {
        const syz_like = '%' + syz_query.keyword + '%';
        syz_where.push('(syz_name LIKE ? OR syz_intro LIKE ? OR syz_category LIKE ?)');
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
        rating_desc: 'syz_rating DESC',
        monthly_sales_desc: 'syz_monthly_sales DESC',
        delivery_time_asc: 'syz_delivery_time ASC',
        delivery_fee_asc: 'syz_delivery_fee ASC',
        id_asc: 'syz_id ASC',
        id_desc: 'syz_id DESC'
    };
    return syz_map[syz_sort] || 'syz_id ASC';
}

// 函数功能：分页查询商家列表
async function syz_list(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const syz_limit = Math.min(Math.max(Number(syz_query.limit) || 100, 1), 1000);
    const syz_offset = Math.max(Number(syz_query.offset) || 0, 0);
    const syz_sql = 'SELECT ' + syz_FIELDS + ' FROM syz_merchant' + syz_filter.sql +
        ' ORDER BY ' + syz_orderBy(syz_query.sort) + ' LIMIT ' + syz_limit + ' OFFSET ' + syz_offset;
    const [syz_rows] = await syz_pool.query(syz_sql, syz_filter.params);
    return syz_rows;
}

// 函数功能：统计符合条件的商家总数
async function syz_count(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const [syz_rows] = await syz_pool.query('SELECT COUNT(*) AS total FROM syz_merchant' + syz_filter.sql, syz_filter.params);
    return syz_rows[0].total;
}

// 函数功能：按 id 查询单个商家
async function syz_findById(syz_id) {
    const [syz_rows] = await syz_pool.query('SELECT ' + syz_FIELDS + ' FROM syz_merchant WHERE syz_id = ?', [syz_id]);
    return syz_rows[0] || null;
}

// 函数功能：新增商家并返回新记录
async function syz_create(syz_data) {
    const [syz_result] = await syz_pool.query(
        'INSERT INTO syz_merchant ' +
        '(syz_name, syz_category, syz_city, syz_rating, syz_monthly_sales, syz_delivery_fee, syz_min_order, ' +
        'syz_delivery_time, syz_banner, syz_intro, syz_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
            syz_data.name || '新商家',
            syz_data.category || '快餐',
            syz_data.city || '大连',
            Number(syz_data.rating) || 4.8,
            Number(syz_data.monthly_sales) || 0,
            Number(syz_data.delivery_fee) || 0,
            Number(syz_data.min_order) || 0,
            Number(syz_data.delivery_time) || 30,
            syz_data.banner || 'images/shops/shop-01.jpg',
            syz_data.intro || '',
            syz_data.status || 'open'
        ]
    );
    return syz_findById(syz_result.insertId);
}

// 函数功能：按 id 修改商家并返回修改后的记录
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
    await syz_pool.query('UPDATE syz_merchant SET ' + syz_sets.join(', ') + ' WHERE syz_id = ?', syz_params);
    return syz_findById(syz_id);
}

// 函数功能：按 id 删除商家，返回受影响行数
async function syz_remove(syz_id) {
    const [syz_result] = await syz_pool.query('DELETE FROM syz_merchant WHERE syz_id = ?', [syz_id]);
    return syz_result.affectedRows;
}

module.exports = {
    syz_list,
    syz_count,
    syz_findById,
    syz_create,
    syz_update,
    syz_remove
};
