// AI 大模型配置弹层逻辑（Android / Electron / PWA 共用）
// 接口协议：OpenAI Chat Completions 兼容。模型 ID 始终允许手动输入。

function defaultModelFor(p) {
  var cfg = AI_DEFAULTS && AI_DEFAULTS.providers && AI_DEFAULTS.providers[p];
  if (cfg && cfg.model) return cfg.model;
  return '';
}

function defaultBaseURLFor(p) {
  var cfg = AI_DEFAULTS && AI_DEFAULTS.providers && AI_DEFAULTS.providers[p];
  return cfg && cfg.baseURL ? cfg.baseURL : '';
}

// 本地服务和自定义服务可以不使用 API Key；其他预设服务默认需要。
function providerRequiresKey(p) {
  return p !== 'ollama' && p !== 'custom';
}

function normalizeBaseURL(value) {
  var url = String(value || '').trim();
  url = url.replace(/\/+(?:chat\/completions|completions|models)\/?$/i, '');
  return url.replace(/\/+$/, '');
}

// 预置模型只是输入建议，不构成可用性承诺；以服务商返回的列表和用户输入为准。
var PRESET_MODELS = {
  deepseek: ['deepseek-chat', 'deepseek-reasoner'],
  qwen: ['qwen-plus', 'qwen-max', 'qwen-turbo', 'qwen-long'],
  moonshot: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  zhipu: ['glm-4-flash', 'glm-4-air', 'glm-4-plus'],
  siliconflow: ['deepseek-ai/DeepSeek-V3', 'deepseek-ai/DeepSeek-R1'],
  doubao: [],
  hunyuan: ['hunyuan-turbo', 'hunyuan-pro', 'hunyuan-standard', 'hunyuan-lite'],
  minimax: ['MiniMax-M2.5', 'MiniMax-M2'],
  openai: ['gpt-4o-mini', 'gpt-4.1-mini'],
  openrouter: [],
  google: ['gemini-2.5-flash', 'gemini-2.5-pro'],
  nvidia: [],
  github: ['openai/gpt-4o-mini'],
  'aliyun-coding': ['qwen3-coder-plus', 'qwen3.5-plus'],
  'aliyun-token': ['qwen3-coder-plus', 'qwen3.5-plus'],
  'volcengine-coding': ['ark-code-latest'],
  'zhipu-coding': ['glm-4.7', 'glm-4.6'],
  'zai-coding': ['glm-4.7', 'glm-4.6'],
  'kimi-coding': ['kimi-k2.5'],
  'tencent-tokenhub': [],
  ollama: [],
  custom: []
};

function defaultModelList(provider) {
  return PRESET_MODELS[provider] || [];
}

function updateAIKeyRequirement(provider) {
  var el = document.getElementById('aiKeyRequirement');
  if (el) el.textContent = providerRequiresKey(provider) ? '必填' : '可选（无鉴权服务）';
}

function updateAIStatus(s) {
  var el = document.getElementById('aiConfigStatus');
  if (!el) return;
  var enabled = !s || s.enabled !== false;
  var configured = !!(s && s.baseURL && s.model && (s.apiKey || !providerRequiresKey(s.provider || 'deepseek')));
  el.textContent = !enabled ? '已停用' : (configured ? '已配置' : '未配置');
  el.classList.toggle('is-on', enabled && configured);
  el.classList.toggle('is-off', !enabled);
}

function onAIEnabledChange() {
  var enabled = document.getElementById('aiEnabled');
  var status = document.getElementById('aiConfigStatus');
  if (!enabled || !status) return;
  status.textContent = enabled.checked ? '启用（未保存）' : '停用（未保存）';
  status.classList.remove('is-on');
  status.classList.toggle('is-off', !enabled.checked);
}

