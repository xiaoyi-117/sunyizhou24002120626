// ============================================================
// 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
// 功能：AI 选餐接口控制器，优先调用大模型，未配置密钥时使用本地规则推荐
// ============================================================

const syz_dishModel = require('../models/syz_dishModel');
const syz_response = require('../utils/syz_response');
const syz_shape = require('../utils/syz_shape');

// 函数功能：调用硅基流动大模型生成推荐语
async function syz_remoteReply(syz_mood, syz_key) {
    const syz_model = 'Qwen/Qwen2.5-7B-Instruct';
    const syz_resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + syz_key,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: syz_model,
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
    const syz_data = await syz_resp.json();
    if (!syz_resp.ok) {
        throw new Error('大模型接口返回异常');
    }
    return {
        reply: (syz_data.choices && syz_data.choices[0] && syz_data.choices[0].message.content) || '',
        model: syz_data.model || syz_model
    };
}

// 函数功能：根据销量生成稳定的本地推荐语
async function syz_localReply() {
    const syz_rows = await syz_dishModel.syz_list({ status: 'on', sort: 'sales_desc', limit: 2 });
    const syz_dishes = syz_rows.map(function (syz_row) {
        return syz_shape.syz_shapeDish(syz_row, true);
    });
    const syz_reply = syz_dishes.length
        ? '按你的口味和预算，推荐' + syz_dishes.map(function (syz_dish) {
            return '「' + syz_dish.syz_merchant.name + '」的' + syz_dish.name +
                '（¥' + Number(syz_dish.price).toFixed(2) + '）';
        }).join('，') + '，主食和饮品搭配更均衡。'
        : '当前菜单还没有上架菜品，请稍后再试。';
    return { reply: syz_reply, model: 'local-rule' };
}

// 函数功能：处理 AI 选餐请求
async function syz_pick(syz_req, syz_res, syz_next) {
    try {
        const syz_mood = String((syz_req.body && syz_req.body.mood) || '').slice(0, 200);
        if (!syz_mood) {
            syz_response.syz_fail(syz_res, 400, '请描述想吃什么');
            return;
        }
        const syz_key = process.env.SILICONFLOW_API_KEY;
        if (syz_key) {
            try {
                const syz_remote = await syz_remoteReply(syz_mood, syz_key);
                syz_response.syz_ok(syz_res, syz_remote);
                return;
            } catch (syz_err) {
                console.error('[AI] 远程调用失败：', syz_err.message);
            }
        }
        const syz_local = await syz_localReply();
        syz_response.syz_ok(syz_res, syz_local);
    } catch (syz_err) {
        syz_next(syz_err);
    }
}

module.exports = {
    syz_pick
};
