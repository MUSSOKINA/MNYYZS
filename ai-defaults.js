// AI 大模型默认值（Android / Electron / PWA 单一数据源）
var AI_DEFAULTS = {
  temperature: 0.1,
  systemPrompt: '你是美年大健康个检预约助手，只输出结构化JSON，不输出解释。',
  providers: {
    deepseek:           { label: 'DeepSeek', baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    qwen:               { label: '通义千问（标准 API）', baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
    moonshot:           { label: 'Kimi / Moonshot（标准 API）', baseURL: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
    zhipu:              { label: '智谱 GLM（标准 API）', baseURL: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
    siliconflow:        { label: '硅基流动', baseURL: 'https://api.siliconflow.cn/v1', model: 'deepseek-ai/DeepSeek-V3' },
    doubao:             { label: '豆包 / 火山方舟（标准 API）', baseURL: 'https://ark.cn-beijing.volces.com/api/v3', model: '' },
    hunyuan:            { label: '腾讯混元', baseURL: 'https://api.hunyuan.cloud.tencent.com/v1', model: 'hunyuan-turbo' },
    minimax:            { label: 'MiniMax（OpenAI API）', baseURL: 'https://api.minimaxi.com/v1', model: 'MiniMax-M2.5' },
    openai:             { label: 'OpenAI', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    openrouter:         { label: 'OpenRouter', baseURL: 'https://openrouter.ai/api/v1', model: '' },
    google:             { label: 'Google Gemini（OpenAI 兼容）', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' },
    nvidia:             { label: 'NVIDIA NIM', baseURL: 'https://integrate.api.nvidia.com/v1', model: '' },
    github:             { label: 'GitHub Models', baseURL: 'https://models.github.ai/inference', model: 'openai/gpt-4o-mini' },
    'aliyun-coding':    { label: '阿里云百炼 Coding Plan', baseURL: 'https://coding.dashscope.aliyuncs.com/v1', model: 'qwen3-coder-plus' },
    'aliyun-token':     { label: '阿里云百炼 Token Plan', baseURL: 'https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1', model: '' },
    'volcengine-coding':{ label: '火山方舟 Coding Plan', baseURL: 'https://ark.cn-beijing.volces.com/api/coding/v3', model: 'ark-code-latest' },
    'zhipu-coding':     { label: '智谱 GLM Coding Plan（中国）', baseURL: 'https://open.bigmodel.cn/api/coding/paas/v4', model: '' },
    'zai-coding':       { label: 'Z.ai GLM Coding Plan（国际）', baseURL: 'https://api.z.ai/api/coding/paas/v4', model: '' },
    'kimi-coding':      { label: 'Kimi Code（中国）', baseURL: 'https://api.kimi.com/coding/v1', model: '' },
    'tencent-tokenhub': { label: '腾讯 TokenHub', baseURL: 'https://tokenhub.tencentmaas.com/v1', model: '' },
    ollama:             { label: 'Ollama / 本地服务', baseURL: 'http://localhost:11434/v1', model: '' },
    custom:             { label: '自定义 OpenAI 兼容', baseURL: '', model: '' }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AI_DEFAULTS;
}
