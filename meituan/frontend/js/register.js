// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：注册页（表单校验、图形验证码、邮箱注册）
// ============================================================

// 函数功能：校验注册表单，返回 true 表示可以提交
function syz_checkForm() {
    const syz_email = document.getElementById('syz_email').value.trim();
    const syz_nickname = document.getElementById('syz_nickname').value.trim();
    const syz_password = document.getElementById('syz_password').value;
    const syz_password2 = document.getElementById('syz_password2').value;
    const syz_input = document.getElementById('syz_captchaInput').value.trim().toUpperCase();
    let syz_ok = true;

    ['syz_emailError', 'syz_nicknameError', 'syz_passwordError', 'syz_password2Error', 'syz_captchaError']
        .forEach(function (syz_id) {
            document.getElementById(syz_id).textContent = '';
        });

    if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(syz_email)) {
        document.getElementById('syz_emailError').textContent = '请输入正确的邮箱地址';
        syz_ok = false;
    }
    if (syz_nickname.length < 2 || syz_nickname.length > 12) {
        document.getElementById('syz_nicknameError').textContent = '昵称需要 2-12 个字符';
        syz_ok = false;
    }
    if (syz_password.length < 6) {
        document.getElementById('syz_passwordError').textContent = '密码至少 6 位';
        syz_ok = false;
    }
    if (syz_password2 !== syz_password) {
        document.getElementById('syz_password2Error').textContent = '两次输入的密码不一致';
        syz_ok = false;
    }
    if (syz_input !== syz_captchaCode.toUpperCase()) {
        document.getElementById('syz_captchaError').textContent = '验证码不正确，请重新输入';
        syz_ok = false;
    }
    return syz_ok;
}

// 函数功能：提交注册请求，注册成功后按是否直接返回 session 决定进入首页还是登录页
async function syz_doRegister(syz_event) {
    syz_event.preventDefault();
    if (!syz_checkForm()) {
        return;
    }
    const syz_btn = document.getElementById('syz_registerBtn');
    syz_btn.disabled = true;
    syz_btn.textContent = '注册中…';

    const syz_email = document.getElementById('syz_email').value.trim();
    const syz_nickname = document.getElementById('syz_nickname').value.trim();
    const syz_res = await syz_authRequest('/register', {
        email: syz_email,
        password: document.getElementById('syz_password').value,
        nickname: syz_nickname
    });

    syz_btn.disabled = false;
    syz_btn.textContent = '注册';

    if (syz_res.code !== 0) {
        syz_toast(syz_res.message || '注册失败');
        syz_drawCaptcha('syz_captcha');
        document.getElementById('syz_captchaInput').value = '';
        console.error('[注册失败]', syz_res.message);
        return;
    }

    if (syz_res.data && syz_res.data.access_token) {
        syz_setSession(syz_res.data.access_token, syz_res.data.user, 'user');
        syz_toast('注册成功，正在进入首页');
        setTimeout(function () {
            location.href = 'index.html';
        }, 700);
        return;
    }
    syz_toast('注册成功，请查收邮箱确认后登录');
    setTimeout(function () {
        location.href = 'login.html';
    }, 900);
}

document.getElementById('syz_captcha').addEventListener('click', function () {
    syz_drawCaptcha('syz_captcha');
});
document.getElementById('syz_registerForm').addEventListener('submit', syz_doRegister);
syz_drawCaptcha('syz_captcha');