var AI_MODEL_CACHE = {};
try { AI_MODEL_CACHE = JSON.parse(localStorage.getItem('miannian_ai_model_cache')) || {}; } catch (e) { AI_MODEL_CACHE = {}; }
var aiModelState = { models: [], filter: '', open: false, activeIndex: -1, initialized: false, cacheKey: '' };

function filteredAIModels() {
  var filter = aiModelState.filter.trim().toLowerCase();
  if (!filter) return aiModelState.models.slice();
  return aiModelState.models.filter(function (id) { return id.toLowerCase().indexOf(filter) >= 0; });
}

function visibleAIModels() { return filteredAIModels().slice(0, 200); }

function renderModelList() {
  var list = document.getElementById('aiModelListbox');
  var empty = document.getElementById('aiModelEmpty');
  var count = document.getElementById('aiModelCount');
  var input = document.getElementById('aiModel');
  if (!list || !empty || !input) return;
  var all = filteredAIModels();
  var models = visibleAIModels();
  list.innerHTML = '';
  models.forEach(function (id, index) {
    var option = document.createElement('button');
    option.type = 'button';
    option.id = 'aiModelOption-' + index;
    option.className = 'ai-model-option' + (index === aiModelState.activeIndex ? ' is-active' : '') + (id === input.value ? ' is-selected' : '');
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', id === input.value ? 'true' : 'false');
    option.textContent = id;
    option.addEventListener('mousedown', function (e) { e.preventDefault(); });
    option.addEventListener('click', function () { selectAIModel(id); });
    list.appendChild(option);
  });
  list.hidden = models.length === 0;
  empty.hidden = models.length !== 0;
  empty.textContent = aiModelState.models.length ? '没有匹配项，可直接使用当前输入的模型 ID' : '暂无在线模型列表，可直接输入模型 ID';
  if (count) count.textContent = aiModelState.models.length ? (all.length + ' / ' + aiModelState.models.length + ' 个模型' + (all.length > models.length ? '（显示前 ' + models.length + ' 个）' : '')) : '可手动输入任意模型 ID';
  var active = list.querySelector('.is-active');
  if (active) active.scrollIntoView({ block: 'nearest' });
}

function aiModelCacheKey(provider) {
  var baseEl = document.getElementById('aiBaseURL');
  return provider + '|' + normalizeBaseURL(baseEl ? baseEl.value : defaultBaseURLFor(provider));
}
function syncAIModelCache() {
  var provEl = document.getElementById('aiProvider');
  var provider = provEl ? provEl.value : 'deepseek';
  var key = aiModelCacheKey(provider);
  if (aiModelState.cacheKey === key) return;
  var input = document.getElementById('aiModel');
  renderModelSelect([], provider, input ? input.value : '');
}
function openAIModelDropdown(filter) {
  var dropdown = document.getElementById('aiModelDropdown');
  var input = document.getElementById('aiModel');
  if (!dropdown || !input) return;
  syncAIModelCache();
  aiModelState.filter = typeof filter === 'string' ? filter : aiModelState.filter;
  aiModelState.open = true;
  dropdown.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  renderModelList();
}

