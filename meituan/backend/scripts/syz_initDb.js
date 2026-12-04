// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：读取 syz_database.md 中的完整 SQL，重建 MySQL 数据库并校验数据量
// ============================================================

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// 函数功能：从 syz_database.md 中提取 ```sql 代码块
function syz_extractSql(syz_text) {
    const syz_start = syz_text.indexOf('```sql');
    const syz_end = syz_text.indexOf('```', syz_start + 6);
    if (syz_start < 0 || syz_end < 0) {
        throw new Error('syz_database.md 中没有找到 sql 代码块');
    }
    return syz_text.slice(syz_start + 6, syz_end).trim();
}

// 函数功能：执行建库建表 SQL 并输出每张表的行数
async function syz_main() {
    const syz_md = fs.readFileSync(path.join(__dirname, '..', 'syz_database.md'), 'utf8');
    const syz_sql = syz_extractSql(syz_md);
    const syz_conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: 3306,
        multipleStatements: true,
        allowPublicKeyRetrieval: true
    });
    await syz_conn.query(syz_sql);
    const syz_tables = ['syz_user', 'syz_merchant', 'syz_dish', 'syz_order'];
    for (const syz_table of syz_tables) {
        const [syz_rows] = await syz_conn.query('SELECT COUNT(*) AS total FROM ' + syz_table);
        console.log(syz_table + ': ' + syz_rows[0].total + ' 条');
    }
    await syz_conn.end();
    console.log('数据库重建完成：' + process.env.DB_NAME);
}

syz_main().catch(function (syz_err) {
    console.error('数据库重建失败：', syz_err.message);
    process.exit(1);
});
