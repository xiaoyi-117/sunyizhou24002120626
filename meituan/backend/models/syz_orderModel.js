// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：订单数据模型，负责 syz_order 表的查询与增删改
// ============================================================

const syz_pool = require('./syz_db');

const syz_FIELDS = 'o.syz_id AS id, o.syz_user_id AS user_id, o.syz_merchant_id AS merchant_id, ' +
    'o.syz_dish_id AS dish_id, o.syz_qty AS qty, o.syz_amount AS amount, o.syz_address AS address, ' +
    'o.syz_status AS status, o.syz_created_at AS created_at, m.syz_name AS merchant_name, ' +
    'd.syz_name AS dish_name, d.syz_price AS dish_price';

const syz_JOIN = ' FROM syz_order o LEFT JOIN syz_merchant m ON m.syz_id = o.syz_merchant_id ' +
    'LEFT JOIN syz_dish d ON d.syz_id = o.syz_dish_id';

const syz_COLUMNS = {
    user_id: 'syz_user_id',
    merchant_id: 'syz_merchant_id',
    dish_id: 'syz_dish_id',
    qty: 'syz_qty',
    amount: 'syz_amount',
    address: 'syz_address',
    status: 'syz_status'
};

// 函数功能：根据查询条件生成 WHERE 子句与参数
function syz_buildWhere(syz_query) {
    const syz_where = [];
    const syz_params = [];
    if (syz_query.userId) {
        syz_where.push('o.syz_user_id = ?');
        syz_params.push(syz_query.userId);
    }
    if (syz_query.merchantId) {
        syz_where.push('o.syz_merchant_id = ?');
        syz_params.push(syz_query.merchantId);
    }
    if (syz_query.status) {
        syz_where.push('o.syz_status = ?');
        syz_params.push(syz_query.status);
    }
    if (syz_query.keyword) {
        const syz_like = '%' + syz_query.keyword + '%';
        syz_where.push('(m.syz_name LIKE ? OR d.syz_name LIKE ? OR o.syz_address LIKE ?)');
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
        created_at_desc: 'o.syz_created_at DESC',
        created_at_asc: 'o.syz_created_at ASC',
        amount_desc: 'o.syz_amount DESC',
        id_desc: 'o.syz_id DESC',
        id_asc: 'o.syz_id ASC'
    };
    return syz_map[syz_sort] || 'o.syz_created_at DESC';
}

// 函数功能：分页查询订单列表
async function syz_list(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const syz_limit = Math.min(Math.max(Number(syz_query.limit) || 100, 1), 1000);
    const syz_offset = Math.max(Number(syz_query.offset) || 0, 0);
    const syz_sql = 'SELECT ' + syz_FIELDS + syz_JOIN + syz_filter.sql +
        ' ORDER BY ' + syz_orderBy(syz_query.sort) + ' LIMIT ' + syz_limit + ' OFFSET ' + syz_offset;
    const [syz_rows] = await syz_pool.query(syz_sql, syz_filter.params);
    return syz_rows;
}

// 函数功能：统计符合条件的订单总数
async function syz_count(syz_query) {
    const syz_filter = syz_buildWhere(syz_query);
    const [syz_rows] = await syz_pool.query(
        'SELECT COUNT(*) AS total FROM syz_order o ' +
        'LEFT JOIN syz_merchant m ON m.syz_id = o.syz_merchant_id ' +
        'LEFT JOIN syz_dish d ON d.syz_id = o.syz_dish_id' + syz_filter.sql,
        syz_filter.params
    );
    return syz_rows[0].total;
}

// 函数功能：按 id 查询单个订单
async function syz_findById(syz_id) {
    const [syz_rows] = await syz_pool.query('SELECT ' + syz_FIELDS + syz_JOIN + ' WHERE o.syz_id = ?', [syz_id]);
    return syz_rows[0] || null;
}

// 函数功能：新增订单并返回新记录
async function syz_create(syz_data) {
    const [syz_result] = await syz_pool.query(
        'INSERT INTO syz_order ' +
        '(syz_user_id, syz_merchant_id, syz_dish_id, syz_qty, syz_amount, syz_address, syz_status) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
            syz_data.user_id ? Number(syz_data.user_id) : null,
            Number(syz_data.merchant_id) || 1,
            Number(syz_data.dish_id) || 1,
            Number(syz_data.qty) || 1,
            Number(syz_data.amount) || 0,
            syz_data.address || '大连东软信息学院',
            syz_data.status || 'pending'
        ]
    );
    return syz_findById(syz_result.insertId);
}

// 函数功能：按 id 修改订单并返回修改后的记录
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
    await syz_pool.query('UPDATE syz_order SET ' + syz_sets.join(', ') + ' WHERE syz_id = ?', syz_params);
    return syz_findById(syz_id);
}

// 函数功能：按 id 删除订单，返回受影响行数
async function syz_remove(syz_id) {
    const [syz_result] = await syz_pool.query('DELETE FROM syz_order WHERE syz_id = ?', [syz_id]);
    return syz_result.affectedRows;
}

// 函数功能：按天统计近 7 天订单量与金额
async function syz_statsDaily() {
    const [syz_rows] = await syz_pool.query(
        'SELECT DATE_FORMAT(syz_created_at, "%m-%d") AS day, COUNT(*) AS orders, ' +
        'COALESCE(SUM(syz_amount), 0) AS amount FROM syz_order ' +
        'WHERE syz_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) ' +
        'GROUP BY DATE(syz_created_at) ORDER BY DATE(syz_created_at)'
    );
    return syz_rows;
}

// 函数功能：统计订单总数与累计金额
async function syz_summary() {
    const [syz_rows] = await syz_pool.query(
        'SELECT COUNT(*) AS orders, COALESCE(SUM(syz_amount), 0) AS revenue FROM syz_order'
    );
    return syz_rows[0];
}

module.exports = {
    syz_list,
    syz_count,
    syz_findById,
    syz_create,
    syz_update,
    syz_remove,
    syz_statsDaily,
    syz_summary
};
