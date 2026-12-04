// @ts-nocheck
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
// 功能：大模型代理（硅基流动 SiliconFlow / Qwen2.5-7B），密钥只保存在 Supabase 环境变量中
// 部署：supabase secrets set SILICONFLOW_API_KEY=你的key  →  supabase functions deploy ai-pick

const syz_CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

// 函数功能：返回统一结构的 JSON 响应
function syz_json(syz_body: Record<string, unknown>, syz_status = 200): Response {
    return new Response(JSON.stringify(syz_body), {
        status: syz_status,
        headers: { ...syz_CORS, 'Content-Type': 'application/json' }
    });
}

Deno.serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: syz_CORS });
    }
    if (req.method !== 'POST') {
        return syz_json({ code: 405, message: '仅支持 POST', data: null }, 405);
    }

    const syz_key = Deno.env.get('SILICONFLOW_API_KEY');
    if (!syz_key) {
        return syz_json({ code: 500, message: '未配置 SILICONFLOW_API_KEY', data: null }, 500);
    }

    let syz_mood = '';
    try {
        const syz_body = await req.json();
        syz_mood = String(syz_body.mood || '').slice(0, 200);
    } catch {
        return syz_json({ code: 400, message: '请求体必须是 JSON', data: null }, 400);
    }
    if (!syz_mood) {
        return syz_json({ code: 400, message: '请描述想吃什么', data: null }, 400);
    }

    try {
        const syz_resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${syz_key}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'Qwen/Qwen2.5-7B-Instruct',
                messages: [
                    {
                        role: 'system',
                        content: '你是外卖点餐助手，回答不超过 120 字，语气自然，直接给出 1-2 个具体菜品建议并说明理由。'
                    },
                    { role: 'user', content: syz_mood }
                ],
                temperature: 0.7
            })
        });

        if (!syz_resp.ok) {
            const syz_text = await syz_resp.text();
            console.error('硅基流动返回异常', syz_resp.status, syz_text);
            return syz_json({ code: 502, message: '大模型服务异常：HTTP ' + syz_resp.status, data: null }, 502);
        }

        const syz_data = await syz_resp.json();
        const syz_reply = syz_data.choices?.[0]?.message?.content || '';
        return syz_json({
            code: 0,
            message: 'ok',
            data: { reply: syz_reply, model: syz_data.model || 'Qwen/Qwen2.5-7B-Instruct' }
        });
    } catch (syz_err) {
        console.error('调用硅基流动失败', syz_err);
        return syz_json({ code: 502, message: '调用失败：' + String(syz_err), data: null }, 502);
    }
});
