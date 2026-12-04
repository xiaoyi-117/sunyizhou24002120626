// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：MySQL 连接池，统一从 backend/.env 读取数据库凭据
// ============================================================

const syz_path = require('path');
const syz_dotenv = require('dotenv');
const syz_mysql = require('mysql2/promise');

syz_dotenv.config({ path: syz_path.join(__dirname, '..', '.env') });

const syz_pool = syz_mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    decimalNumbers: true,
    allowPublicKeyRetrieval: true
});

module.exports = syz_pool;
