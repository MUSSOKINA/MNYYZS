// AI 大模型配置弹层逻辑（Android / Electron / PWA 共用）
// 依赖：ai-defaults.js 必须在之前加载，提供 AI_DEFAULTS

function defaultModelFor(p) {
  var cfg = AI_DEFAULTS && AI_DEFAULTS.providers && AI_DEFAULTS.providers[p];
  if (cfg && cfg.model) return cfg.model;
  if (p === 'custom') return '';
  return 'deepseek-chat';
}

function defaultBaseURLFor(p) {
  var cfg = AI_DEFAULTS && AI_DEFAULTS.providers && AI_DEFAULTS.providers[p];
  return cfg && cfg.baseURL ? cfg.baseURL : '';
}

// 预置模型建议（展示用，与 AI_DEFAULTS.providers[provider].model 保持默认一致）
var PRESET_MODELS = {
  deepseek: ['deepseek-chat', 'deepseek-reasoner', 'deepseek-v4-flash', 'deepseek-coder'],
  qwen: ['qwen-plus', 'qwen-max', 'qwen-turbo', 'qwen-long'],
  hunyuan: ['hunyuan-turbo', 'hunyuan-pro', 'hunyuan-standard', 'hunyuan-lite'],
  custom: []
};

function defaultModelList(provider) {
  return PRESET_MODELS[provider] || PRESET_MODELS.deepseek;
}

function renderModelSelect(models, provider) {
  var sel = document.getElementById('aiModel');
  if (!sel) return;
  var current = sel.value;
  sel.innerHTML = '<option value="">选择模型...</option>';
  var seen = {};
  defaultModelList(provider).forEach(function (id) {
    seen[id] = true;
    var o = document.createElement('option');
    o.value = id; o.textContent = id;
    sel.appendChild(o);
  });
  if (models && models.length) {
    models.forEach(function (id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      var o = document.createElement('option');
      o.value = id; o.textContent = id;
      sel.appendChild(o);
    });
  }
  // 尽量保留用户当前的选择或自定义输入
  var custom = document.getElementById('aiModelCustom');
  var customVal = custom ? custom.value.trim() : '';
  if (current && defaultModelList(provider).indexOf(current) >= 0) { sel.value = current; }
  else if (customVal) {
    var opt = document.createElement('option');
    opt.value = customVal; opt.textContent = customVal;
    sel.appendChild(opt);
    sel.value = customVal;
  }
}

function showAISettings() {
  var s; try { s = JSON.parse(localStorage.getItem('miannian_ai_settings')) || {}; } catch (e) { s = {}; }
  var prov = document.getElementById('aiProvider');
  var key = document.getElementById('aiKey');
  var model = document.getElementById('aiModel');
  var base = document.getElementById('aiBaseURL');
  var savedModel = s.model || defaultModelFor(s.provider || 'deepseek');
  var modelList = defaultModelList(s.provider || 'deepseek');
  if (prov) prov.value = s.provider || 'deepseek';
  if (key) key.value = s.apiKey || '';
  if (model) {
    if (modelList.indexOf(savedModel) >= 0) { model.value = savedModel; }
    else { model.value = ''; }
  }
  var custom = document.getElementById('aiModelCustom');
  if (custom) { custom.value = (modelList.indexOf(savedModel) >= 0) ? '' : savedModel; }
  if (base) base.value = s.baseURL || '';
  renderModelSelect([], s.provider || 'deepseek');
  openSheet(document.getElementById('aiSettingsOverlay'));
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

function closeAISettings() { closeSheet(document.getElementById('aiSettingsOverlay')); }

function setFetchBtnBusy(busy) {
  var btn = document.getElementById('fetchModelsBtn');
  if (!btn) return;
  if (busy) { btn.innerHTML = '<span class="spinner"></span><span>获取中…</span>'; btn.disabled = true; }
  else { btn.innerHTML = '获取模型'; btn.disabled = false; }
}

function fetchModels() {
  var keyEl = document.getElementById('aiKey');
  var baseEl = document.getElementById('aiBaseURL');
  var provEl = document.getElementById('aiProvider');
  var apiKey = keyEl ? keyEl.value.trim() : '';
  var baseURL = baseEl ? baseEl.value.trim() : '';
  var provider = provEl ? provEl.value : 'deepseek';
  if (!apiKey) { showToast('请先填写 API Key'); return; }
  if (!baseURL) {
    baseURL = defaultBaseURLFor(provider);
  }
  var settings = { provider: provider, apiKey: apiKey, baseURL: baseURL, model: '' };
  setFetchBtnBusy(true);
  function onDone(models, err) {
    setFetchBtnBusy(false);
    if (err) { showToast(err, 4000); return; }
    renderModelSelect(models, provider);
    showToast('已获取 ' + models.length + ' 个模型');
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
    window.mn.fetchModels(settings).then(function (models) {
      onDone(models, null);
    }).catch(function (e) {
      onDone([], e.message || '获取模型失败');
    });
    return;
  }
  // 浏览器兜底：直接 XHR（可能被 CORS 拦截）
  var xhr = new XMLHttpRequest();
  xhr.open('GET', baseURL.replace(/\/+$/, '') + '/models', true);
  xhr.setRequestHeader('Authorization', 'Bearer ' + apiKey);
  xhr.timeout = 15000;
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      setFetchBtnBusy(false);
      if (xhr.status === 200) {
        try {
          var r = JSON.parse(xhr.responseText);
          var models = (r.data || []).map(function (m) { return m.id; }).filter(Boolean);
          onDone(models, null);
        } catch (e) { onDone([], '解析模型列表失败'); }
      } else {
        var msg = '获取失败: HTTP ' + xhr.status;
        if (xhr.status === 401) msg = 'API Key 无效 (401)';
        else if (xhr.status === 404) msg = 'API 不支持 /models 接口 (404)';
        else if (xhr.status === 0) msg = '网络错误或 CORS 被拦截，请在原生 App 中使用';
        onDone([], msg);
      }
    }
  };
  xhr.onerror = function () { setFetchBtnBusy(false); onDone([], '网络请求失败（可能 CORS 被拦截）'); };
  xhr.ontimeout = function () { setFetchBtnBusy(false); onDone([], '请求超时'); };
  xhr.send();
}

function onAiProviderChange() {
  var prov = document.getElementById('aiProvider');
  var model = document.getElementById('aiModel');
  var base = document.getElementById('aiBaseURL');
  if (!prov) return;
  if (model) model.value = defaultModelFor(prov.value);
  var custom = document.getElementById('aiModelCustom');
  if (custom) custom.value = '';
  if (base) base.value = defaultBaseURLFor(prov.value);
  renderModelSelect([], prov.value);
}

function saveAISettings() {
  var prov = document.getElementById('aiProvider');
  var key = document.getElementById('aiKey');
  var model = document.getElementById('aiModel');
  var base = document.getElementById('aiBaseURL');
  if (!key || !key.value.trim()) { showToast('请先填写 API Key'); return; }
  var p = prov ? prov.value : 'deepseek';
  var custom = document.getElementById('aiModelCustom');
  var modelValue = (model && model.value.trim()) || (custom && custom.value.trim()) || defaultModelFor(p);
  var s = { provider: p, apiKey: key.value.trim(), model: modelValue, baseURL: (base && base.value.trim()) || '' };
  localStorage.setItem('miannian_ai_settings', JSON.stringify(s));
  closeAISettings();
  showToast('AI 配置已保存（敏感信息本地脱敏后送出）');
}