function closeAIModelDropdown() {
  var dropdown = document.getElementById('aiModelDropdown');
  var input = document.getElementById('aiModel');
  aiModelState.open = false;
  aiModelState.activeIndex = -1;
  aiModelState.filter = '';
  if (dropdown) dropdown.hidden = true;
  if (input) { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
}

function toggleAIModelDropdown() {
  var input = document.getElementById('aiModel');
  if (aiModelState.open) { closeAIModelDropdown(); return; }
  if (input) { input.focus(); input.select(); }
  openAIModelDropdown('');
}

function selectAIModel(id) {
  var input = document.getElementById('aiModel');
  if (input) input.value = id;
  closeAIModelDropdown();
}

function moveAIModelActive(delta) {
  var models = visibleAIModels();
  if (!models.length) return;
  if (aiModelState.activeIndex < 0) aiModelState.activeIndex = delta > 0 ? -1 : 0;
  aiModelState.activeIndex = (aiModelState.activeIndex + delta + models.length) % models.length;
  var input = document.getElementById('aiModel');
  if (input) input.setAttribute('aria-activedescendant', 'aiModelOption-' + aiModelState.activeIndex);
  renderModelList();
}

// 将预设和线上 /models 结果写入可搜索选择器，输入框始终允许自由编辑。
function renderModelSelect(models, provider, selectedModel) {
  var input = document.getElementById('aiModel');
  if (!input) return;
  var current = typeof selectedModel === 'string' ? selectedModel : input.value.trim();
  if (!current) current = defaultModelFor(provider);
  var cacheKey = aiModelCacheKey(provider);
  var remoteModels = models && models.length ? models.slice() : (AI_MODEL_CACHE[cacheKey] || []).slice();
  if (models && models.length) {
    AI_MODEL_CACHE[cacheKey] = remoteModels.slice().sort();
    try { localStorage.setItem('miannian_ai_model_cache', JSON.stringify(AI_MODEL_CACHE)); } catch (e) {}
  }
  var seen = {};
  var ids = [];
  defaultModelList(provider).concat(remoteModels.sort()).forEach(function (id) {
    id = String(id || '').trim();
    if (!id || seen[id]) return;
    seen[id] = true;
    ids.push(id);
  });
  aiModelState.models = ids;
  aiModelState.cacheKey = cacheKey;
  input.value = current;
  closeAIModelDropdown();
  renderModelList();
}

function setupAIModelPicker() {
  if (aiModelState.initialized) return;
  var picker = document.getElementById('aiModelPicker');
  var input = document.getElementById('aiModel');
  var toggle = document.getElementById('aiModelDropdownToggle');
  if (!picker || !input || !toggle) return;
  aiModelState.initialized = true;
  input.addEventListener('focus', function () {
    if (!aiModelState.open) { this.select(); openAIModelDropdown(''); }
  });  input.addEventListener('click', function () {
    if (this.value && this.selectionStart === this.selectionEnd) this.select();
    if (!aiModelState.open) openAIModelDropdown('');
  });
  input.addEventListener('input', function () {
    aiModelState.activeIndex = 0;
    openAIModelDropdown(this.value);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!aiModelState.open) openAIModelDropdown('');
      moveAIModelActive(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter') {
      var models = visibleAIModels();
      if (aiModelState.open && aiModelState.activeIndex >= 0 && models[aiModelState.activeIndex]) {
        e.preventDefault();
        selectAIModel(models[aiModelState.activeIndex]);
      } else if (aiModelState.open) { e.preventDefault(); closeAIModelDropdown(); }
    } else if (e.key === 'Escape') {
      if (aiModelState.open) { e.preventDefault(); closeAIModelDropdown(); }
    } else if (e.key === 'Tab') { closeAIModelDropdown(); }
  });

  document.addEventListener('mousedown', function (e) { if (!picker.contains(e.target)) closeAIModelDropdown(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupAIModelPicker);
else setupAIModelPicker();

function readAIForm() {
  var providerEl = document.getElementById('aiProvider');
  var keyEl = document.getElementById('aiKey');
  var modelEl = document.getElementById('aiModel');
  var baseEl = document.getElementById('aiBaseURL');
  var enabledEl = document.getElementById('aiEnabled');
  var tempEl = document.getElementById('aiTemperature');
  var provider = providerEl ? providerEl.value : 'deepseek';
  var tempValue = tempEl ? tempEl.value : 'default';
  return {
    enabled: enabledEl ? enabledEl.checked : true,
    provider: provider,
    apiKey: keyEl ? keyEl.value.trim() : '',
    baseURL: normalizeBaseURL(baseEl ? baseEl.value : '') || defaultBaseURLFor(provider),
    model: modelEl ? modelEl.value.trim() : '',
    temperature: tempValue === 'none' ? null : (tempValue === 'default' ? AI_DEFAULTS.temperature : Number(tempValue))
  };
}

function validateAIForm(s, forModels) {
  if (providerRequiresKey(s.provider) && !s.apiKey) { showToast('请先填写 API Key'); return false; }
  if (!s.baseURL) { showToast('请填写 Base URL'); return false; }
  try {
    var url = new URL(s.baseURL);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol');
  } catch (e) { showToast('Base URL 需为有效的 http/https 地址'); return false; }
  if (!forModels && !s.model) { showToast('请输入模型 ID，或先获取模型列表'); return false; }
  if (!forModels && s.temperature !== null && (!Number.isFinite(s.temperature) || s.temperature < 0 || s.temperature > 2)) { showToast('Temperature 应为 0 到 2 之间的数字'); return false; }
  return true;
}

function showAISettings() {
  var s; try { s = JSON.parse(localStorage.getItem('miannian_ai_settings')) || {}; } catch (e) { s = {}; }
  var provider = s.provider || 'deepseek';
  var prov = document.getElementById('aiProvider');
  var key = document.getElementById('aiKey');
  var keyToggle = document.getElementById('aiKeyToggle');
  var model = document.getElementById('aiModel');
  var base = document.getElementById('aiBaseURL');
  var enabled = document.getElementById('aiEnabled');
  var temp = document.getElementById('aiTemperature');
  if (prov) prov.value = provider;
  if (key) { key.value = s.apiKey || ''; key.type = 'password'; }
  if (keyToggle) { keyToggle.setAttribute('aria-label', '显示 API Key'); keyToggle.innerHTML = '<svg class="ic ic-20" aria-hidden="true"><use href="#i-eye"/></svg>'; }
  if (enabled) enabled.checked = s.enabled !== false;
  if (base) base.value = normalizeBaseURL(s.baseURL || defaultBaseURLFor(provider));
  var savedModel = s.model || defaultModelFor(provider);
  renderModelSelect([], provider, savedModel);
  if (temp) {
    var tempValue = s.temperature === null ? 'none' : (typeof s.temperature === 'number' && s.temperature !== AI_DEFAULTS.temperature ? String(s.temperature) : 'default');
    var exists = Array.prototype.some.call(temp.options, function (o) { return o.value === tempValue; });
    if (!exists && tempValue !== 'default') temp.add(new Option(tempValue, tempValue));
    temp.value = tempValue;
  }
  updateAIKeyRequirement(provider);
  updateAIStatus({ enabled: enabled ? enabled.checked : true, provider: provider, apiKey: s.apiKey || '', baseURL: base ? base.value : '', model: savedModel });
var overlay = document.getElementById('aiSettingsOverlay');
  openSheet(overlay);
  var panel = overlay ? overlay.querySelector('.modal-content') : null;
  if (panel) panel.scrollTop = 0;
}

function toggleAIKeyVisibility() {
  var input = document.getElementById('aiKey');
  var btn = document.getElementById('aiKeyToggle');
  if (!input || !btn) return;
  var showing = input.type === 'text';
  input.type = showing ? 'password' : 'text';
  var iconId = showing ? '#i-eye' : '#i-eye-off';
  btn.setAttribute('aria-label', showing ? '显示 API Key' : '隐藏 API Key');
  btn.innerHTML = '<svg class="ic ic-20" aria-hidden="true"><use href="' + iconId + '"/></svg>';
}

function closeAISettings() { closeAIModelDropdown(); closeSheet(document.getElementById('aiSettingsOverlay')); }

function setFetchBtnBusy(busy) {
  var btn = document.getElementById('fetchModelsBtn');
  if (!btn) return;
  if (busy) { btn.innerHTML = '<span class="spinner"></span><span>获取中…</span>'; btn.disabled = true; }
  else { btn.innerHTML = '获取模型'; btn.disabled = false; }
}

function fetchModels() {
  var settings = readAIForm();
  if (!validateAIForm(settings, true)) return;
  var provider = settings.provider;
  var baseURL = settings.baseURL;
  var apiKey = settings.apiKey;
  setFetchBtnBusy(true);
  function onDone(models, err) {
    setFetchBtnBusy(false);
    if (err) { showToast(err, 4000); return; }
    renderModelSelect(models, provider, settings.model || defaultModelFor(provider));
    showToast(models.length ? '连接成功，已获取 ' + models.length + ' 个模型' : '连接成功；服务未返回模型，可手动输入模型 ID', 3500);
  }
  // Android 原生桥（避免 WebView CORS）
  if (typeof window.AndroidAIParse !== 'undefined' && window.AndroidAIParse && typeof window.AndroidAIParse.fetchModels === 'function') {
    var id = 'fm_' + Date.now();
    window.__mnFetchModelsCallback = function (resp) {
      if (resp && resp.ok && Array.isArray(resp.models)) onDone(resp.models, null);
      else onDone([], resp && resp.error ? resp.error : '获取模型失败');
    };
    try { window.AndroidAIParse.fetchModels(JSON.stringify({ id: id, settings: settings })); return; }
    catch (e) { setFetchBtnBusy(false); showToast('调用原生桥失败：' + e.message, 4000); return; }
  }
  // Electron 原生桥
  if (window.mn && typeof window.mn.fetchModels === 'function') {
    window.mn.fetchModels(settings).then(function (models) { onDone(models, null); }).catch(function (e) { onDone([], e.message || '获取模型失败'); });
    return;
  }
  // 浏览器兜底：直接请求 /models（可能被 CORS 拦截）
  var xhr = new XMLHttpRequest();
  xhr.open('GET', baseURL + '/models', true);
  if (apiKey) xhr.setRequestHeader('Authorization', 'Bearer ' + apiKey);
  xhr.timeout = 15000;
  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4) return;
    if (xhr.status === 200) {
      try {
        var r = JSON.parse(xhr.responseText);
        var models = (r.data || []).map(function (m) { return m.id; }).filter(Boolean);
        onDone(models, null);
      } catch (e) { onDone([], '模型列表返回格式不是 OpenAI 兼容格式'); }
      return;
    }
    var msg = '获取失败: HTTP ' + xhr.status;
    if (xhr.status === 401 || xhr.status === 403) msg = 'API Key 无效或没有访问权限 (' + xhr.status + ')';
    else if (xhr.status === 404) msg = '该服务不支持 /models，请手动输入模型 ID 后保存';
    else if (xhr.status === 0) msg = '网络错误或 CORS 被拦截，可在客户端中使用，或直接手动输入模型 ID';
    onDone([], msg);
  };
  xhr.onerror = function () { onDone([], '网络请求失败（可能 CORS 被拦截），仍可手动输入模型 ID'); };
  xhr.ontimeout = function () { onDone([], '请求超时，可检查地址或手动输入模型 ID'); };
  xhr.send();
}

function onAiProviderChange() {
  var prov = document.getElementById('aiProvider');
  var base = document.getElementById('aiBaseURL');
  if (!prov) return;
  var provider = prov.value;
  if (base) base.value = defaultBaseURLFor(provider);
  renderModelSelect([], provider, defaultModelFor(provider));
  updateAIKeyRequirement(provider);
  var status = document.getElementById('aiConfigStatus');
  if (status) { status.textContent = '预设已切换（未保存）'; status.classList.remove('is-on', 'is-off'); }
}

function saveAISettings() {
  var settings = readAIForm();
  if (!validateAIForm(settings, false)) return;
  closeAIModelDropdown();
  localStorage.setItem('miannian_ai_settings', JSON.stringify(settings));
  updateAIStatus(settings);
  closeAISettings();
  showToast(settings.enabled ? 'AI 配置已保存并启用（敏感信息脱敏后送出）' : '配置已保存，AI 解析保持停用');
}
