// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：登录页（canvas 图形验证码、表单校验、登录态保存与跳转）
// ============================================================

// 函数功能：校验登录表单，返回 true 表示可以提交
function syz_checkForm() {
    const syz_email = document.getElementById('syz_email').value.trim();
    const syz_password = document.getElementById('syz_password').value;
    const syz_input = document.getElementById('syz_captchaInput').value.trim().toUpperCase();
    let syz_ok = true;

    document.getElementById('syz_emailError').textContent = '';
    document.getElementById('syz_passwordError').textContent = '';
    document.getElementById('syz_captchaError').textContent = '';

    if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(syz_email)) {
        document.getElementById('syz_emailError').textContent = '请输入正确的邮箱地址';
        syz_ok = false;
    }
    if (syz_password.length < 6) {
        document.getElementById('syz_passwordError').textContent = '密码至少 6 位';
        syz_ok = false;
    }
    if (syz_input !== syz_captchaCode.toUpperCase()) {
        document.getElementById('syz_captchaError').textContent = '验证码不正确，请重新输入';
        syz_ok = false;
    }
    return syz_ok;
}

// 函数功能：提交登录请求，登录成功后读取角色并跳转到目标页面
async function syz_doLogin(syz_event) {
    syz_event.preventDefault();
    if (!syz_checkForm()) {
        return;
    }
    const syz_btn = document.getElementById('syz_loginBtn');
    syz_btn.disabled = true;
    syz_btn.textContent = '登录中…';

    const syz_res = await syz_authRequest('/login', {
        email: document.getElementById('syz_email').value.trim(),
        password: document.getElementById('syz_password').value
    });

    if (syz_res.code !== 0 || !syz_res.data || !syz_res.data.access_token) {
        syz_btn.disabled = false;
        syz_btn.textContent = '登录';
        syz_toast(syz_res.message || '邮箱或密码不正确');
        syz_drawCaptcha('syz_captcha');
        document.getElementById('syz_captchaInput').value = '';
        return;
    }

    const syz_token = syz_res.data.access_token;
    const syz_user = syz_res.data.user;
    const syz_role = syz_user.role || 'user';
    syz_setSession(syz_token, syz_user, syz_role);
    console.log('[登录成功] 角色：', syz_role);

    syz_btn.textContent = '登录成功';
    const syz_back = syz_query('redirect');
    setTimeout(function () {
        location.href = syz_back ? decodeURIComponent(syz_back) : 'index.html';
    }, 500);
}

document.getElementById('syz_captcha').addEventListener('click', function () {
    syz_drawCaptcha('syz_captcha');
});
document.getElementById('syz_loginForm').addEventListener('submit', syz_doLogin);
syz_drawCaptcha('syz_captcha');
