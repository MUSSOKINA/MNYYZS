// AI 大模型默认值（Android / Electron / PWA 单一数据源）
var AI_DEFAULTS = {
  temperature: 0.1,
  systemPrompt: '你是美年大健康个检预约助手，只输出结构化JSON，不输出解释。',
  providers: {
    deepseek: { baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    qwen:     { baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
    hunyuan:  { baseURL: 'https://api.hunyuan.cloud.tencent.com/v1', model: 'hunyuan-turbo' },
    custom:   { baseURL: '', model: '' }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AI_DEFAULTS;
}
