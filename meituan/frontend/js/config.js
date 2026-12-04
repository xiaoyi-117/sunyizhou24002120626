// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：全站配置（Express 接口基地址、本地存储键名）

// 函数功能：判断当前页面是否通过 file:// 直接打开
const syz_isFile = location.protocol === 'file:';

const syz_CONFIG = {
    // 后端接口基地址：正常由 Express 托管时走同源 /api；
    // 若直接双击打开 HTML（file://），则回退到本地 8626 端口
    syz_apiUrl: syz_isFile ? 'http://localhost:8626/api' : '/api',
    // localStorage 键名
    syz_tokenKey: 'syz_token',
    syz_userKey: 'syz_user',
    syz_roleKey: 'syz_role'
};
