// AI 大模型默认值（Android / Electron / PWA 单一数据源）
var AI_DEFAULTS = {
  temperature: 0.1,
  systemPrompt: '你是美年大健康个检预约助手，只输出结构化JSON，不输出解释。',
  providers: {
    deepseek:   { label: 'DeepSeek', baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    qwen:       { label: '通义千问', baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
    moonshot:   { label: 'Kimi / Moonshot', baseURL: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
    zhipu:      { label: '智谱 GLM', baseURL: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
    siliconflow:{ label: '硅基流动', baseURL: 'https://api.siliconflow.cn/v1', model: 'deepseek-ai/DeepSeek-V3' },
    doubao:     { label: '豆包 / 火山方舟', baseURL: 'https://ark.cn-beijing.volces.com/api/v3', model: '' },
    hunyuan:    { label: '腾讯混元', baseURL: 'https://api.hunyuan.cloud.tencent.com/v1', model: 'hunyuan-turbo' },
    openai:     { label: 'OpenAI', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    openrouter: { label: 'OpenRouter', baseURL: 'https://openrouter.ai/api/v1', model: '' },
    ollama:     { label: 'Ollama / 本地服务', baseURL: 'http://localhost:11434/v1', model: '' },
    custom:     { label: '自定义 OpenAI 兼容', baseURL: '', model: '' }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AI_DEFAULTS;
}
