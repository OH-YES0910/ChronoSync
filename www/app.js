/**
 * ChronoSync - Asphalt 9 racing tools
 * SyncView: same-frame comparison
 * SpeedScope: speed curve analysis
 */

// 抑制 ONNX Runtime 模型加载时的 CleanUnusedInitializersAndNodeArgs 警告
// （这些是模型结构优化日志，每次识别都会刷几十条，不影响功能）
// 注意：ort-wasm-simd-threaded.mjs 在模块加载时就保存了 console.log/.error 的引用，
// 所以必须在它加载之前替换，并同时拦截 log/warn/error。
(function() {
  const needsFilter = (msg) => typeof msg === 'string' && msg.includes('CleanUnusedInitializersAndNodeArgs');
  const origLog = console.log;
  const origWarn = console.warn;
  const origError = console.error;
  console.log = function(...args) { if (needsFilter(args[0])) return; origLog.apply(console, args); };
  console.warn = function(...args) { if (needsFilter(args[0])) return; origWarn.apply(console, args); };
  console.error = function(...args) { if (needsFilter(args[0])) return; origError.apply(console, args); };
})();

// 调试开关：URL 带 ?debug 时输出逐帧 OCR 等高频日志。
// 默认关闭——安卓 WebView 上一次扫描几百条 console.log 有可观的累积开销。
const SS_DEBUG = new URLSearchParams(location.search).has('debug');

// ===== 超时常量（集中管理，避免魔法数字散落各处）=====
// 原生任务（导出 / 批量抽帧）看门狗：超过该时长没有任何进度回调即判定挂死并取消
const NATIVE_TASK_TIMEOUT_MS = 30000;
// 视频元数据 / 首帧加载超时
const VIDEO_LOAD_TIMEOUT_MS = 30000;
// 视频曲线系列配色：与品牌靛蓝紫体系协调（明度接近，暗底可读）。
// 图表绘制 / SVG 导出 / 片段对比面板多处共用，避免各自硬编码导致风格漂移。
const SS_SERIES_COLORS = ['#818cf8', '#34d399', '#c084fc', '#fbbf24'];

// OCR 纠错测试面板：本地存储键与测试视频上限（面板默认不在 DOM，启用时需这些常量）
const SS_OCR_TEST_KEY = 'csOcrTestHistory';
const SS_OCR_TEST_ENGINE_KEY = 'csOcrTestEngine';
const SS_OCR_TEST_MAX_VIDEOS = 4;

// 导出成片「平均亮度」告警阈值（0~255）：低于此值视为画面异常偏暗（多半是硬解出了黑帧）
const EXPORT_LUMA_WARN_THRESHOLD = 16;

// ===== UI 图标助手：统一使用 index.html 中的内联 SVG 雪碧图 =====
function icon(name, cls) {
  return `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

/** 设置按钮内容为「图标 + 文本」；text 必须是静态可信内容 */
function setBtnLabel(el, iconName, text) {
  if (!el) return;
  el.innerHTML = (iconName ? icon(iconName, iconName === 'loader' ? 'icon-spin' : '') : '') + `<span>${text}</span>`;
}

// ===== 顶部步骤条 =====
function updateStepper(flow, current) {
  const root = document.getElementById(flow === 'cs' ? 'csStepper' : 'ssStepper');
  if (!root) return;
  root.querySelectorAll('.stepper-item').forEach(item => {
    const step = Number(item.dataset.step);
    item.classList.toggle('active', step === current);
    item.classList.toggle('is-done', step < current);
    if (step === current) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  root.querySelectorAll('.stepper-line').forEach((line, i) => {
    line.classList.toggle('is-done', i + 1 < current);
  });
}

/** 步骤条点击：只允许回退（前进会触发分析，必须走主按钮） */
function stepperGo(flow, target) {
  const current = flow === 'cs' ? state.currentStep : ssState.currentStep;
  if (!current || target >= current) return;
  if (flow === 'cs') goToStep(target);
  else ssGoToStep(target);
}

// ===== 历史记录管理（仅桌面/安卓：上传缓存与速度帧会真实占用磁盘，可查看并清理释放空间） =====
// 网页端没有落盘文件，无此功能（最近使用的假恢复已删除）。
const CS_STORAGE_ENTRY_RE = /^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/;

function csFmtSize(bytes) {
  if (!isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function csRelativeTime(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return `${Math.floor(h / 24)} 天前`;
}

/** 是否为原生环境（桌面 Tauri / 安卓桥），历史记录仅在原生环境显示 */
function csHasNativeStorage() {
  return !!((window.__TAURI__ && window.__TAURI__.core) ||
    (window.NativeBridge && typeof window.NativeBridge.listHistory === 'function'));
}

// ===== 历史记录：每次识别结果一条（任务目录 = meta.json + 视频原件） =====

async function csHistoryList() {
  if (window.__TAURI__ && window.__TAURI__.core) {
    return await window.__TAURI__.core.invoke('list_history');
  }
  const raw = window.NativeBridge.listHistory();
  if (typeof raw === 'string' && raw.startsWith('!')) throw new Error(raw.slice(1));
  return JSON.parse(raw);
}

async function csHistoryLoad(id) {
  if (window.__TAURI__ && window.__TAURI__.core) {
    return JSON.parse(await window.__TAURI__.core.invoke('load_history', { id }));
  }
  const raw = window.NativeBridge.loadHistory(id);
  if (typeof raw === 'string' && raw.startsWith('!')) throw new Error(raw.slice(1));
  return JSON.parse(raw);
}

async function csHistoryDelete(id) {
  if (window.__TAURI__ && window.__TAURI__.core) {
    return await window.__TAURI__.core.invoke('delete_history', { id });
  }
  const raw = window.NativeBridge.deleteHistory(id);
  if (typeof raw === 'string' && raw.startsWith('!')) throw new Error(raw.slice(1));
  return raw === 'true';
}

async function csHistoryClear() {
  if (window.__TAURI__ && window.__TAURI__.core) {
    return await window.__TAURI__.core.invoke('clear_history');
  }
  const raw = window.NativeBridge.clearHistory();
  if (typeof raw === 'string' && raw.startsWith('!')) throw new Error(raw.slice(1));
  return parseInt(raw, 10) || 0;
}

/** 写入一条历史记录（meta + 视频复制进任务目录） */
async function csHistoryWrite(id, meta, srcPaths) {
  const json = JSON.stringify(meta);
  if (window.__TAURI__ && window.__TAURI__.core) {
    return await window.__TAURI__.core.invoke('save_history', { id, metaJson: json, srcPaths });
  }
  if (window.NativeBridge && typeof window.NativeBridge.saveHistory === 'function') {
    const r = window.NativeBridge.saveHistory(id, json, JSON.stringify(srcPaths));
    if (typeof r === 'string' && r.startsWith('!')) throw new Error(r.slice(1));
    return id;
  }
  throw new Error('当前环境不支持保存历史记录');
}

/** 把「片段对比」当前识别结果存成一条历史记录（扫描完成后调用） */
let _csHistorySig = '';
async function csHistorySaveSpeedscope() {
  if (!csHasNativeStorage()) return;
  try {
    const vids = ssState.videos || [];
    const data = ssState.speedData || {};
    if (!vids.length || !Object.keys(data).length) return;
    const srcPaths0 = vids.map(v => v.nativePath || '');
    if (!srcPaths0.some(p => p)) return; // 没有落盘视频，跳过
    // 同一批视频 + 同样点数 + 同样的时间范围视为同一次结果，避免重复存档。
    // 签名纳入 keys、segmentRange、scanResults 摘要：仅调滑块/重新扫描点数恰好相同也要更新存档。
    const range = ssState.segmentRange || {};
    // 用视频 name 与顺序生成签名（不依赖会话 id），保证历史恢复后签名仍一致
    const sig = vids.map(v => v.name).join('|') + '#' +
      vids.map(v => (data[v.id] || []).length).join(',') +
      '#' + range.start + '-' + range.end +
      '#' + vids.map(v => {
        const r = (ssState.scanResults || {})[v.id];
        return r ? (r.startTime + '~' + r.endTime) : '-';
      }).join(',');
    if (sig === _csHistorySig) return;
    // 先占位再 await，避免「识别完成存档」与「退出存档」并发写出两条重复记录
    _csHistorySig = sig;
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const id = 'h_' + Date.now();
    const videos = vids.map((v, i) => {
      // 扩展名必须与原生复制端（NativeBridge.saveHistory / save_history）一致：
      // 那边用源文件真实扩展名（保留大小写），这里不能 toLowerCase，否则安卓 Linux
      // 大小写敏感时 load_history 拼出的路径找不到文件。
      const nativeFile = String(v.nativePath || '');
      const srcName = nativeFile.split(/[\\/]/).pop() || String(v.name || '');
      const rawExt = srcName.includes('.') ? srcName.split('.').pop() : '';
      const ext = /^[a-z0-9]{2,5}$/i.test(rawExt) ? rawExt : 'mp4';
      return {
        id: v.id,                       // 会话内 id：恢复时用于把 regions/speedData 映射回视频
        name: v.name,
        file: 'v' + i + '.' + ext,
        duration: Number(v.duration) || 0,
        points: (data[v.id] || []).length
      };
    });
    const srcPaths = srcPaths0;
    const meta = {
      id,
      name: stamp + ' 片段对比 · ' + vids.map(v => v.name).join(' + '),
      module: 'speedscope',
      createdAt: Date.now(),
      videos,
      speedUnit: ssState.speedUnit,
      speedMode: ssState.speedMode,
      regions: ssState.regions,
      speedData: data,
      segmentRange: ssState.segmentRange,
      scanResults: ssState.scanResults
    };
    await csHistoryWrite(id, meta, srcPaths);
    console.log('[history] 已保存记录', id);
    renderStoragePanel();
  } catch (e) {
    // 写入失败：仅当签名仍是我们占位的值时才回滚，避免干扰并发的另一次存档
    if (_csHistorySig === sig) _csHistorySig = '';
    console.warn('[history] 保存失败:', e && e.message || e);
  }
}

/** 把「同帧对比」当前状态存成一条历史记录（返回主页时调用） */
let _csHistoryCsSig = '';
async function csHistorySaveChronosync() {
  if (!csHasNativeStorage()) return;
  try {
    const vids = state.videos || [];
    if (!vids.length) return;
    const frames = state.frames || {};
    const speedData = state.speedData || {};
    // 签名纳入 frames 与 speedData 的点数、keys 和单位：重新生成曲线/切换单位也能触发更新。
    // 签名用视频 name 作键（稳定，不随会话 id 变化），避免历史恢复后签名不匹配而重复存档
    const sig = 'cs|' + vids.map(v => v.name).join('|') + '#' +
      vids.map(v => (frames[v.id] || []).length).join(',') +
      '#' + vids.map(v => (speedData[v.id] || []).length).join(',') +
      '#' + (state.speedUnit || 'kmh');
    if (sig === _csHistoryCsSig) return;
    const srcPaths = vids.map(v => v.nativePath || '');
    if (!srcPaths.some(p => p)) return;
    // 先占位再 await，避免并发重复存档
    _csHistoryCsSig = sig;
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const id = 'h_' + Date.now();
    const videos = vids.map((v, i) => {
      // 扩展名与原生复制端一致（保留源文件大小写），安卓大小写敏感时路径才能对上
      const nativeFile = String(v.nativePath || '');
      const srcName = nativeFile.split(/[\\/]/).pop() || String(v.name || '');
      const rawExt = srcName.includes('.') ? srcName.split('.').pop() : '';
      const ext = /^[a-z0-9]{2,5}$/i.test(rawExt) ? rawExt : 'mp4';
      return {
        id: v.id,                       // 会话内 id：恢复时用于把 regions/frames/offsets 映射回视频
        name: v.name,
        file: 'v' + i + '.' + ext,
        duration: Number(v.duration) || 0,
        frames: (frames[v.id] || []).length
      };
    });
    const meta = {
      id,
      name: stamp + ' 同帧对比 · ' + vids.map(v => v.name).join(' + '),
      module: 'chronosync',
      createdAt: Date.now(),
      videos,
      regions: state.regions,
      speedRegions: state.speedRegions,
      frames,
      offsets: state.offsets,
      bestOffset: state.bestOffset,
      speedData,
      speedUnit: state.speedUnit
    };
    await csHistoryWrite(id, meta, srcPaths);
    console.log('[history] 已保存同帧记录', id);
    renderStoragePanel();
  } catch (e) {
    if (_csHistoryCsSig === sig) _csHistoryCsSig = '';
    console.warn('[history] 同帧保存失败:', e && e.message || e);
  }
}

// 供原生在应用退到后台/关闭时调用（安卓 onPause、桌面关闭前）；返回 Promise 便于等待完成
window.csSaveHistoryOnExit = function () {
  const tasks = [];
  try {
    if ((ssState.videos || []).length) tasks.push(Promise.resolve(csHistorySaveSpeedscope()).catch(() => {}));
    if ((state.videos || []).length) tasks.push(Promise.resolve(csHistorySaveChronosync()).catch(() => {}));
  } catch (_) {}
  return Promise.all(tasks);
};

// 桌面端：Rust 拦截窗口关闭后先发事件，这里存档完成再真正关闭
if (window.__TAURI__ && window.__TAURI__.event && typeof window.__TAURI__.event.listen === 'function') {
  window.__TAURI__.event.listen('cs://close-requested', async () => {
    try { await window.csSaveHistoryOnExit(); } catch (_) {}
    try { await window.__TAURI__.core.invoke('close_window'); } catch (_) {}
  }).catch(() => {});
}

// 兜底：识别完成后 2 分钟静默存档一次，避免没按返回键直接退出应用导致结果丢失
let _csHistoryFallbackTimer = null;
function csScheduleHistoryFallback() {
  if (!csHasNativeStorage()) return;
  if (_csHistoryFallbackTimer) clearTimeout(_csHistoryFallbackTimer);
  _csHistoryFallbackTimer = setTimeout(() => {
    _csHistoryFallbackTimer = null;
    csHistorySaveSpeedscope();
  }, 120000);
}

const CS_HISTORY_MODULE_LABEL = { speedscope: '片段对比', chronosync: '同帧对比' };

/** 渲染历史记录面板（主页下方；点击打开/查看详情，长按/右键删除） */
async function renderStoragePanel() {
  const row = document.getElementById('storagePanel');
  const body = document.getElementById('storageBody');
  const summary = document.getElementById('storageSummary');
  if (!row || !body || !summary) return;
  if (!csHasNativeStorage()) { row.hidden = true; return; }

  let items;
  try {
    items = await csHistoryList();
  } catch (e) {
    row.hidden = true;
    console.warn('[history] 列举失败:', e);
    return;
  }
  row.hidden = false;

  const total = items.reduce((s, it) => s + (it.totalSize || 0), 0);
  summary.innerHTML = items.length === 0
    ? `${icon('check')} 暂无历史记录（完成一次识别后自动保存）`
    : `共 <strong>${items.length}</strong> 条记录 · 占用 <strong>${csFmtSize(total)}</strong>` +
      `<br><small class="storage-hint">点击打开 · 长按删除单条</small>`;

  body.innerHTML = items.length === 0 ? '' : items.map((it, i) => {
    const label = CS_HISTORY_MODULE_LABEL[it.module] || '记录';
    const d = new Date(it.createdAt || Date.now());
    const pad = n => String(n).padStart(2, '0');
    const time = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const cleanName = String(it.name || '').replace(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} /, '');
    return `<span class="storage-item" data-idx="${i}" title="${escapeHTML(it.name)}">
      <span class="storage-item-main">
        <span class="storage-item-name">${escapeHTML(cleanName)}</span>
        <span class="storage-item-meta">${label} · ${it.videoCount || 0} 个视频 · ${csFmtSize(it.totalSize || 0)} · ${time}</span>
      </span>
    </span>`;
  }).join('');

  // 点击打开（先看详情再确认）；长按（600ms）或右键删除；滚动（移动>10px）取消长按
  Array.from(body.querySelectorAll('.storage-item')).forEach(el => {
    const idx = Number(el.dataset.idx);
    const it = items[idx];
    if (!it) return;
    let timer = null, startX = 0, startY = 0, longFired = false;
    const clear = () => {
      if (timer) { clearTimeout(timer); timer = null; }
      el.classList.remove('pressing');
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      startX = e.clientX || 0;
      startY = e.clientY || 0;
      longFired = false;
      el.classList.add('pressing');
      timer = setTimeout(() => {
        timer = null;
        longFired = true;
        el.classList.remove('pressing');
        csHistoryDeleteEntry(it.id, it.name);
      }, 600);
    });
    el.addEventListener('pointermove', (e) => {
      if (!timer) return;
      if (Math.abs((e.clientX || 0) - startX) > 10 || Math.abs((e.clientY || 0) - startY) > 10) clear();
    });
    el.addEventListener('pointerup', () => {
      const wasLong = longFired;
      clear();
      if (!wasLong) csHistoryShowEntry(it.id);
    });
    el.addEventListener('pointerleave', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      clear();
      csHistoryDeleteEntry(it.id, it.name);
    });
  });

  const clearBtn = document.getElementById('storageClearBtn');
  if (clearBtn) clearBtn.disabled = items.length === 0;
}

/** 查看一条历史记录详情（视频清单 + 识别数据概览） */
async function csHistoryShowEntry(id) {
  try {
    const meta = await csHistoryLoad(id);
    const vids = meta.videos || [];
    const data = meta.speedData || {};
    const lines = [];
    lines.push(`模块：${CS_HISTORY_MODULE_LABEL[meta.module] || meta.module || '记录'}`);
    lines.push(`时间：${new Date(meta.createdAt || Date.now()).toLocaleString('zh-CN')}`);
    lines.push('');
    lines.push('视频：');
    vids.forEach(v => {
      const dur = Number(v.duration) || 0;
      lines.push(`· ${v.name}${dur ? '（' + dur.toFixed(1) + 's）' : ''}`);
    });
    const ids = Object.keys(data);
    if (ids.length) {
      const totalPts = ids.reduce((s, k) => s + (data[k] || []).length, 0);
      lines.push('');
      lines.push(`识别结果：${ids.length} 个视频 · 共 ${totalPts} 个采样点`);
      const first = data[ids[0]] || [];
      if (first.length) {
        const speeds = first.map(p => p.speed).filter(s => typeof s === 'number' && isFinite(s) && s > 0);
        if (speeds.length) {
          lines.push(`速度范围：${Math.min.apply(null, speeds).toFixed(1)} ~ ${Math.max.apply(null, speeds).toFixed(1)} km/h`);
        }
      }
    }
    // 同帧对比记录：显示逐帧读取数量与各视频对齐偏移
    const frames = meta.frames || {};
    const frameIds = Object.keys(frames);
    if (frameIds.length) {
      const totalFrames = frameIds.reduce((s, k) => s + (frames[k] || []).length, 0);
      lines.push('');
      lines.push(`识别结果：${frameIds.length} 个视频 · 共 ${totalFrames} 帧读数`);
      const offs = meta.offsets || {};
      const oldIds = csHistoryOldIds(meta);
      const parts = vids.map((mv, i) => {
        const o = offs[oldIds[i]];
        return (typeof o === 'number' && Math.abs(o) > 0.0005)
          ? `${mv.name.replace(/\.[^.]+$/, '')}: ${o > 0 ? '+' : ''}${o.toFixed(3)}s`
          : null;
      }).filter(Boolean);
      if (parts.length) lines.push(`对齐偏移：${parts.join('，')}`);
    }
    if (meta.segmentRange) {
      lines.push('');
      lines.push(`路程范围：${meta.segmentRange.start}% ~ ${meta.segmentRange.end}%`);
    }
    lines.push('');
    lines.push('可点「打开」直接从应用内副本恢复，原视频删除也不影响。');
    const ok = await showConfirm('历史记录详情', lines.join('\n'), {
      confirmLabel: '打开',
      cancelLabel: '关闭'
    });
    if (ok) await csHistoryOpen(id);
  } catch (e) {
    showAlert('读取失败', String(e.message || e), 'x-circle');
  }
}

// ===== 从历史记录打开：恢复视频副本 + 识别数据 =====
// 历史任务目录里的视频副本播放方式：
// · 桌面 Tauri：asset 协议（convertFileSrc，原生支持 Range，可直接给 <video>）
// · 安卓 WebView：/history/ 由 MainActivity 拦截，但 WebView 对拦截流会强制按 Range
//   再切一次（直接给 <video> 会解码失败 code=4），因此先 fetch 成完整 Blob 再转 objectURL。
//   实测 15MB 视频 fetch≈170ms、seek 精确，代价可接受。
function csHistoryVideoUrl(absPath) {
  if (!absPath) return null;
  if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.convertFileSrc === 'function') {
    try { return window.__TAURI__.core.convertFileSrc(String(absPath)); } catch (_) { return null; }
  }
  const p = String(absPath).replace(/\\/g, '/');
  const idx = p.indexOf('/history/');
  if (idx >= 0) return 'https://appassets.androidplatform.net' + p.slice(idx);
  return null;
}

/** 安卓端把历史视频的拦截 URL 转成 Blob objectURL（避免 WebView 对拦截流二次 Range 切片） */
async function csHistoryBlobUrl(url) {
  if (!url || !/appassets\.androidplatform\.net\/history\//.test(url)) return url;
  const resp = await fetch(url);   // 不带 Range：拿完整文件
  if (!resp.ok) throw new Error('读取历史视频失败（HTTP ' + resp.status + '）');
  // 大视频整文件读进内存有 OOM 风险，超过 500MB 明确拒绝（正常跑图单条远小于此）
  const len = Number(resp.headers.get('Content-Length') || 0);
  if (len > 500 * 1024 * 1024) throw new Error('历史视频过大（>' + Math.round(len / 1048576) + 'MB），无法载入，请用原视频重新分析');
  return URL.createObjectURL(await resp.blob());
}

/**
 * 构造「旧 id → 新 id」映射。
 * 新记录 videos 带 id，直接一对一；旧记录没有 id，则用某个数据字段的 keys 按顺序兜底。
 * 注意：这里返回的映射仅用于「key 恰好等于某个视频旧 id」的情况；
 * 字段自身 key 顺序与 videos 不一致时，csHistoryRemap 会再按字段自己的 keys 顺序兜底。
 */
function csHistoryOldIds(meta) {
  const list = meta.videos || [];
  const keyed = ['speedData', 'frames', 'regions', 'speedRegions', 'offsets']
    .map(k => Object.keys(meta[k] || {}))
    .find(ids => ids.length >= list.length) ||
    ['speedData', 'frames', 'regions', 'speedRegions', 'offsets']
      .map(k => Object.keys(meta[k] || {}))
      .find(ids => ids.length > 0) || [];
  return list.map((mv, i) => mv.id || keyed[i] || null);
}

async function csHistoryBuildVideos(meta) {
  const list = meta.videos || [];
  const createdBlobs = [];   // 记录本次创建的 blob URL，中途失败时统一回收
  try {
    const newIds = list.map(() => generateId());
    const oldIds = csHistoryOldIds(meta);
    const videos = [];
    for (let i = 0; i < list.length; i++) {
      const mv = list[i];
      const abs = mv.absPath || '';
      let url = csHistoryVideoUrl(abs);
      if (!url) throw new Error('当前环境无法读取历史视频文件（缺少原生文件访问）');
      url = await csHistoryBlobUrl(url);
      if (/^blob:/.test(url)) createdBlobs.push(url);
      videos.push({
        id: newIds[i],
        name: mv.name || `视频${i + 1}`,
        url,
        duration: Number(mv.duration) || 0,
        nativePath: abs || undefined
      });
    }
    return { videos, oldIds, newIds };
  } catch (e) {
    // 部分失败：回收已创建的 blob，避免几十 MB 内存泄漏
    createdBlobs.forEach(u => { try { URL.revokeObjectURL(u); } catch (_) {} });
    throw e;
  }
}

/**
 * 把以「旧视频 id」为键的数据映射到新视频 id。
 * - 新记录：key 命中 oldIds，按 id 精确映射（最稳）。
 * - 旧记录：key 未命中（oldIds 全 null），按该字段 key 的排列顺序对应 videos 顺序；
 *   这样即使 speedData/frames/regions 的键集合不同，也不会互相干扰丢数据。
 */
function csHistoryRemap(src, oldIds, newIds) {
  const out = {};
  if (!src) return out;
  const keys = Object.keys(src);
  const hasRealIds = oldIds.some(id => id != null);
  keys.forEach((k, keyIdx) => {
    let i = oldIds.indexOf(k);
    if (i < 0 && !hasRealIds) {
      // 旧记录没有 id：按字段自身的 key 顺序对应视频顺序
      i = keyIdx < newIds.length ? keyIdx : -1;
    }
    if (i >= 0 && newIds[i] != null) out[newIds[i]] = src[k];
  });
  return out;
}

async function csHistoryOpen(id) {
  let meta;
  try {
    meta = await csHistoryLoad(id);
  } catch (e) {
    showAlert('打开失败', String(e.message || e), 'x-circle');
    return;
  }
  let built;
  try {
    built = await csHistoryBuildVideos(meta);
  } catch (e) {
    showAlert('打开失败', String(e.message || e), 'x-circle');
    return;
  }
  if (meta.module === 'speedscope') {
    csHistoryOpenSpeedscope(meta, built);
  } else {
    csHistoryOpenChronosync(meta, built);
  }
}

function csHistoryOpenChronosync(meta, built) {
  const { videos, oldIds, newIds } = built;
  clearChronoSyncData();
  state.videos = videos;
  state.regions = csHistoryRemap(meta.regions, oldIds, newIds);
  state.speedRegions = csHistoryRemap(meta.speedRegions, oldIds, newIds);
  state.frames = csHistoryRemap(meta.frames, oldIds, newIds);
  state.offsets = csHistoryRemap(meta.offsets, oldIds, newIds);
  state.speedData = csHistoryRemap(meta.speedData, oldIds, newIds);
  state.speedUnit = meta.speedUnit === 'mph' ? 'mph' : 'kmh';
  state.bestOffset = Number(meta.bestOffset) || 0;
  // 与存档签名公式严格一致：离开时若没有重新分析/生成曲线，不再复制一份历史
  const rFrames = state.frames, rSpeed = state.speedData;
  _csHistoryCsSig = 'cs|' + state.videos.map(v => v.name).join('|') + '#' +
    state.videos.map(v => (rFrames[v.id] || []).length).join(',') +
    '#' + state.videos.map(v => (rSpeed[v.id] || []).length).join(',') +
    '#' + state.speedUnit;
  // 恢复后同步单位按钮高亮
  try { csSetSpeedUnit(state.speedUnit); } catch (_) {}

  enterModule('chronosync');
  renderVideoList();
  updateButtons();

  // 直接进入步骤3：已有识别结果，不再重新 OCR
  document.querySelectorAll('.step').forEach(s => s.classList.add('hidden'));
  document.getElementById('step3').classList.remove('hidden');
  state.currentStep = 3;
  updateStepper('cs', 3);
  window.scrollTo(0, 0);
  const resultEl = document.getElementById('analysisResult');
  if (resultEl) resultEl.innerHTML = '<div class="done">已从历史记录恢复（使用应用内视频副本，无需原文件）</div>';
  initSync();
}

function csHistoryOpenSpeedscope(meta, built) {
  const { videos, oldIds, newIds } = built;
  clearSpeedScopeData();
  ssState.videos = videos;
  ssState.regions = csHistoryRemap(meta.regions, oldIds, newIds);
  ssState.speedData = csHistoryRemap(meta.speedData, oldIds, newIds);
  ssState.scanResults = csHistoryRemap(meta.scanResults, oldIds, newIds);
  ssState.segmentRange = meta.segmentRange || { start: 0, end: 100 };
  ssState.speedUnit = meta.speedUnit === 'mph' ? 'mph' : 'kmh';
  ssState.speedMode = meta.speedMode === 'real' ? 'real' : 'display';
  const rData = ssState.speedData, rRange = ssState.segmentRange || {};
  _csHistorySig = ssState.videos.map(v => v.name).join('|') + '#' +
    ssState.videos.map(v => (rData[v.id] || []).length).join(',') +
    '#' + rRange.start + '-' + rRange.end +
    '#' + ssState.videos.map(v => {
      const r = (ssState.scanResults || {})[v.id];
      return r ? (r.startTime + '~' + r.endTime) : '-';
    }).join(',');

  enterModule('speedscope');
  ssRenderVideoList();
  try { ssSetSpeedUnit(ssState.speedUnit); } catch (_) {}
  // 速度模式按钮高亮与恢复的数据模式保持一致（ssSetSpeedMode 的 === 早退无法直接复用）
  try { ssSyncSpeedModeUI(ssState.speedMode); } catch (_) {}
  const rs = document.getElementById('ss-rangeStart');
  const re = document.getElementById('ss-rangeEnd');
  if (rs) rs.value = ssState.segmentRange.start;
  if (re) re.value = ssState.segmentRange.end;

  // 直接进入步骤3：已有扫描结果，不再重新识别
  document.querySelectorAll('#page-speedscope .step').forEach(s => s.classList.add('hidden'));
  document.getElementById('ss-step3').classList.remove('hidden');
  ssState.currentStep = 3;
  updateStepper('ss', 3);
  window.scrollTo(0, 0);
  const resultEl = document.getElementById('ss-analysisResult');
  if (resultEl) resultEl.innerHTML = '<div class="done">已从历史记录恢复（使用应用内视频副本，无需原文件）</div>';

  // 兼容早期记录：scanResults 缺失时用速度数据补出片段区间
  for (const v of ssState.videos) {
    const cur = ssState.scanResults[v.id];
    if (cur && cur.frames && cur.startTime !== undefined) continue;
    const pts = (ssState.speedData && ssState.speedData[v.id]) || [];
    if (pts.length) {
      const times = pts.map(pp => pp && pp.time).filter(t => typeof t === 'number' && isFinite(t));
      ssState.scanResults[v.id] = {
        frames: pts,
        startTime: times.length ? Math.min(...times) : 0,
        endTime: times.length ? Math.max(...times) : (v.duration || 0)
      };
    }
  }

  ssDisplaySegmentComparison();

  // 导出视频区不依赖速度曲线（片段裁剪本身就能导出），恢复后始终显示
  const exportSection = document.getElementById('ssExportVideoSection');
  if (exportSection) { exportSection.classList.remove('hidden'); exportSection.style.display = ''; }
  try { ssRefreshExportUI(); } catch (_) {}

  // 记录里带速度曲线数据时，一并恢复图表与曲线导出按钮
  const hasCurve = Object.keys(ssState.speedData || {}).some(k => (ssState.speedData[k] || []).length);
  if (hasCurve) {
    const chartContainer = document.getElementById('ss-segmentChartContainer');
    if (chartContainer) { chartContainer.classList.remove('hidden'); chartContainer.style.display = ''; }
    try { ssDrawChart(); } catch (e) { console.warn('[history] 图表恢复失败:', e); }
    try { ssSetExportButtonsEnabled(true); } catch (_) {}
  }
}

async function csHistoryDeleteEntry(id, name) {
  const clean = String(name || '').replace(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} /, '');
  const ok = await showConfirm('删除这条历史记录？', `将删除「${clean}」及其视频文件。此操作不可恢复。`);
  if (!ok) return;
  try {
    await csHistoryDelete(id);
    await renderStoragePanel();
  } catch (e) {
    showAlert('删除失败', String(e.message || e), 'x-circle');
  }
}

async function csClearStorageAll() {
  const ok = await showConfirm('清除全部历史记录？', '将删除所有历史记录及其视频文件。此操作不可恢复。');
  if (!ok) return;
  try {
    const freed = await csHistoryClear();
    await renderStoragePanel();
    showAlert('已清除', `已释放 ${csFmtSize(freed)} 磁盘空间`, 'check');
  } catch (e) {
    showAlert('清除失败', String(e.message || e), 'x-circle');
  }
}

// ===== 导出预估（与导出的码率公式保持一致） =====
function csEstimateBitrate(targetHeight, targetFps, bitrateMulti) {
  const estVh = Math.min(targetHeight, 1080);
  return Math.round(8_000_000 * (estVh / 1080) * (targetFps / 30) * bitrateMulti);
}

function csFormatEstimate(durationSec, bitrateBps) {
  const bytes = (bitrateBps * Math.max(0, durationSec)) / 8;
  const mb = bytes / 1048576;
  const size = mb >= 10 ? mb.toFixed(0) : mb.toFixed(1);
  const total = Math.round(Math.max(0, durationSec));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${icon('clock')}<span>预计约 <strong>${size} MB</strong> · 时长 ${mm}:${String(ss).padStart(2, '0')}</span>`;
}

// ===== 导出预设 / 高级设置 =====
const CS_RES_OPTIONS = [480, 720, 1080, 1440, 2160];
const CS_FPS_OPTIONS = [25, 30, 60, 90, 120];
const CS_BITRATE_MULTI = { low: 0.5, normal: 1, high: 2 };
const CS_EXPORT_PRESETS = {
  fast: { res: 0, fps: 0, bitrate: 'low' },
  standard: { res: 2, fps: 1, bitrate: 'normal' },
  high: { res: 3, fps: 2, bitrate: 'high' },
};

function toggleExportAdvanced(scope) {
  const isCs = scope === 'cs';
  const adv = document.getElementById(isCs ? 'exportAdvanced' : 'ssExportAdvanced');
  const btn = document.getElementById(isCs ? 'exportAdvancedToggle' : 'ssExportAdvancedToggle');
  if (!adv) return;
  const open = !adv.classList.toggle('hidden');
  if (btn) btn.classList.toggle('open', open);
}

/**
 * 绑定一套导出控件：预设按钮、高级折叠、预估体积/时长。
 * cfg: { resId, fpsId, resValId, fpsValId, bitrateId, presetsId, estimateId, durationSec }
 */
function initExportControls(cfg) {
  const res = document.getElementById(cfg.resId);
  const fps = document.getElementById(cfg.fpsId);
  const presets = document.getElementById(cfg.presetsId);
  const estimate = document.getElementById(cfg.estimateId);
  if (!res || !fps || !presets) return null;

  let duration = cfg.durationSec || 0;

  const activeBitrate = () => {
    const box = document.getElementById(cfg.bitrateId);
    const b = box && box.querySelector('.bitrate-btn.active');
    return (b && b.dataset.val) || 'normal';
  };

  const refreshEstimate = () => {
    if (!estimate) return;
    const h = CS_RES_OPTIONS[Number(res.value)] || 1080;
    const f = CS_FPS_OPTIONS[Number(fps.value)] || 30;
    const bps = csEstimateBitrate(h, f, CS_BITRATE_MULTI[activeBitrate()] || 1);
    estimate.innerHTML = csFormatEstimate(duration, bps);
  };

  const applyPreset = (name) => {
    const p = CS_EXPORT_PRESETS[name];
    if (!p) return;
    res.value = String(p.res);
    fps.value = String(p.fps);
    // 触发既有监听，让分辨率/帧率文字同步更新
    res.dispatchEvent(new Event('input', { bubbles: true }));
    fps.dispatchEvent(new Event('input', { bubbles: true }));
    const box = document.getElementById(cfg.bitrateId);
    if (box) {
      box.querySelectorAll('.bitrate-btn').forEach(b => b.classList.toggle('active', b.dataset.val === p.bitrate));
    }
    presets.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b.dataset.preset === name));
    refreshEstimate();
  };

  presets.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });
  res.addEventListener('input', refreshEstimate);
  fps.addEventListener('input', refreshEstimate);
  const bitrateBox = document.getElementById(cfg.bitrateId);
  if (bitrateBox) bitrateBox.querySelectorAll('.bitrate-btn').forEach(b => b.addEventListener('click', refreshEstimate));

  // 用当前滑杆值反推高亮哪个预设
  const matched = Object.keys(CS_EXPORT_PRESETS).find(k => {
    const p = CS_EXPORT_PRESETS[k];
    return Number(res.value) === p.res && Number(fps.value) === p.fps;
  });
  presets.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b.dataset.preset === matched));
  refreshEstimate();

  return {
    /** 扫描完成后用真实片段时长刷新预估 */
    refresh: (d) => { if (typeof d === 'number' && isFinite(d)) duration = d; refreshEstimate(); },
    applyPreset,
  };
}

// ===== 全局日志：环形缓冲 + 悬浮面板 + 导出 txt（原生环境显示入口）=====
const CS_LOG_MAX = 600;
const csLogs = [];
// 启动时清空历史日志（每次刷新都从空开始，避免堆积旧 log 影响性能）
try { localStorage.removeItem('csLogs'); } catch (_) {}
function csLog(tag, msg, thumb = null) {
  try {
    const d = new Date();
    const pad = (n, w = 2) => String(n).padStart(w, '0');
    const ts = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
    csLogs.push({ ts, tag: String(tag), msg: String(msg).slice(0, 500), thumb });
    if (csLogs.length > CS_LOG_MAX) csLogs.splice(0, csLogs.length - CS_LOG_MAX);
  } catch (_) {}
}
function escapeHTML(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ===== 全局状态 =====
const state = {
  videos: [],              // [{id, file, url, name, duration}]
  currentStep: 1,          // 当前向导步骤（顶部步骤条用）
  regions: {},             // {videoId: {x, y, w, h}} 计时器区域百分比
  speedRegions: {},        // {videoId: {x, y, w, h}} 速度区域百分比（速度曲线用）
  speedData: {},           // {videoId: [{time, speed}]} 速度曲线数据
  speedUnit: 'kmh',        // 'kmh' | 'mph'
  frames: {},              // {videoId: [{videoTime, timerValue}]}
  offsets: {},             // {videoId: offsetSeconds}
  bestOffset: 0,           // 最佳偏移量
  isPlaying: false,
  syncRAF: null,
  exporting: false,
  currentPage: 'home',     // 当前页面
  pendingExit: null        // 待确认的退出目标
};

// ============================================================
// ===== Master-Slave 视频同步引擎（两个板块共用）=====
// ============================================================
// 核心原则：
// - 不使用 timeupdate / setInterval 高频同步
// - 播放过程中不持续覆盖 currentTime（避免反复 seek / 重新解码导致卡顿）
// - master 作为唯一时间源，slaves 通过 playbackRate（±5%）追赶
// - 误差 < 50ms：不处理，让浏览器自然播放
// - 误差 50~300ms：调整 slave.playbackRate 慢慢追赶，不 seek
// - 误差 > 300ms：执行一次 currentTime 校正，然后恢复 1.0
// - 检测循环：requestVideoFrameCallback 优先，降级 requestAnimationFrame
// - 支持不同 fps / 分辨率 / 码率的视频混合同步
// - heavy 模式（4K / 120fps+ / 高码率）：降低同步检查频率、放宽阈值，减小 CPU/GPU 压力
function createSyncEngine(cfg) {
  const {
    master,          // master video 元素
    slaves,          // [{ video, offset }]  slave 视频及其相对 master 的偏移（秒）
    getStart,        // (video) => number    播放开始前的 seek 目标（秒）
    getEnd,          // () => number|null    播放终点（秒），null 表示不限制
    onProgress,      // (masterTime) => void UI 进度更新（内部节流 ~100ms）
    onEnd,           // () => void           master 到达终点
    onStateChange    // (playing) => void    按钮/状态同步
  } = cfg;

  let playing = false;
  let rafId = null;       // rAF 回调 id
  let rvfcId = null;      // requestVideoFrameCallback id
  let masterPausedTicks = 0;  // master 连续 paused 的帧数（play 启动瞬间有宽限）
  let lastProgress = -1;
  let lastTick = 0;
  let seeking = false;    // seekTo 进行中标记，防止 onProgress 用旧值覆盖滑块
  let fpsSamples = [];    // rVFC 帧间隔采样（估算 fps）
  let fpsReady = false;
  let heavy = false;      // 高负载模式（4K/高fps/高码率）
  // 运行时帧间隔监控：用于动态节流（系统卡顿时减少同步频率）
  let recentFrameGaps = [];   // 最近 N 帧的 mediaTime 间隔
  let dynamicSkip = 1;        // 动态跳过的帧数（1=每帧同步，2=每2帧同步一次，...）

  const SYNC_DEAD = 0.05;   // 50ms 死区：低于此不处理
  const SYNC_HARD = 0.30;   // 300ms：超过则单次 seek 校正
  const RATE_MIN = 0.95;
  const RATE_MAX = 1.05;
  const HEAVY_RATE_MIN = 0.98;
  const HEAVY_RATE_MAX = 1.02;
  const HEAVY_SYNC_DEAD = 0.08;  // heavy 模式放宽死区

  function allVideos() {
    return [master, ...slaves.map(s => s.video)];
  }

  function getOffset(video) {
    if (video === master) return 0;
    const s = slaves.find(x => x.video === video);
    return s ? (s.offset || 0) : 0;
  }

  function cancelLoop() {
    if (rvfcId !== null && master && 'cancelVideoFrameCallback' in master) {
      try { master.cancelVideoFrameCallback(rvfcId); } catch (_) {}
    }
    rvfcId = null;
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function stopAll(keepPlaying) {
    allVideos().forEach(v => {
      v.pause();
      v.playbackRate = 1.0;
    });
    if (!keepPlaying) {
      playing = false;
      cancelLoop();
    }
  }

  function seekAll(time, opts) {
    allVideos().forEach(v => {
      let target = (opts && opts.targetFor) ? opts.targetFor(v) : time + getOffset(v);
      const dur = v.duration || 0;
      // clamp 到片段范围（如果有 start/end）或全视频范围
      const s = slaves.find(x => x.video === v);
      const minT = (s && s.start != null) ? s.start : 0;
      const maxT = (s && s.end != null) ? s.end : (dur > 0 ? dur : target);
      const clamped = Math.max(minT, Math.min(target, maxT));
      if (Math.abs(v.currentTime - clamped) > 0.05) v.currentTime = clamped;
      v.playbackRate = 1.0;
    });
  }

  // 估算 master 的 fps（用 rVFC 的 mediaTime 间隔），用于判定 heavy 模式
  function onMasterFrame(now, meta) {
    if (!playing) return;
    const t = meta && typeof meta.mediaTime === 'number' ? meta.mediaTime : null;
    if (t !== null) {
      if (fpsSamples.length > 0) {
        const gap = t - fpsSamples[fpsSamples.length - 1];
        if (gap > 0 && gap < 1) fpsSamples.push(t);
      } else {
        fpsSamples.push(t);
      }
      // 运行时帧间隔监控：保留最近 30 帧间隔，估算实际渲染帧率
      if (t !== null && meta && typeof meta.mediaTime === 'number') {
        if (recentFrameGaps.length > 0) {
          const g = t - recentFrameGaps[recentFrameGaps.length - 1];
          if (g > 0 && g < 1) recentFrameGaps.push(t);
        } else {
          recentFrameGaps.push(t);
        }
        if (recentFrameGaps.length > 30) recentFrameGaps.shift();
        // 根据最近帧间隔动态调整跳过率：<25fps → skip 2；<20fps → skip 3
        if (recentFrameGaps.length >= 10) {
          const lastGaps = [];
          for (let i = recentFrameGaps.length - 10; i < recentFrameGaps.length; i++) {
            lastGaps.push(recentFrameGaps[i] - recentFrameGaps[i - 1]);
          }
          lastGaps.sort((a, b) => a - b);
          const medGap = lastGaps[Math.floor(lastGaps.length / 2)];
          if (medGap > 0.05) dynamicSkip = 3;        // <20fps
          else if (medGap > 0.04) dynamicSkip = 2;   // <25fps
          else dynamicSkip = 1;                       // >=25fps
        }
      }
      if (fpsSamples.length >= 30 && !fpsReady) {
        fpsReady = true;
        const gaps = [];
        for (let i = 1; i < fpsSamples.length; i++) gaps.push(fpsSamples[i] - fpsSamples[i - 1]);
        gaps.sort((a, b) => a - b);
        const med = gaps[Math.floor(gaps.length / 2)];
        const fps = med > 0 ? Math.round(1 / med) : 30;
        // 4K 或 120fps+ → heavy
        const mw = master.videoWidth || 0, mh = master.videoHeight || 0;
        const bigRes = mw * mh >= 3840 * 2160; // 4K
        const highFps = fps >= 90;
        if (bigRes || highFps) {
          heavy = true;
          console.log('[SyncEngine] heavy 模式: ' + mw + 'x' + mh + ' @' + fps + 'fps');
        } else {
          console.log('[SyncEngine] normal 模式: ' + mw + 'x' + mh + ' @' + fps + 'fps');
        }
      }
    }
    // 同步检查（rVFC 驱动：每个视频帧做一次同步，精确且低开销）
    syncStep();
    if (!playing) return;
    if ('requestVideoFrameCallback' in master) {
      rvfcId = master.requestVideoFrameCallback(onMasterFrame);
    }
  }

  // 核心同步步进：进度更新 + 终点检测 + slave 追赶
  let lastSyncStep = 0;
  function syncStep() {
    if (!playing) return;
    // 双驱动（rVFC + rAF）节流：40ms 内只执行一次
    const nowMs = performance.now();
    if (nowMs - lastSyncStep < 40) return;
    lastSyncStep = nowMs;
    if (!master) return;
    if (master.paused) {
      // 宽限：play() 是异步的，刚启动的前几帧 paused 可能仍为 true。
      // 连续约 0.5 秒都没播起来才判定为意外暂停（用户点了视频、缓冲失败等）。
      masterPausedTicks++;
      if (masterPausedTicks <= 15) return;
      // master 意外暂停 → 暂停全部保持同步
      stopAll(false);
      if (onStateChange) onStateChange(false);
      return;
    }
    masterPausedTicks = 0;
    // master 缓冲中（readyState < 2 = HAVE_CURRENT_DATA）：跳过本帧同步，避免等待期间积累漂移
    if (master.readyState < 2) return;
    let mt = master.currentTime;

    // 终点检测：master 到达终点（先 clamp 防止短暂超出）
    const end = getEnd ? getEnd() : null;
    if (end !== null && mt >= end) {
      master.currentTime = end;
      stopAll(false);
      if (onEnd) onEnd();
      return;
    }

    // 进度更新（~200ms 节流，减少主线程 reflow 抢占）
    if (mt - lastProgress >= 0.2) {
      lastProgress = mt;
      if (onProgress) onProgress(mt);
    }

    // 同步 slaves（heavy 模式每 3 帧检查一次，运行时低帧率时再放宽）
    lastTick++;
    const effectiveSkip = heavy ? 3 : dynamicSkip;
    if (effectiveSkip > 1 && lastTick % effectiveSkip !== 0) return;

    const dead = heavy ? HEAVY_SYNC_DEAD : SYNC_DEAD;
    const rateMin = heavy ? HEAVY_RATE_MIN : RATE_MIN;
    const rateMax = heavy ? HEAVY_RATE_MAX : RATE_MAX;

    slaves.forEach(s => {
      const v = s.video;
      if (!v) return;
      // slave 缓冲中：跳过本帧，让它自己追赶（避免错误 seek 加重缓冲）
      if (v.readyState < 2) return;
      let target = mt + (s.offset || 0);

      // clamp 到 slave 的片段范围 [start, end]，防止播放中超出
      if (s.start != null && target < s.start) target = s.start;
      if (s.end != null && target >= s.end) {
        // slave 已到终点：seek 到终点并暂停，不再空跑
        target = s.end;
        if (!v.paused) { v.pause(); }
        if (Math.abs(v.currentTime - s.end) > 0.05) v.currentTime = s.end;
        v.playbackRate = 1.0;
        return;
      }

      // 负偏移：slave 内容还没到出现时间 → 保持暂停在起点，等 master 追上
      if (target < 0) {
        if (!v.paused) { v.pause(); s._enginePaused = true; }
        return;
      }

      // 负偏移等待结束 → 恢复播放，从起点自然追赶
      if (v.paused && s._enginePaused) {
        s._enginePaused = false;
        v.play().catch(() => {});
        return;
      }

      // slave 暂停中：如果是浏览器拒绝/中断了 play()（自动播放策略、解码器繁忙等），
      // 只要它仍在自己的区间内，就主动恢复，否则会出现「主视频在播、某个片段一直不动」。
      if (v.paused) {
        if (playing && target >= (s.start != null ? s.start : 0) && (s.end == null || target < s.end)) {
          v.play().catch(() => {});
        }
        return;
      }

      const drift = v.currentTime - target;
      const abs = Math.abs(drift);

      if (abs > SYNC_HARD) {
        // 误差过大：单次校正 + 恢复速率（播放中唯一允许覆盖 currentTime 的场景）
        v.currentTime = target;
        v.playbackRate = 1.0;
      } else if (abs > dead) {
        // 中等误差：playbackRate 微调追赶（落后加速，超前减速）
        const corr = Math.max(rateMin - 1, Math.min(rateMax - 1, -drift * 0.3));
        v.playbackRate = 1.0 + corr;
      } else {
        v.playbackRate = 1.0;
      }
    });
  }

  let lastTickTime = 0;
  let rafFpsSamples = [];
  let rafFpsReady = false;

  function tick(now) {
    if (!playing) return;
    rafId = requestAnimationFrame(tick);

    // Heavy mode detection for rAF fallback (mirrors rVFC onMasterFrame logic)
    const currentNow = performance.now();
    if (lastTickTime > 0) {
      const gap = currentNow - lastTickTime;
      if (gap > 0) rafFpsSamples.push(1000 / gap);
      if (rafFpsSamples.length >= 30 && !rafFpsReady) {
        rafFpsSamples.sort((a, b) => a - b);
        const medianFps = rafFpsSamples[Math.floor(rafFpsSamples.length / 2)];
        rafFpsReady = true;
        heavy = (master.videoWidth * master.videoHeight > 3840 * 2160) || medianFps >= 90;
        if (heavy) {
          console.log('[SyncEngine] rAF heavy 模式: ' + master.videoWidth + 'x' + master.videoHeight + ' @~' + Math.round(medianFps) + 'fps');
        }
      }
    }
    lastTickTime = currentNow;

    syncStep();
  }

  return {
    get isPlaying() { return playing; },
    get isHeavy() { return heavy; },

    // 播放：从当前位置继续（或首次从头开始）→ 等 seeked → 同时 play → 启动同步循环
    play() {
      if (playing) return;
      playing = true;
      fpsSamples = []; fpsReady = false; heavy = false; lastTick = 0; lastTickTime = 0; rafFpsSamples = []; rafFpsReady = false;
      slaves.forEach(s => { s._enginePaused = false; });

      // 判断是否从当前位置继续：master 已在片段范围内（用户拖过进度条 / 中途暂停）
      const masterStart = getStart ? getStart(master) : 0;
      const masterEnd = getEnd ? getEnd() : null;
      // 已停在终点（含拖到超过终点的多出部分）→ 保持暂停，不重新播放
      if (masterEnd !== null && master.currentTime >= masterEnd - 0.05) {
        playing = false;
        return;
      }
      const resumeFrom = master.currentTime > masterStart + 0.1
        ? master.currentTime - masterStart
        : 0;

      const seekPromises = allVideos().map(v => new Promise(resolve => {
        let target;
        if (resumeFrom > 0) {
          // 从暂停位置继续：每个视频对齐到 自己的起点 + resumeFrom
          const s = slaves.find(x => x.video === v);
          target = getStart(v) + resumeFrom;
          const minT = (s && s.start != null) ? s.start : 0;
          const maxT = (s && s.end != null) ? s.end : (v.duration || 0);
          target = Math.max(minT, Math.min(target, maxT));
        } else {
          target = getStart(v);
        }
        const dur = v.duration || 0;
        const clamped = Math.max(0, Math.min(target, dur > 0 ? dur : target));
        if (Math.abs(v.currentTime - clamped) < 0.1) { resolve(); return; }
        const onSeeked = () => { v.removeEventListener('seeked', onSeeked); resolve(); };
        v.addEventListener('seeked', onSeeked);
        v.currentTime = clamped;
        setTimeout(() => { v.removeEventListener('seeked', onSeeked); resolve(); }, 3000); // 超时防卡死
      }));

      Promise.all(seekPromises).then(() => {
        if (!playing) return;
        // 等待所有视频缓冲到可播放位置（避免一开播就卡顿）
        const bufferPromises = allVideos().map(v => {
          if (v.readyState >= 3) return Promise.resolve(); // HAVE_FUTURE_DATA 已足够
          return new Promise(resolve => {
            const onCanPlay = () => { v.removeEventListener('canplay', onCanPlay); resolve(); };
            v.addEventListener('canplay', onCanPlay);
            // 超时 3 秒：防止某个视频卡死导致永远不开始
            setTimeout(() => { v.removeEventListener('canplay', onCanPlay); resolve(); }, 3000);
          });
        });

        Promise.all(bufferPromises).then(() => {
          if (!playing) return;
          // 全部同时 play；等 play Promise 完成再启动同步循环。
          // 否则首个帧回调到来时 master.paused 可能还是 true（play 异步未完成），
          // syncStep 会误判成「意外暂停」并 stopAll，表现为点了播放却立刻停住。
          const playPromises = allVideos().map(v => {
            v.playbackRate = 1.0;
            return v.play().catch((e) => {
              console.warn('[SyncEngine] play 被拒绝:', v.id || v.currentSrc, e && e.name, e && e.message);
            });
          });
          Promise.all(playPromises).then(() => {
            if (!playing) return;
            lastProgress = -1;
            masterPausedTicks = 0;
            // rVFC 精确同步 + rAF 兜底：
            // rVFC 只在视频真正出新帧时触发，视频暂停/标签页不可见时会停，
            // 此时没人调用 syncStep，既检测不到边界也无法恢复播放（状态卡在 playing）。
            // rAF 兜底保证 syncStep 持续运行（syncStep 内部有 40ms 节流，双驱动不会翻倍）。
            if (master && 'requestVideoFrameCallback' in master) {
              rvfcId = master.requestVideoFrameCallback(onMasterFrame);
            }
            rafId = requestAnimationFrame(tick);
            if (onStateChange) onStateChange(true);
          });
        });
      });
    },

    // 暂停：全部暂停 + 恢复速率 + 停止循环
    pause() {
      if (!playing) return;
      playing = false;
      cancelLoop();
      allVideos().forEach(v => {
        v.pause();
        v.playbackRate = 1.0;
      });
      if (onStateChange) onStateChange(false);
    },

    // 用户主动 seek（拖动进度条）：暂停并同步设置所有视频 currentTime
    seekTo(time, opts) {
      const wasPlaying = playing;
      stopAll(false);
      // 标记拖动中，防止 onProgress 在 seek 未完成时用旧 currentTime 覆盖滑块
      seeking = true;
      seekAll(time, opts);
      seeking = false;
      if (onProgress) onProgress(time);
      if (onStateChange && wasPlaying) onStateChange(false);
    },

    // 清理（切换页面/重新渲染时调用）
    destroy() {
      playing = false;
      cancelLoop();
      allVideos().forEach(v => {
        v.pause();
        v.playbackRate = 1.0;
      });
    }
  };
}

// ===== 初始化 =====
function init() {
  setupUpload();
  ssInit();
  setupBeforeUnload();
}

// 安卓硬件返回键：由 MainActivity.onBackPressed 调用。
// 工具页走正常「确认返回主页」流程（会存档）；主页则返回 false 让原生退出。
window.csOnAndroidBack = function () {
  const page = state.currentPage;
  if (page && page !== 'home') {
    confirmExit(page);
    return false;   // 已接管，不退出应用
  }
  return true;        // 主页：交回原生 finish()
};

// ===== 刷新/关闭提醒 =====
function setupBeforeUnload() {
  window.addEventListener('beforeunload', (e) => {
    if (state.videos.length > 0) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

// ===== 页面导航 =====
function enterModule(moduleId) {
  document.getElementById('page-home').classList.remove('active');
  document.getElementById(`page-${moduleId}`).classList.add('active');
  state.currentPage = moduleId;
  // 进入工具页时步骤条回到第 1 步（各步骤区块本身由 goToStep 控制显示）
  if (moduleId === 'chronosync') { state.currentStep = 1; updateStepper('cs', 1); }
  if (moduleId === 'speedscope') {
    ssState.currentStep = 1;
    updateStepper('ss', 1);
    ssOcrTestRender();
  }
}

function confirmExit(moduleId) {
  // 扫描进行中 → 中断扫描并直接返回
  if (ssState.scanning && ssState.scanAbortController) {
    ssState.scanAbortController.abort();
    ssState.scanning = false;
    goToHome(moduleId);
    return;
  }

  // 检查是否有数据需要清空
  const hasCSData = state.videos.length > 0 || Object.keys(state.regions).length > 0;
  const hasSSData = ssState.videos.length > 0 || Object.keys(ssState.regions).length > 0;
  
  if (hasCSData || hasSSData) {
    // 显示自定义确认弹窗：原生端会先存档到历史记录，网页端无存档需提示数据丢失
    state.pendingExit = moduleId;
    const modal = document.getElementById('confirmModal');
    const msg = modal.querySelector('.modal-message');
    const sub = modal.querySelector('.modal-submessage');
    if (csHasNativeStorage()) {
      if (msg) msg.textContent = '确认返回主页吗？';
      if (sub) sub.textContent = '本次识别结果会保存到历史记录。';
    } else {
      if (msg) msg.textContent = '返回主页将清空当前所有数据，包括已上传的视频和识别结果。';
      if (sub) sub.textContent = '确定要离开吗？';
    }
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    const firstBtn = modal.querySelector('button');
    if (firstBtn) firstBtn.focus();
  } else {
    // 没有数据，直接返回
    goToHome(moduleId);
  }
}

function closeModal() {
  document.getElementById('confirmModal').classList.add('hidden');
  state.pendingExit = null;
}

// ===== 通用错误提示弹窗 =====
// iconName：SVG 图标名（如 'x-circle' / 'alert' / 'copy'），缺省为错误图标
function showAlert(title, message, iconName) {
  const elTitle = document.getElementById('alertModal-title');
  const elMsg = document.getElementById('alertMessage');
  const elIcon = document.getElementById('alertIcon');
  if (elTitle) elTitle.textContent = title || '出错了';
  if (elMsg) elMsg.textContent = message || '发生了未知错误';
  if (elIcon) elIcon.innerHTML = icon(iconName || 'x-circle');
  const modal = document.getElementById('alertModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    const firstBtn = modal.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }
}

function closeAlert() {
  document.getElementById('alertModal').classList.add('hidden');
  document.getElementById('alertModal').style.display = '';
}

function showConfirm(title, message, opts = {}) {
  const confirmLabel = opts.confirmLabel || '确认';
  const cancelLabel = opts.cancelLabel || '取消';
  const iconName = opts.icon || (confirmLabel === '打开' ? 'folder-open' : 'alert');
  return new Promise(resolve => {
    // 新弹窗打开时，先让旧弹窗的 Promise 以 false 结束（否则旧 await 永久悬空）
    const existing = document.querySelector('.confirm-overlay');
    if (existing && typeof existing._resolveConfirm === 'function') existing._resolveConfirm(false);
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay confirm-overlay';
    overlay.style.display = 'flex';
    overlay.style.zIndex = '1001';
    overlay.innerHTML = `
      <div class="modal-box">
        <div class="modal-icon" aria-hidden="true">${icon(iconName)}</div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-cancel" data-action="cancel"></button>
          <button class="modal-btn modal-btn-confirm" data-action="confirm"></button>
        </div>
      </div>
    `;

    const titleEl = document.createElement('h3');
    titleEl.className = 'modal-title';
    titleEl.textContent = title;
    const msgEl = document.createElement('p');
    msgEl.className = 'modal-message';
    msgEl.textContent = message;
    const modalBox = overlay.querySelector('.modal-box');
    modalBox.insertBefore(msgEl, modalBox.querySelector('.modal-actions'));
    modalBox.insertBefore(titleEl, msgEl);
    // 文案用 textContent 写入，避免 innerHTML 拼接带来的注入风险
    overlay.querySelector('[data-action="cancel"]').textContent = cancelLabel;
    overlay.querySelector('[data-action="confirm"]').textContent = confirmLabel;

    let settled = false;
    const cleanup = (result) => {
      if (settled) return;
      settled = true;
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve(result);
    };
    // 供后来者（新弹窗）让本 Promise 以 false 结束
    overlay._resolveConfirm = cleanup;

    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); cleanup(false); }
      else if (e.key === 'Enter' && document.activeElement === overlay.querySelector('[data-action="confirm"]')) {
        e.preventDefault(); cleanup(true);
      }
    };

    overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => cleanup(false));
    overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => cleanup(true));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cleanup(false);
    });
    document.addEventListener('keydown', onKey);

    document.body.appendChild(overlay);
    const firstBtn = overlay.querySelector('[data-action="confirm"]');
    if (firstBtn) firstBtn.focus();
  });
}

async function confirmExitAction() {
  const moduleId = state.pendingExit;
  closeModal();
  // 原生端：离开前把本次识别结果存档（一条记录 = 视频 + 识别结果 + 参数）
  if (csHasNativeStorage()) {
    const btn = document.querySelector('#confirmModal .modal-btn-confirm');
    try {
      if (btn) btn.disabled = true;
      if (moduleId === 'speedscope') await csHistorySaveSpeedscope();
      else if (moduleId === 'chronosync') await csHistorySaveChronosync();
    } catch (_) {}
    finally { if (btn) btn.disabled = false; }
  }
  goToHome(moduleId);
}

function goToHome(moduleId) {
  // 如果是从ChronoSync返回，清空数据
  if (moduleId === 'chronosync') {
    clearChronoSyncData();
  }
  
  // 如果是从SpeedScope返回，清空数据
  if (moduleId === 'speedscope') {
    clearSpeedScopeData();
  }
  
  // 切换页面
  document.getElementById(`page-${state.currentPage}`).classList.remove('active');
  document.getElementById('page-home').classList.add('active');
  state.currentPage = 'home';
}

function clearChronoSyncData() {
  // 暂停播放并销毁同步引擎
  if (state.isPlaying) pauseSyncPlay();
  if (stateSyncEngine) {
    stateSyncEngine.destroy();
    stateSyncEngine = null;
  }
  
  // 先停掉正在播放/解码的 video 元素，再撤销 URL，避免 revoke 后触发解码错误
  document.querySelectorAll('#comparisonArea video').forEach(v => { try { v.pause(); v.src = ''; v.load(); } catch (_) {} });
  document.getElementById('comparisonArea').innerHTML = '';
  document.getElementById('analysisResult').innerHTML = '';
  document.getElementById('videoList').innerHTML = '';
  document.getElementById('nextBtn1').disabled = true;

  // 清理视频URL（含历史恢复的 Blob URL）
  state.videos.forEach(v => {
    URL.revokeObjectURL(v.url);
  });

  // 重置状态
  state.videos = [];
  state.regions = {};
  state.speedRegions = {};
  state.speedData = {};
  state.frames = {};
  state.offsets = {};
  state.bestOffset = 0;
  state.exportOrder = {};
  state.csChartZoom = 1; state.csChartPanX = 0; state.csChartPanY = 0;
  
  // 重置步骤显示
  document.getElementById('step1').classList.remove('hidden');
  document.getElementById('step2').classList.add('hidden');
  document.getElementById('step3').classList.add('hidden');
}

function clearSpeedScopeData() {
  // Abort segment playback rAF loop if active
  if (ssState.abortSegmentPlayback) ssState.abortSegmentPlayback();

  // 销毁同步引擎（防止播放循环残留）
  if (ssSyncEngine) {
    ssSyncEngine.destroy();
    ssSyncEngine = null;
  }

  // 收集视频 URL，等video元素销毁后再 revoke（含历史恢复的 Blob URL）
  const oldUrls = (ssState.videos || []).map(v => v.url).filter(Boolean);

  // Clean up cached videos（先停掉解码，再 revoke）
  document.querySelectorAll('#page-speedscope video').forEach(v => {
    try { v.pause(); v.src = ''; v.load(); } catch (_) {}
  });
  if (typeof ssVideoCache !== 'undefined') {
    Object.values(ssVideoCache).forEach(v => {
      if (v && v.src) { v.src = ''; v.load(); v.remove(); }
    });
    if (ssVideoCache instanceof Map) ssVideoCache.clear();
    else { for (const k in ssVideoCache) delete ssVideoCache[k]; }
  }
  oldUrls.forEach(u => URL.revokeObjectURL(u));
  
  // 重置状态
  ssState.videos = [];
  ssState.regions = {};
  ssState.speedData = {};
  ssState.scanResults = {};
  ssState.scanning = false;
  ssState.scanAbortController = null;
  ssState.trimming = false;
  // 速度显示模式回到默认的「虚速」
  ssState.speedMode = 'display';
  if (typeof ssSyncSpeedModeUI === 'function') ssSyncSpeedModeUI('display');
  
  // 清空UI（元素可能不存在，需要检查）
  const elVideoList = document.getElementById('ss-videoList');
  if (elVideoList) elVideoList.innerHTML = '';
  const elRegionPanels = document.getElementById('ss-regionPanels');
  if (elRegionPanels) elRegionPanels.innerHTML = '';
  const elAnalysisResult = document.getElementById('ss-analysisResult');
  if (elAnalysisResult) elAnalysisResult.innerHTML = '';
  const elStatsPanel = document.getElementById('ss-statsPanel');
  if (elStatsPanel) elStatsPanel.innerHTML = '';
  const elChartLegend = document.getElementById('ss-chartLegend');
  if (elChartLegend) elChartLegend.innerHTML = '';
  const elNextBtn1 = document.getElementById('ss-nextBtn1');
  if (elNextBtn1) elNextBtn1.disabled = true;
  const elNextBtn2 = document.getElementById('ss-nextBtn2');
  if (elNextBtn2) elNextBtn2.disabled = true;
  
  // 清空Canvas
  const canvas = document.getElementById('ss-speedChart');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  
  // 重新隐藏导出/图表区域（防止下次进入时残留可见状态）
  const elGenBtns = document.querySelector('#page-speedscope .ss-export-btns');
  if (elGenBtns) { elGenBtns.classList.add('hidden'); elGenBtns.style.display = ''; }
  const elExportSection = document.getElementById('ssExportVideoSection');
  if (elExportSection) { elExportSection.classList.add('hidden'); elExportSection.style.display = ''; }
  const elSpeedCurveProgress = document.getElementById('ssSpeedCurveProgress');
  if (elSpeedCurveProgress) { elSpeedCurveProgress.classList.add('hidden'); elSpeedCurveProgress.style.display = ''; }
  const elChartContainer = document.getElementById('ss-segmentChartContainer');
  if (elChartContainer) { elChartContainer.classList.add('hidden'); elChartContainer.style.display = ''; }
  const elSegmentCompare = document.getElementById('ss-segmentCompare');
  if (elSegmentCompare) { elSegmentCompare.classList.add('hidden'); elSegmentCompare.style.display = ''; }
  const elSegmentNav = document.getElementById('ss-segmentNav');
  if (elSegmentNav) { elSegmentNav.classList.add('hidden'); elSegmentNav.style.display = ''; }
  const elSegmentStats = document.getElementById('ss-segmentStats');
  if (elSegmentStats) { elSegmentStats.classList.add('hidden'); elSegmentStats.style.display = ''; }
  const elChartExportBtns = document.getElementById('ssChartExportBtns');
  if (elChartExportBtns) { elChartExportBtns.classList.add('hidden'); elChartExportBtns.style.display = ''; }

  // 清空导出顺序列表和布局
  const elOrderList = document.getElementById('ssExportOrderList');
  if (elOrderList) elOrderList.innerHTML = '';
  const elLayoutGrid = document.getElementById('ssExportLayoutGrid');
  if (elLayoutGrid) elLayoutGrid.innerHTML = '';

  // 恢复速度曲线生成按钮（防止下次进入时按钮仍处于隐藏状态）
  const elGenCurveBtn = document.getElementById('ssGenSpeedCurveBtn');
  if (elGenCurveBtn) { elGenCurveBtn.classList.remove('hidden'); elGenCurveBtn.style.display = ''; elGenCurveBtn.disabled = false; }
  const elUnitInline = document.querySelector('.ss-unit-inline');
  if (elUnitInline) { elUnitInline.classList.remove('hidden'); elUnitInline.style.display = ''; }
  const elSampleInline = document.querySelector('.ss-sample-inline');
  if (elSampleInline) { elSampleInline.classList.remove('hidden'); elSampleInline.style.display = ''; }

  // 重置步骤显示（元素可能不存在）
  const elStep1 = document.getElementById('ss-step1');
  if (elStep1) elStep1.classList.remove('hidden');
  const elStep2 = document.getElementById('ss-step2');
  if (elStep2) elStep2.classList.add('hidden');
  const elStep3 = document.getElementById('ss-step3');
  if (elStep3) elStep3.classList.add('hidden');
}

// ===== 上传设置 =====
function setupUpload() {
  const area = document.getElementById('uploadArea');
  const input = document.getElementById('fileInput');
  
  area.addEventListener('dragover', e => {
    e.preventDefault();
    area.classList.add('dragover');
  });
  
  area.addEventListener('dragleave', () => {
    area.classList.remove('dragover');
  });
  
  area.addEventListener('drop', e => {
    e.preventDefault();
    area.classList.remove('dragover');
    handleFiles(e.dataTransfer.files);
  });
  
  area.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') input.click();
  });
  
  input.addEventListener('change', e => {
    handleFiles(e.target.files);
    // 清空 value，允许删除后再次选择同一个文件（否则 change 不触发）
    e.target.value = '';
  });
}

// ===== 处理文件 =====
const MAX_VIDEOS = 4;

function handleFiles(files) {
  const validFiles = Array.from(files).filter(f => f.type.startsWith('video/'));
  
  if (validFiles.length === 0) {
    showAlert('提示', '请选择视频文件');
    return;
  }
  
  if (state.videos.length + validFiles.length > MAX_VIDEOS) {
    showAlert('提示', `最多只能添加 ${MAX_VIDEOS} 个视频`);
    return;
  }
  
  for (const file of validFiles) {
    const id = generateId();
    state.videos.push({
      id,
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      duration: 0
    });
  }
  
  // 清空恢复提示
  const restoreHint = document.querySelector('.restore-hint');
  if (restoreHint) restoreHint.remove();


  // Tauri / 安卓原生模式：后台静默持久化到磁盘，供原生导出直接读盘
  if ((window.__TAURI__ && window.__TAURI__.core) || ssNBOk) {
    persistFilesForNative(state.videos, validFiles);
  }

  renderVideoList();
}

// ===== 渲染视频列表 =====
function renderVideoList() {
  const container = document.getElementById('videoList');
  const nextBtn1 = document.getElementById('nextBtn1');

  // 已有文件时上传区收缩成一条细栏，避免一次性动作占满整屏
  const uploadArea = document.getElementById('uploadArea');
  if (uploadArea) {
    const has = state.videos.length > 0;
    uploadArea.classList.toggle('has-files', has);
    const ph = uploadArea.querySelector('.upload-placeholder p');
    if (ph) ph.textContent = has ? '继续添加视频（最多 4 个）' : '拖放视频文件到此处，或点击选择';
  }

  container.innerHTML = state.videos.map((v, i) => `
    <div class="video-item">
      <video class="video-thumb" src="${v.url}" muted preload="auto" data-id="${v.id}"></video>
      <span class="video-name">${escapeHTML(v.name)}</span>
      <button class="remove-btn" onclick="removeVideo('${v.id}')" aria-label="移除 ${escapeHTML(v.name)}">${icon('x')}</button>
    </div>
  `).join('');
  
  // Generate thumbnails for each video
  // WebView 兼容：preload=metadata 不解码首帧，loadeddata 可能不触发；
  // 改用多事件兜底 + readyState 检查，任一就绪即 seek 出首帧
  container.querySelectorAll('.video-thumb').forEach(video => {
    video.addEventListener('seeked', function() {
      if (this.dataset.thumbDone) return;
      this.dataset.thumbDone = '1';
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 45;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this, 0, 0, 80, 45);
        const url = canvas.toDataURL();
        this.poster = url;
        this.style.display = 'none';
        const thumb = document.createElement('img');
        thumb.className = 'video-thumb-img';
        thumb.src = url;
        thumb.alt = 'Video thumbnail';
        this.parentNode.insertBefore(thumb, this);
      } catch (e) { csLog('thumb', '生成失败: ' + e.message); }
    });
    const trySeek = function() {
      if (this.dataset.thumbDone) return;
      if (this.readyState >= 1) { try { this.currentTime = Math.min(0.1, (this.duration || 1) * 0.01); } catch (_) {} }
    };
    ['loadeddata', 'canplay', 'loadedmetadata'].forEach(ev => video.addEventListener(ev, trySeek));
    // 事件可能已错过（缓存/快速加载）：立即补试一次
    trySeek.call(video);
    setTimeout(() => trySeek.call(video), 300);
  });

  nextBtn1.disabled = state.videos.length < 2;
}

// ===== 移除视频 =====
function removeVideo(id) {
  const index = state.videos.findIndex(v => v.id === id);
  if (index >= 0) {
    URL.revokeObjectURL(state.videos[index].url);
    state.videos.splice(index, 1);
    delete state.regions[id];
    delete state.frames[id];
    delete state.offsets[id];
  }
  renderVideoList();
}

// ===== 步骤切换 =====
function goToStep(step) {
  document.querySelectorAll('.step').forEach(s => s.classList.add('hidden'));
  document.getElementById(`step${step}`).classList.remove('hidden');
  state.currentStep = step;
  updateStepper('cs', step);
  // 切换步骤时滚动到顶部
  window.scrollTo(0, 0);
  
  // 离开步骤3时暂停并销毁同步引擎
  if (step !== 3 && state.isPlaying) pauseSyncPlay();
  if (step !== 3 && stateSyncEngine) {
    stateSyncEngine.destroy();
    stateSyncEngine = null;
  }
  
  if (step === 2) initRegionSelection();
  if (step === 3) analyzeVideos();
}

// ===== 按钮状态更新 =====
function updateButtons() {
  const step1Ready = state.videos.length >= 2;
  const step2Ready = state.videos.every(v => state.regions[v.id]);
  
  document.getElementById('nextBtn1').disabled = !step1Ready;
  document.getElementById('nextBtn2').disabled = !step2Ready;
}

// ===== 步骤2: 区域选择 =====
function initRegionSelection() {
  // 移除片段对比遗留的死字段检查（regionStartMs/EndMs 从未赋值，本函数永不生效）。
  // 重建面板是幂等的；下方会把已保存的框位置回填，用户重进步骤2不会丢框。
  const container = document.getElementById('regionPanels');
  
  container.innerHTML = state.videos.map(v => `
    <div class="region-panel" id="panel-${v.id}">
      <h3>${escapeHTML(v.name)}</h3>
      <div class="region-type-btns">
        <button type="button" class="region-type-btn active" data-type="timer" onclick="setRegionType('${v.id}','timer')">${icon('stopwatch')}<span>计时器</span></button>
        <button type="button" class="region-type-btn" data-type="speed" onclick="setRegionType('${v.id}','speed')">${icon('chart')}<span>速度</span></button>
      </div>
      <div class="region-selector" id="selector-${v.id}" data-active-type="timer">
        <video id="video-${v.id}" muted></video>
        <div class="region-box region-box-timer" data-type="timer" id="box-timer-${v.id}"></div>
        <div class="region-box region-box-speed" data-type="speed" id="box-speed-${v.id}"></div>
      </div>
      <div class="region-controls">
        <input type="range" id="seek-${v.id}" min="0" max="100" value="10">
        <button onclick="randomSeek('${v.id}')">${icon('dice')}<span>随机</span></button>
      </div>
      <div class="region-display" id="display-${v.id}">计时器: 未选择 · 速度: 未选择</div>
    </div>
  `).join('');
  
  state.videos.forEach(v => {
    const video = document.getElementById(`video-${v.id}`);
    video.src = v.url;
    video.addEventListener('loadedmetadata', () => {
      v.duration = video.duration;
    });
    
    const slider = document.getElementById(`seek-${v.id}`);
    slider.addEventListener('input', () => {
      video.currentTime = (slider.value / 100) * video.duration;
    });

    // 回填已保存的框位置（百分比 → 选择器像素），重进步骤2不丢框。
    // 必须用像素：拖拽结束时按 box.style.left 的像素值换算回百分比。
    // 延迟到下一帧，等 CSS 布局完成拿到真实 selector 尺寸。
    requestAnimationFrame(() => {
      const selEl = document.getElementById(`selector-${v.id}`);
      const applyBox = (box, region) => {
        if (!box || !region || !selEl) return;
        const rect = selEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        box.style.left = ((region.x || 0) / 100 * rect.width) + 'px';
        box.style.top = ((region.y || 0) / 100 * rect.height) + 'px';
        box.style.width = ((region.w || 0) / 100 * rect.width) + 'px';
        box.style.height = ((region.h || 0) / 100 * rect.height) + 'px';
        box.classList.add('active');
      };
      applyBox(document.getElementById(`box-timer-${v.id}`), state.regions[v.id]);
      applyBox(document.getElementById(`box-speed-${v.id}`), state.speedRegions[v.id]);
    });

    setupRegionDrag(v.id);
  });

  updateButtons();
  // 同步显示文字与按钮高亮
  state.videos.forEach(v => updateRegionDisplay(v.id));
}

// ===== 区域类型切换（计时器 / 速度）=====
function setRegionType(videoId, type) {
  const selector = document.getElementById(`selector-${videoId}`);
  if (!selector) return;
  selector.dataset.activeType = type;
  document.querySelectorAll(`#panel-${videoId} .region-type-btn`).forEach(b => {
    b.classList.toggle('active', b.dataset.type === type);
  });
  // 当前类型的框高亮，另一类半透明，避免两个框重叠时看不清
  const timerBox = document.getElementById(`box-timer-${videoId}`);
  const speedBox = document.getElementById(`box-speed-${videoId}`);
  if (timerBox) timerBox.style.opacity = type === 'timer' ? '1' : '0.35';
  if (speedBox) speedBox.style.opacity = type === 'speed' ? '1' : '0.35';
}

// ===== 拖拽框选（支持鼠标+触屏，计时器/速度两类区域）=====
function setupRegionDrag(videoId) {
  const selector = document.getElementById(`selector-${videoId}`);
  const display = document.getElementById(`display-${videoId}`);
  const boxTimer = document.getElementById(`box-timer-${videoId}`);
  const boxSpeed = document.getElementById(`box-speed-${videoId}`);
  
  let isDragging = false;
  let startX, startY;
  let activeBox = null;

  function activeType() { return selector.dataset.activeType || 'timer'; }
  function boxFor(type) { return type === 'speed' ? boxSpeed : boxTimer; }
  
  function getPos(e) {
    const rect = selector.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
  }
  
  function onStart(e) {
    e.preventDefault();
    const pos = getPos(e);
    startX = pos.x;
    startY = pos.y;
    isDragging = true;
    activeBox = boxFor(activeType());
    if (!activeBox) return;
    
    activeBox.style.left = startX + 'px';
    activeBox.style.top = startY + 'px';
    activeBox.style.width = '0px';
    activeBox.style.height = '0px';
    activeBox.classList.add('active');
  }
  
  function onMove(e) {
    if (!isDragging || !activeBox) return;
    e.preventDefault();
    
    const pos = getPos(e);
    activeBox.style.left = Math.min(startX, pos.x) + 'px';
    activeBox.style.top = Math.min(startY, pos.y) + 'px';
    activeBox.style.width = Math.abs(pos.x - startX) + 'px';
    activeBox.style.height = Math.abs(pos.y - startY) + 'px';
  }
  
  function onEnd(e) {
    if (!isDragging || !activeBox) return;
    isDragging = false;
    const box = activeBox;
    activeBox = null;
    
    const rect = selector.getBoundingClientRect();
    const left = parseFloat(box.style.left);
    const top = parseFloat(box.style.top);
    const width = parseFloat(box.style.width);
    const height = parseFloat(box.style.height);
    
    if (isNaN(left) || isNaN(top) || isNaN(width) || isNaN(height)) {
      box.classList.remove('active');
      return;
    }
    
    const x = (left / rect.width * 100).toFixed(1);
    const y = (top / rect.height * 100).toFixed(1);
    const w = (width / rect.width * 100).toFixed(1);
    const h = (height / rect.height * 100).toFixed(1);
    
    if (+w < 2 || +h < 2) {
      box.classList.remove('active');
      return;
    }
    
    const type = box.dataset.type || (box === boxSpeed ? 'speed' : 'timer');
    if (type === 'speed') {
      state.speedRegions[videoId] = { x: +x, y: +y, w: +w, h: +h };
    } else {
      state.regions[videoId] = { x: +x, y: +y, w: +w, h: +h };
    }
    updateRegionDisplay(videoId);
    updateButtons();
  }
  
  selector.addEventListener('mousedown', onStart);
  selector.addEventListener('mousemove', onMove);
  selector.addEventListener('mouseup', onEnd);
  // 拖拽中鼠标移出选择器：按最后位置结束并保存框（不要直接丢弃，避免用户白框一次）
  selector.addEventListener('mouseleave', (e) => { if (isDragging) onEnd(e); });
  
  selector.addEventListener('touchstart', onStart, { passive: false });
  selector.addEventListener('touchmove', onMove, { passive: false });
  selector.addEventListener('touchend', onEnd);
}

// 刷新区域状态文字（计时器 + 速度）
function updateRegionDisplay(videoId) {
  const display = document.getElementById(`display-${videoId}`);
  if (!display) return;
  const fmt = (r) => r ? `x=${r.x}% y=${r.y}% w=${r.w}% h=${r.h}%` : '未选择';
  display.textContent = `计时器: ${fmt(state.regions[videoId])} · 速度: ${fmt(state.speedRegions[videoId])}`;
  display.style.color = (state.regions[videoId] || state.speedRegions[videoId]) ? 'var(--success)' : '';
}

// ===== 随机跳转 =====
function randomSeek(videoId) {
  const video = document.getElementById(`video-${videoId}`);
  const slider = document.getElementById(`seek-${videoId}`);
  
  if (!video.duration) return;
  
  const time = Math.random() * video.duration * 0.8 + video.duration * 0.1;
  video.currentTime = time;
  slider.value = (time / video.duration) * 100;
}

// ===== 自动识别计时器区域 =====
//   黄色背景: x≈80%~95%, y≈13%~18%（橙黄色块，R远大于B）
//   红色背景: x≈82%~96%, y≈13%~18%（粉红色块，R远大于B）
//   注意：顶部中间有橙色氮气条，限制x>72%排除它
// 策略：多帧采样 → 右上角找R>>B色块 → 密度过滤 → 边界框
async function autoDetectRegion(videoId) {
  const video = document.getElementById(`video-${videoId}`);
  const selector = document.getElementById(`selector-${videoId}`);
  const box = document.getElementById(`box-timer-${videoId}`);
  const display = document.getElementById(`display-${videoId}`);
  
  if (!video || !video.videoWidth) return;
  
  display.textContent = '正在自动识别计时器...';
  display.style.color = 'var(--text-muted)';
  updateButtons();
  
  video.pause();
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  
  // 调试：存储最后一次采样信息
  let lastDebug = null;
  
  async function sampleFrame(targetTime) {
    if (targetTime < 1) return null;
    video.currentTime = targetTime;
    // 只等 seeked 事件 + 1次 RAF，不 play/pause（节省~1秒/帧）
    await new Promise(resolve => {
      const h = () => { video.removeEventListener('seeked', h); resolve(); };
      video.addEventListener('seeked', h);
      setTimeout(resolve, 2000); // 2秒超时
    });
    if (Math.abs(video.currentTime - targetTime) > 1) { lastDebug = {err:'seek failed', actual: video.currentTime}; return null; }
    await new Promise(r => requestAnimationFrame(r));
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = vw; canvas.height = vh;
    ctx.drawImage(video, 0, 0, vw, vh);
    
    // 快速检查是否黑帧
    const c = ctx.getImageData(Math.floor(vw*0.5), Math.floor(vh*0.5), 1, 1).data;
    const centerAvg = Math.round((c[0]+c[1]+c[2])/3);
    lastDebug = {targetTime, centerAvg, vw, vh};
    if (centerAvg < 10) { lastDebug.err = 'black frame'; return null; }
    return ctx.getImageData(0, 0, vw, vh);
  }
  
  function findTimer(imageData) {
    const data = imageData.data;
    const sx = Math.floor(vw * 0.70);
    const sy = Math.floor(vh * 0.05);
    const ey = Math.floor(vh * 0.25);
    const scanH = ey - sy;
    const scanW = vw - sx;
    
    // 第一步：行直方图 — 每行有多少暖色像素（找横向带）
    const rowHist = new Uint32Array(scanH);
    for (let y = sy; y < ey; y++) {
      for (let x = sx; x < vw; x++) {
        const idx = (y * vw + x) * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (r > 120 && (r - b) > 60 && r > g * 0.6) rowHist[y - sy]++;
      }
    }
    
    // 找行直方图的峰值
    let maxRowCount = 0, centerRow = 0;
    for (let i = 0; i < scanH; i++) {
      if (rowHist[i] > maxRowCount) { maxRowCount = rowHist[i]; centerRow = i; }
    }
    if (maxRowCount < 5) { lastDebug = {err:'no warm rows'}; return null; }
    
    // 行方向扩展：取所有>=峰值20%的行
    const rowThresh = maxRowCount * 0.20;
    let top = scanH, bottom = 0;
    for (let i = 0; i < scanH; i++) {
      if (rowHist[i] >= rowThresh) { if (i < top) top = i; if (i > bottom) bottom = i; }
    }
    if (top > bottom) { lastDebug = {err:'no warm rows after thresh'}; return null; }
    
    const minY = sy + top, maxY = sy + bottom;
    const rowH = maxY - minY + 1;
    
    // 第二步：在确定的行范围内，列直方图 — 找宽高比合理的横向矩形
    const colHist = new Uint32Array(scanW);
    for (let y = minY; y <= maxY; y++) {
      for (let x = sx; x < vw; x++) {
        const idx = (y * vw + x) * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        if (r > 120 && (r - b) > 60 && r > g * 0.6) colHist[x - sx]++;
      }
    }
    
    // 列阈值：该列暖色像素 >= 行高25%（排除散点）
    const colThresh = rowH * 0.25;
    
    // 收集所有连续列段
    const segments = [];
    let curRun = 0, curStart = 0;
    for (let i = 0; i < scanW; i++) {
      if (colHist[i] >= colThresh) {
        if (curRun === 0) curStart = i;
        curRun++;
      } else {
        if (curRun > 0) { segments.push({start: curStart, len: curRun}); curRun = 0; }
      }
    }
    if (curRun > 0) segments.push({start: curStart, len: curRun});
    
    // 选暖色像素总量最大的段（矩形块自然得分最高，灯带/散点得分低）
    let bestSeg = null, bestScore = 0;
    for (const seg of segments) {
      // score = 该段列直方图之和（暖色像素总量）
      let sum = 0;
      for (let i = seg.start; i < seg.start + seg.len; i++) sum += colHist[i];
      if (sum > bestScore) { bestScore = sum; bestSeg = seg; }
    }
    
    if (!bestSeg) { lastDebug = {err:'no valid segment', segments: segments.length}; return null; }
    
    const minX = sx + bestSeg.start, maxX = sx + bestSeg.start + bestSeg.len;
    const bW = maxX - minX, bH = maxY - minY;
    
    // 白色文字检查：计时器内有白色数字，灯带没有
    let whiteCount = 0, totalPixels = bW * bH;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        const idx = (y * vw + x) * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2];
        // 白色像素：RGB都>200且接近相等
        if (r > 200 && g > 200 && b > 200 && Math.abs(r - g) < 30 && Math.abs(r - b) < 30) {
          whiteCount++;
        }
      }
    }
    const whiteRatio = whiteCount / totalPixels;
    
    
    // 没有白色像素说明不是计时器（是灯带）
    if (whiteCount < 10 || whiteRatio < 0.01) { lastDebug.err = 'no white text'; return null; }
    
    return { minX, maxX, minY, maxY, count: bestScore };
  }
  
  const dur = video.duration;
  // 采样8帧，按位置聚类投票
  const sampleTimes = [];
  for (let i = 0; i < 8; i++) {
    const t = Math.floor(dur * (0.1 + 0.8 * i / 7));
    if (t > 1 && t < dur - 1) sampleTimes.push(t);
  }
  
  const detections = [];
  for (const t of sampleTimes) {
    const imageData = await sampleFrame(t);
    if (!imageData) continue;
    const result = findTimer(imageData);
    if (result) detections.push({...result, seekTime: t});
  }
  
  if (detections.length === 0) {
    const debugStr = lastDebug ? JSON.stringify(lastDebug) : 'no debug';
    display.textContent = `未检测到计时器(${debugStr})`;
    display.style.color = 'var(--warning)';
    updateButtons();
    return;
  }
  
  // 按位置聚类：中心点差距<5%的归为同一类
  const clusters = [];
  for (const d of detections) {
    const cx = (d.minX + d.maxX) / 2 / vw;
    const cy = (d.minY + d.maxY) / 2 / vh;
    let matched = false;
    for (const cl of clusters) {
      if (Math.abs(cx - cl.cx) < 0.05 && Math.abs(cy - cl.cy) < 0.05) {
        cl.items.push(d);
        cl.cx = cl.items.reduce((s, x) => s + (x.minX + x.maxX) / 2 / vw, 0) / cl.items.length;
        cl.cy = cl.items.reduce((s, y) => s + (y.minY + y.maxY) / 2 / vh, 0) / cl.items.length;
        matched = true;
        break;
      }
    }
    if (!matched) clusters.push({cx, cy, items: [d]});
  }
  
  // 选投票最多的簇，取簇内均值
  clusters.sort((a, b) => b.items.length - a.items.length);
  const bestCluster = clusters[0];
  const minX = Math.round(bestCluster.items.reduce((s, x) => s + x.minX, 0) / bestCluster.items.length);
  const maxX = Math.round(bestCluster.items.reduce((s, x) => s + x.maxX, 0) / bestCluster.items.length);
  const minY = Math.round(bestCluster.items.reduce((s, y) => s + y.minY, 0) / bestCluster.items.length);
  const maxY = Math.round(bestCluster.items.reduce((s, y) => s + y.maxY, 0) / bestCluster.items.length);
  const seekTime = bestCluster.items[0].seekTime;
  const count = bestCluster.items.reduce((s, x) => s + x.count, 0);
  
  const tW=maxX-minX, tH=maxY-minY;
  const padX = Math.max(Math.floor(tW*0.15), Math.floor(vw*0.003));
  const padY = Math.max(Math.floor(tH*0.2), Math.floor(vh*0.002));
  const fx=Math.max(0,minX-padX), fy=Math.max(0,minY-padY);
  const fw=Math.min(vw,maxX+padX)-fx, fh=Math.min(vh,maxY+padY)-fy;
  
  // canvas像素坐标 → CSS selector百分比坐标（object-fit:contain映射）
  const SELECTOR_ASPECT = 16/9;
  const videoAspect = vw / vh;
  let scaleX, scaleY, offsetX, offsetY;
  if (videoAspect > SELECTOR_ASPECT) {
    scaleX = 1; scaleY = SELECTOR_ASPECT / videoAspect;
    offsetX = 0; offsetY = (1 - scaleY) / 2;
  } else {
    scaleY = 1; scaleX = videoAspect / SELECTOR_ASPECT;
    offsetX = (1 - scaleX) / 2; offsetY = 0;
  }
  
  // 正确的 object-fit:contain 前向映射：CSS = (offset + pixel/total * scale) * 100
  const xPct = +((offsetX + fx / vw * scaleX) * 100).toFixed(1);
  const yPct = +((offsetY + fy / vh * scaleY) * 100).toFixed(1);
  const wPct = +((fw / vw * scaleX) * 100).toFixed(1);
  const hPct = +((fh / vh * scaleY) * 100).toFixed(1);
  
  state.regions[videoId] = {x:xPct, y:yPct, w:wPct, h:hPct};
  const sr = selector.getBoundingClientRect();
  box.style.left=(sr.width*xPct/100)+'px';
  box.style.top=(sr.height*yPct/100)+'px';
  box.style.width=(sr.width*wPct/100)+'px';
  box.style.height=(sr.height*hPct/100)+'px';
  box.classList.add('active');
  
  updateRegionDisplay(videoId);
  updateButtons();
}

// ============================================================
// ===== 同帧对比：速度曲线（与片段对比同款：单位/采样率/生成/导出）=====
// ============================================================
function csSetSpeedUnit(unit) {
  state.speedUnit = unit === 'mph' ? 'mph' : 'kmh';
  document.querySelectorAll('#page-chronosync .ss-unit-inline-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.unit === state.speedUnit);
  });
  // 复用片段对比的绘制入口，显式传入同帧对比的数据源与画布
  if (Object.keys(state.speedData || {}).length) {
    try { ssDrawChart({ ctx: csSpeedCtx(), canvasId: 'csSpeedChart', legendId: 'csChartLegend' }); } catch (_) {}
  }
}

// 采样率标签联动
(function csInitSampleRateLabel() {
  const s = document.getElementById('csSampleRate');
  const l = document.getElementById('csSampleRateVal');
  if (!s || !l) return;
  const upd = () => { l.textContent = '每' + s.value + '帧'; };
  s.addEventListener('input', upd);
  upd();
})();

/**
 * 同帧对比：优先用原生 FFmpeg 批量抽帧（安卓/桌面，快），
 * 返回按采样点下标加载帧图的函数；没有 nativePath 或非原生环境返回 null（调用方降级 seek）。
 */
async function csCreateFrameLoader(v, vi, timestamps) {
  const isAndroid = /Android/i.test(navigator.userAgent);
  const hasBridge = isAndroid && window.NativeBridge && typeof window.NativeBridge.extractSpeedFramesAsync === 'function';
  const useTauri = !!(window.__TAURI__ && window.__TAURI__.core);
  if (!v.nativePath || (!hasBridge && !useTauri)) return null;
  const prefix = `v${vi}`;
  if (hasBridge) {
    await new Promise((resolve, reject) => {
      const jobId = (Date.now() % 100000) + vi;
      let done = false;
      const finish = (fn, val) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        fn(val);
      };
      const timer = setTimeout(() => finish(reject, new Error('抽帧超时')), 120000);
      window.__onNativeExtract = (p) => {
        if (!p || p.jobId !== jobId) return;
        if (p.stage === 'done') finish(resolve);
        else if (p.stage === 'error') finish(reject, new Error(p.error || '抽帧失败'));
      };
      try {
        const ok = window.NativeBridge.extractSpeedFramesAsync(jobId, v.nativePath, JSON.stringify(timestamps), prefix);
        if (!ok) finish(reject, new Error('抽帧提交失败'));
      } catch (e) { finish(reject, e); }
    });
    return (idx) => new Promise((resolve, reject) => {
      const frameName = `${prefix}_${String(idx + 1).padStart(4, '0')}.jpg`;
      const dataUrl = window.NativeBridge.readSpeedFrameBase64(frameName);
      if (!dataUrl) { reject(new Error('帧读取失败: ' + frameName)); return; }
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('帧加载失败: ' + frameName));
      im.src = dataUrl;
    });
  }
  // Tauri 桌面
  await window.__TAURI__.core.invoke('extract_speed_frames_batch', {
    videoPath: v.nativePath,
    timestamps,
    prefix,
  });
  const dir = await window.__TAURI__.core.invoke('get_speed_frames_dir');
  return (idx) => new Promise((resolve, reject) => {
    const frameName = `${prefix}_${String(idx + 1).padStart(4, '0')}.jpg`;
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('帧加载失败: ' + frameName));
    // Tauri 前端在 http://tauri.localhost 源下，本机绝对路径必须经 asset 协议转换，
    // 否则会被当成相对 URL 导致图片加载失败（桌面速度曲线全废）
    const abs = `${dir}/${frameName}`;
    try { im.src = window.__TAURI__.core.convertFileSrc(abs); }
    catch (_) { im.src = abs; }
  });
}

// ============================================================
// ===== 同帧对比：速度曲线生成（复用片段对比的批量 OCR / 图表 / 导出）=====
// ============================================================

/** 构造同帧对比的数据源上下文（供 ssDrawChart / ssExport* 复用） */
function csSpeedCtx() {
  return {
    videos: state.videos,
    speedData: state.speedData,
    speedMode: 'display',
    speedUnit: state.speedUnit,
    // zoom/pan 从 state 读写，保证重绘（csSpeedCtx 每次新建对象）后缩放状态不丢
    get chartZoom() { return state.csChartZoom || 1; },
    set chartZoom(v) { state.csChartZoom = v; },
    get chartPanX() { return state.csChartPanX || 0; },
    set chartPanX(v) { state.csChartPanX = v; },
    get chartPanY() { return state.csChartPanY || 0; },
    set chartPanY(v) { state.csChartPanY = v; },
  };
}

async function csGenerateSpeedCurve() {
  // 速度曲线只读取速度区域，不依赖计时器框（计时器框用于同帧对齐）
  const missing = state.videos.filter(v => !state.speedRegions[v.id]);
  if (missing.length) {
    showAlert('缺少区域', `以下视频还没有框选速度区域：\n${missing.map(v => v.name).join('\n')}`);
    return;
  }
  const btn = document.getElementById('csGenCurveBtn');
  const chart = document.getElementById('csChartContainer');
  const prog = document.getElementById('csSpeedCurveProgress');
  const fill = document.getElementById('csSpeedCurveFill');
  const label = document.getElementById('csSpeedCurveLabel');
  if (btn) btn.disabled = true;
  if (chart) chart.classList.remove('hidden');
  if (prog) prog.classList.remove('hidden');
  const setP = (pct, text) => {
    if (fill) fill.style.width = pct + '%';
    if (label && text) label.textContent = text;
  };
  try {
    await ocrInitOrThrow();
    const sampleRate = parseInt(document.getElementById('csSampleRate')?.value || '15', 10) || 15;
    state.speedData = {};
    const totalVideos = state.videos.length;
    for (let vi = 0; vi < totalVideos; vi++) {
      const v = state.videos[vi];
      const speedReg = state.speedRegions[v.id];
      const fps = (await detectFpsFromMetadata(v)) || 30;
      // 离屏 video：取 duration + seek 降级抽帧
      const video = document.createElement('video');
      video.src = v.url;
      video.muted = true;
      video.preload = 'auto';
      video.style.cssText = 'position:absolute;top:0;left:0;width:320px;height:180px;opacity:0;pointer-events:none;z-index:-1;';
      document.body.appendChild(video);
      await new Promise(res => {
        video.addEventListener('loadedmetadata', res, { once: true });
        setTimeout(res, 5000);
        video.load();
      });
      const dur = video.duration || 0;
      const stepSec = sampleRate / fps;
      const timestamps = [];
      for (let t = 0; t < dur; t += stepSec) timestamps.push(t);
      if (!timestamps.length) timestamps.push(0);

      // 抽帧：优先原生 FFmpeg（快），失败降级 seek
      let loader = null;
      try {
        for (let w = 0; w < 16 && !v.nativePath; w++) {
          setP(Math.round((vi / totalVideos) * 75), `准备视频 ${v.name}…`);
          await new Promise(r => setTimeout(r, 500));
        }
        if (v.nativePath) {
          setP(Math.round((vi / totalVideos) * 75), `抽帧 ${v.name}…`);
          loader = await csCreateFrameLoader(v, vi, timestamps);
        }
      } catch (e) {
        console.warn('[cs] FFmpeg 抽帧失败，降级 seek:', e && e.message || e);
        loader = null;
      }
      const loadImage = loader || (async (idx) => {
        const target = timestamps[idx];
        video.currentTime = target;
        // 超时与 seeked 必须区分：超时后当前画面不是目标帧，不能当作有效帧识别
        const ok = await new Promise(res => {
          let settled = false;
          const h = () => { if (settled) return; settled = true; clearTimeout(to); video.removeEventListener('seeked', h); res(true); };
          const to = setTimeout(() => { if (settled) return; settled = true; video.removeEventListener('seeked', h); res(false); }, 1500);
          video.addEventListener('seeked', h);
        });
        if (!ok || Math.abs(video.currentTime - target) > 0.1) throw new Error('seek 超时或落点偏差过大');
        const c = document.createElement('canvas');
        c.width = video.videoWidth || 2;
        c.height = video.videoHeight || 2;
        if (video.videoWidth && video.videoHeight) c.getContext('2d').drawImage(video, 0, 0);
        return c;
      });

      // 复用片段对比的批量拼接 OCR
      const job = { vi, v, regions: { speed: speedReg }, timestamps };
      const speeds = await ssBatchOcrSpeedFromImages(job, loadImage, (frac) => {
        setP(Math.round(((vi + frac * 0.9) / totalVideos) * 75), `识别速度 ${v.name}…`);
      });
      state.speedData[v.id] = timestamps.map((t, i) => ({ time: t, speed: speeds[i] }));
      video.src = '';
      video.load();
      video.remove();
    }
    setP(88, '正在绘制图表…');
    // 复用片段对比的图表绘制（同一套样式/坐标轴/图例）。
    // 新曲线生成后重置同帧对比自己的视图缩放/平移（不再借用 ssState，两个板块互不干扰）。
    state.csChartZoom = 1; state.csChartPanX = 0; state.csChartPanY = 0;
    ssDrawChart({ ctx: csSpeedCtx(), canvasId: 'csSpeedChart', legendId: 'csChartLegend' });
    ['csExportTableBtn', 'csExportChartBtn', 'csExportImageBtn'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.disabled = false;
    });
    setP(100, '完成！');
    setTimeout(() => { if (prog) prog.classList.add('hidden'); }, 1200);
  } catch (e) {
    if (label) label.textContent = '生成失败: ' + (e && e.message || e);
    showAlert('生成失败', String(e && e.message || e));
  } finally {
    if (btn) btn.disabled = false;
    try {
      const isAndroid = /Android/i.test(navigator.userAgent);
      if (isAndroid && window.NativeBridge?.cleanupSpeedFrames) window.NativeBridge.cleanupSpeedFrames();
      else if (window.__TAURI__?.core) await window.__TAURI__.core.invoke('cleanup_speed_frames');
    } catch (_) {}
  }
}

// 导出：直接复用片段对比的导出实现，只传同帧对比的数据上下文与画布
function csExportCSV() {
  ssExportCSV({ ctx: csSpeedCtx(), fileName: 'ChronoSync-速度曲线.csv' });
}
function csExportSVG() {
  ssExportChart({ ctx: csSpeedCtx(), canvasId: 'csSpeedChart', fileName: 'ChronoSync-速度曲线.svg' });
}
function csExportPNG() {
  ssExportPNG({ canvasId: 'csSpeedChart', fileName: 'ChronoSync-速度曲线.png' });
}


// ===== 进度条工具 =====
function setProgress(container, percent, label) {
  container.innerHTML = `
    <div class="progress-container">
      <div class="progress-label">${label}</div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" style="width:${percent}%" role="progressbar" aria-valuenow="${Math.round(percent)}" aria-valuemin="0" aria-valuemax="100"></div>
      </div>
    </div>`;
}

// ===== 步骤3: 分析视频 =====
async function analyzeVideos() {
  const container = document.getElementById('analysisResult');
  const compareArea = document.getElementById('comparisonArea');
  compareArea.innerHTML = '';
  
  // 检查所有视频是否都有识别区域
  const missingRegions = state.videos.filter(v => !state.regions[v.id]);
  if (missingRegions.length > 0) {
    container.innerHTML = `<div class="no-match">以下视频未识别到计时器区域，请先手动框选或重新自动识别：${missingRegions.map(v => escapeHTML(v.name)).join(', ')}</div>`;
    return;
  }
  
  // 计算总帧数（与 extractFrames 的 MIN_CALIB_POINTS 一致）
  const totalFrames = state.videos.length * 9; // 每个视频9个校准点
  let completedFrames = 0;
  
  // 创建固定进度条
  container.innerHTML = `
    <div class="progress-container">
      <div class="progress-label" id="analysisLabel">正在分析...</div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" id="analysisFill" style="width:5%" role="progressbar" aria-valuenow="5" aria-valuemin="0" aria-valuemax="100"></div>
      </div>
    </div>`;
  
  try {
    const fillEl = document.getElementById('analysisFill');
    const labelEl = document.getElementById('analysisLabel');
    
    function onFrameComplete(videoName) {
      completedFrames++;
      // 采样尝试数可能超过成功点数（OCR 失败/seek 跳过），封顶 90% 防止提前跑满
      const pct = Math.min(90, Math.round(5 + (completedFrames / totalFrames) * 85));
      ssProgressTo(fillEl, pct);
      if (labelEl) labelEl.textContent = `正在分析帧...`;
    }
    
    // 并行处理所有视频OCR，每帧回调更新进度
    await Promise.all(state.videos.map(v => extractFrames(v.id, onFrameComplete)));
    
    ssProgressTo(fillEl, 95);
    if (labelEl) labelEl.textContent = '正在计算偏移...';
    
    await calculateBestOffset();
    ssProgressTo(fillEl, 100);
    // 识别完成立即存档一次（同帧对比：视频 + 逐帧读数 + 偏移；sig 去重）
    try { csHistorySaveChronosync(); } catch (_) {}
    
    // 构建各视频偏移显示
    const masterId = state.videos[0] && state.videos[0].id;
    const offsetSummary = state.videos.filter(v => state.frames[v.id] && state.frames[v.id].length >= 2)
      .map(v => {
        const offset = state.offsets[v.id] || 0;
        const stem = escapeHTML(v.name.replace(/\.[^.]+$/, ''));
        return v.id === masterId ? `${stem}: 基准` : `${stem}: ${offset >= 0 ? '+' : ''}${offset.toFixed(3)}s`;
      }).join(' | ');
    const hasData = state.videos.some(v => state.frames[v.id] && state.frames[v.id].length > 0);
    const completionMsg = hasData ? '分析完成！' : '分析完成，但未识别到有效数据';
    container.innerHTML = `<div class="done">${completionMsg}${offsetSummary}</div>`;
    
    initSync();
  } catch (err) {
    console.error('分析失败:', err);
    showAlert('分析失败', '帧对比分析过程中出错：' + (err && err.message || err));
    container.innerHTML = `<div class="no-match">分析失败: ${err && err.message || err}</div>`;
  }
}

// ===== 步骤3: 同步对比 =====
function initSync() {
  const container = document.getElementById('comparisonArea');
  
  if (state.videos.length < 2) {
    container.innerHTML = '<div class="no-match">没有足够的数据</div>';
    return;
  }
  
  // 使用所有视频，不再过滤
  const allVideos = state.videos;
  
  const maxTime = Math.max(0, ...allVideos.map(v => Number(v.duration) || 0));

  container.innerHTML = `
    <div class="sync-videos">
      ${allVideos.map((v, i) => `
        <div class="sync-video">
          <h3>${escapeHTML(v.name)}</h3>
          <video id="syncvideo-${v.id}" muted playsinline preload="metadata"></video>
          <div class="video-offset-controls">
            <span class="offset-label">偏移: <span id="offset-${v.id}">${(state.offsets[v.id] || 0).toFixed(3)}s</span></span>
            <div class="offset-buttons">
              <button onclick="adjustOffset('${v.id}', -1)" title="减小 1 秒">−1s</button>
              <button onclick="adjustOffset('${v.id}', -0.1)" title="减小 0.1 秒">−0.1s</button>
              <button onclick="adjustOffset('${v.id}', -0.01)" class="active" title="减小 0.01 秒（← / → 键也可微调）">−0.01s</button>
              <button onclick="adjustOffset('${v.id}', 0.01)" title="增大 0.01 秒">+0.01s</button>
              <button onclick="adjustOffset('${v.id}', 0.1)" title="增大 0.1 秒">+0.1s</button>
              <button onclick="adjustOffset('${v.id}', 1)" title="增大 1 秒">+1s</button>
            </div>
            <div class="offset-direct">
              <label>精确输入</label>
              <input type="number" step="0.001" value="${(state.offsets[v.id] || 0).toFixed(3)}"
                     onchange="setOffsetDirect('${v.id}', this.value)"
                     onkeydown="if(event.key==='ArrowLeft')adjustOffset('${v.id}',-0.01);if(event.key==='ArrowRight')adjustOffset('${v.id}',0.01);"
                     aria-label="${escapeHTML(v.name)} 偏移量（秒）">
              <span class="unit">s</span>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    
    <div class="sync-controls">
      <div class="play-control">
        <button id="playBtn" onclick="toggleSyncPlay()">${icon('play')}<span>同步播放</span></button>
      </div>
      <div class="timer-control">
        <label>时间:</label>
        <input type="range" id="timeSlider" min="0" max="${maxTime}" value="0" step="0.1">
        <span class="timer-display" id="timeDisplay">0.0s</span>
      </div>
    </div>
    
    <div class="export-section">
      <h3>导出设置</h3>
      
      <div class="export-layout-grid" id="exportLayoutGrid">
        ${generateLayoutThumbnails(allVideos.length)}
      </div>
      
      <div class="export-order">
        <label>视频顺序（拖拽调整）:</label>
        <div id="exportOrderList" class="export-order-list">
          ${allVideos.map((v, i) => `
            <div class="export-order-item" data-idx="${i}">
              <span class="drag-handle">⣿</span>
              <span class="order-name">${escapeHTML(v.name)}</span>
              <span class="order-num">#${i + 1}</span>
            </div>
          `).join('')}
        </div>
      </div>
      
      <div class="export-presets" id="exportPresets">
        <button type="button" class="preset-btn" data-preset="fast">快速<span>480p · 25fps</span></button>
        <button type="button" class="preset-btn active" data-preset="standard">标准<span>1080p · 30fps</span></button>
        <button type="button" class="preset-btn" data-preset="high">高画质<span>1440p · 60fps</span></button>
      </div>

      <button type="button" class="export-advanced-toggle" id="exportAdvancedToggle" onclick="toggleExportAdvanced('cs')">
        ${icon('chevron-down')}<span>高级设置</span>
      </button>

      <div class="export-advanced hidden" id="exportAdvanced">
        <div class="export-sliders">
          <div class="slider-row">
            <label>分辨率</label>
            <input type="range" id="exportRes" min="0" max="4" step="1" value="2">
            <span class="slider-val" id="exportResVal">1080p</span>
          </div>
          <div class="slider-row">
            <label>帧率</label>
            <input type="range" id="exportFps" min="0" max="4" step="1" value="1">
            <span class="slider-val" id="exportFpsVal">30fps</span>
          </div>
          <div class="slider-row">
            <label>码率</label>
            <div class="bitrate-btns" id="bitrateBtns">
              <button class="bitrate-btn" data-val="low">较低</button>
              <button class="bitrate-btn active" data-val="normal">正常</button>
              <button class="bitrate-btn" data-val="high">较高</button>
            </div>
          </div>
          <div class="slider-row">
            <label>格式</label>
            <select id="exportFormat">
              <option value="mp4">MP4 (H.264)</option>
              <option value="webm">WebM (VP9)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="export-estimate" id="exportEstimate"></div>
      
      <button id="exportBtn" onclick="exportVideo()">${icon('film')}<span>导出视频</span></button>
      
      <div id="exportProgress" class="export-progress" style="display:none;"></div>
    </div>
  `;
  
  // 导出滑块配置
  const RESOPTIONS = [480, 720, 1080, 1440, 2160];
  const FPSOPTIONS = [25, 30, 60, 90, 120];
  const BITRATEMULTI = { low: 0.5, normal: 1, high: 2 };
  
  const resSlider = document.getElementById('exportRes');
  const fpsSlider = document.getElementById('exportFps');
  const resVal = document.getElementById('exportResVal');
  const fpsVal = document.getElementById('exportFpsVal');
  
  if (resSlider._handler) resSlider.removeEventListener('input', resSlider._handler);
  resSlider._handler = () => {
    resVal.textContent = RESOPTIONS[resSlider.value] + 'p';
  };
  resSlider.addEventListener('input', resSlider._handler);
  if (fpsSlider._handler) fpsSlider.removeEventListener('input', fpsSlider._handler);
  fpsSlider._handler = () => {
    fpsVal.textContent = FPSOPTIONS[fpsSlider.value] + 'fps';
  };
  fpsSlider.addEventListener('input', fpsSlider._handler);
  
  // 码率按钮
  document.querySelectorAll('.bitrate-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bitrate-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
  
  // 默认选中值
  resSlider.value = 2; resVal.textContent = '1080p';
  fpsSlider.value = 1; fpsVal.textContent = '30fps';

  // 预设 / 高级折叠 / 预估
  initExportControls({
    resId: 'exportRes', fpsId: 'exportFps',
    resValId: 'exportResVal', fpsValId: 'exportFpsVal',
    bitrateId: 'bitrateBtns', presetsId: 'exportPresets', estimateId: 'exportEstimate',
    durationSec: Math.max(...allVideos.map(v => v.duration || 0), 0),
  });
  
    const loadPromises = allVideos.map((v, idx) => {
      return new Promise(resolve => {
        const video = document.getElementById(`syncvideo-${v.id}`);
        if (!video) { resolve(); return; }
        video.src = v.url;
        video.preload = 'auto';
        let settled = false;
        let loadTimer;
        const done = () => { if (!settled) { settled = true; clearTimeout(loadTimer); resolve(); } };
        video.onloadeddata = done;
        video.onerror = () => { console.warn('视频加载失败:', v.name); showAlert('视频加载失败', '无法加载视频：' + v.name + '\n请检查文件是否损坏。'); done(); };
        loadTimer = setTimeout(done, 15000);
        try { video.load(); } catch(e) { console.warn('video.load() 异常:', e); showAlert('视频加载异常', '加载视频时出错：' + e.message); done(); }
      });
    });
  
  Promise.all(loadPromises).then(() => {
    // 全部加载完毕后再设置初始时间
    updateSyncFromSlider();
    initDragAndDrop();
    // 延迟0.5秒再seek一次，确保所有视频都渲染了第一帧
    setTimeout(() => updateSyncFromSlider(), 500);
  });
  
  const slider = document.getElementById('timeSlider');
  slider.addEventListener('input', () => {
    if (state.isPlaying) pauseSyncPlay();
    updateSyncFromSlider();
  });
  
  updateSyncFromSlider();
}

// ===== 从滑块更新同步 =====
function updateSyncFromSlider() {
  const slider = document.getElementById('timeSlider');
  // 用户可能在延迟回调（500ms 后二次 seek）前返回主页，此时元素已移除
  if (!slider) return;
  const time = parseFloat(slider.value) || 0;
  const display = document.getElementById('timeDisplay');
  if (display) display.textContent = time.toFixed(1) + 's';
  
  // 同步所有视频
  state.videos.forEach((v, i) => {
    const video = document.getElementById(`syncvideo-${v.id}`);
    if (!video) return;
    const offset = state.offsets[v.id] || 0;
    video.currentTime = Math.max(0, time + (i === 0 ? 0 : offset));
  });
}

// ===== 同步播放（Master-Slave 架构，rVFC/rAF 驱动，不高频覆盖 currentTime）=====
let stateSyncEngine = null;   // ChronoSync 板块的同步引擎实例

function toggleSyncPlay() {
  if (state.isPlaying) {
    pauseSyncPlay();
  } else {
    startSyncPlay();
  }
}

function startSyncPlay() {
  if (state.videos.length === 0) return;
  if (stateSyncEngine && stateSyncEngine.isPlaying) return;

  const slider = document.getElementById('timeSlider');
  const maxTime = parseFloat(slider.max);
  const masterVideo = document.getElementById(`syncvideo-${state.videos[0].id}`);
  if (!masterVideo) return;

  // 销毁旧引擎（如有残留）
  if (stateSyncEngine) stateSyncEngine.destroy();

  // 构建 slave 列表（第一个视频为 master，其余为 slave）
  const slaves = state.videos.slice(1).map(v => ({
    video: document.getElementById(`syncvideo-${v.id}`),
    offset: state.offsets[v.id] || 0
  })).filter(s => s.video);

  const sliderStart = parseFloat(slider.value);

  stateSyncEngine = createSyncEngine({
    master: masterVideo,
    slaves,
    getStart: (video) => {
      // 播放开始：master 从滑块位置开始，slave 按偏移错开
      if (video === masterVideo) return sliderStart;
      const idx = state.videos.findIndex(v => document.getElementById(`syncvideo-${v.id}`) === video);
      const off = state.offsets[state.videos[idx].id] || 0;
      return Math.max(0, sliderStart + off);
    },
    getEnd: () => maxTime,
    onProgress: (mt) => {
      // 进度条由 master 驱动（~200ms 节流，由引擎内部处理）
      const s = document.getElementById('timeSlider');
      const d = document.getElementById('timeDisplay');
      // 拖动中不更新滑块，防止覆盖用户拖动位置
      if (s && !s.matches(':active')) s.value = Math.min(mt, parseFloat(s.max || mt));
      if (d) d.textContent = mt.toFixed(1) + 's';
    },
    onEnd: () => {
      // 播放到终点：暂停并回到起点位置
      pauseSyncPlay();
      const s = document.getElementById('timeSlider');
      if (s) s.value = 0;
      const d = document.getElementById('timeDisplay');
      if (d) d.textContent = '0.0s';
      updateSyncFromSlider();
    },
    onStateChange: (playing) => {
      const btn = document.getElementById('playBtn');
      if (btn) {
        setBtnLabel(btn, playing ? 'pause' : 'play', playing ? '暂停' : '同步播放');
        btn.classList.toggle('active-play', playing);
      }
    }
  });

  state.isPlaying = true;
  const btn = document.getElementById('playBtn');
  if (btn) {
    setBtnLabel(btn, 'pause', '暂停');
    btn.classList.add('active-play');
  }
  stateSyncEngine.play();
}

function pauseSyncPlay() {
  state.isPlaying = false;
  if (stateSyncEngine) stateSyncEngine.pause();
  const btn = document.getElementById('playBtn');
  if (btn) {
    setBtnLabel(btn, 'play', '同步播放');
    btn.classList.remove('active-play');
  }
}

// ===== 导出视频（原生优先，网页端走 WebCodecs）=====

async function exportVideo() {
  if (state.exporting) return;
  state.exporting = true;

  const exportBtn = document.getElementById('exportBtn');
  const progressEl = document.getElementById('exportProgress');
  exportBtn.disabled = true;
  setBtnLabel(exportBtn, 'loader', '导出中...');
  progressEl.style.display = 'block';
  progressEl.textContent = '准备导出...';

  if (state.isPlaying) pauseSyncPlay();

  const orderedVideos = getExportVideoOrder();
  const validVideos = orderedVideos.filter(v => state.frames[v.id] && state.frames[v.id].length > 0);
  if (validVideos.length < 2) {
    exportBtn.disabled = false; setBtnLabel(exportBtn, 'film', '导出视频'); state.exporting = false;
    showAlert('提示', '请至少完成两个视频的同步识别后再导出');
    return;
  }

  const layout = state.selectedLayout || 'vertical';
  // 提升到函数作用域：wasm 兜底路径创建的视频元素，finally 里统一清理（原生路径返回时为空数组）
  let exportVideos = [];
  const RESOPTIONS = [480, 720, 1080, 1440, 2160];
  const FPSOPTIONS = [25, 30, 60, 90, 120];
  const BITRATEMULTI = { low: 0.5, normal: 1, high: 2 };
  const lowMemDevice = (navigator.deviceMemory || 8) <= 4;   // 低内存设备：防 OOM 优先
  let targetRes = RESOPTIONS[document.getElementById('exportRes').value];
  if (lowMemDevice && targetRes > 720) {
    targetRes = 720;
    const resSelect = document.getElementById('exportRes');
    if (resSelect) resSelect.value = String(RESOPTIONS.indexOf(720));
  }
  const targetFps = FPSOPTIONS[document.getElementById('exportFps').value];
  const bitrateKey = document.querySelector('.bitrate-btn.active')?.dataset.val || 'normal';
  const bitrateMulti = BITRATEMULTI[bitrateKey];
  const videoCount = validVideos.length;
  if (videoCount >= 4 && targetRes >= 1080) {
    targetRes = 720;
    const resSelect = document.getElementById('exportRes');
    if (resSelect) resSelect.value = String(RESOPTIONS.indexOf(720));
  }
  const baseBitrate = 8_000_000;
  // 码率随合成画面的总像素数走：多路合成的每路都要保住单路 1080p 的码率密度，
  // 否则双路对比视频的画质会被明显拉低（此前 2 路 1080p 合成只有 8Mbps）。
  const bitrate = Math.round(baseBitrate * (targetRes / 1080) * (targetFps / 30) * bitrateMulti * videoCount);

  // 布局名（用于默认文件名）
  const layoutName = { horizontal: '横向', vertical: '竖向', 'top1-bottom2': '上1下2', 'top2-bottom1': '上2下1', 'grid-4': '2x2网格' }[layout] || layout;
  const dateStr = new Date().toISOString().slice(0, 10);

  // ===== offset 换算：公共时间轴起点 = exportStartTime，每路视频源起点 = exportStartTime + offset[i] =====
  const baseOffset = state.offsets[validVideos[0].id] || 0;
  const exportStartTime = Math.max(0, -baseOffset);
  let maxEndTime = 0;
  validVideos.forEach(v => {
    const offset = state.offsets[v.id] || 0;
    const ve = v.duration - offset;
    if (ve > maxEndTime) maxEndTime = ve;
  });

  // 原生分支是否实际接管导出：只有接管时才在这里恢复 exporting；
  // 纯网页路径必须保持 exporting=true，否则 WebCodecs 的 shouldCancel 会立即取消。
  let nativeHandledExport = false;
  try {
    // ===== 导出前保障：原生模式下确保视频已持久化到磁盘 =====
    //（否则 allNative=false 会回退 wasm，wasm 抽帧里 canvas.toBlob 可能因 Tainted canvas 卡死）
    if ((window.__TAURI__ && window.__TAURI__.core) || ssNBOk) {
      const missingNative = validVideos.filter(v => !v.nativePath && v.file);
      if (missingNative.length > 0) {
        progressEl.textContent = '准备本地文件...';
        await persistFilesForNative(validVideos, missingNative.map(v => v.file), (fi, fc, done, total, name) => {
          const pct = Math.round((done / total) * 100);
          progressEl.textContent = `准备本地文件 (${fi + 1}/${fc})：${name} ${pct}%`;
        });
      }
    }

    // ===== 原生分支优先：Tauri（选择保存位置 + 进度） =====
    const allNative = validVideos.every(v => v.nativePath);
    if (window.__TAURI__ && window.__TAURI__.core && allNative) {
      nativeHandledExport = true;
      const segs = validVideos.map(v => {
        const offset = state.offsets[v.id] || 0;
        const start = Math.max(0.01, Math.min(v.duration - 0.01, exportStartTime + offset));
        return { id: v.id, start, end: Math.max(start + 0.01, v.duration) };
      });
      // 各路从自身起点（exportStartTime+offset）裁剪即可对齐：输出 t 对应各路源时间 start_v + t，
      // 与预览/网页端一致；不可加黑场垫片（垫片会把各路拉回同一源时间，抵消相对偏移）
      const inputs = segs.map(s => ({
        path: validVideos.find(v => v.id === s.id).nativePath,
        startSec: s.start,
        endSec: s.end
      }));

      progressEl.innerHTML = '选择保存位置...';
      let savePath = null;
      try {
        savePath = await window.__TAURI__.core.invoke('pick_save_location', {
          defaultName: `同步对比_${layoutName}_${dateStr}.mp4`
        });
      } catch (_) {}
      if (!savePath) {
        progressEl.innerHTML = '已取消导出';
        exportBtn.disabled = false; setBtnLabel(exportBtn, 'film', '导出视频'); state.exporting = false;
        return;
      }

      progressEl.innerHTML = '准备原生导出（硬件编码优先）...';
      let unlisten = null;
      // 看门狗：30 秒收不到进度事件则调 cancel_export 终止 ffmpeg（对齐安卓保护）
      let wdTimer = null;
      const kickWd = () => {
        clearTimeout(wdTimer);
        wdTimer = setTimeout(() => {
          try { window.__TAURI__.core.invoke('cancel_export'); } catch (_) {}
        }, NATIVE_TASK_TIMEOUT_MS);
      };
      try {
        kickWd();
        unlisten = await window.__TAURI__.event.listen('export-progress', ev => {
          kickWd();
          const p = ev.payload || {};
          if (p.stage === 'encode') {
            progressEl.textContent = `编码中 ${Math.round(p.pct || 0)}%（${p.frames}/${p.total} 帧）`;
          }
        });
        const res = await window.__TAURI__.core.invoke('export_video_native', {
          inputs,
          layout,
          targetHeight: targetRes,
          targetFps: targetFps,
          bitrateBps: bitrate,
          outputPath: savePath
        });
        _csLastExportPath = res.path;
        progressEl.dataset.state = 'done';
        progressEl.innerHTML = exportDoneCard(res, {
          actions: [{ label: icon('folder-open') + '<span>打开所在文件夹</span>', onclick: 'csRevealExportFile()' }]
        });
        return;
      } catch (err) {
        // 看门狗取消：原生进程已挂死，不落 wasm 兜底（大概率同样卡死），直接终止
        if (String((err && err.message) || err).includes('已取消')) {
          progressEl.dataset.state = 'error';
          progressEl.textContent = '导出已取消（30 秒无响应，已终止原生进程）';
          return;
        }
        // 原生失败不再静默回落到兼容模式：ffmpeg.wasm 慢数十倍且无法取消，用户会误以为「换个方式继续」
        console.error('[native] 原生导出失败:', err);
        progressEl.dataset.state = 'error';
        progressEl.textContent = `原生导出失败：${(err && err.message) || err}。未自动回落兼容模式（兼容模式会慢数十倍且无法取消），可尝试降低分辨率/帧率后重试。`;
        return;
      } finally {
        clearTimeout(wdTimer);
        if (unlisten) unlisten();
      }
    }

    // ===== 安卓原生分支：内置 ffmpeg 合成 =====
    if (ssNBOk && allNative) {
      nativeHandledExport = true;
      const segs = validVideos.map(v => {
        const offset = state.offsets[v.id] || 0;
        const start = Math.max(0.01, Math.min(v.duration - 0.01, exportStartTime + offset));
        return { id: v.id, start, end: Math.max(start + 0.01, v.duration) };
      });
      // 同桌面分支：只裁剪不垫片，保持相对偏移（输出 t 对应各路源时间 start_v + t）
      const inputs = segs.map(s => ({
        path: validVideos.find(v => v.id === s.id).nativePath,
        startSec: s.start,
        endSec: s.end
      }));

      progressEl.textContent = '准备安卓原生导出...';
      try {
        const res = await new Promise((resolve, reject) => {
          const jobId = ++ssNativeExportSeq;
          // 看门狗：30 秒收不到任何原生回调则取消进程并报错（防止无声卡死）
          const armWatchdog = () => setTimeout(() => {
            try { window.NativeBridge.cancelExport && window.NativeBridge.cancelExport(); } catch (_) {}
            reject(new Error('原生导出无响应（30秒无回调，已取消）'));
          }, NATIVE_TASK_TIMEOUT_MS);
          let watchdog = armWatchdog();
          const kick = () => { clearTimeout(watchdog); watchdog = armWatchdog(); };
          window.__onNativeExportOnce = (payload) => {
            if ((payload.jobId || 0) !== jobId) return;
            if (payload.stage === 'encode') {
              kick();
              progressEl.textContent = `编码中 ${Math.round(payload.pct || 0)}%（${payload.frames}/${payload.total} 帧）`;
            } else if (payload.stage === 'done') { clearTimeout(watchdog); resolve(payload.result); }
            else if (payload.stage === 'error') { clearTimeout(watchdog); reject(new Error(payload.error || '导出失败')); }
          };
          const params = JSON.stringify({
            inputs,
            layout,
            targetHeight: targetRes,
            targetFps: targetFps,
            bitrateBps: bitrate
          });
          if (!window.NativeBridge.exportVideoAsync(jobId, params)) {
            clearTimeout(watchdog);
            reject(new Error('原生导出提交失败'));
          }
        });
        _csLastExportPath = res.path;
        progressEl.dataset.state = 'done';
        const inGallery = /Movies\/ChronoSync\//.test(res.path);
        progressEl.innerHTML = exportDoneCard(res, inGallery
          ? { note: icon('image') + ' 已保存到相册：Movies/ChronoSync/' + (res.path.split('/').pop() || ''),
              engine: res.engine,
              actions: [{ label: icon('play') + '<span>打开视频</span>', onclick: 'csOpenExportVideo()' }] }
          : {
              note: icon('folder') + ' 已保存到应用目录（相册未收录），可导出到系统下载',
              engine: res.engine,
              actions: [{ label: icon('download') + '<span>保存到系统下载</span>', onclick: 'csPublishExportToDownloads()' }]
            });
        return;
      } catch (err) {
        console.warn('[native-android] 导出失败:', err);
        progressEl.dataset.state = 'error';
        progressEl.textContent = `原生导出失败：${(err && err.message) || err}。未自动回落兼容模式（兼容模式会慢数十倍且无法取消），可尝试降低分辨率/帧率后重试。`;
        return;
      }
    }
  } catch (err) {
    console.error('导出失败:', err);
    showAlert('导出失败', '视频导出过程中出错：' + (err && err.message || err));
    progressEl.textContent = '导出失败: ' + (err && err.message || err);
  } finally {
    // 只有原生分支真正接管时才在这里恢复 exporting（原生成功是 return，靠 finally 恢复按钮）。
    // 纯网页路径不进入原生分支，必须保持 exporting=true，直到下方 WebCodecs 完成，
    // 否则 shouldCancel 会在第一帧就把导出取消。
    if (nativeHandledExport) {
      exportBtn.disabled = false;
      setBtnLabel(exportBtn, 'film', '导出视频');
      state.exporting = false;
    }
  }

  // ===== WebCodecs 合成路径（仅纯网页 / 视频未持久化的原生环境；原生失败不再走这里）=====
  try {
    console.log('[export] 走 WebCodecs 合成模式');
    if (!window.WebCodecsExport || !window.WebCodecsExport.isSupported()) {
      throw new Error('当前浏览器不支持 WebCodecs（需要 Chrome/Edge 94+ 或同等内核）');
    }
    progressEl.textContent = 'WebCodecs 导出中（硬件解码+编码）...';

    // 目标分辨率基于源视频高度
    const baseVideoEl = document.getElementById(`syncvideo-${validVideos[0].id}`);
    if (!baseVideoEl || !baseVideoEl.videoWidth) throw new Error('同步视频未加载');
    const rawW = baseVideoEl.videoWidth;
    const rawH = baseVideoEl.videoHeight;
    const scale = Math.min(targetRes / rawH, 1.0);
    const vw = Math.round(rawW * scale);
    const vh = Math.round(rawH * scale);
    const fps = targetFps;
    const totalDuration = maxEndTime - exportStartTime;
    if (!(totalDuration > 0)) throw new Error('导出范围无效');

    const inputs = validVideos.map(v => {
      const offset = state.offsets[v.id] || 0;
      const start = Math.max(0.01, exportStartTime + offset);
      return { file: v.file, url: v.url, start, end: v.duration, name: v.name };
    });

    const renderStart = performance.now();
    const blob = await window.WebCodecsExport.exportComposite(inputs, {
      width: vw, height: vh, fps, bitrate,
      layout, videoCount,
      durationSec: totalDuration,
      onProgress: (stage, frac, info) => {
        const pct = Math.min(100, Math.round(frac * 100));
        if (stage === 'encode') {
          const done = info && info.frame || 0, total = info && info.total || 0;
          const elapsed = (performance.now() - renderStart) / 1000;
          const speed = done / Math.max(0.1, elapsed);
          progressEl.textContent = `编码中 ${pct}%（${done}/${total} 帧）· ~${speed.toFixed(1)}帧/s`;
        } else if (stage === 'demux') {
          progressEl.textContent = `解析视频 ${pct}%...`;
        } else if (stage === 'mux') {
          progressEl.textContent = '封装 MP4...';
        }
      },
      shouldCancel: () => !state.exporting,
    });

    const mp4Blob = blob;
    downloadBlob(mp4Blob, 'mp4', layout);
    const elapsed = ((performance.now() - renderStart) / 1000).toFixed(0);
    progressEl.dataset.state = 'done';
    progressEl.innerHTML = `${icon('check')} 导出完成 (WebCodecs, ${(mp4Blob.size / 1024 / 1024).toFixed(1)}MB MP4, ${inputs.length > 1 ? '合成' : '单路'}, ${elapsed}s)`;
  } catch (err) {
    if (String(err && err.message || err) === 'EXPORT_CANCELLED') {
      progressEl.textContent = '导出已取消';
    } else {
      console.error('导出失败:', err);
      showAlert('导出失败', '视频导出过程中出错：' + (err && err.message || err));
      progressEl.textContent = '导出失败: ' + (err && err.message || err);
    }
  } finally {
    exportBtn.disabled = false;
    setBtnLabel(exportBtn, 'film', '导出视频');
    state.exporting = false;
  }
}
function downloadBlob(blob, ext, layout) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const layoutName = { horizontal: '横向', vertical: '竖向', 'top1-bottom2': '上1下2', 'top2-bottom1': '上2下1' }[layout] || layout;
  a.download = `对比视频_${layoutName}_${new Date().toISOString().slice(0, 10)}.${ext}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);   // 大文件，给浏览器留足读取时间
}

// 同帧对比：打开所在文件夹（桌面）
async function csRevealExportFile() {
  if (!_csLastExportPath || !(window.__TAURI__ && window.__TAURI__.core)) return;
  try { await window.__TAURI__.core.invoke('reveal_in_explorer', { path: _csLastExportPath }); } catch (_) {}
}

// 同帧对比：发布到系统下载（安卓，相册未收录时使用）
async function csPublishExportToDownloads() {
  if (!(ssNBOk && _csLastExportPath)) return;
  try {
    const pub = String(window.NativeBridge.publishToDownloads(_csLastExportPath) || '');
    showAlert(pub ? '已保存' : '提示', pub ? `已保存到系统下载目录：${pub}` : '当前系统不支持自动发布到下载');
  } catch (e) {
    showAlert('保存失败', e.message || String(e));
  }
}

// 同帧对比：用系统播放器打开导出的视频（安卓，相册收录后可直接打开）
function csOpenExportVideo() {
  if (!(ssNBOk && _csLastExportPath)) return;
  try {
    const ok = window.NativeBridge.openVideo(_csLastExportPath) === true;
    if (!ok) showAlert('提示', '无法直接打开，请到相册 Movies/ChronoSync 查看');
  } catch (e) {
    showAlert('提示', '无法打开视频：' + (e.message || e));
  }
}

// ===== 全部视频一键自动识别 =====
async function autoDetectAll() {
  // 先设置所有视频的状态为"识别中"
  state.videos.forEach(v => {
    const display = document.getElementById(`display-${v.id}`);
    if (display) {
      display.textContent = '正在自动识别计时器...';
      display.style.color = 'var(--text-muted)';
    }
  });
  updateButtons();
  
  // 并行识别所有视频
  await Promise.all(state.videos.map(v => autoDetectRegion(v.id)));
}

// ===== 拖拽排序（Pointer Events 实现，桌面/WebView/触屏全兼容）=====
// 拖拽排序：指针事件 + 幽灵跟随（SortableJS 的 ghost/placeholder 模式，自研轻量实现）
// 触屏要点：handle 设 touch-action:none；列表 user-select:none；模板不含 draggable 属性
//（安卓 WebView 里 draggable 会把指针流交给原生拖拽，触发 pointercancel 使拖拽中断）。
// 流程：pointerdown 提起 → 位移超阈值生成幽灵克隆（fixed 跟随指针）→ 原条目留空槽占位，
// 幽灵中心越过相邻条目中线时实时移动原条目换位 → pointerup 落定并回调。
// list: 顺序列表容器；onReorder(toIdx): 落定后同步状态（传 null 表示仅 DOM 重排）
function attachPointerOrderDrag(list, onReorder) {
  if (!list || list._pointerDragAttached) return;
  list._pointerDragAttached = true;

  function items() { return Array.from(list.querySelectorAll('.export-order-item')); }

  list.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.drag-handle');
    if (!handle) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const item = handle.closest('.export-order-item');
    if (!item || !list.contains(item)) return;
    e.preventDefault(); // 阻止文本选择与滚动接管

    const startX = e.clientX;
    const startY = e.clientY;
    const grabOffset = e.clientY - item.getBoundingClientRect().top;
    let ghost = null;
    let active = false;

    function startGhost() {
      const rect = item.getBoundingClientRect();
      ghost = item.cloneNode(true);
      ghost.className = 'export-order-item order-drag-ghost';
      ghost.removeAttribute('data-idx');
      ghost.removeAttribute('data-vid');
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      document.body.appendChild(ghost);
      item.classList.add('drag-placeholder');
      active = true;
    }

    function moveGhost(clientY) {
      if (!ghost) return;
      ghost.style.top = (clientY - grabOffset) + 'px';
      const g = ghost.getBoundingClientRect();
      const ghostMid = g.top + g.height / 2;
      // 按其他条目中线统计幽灵中心越过几个条目 → 得到目标插入索引
      let idx = 0;
      for (const sib of items()) {
        if (sib === item) continue;
        const r = sib.getBoundingClientRect();
        if (ghostMid > r.top + r.height / 2) idx++;
      }
      const children = Array.from(list.children);
      const cur = children.indexOf(item);
      if (idx !== cur && idx >= 0 && idx < children.length) {
        if (idx > cur) children[idx].after(item); else children[idx].before(item);
      }
    }

    function finish() {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      if (ghost) { ghost.remove(); ghost = null; }
      item.classList.remove('drag-placeholder');
      if (!active) return;
      const toIdx = items().indexOf(item);
      item.classList.add('just-swapped');
      setTimeout(() => item.classList.remove('just-swapped'), 400);
      if (toIdx >= 0 && typeof onReorder === 'function') onReorder(toIdx);
    }

    const onMove = (ev) => {
      if (!active) {
        if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 6) return;
        startGhost();
      }
      ev.preventDefault();
      moveGhost(ev.clientY);
    };
    const onUp = () => finish();

    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onUp, { capture: true });
    window.addEventListener('pointercancel', onUp, { capture: true });
    try { handle.setPointerCapture(e.pointerId); } catch (_) {}
  });
}

// ===== 拖拽排序 =====
function initDragAndDrop() {
  const list = document.getElementById('exportOrderList');
  if (!list) return;
  // 落定后按新 DOM 顺序重排 state.videos
  attachPointerOrderDrag(list, () => {
    // 拖拽项已在落定位置，按 DOM 顺序重建 state.videos
    const items = Array.from(list.querySelectorAll('.export-order-item'));
    const idOrder = items.map(el => parseInt(el.dataset.idx));
    const reordered = idOrder.map(i => state.videos[i]).filter(Boolean);
    if (reordered.length === state.videos.length) state.videos = reordered;
    // 同步 data-idx 到新顺序（getExportVideoOrder 依赖它）
    items.forEach((el, i) => { el.dataset.idx = String(i); });
    // 重新编号
    list.querySelectorAll('.export-order-item .order-num').forEach((num, i) => {
      num.textContent = '#' + (i + 1);
    });
  });
}

// ===== 获取导出视频顺序 =====
function getExportVideoOrder() {
  const items = document.querySelectorAll('#exportOrderList .export-order-item');
  if (items.length === 0) return state.videos;
  const ids = Array.from(items).map(el => parseInt(el.dataset.idx));
  return ids.map(i => state.videos[i]);
}

// ===== 生成布局缩略图 =====
function generateLayoutThumbnails(count) {
  const layouts = [];
  
  // 竖向排列（所有数量都有）
  layouts.push({ id: 'vertical', label: '竖向', svg: generateLayoutSVG(count, 'vertical') });
  
  // 横向排列（2+个视频）
  if (count >= 2) {
    layouts.push({ id: 'horizontal', label: '横向', svg: generateLayoutSVG(count, 'horizontal') });
  }
  
  // 上1下2 / 上2下1（3个视频）
  if (count === 3) {
    layouts.push({ id: 'top1-bottom2', label: '上1下2', svg: generateLayoutSVG(3, 'top1-bottom2') });
    layouts.push({ id: 'top2-bottom1', label: '上2下1', svg: generateLayoutSVG(3, 'top2-bottom1') });
  }
  
  // 2x2网格（4个视频）
  if (count === 4) {
    layouts.push({ id: 'grid-4', label: '2x2网格', svg: generateLayoutSVG(4, 'grid-4') });
  }
  
  return layouts.map((l, i) => `
    <div class="layout-thumb ${i === 0 ? 'selected' : ''}" data-layout="${l.id}" onclick="selectLayout('${l.id}')">
      <div class="layout-svg">${l.svg}</div>
      <span class="layout-label">${l.label}</span>
    </div>
  `).join('');
}

// ===== 生成布局SVG =====
function generateLayoutSVG(count, layout) {
  const w = 60, h = 40;
  const gap = 2;
  let rects = '';
  
  if (layout === 'vertical') {
    const slotH = (h - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const y = i * (slotH + gap);
      rects += `<rect x="2" y="${y}" width="${w - 4}" height="${slotH}" rx="2" fill="#${['ff6b35','4a9eff','2eaa6f','e74c3c'][i]}" opacity="0.8"/>`;
      rects += `<text x="${w/2}" y="${y + slotH/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">${i + 1}</text>`;
    }
  } else if (layout === 'horizontal') {
    const slotW = (w - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const x = i * (slotW + gap);
      rects += `<rect x="${x}" y="2" width="${slotW}" height="${h - 4}" rx="2" fill="#${['ff6b35','4a9eff','2eaa6f','e74c3c'][i]}" opacity="0.8"/>`;
      rects += `<text x="${x + slotW/2}" y="${h/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">${i + 1}</text>`;
    }
  } else if (layout === 'top1-bottom2') {
    const slotW = (w - gap) / 2;
    const topSlotH = (h - gap) / 2;
    const botSlotH = topSlotH;
    // 上面1个居中
    rects += `<rect x="${(w - slotW) / 2}" y="2" width="${slotW}" height="${topSlotH}" rx="2" fill="#ff6b35" opacity="0.8"/>`;
    rects += `<text x="${w/2}" y="${topSlotH/2 + 5}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">1</text>`;
    // 下面2个
    rects += `<rect x="2" y="${topSlotH + gap}" width="${slotW}" height="${botSlotH}" rx="2" fill="#4a9eff" opacity="0.8"/>`;
    rects += `<text x="${slotW/2 + 2}" y="${topSlotH + gap + botSlotH/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">2</text>`;
    rects += `<rect x="${slotW + gap + 2}" y="${topSlotH + gap}" width="${slotW}" height="${botSlotH}" rx="2" fill="#2eaa6f" opacity="0.8"/>`;
    rects += `<text x="${slotW + gap + 2 + slotW/2}" y="${topSlotH + gap + botSlotH/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">3</text>`;
  } else if (layout === 'top2-bottom1') {
    const slotW = (w - gap) / 2;
    const halfH = (h - gap) / 2;
    // 上面2个
    rects += `<rect x="2" y="2" width="${slotW}" height="${halfH}" rx="2" fill="#ff6b35" opacity="0.8"/>`;
    rects += `<text x="${slotW/2 + 2}" y="${halfH/2 + 5}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">1</text>`;
    rects += `<rect x="${slotW + gap + 2}" y="2" width="${slotW}" height="${halfH}" rx="2" fill="#4a9eff" opacity="0.8"/>`;
    rects += `<text x="${slotW + gap + 2 + slotW/2}" y="${halfH/2 + 5}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">2</text>`;
    // 下面1个居中
    rects += `<rect x="${(w - slotW) / 2}" y="${halfH + gap}" width="${slotW}" height="${halfH}" rx="2" fill="#2eaa6f" opacity="0.8"/>`;
    rects += `<text x="${w/2}" y="${halfH + gap + halfH/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">3</text>`;
  } else if (layout === 'grid-4') {
    const slotW = (w - gap) / 2;
    const slotH = (h - gap) / 2;
    const colors = SS_SERIES_COLORS;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const i = r * 2 + c;
        const x = c * (slotW + gap) + 2;
        const y = r * (slotH + gap) + 2;
        rects += `<rect x="${x}" y="${y}" width="${slotW}" height="${slotH}" rx="2" fill="${colors[i]}" opacity="0.8"/>`;
        rects += `<text x="${x + slotW/2}" y="${y + slotH/2 + 3}" text-anchor="middle" fill="#fff" font-size="7" font-weight="bold">${i + 1}</text>`;
      }
    }
  }
  
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

// ===== 选择布局 =====
function selectLayout(layoutId) {
  document.querySelectorAll('.layout-thumb').forEach(el => el.classList.remove('selected'));
  document.querySelector(`.layout-thumb[data-layout="${layoutId}"]`).classList.add('selected');
  // 存到一个隐藏input或者直接存在state里
  state.selectedLayout = layoutId;
}

// ===== 偏移调整 =====
function adjustOffset(videoId, delta) {
  state.offsets[videoId] = (state.offsets[videoId] || 0) + delta;
  const span = document.getElementById(`offset-${videoId}`);
  if (span) span.textContent = state.offsets[videoId].toFixed(3) + 's';
  const input = document.getElementById(`offset-input-${videoId}`);
  if (input) input.value = state.offsets[videoId].toFixed(3);
  updateSyncFromSlider();
}

function setOffsetDirect(videoId, value) {
  const v = parseFloat(value);
  if (isNaN(v)) return;
  state.offsets[videoId] = v;
  const span = document.getElementById(`offset-${videoId}`);
  if (span) span.textContent = v.toFixed(3) + 's';
  updateSyncFromSlider();
}

// ===== OCR + Theil-Sen 回归对齐算法 =====

// 从OCR文本解析计时器值（秒）
// 格式: MM:SS.mmm（A9计时器最多04分钟）
// 闹钟图标误读修正: "300:51.941" → 00:51.941, "301:01.941" → 01:01.941
function parseTimerText(text) {
  const cleaned = text.replace(/[^0-9:.,]/g, '').trim();
  
  // 匹配 XX:XX.XXX 格式
  const match = cleaned.match(/(\d+):(\d{1,2})(?:[.,](\d+))?/);
  if (match) {
    let mins = parseInt(match[1]);
    const secs = parseInt(match[2]);
    const ms = match[3] ? parseFloat('0.' + match[3]) : 0;
    
    // 闹钟图标误读: "300"→00, "301"→01 — 去掉百位/十位的干扰数字
    if (mins > 4) mins = mins % 100;
    
    if (mins <= 4 && secs < 60) return mins * 60 + secs + ms;
  }
  
  return null;
}

// ===== PP-OCR 识别 =====
const OCR = {
  ready: false,
};

async function ocrInit() {
  if (OCR.ready) return true;
  try {
    const ok = await ssOcrPPInit(false);
    if (ok) { OCR.ready = true; return true; }
  } catch (e) {
    console.warn('[OCR] PP-OCR 首次初始化失败:', e && e.message || e);
    OCR.firstError = e && e.message || String(e);
  }
  // 降级重试：最保守配置（WASM 单线程 + 主线程单实例），救活 GPU/多线程不兼容的设备
  if (!OCR.conservativeTried) {
    OCR.conservativeTried = true;
    try {
      console.log('[OCR] 尝试保守配置重试（wasm 单线程）…');
      const ok2 = await ssOcrPPInit(true);
      OCR.ready = !!ok2;
      if (ok2) OCR.firstError = null;
      return !!ok2;
    } catch (e2) {
      console.warn('[OCR] 保守配置重试仍失败:', e2 && e2.message || e2);
      OCR.firstError = e2 && e2.message || String(e2);
    }
  }
  OCR.ready = false;
  return false;
}

/** OCR 初始化失败时抛出带完整诊断的错误（含运行环境与可能原因） */
async function ocrInitOrThrow() {
  const ok = await ocrInit();
  if (ok) return;
  const reason = ssPPOCR.initError || OCR.firstError || '未知原因';
  const err = new Error(ssOcrInitErrorText({ message: reason }));
  err.ocrInit = true;
  throw err;
}

// 包装 PP-OCR predict（走串行队列），返回 { data: { text, confidence } }
async function ocrRecognize(canvas) {
  return await ssEnqueueOCRCanvas(canvas);
}

// ===== OCR读取单帧计时器值 =====
async function readTimerValue(video, region) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  
  // 计算 object-fit: contain 在 16:9 selector 中的实际映射
  const SELECTOR_ASPECT = 16/9;
  const videoAspect = vw / vh;
  
  let scaleX, scaleY, offsetX, offsetY;
  if (videoAspect > SELECTOR_ASPECT) {
    scaleX = 1;
    scaleY = SELECTOR_ASPECT / videoAspect;
    offsetX = 0;
    offsetY = (1 - scaleY) / 2;
  } else {
    scaleY = 1;
    scaleX = videoAspect / SELECTOR_ASPECT;
    offsetX = (1 - scaleX) / 2;
    offsetY = 0;
  }
  
  // 将 selector 百分比坐标映射到视频实际像素坐标
  const videoX = (region.x / 100 - offsetX) / scaleX * vw;
  const videoY = (region.y / 100 - offsetY) / scaleY * vh;
  const videoW = (region.w / 100) / scaleX * vw;
  const videoH = (region.h / 100) / scaleY * vh;
  
  const rx = Math.max(0, Math.min(videoX, vw));
  const ry = Math.max(0, Math.min(videoY, vh));
  const rw = Math.max(1, Math.min(videoW, vw - rx));
  const rh = Math.max(1, Math.min(videoH, vh - ry));
  
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, rx, ry, rw, rh, 0, 0, 640, 144);
  
  try {
    const { data } = await ocrRecognize(canvas);
    // 清理canvas
    canvas.width = 0; canvas.height = 0;
    const text = (data.text || '').trim();
    const value = parseTimerText(text);
    return { text, value, confidence: data.confidence };
  } catch (e) {
    console.warn('[OCR Error]', e);
    return { text: '', value: null, confidence: 0 };
  }
}

// Theil-Sen 稳健回归：videoTime = slope × timerValue + intercept
// 注意：回归方向是从计时器值 → 视频时间，不是反向
// 用于给定计时器值 T，计算对应视频时间：videoTime = slope * T + intercept
function theilSenRegression(points) {
  if (points.length < 2) return null;
  
  // 计算所有点对的斜率：ΔvideoTime / ΔtimerValue
  const slopes = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const dt = points[j].timerValue - points[i].timerValue;
      if (Math.abs(dt) > 0.001) { // 避免除零
        const dv = points[j].videoTime - points[i].videoTime;
        slopes.push(dv / dt);
      }
    }
  }
  
  if (slopes.length === 0) return null;
  
  // 取中位数斜率
  slopes.sort((a, b) => a - b);
  const medianSlope = slopes[Math.floor(slopes.length / 2)];
  
  // 截距中位数：intercept = videoTime - slope × timerValue
  const intercepts = points.map(p => p.videoTime - medianSlope * p.timerValue);
  intercepts.sort((a, b) => a - b);
  const medianIntercept = intercepts[Math.floor(intercepts.length / 2)];
  
  return { slope: medianSlope, intercept: medianIntercept };
}

/**
 * 稳健偏移回归：同一游戏的录屏，视频时间与游戏计时器应严格 1:1。
 * 当拟合斜率与 1 的偏差在 1% 以内时，强制 slope=1、只用截距中位数，
 * 避免个别 timer OCR 误读把斜率带偏（斜率误差会在远离中位点处放大成偏移误差）。
 * 只有明显变速（剪辑/加速录像）才保留回归斜率。
 */
function robustOffsetRegression(points) {
  const reg = theilSenRegression(points);
  if (!reg) return null;
  if (Math.abs(reg.slope - 1) <= 0.01) {
    const intercepts = points.map(p => p.videoTime - p.timerValue).sort((a, b) => a - b);
    return { slope: 1, intercept: intercepts[Math.floor(intercepts.length / 2)] };
  }
  return reg;
}

// ===== 核心算法：提取帧并OCR读取计时器（两阶段流水线） =====
async function extractFrames(videoId, onFrameDone) {
  const v = state.videos.find(v => v.id === videoId);
  const region = state.regions[videoId];
  
  if (!v || !region) {
    console.warn('[extractFrames] Skipping', v?.name || videoId, '- region:', region);
    return;
  }
  
  // 先初始化OCR Worker；失败时抛出带运行环境诊断的错误，让用户能看到真实原因
  const ok = await ocrInit();
  if (!ok) {
    const reason = ssPPOCR.initError || OCR.firstError || '未知原因';
    console.warn('[extractFrames] OCR初始化失败:', reason);
    throw new Error(ssOcrInitErrorText({ message: reason }));
  }
  
  const video = document.createElement('video');
  video.src = v.url;
  video.muted = true;
  video.preload = 'auto';
  
  // 带超时的 metadata 加载
  await Promise.race([
    new Promise((resolve, reject) => {
      video.addEventListener('loadedmetadata', resolve, { once: true });
      video.addEventListener('error', () => {
        video.src = '';
        video.load();
        reject(new Error('视频加载失败: ' + v.name));
      }, { once: true });
      video.load();
    }),
    new Promise((_, reject) => setTimeout(() => {
      video.src = '';
      video.load();
      reject(new Error('视频加载超时'));
    }, VIDEO_LOAD_TIMEOUT_MS))
  ]);
  
  v.duration = video.duration;
  
  const duration = video.duration;
  const usableStart = duration * 0.05;
  const usableEnd = duration * 0.95;
  
  // 9 个点：单次 seek 的帧选择有 ±1 帧噪声（90fps 约 ±11ms），5 个点的中位数
  // 仍会残留约 ±10ms 误差，表现为「每次都要手动微调一下」。9 个点可把噪声再降约 1/3。
  const MIN_CALIB_POINTS = 9;
  const MAX_SAMPLES = 40;
  const calibPoints = [];
  const usedTimes = new Set();
  
  // seek 到指定时间并等待画面渲染完成，返回实际落点（失败返回 null）。
  // 关键：多视频并行加载时，目标时间可能还没缓冲，浏览器会把 currentTime 钳制到 0；
  // 此时若仍按请求时间记录校准点，会得到一批「时间全相同」的伪点，直接把偏移算废。
  // 等一帧渲染：后台标签页 rAF 不触发时用短超时兜底，避免整个分析永久挂起
  const nextFrame = () => new Promise(r => {
    let done = false;
    const finish = () => { if (!done) { done = true; r(); } };
    requestAnimationFrame(finish);
    setTimeout(finish, 120);
  });

  async function seekTo(t) {
    // 目标超出已缓冲范围时轮询等数据（progress/canplay 只作为提前唤醒，
    // 每次唤醒都重新校验 seekable 是否真的覆盖了目标时间），最多 3 秒。
    const isCovered = () => {
      for (let k = 0; k < video.seekable.length; k++) {
        if (t >= video.seekable.start(k) && t <= video.seekable.end(k) - 0.02) return true;
      }
      return false;
    };
    if (!isCovered()) {
      const deadline = Date.now() + 3000;
      while (Date.now() < deadline && !isCovered()) {
        await new Promise(resolve => {
          let to;
          const finish = () => {
            clearTimeout(to);
            video.removeEventListener('progress', finish);
            video.removeEventListener('canplay', finish);
            resolve();
          };
          to = setTimeout(finish, 100);
          video.addEventListener('progress', finish);
          video.addEventListener('canplay', finish);
        });
      }
    }
    video.pause();
    video.currentTime = t;
    await new Promise(resolve => {
      // 先声明函数再注册定时器，避免 TDZ（ Cannot access 'finish' before initialization ）
      let to;
      const onSeeked = () => { clearTimeout(to); video.removeEventListener('seeked', onSeeked); resolve(); };
      const finish = () => { clearTimeout(to); video.removeEventListener('seeked', onSeeked); resolve(); };
      to = setTimeout(finish, 2000);
      video.addEventListener('seeked', onSeeked, { once: true });
    });
    await nextFrame();
    await nextFrame();
    // 容差收紧到 0.1 秒（90fps 约 9 帧）：避免落在明显偏离的位置仍被当作有效校准点
    if (Math.abs(video.currentTime - t) > 0.1) return null;
    return video.currentTime;
  }
  
  let seekFails = 0;
  for (let i = 0; i < MAX_SAMPLES && calibPoints.length < MIN_CALIB_POINTS; i++) {
    // 随机采样
    let time;
    for (let attempt = 0; attempt < 200; attempt++) {
      const t = usableStart + Math.random() * (usableEnd - usableStart);
      const key = Math.round(t * 1000);
      if (!usedTimes.has(key)) {
        usedTimes.add(key);
        time = t;
        break;
      }
    }
    if (time === undefined) continue;
    // 进度按采样尝试计数（seek 跳过也算一次），避免进度条卡住
    if (onFrameDone) onFrameDone(i + 1);
    
    // 记录「实际读到的帧」的时间：seeked 后 video.currentTime 是解码帧的真实位置。
    // 重试会 seek 到 time+0.05，若仍用 time 记录 videoTime，每个重试点都会引入
    // 50ms 系统误差 —— 表现为自动对齐总差一点、每次都要手动微调。
    let usedTime = await seekTo(time);
    if (usedTime === null) {
      console.warn('[extractFrames] seek 未生效，跳过该样本:', v.name, time.toFixed(2));
      // 连续多次 seek 失败说明该视频无法按时间定位（媒体未加载/损坏），
      // 提前收手，避免 40 次 × 3 秒等待把「分析」卡上两分钟
      if (++seekFails >= 4) {
        console.warn('[extractFrames] 连续 seek 失败，放弃该视频的校准:', v.name);
        break;
      }
      continue;
    }
    seekFails = 0;
    // 尝试当前帧
    let result = await readTimerValue(video, region);
    
    // 如果失败，从实际落点往前挪 0.05s 重试（不超出有效采样区间）
    if (result.value === null) {
      const retryTime = Math.min((usedTime != null ? usedTime : time) + 0.05, usableEnd, duration - 0.01);
      const retryUsed = await seekTo(retryTime);
      if (retryUsed !== null) {
        const retry = await readTimerValue(video, region);
        if (retry.value !== null) {
          result = retry;
          usedTime = retryUsed;   // 重试成功：videoTime 跟随实际重试位置
        }
      }
    }
    
    if (result.value !== null) {
      calibPoints.push({ videoTime: usedTime, timerValue: result.value });
      console.log(`[extractFrames] ✓ 点${calibPoints.length}: time=${usedTime.toFixed(2)}s, timer=${result.value}s`);
    }
  }
  
  // 校准点不足时发出警告
  if (calibPoints.length < MIN_CALIB_POINTS) {
    console.warn('[extractFrames] Warning:', v.name, `only ${calibPoints.length} calibration points (need ≥${MIN_CALIB_POINTS})`);
  }
  
  // 清理临时video元素
  video.src = '';
  video.load();
  
  // 存储校准点
  state.frames[videoId] = calibPoints;
}

// ===== 计算最佳偏移（纯OCR + Theil-Sen回归 + 中位数timer值偏移）=====
async function calculateBestOffset() {
  // 函数入口先清掉上一次分析的偏移：任何早退分支（视频不足/回归失败）都不会残留过期值。
  for (const v of state.videos) state.offsets[v.id] = 0;
  // 至少 5 个点才做回归：2-3 点时 Theil-Sen 斜率就是两点连线，单次 OCR 误读即可带偏整条曲线。
  // 不足 5 点的视频本次不参与对齐（其 offset 保持 0，由用户人工微调或重新分析）。
  const MIN_POINTS_FOR_REGRESSION = 5;
  const videos = state.videos.filter(v => {
    const pts = state.frames[v.id];
    if (!pts || pts.length < MIN_POINTS_FOR_REGRESSION) {
      if (pts && pts.length > 0) {
        console.warn('[calculateBestOffset] Skipping', v.name, `- only ${pts.length} calibration points (need ≥${MIN_POINTS_FOR_REGRESSION})`);
      }
      return false;
    }
    // 计时器跨度按视频时长自适应：短片段不强制 2 秒跨度，避免全部被过滤。
    // 90fps 下 0.8 秒已有 72 帧，足够区分；低于 0.8 秒的跨度则回归无意义。
    const vals = pts.map(p => p.timerValue);
    const spread = Math.max(...vals) - Math.min(...vals);
    const minSpread = Math.min(2, (Number(v.duration) || 30) * 0.05);
    if (spread < minSpread) {
      console.warn('[calculateBestOffset] Skipping', v.name, `- timer spread too small (${spread.toFixed(2)}s < ${minSpread.toFixed(2)}s)`);
      return false;
    }
    return true;
  });
  if (videos.length < 2) {
    // 显示详细诊断信息
    const diag = state.videos.map(v => {
      const pts = state.frames[v.id] || [];
      return `${v.name}: ${pts.length}个校准点`;
    }).join(', ');
    console.warn('[calculateBestOffset] Not enough videos with calibration:', diag);
    return;
  }
  
  const base = videos[0];
  const basePoints = state.frames[base.id];
  const baseReg = robustOffsetRegression(basePoints);
  
  if (!baseReg) {
    state.bestOffset = 0;
    return;
  }
  
  // 收集所有入选视频的 timer 值，循环外一次性算全局中位数作为参考点：
  // 之前在每个循环里累加重排，导致不同目标视频用了不同的参考 timer，
  // slope 偏离 1 时算出的 offset 不可比。
  // 先用原始点收集（离群过滤在循环内做），全局参考点不随过滤结果漂移。
  const allTimerValues = [];
  videos.forEach(v => {
    (state.frames[v.id] || []).forEach(p => allTimerValues.push(p.timerValue));
  });
  allTimerValues.sort((a, b) => a - b);
  const medianTimer = allTimerValues[Math.floor(allTimerValues.length / 2)];
  
  for (let i = 1; i < videos.length; i++) {
    const target = videos[i];
    let points = state.frames[target.id];
    
    // 第一轮：初步回归
    let reg = robustOffsetRegression(points);
    if (!reg) continue;
    
    // 离群值过滤：移除残差 > 1.5秒的点（更严格）
    if (points.length > 3) {
      const residuals = points.map(p => Math.abs(p.videoTime - (reg.slope * p.timerValue + reg.intercept)));
      const sorted = residuals.slice().sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      const threshold = Math.max(1.5, median * 2.5);
      const filtered = points.filter((p, idx) => residuals[idx] < threshold);
      
      if (filtered.length >= 2 && filtered.length < points.length) {
        points = filtered;
        reg = robustOffsetRegression(points);
        if (!reg) continue;
      }
    }
    
    // 在全局中位数 timer 值处计算偏移（而非 T=0 外推）
    // offset(T) = targetReg(T) - baseReg(T)
    const baseTimeAtMedian = baseReg.slope * medianTimer + baseReg.intercept;
    const targetTimeAtMedian = reg.slope * medianTimer + reg.intercept;
    const offset = targetTimeAtMedian - baseTimeAtMedian;
    
    state.offsets[target.id] = offset;
  }
  
  // 播放链路固定以 state.videos[0] 为 master（其 offset 恒为 0）。若第一个视频因
  // 校准点不足被过滤，上面算出的偏移都相对 base，必须整体换算到 master 坐标系，
  // 否则自动对齐会整体错位（用户只能手动补一个大偏移）。
  const master = state.videos[0];
  if (base.id !== master.id) {
    const masterPts = state.frames[master.id] || [];
    // master 被过滤通常就是点数不足（1-2 点），其单点回归不可信。
    // 只有 master 有足够点数时才做整体坐标系换算，否则保留相对 base 的偏移并提示用户。
    const masterReg = masterPts.length >= 3 ? robustOffsetRegression(masterPts) : null;
    if (masterReg) {
      const refTimer = medianTimer;
      const shift = (masterReg.slope * refTimer + masterReg.intercept) -
                    (baseReg.slope * refTimer + baseReg.intercept);
      for (const vid of videos) {
        if (vid.id === base.id) continue;
        if (state.offsets[vid.id] !== undefined) state.offsets[vid.id] -= shift;
      }
      state.offsets[base.id] = -shift;
      console.warn('[calculateBestOffset] master 校准点不足，偏移已换算到 master 坐标系，shift=', shift.toFixed(3));
    } else {
      console.warn('[calculateBestOffset] master 校准点不足且不可靠，未做坐标系换算；建议重新分析以确保基准准确');
    }
  }
  state.offsets[master.id] = 0;
  
  // 第二轮：对所有已计算偏移做一致性校验（排除 master 本身；合法偏移恰好为 0 的也要纳入）
  // 注意：偏移是相对 master 的绝对量，不同视频本就可能有不同值（真实错开），
  // 因此这里只告警、不自动改值——自动向中位数拉齐会破坏真实存在的偏移差。
  const others = state.videos.filter(v => v.id !== master.id && state.offsets[v.id] !== undefined);
  if (others.length > 2) {
    const vals = others.map(v => state.offsets[v.id]).sort((a, b) => a - b);
    const medianOffset = vals[Math.floor(vals.length / 2)];
    const mad = vals.reduce((sum, o) => sum + Math.abs(o - medianOffset), 0) / vals.length;
    for (const vid of others) {
      const currentOffset = state.offsets[vid.id];
      if (Math.abs(currentOffset - medianOffset) > Math.max(2.0, mad * 3)) {
        console.warn(`[calculateBestOffset] ${vid.name}: offset ${currentOffset.toFixed(3)}s 与其他视频差异较大 (median=${medianOffset.toFixed(3)}s)，保留原值，请人工确认`);
      }
    }
  }
}

// ===== 工具函数 =====
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// =====================================================================
// ===== SpeedScope: 速度曲线分析 =====
// =====================================================================

// ===== SpeedScope 状态 =====
let ssSyncEngine = null;        // SpeedScope 板块的同步引擎实例

const ssState = {
  videos: [],           // [{id, file, url, name, duration}]
  currentStep: 1,       // 当前向导步骤（顶部步骤条用）
  regions: {},          // {videoId: {distance: {x,y,w,h}, timer: {x,y,w,h}, speed: {x,y,w,h}}}
  speedUnit: 'kmh',     // 'kmh' or 'mph'
  speedMode: 'display', // 'display' = 仪表虚速（OCR 原始读数）, 'real' = 按分段映射反算的真实速度
  speedData: {},        // {videoId: [{time, speed, distance}]}
  isPlaying: false,
  chartZoom: 1,
  chartPanX: 0,
  chartPanY: 0,
  // 片段对比状态
  segmentRange: { start: 0, end: 100 },  // 用户输入的路程范围
  scanResults: {},       // {videoId: {startFrame, endFrame, startTime, endTime, frames: [{time, distance, speed}]}}
  segmentPlaying: false,  // 是否自动播放对比
  segmentPlayTimer: null,  // 播放定时器
  scanning: false,         // 扫描进行中标志
  exporting: false,        // 视频导出进行中标志
  trimming: false,         // 片段裁剪进行中标志（裁剪期间禁止播放）
  ocrTest: { history: [], engine: 'ppocr', videoId: null, frames: [], kind: 'speed', videos: [] }
};

// ===== SpeedScope 初始化 =====
function ssInit() {
  ssSetupUpload();
}

// ===== SpeedScope 上传设置 =====
function ssSetupUpload() {
  const area = document.getElementById('ss-uploadArea');
  const input = document.getElementById('ss-fileInput');

  if (!area || !input) return;

  area.addEventListener('dragover', e => {
    e.preventDefault();
    area.classList.add('dragover');
  });

  area.addEventListener('dragleave', () => {
    area.classList.remove('dragover');
  });

  area.addEventListener('drop', e => {
    e.preventDefault();
    area.classList.remove('dragover');
    ssHandleFiles(e.dataTransfer.files);
  });

  area.addEventListener('click', e => {
    if (e.target.tagName !== 'BUTTON') input.click();
  });

  input.addEventListener('change', e => {
    ssHandleFiles(e.target.files);
    e.target.value = '';
  });
}

// ===== SpeedScope 处理文件 =====
const SS_MAX_VIDEOS = 4;

function ssHandleFiles(files) {
  const validFiles = Array.from(files).filter(f => f.type.startsWith('video/'));

  if (validFiles.length === 0) {
    showAlert('提示', '请选择视频文件');
    return;
  }

  if (ssState.videos.length + validFiles.length > SS_MAX_VIDEOS) {
    showAlert('提示', `最多只能添加 ${SS_MAX_VIDEOS} 个视频`);
    return;
  }

  for (const file of validFiles) {
    const id = generateId();
    ssState.videos.push({
      id,
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      duration: 0
    });
  }

  // Tauri / 安卓原生模式：后台静默持久化到磁盘，供原生导出直接读盘
  if ((window.__TAURI__ && window.__TAURI__.core) || ssNBOk) {
    persistFilesForNative(ssState.videos, validFiles);
  }

  ssRenderVideoList();
}

// ===== 原生模式：分块把上传文件写入本地临时目录（不阻塞 UI，失败自动回落 wasm 导出）=====
// videos：目标状态数组（如 state.videos / ssState.videos），files：本次上传的 File 列表
// onProgress(fi, fileCount, bytesDone, bytesTotal, name)：可选，每块写入后回调（用于导出前持久化的进度显示）
async function persistFilesForNative(videos, files, onProgress) {
  const useTauri = !!(window.__TAURI__ && window.__TAURI__.core);
  for (let fi = 0; fi < files.length; fi++) {
    const file = files[fi];
    try {
      const v = videos.find(x => x.file === file);
      if (!v || v.nativePath) continue;
      let tempPath;
      if (useTauri) {
        tempPath = await window.__TAURI__.core.invoke('persist_file_begin', { fileName: file.name });
      } else {
        tempPath = window.NativeBridge.persistFileBegin(file.name);
        if (typeof tempPath === 'string' && tempPath.startsWith('!')) {
          throw new Error(tempPath.slice(1));
        }
      }
      // JS 桥字符串走 binder IPC（上限 1MB）：安卓用 512KB 块（base64 后 ~700KB）
      const CHUNK = useTauri ? 4 * 1024 * 1024 : 512 * 1024;
      for (let off = 0; off < file.size; off += CHUNK) {
        // FileReader.readAsDataURL 由浏览器原生编码 base64，比逐字节循环快数十倍
        const b64 = await new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => { const s = String(fr.result); resolve(s.slice(s.indexOf(',') + 1)); };
          fr.onerror = () => reject(new Error('读取文件块失败'));
          fr.readAsDataURL(file.slice(off, off + CHUNK));
        });
        if (useTauri) {
          await window.__TAURI__.core.invoke('persist_file_append', { path: tempPath, dataB64: b64 });
        } else {
          const ar = window.NativeBridge.persistFileAppend(tempPath, b64);
          if (typeof ar === 'string' && ar.startsWith('!')) {
            throw new Error(ar.slice(1));
          }
        }
        if (onProgress) onProgress(fi, files.length, Math.min(off + CHUNK, file.size), file.size, file.name);
      }
      if (useTauri) {
        await window.__TAURI__.core.invoke('persist_file_end', { path: tempPath });
      } else {
        const er = window.NativeBridge.persistFileEnd(tempPath);
        if (typeof er === 'string' && er.startsWith('!')) {
          throw new Error(er.slice(1));
        }
      }
      v.nativePath = tempPath;
      console.log('[native] 已持久化:', file.name, '→', tempPath);
    } catch (e) {
      console.warn('[native] 持久化失败，导出将回退 wasm:', e);
    }
  }
}

// ===== SpeedScope 渲染视频列表 =====
function ssRenderVideoList() {
  const container = document.getElementById('ss-videoList');
  const nextBtn1 = document.getElementById('ss-nextBtn1');

  // 已有文件时上传区收缩
  const uploadArea = document.getElementById('ss-uploadArea');
  if (uploadArea) {
    const has = ssState.videos.length > 0;
    uploadArea.classList.toggle('has-files', has);
    const ph = uploadArea.querySelector('.upload-placeholder p');
    if (ph) ph.textContent = has ? '继续添加视频（至少 2 个，最多 4 个）' : '拖放视频文件到此处，或点击选择';
  }

  container.innerHTML = ssState.videos.map((v, i) => `
    <div class="video-item">
      <video class="video-thumb" src="${v.url}" muted preload="auto" data-id="${v.id}"></video>
      <span class="video-name">${escapeHTML(v.name)}</span>
      <button class="remove-btn" onclick="ssRemoveVideo('${v.id}')" aria-label="移除 ${escapeHTML(v.name)}">${icon('x')}</button>
    </div>
  `).join('');

  // Generate thumbnails（WebView 兼容：多事件兜底 + readyState 检查）
  container.querySelectorAll('.video-thumb').forEach(video => {
    video.addEventListener('seeked', function() {
      if (this.dataset.thumbDone) return;
      this.dataset.thumbDone = '1';
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 45;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this, 0, 0, 80, 45);
        const url = canvas.toDataURL();
        this.poster = url;
        this.style.display = 'none';
        const thumb = document.createElement('img');
        thumb.className = 'video-thumb-img';
        thumb.src = url;
        thumb.alt = 'Video thumbnail';
        this.parentNode.insertBefore(thumb, this);
      } catch (e) { csLog('thumb', '生成失败: ' + e.message); }
    });
    const trySeek = function() {
      if (this.dataset.thumbDone) return;
      if (this.readyState >= 1) { try { this.currentTime = Math.min(0.1, (this.duration || 1) * 0.01); } catch (_) {} }
    };
    ['loadeddata', 'canplay', 'loadedmetadata'].forEach(ev => video.addEventListener(ev, trySeek));
    trySeek.call(video);
    setTimeout(() => trySeek.call(video), 300);
  });

  nextBtn1.disabled = ssState.videos.length < 2;
}

// ===== SpeedScope 移除视频 =====
function ssRemoveVideo(id) {
  const index = ssState.videos.findIndex(v => v.id === id);
  if (index >= 0) {
    URL.revokeObjectURL(ssState.videos[index].url);
    ssState.videos.splice(index, 1);
    delete ssState.regions[id];
    delete ssState.speedData[id];
    delete ssState.scanResults[id];
  }
  ssRenderVideoList();
}

// ===== SpeedScope 步骤切换 =====
function ssGoToStep(step) {
  document.querySelectorAll('#page-speedscope .step').forEach(s => s.classList.add('hidden'));
  document.getElementById(`ss-step${step}`).classList.remove('hidden');
  ssState.currentStep = step;
  updateStepper('ss', step);
  // 切换步骤时滚动到顶部
  window.scrollTo(0, 0);

  // 离开步骤3时销毁同步引擎（防止播放循环残留）
  if (step !== 3 && ssSyncEngine) {
    ssSyncEngine.destroy();
    ssSyncEngine = null;
  }

  if (step === 2) {
    ssState.scanResults = {};
    ssState.speedData = {};
    ssInitRegionSelection();
  }
  if (step === 3) ssAnalyzeVideos();
}

// ===== SpeedScope 速度单位设置 =====
function ssSetSpeedUnit(unit) {
  ssState.speedUnit = unit;
  // 限定片段对比作用域：两个板块共用 .ss-unit-inline-btn 类，
  // 全局选取会误改同帧对比的单位按钮高亮（其 state.speedUnit 并未变）
  document.querySelectorAll('#page-speedscope .ss-unit-inline-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.unit === unit);
  });
  if (Object.keys(ssState.scanResults).length > 0) {
    requestAnimationFrame(() => ssDrawSegmentSpeedChart());
  }
}

// ===== 采样率滑块显示更新 =====
(function ssInitSampleSlider() {
  const slider = document.getElementById('ssSampleRate');
  const label = document.getElementById('ssSampleRateVal');
  if (!slider || !label) return;
  const update = () => { label.textContent = '每' + slider.value + '帧'; };
  slider.addEventListener('input', update);
  update();
})();

// ===== SpeedScope 应用区域框到DOM =====
function ssApplyRegionBoxes(videoId) {
  const container = document.getElementById(`ss-container-${videoId}`);
  if (!container) return;
  const cw = container.offsetWidth;
  const ch = container.offsetHeight;
  if (cw === 0 || ch === 0) return;

  ['distance', 'timer', 'speed'].forEach(type => {
    const r = ssState.regions[videoId]?.[type];
    const box = document.getElementById(`ss-box-${type}-${videoId}`);
    if (!r || !box) return;
    box.style.left = (r.x / 100 * cw) + 'px';
    box.style.top = (r.y / 100 * ch) + 'px';
    box.style.width = (r.w / 100 * cw) + 'px';
    box.style.height = (r.h / 100 * ch) + 'px';
    box.classList.add('active');
  });
}

// 默认区域（16:9 选择器百分比，与片段对比主流程共用）
const SS_DEFAULT_REGIONS = {
  distance: { x: 14.3, y: 6.5, w: 10.1, h: 4.4 },
  timer:    { x: 78.1, y: 10.8, w: 12.6, h: 5.0 },
  speed:    { x: 77.1, y: 1.6, w: 13.9, h: 8.7 }
};

// ===== SpeedScope 区域选择初始化 =====
function ssInitRegionSelection() {
  const container = document.getElementById('ss-regionPanels');

  // 根据视频数量设置grid列数
  container.style.gridTemplateColumns = ssState.videos.length === 1 ? '1fr' : 'repeat(2, 1fr)';

  container.innerHTML = ssState.videos.map(v => `
    <div class="ss-video-panel" id="ss-panel-${v.id}">
      <h3>${escapeHTML(v.name)}</h3>
      
      <!-- 区域类型选择按钮 -->
      <div class="ss-region-type-btns">
        <button class="ss-type-btn active" data-type="distance" onclick="ssSelectRegionType('${v.id}', 'distance')">
          <span class="ss-type-color" style="background:#2eaa6f"></span> 路程%
        </button>
        <button class="ss-type-btn" data-type="timer" onclick="ssSelectRegionType('${v.id}', 'timer')">
          <span class="ss-type-color" style="background:#ff6b35"></span> 计时器
        </button>
        <button class="ss-type-btn" data-type="speed" onclick="ssSelectRegionType('${v.id}', 'speed')">
          <span class="ss-type-color" style="background:#4a9eff"></span> 速度
        </button>
      </div>
      
      <div class="ss-video-container" id="ss-container-${v.id}" data-active-type="distance">
        <video id="ss-video-${v.id}" muted playsinline preload="auto"></video>
        <div class="ss-region-box ss-distance" data-type="distance" id="ss-box-distance-${v.id}">
          <span class="ss-region-label">路程%</span>
          <div class="ss-handle ss-handle-tl" data-handle="tl"></div>
          <div class="ss-handle ss-handle-tr" data-handle="tr"></div>
          <div class="ss-handle ss-handle-bl" data-handle="bl"></div>
          <div class="ss-handle ss-handle-br" data-handle="br"></div>
        </div>
        <div class="ss-region-box ss-timer" data-type="timer" id="ss-box-timer-${v.id}">
          <span class="ss-region-label">计时器</span>
          <div class="ss-handle ss-handle-tl" data-handle="tl"></div>
          <div class="ss-handle ss-handle-tr" data-handle="tr"></div>
          <div class="ss-handle ss-handle-bl" data-handle="bl"></div>
          <div class="ss-handle ss-handle-br" data-handle="br"></div>
        </div>
        <div class="ss-region-box ss-speed" data-type="speed" id="ss-box-speed-${v.id}">
          <span class="ss-region-label">速度</span>
          <div class="ss-handle ss-handle-tl" data-handle="tl"></div>
          <div class="ss-handle ss-handle-tr" data-handle="tr"></div>
          <div class="ss-handle ss-handle-bl" data-handle="bl"></div>
          <div class="ss-handle ss-handle-br" data-handle="br"></div>
        </div>
      </div>
      
      <div class="ss-region-controls">
        <input type="range" id="ss-seek-${v.id}" min="0" max="100" value="10">
        <button type="button" onclick="ssRandomSeek('${v.id}')">${icon('dice')}<span>随机</span></button>
      </div>

      <div class="region-display" id="ss-autodetect-status-${v.id}">未识别 · 点击标题栏「自动识别」一键识别全部</div>
      
      <div class="ss-region-status">
        <span class="ss-status-item" id="ss-status-distance-${v.id}">路程: 未选择</span>
        <span class="ss-status-item" id="ss-status-timer-${v.id}">计时器: 未选择</span>
        <span class="ss-status-item" id="ss-status-speed-${v.id}">速度: 未选择</span>
      </div>
    </div>
  `).join('');

  // 初始化区域状态（默认值）
  ssState.videos.forEach(v => {
    if (!ssState.regions[v.id] || Object.keys(ssState.regions[v.id]).length === 0) {
      ssState.regions[v.id] = JSON.parse(JSON.stringify(SS_DEFAULT_REGIONS));
    }
  });

  ssState.videos.forEach(v => {
    const video = document.getElementById(`ss-video-${v.id}`);
    video.src = v.url;
    video.addEventListener('loadedmetadata', () => {
      v.duration = video.duration;
      // 视频加载后，用实际尺寸渲染默认区域框
      requestAnimationFrame(() => ssApplyRegionBoxes(v.id));
      // WebView 兼容：初始 seek 才会解码首帧，否则一直显示播放占位图
      const slider = document.getElementById(`ss-seek-${v.id}`);
      if (slider && !video.dataset.initSeek) {
        video.dataset.initSeek = '1';
        try { video.currentTime = (Number(slider.value) / 100) * (video.duration || 0); } catch (_) {}
      }
    });

    const slider = document.getElementById(`ss-seek-${v.id}`);
    slider.addEventListener('input', () => {
      video.currentTime = (slider.value / 100) * video.duration;
    });

    // 设置拖拽（只绑定一次，通过 activeType 区分）
    ssSetupRegionDrag(v.id);

    // 如果已有默认区域，立即渲染框
    ssApplyRegionBoxes(v.id);
    // 更新状态文字
    ['distance', 'timer', 'speed'].forEach(type => {
      const r = ssState.regions[v.id][type];
      if (r) {
        const statusEl = document.getElementById(`ss-status-${type}-${v.id}`);
        const label = type === 'distance' ? '路程' : type === 'timer' ? '计时器' : '速度';
        statusEl.textContent = `${label}: ${r.x}%, ${r.y}%, ${r.w}%, ${r.h}%`;
        statusEl.style.color = 'var(--success)';
      }
    });
  });

  ssUpdateButtons();
}

// ===== SpeedScope 选择当前区域类型 =====
function ssSelectRegionType(videoId, regionType) {
  const container = document.getElementById(`ss-container-${videoId}`);
  container.dataset.activeType = regionType;
  
  // 更新按钮状态
  const panel = document.getElementById(`ss-panel-${videoId}`);
  panel.querySelectorAll('.ss-type-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === regionType);
  });
}

// ===== SpeedScope 按钮状态更新 =====
function ssUpdateButtons() {
  const step1Ready = ssState.videos.length >= 1;
  const step2Ready = ssState.videos.every(v => {
    const r = ssState.regions[v.id];
    return r && r.distance && r.timer && r.speed;
  });

  document.getElementById('ss-nextBtn1').disabled = !step1Ready;
  document.getElementById('ss-nextBtn2').disabled = !step2Ready;
}

// ===== SpeedScope HUD 区域自动识别 =====
// 用 PP-OCR 在整帧上检测文字框，按文本模式归类出 路程 / 计时器 / 速度 三个区域
// per-video 防重入锁（并行识别多个视频时互不阻塞）
const _ssAutoDetectBusyIds = new Set();

/** 把识别结果写入状态并刷新界面上的框与状态文字 */
function ssApplyAutoDetectedRegions(videoId, regions) {
  Object.assign(ssState.regions[videoId], regions);
  ssApplyRegionBoxes(videoId);
  const label = { distance: '路程', timer: '计时器', speed: '速度' };
  for (const type of ['distance', 'timer', 'speed']) {
    const r = ssState.regions[videoId][type];
    const statusEl = document.getElementById(`ss-status-${type}-${videoId}`);
    if (!r || !statusEl) continue;
    statusEl.textContent = `${label[type]}: ${r.x}%, ${r.y}%, ${r.w}%, ${r.h}%`;
    statusEl.style.color = 'var(--success)';
  }
  ssUpdateButtons();
}

/**
 * seek 到指定秒数并等待画面解码就绪（与同帧对比 autoDetectRegion 的 sampleFrame 一致）：
 * seeked 事件 + 2 秒超时兜底，校验落点偏差<1 秒，再等一次 RAF 确保画面渲染。
 * 返回 canvas 画面供 OCR；中心像素过暗（黑帧/过场）返回 null。
 */
async function ssSeekFrame(video, targetTime) {
  if (targetTime < 1) return null;
  video.currentTime = targetTime;
  await new Promise(resolve => {
    const h = () => { video.removeEventListener('seeked', h); resolve(); };
    video.addEventListener('seeked', h);
    setTimeout(resolve, 2000); // 2 秒超时兜底
  });
  if (Math.abs(video.currentTime - targetTime) > 1) return null; // seek 失败
  // 等一次 RAF 确保画面渲染；后台/失焦时 RAF 可能暂停，加超时兜底避免卡死
  await new Promise(r => {
    let done = false;
    const finish = () => { if (!done) { done = true; r(); } };
    requestAnimationFrame(finish);
    setTimeout(finish, 500);
  });

  const vw = video.videoWidth, vh = video.videoHeight;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  canvas.width = vw; canvas.height = vh;
  ctx.drawImage(video, 0, 0, vw, vh);
  // 黑帧检测：画面中心过暗说明是过场/黑屏，跳过
  const c = ctx.getImageData(Math.floor(vw * 0.5), Math.floor(vh * 0.5), 1, 1).data;
  if (Math.round((c[0] + c[1] + c[2]) / 3) < 10) return null;
  return canvas;
}

/**
 * 多帧投票（与同帧对比一致）：把位置相近（中心差<5% 画面）的候选聚成一簇，
 * 取票数最多的簇，对簇内坐标取算术平均。个别帧误检会被多数帧的正确结果稀释。
 */
function ssVoteRegions(candidates) {
  const out = {};
  for (const type of ['distance', 'timer', 'speed']) {
    const list = candidates.filter(c => c.regions && c.regions[type]);
    if (!list.length) continue;
    const clusters = [];
    for (const r0 of list) {
      const r = r0.regions[type];
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      let matched = false;
      for (const cl of clusters) {
        if (Math.abs(cx - cl.cx) < 5 && Math.abs(cy - cl.cy) < 5) {
          cl.items.push(r);
          cl.cx = cl.items.reduce((s, i) => s + i.x + i.w / 2, 0) / cl.items.length;
          cl.cy = cl.items.reduce((s, i) => s + i.y + i.h / 2, 0) / cl.items.length;
          matched = true;
          break;
        }
      }
      if (!matched) clusters.push({ cx, cy, items: [r] });
    }
    clusters.sort((a, b) => b.items.length - a.items.length);
    const win = clusters[0].items;
    const avg = key => +(win.reduce((s, i) => s + i[key], 0) / win.length).toFixed(1);
    out[type] = { x: avg('x'), y: avg('y'), w: avg('w'), h: avg('h') };
  }
  return out;
}

/** 等待视频元数据/首帧就绪（配置页刚打开时 videoWidth 可能还是 0） */
function ssWaitVideoReady(video, ms = 10000) {
  if (video.videoWidth && video.readyState >= 2) return Promise.resolve(true);
  // 视频源本身损坏/格式不支持时立即失败，不必白等超时
  if (video.error) return Promise.resolve(false);
  return new Promise(resolve => {
    const t = setTimeout(() => done(false), ms);
    const done = (ok) => {
      clearTimeout(t);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('loadedmetadata', onReady);
      resolve(ok);
    };
    const onReady = () => { if (video.videoWidth) done(true); };
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('loadedmetadata', onReady);
    // 主动触发加载（某些情况下 src 已设但未开始 load）
    try { if (video.readyState === 0) video.load(); } catch (_) {}
    if (video.videoWidth) done(true);
  });
}

/** 自动识别单个视频的 HUD 区域：8 帧均匀采样 + 黑帧检测 + 多帧投票（与同帧对比一致） */
async function ssAutoDetectRegions(videoId) {
  if (_ssAutoDetectBusyIds.has(videoId)) return;
  const video = document.getElementById(`ss-video-${videoId}`);
  if (!video) { showAlert('无法识别', '找不到视频画面'); return; }
  if (!await ssWaitVideoReady(video)) { showAlert('无法识别', '视频画面还没加载好，请稍等再试'); return; }

  _ssAutoDetectBusyIds.add(videoId);
  const display = document.getElementById(`ss-autodetect-status-${videoId}`);
  const oldTime = video.currentTime;
  const setStatus = (text, color) => {
    if (!display) return;
    display.textContent = text;
    display.style.color = color || 'var(--text-muted)';
  };
  setStatus('正在自动识别路程 / 计时器 / 速度...');
  try {
    await ocrInitOrThrow();
    video.pause();
    const dur = video.duration;
    // 与同帧对比一致：8 帧均匀采样，覆盖 10%~90%，排除首尾 1 秒
    const sampleTimes = [];
    for (let i = 0; i < 8; i++) {
      const t = Math.floor(dur * (0.1 + 0.8 * i / 7));
      if (t > 1 && t < dur - 1) sampleTimes.push(t);
    }
    const candidates = [];
    let blackFrames = 0;
    for (let i = 0; i < sampleTimes.length; i++) {
      setStatus(`正在自动识别... ${i + 1}/${sampleTimes.length}`);
      const canvas = await ssSeekFrame(video, sampleTimes[i]);
      if (!canvas) { blackFrames++; continue; } // 黑帧/seek 失败跳过
      try {
        const r = await window.HudAutoDetect.detect(canvas, c => ssPredictCanvas(c));
        candidates.push(r);
      } catch (e) {
        console.warn('[HUD] 单帧识别失败，跳过:', e && e.message || e);
      }
    }
    const mergedVideo = ssVoteRegions(candidates);
    const gotTypes = Object.keys(mergedVideo);
    if (!gotTypes.length) {
      setStatus(`未识别到 HUD 数字（黑帧 ${blackFrames} 帧）`, 'var(--warning)');
      return;
    }
    // 自动识别在视频原始画面上跑，输出是视频百分比；转成选择器百分比再保存/显示，
    // 否则非 16:9 视频（如 1078×720）的框会偏到两侧黑边。
    const merged = {};
    for (const type of gotTypes) {
      merged[type] = ssVideoRegionToSelector(video.videoWidth, video.videoHeight, mergedVideo[type]);
    }
    ssApplyAutoDetectedRegions(videoId, merged);
    const name = { distance: '路程', timer: '计时器', speed: '速度' };
    const missing = ['distance', 'timer', 'speed'].filter(t => !merged[t]);
    if (missing.length) {
      setStatus(`已识别 ${gotTypes.map(t => name[t]).join('、')}，未识别 ${missing.map(t => name[t]).join('、')}（请手动框选）`, 'var(--success)');
    } else {
      setStatus('自动识别完成', 'var(--success)');
    }
  } catch (e) {
    setStatus('自动识别失败: ' + (e && e.message || e), 'var(--warning)');
  } finally {
    _ssAutoDetectBusyIds.delete(videoId);
    // 还原用户原本的播放位置
    if (oldTime) { try { video.currentTime = oldTime; } catch (_) {} }
  }
}

/** 自动识别全部视频（并行，与同帧对比 autoDetectAll 一致） */
async function ssAutoDetectAll() {
  await Promise.all(ssState.videos.map(v => ssAutoDetectRegions(v.id)));
}

// ===== SpeedScope 拖拽框选 =====
function ssSetupRegionDrag(videoId) {
  const container = document.getElementById(`ss-container-${videoId}`);
  if (!container) return;

  let mode = null; // 'draw' | 'move' | 'resize'
  let activeBox = null;
  let startX, startY;
  let origLeft, origTop, origWidth, origHeight;
  let moveOffsetX, moveOffsetY;
  let resizeHandle = null;

  function getPos(e) {
    const rect = container.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
  }

  function getActiveType() {
    return container.dataset.activeType || 'distance';
  }

  function getBox(type) {
    return document.getElementById(`ss-box-${type}-${videoId}`);
  }

  function saveRegion(box) {
    const rect = container.getBoundingClientRect();
    const left = parseFloat(box.style.left);
    const top = parseFloat(box.style.top);
    const width = parseFloat(box.style.width);
    const height = parseFloat(box.style.height);
    if (isNaN(left) || isNaN(top) || isNaN(width) || isNaN(height)) return;

    const x = (left / rect.width * 100).toFixed(1);
    const y = (top / rect.height * 100).toFixed(1);
    const w = (width / rect.width * 100).toFixed(1);
    const h = (height / rect.height * 100).toFixed(1);
    if (+w < 2 || +h < 2) return;

    const type = box.dataset.type;
    ssState.regions[videoId][type] = { x: +x, y: +y, w: +w, h: +h };
    const statusEl = document.getElementById(`ss-status-${type}-${videoId}`);
    const label = type === 'distance' ? '路程' : type === 'timer' ? '计时器' : '速度';
    statusEl.textContent = `${label}: ${x}%, ${y}%, ${w}%, ${h}%`;
    statusEl.style.color = 'var(--success)';
    ssUpdateButtons();
  }

  function onStart(e) {
    const pos = getPos(e);
    const activeType = getActiveType();
    const targetBox = getBox(activeType);

    // 1) 点击缩放手柄 → resize模式
    const handleEl = e.target.closest('.ss-handle');
    if (handleEl && targetBox) {
      e.preventDefault();
      mode = 'resize';
      activeBox = targetBox;
      resizeHandle = handleEl.dataset.handle;
      startX = pos.x;
      startY = pos.y;
      origLeft = parseFloat(targetBox.style.left);
      origTop = parseFloat(targetBox.style.top);
      origWidth = parseFloat(targetBox.style.width);
      origHeight = parseFloat(targetBox.style.height);
      return;
    }

    // 2) 点击box内部（非handle）→ move模式
    if (targetBox && (e.target === targetBox || targetBox.contains(e.target))) {
      e.preventDefault();
      mode = 'move';
      activeBox = targetBox;
      moveOffsetX = pos.x - parseFloat(targetBox.style.left);
      moveOffsetY = pos.y - parseFloat(targetBox.style.top);
      return;
    }

    // 3) 点击空白区域 → draw模式
    e.preventDefault();
    mode = 'draw';
    activeBox = targetBox;
    startX = pos.x;
    startY = pos.y;
    targetBox.style.left = startX + 'px';
    targetBox.style.top = startY + 'px';
    targetBox.style.width = '0px';
    targetBox.style.height = '0px';
    targetBox.classList.add('active');
  }

  function onMove(e) {
    if (!mode || !activeBox) return;
    e.preventDefault();
    const pos = getPos(e);

    if (mode === 'draw') {
      activeBox.style.left = Math.min(startX, pos.x) + 'px';
      activeBox.style.top = Math.min(startY, pos.y) + 'px';
      activeBox.style.width = Math.abs(pos.x - startX) + 'px';
      activeBox.style.height = Math.abs(pos.y - startY) + 'px';
    } else if (mode === 'move') {
      activeBox.style.left = (pos.x - moveOffsetX) + 'px';
      activeBox.style.top = (pos.y - moveOffsetY) + 'px';
    } else if (mode === 'resize') {
      const dx = pos.x - startX;
      const dy = pos.y - startY;
      let newLeft = origLeft, newTop = origTop, newWidth = origWidth, newHeight = origHeight;

      if (resizeHandle.includes('l')) { newLeft = origLeft + dx; newWidth = origWidth - dx; }
      if (resizeHandle.includes('r')) { newWidth = origWidth + dx; }
      if (resizeHandle.includes('t')) { newTop = origTop + dy; newHeight = origHeight - dy; }
      if (resizeHandle.includes('b')) { newHeight = origHeight + dy; }

      // 最小尺寸
      if (newWidth < 20) { newWidth = 20; if (resizeHandle.includes('l')) newLeft = origLeft + origWidth - 20; }
      if (newHeight < 15) { newHeight = 15; if (resizeHandle.includes('t')) newTop = origTop + origHeight - 15; }

      activeBox.style.left = newLeft + 'px';
      activeBox.style.top = newTop + 'px';
      activeBox.style.width = newWidth + 'px';
      activeBox.style.height = newHeight + 'px';
    }
  }

  function onEnd(e) {
    if (!mode || !activeBox) return;
    const wasMode = mode;
    mode = null;

    if (wasMode === 'draw') {
      const w = parseFloat(activeBox.style.width);
      const h = parseFloat(activeBox.style.height);
      if (isNaN(w) || isNaN(h) || w < 5 || h < 5) {
        activeBox.classList.remove('active');
        activeBox = null;
        return;
      }
    }
    saveRegion(activeBox);
    activeBox = null;
  }

  container.addEventListener('mousedown', onStart);
  container.addEventListener('mousemove', onMove);
  container.addEventListener('mouseup', onEnd);
  container.addEventListener('mouseleave', () => { mode = null; activeBox = null; });

  container.addEventListener('touchstart', onStart, { passive: false });
  container.addEventListener('touchmove', onMove, { passive: false });
  container.addEventListener('touchend', onEnd);
}

// ===== SpeedScope 随机跳转 =====
function ssRandomSeek(videoId) {
  const video = document.getElementById(`ss-video-${videoId}`);
  const slider = document.getElementById(`ss-seek-${videoId}`);

  if (!video.duration) return;

  const time = Math.random() * video.duration * 0.8 + video.duration * 0.1;
  video.currentTime = time;
  slider.value = (time / video.duration) * 100;
}

// ===== 平滑进度条 =====
// 进度本身是离散更新的（每帧/每步一次），直接改 width 会一格一格地跳。
// 这里用 rAF 把「显示值」按固定比例追向「目标值」，配合只前进的约束，
// 既不会回退，也不会出现大跨度的瞬移；reset 时直接吸附到目标值。
const _ssProgressAnim = new WeakMap();
function ssProgressTo(fillEl, pct, opts = {}) {
  if (!fillEl) return;
  const target = Math.max(0, Math.min(100, Number(pct) || 0));
  let st = _ssProgressAnim.get(fillEl);
  if (!st) {
    st = { cur: parseFloat(fillEl.style.width) || 0, target, raf: null };
    _ssProgressAnim.set(fillEl, st);
    fillEl.style.transition = 'none';   // 交给 rAF 插值，避免和 CSS transition 叠加
  }
  if (opts.reset) {
    if (st.raf !== null) { cancelAnimationFrame(st.raf); st.raf = null; }
    st.cur = target; st.target = target;
    fillEl.style.width = target + '%';
    fillEl.setAttribute('aria-valuenow', Math.round(target));
    return;
  }
  if (target < st.target) return;        // 只前进，不后退
  st.target = target;
  fillEl.setAttribute('aria-valuenow', Math.round(target));
  if (st.raf !== null) return;
  const tick = () => {
    st.raf = null;
    const diff = st.target - st.cur;
    if (diff <= 0.15) {
      st.cur = st.target;
      fillEl.style.width = st.cur.toFixed(2) + '%';
      return;
    }
    st.cur += diff * 0.18;               // 约 0.25s 收敛，且每帧都有可见推进
    fillEl.style.width = st.cur.toFixed(2) + '%';
    st.raf = requestAnimationFrame(tick);
  };
  st.raf = requestAnimationFrame(tick);
}

// ===== SpeedScope 分析视频（片段对比模式） =====
async function ssAnalyzeVideos() {
  // Concurrency guard: prevent overlapping scans
  if (ssState.scanning) return;
  ssState.scanning = true;

  // 禁用分析按钮防止重复点击
  const analyzeBtn = document.getElementById('ss-nextBtn2');
  if (analyzeBtn) analyzeBtn.disabled = true;

  // 重新分析时立即隐藏导出面板（待速度曲线生成后再显示）
  const exportSectionInit = document.getElementById('ssExportVideoSection');
  if (exportSectionInit) { exportSectionInit.classList.add('hidden'); exportSectionInit.style.display = 'none'; }

  const container = document.getElementById('ss-analysisResult');

  // 检查所有视频是否都有3个区域
  const missing = ssState.videos.filter(v => {
    const r = ssState.regions[v.id];
    return !r || !r.distance || !r.timer || !r.speed;
  });
  if (missing.length > 0) {
    container.innerHTML = `<div class="no-match">以下视频未完成区域选择：${missing.map(v => escapeHTML(v.name)).join(', ')}</div>`;
    // 早退也要恢复状态，否则 scanning 永久为 true、分析按钮永久禁用
    ssState.scanning = false;
    if (analyzeBtn) analyzeBtn.disabled = false;
    return;
  }

  // 读取路程范围
  const rangeStartEl = document.getElementById('ss-rangeStart');
  const rangeEndEl = document.getElementById('ss-rangeEnd');
  ssState.segmentRange.start = Math.max(0, Math.min(100, parseFloat(rangeStartEl?.value) || 0));
  ssState.segmentRange.end = Math.max(0, Math.min(100, parseFloat(rangeEndEl?.value) || 100));
  if (ssState.segmentRange.start > ssState.segmentRange.end) {
    const tmp = ssState.segmentRange.start;
    ssState.segmentRange.start = ssState.segmentRange.end;
    ssState.segmentRange.end = tmp;
  }

  // 重置片段对比状态
  ssState.scanResults = {};
  ssState.segmentPlaying = false;
  if (ssState.segmentPlayTimer) { clearInterval(ssState.segmentPlayTimer); ssState.segmentPlayTimer = null; }

  // 预检测所有视频的FPS（进度条 0-10%）
  container.innerHTML = `
    <div class="progress-container">
      <div class="progress-label" id="ss-progressLabel">正在检测帧率...</div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" id="ss-progressFill" style="width:0%" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
      </div>
    </div>`;
  const ssProgressLabel = document.getElementById('ss-progressLabel');
  const ssProgressFill = document.getElementById('ss-progressFill');
  // 单调递增的进度更新器：只前进不后退（宽度由 rAF 平滑插值）
  const ssProgressSet = (pct, label) => {
    if (ssProgressFill && pct >= (parseFloat(ssProgressFill.dataset.cur || '0'))) {
      ssProgressFill.dataset.cur = String(pct);
      ssProgressTo(ssProgressFill, pct);
    }
    if (ssProgressLabel && label) ssProgressLabel.textContent = label;
  };
  const ssProgressDone = () => {
    if (ssProgressFill) ssProgressFill.style.display = 'none';
    if (ssProgressLabel) ssProgressLabel.style.display = 'none';
  };

  async function detectFps(v) {
    if (v.fps && v.fps > 1) return v.fps;
    // 首选：MP4 元数据精确读取（毫秒级、无播放依赖）
    const metaFps = await detectFpsFromMetadata(v);
    if (metaFps > 0) {
      v.fps = metaFps;
      console.log(`[SpeedScope] detectFps: ${v.name} = ${metaFps}fps (metadata)`);
      return metaFps;
    }
    // 兜底：播放帧回调（非 MP4 / 元数据缺失时）
    const tmp = document.createElement('video');
    tmp.src = v.url;
    tmp.muted = true;
    tmp.preload = 'auto';
    tmp.style.cssText = 'position:fixed;top:0;left:0;width:640px;height:360px;z-index:-1;opacity:0.01;pointer-events:none;';
    document.body.appendChild(tmp);
    await new Promise((resolve) => {
      tmp.addEventListener('loadedmetadata', resolve);
      tmp.load();
      setTimeout(resolve, 5000);
    });
    let fps = 30;
    try {
      if ('requestVideoFrameCallback' in tmp) {
        fps = await new Promise(resolve => {
          const times = [];
          let settled = false;
          let callbackId = null;
          let timeout = 0;
          const finish = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timeout);
            if (callbackId != null && typeof tmp.cancelVideoFrameCallback === 'function') tmp.cancelVideoFrameCallback(callbackId);
            tmp.pause();
            const diffs = times.slice(1).map((time, index) => time - times[index]).filter((diff) => diff > .001);
            diffs.sort((a, b) => a - b);
            const median = diffs[Math.floor(diffs.length / 2)];
            // 帧回调不足（后台/隐藏播放时 2.2 秒只来 1-2 帧）时 mediaTime 差值不可信。
            // 只有采到足够帧才采用，否则回退 30。主路径已用 MP4 元数据，这里只是兜底。
            const detected = median ? 1 / median : 0;
            resolve((times.length >= 4 && detected >= 1 && detected <= 240) ? Math.round(detected) : 30);
          };
          const sample = (_now, metadata) => {
            if (settled) return;
            times.push(metadata.mediaTime);
            if (times.length >= 12 || tmp.ended) finish();
            else callbackId = tmp.requestVideoFrameCallback(sample);
          };
          callbackId = tmp.requestVideoFrameCallback(sample);
          timeout = window.setTimeout(finish, 2200);
          void tmp.play().catch(finish);
        });
      }
    } catch (e) { fps = 30; }
    tmp.src = ''; tmp.load(); tmp.remove();
    v.fps = fps;
    console.log(`[SpeedScope] detectFps: ${v.name} = ${fps}fps`);
    return fps;
  }

  // 逐个检测FPS（每完成一个推进进度，0% → 10%）
  for (let fi = 0; fi < ssState.videos.length; fi++) {
    const v = ssState.videos[fi];
    await detectFps(v);
    const fpct = Math.round(10 * (fi + 1) / ssState.videos.length);
    ssProgressSet(fpct, `正在检测帧率...`);
  }

  // 更新进度：FPS检测完成，进入扫描阶段（10% → 100%）
  ssProgressSet(10, '正在扫描视频片段...');

  // 隐藏所有结果区域
  const segmentCompare = document.getElementById('ss-segmentCompare');
  const segmentNav = document.getElementById('ss-segmentNav');
  const segmentStats = document.getElementById('ss-segmentStats');
  const segmentChartContainer = document.getElementById('ss-segmentChartContainer');
  const genBtns = document.querySelector('#page-speedscope .ss-export-btns');
  const scanSettings = document.getElementById('ssScanSettings');
  if (segmentCompare) segmentCompare.classList.add('hidden');
  if (segmentNav) segmentNav.classList.add('hidden');
  if (segmentStats) segmentStats.classList.add('hidden');
  if (segmentChartContainer) segmentChartContainer.classList.add('hidden');
  if (genBtns) genBtns.classList.add('hidden');
  if (scanSettings) scanSettings.classList.add('hidden');

  // 复用已有的进度条元素（不重建容器，避免进度条从0重新开始）
  try {
    const fillEl = ssProgressFill;
    const labelEl = ssProgressLabel;

    // 调用片段扫描函数（进度 10% → 80%）
    const noMatchNames = await ssScanVideoSegments(fillEl, labelEl, 10, 80, ssProgressSet);

    ssProgressSet(80, '正在准备对比片段...');
    ssProgressDone();

    // 部分/全部视频找不到设定的起点或终点值 → 弹窗提示
    if (noMatchNames.length > 0) {
      container.innerHTML = `<div class="no-match">以下视频未能在 ${ssState.segmentRange.start}%-${ssState.segmentRange.end}% 路程范围内找到匹配：<br>${noMatchNames.map(escapeHTML).join('<br>')}</div>`;
      if (noMatchNames.length === ssState.videos.length) {
        showAlert('未找到匹配', `以下视频未能识别到 ${ssState.segmentRange.start}% 起点或 ${ssState.segmentRange.end}% 终点的路程值，请确认：\n· 路程范围设置是否正确\n· 视频是否为正常跑图（不支持跳图/炸车等路程乱跳的片段）\n\n${noMatchNames.join('\n')}`);
      } else {
        showAlert('部分视频未匹配', `以下视频未能识别到 ${ssState.segmentRange.start}% 起点或 ${ssState.segmentRange.end}% 终点的路程值，请确认：\n· 路程范围设置是否正确\n· 视频是否为正常跑图（不支持跳图/炸车等路程乱跳的片段）\n\n${noMatchNames.join('\n')}`);
      }
      return;
    }

    container.innerHTML = `<div class="done">片段扫描完成！共 ${ssState.videos.length} 个视频</div>`;

    // 显示片段对比界面（只显示视频对比+用时，不显示统计卡片和图表）
    ssDisplaySegmentComparison();

  } catch (err) {
    // 用户主动返回主页中断扫描（ABORT）属于正常取消，不弹误导性的「分析失败」
    if (String(err && err.message || err) === 'ABORT') {
      console.log('[SpeedScope] 扫描已被用户取消');
      return;
    }
    console.error('SpeedScope 分析失败:', err);
    showAlert('分析失败', '速度曲线分析过程中出错：' + (err && err.message || err));
    container.innerHTML = `<div class="no-match">分析失败: ${err && err.message || err}</div>`;
    // 失败时隐藏图表和导出，只保留错误文字
    if (segmentChartContainer) { segmentChartContainer.classList.add('hidden'); segmentChartContainer.style.display = 'none'; }
    const exportBtnsErr = document.querySelector('#page-speedscope .ss-export-btns');
    if (exportBtnsErr) { exportBtnsErr.classList.add('hidden'); exportBtnsErr.style.display = 'none'; }
    const exportSectionErr = document.getElementById('ssExportVideoSection');
    if (exportSectionErr) { exportSectionErr.classList.add('hidden'); exportSectionErr.style.display = 'none'; }
  } finally {
    ssState.scanning = false;
    // 识别完成立即存档一次（sig 去重，返回主页时不会重复存），再保留定时兜底
    try { csHistorySaveSpeedscope(); } catch (_) {}
    try { csScheduleHistoryFallback(); } catch (_) {}
    // 重新启用分析按钮
    const analyzeBtn2 = document.getElementById('ss-nextBtn2');
    if (analyzeBtn2) analyzeBtn2.disabled = false;
    // 至少一个视频完成片段扫描才显示"生成速度曲线"（零匹配时不显示，防止点进去秒完成空图）
    const anyMatch = ssState.videos.some(v => {
      const r = ssState.scanResults[v.id];
      return !!(r && r.startTime !== null && r.endTime !== null);
    });
    const genBtns2 = document.querySelector('#page-speedscope .ss-export-btns');
    if (genBtns2 && anyMatch) { genBtns2.classList.remove('hidden'); genBtns2.style.display = ''; }
    // 重新分析后必须把按钮本身也恢复：上一轮生成曲线时它被单独隐藏过
    const genBtn2 = document.getElementById('ssGenSpeedCurveBtn');
    if (genBtn2 && anyMatch) { genBtn2.classList.remove('hidden'); genBtn2.style.display = ''; genBtn2.disabled = false; }
    const scanSettings2 = document.getElementById('ssScanSettings');
    if (scanSettings2 && anyMatch) { scanSettings2.classList.remove('hidden'); scanSettings2.style.display = ''; }
    const unitInline2 = document.querySelector('.ss-unit-inline');
    if (unitInline2 && anyMatch) { unitInline2.classList.remove('hidden'); unitInline2.style.display = ''; }
    const sampleInline2 = document.querySelector('.ss-sample-inline');
    if (sampleInline2 && anyMatch) { sampleInline2.classList.remove('hidden'); sampleInline2.style.display = ''; }
    // 扫描完成后导出面板与"生成速度曲线"按钮一起显示
    const exportSection = document.getElementById('ssExportVideoSection');
    if (exportSection) { exportSection.classList.remove('hidden'); exportSection.style.display = ''; }
    ssRefreshExportUI();
  }
}

// ===== 选择器(16:9) 与 视频画面(object-fit:contain) 的坐标互转 =====
// 选择器容器固定 16:9、视频 contain 居中，两侧/上下有黑边。
// ssState.regions 存的是「选择器百分比」（手动框选/框显示/OCR读取都用它）；
// 而自动识别在视频原始画面上跑，输出的是「视频画面百分比」，必须转成选择器百分比，
// 否则非 16:9 视频的框会偏到黑边上。
function ssSelectorScale(vw, vh) {
  const SELECTOR_ASPECT = 16 / 9;
  const videoAspect = vw / vh;
  if (videoAspect > SELECTOR_ASPECT) {
    // 视频更宽：上下黑边，视频高度占选择器的 SELECTOR_ASPECT/videoAspect
    return { scaleX: 1, scaleY: SELECTOR_ASPECT / videoAspect, offsetX: 0, offsetY: (1 - SELECTOR_ASPECT / videoAspect) / 2 };
  }
  // 视频更高/更窄：左右黑边，视频宽度占选择器的 videoAspect/SELECTOR_ASPECT
  return { scaleY: 1, scaleX: videoAspect / SELECTOR_ASPECT, offsetX: (1 - videoAspect / SELECTOR_ASPECT) / 2, offsetY: 0 };
}

// 选择器百分比 → 视频像素（OCR 裁剪读取用）
function ssRegionToPixels(vw, vh, region) {
  const { scaleX, scaleY, offsetX, offsetY } = ssSelectorScale(vw, vh);
  const rx = Math.max(0, Math.min((region.x / 100 - offsetX) / scaleX * vw, vw));
  const ry = Math.max(0, Math.min((region.y / 100 - offsetY) / scaleY * vh, vh));
  const rw = Math.max(1, Math.min((region.w / 100) / scaleX * vw, vw - rx));
  const rh = Math.max(1, Math.min((region.h / 100) / scaleY * vh, vh - ry));
  return { rx, ry, rw, rh };
}

// 视频画面百分比 → 选择器百分比（自动识别输出用；与 ssRegionToPixels 严格互逆）
function ssVideoRegionToSelector(vw, vh, region) {
  const { scaleX, scaleY, offsetX, offsetY } = ssSelectorScale(vw, vh);
  return {
    x: +((region.x / 100 * scaleX + offsetX) * 100).toFixed(1),
    y: +((region.y / 100 * scaleY + offsetY) * 100).toFixed(1),
    w: +(region.w / 100 * scaleX * 100).toFixed(1),
    h: +(region.h / 100 * scaleY * 100).toFixed(1)
  };
}

// 截取指定区域的缩略图（返回 dataURL，用于 OCR 纠错面板展示）
function ssCaptureSpeedThumb(video, region) {
  if (!video || !region || !video.videoWidth) return null;
  const vw = video.videoWidth, vh = video.videoHeight;
  const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, region);
  const TW = 200;
  const TH = Math.max(24, Math.round(TW * rh / rw));
  const c = document.createElement('canvas');
  c.width = TW; c.height = TH;
  const ctx = c.getContext('2d');
  ctx.drawImage(video, rx, ry, rw, rh, 0, 0, TW, TH);
  return c.toDataURL('image/jpeg', 0.75);
}

// ===== 公共 OCR 读取：单次整块识别，不切分、不投票 =====
async function ssOcrReadRegion(video, region, kind) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, region);
  // 目标宽度800像素，scale范围2-4
  const scale = Math.max(2, Math.min(4, 800 / Math.max(rw, 1)));
  const cw = Math.round(rw * scale);
  const ch = Math.round(rh * scale);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // 灰度 + 高对比度 + 微调亮度；distance 反转（暗字亮底 → 亮字暗底统一为黑字白底）
  ctx.filter = kind === 'distance'
    ? 'grayscale(1) contrast(1.3) brightness(1.08) invert(1)'
    : 'grayscale(1) contrast(2.2) brightness(1.08)';
  ctx.drawImage(video, rx, ry, rw, rh, 0, 0, cw, ch);

  try {
    const { data } = await ocrRecognize(canvas);
    const raw = (data.text || '').trim().replace(/\s/g, '');
    let value;
    if (kind === 'speed') value = ssExtractSpeedValue(raw);
    else if (kind === 'distance') value = ssExtractDistanceValue(raw);
    else value = ssExtractTimerValue(raw);
    canvas.width = 0; canvas.height = 0;
    return { value: value || '', raw, confidence: data.confidence };
  } catch (e) {
    canvas.width = 0; canvas.height = 0;
    return { value: '', raw: '', confidence: 0 };
  }
}

// ===== 公共 seek：跳转到指定时间并等待画面就绪 =====
// 必须确保 seek 真正完成、目标帧可绘制后再返回，否则 OCR 读到的是错位的帧。
// 仅用 setTimeout 不可靠（帧可能未就绪/错位），改为监听 seeked 事件确认 currentTime 到位。
// 注：requestVideoFrameCallback 只对"呈现到合成器"的帧触发；对 opacity:0 / 1x1 的隐藏
// video 不会触发，若用它做必等会拖死全量扫描。故 seek 后只用短兜底等待即可取帧。
async function ssSeekVideo(video, time) {
  if (video.paused === false) video.pause();
  const target = Math.max(0, Math.min(time, Math.max(0, video.duration - 0.001)));
  if (Math.abs(video.currentTime - target) < 0.0005) {
    await ssWaitDecodedFrame(video);
    return;
  }
  // 等待 seek 真正完成（seeked 事件或 currentTime 到位）
  await new Promise((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener('seeked', check);
      video.removeEventListener('timeupdate', check);
      video.removeEventListener('loadeddata', check);
      window.clearInterval(cancelTimer);
      window.clearTimeout(timeout);
    };
    const done = () => { cleanup(); resolve(); };
    const check = () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
          Math.abs(video.currentTime - target) <= 0.025) done();
    };
    const cancelTimer = window.setInterval(check, 50);
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error('视频跳帧超时；请确认视频可以正常播放'));
    }, 8000);
    video.addEventListener('seeked', check);
    video.addEventListener('timeupdate', check);
    video.addEventListener('loadeddata', check);
    try {
      video.currentTime = target;
      check();
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
  await ssWaitDecodedFrame(video);
}

// 目标帧解码后的短兜底等待：RVFC 触发则立即返回（可见视频），否则短超时兜底（隐藏视频）
function ssWaitDecodedFrame(video) {
  return new Promise((resolve) => {
    let settled = false;
    let callbackId = null;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (callbackId != null && typeof video.cancelVideoFrameCallback === 'function') {
        video.cancelVideoFrameCallback(callbackId);
      }
      resolve();
    };
    const timeout = window.setTimeout(done, 60);
    if (typeof video.requestVideoFrameCallback === 'function') {
      callbackId = video.requestVideoFrameCallback(() => done());
    } else {
      requestAnimationFrame(() => requestAnimationFrame(done));
    }
  });
}

// ===== 片段扫描：简单可靠的二分查找法 =====
// 片段扫描：进度条从 startPct 单调递增到 endPct（跨视频、跨阶段不后退）
// progressFn: (pct, label) => void  可选，外部单调递增更新器
async function ssScanVideoSegments(fillEl, labelEl, startPct, endPct, progressFn) {
  await ocrInitOrThrow();

  // 创建 AbortController 用于中断扫描
  const ac = new AbortController();
  ssState.scanAbortController = ac;
  ssState.scanning = true;
  const checkAbort = () => { if (ac.signal.aborted) throw new Error('ABORT'); };
  // 记录未找到边界或范围过窄的视频名，供调用方弹窗提示
  const noMatchNames = [];

  const rangeStart = ssState.segmentRange.start;
  const rangeEnd = ssState.segmentRange.end;
  const totalVideos = ssState.videos.length;
  // 每个视频内部的阶段权重（0–1）：起点扫描 0–0.15、起点二分 0.15–0.45、
  // 终点扫描 0.45–0.65、终点二分 0.65–0.90、边界锚定 0.90–0.97、计时器 0.97–1。
  // 扫描/二分阶段每探测一帧都会回报一次，进度条因此能连续推进而不是只跳 4 次。
  // 把 [startPct, endPct] 映射到全局进度
  const span = (endPct || 100) - (startPct || 0);
  const mapPct = (videoIdx, stagePct) => {
    // stagePct: 0-1，当前视频内部进度
    const videoSpan = span / totalVideos;
    return Math.round((startPct || 0) + videoIdx * videoSpan + stagePct * videoSpan);
  };
  const setProgress = (pct, label) => {
    if (progressFn) { progressFn(pct, label); return; }
    if (fillEl) ssProgressTo(fillEl, pct);
    if (labelEl) labelEl.textContent = label;
  };

  try {
  for (let vi = 0; vi < ssState.videos.length; vi++) {
    const v = ssState.videos[vi];
    const regions = ssState.regions[v.id];
    if (!regions || !regions.distance || !regions.timer || !regions.speed) continue;

    const scanResult = { startFrame: null, endFrame: null, startTime: null, endTime: null, frames: [] };

    // 把当前视频内部的阶段进度（0–1）映射到全局进度
    const stagePct = (from, to, frac, label) => {
      const f = Math.max(0, Math.min(1, Number(frac) || 0));
      setProgress(mapPct(vi, from + (to - from) * f), label);
    };

    // 创建临时video元素用于OCR扫描
    const video = document.createElement('video');
    video.src = v.url;
    video.muted = true;
    video.preload = 'auto';
    video.style.cssText = 'position:absolute;top:0;left:0;width:320px;height:180px;opacity:0;pointer-events:none;z-index:-1;';
    document.body.appendChild(video);

    try {
    await Promise.race([
      new Promise(resolve => {
        video.addEventListener('loadedmetadata', resolve);
        video.load();
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('视频加载超时')), VIDEO_LOAD_TIMEOUT_MS))
    ]);

    const duration = video.duration;
    v.duration = duration;

    const fps = v.fps || 30;
    const frameDur = 1 / fps;

    // ===== 定位片段边界：前向扫描找可读区间 + 二分细化到单帧 =====
    // 帧号 → 距离% 缓存：二分可能重复探测同一帧，避免重复 OCR
    const percentCache = new Map();

    // 探测单帧路程：seek + OCR，最多重试3次（防画面未就绪读空）
    async function probeDistance(time) {
      const frame = Math.round(time * fps);
      if (percentCache.has(frame)) return percentCache.get(frame);
      let percent = null;
      for (let attempt = 0; attempt < 3 && percent === null; attempt++) {
        checkAbort();
        const t = Math.min(Math.max(0, time + attempt * 0.02), duration);
        await ssSeekVideo(video, t);
        const res = await ssEnqueueOCR(video, regions.distance, 'distance');
        const p = res && res.value !== null && res.value !== undefined ? ssParseDistanceText(res.value) : null;
        if (p !== null) percent = p;
      }
      percentCache.set(frame, percent);
      return percent;
    }

    // 多数确认读值：路程值停留多帧，用该帧及相邻帧的多数派过滤单帧 OCR 误读。
    // 用于边界锚定，返回多数确认后的值（无可读返回 null）。
    async function confirmDistance(time) {
      const frame = Math.round(time * fps);
      const votes = [];
      for (let d = -1; d <= 1; d++) {
        const v = await probeDistance(Math.min(Math.max(0, (frame + d) / fps), duration));
        if (v !== null) votes.push(v);
      }
      if (votes.length === 0) return null;
      const tally = {};
      let best = votes[0], bestN = 0;
      for (const v of votes) { tally[v] = (tally[v] || 0) + 1; if (tally[v] > bestN) { bestN = tally[v]; best = v; } }
      return best;
    }

    // 二分查找第一个满足 cond 的帧（lo 帧不满足、hi 帧满足，null 视为不满足）；返回该帧的时间。
    // 插值二分混合：单调路程下优先按「值轴中点」对应的时间探测（斜率平稳时 2~4 次收敛到单帧），
    // 端点值未知或无进展时回退纯二分——最坏仍是 log2(hi-lo) 次，精度语义不变。
    async function binaryFind(low, high, cond, onProgress) {
      let loFrame = Math.round(low * fps);
      let hiFrame = Math.round(high * fps);
      const span0 = Math.max(1, hiFrame - loFrame);   // 初始区间，用于换算「已收敛比例」
      let loVal = null;   // lo 帧的已知值（若有）
      let hiVal = null;   // hi 帧的已知值（若有）
      let lastMid = -1;   // 防插值不进展（同帧重复探测）的兜底
      while (hiFrame - loFrame > 1) {
        checkAbort();
        let midFrame;
        if (loVal !== null && hiVal !== null) {
          // 值轴中点插值：target = (loVal+hiVal)/2 在 [loVal, hiVal] 上的线性位置
          const target = (loVal + hiVal) / 2;
          const frac = Math.abs(hiVal - loVal) < 1e-9 ? 0.5 : (target - loVal) / (hiVal - loVal);
          midFrame = Math.round(loFrame + (hiFrame - loFrame) * Math.min(1, Math.max(0, frac)));
          if (midFrame === lastMid) midFrame = Math.round((loFrame + hiFrame) / 2); // 无进展 → 纯二分
        } else {
          midFrame = Math.round((loFrame + hiFrame) / 2);
        }
        lastMid = midFrame;
        const p = await probeDistance(midFrame / fps);
        if (p !== null && cond(p)) { hiFrame = midFrame; hiVal = p; }
        else { loFrame = midFrame; loVal = (p !== null ? p : null); }
        // lo 侧探测失败会清掉插值依据（loVal=null），自动回退纯二分，直到端点值补齐
        // 每探测一次回报「区间已收敛比例」，进度条据此连续推进
        if (onProgress) onProgress(1 - (hiFrame - loFrame) / span0);
      }
      return hiFrame / fps;
    }

    // ===== 前向扫描 + 二分精确定位 =====
    // 视频开头/结尾常有加载/结算画面（路程不可读），不能直接对全片二分。
    // 从前向后步进扫描：遇到可读路程值即记录，越过起点边界后，在可读采样点之间插值二分细化到单帧。
    setProgress(mapPct(vi, 0), `正在定位起点: ${v.name}`);

    // —— 起点：第一个 distance >= rangeStart 的帧 ——
    let startLoT = null;   // 最后一个可读且 < rangeStart 的采样时间
    let startHiT = null;   // 第一个可读且 >= rangeStart 的采样时间
    let t = 0;
    let step = 2;          // 序幕/加载阶段用大步跳过，遇到可读值后换 1s 精扫
    while (t <= duration && startHiT === null) {
      checkAbort();
      const p = await probeDistance(t);
      if (p !== null) {
        if (p >= rangeStart) {
          startHiT = t;
          break;
        }
        startLoT = t;
        step = 1;
      }
      t += step;
      stagePct(0, 0.15, duration > 0 ? t / duration : 0, `正在定位起点: ${v.name}`);
    }

    if (startHiT === null) {
      console.log(`[片段扫描] ${v.name}: 未在${rangeStart}%-${rangeEnd}%范围内找到匹配`);
      noMatchNames.push(v.name);
      continue;
    }
    let startTime = await binaryFind(
      startLoT === null ? 0 : startHiT - 1, startHiT, p => p >= rangeStart,
      f => stagePct(0.15, 0.45, f, `正在定位起点: ${v.name}`)
    );

    // —— 终点 ——
    stagePct(0.45, 0.65, 0, `正在定位终点: ${v.name}`);
    let endTime;
    if (rangeEnd >= 100) {
      // 快速路径：rangeEnd=100（默认值）时路程恒 <= 100，旧实现要步进到片尾逐点确认「没超」，
      // 白花 ~duration/2s 次探测。终点 = 片尾前最后一个可读帧（结算画面不可读，通常 0~3 次探测）。
      // 保险：若片尾读到的值异常地 > 100（叠圈/OCR 误读把两位数读成三位数），说明「<=100 的最后一帧」
      // 不在片尾——回落一般路径按「第一个 > rangeEnd」精确截断。
      let tail = Math.max(startTime, Math.floor((duration - frameDur) * fps) / fps);
      let tailProbes = 0;
      let tailVal = null;
      while (tail > startTime && tailProbes < 12) {
        checkAbort();
        const p = await probeDistance(tail);
        if (p !== null) { tailVal = p; break; }
        tailProbes++;
        tail = Math.max(startTime, tail - Math.max(frameDur, 0.5));
        stagePct(0.45, 0.60, tailProbes / 12, `正在定位终点: ${v.name}`);
      }
      if (tailVal !== null && tailVal > 105) {
        // 异常值：退回一般路径（从当前 tail 起步可少扫一段）
        let endLoT = tail, endHiT = null;
        const scanFrom = tail;
        t = tail;
        while (t <= duration && endHiT === null) {
          checkAbort();
          const p = await probeDistance(t);
          if (p !== null) {
            if (p <= rangeEnd) endLoT = t;
            else { endHiT = t; break; }
          }
          t += 2;
          stagePct(0.45, 0.60, (t - scanFrom) / Math.max(0.001, duration - scanFrom), `正在定位终点: ${v.name}`);
        }
        endTime = endHiT === null
          ? endLoT
          : Math.max(startTime, await binaryFind(endLoT, endHiT, p => p > rangeEnd,
              f => stagePct(0.60, 0.90, f, `正在定位终点: ${v.name}`)) - frameDur);
      } else {
        endTime = Math.max(startTime, tail);
      }
    } else {
      // 一般路径：最后一个 distance <= rangeEnd 的帧。先粗扫找括号，再插值二分细化。
      let endLoT = null;   // 最后一个可读且 <= rangeEnd 的采样时间
      let endHiT = null;   // 第一个可读且 > rangeEnd 的采样时间
      let prevVal = null;
      let prevT = null;
      t = startTime;
      while (t <= duration && endHiT === null) {
        checkAbort();
        const p = await probeDistance(t);
        if (p !== null) {
          if (p <= rangeEnd) {
            endLoT = t;
            // 插值跳跃：单调上升时按「距 rangeEnd 的值差 ÷ 真实平均斜率」跳到边界附近
            // （上限 3s 防斜率失真；落点不可读时仍按固定步进兜底）
            if (prevVal !== null && p > prevVal) {
              const dt = prevT === null ? 2 : (t - prevT);
              const slope = (p - prevVal) / Math.max(0.5, dt);
              const jump = Math.min(3, Math.max(0, (rangeEnd - p) / Math.max(1e-6, slope)));
              if (jump >= 1) t += jump - 2; // 抵消本轮固定的 +2
            }
            prevVal = p;
            prevT = t;
          } else { endHiT = t; break; }
        }
        t += 2;
        stagePct(0.45, 0.60, duration > startTime ? Math.min(1, (t - startTime) / (duration - startTime)) : 1, `正在定位终点: ${v.name}`);
      }

      if (endHiT === null) {
        // 全程未超过 rangeEnd；若起点处就已 > rangeEnd（范围过窄），endLoT 为 null → endTime=startTime → 后续检查跳过
        endTime = endLoT === null ? startTime : endLoT;
      } else {
        // 先找第一个 distance > rangeEnd 的帧，再回退一帧 = 最后一个 <= rangeEnd 的帧
        endTime = Math.max(startTime, await binaryFind(endLoT === null ? startTime : endLoT, endHiT, p => p > rangeEnd,
          f => stagePct(0.60, 0.90, f, `正在定位终点: ${v.name}`)) - frameDur);
      }
    }

    // ===== 边界精确锚定：起点=首个显示 rangeStart 的帧，终点=最后一个显示 rangeEnd 的帧 =====
    // 游戏路程每个值都停留超过一帧，故 rangeStart / rangeEnd 必有其帧。
    // 二分可能因单帧 OCR 误读落在相邻值的帧上（如 30 被读成 33、5 被读成 4）。
    // 多数确认只用在「最终边界帧」上——回溯/推进的每一步读到的就是相邻帧真值，无需逐帧三连测。
    stagePct(0.90, 0.97, 0, `正在校正边界: ${v.name}`);
    // —— 起点：向前回溯到第一个多数值 >= rangeStart 的帧 ——
    let startVal = await confirmDistance(startTime);
    while (startTime > 0) {
      const prevVal = await confirmDistance(startTime - frameDur);
      if (prevVal !== null && prevVal >= rangeStart) {
        startTime -= frameDur;
        startVal = prevVal;
      } else break;
    }
    // 兜底：若起点帧仍读不到 >= rangeStart（极端误读），向后推进到满足帧
    while (startVal !== null && startVal < rangeStart && startTime < endTime) {
      startTime += frameDur;
      startVal = await confirmDistance(startTime);
    }
    // —— 终点：向后推进到最后一个多数值 <= rangeEnd 的帧 ——
    let endVal = await confirmDistance(endTime);
    while (endTime < duration) {
      const nextVal = await confirmDistance(endTime + frameDur);
      if (nextVal !== null && nextVal <= rangeEnd) {
        endTime += frameDur;
        endVal = nextVal;
      } else break;
    }
    // 兜底：若终点帧仍读到 > rangeEnd（极端误读），向前回退到满足帧
    while (endVal !== null && endVal > rangeEnd && endTime > startTime) {
      endTime -= frameDur;
      endVal = await confirmDistance(endTime);
    }
    // 校正后再次对齐到帧边界，并剔除校正导致的范围过窄
    startTime = Math.min(Math.max(0, Math.ceil(startTime * fps) / fps), duration);
    endTime = Math.min(Math.max(startTime, Math.floor(endTime * fps) / fps), duration);
    if (endTime - startTime < frameDur) {
      console.log(`[片段扫描] ${v.name}: 范围过窄(<1帧), 跳过`);
      noMatchNames.push(v.name);
      continue;
    }

    stagePct(0.97, 1, 0, `正在读取计时器: ${v.name}`);

    console.log(`[片段扫描] ${v.name}: 精确定位完成, ${startTime.toFixed(3)}s - ${endTime.toFixed(3)}s`);

    // ===== 保存起始帧和结束帧的 timer 值，用于计算用时 =====
    await ssSeekVideo(video, startTime);
    const startTimerVal = ssParseTimerText((await ssEnqueueOCR(video, regions.timer, 'timer')).value);
    await ssSeekVideo(video, endTime);
    const endTimerVal = ssParseTimerText((await ssEnqueueOCR(video, regions.timer, 'timer')).value);

    stagePct(0.97, 1, 1, `正在读取计时器: ${v.name}`);

    // 构造 scanResult：只保存起始帧和结束帧
    scanResult.startFrame = 0;
    scanResult.endFrame = 1;
    scanResult.startTime = startTime;
    scanResult.endTime = endTime;
    scanResult.frames = [
      { time: 0, rawTime: startTime, distance: rangeStart, speed: 0, timerText: String(startTimerVal ?? ''), speedText: '', distText: '' },
      { time: endTime - startTime, rawTime: endTime, distance: rangeEnd, speed: 0, timerText: String(endTimerVal ?? ''), speedText: '', distText: '' },
    ];

    ssState.scanResults[v.id] = scanResult;
    ssState.speedData[v.id] = scanResult.frames;

    console.log(`[片段扫描] ${v.name}: 完成, ${scanResult.frames.length}帧`);
    } finally {
      video.src = ''; video.load(); video.remove();
    }
  }
  } finally {
    ssState.scanning = false;
    ssState.scanAbortController = null;
  }
  return noMatchNames;
}


// ===== 显示片段对比界面 =====
function ssDisplaySegmentComparison() {
  const container = document.getElementById('ss-segmentCompare');
  const navEl = document.getElementById('ss-segmentNav');
  if (!container) return;

  const colors = SS_SERIES_COLORS;

  // 找到所有视频中最大的帧数
  let maxFrames = 0;
  ssState.videos.forEach(v => {
    const result = ssState.scanResults[v.id];
    if (result && result.frames.length > maxFrames) {
      maxFrames = result.frames.length;
    }
  });

  if (maxFrames === 0) {
    container.innerHTML = `<div class="no-match">未在指定路程范围(${ssState.segmentRange.start}%-${ssState.segmentRange.end}%)内找到匹配帧</div>`;
    container.classList.remove('hidden');
    container.style.display = '';
    if (navEl) navEl.classList.add('hidden');
    return;
  }

  // 生成对比列 - 使用video元素播放完整片段
  container.innerHTML = ssState.videos.map((v, i) => {
    const result = ssState.scanResults[v.id] || { frames: [], startTime: 0, endTime: v.duration || 6 };
    const startTime = result.startTime || 0;
    const endTime = result.endTime || v.duration || 6;
    return `
      <div class="ss-segment-video" id="ss-seg-video-${v.id}">
        <h3 style="border-left:4px solid ${colors[i % colors.length]};padding-left:0.5rem;">${escapeHTML(v.name)}</h3>
        <video id="ss-seg-video-el-${v.id}"
               src="${v.url}"
               muted
               preload="auto"
               playsinline
               disablepictureinpicture
               x5-playsinline="true"
               x5-video-player-type="h5-page"
               style="width:100%;max-width:640px;border-radius:8px;background:#000;will-change:transform;contain:layout paint;"
               data-start="${startTime}"
               data-end="${endTime}"></video>
        <div class="ss-segment-video-info" id="ss-seg-info-${v.id}">
          <div>用时: <span id="ss-seg-duration-${v.id}">--</span></div>
          <button type="button" class="ss-seg-finetune-btn" onclick="ssToggleSegFineTune('${v.id}')">微调</button>
        </div>
        <div class="ss-seg-finetune-bar hidden" id="ss-seg-finetune-${v.id}">
          <span class="ft-label">起点</span>
          <button type="button" onclick="ssSegNudgeFrame('${v.id}','start',-1)">−1帧</button>
          <button type="button" onclick="ssSegNudgeFrame('${v.id}','start',1)">+1帧</button>
          <span class="ft-label ft-end-label">终点</span>
          <button type="button" onclick="ssSegNudgeFrame('${v.id}','end',-1)">−1帧</button>
          <button type="button" onclick="ssSegNudgeFrame('${v.id}','end',1)">+1帧</button>
          <span class="ft-pos" id="ss-seg-ft-pos-${v.id}"></span>
        </div>
      </div>
    `;
  }).join('');

  container.classList.remove('hidden');
  container.style.display = '';

  // 显示播放按钮
  if (navEl) {
    navEl.classList.remove('hidden');
    navEl.style.display = '';
  }

  // 初始化视频播放同步（直接用原视频 + data-start/data-end 范围播放，无需裁剪）
  // 用 try-catch 保护，避免 video 元素未就绪或 dataset 异常导致整个流程失败
  try {
    ssInitVideoPlayback();
  } catch (e) {
    console.error('[ssDisplaySegmentComparison] 视频播放初始化失败:', e);
  }
}

// ===== 初始化片段对比播放引擎（复用 createSyncEngine，rVFC + heavy 模式） =====
function ssInitSegmentPlayer() {
  // 销毁旧引擎
  if (ssSyncEngine) { ssSyncEngine.destroy(); ssSyncEngine = null; }

  const videoInfos = ssState.videos.map(v => {
    const el = document.getElementById(`ss-seg-video-el-${v.id}`);
    if (!el) return null;
    const start = parseFloat(el.dataset.start) || 0;
    const end = parseFloat(el.dataset.end) || 0;
    return { id: v.id, el, start, end, duration: end - start };
  }).filter(Boolean);

  if (videoInfos.length === 0) return;

  // master = 范围内时长最长的视频（它最后播完，驱动播放到总时长结束）；
  // 其余视频作 slave，各自播到自己的终点就暂停。
  // 排序只影响 master/slaves 划分，不改变页面上的视频展示顺序。
  videoInfos.sort((a, b) => b.duration - a.duration);
  const masterInfo = videoInfos[0];
  const slaves = videoInfos.slice(1).map(v => ({
    video: v.el,
    offset: (v.start - masterInfo.start), // 正值=slave 内容更靠后，负值=更靠前
    start: v.start,
    end: v.end
  }));

  function getStart(video) {
    const info = video === masterInfo.el ? masterInfo : videoInfos.find(x => x.el === video);
    return info ? info.start : 0;
  }

  function getEnd() {
    // master 是范围内时长最长的视频，播到它自己的终点即总时长结束
    return masterInfo.end;
  }

  let pausedAt = 0;

  ssSyncEngine = createSyncEngine({
    master: masterInfo.el,
    slaves,
    getStart,
    getEnd,
    onProgress: (mt) => {
      const elapsed = mt - masterInfo.start;
      const totalDur = Math.max(...videoInfos.map(v => v.duration));
      if (totalDur > 0 && elapsed >= 0) {
        const slider = document.getElementById('ss-segSeekSlider');
        const timeDisplay = document.getElementById('ss-segTimeDisplay');
        // 拖动中或 seek 未完成时不更新滑块，防止弹回旧位置
        if (slider && !slider.matches(':active')) slider.value = Math.round(Math.min(1, elapsed / totalDur) * 1000);
        if (timeDisplay) timeDisplay.textContent = elapsed.toFixed(1) + 's';
        pausedAt = elapsed;
      }
    },
    onEnd: () => {
      ssState.segmentPlaying = false;
      const b = document.getElementById('ssPlayBtn');
      if (b) { setBtnLabel(b, 'play', '播放'); b.classList.remove('active-play'); }
    },
    onStateChange: (playing) => {
      ssState.segmentPlaying = playing;
      const b = document.getElementById('ssPlayBtn');
      if (b) {
        setBtnLabel(b, playing ? 'pause' : 'play', playing ? '暂停' : '播放');
        b.classList.toggle('active-play', playing);
      }
    }
  });

  // 兼容旧 API（拖动滑块时调用）
  const origSeekTo = ssSyncEngine.seekTo;
  ssSyncEngine.seekTo = function(time) {
    // time 是相对片段起点的 elapsed，把每个视频 seek 到 v.start + time
    const opts = {
      targetFor: (video) => {
        const info = video === masterInfo.el ? masterInfo : videoInfos.find(x => x.el === video);
        if (!info) return time;
        const target = info.start + time;
        return Math.max(info.start, Math.min(target, info.end));
      }
    };
    origSeekTo.call(ssSyncEngine, time, opts);
    pausedAt = time;
  };

  ssState.abortSegmentPlayback = () => { if (ssSyncEngine) ssSyncEngine.destroy(); };
}

// ===== 片段对比播放/暂停切换 =====
function ssSegmentTogglePlay() {
  const btn = document.getElementById('ssPlayBtn');
  if (!btn) return;

  if (ssState.segmentPlaying) {
    if (ssSyncEngine) ssSyncEngine.pause();
    ssState.segmentPlaying = false;
    setBtnLabel(btn, 'play', '播放');
    btn.classList.remove('active-play');
  } else {
    if (!ssSyncEngine) ssInitSegmentPlayer();
    ssSyncEngine.play();
  }
}

// ===== 片段对比：seek 拖拽 =====
function ssSegmentSeek(rawVal) {
  const slider = document.getElementById('ss-segSeekSlider');
  if (!slider) return;
  // 用最长片段时长映射 seek（与播放总时长一致，滑块 0-1000 对应 0-totalDur）
  let totalDur = 0;
  ssState.videos.forEach(v => {
    const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
    if (!videoEl) return;
    const dur = (parseFloat(videoEl.dataset.end) || 0) - (parseFloat(videoEl.dataset.start) || 0);
    if (dur > 0 && dur > totalDur) totalDur = dur;
  });
  if (totalDur <= 0) return;
  const time = Math.min(totalDur, (rawVal / 1000) * totalDur);
  const timeDisplay = document.getElementById('ss-segTimeDisplay');
  if (timeDisplay) timeDisplay.textContent = time.toFixed(1) + 's';

  if (ssSyncEngine) {
    ssSyncEngine.seekTo(time);
  } else {
    ssState.videos.forEach(v => {
      const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
      if (!videoEl) return;
      const startTime = parseFloat(videoEl.dataset.start) || 0;
      const endTime = parseFloat(videoEl.dataset.end) || videoEl.duration;
      videoEl.currentTime = Math.max(startTime, Math.min(startTime + time, endTime));
    });
  }

  // 暂停 + 更新按钮状态（用户拖拽后停下来）
  if (ssState.segmentPlaying) {
    if (ssSyncEngine) ssSyncEngine.pause();
    ssState.segmentPlaying = false;
    const btn = document.getElementById('ssPlayBtn');
    if (btn) { setBtnLabel(btn, 'play', '播放'); btn.classList.remove('active-play'); }
  }
}

// ===== 初始化视频播放同步 =====
// ===== 片段边界微调 =====
// 计时器文本兼容两种格式：纯秒数("5.725") 和 mm:ss.ms("00:05.891")
function ssSegParseTimerAny(text) {
  if (text === null || text === undefined) return NaN;
  const str = String(text).trim();
  if (!str) return NaN;
  if (str.includes(':')) {
    const v = ssParseTimerText(str);
    return v === null ? NaN : v;
  }
  const n = parseFloat(str);
  return isFinite(n) ? n : NaN;
}

function ssSegUpdateDurationText(videoId) {
  const durationEl = document.getElementById(`ss-seg-duration-${videoId}`);
  if (!durationEl) return;
  const result = ssState.scanResults[videoId];
  const videoEl = document.getElementById(`ss-seg-video-el-${videoId}`);
  let text = '--';
  if (result && result.frames && result.frames.length >= 2) {
    const s = ssSegParseTimerAny(result.frames[0].timerText);
    const e = ssSegParseTimerAny(result.frames[1].timerText);
    if (isFinite(s) && isFinite(e) && e >= s) text = (e - s).toFixed(3) + 's';
  }
  if (text === '--' && videoEl) {
    const st = parseFloat(videoEl.dataset.start) || 0;
    const en = parseFloat(videoEl.dataset.end) || 0;
    if (en > st) text = (en - st).toFixed(3) + 's';
  }
  durationEl.textContent = text;
}

function ssToggleSegFineTune(videoId) {
  const bar = document.getElementById(`ss-seg-finetune-${videoId}`);
  if (!bar) return;
  const willCollapse = !bar.classList.contains('hidden');
  bar.classList.toggle('hidden');
  if (willCollapse) {
    // 收起微调栏：按进度条当前位置立即重新同步所有视频
    const slider = document.getElementById('ss-segSeekSlider');
    if (slider) {
      ssSegmentSeek(parseFloat(slider.value) || 0);
    } else if (ssSyncEngine) {
      ssSyncEngine.seekTo(0);
    }
  } else {
    ssSegUpdateFineTunePos(videoId);
  }
}

function ssSegUpdateFineTunePos(videoId) {
  const el = document.getElementById(`ss-seg-ft-pos-${videoId}`);
  const result = ssState.scanResults[videoId];
  if (!el || !result) return;
  el.textContent = `起点 ${result.startTime.toFixed(3)}s · 终点 ${result.endTime.toFixed(3)}s`;
}

// 微调 ±1 帧：更新边界 → 精确 seek 到新位置 → 重建同步引擎 → 重OCR该边界计时器刷新用时
async function ssSegNudgeFrame(videoId, which, delta) {
  const result = ssState.scanResults[videoId];
  const v = ssState.videos.find(x => x.id === videoId);
  const videoEl = document.getElementById(`ss-seg-video-el-${videoId}`);
  if (!result || !v || !videoEl) return;
  const fps = v.fps || 30;
  const frameDur = 1 / fps;
  let start = result.startTime;
  let end = result.endTime;
  if (which === 'start') {
    start += delta * frameDur;
    if (start < 0) start = 0;
    if (end - start < frameDur) start = end - frameDur;
  } else {
    end += delta * frameDur;
    const maxEnd = v.duration || end;
    if (end > maxEnd) end = maxEnd;
    if (end - start < frameDur) end = start + frameDur;
  }
  if (start === result.startTime && end === result.endTime) return;
  result.startTime = start;
  result.endTime = end;
  // 同步边界帧的时间记录（timer 值由下方重 OCR 更新）
  if (result.frames && result.frames.length >= 2) {
    result.frames[0].rawTime = start;
    result.frames[0].time = 0;
    result.frames[1].rawTime = end;
    result.frames[1].time = end - start;
  }
  videoEl.dataset.start = String(start);
  videoEl.dataset.end = String(end);

  // 精确定位到调整后的起点/终点
  try { await ssSeekVideo(videoEl, which === 'start' ? start : end); } catch (_) {}

  // 用新范围重建同步引擎
  try { ssInitSegmentPlayer(); } catch (_) {}

  ssSegUpdateFineTunePos(videoId);
  ssSegUpdateDurationText(videoId);

  // 边界偏移后重算导出预估的时长/体积（预估用最长片段的墙钟时长）
  try { ssRefreshExportUI(); } catch (_) {}

  // 重 OCR 新边界的计时器，用时精确到毫秒后三位
  ssSegReOcrBoundaryTimer(videoId, which);
}

async function ssSegReOcrBoundaryTimer(videoId, which) {
  const regions = ssState.regions[videoId];
  const result = ssState.scanResults[videoId];
  const videoEl = document.getElementById(`ss-seg-video-el-${videoId}`);
  if (!regions || !regions.timer || !result || !videoEl) return;
  try {
    videoEl.pause();
    const r = await ssEnqueueOCR(videoEl, regions.timer, 'timer');
    const timerVal = ssParseTimerText(r.value);
    if (timerVal === null) return;
    const idx = which === 'start' ? 0 : 1;
    if (result.frames && result.frames[idx]) {
      result.frames[idx].timerVal = timerVal;
      result.frames[idx].timerText = timerVal.toFixed(3);
      delete result.frames[idx].userCorrectedTimer;
    }
    ssSegUpdateDurationText(videoId);
  } catch (_) {}
}

function ssInitVideoPlayback() {
  // 清理旧的同步状态
  if (ssSyncEngine) {
    ssSyncEngine.destroy();
    ssSyncEngine = null;
  }

  // 为每个视频设置播放范围
  ssState.videos.forEach(v => {
    const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
    if (!videoEl) return;

    const startTime = parseFloat(videoEl.dataset.start) || 0;
    const endTime = parseFloat(videoEl.dataset.end) || v.duration || 6;

    videoEl.currentTime = startTime;
    videoEl.playbackRate = 1.0;

    const duration = endTime - startTime;
    const durationEl = document.getElementById(`ss-seg-duration-${v.id}`);
    if (durationEl) {
      // 用时 = 结束帧局内计时器 - 起始帧局内计时器（精确到毫秒后三位）
      const result = ssState.scanResults[v.id];
      const frames = result && result.frames;
      const startTimer = frames && frames[0] ? ssSegParseTimerAny(frames[0].timerText) : NaN;
      const endTimer = frames && frames[1] ? ssSegParseTimerAny(frames[1].timerText) : NaN;
      if (isFinite(startTimer) && isFinite(endTimer) && endTimer >= startTimer) {
        durationEl.textContent = (endTimer - startTimer).toFixed(3) + 's';
      } else {
        durationEl.textContent = duration.toFixed(3) + 's';
      }
    }
  });
}

// ===== 缓存的video元素池（避免每次渲染创建新video导致内存泄漏） =====
const ssVideoCache = {}; // {videoId: HTMLVideoElement}

function ssGetCachedVideo(v) {
  if (ssVideoCache[v.id] && ssVideoCache[v.id].src === v.url) {
    return ssVideoCache[v.id];
  }
  // 清理旧缓存
  if (ssVideoCache[v.id]) {
    ssVideoCache[v.id].src = '';
    ssVideoCache[v.id].load();
    ssVideoCache[v.id].remove();
  }
  const video = document.createElement('video');
  video.src = v.url;
  video.muted = true;
  video.preload = 'auto';
  video.style.cssText = 'position:absolute;top:0;left:0;width:320px;height:180px;opacity:0;pointer-events:none;z-index:-1;';
  document.body.appendChild(video);
  ssVideoCache[v.id] = video;
  return video;
}

// ===== 全量速度扫描（逐帧提取 timer + speed，用于生成速度曲线）=====
// 进度从 startPct 单调递增到 endPct（跨视频不后退）
/**
 * 从 MP4 文件元数据精确读取 fps（首选）。
 * mp4box 解析 moov 的 videoTracks[0]：fps = nb_samples / (duration / timescale)。
 * 不依赖视频播放/帧回调 —— 后台标签页或隐藏播放时帧回调稀疏，
 * 用 requestVideoFrameCallback 的 mediaTime 差值会算出 1fps 这种失真值。
 * 实测：90fps 视频元数据读出 89.88/90，与 ffprobe 一致。
 */
async function detectFpsFromMetadata(v) {
  if (typeof MP4Box === 'undefined') return 0;
  // mp4box 需要 Blob/ArrayBuffer；v.file 是上传的 File 对象，原生路径则 fetch blob url
  let blob = v.file;
  if (!blob && v.url) {
    try { blob = await (await fetch(v.url)).blob(); } catch (_) { return 0; }
  }
  if (!blob || (blob.size || 0) < 1024) return 0;
  let mp4 = null;
  try {
    mp4 = MP4Box.createFile();
    let info = null, err = null;
    mp4.onReady = i => { info = i; };
    mp4.onError = e => { err = e; };
    // 只喂前面一段（moov 在头部时足够）；失败再整文件喂一次（moov 在尾部）
    const CHUNK = 4 * 1024 * 1024;
    const feed = async (limit) => {
      for (let off = 0; off < limit; off += CHUNK) {
        const ab = await blob.slice(off, Math.min(off + CHUNK, limit)).arrayBuffer();
        ab.fileStart = off;
        mp4.appendBuffer(ab);
      }
      mp4.flush();
    };
    await feed(Math.min(blob.size, 4 * CHUNK));
    if (!info && !err && blob.size > 4 * CHUNK) await feed(blob.size);
    if (err || !info || !info.videoTracks || !info.videoTracks.length) return 0;
    const vt = info.videoTracks[0];
    const nb = vt.nb_samples || 0;
    const dur = vt.duration || 0, ts = vt.timescale || 0;
    if (!nb || !dur || !ts) return 0;
    const fps = nb / (dur / ts);
    return (fps >= 1 && fps <= 240) ? Math.round(fps * 100) / 100 : 0;
  } catch (_) {
    return 0;
  } finally {
    try { if (mp4) mp4.releaseUsedBytes && mp4.releaseUsedBytes(); } catch (_) {}
  }
}

async function ssFullSpeedScan(fillEl, labelEl, startPct, endPct, progressFn) {
  await ocrInitOrThrow();

  const ac = new AbortController();
  ssState.scanAbortController = ac;
  ssState.scanning = true;
  try {
  const checkAbort = () => { if (ac.signal.aborted) throw new Error('ABORT'); };

  const rangeStart = ssState.segmentRange.start;
  const rangeEnd = ssState.segmentRange.end;
  const PARALLEL_WORKERS = 8;
  const span = (endPct || 100) - (startPct || 0);
  const setProgress = (pct, label) => {
    if (progressFn) { progressFn(pct, label); return; }
    if (fillEl) ssProgressTo(fillEl, pct);
    if (labelEl) labelEl.textContent = label;
  };

  // 收集所有需要扫描的视频
  const scanJobs = [];
  for (let vi = 0; vi < ssState.videos.length; vi++) {
    const v = ssState.videos[vi];
    const regions = ssState.regions[v.id];
    if (!regions || !regions.distance || !regions.timer || !regions.speed) continue;
    const existing = ssState.scanResults[v.id];
    if (!existing) continue;
    const startTime = existing.startTime;
    const endTime = existing.endTime;
    if (startTime === null || endTime === null) continue;
    scanJobs.push({ vi, v, regions, startTime, endTime });
  }

  // 零可用数据时明确报错，而不是静默返回导致"秒完成+空图"的假象
  if (scanJobs.length === 0) throw new Error('没有可用的扫描数据，请先完成片段扫描');

  // 读取采样率滑块（每 N 帧扫一次）
  const sampleSlider = document.getElementById('ssSampleRate');
  const sampleRate = sampleSlider ? parseInt(sampleSlider.value, 10) || 1 : 1;

  // ===== Lockstep 扫描：所有视频同步推进，每批完成后统一刷新图表 =====
  // 注意：isAndroid 只判断 UA 不够——安卓「浏览器」没有 NativeBridge，
  // 走原生抽帧分支会直接 ReferenceError。必须确认桥存在才走原生抽帧。
  const isAndroid = /Android/i.test(navigator.userAgent);
  const hasNativeBridge = isAndroid && !!window.NativeBridge && typeof window.NativeBridge.getSpeedFramesDir === 'function';
  const useTauri = !!(window.__TAURI__ && window.__TAURI__.core);
  const useFFmpeg = hasNativeBridge || useTauri;

  // 进度映射：原生路径先抽帧（占前 15%），再逐帧 OCR（占剩余 85%）；
  // 浏览器路径没有抽帧阶段，OCR 直接铺满整段。
  // 注意：所有视频是 lockstep 同步推进的，阶段进度必须铺满整段，不能再按视频数均分。
  const EXTRACT_SHARE = useFFmpeg ? 0.15 : 0;
  const clamp01 = (x) => Math.min(1, Math.max(0, Number(x) || 0));
  const mapExtract = (frac) => Math.round((startPct || 0) + clamp01(frac) * span * EXTRACT_SHARE);
  const mapOcr = (frac) => Math.round((startPct || 0) + (EXTRACT_SHARE + clamp01(frac) * (1 - EXTRACT_SHARE)) * span);

  // 扫描期间的实时绘制参数：x 轴固定为「计划总时长」，y 轴固定为预设上限，
  // 这样两条曲线只会同步向右延伸，不会因为坐标轴反复重算而整体缩放/平移。
  const plannedMaxX = Math.max(0.5, ...scanJobs.map(j => j.endTime - j.startTime));
  _ssSettle = null;   // 新一轮扫描立即取消上一轮结束时的范围过渡，避免两套范围互相覆盖
  _ssLiveOpts = {
    xMax: plannedMaxX,
    yMax: ssSpeedAxisMax(),
  };
  _ssLastLiveDraw = 0;
  _ssAnimHeadCurrentX = null;
  _ssAnimHeadTargetX = null;
  if (_ssAnimHeadRaf !== null) { cancelAnimationFrame(_ssAnimHeadRaf); _ssAnimHeadRaf = null; }

  // --- Android/Desktop FFmpeg 路径：批量提取帧 → 并行 OCR ---
  if (useFFmpeg) {
    console.log('[全量扫描] 使用 FFmpeg 批量提取帧', isAndroid ? '(Android)' : '(Desktop)');

    // 获取速度帧缓存目录
    let speedFramesDir;
    if (isAndroid) {
      speedFramesDir = NativeBridge.getSpeedFramesDir();
    } else {
      speedFramesDir = await window.__TAURI__.core.invoke('get_speed_frames_dir');
    }

    // 1. 构建每个视频的时间戳列表
    const allJobState = [];
    for (let vi = 0; vi < scanJobs.length; vi++) {
      const { v, regions, startTime, endTime } = scanJobs[vi];
      const fps = v.fps || 30;
      const startFrame = Math.ceil(startTime * fps);
      const endFrame = Math.floor(endTime * fps);
      const timestamps = [];
      // 首帧精确对齐到 startTime
      timestamps.push(startTime);
      for (let f = startFrame + sampleRate; f <= endFrame; f += sampleRate) {
        timestamps.push(Math.min(f / fps, endTime));
      }
      // 末帧精确对齐到 endTime
      const lastTs = timestamps[timestamps.length - 1];
      if (Math.abs(lastTs - endTime) > 0.001) timestamps.push(endTime);
      console.log(`[全量扫描] ${v.name}: ${timestamps.length}点(每${sampleRate}帧), 帧${startFrame}-${endFrame}`);

      const localPath = v.nativePath || '';
      allJobState.push({
        vi, v, regions, startTime, endTime, fps, timestamps, localPath, fineResults: [],
        lastIdx: -1,     // 已处理到的采样点下标（比例推进时用于去重）
      });
    }

    // 2. 并行提取所有视频的帧（桌面每视频一个 FFmpeg 进程；安卓走异步桥 + 2 路并发真并行）
    let extractWatchdog = null;
    let extractCancelled = false;
    const pendingExtracts = new Map();
    let extractSeq = 0;
    const extractPcts = {};
    const kickExtractWd = () => {
      clearTimeout(extractWatchdog);
      extractWatchdog = setTimeout(() => {
        extractCancelled = true;
        try { NativeBridge.cancelExtract && NativeBridge.cancelExtract(); } catch (_) {}
        for (const [, j] of pendingExtracts) {
          j.reject(new Error('抽帧无响应（30秒无回调，已取消）'));
        }
        pendingExtracts.clear();
      }, NATIVE_TASK_TIMEOUT_MS);
    };
    window.__onNativeExtract = (payload) => {
      const j = pendingExtracts.get(payload.jobId);
      if (!j) return;
      if (payload.stage === 'progress') {
        kickExtractWd();
        if (j.onPct) j.onPct(payload.pct || 0);
      } else if (payload.stage === 'done') {
        pendingExtracts.delete(payload.jobId);
        j.resolve();
      } else if (payload.stage === 'error') {
        pendingExtracts.delete(payload.jobId);
        j.reject(new Error(payload.error || '抽帧失败'));
      }
    };
    const nativeExtract = (localPath, timestamps, prefix, vi) => new Promise((resolve, reject) => {
      const jobId = ++extractSeq;
      pendingExtracts.set(jobId, {
        resolve, reject,
        // 抽帧占进度的前 15%（安卓有原生回调；桌面无回调时只更新文案）
        onPct: (p) => {
          extractPcts[vi] = p;
          const tracked = allJobState.filter(x => x.localPath);
          const avg = Math.round(tracked.reduce((s, x) => s + (extractPcts[x.vi] || 0), 0) / Math.max(1, tracked.length));
          const pct = mapExtract(avg / 100);
          setProgress(pct, `抽帧中（多视频并行）· 总进度 ${pct}%`);
        },
      });
      const ok = NativeBridge.extractSpeedFramesAsync(jobId, localPath, JSON.stringify(timestamps), prefix);
      if (!ok) { pendingExtracts.delete(jobId); reject(new Error('抽帧提交失败')); }
    });

    setProgress(mapExtract(0), '正在抽帧（多视频并行）...');
    if (isAndroid) kickExtractWd();
    const extractPromises = allJobState.map(async (job) => {
      const { v, localPath, timestamps, vi } = job;
      if (!localPath) { console.warn(`[全量扫描] ${v.name}: 无 localPath，跳过`); return; }

      const prefix = `v${vi}`;
      try {
        if (isAndroid) {
          await nativeExtract(localPath, timestamps, prefix, vi);
        } else {
          await window.__TAURI__.core.invoke('extract_speed_frames_batch', {
            videoPath: localPath,
            timestamps: timestamps,
            prefix: prefix,
          });
        }
        job.extractOk = true;
      } catch (e) {
        console.warn(`[全量扫描] ${v.name} 批量提取失败:`, e && e.message || e);
        job.extractOk = false;
      }
    });

    // 等待所有视频的帧提取完成
    await Promise.all(extractPromises);
    clearTimeout(extractWatchdog);
    if (isAndroid && extractCancelled) {
      throw new Error('抽帧超时已取消（30 秒无响应）');
    }

    // 3. 批量拼接并行 OCR（speed）+ timer 抽样推算
    // 逐帧 OCR 每帧都要跑一遍检测（det）；拼接成网格图后 det 只跑 4 次，
    // 识别由 OCR worker 池并行分摊，整体快 1.6~2 倍（原型实测：38 帧约 4.5s，150 帧约 21s）。
    const loadFrameImage = (vi, idx) => new Promise((resolve, reject) => {
      const frameName = `v${vi}_${String(idx + 1).padStart(4, '0')}.jpg`;
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error(`Image load failed: ${frameName}`));
      if (isAndroid) {
        // Android WebView 是 https 源，禁止 file:// 图片，改由原生桥读成 data URL
        const dataUrl = (window.NativeBridge && typeof window.NativeBridge.readSpeedFrameBase64 === 'function')
          ? window.NativeBridge.readSpeedFrameBase64(frameName) : '';
        if (!dataUrl) { reject(new Error(`Image load failed: ${frameName}`)); return; }
        im.src = dataUrl;
      } else {
        // 桌面 Tauri：本机绝对路径必须经 asset 协议转换，直接赋值会加载失败
        const abs = `${speedFramesDir}/${frameName}`;
        try { im.src = window.__TAURI__.core.convertFileSrc(abs); }
        catch (_) { im.src = abs; }
      }
    });

    for (const job of allJobState) {
      if (!job.extractOk || job.timestamps.length === 0) continue;
      checkAbort();
      const N = job.timestamps.length;
      const load = (idx) => loadFrameImage(job.vi, idx);

      // speed：所有帧拼接后并行识别
      const speeds = await ssBatchOcrSpeedFromImages(job, load, (frac) => {
        setProgress(mapOcr(frac * 0.85), `识别速度 ${job.v.name}（${N} 点）…`);
      });
      checkAbort();

      // timer：抽样 3 帧识别 + 线性推算（速度曲线只用 speed，timer 供纠错面板）
      setProgress(mapOcr(0.9), `识别计时 ${job.v.name}…`);
      const timers = await ssEstimateTimerValues(job, load);

      // 组装每帧结果（speed 为 null 的帧标记 ocrFailed，图表会过滤）
      job.fineResults = job.timestamps.map((time, idx) => {
        const speedVal = speeds[idx];
        const timerVal = timers[idx];
        return {
          i: Math.round(time * job.fps),
          frameData: {
            time: time - job.startTime,
            rawTime: time,
            distance: 0,
            speed: speedVal,
            timerVal: timerVal,
            timerText: timerVal != null ? timerVal.toFixed(3) : '',
            speedText: speedVal != null ? String(speedVal) : '',
            distText: '',
            speedThumb: null,
            timerThumb: null,
            ...(speedVal === null ? { ocrFailed: true } : {}),
          }
        };
      });
      job.fineResults.sort((a, b) => a.i - b.i);
      ssState.scanResults[job.v.id].frames = job.fineResults.map(r => r.frameData);
      ssState.speedData[job.v.id] = ssState.scanResults[job.v.id].frames;
      setProgress(mapOcr(1), `FFmpeg识别速度: ${allJobState.map(j => j.v.name).join('+')}`);
    }

    // 全部完成后统一重绘一次图表
    try {
      const chartContainer = document.getElementById('ss-segmentChartContainer');
      if (chartContainer && chartContainer.style.display !== 'none') ssDrawChart({ filterZeroSpeed: true });
    } catch (_) {}

    // 清理临时文件
    try {
      if (isAndroid) {
        window.NativeBridge?.cleanupSpeedFrames?.();
      } else if (useTauri) {
        await window.__TAURI__.core.invoke('cleanup_speed_frames');
      }
    } catch (_) {}

  } else {
  // --- 浏览器路径：使用 <video> 元素 seek 读帧 ---

  // 1. 初始化所有视频的 workers 和帧列表
  const allJobState = [];
  for (let vi = 0; vi < scanJobs.length; vi++) {
    const { v, regions, startTime, endTime } = scanJobs[vi];
    const fps = v.fps || 30;
    const startFrame = Math.ceil(startTime * fps);
    const endFrame = Math.floor(endTime * fps);
    const frameNumbers = [];
    frameNumbers.push(startTime * fps);
    for (let f = startFrame + sampleRate; f <= endFrame; f += sampleRate) frameNumbers.push(f);
    if (frameNumbers[frameNumbers.length - 1] !== endTime * fps) frameNumbers.push(endTime * fps);
    console.log(`[全量扫描] ${v.name}: ${frameNumbers.length}点(每${sampleRate}帧), 帧${startFrame}-${endFrame}`);

    const video = document.createElement('video');
    video.src = v.url;
    video.muted = true;
    video.preload = 'auto';
    video.style.cssText = 'position:absolute;top:0;left:0;width:320px;height:180px;opacity:0;pointer-events:none;z-index:-1;';
    document.body.appendChild(video);
    await Promise.race([
      new Promise(resolve => { video.addEventListener('loadedmetadata', resolve); video.load(); }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('视频加载超时')), VIDEO_LOAD_TIMEOUT_MS))
    ]);

    // 每视频 worker 视频元素封顶 2：多视频并行时解码会话过多会耗尽浏览器解码器（大量 seek 后停滞）
    const workersPerVideo = Math.min(2, Math.max(1, Math.floor(8 / scanJobs.length)));
    const workers = [];
    for (let w = 0; w < workersPerVideo; w++) {
      const wv = document.createElement('video');
      wv.src = v.url;
      wv.muted = true;
      wv.preload = 'auto';
      wv.style.cssText = 'position:absolute;top:0;left:0;width:320px;height:180px;opacity:0;pointer-events:none;z-index:-1;';
      document.body.appendChild(wv);
      await Promise.race([
        new Promise(resolve => { wv.addEventListener('loadedmetadata', resolve, { once: true }); wv.load(); }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('视频加载超时')), VIDEO_LOAD_TIMEOUT_MS))
      ]);
      workers.push(wv);
    }

    const workerCaches = workers.map(() => ({
      distance: { thumb: null, value: '' }, timer: { thumb: null, value: '' }, speed: { thumb: null, value: '' }
    }));

    allJobState.push({
      vi, v, regions, startTime, endTime, fps, startFrame, endFrame,
      video, workers, workerCaches, frameNumbers, fineResults: [],
      lastIdx: -1,
    });
  }

  try {
  const workersPerVideo = Math.min(2, Math.max(1, Math.floor(8 / scanJobs.length)));
  const maxSteps = Math.max(...allJobState.map(j => j.frameNumbers.length));
  for (let step = 0; step < maxSteps; step += workersPerVideo) {
    checkAbort();

    await Promise.all(allJobState.map(async (job) => {
      const { v, regions, startTime, endTime, fps, startFrame, endFrame, workers, workerCaches, frameNumbers, fineResults } = job;
      const batchPromises = [];
      // 比例推进：所有视频按各自采样点总数等比取点，保证两条曲线同步到达终点
      const baseIdx = frameNumbers.length <= 1 ? 0 : Math.round(step * (frameNumbers.length - 1) / Math.max(1, maxSteps - 1));
      for (let k = 0; k < workersPerVideo; k++) {
        const idx = baseIdx + k;
        if (idx >= frameNumbers.length || idx <= job.lastIdx) continue;
        job.lastIdx = idx;
        const frameNum = frameNumbers[idx];
        const time = Math.min(frameNum / fps, endTime);
        const wv = workers[idx % workers.length];
        batchPromises.push((async () => {
          try {
            const readOnce = async (el, t) => {
              await ssSeekVideo(el, t);
              const timerP = ssEnqueueOCR(el, regions.timer, 'timer');
              const speedP = ssEnqueueOCR(el, regions.speed, 'speed');
              const [timerResult, speedResult] = await Promise.all([timerP, speedP]);
              return {
                timerResult, speedResult,
                speedThumb: ssCaptureSpeedThumb(el, regions.speed),
                timerThumb: ssCaptureSpeedThumb(el, regions.timer),
              };
            };
            const r = await readOnce(wv, time);
            const timerVal = ssParseTimerText(r.timerResult.value);
            const speedVal = ssParseSpeedText(r.speedResult.value);
        const fNum = Math.round(time * fps);
        if (job.fineResults.length < 2) {
          console.log(`[全量扫描] ${v.name} 帧${fNum}: raw="${r.speedResult.raw}" value="${r.speedResult.value}" speedVal=${speedVal} videoW=${wv.videoWidth}`);
        }
        if (speedVal === null) {
          fineResults.push({
            i: fNum, frameData: {
              time: time - startTime, rawTime: time,
              distance: 0, speed: null, timerVal: timerVal,
              timerText: r.timerResult.value || '', speedText: r.speedResult.value || '', distText: '',
              speedThumb: r.speedThumb, timerThumb: r.timerThumb, ocrFailed: true
            }
          });
          return;
        }
            fineResults.push({
              i: fNum, frameData: {
                time: time - startTime, rawTime: time,
                distance: 0, speed: speedVal ?? 0, timerVal: timerVal,
                timerText: r.timerResult.value || '', speedText: r.speedResult.value || '', distText: '',
                speedThumb: r.speedThumb, timerThumb: r.timerThumb
              }
            });
          } catch (e) { console.warn(`[全量扫描] ${v.name} 帧处理失败 t=${time.toFixed(2)}:`, e && e.message || e); }
        })());
      }
      await Promise.all(batchPromises);
    }));

    for (const job of allJobState) {
      job.fineResults.sort((a, b) => a.i - b.i);
      ssState.scanResults[job.v.id].frames = job.fineResults.map(r => r.frameData);
      ssState.speedData[job.v.id] = ssState.scanResults[job.v.id].frames;
    }

    // 进度：按各视频实际处理到的采样点比例取最慢者
    const slowestPct = allJobState.reduce((min, job) => {
      const n = Math.max(1, job.frameNumbers.length - 1);
      return Math.min(min, Math.max(0, job.lastIdx) / n);
    }, 1);
    // 显示「第 N/M 步」：用户能据此估剩余时间（每步约 1 个采样点）
    const doneSteps = Math.min(maxSteps, step + workersPerVideo);
    setProgress(mapOcr(slowestPct), `正在识别速度 ${doneSteps}/${maxSteps}：${allJobState.map(j => j.v.name).join('+')}`);

    const nowDraw = performance.now();
    if (nowDraw - _ssLastLiveDraw >= 70 || step >= maxSteps - workersPerVideo) {
      _ssLastLiveDraw = nowDraw;
      try {
        const chartContainer = document.getElementById('ss-segmentChartContainer');
        if (chartContainer && chartContainer.style.display !== 'none') ssDrawChart({ filterZeroSpeed: true });
      } catch (e) { console.warn('[全量扫描] 图表刷新失败:', e && e.message || e); }
    }
  }

  } finally {
    for (const job of allJobState) {
      job.workers.forEach(wv => { wv.src = ''; wv.load(); wv.remove(); });
      job.video.src = ''; job.video.load(); job.video.remove();
    }
  }
  } // end else (desktop/browser path)

  } finally {
    ssState.scanning = false;
    // 扫描结束：解除实时绘制锁定，并启动 350ms 范围过渡（避免收尾时曲线突然缩放）
    const liveX = _ssLiveOpts ? _ssLiveOpts.xMax : null;
    // Y 轴是固定量程，取当前模式的上限即可（过渡时纵向保持不变）
    const liveY = ssSpeedAxisMax();
    _ssLiveOpts = null;
    _ssLastLiveDraw = 0;
    _ssAnimHeadCurrentX = null;
    _ssAnimHeadTargetX = null;
    if (_ssAnimHeadRaf !== null) { cancelAnimationFrame(_ssAnimHeadRaf); _ssAnimHeadRaf = null; }
    if (liveX && liveY) ssStartSettle(liveX, liveY);
  }
}

// ===== 从 Image 元素读取区域并 OCR（Android FFmpeg 路径用）=====
async function ssOcrReadRegionFromImage(img, region, kind, videoMeta) {
  const vw = img.naturalWidth || img.width;
  const vh = img.naturalHeight || img.height;
  const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, region);
  const cw = Math.max(64, Math.min(300, rw));
  const ch = Math.max(24, Math.min(120, rh));

  const canvas = ssGetCanvas(cw, ch);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, rx, ry, rw, rh, 0, 0, cw, ch);

  // 预处理：灰度二值化反色（与 ssOcrPPReadRegion 一致）
  const imgData = ctx.getImageData(0, 0, cw, ch);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const gray = Math.round(d[i] * 0.299 + d[i+1] * 0.587 + d[i+2] * 0.114);
    const val = gray > 140 ? 255 : 0;
    d[i] = 255 - val;
    d[i + 1] = 255 - val;
    d[i + 2] = 255 - val;
  }
  ctx.putImageData(imgData, 0, 0);

  const results = await ssPredictCanvas(canvas);
  ssReturnCanvas(canvas);

  const firstResult = results && results[0] ? results[0] : { items: [] };
  const raw = (firstResult.items || []).map(i => i.text).join('').replace(/\s/g, '');
  let value;
  if (kind === 'speed') value = ssExtractSpeedValue(raw);
  else if (kind === 'distance') value = ssExtractDistanceValue(raw);
  else value = ssExtractTimerValue(raw);
  const items = firstResult.items || [];
  const confidence = items.length > 0
    ? Math.round(items.reduce((s, i) => s + (i.score || 0), 0) / items.length * 100)
    : (value ? 90 : 0);
  if (SS_DEBUG) console.log(`[PP-OCR] ${kind}: raw="${raw}" → value=${value}, confidence=${confidence}`);
  return { value, raw, confidence };
}

/**
 * 批量拼接 OCR：把一个视频所有采样帧的「速度区域」裁出来，拼成 4 张网格图，
 * 交给 OCR worker 池并行识别，再按网格位置切分回各帧。
 * 原理：逐帧 OCR 每帧都要跑一遍检测（det）；拼接后 det 只跑 4 次，
 * rec 由 4 个 worker 并行分摊，整体快 1.6~2 倍（原型实测 38 帧约 4.5s）。
 * @param job 扫描任务 { vi, regions, timestamps }
 * @param loadImage (idx) => Promise<HTMLImageElement> 按采样点下标加载抽出的帧图
 * @param onProgress (frac) => void
 * @returns Promise<Array<number|null>> 每个采样点的速度值
 */
/**
 * 通用：把已裁剪好的 strips 分批拼接成网格图，用 OCR worker 池并行识别，
 * 再按网格坐标切回每个 strip 的速度值。每批最多 40 帧（安卓大图会超时）。
 * @returns Promise<Array<number|null>>
 */
async function ssBatchOcrStripsCore(strips, FW, FH, onProgress) {
  const N = strips.length;
  const speeds = new Array(N).fill(null);
  const COLS = 5, GROUPS = 4, BATCH = 40;
  for (let base = 0; base < N; base += BATCH) {
    const batchN = Math.min(BATCH, N - base);
    const PER = Math.ceil(batchN / GROUPS);
    const groups = [];
    for (let g = 0; g < GROUPS; g++) {
      const start = g * PER;
      const n = Math.min(PER, batchN - start);
      if (n <= 0) break;
      const rows = Math.ceil(n / COLS);
      const c = document.createElement('canvas');
      c.width = FW * COLS; c.height = FH * rows;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, c.width, c.height);
      for (let k = 0; k < n; k++) {
        const s = strips[base + start + k];
        if (s) ctx.drawImage(s, (k % COLS) * FW, Math.floor(k / COLS) * FH);
      }
      groups.push({ canvas: c, cols: COLS, rows, start, n });
    }
    if (!groups.length) continue;
    // allSettled：单组超时/失败只丢弃该组，不影响同批其它组（Promise.all 会整批丢 40 帧）
    const settled = await Promise.allSettled(groups.map(g => ssPredictCanvas(g.canvas, 45000)));
    settled.forEach((outcome, gi) => {
      if (outcome.status !== 'fulfilled') {
        console.warn('[OCR] 拼接组识别失败，该组帧保留空值:', outcome.reason && outcome.reason.message || outcome.reason);
        return;
      }
      const res = outcome.value;
      const g = groups[gi];
      const items = (res && res[0] && res[0].items) || [];
      for (const it of items) {
        const poly = it.poly || [];
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const p of poly) {
          const x = Array.isArray(p) ? p[0] : p.x;
          const y = Array.isArray(p) ? p[1] : p.y;
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        // poly 为空时 cx/cy 会是 NaN，比较全部为 false 会绕过边界检查，
        // 导致 speeds[NaN] = val 污染数组——显式拦截
        if (x0 === Infinity) continue;
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        if (!isFinite(cx) || !isFinite(cy)) continue;
        const col = Math.floor(cx / FW), row = Math.floor(cy / FH);
        if (col < 0 || col >= g.cols || row < 0 || row >= g.rows) continue;
        const k = row * g.cols + col;
        if (k < 0 || k >= g.n) continue;
        const idx = base + g.start + k;
        if (idx < 0 || idx >= N) continue;
        const val = ssParseSpeedText(it.text);
        if (val !== null && speeds[idx] === null) speeds[idx] = val;
      }
    });
    // 释放本批拼接 canvas 的 backing store（安卓WebVM 长视频内存敏感）
    groups.forEach(g => { g.canvas.width = 0; g.canvas.height = 0; });
    if (onProgress) onProgress(Math.min(1, (base + batchN) / Math.max(1, N)));
  }
  // 释放裁剪 strip canvas（调用方不再复用）
  strips.forEach(s => { if (s) { s.width = 0; s.height = 0; } });
  return speeds;
}

async function ssBatchOcrSpeedFromImages(job, loadImage, onProgress) {
  const { regions, timestamps } = job;
  const N = timestamps.length;
  const FW = 196, FH = 76;
  const speeds = new Array(N).fill(null);
  // 1. 加载并裁剪每帧速度区域（固定尺寸，保证拼接图内文字大小一致）
  const strips = [];
  for (let idx = 0; idx < N; idx++) {
    try {
      const img = await loadImage(idx);
      const vw = img.naturalWidth || img.width;
      const vh = img.naturalHeight || img.height;
      const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, regions.speed);
      const c = document.createElement('canvas');
      c.width = FW; c.height = FH;
      c.getContext('2d', { willReadFrequently: true }).drawImage(img, rx, ry, rw, rh, 0, 0, FW, FH);
      strips.push(c);
    } catch (_) {
      strips.push(null);
    }
    if (onProgress && (idx % 5 === 0 || idx === N - 1)) onProgress(idx / Math.max(1, N) * 0.5);
  }
  // 2. 分批拼接 + 并行识别（通用核心）。
  // 核心的进度是 0→1，这里映射到 0.5→1，与裁剪阶段 0→0.5 衔接，避免进度条倒退。
  return await ssBatchOcrStripsCore(strips, FW, FH,
    onProgress ? (frac, ...rest) => onProgress(0.5 + frac * 0.5, ...rest) : undefined);
}

/**
 * timer 抽样推算：只对首/中/尾 3 帧识别计时器，用最小二乘拟合
 * timer ≈ a×视频时间 + b，再推算其余帧。同一段连续录制中该关系近似线性，
 * 这样既保留纠错面板的计时数据，又不用为每帧都跑一次 timer OCR。
 * @returns Promise<Array<number|null>>
 */
async function ssEstimateTimerValues(job, loadImage) {
  const { regions, timestamps } = job;
  const N = timestamps.length;
  const out = new Array(N).fill(null);
  const sampleIdxs = [...new Set([0, Math.floor(N / 2), N - 1])].filter(i => i >= 0 && i < N);
  const pts = [];
  for (const idx of sampleIdxs) {
    try {
      const img = await loadImage(idx);
      const r = await ssOcrReadRegionFromImage(img, regions.timer, 'timer', job.v);
      const tv = ssParseTimerText(r.value);
      if (tv !== null) pts.push({ t: timestamps[idx], v: tv });
    } catch (_) {}
  }
  if (pts.length >= 2) {
    const n = pts.length;
    const sumT = pts.reduce((s, p) => s + p.t, 0);
    const sumV = pts.reduce((s, p) => s + p.v, 0);
    const sumTT = pts.reduce((s, p) => s + p.t * p.t, 0);
    const sumTV = pts.reduce((s, p) => s + p.t * p.v, 0);
    const denom = n * sumTT - sumT * sumT;
    if (Math.abs(denom) > 1e-9) {
      const a = (n * sumTV - sumT * sumV) / denom;
      const b = (sumV - a * sumT) / n;
      for (let idx = 0; idx < N; idx++) out[idx] = a * timestamps[idx] + b;
    }
  } else if (pts.length === 1) {
    // 只有 1 个可信点：只填该点，其余留空（交给纠错面板手动修正）
    const idx = sampleIdxs[pts.length - 1];
    out[idx] = pts[0].v;
  }
  return out;
}

// ===== 绘制片段范围内的速度曲线（委托给统一图表函数）=====
function ssDrawSegmentSpeedChart() {
  ssDrawChart({ filterZeroSpeed: true });
}

// ===== SpeedScope OCR文本解析 =====
// 速度提取：从OCR结果中匹配有效数字
// OCR常见问题："KM/H 267"被误读为"2067"（K→2, M→0），需要用滑动窗口找最佳值
function ssExtractSpeedValue(raw) {
  if (raw === null || raw === undefined) return null;
  raw = String(raw).trim();
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return null;

  // 1-3位数字：直接使用。下限放到 1 —— 起步/急弯/撞车后速度可能低于 30，
  // 旧版把 <30 判为无效会让这些帧被丢弃，整段低速时甚至出现「暂无速度数据」。
  if (digits.length <= 3) {
    const v = parseInt(digits);
    return (v >= 1 && v <= 600) ? String(v) : null;
  }

  // 4位以上：OCR把字母误读为数字，用滑动窗口找最佳3位数
  // Asphalt9 仪表速度范围：1-600 km/h（低速同上也需保留）
  const candidates3 = [];
  for (let i = 0; i <= digits.length - 3; i++) {
    const val = parseInt(digits.slice(i, i + 3));
    if (val >= 1 && val <= 600) candidates3.push(val);
  }

  // 优先选择最接近典型速度范围(100-350)的候选值
  if (candidates3.length > 0) {
    candidates3.sort((a, b) => {
      const distA = Math.abs(a - 225); // 典型速度中位数
      const distB = Math.abs(b - 225);
      return distA - distB;
    });
    return String(candidates3[0]);
  }

  // 退而求其次：尝试2位数
  let best2 = null;
  let bestDist2 = Infinity;
  for (let i = 0; i <= digits.length - 2; i++) {
    const val = parseInt(digits.slice(i, i + 2));
    if (val >= 1 && val <= 400) {
      const dist = Math.abs(val - 225);
      if (dist < bestDist2) { bestDist2 = dist; best2 = val; }
    }
  }
  if (best2 !== null) return String(best2);

  return null;
}

// 计时器提取：解析 mm:ss.ms 格式
function ssExtractTimerValue(raw) {
  if (raw === null || raw === undefined) return null;
  raw = String(raw).trim();
  const cleaned = raw.replace(/[,，]/g, '.').replace(/[^\d:.]/g, '');
  // 匹配完整格式：允许冒号前任意位数，保留小数部分
  const match = cleaned.match(/\d+[.:]\d+(?:[.:]\d+)?/);
  if (!match) return null;
  const parts = match[0].split(/[:.]/);
  // 冒号前3位及以上数字：只保留后两位（如 000:20.20 → 00:20.20）
  if (parts.length >= 2 && parts[0].length >= 3) {
    parts[0] = parts[0].slice(-2);
  }
  if (parts.length >= 3) return `${parts[0]}:${parts[1]}.${parts.slice(2).join('').slice(0, 3)}`;
  if (parts.length === 2) return `${parts[0]}:${parts[1]}`;
  return null;
}

// 距离百分比提取
// PP-OCR 识别速度时需要过滤 KM/H 等非数字字符
// 解析器只需提取数字部分
function ssExtractDistanceValue(raw) {
  if (raw === null || raw === undefined) return null;
  raw = String(raw).trim();
  // 第一步：智能清理，保留数字和常见符号
  const cleaned = raw.replace(/[,，]/g, '').replace(/[^\d.%]/gi, '');
  
  // 第二步：尝试多种格式匹配
  const patterns = [
    /(\d{1,3})%?/,           // 纯数字或带% (如 "45%", "45")
    /(\d{1,3})\.\d{1,2}%?/,  // 带小数点 (如 "45.5%", "45.50")
    /(\d{1,3})[。]/,          // 中文句号 (如 "45。")
  ];
  
  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (match) {
      const value = parseFloat(match[1]);
      // 距离百分比应该在 0-100 范围内
      if (value >= 0 && value <= 100) {
        return String(value);
      }
    }
  }
  
  // 第三步：回退到纯数字提取（处理"路程"被误读的情况）
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return null;
  
  // 尝试完整数字
  const full = parseInt(digits);
  if (full >= 0 && full <= 100) return String(full);
  
  // >100时返回null（OCR可能误读前缀数字，不应静默注入100）
  if (full > 100) return null;
  
  return null;
}

// 旧版兼容：ssParseSpeedText
function ssParseSpeedText(text) {
  const val = ssExtractSpeedValue(text);
  return val !== null ? parseFloat(val) : null;
}

function ssParseTimerText(text) {
  // OCR 有时会漏掉分钟位，把 "21.891" 读成单个分隔符格式。
  // 若原文没有冒号，按「秒.毫秒」处理，避免 ssExtractTimerValue 转成 "21:891" 后被误算成 21 分 891 秒。
  const raw = String(text == null ? '' : text).trim();
  if (raw && !raw.includes(':') && /^\d+[.,]\d+$/.test(raw)) {
    const n = parseFloat(raw.replace(',', '.'));
    return isFinite(n) ? n : null;
  }
  const val = ssExtractTimerValue(text);
  if (!val) return null;
  // 转换为秒数
  const parts = val.split(/[:.]/);
  if (parts.length >= 3) {
    return parseInt(parts[0]) * 60 + parseInt(parts[1]) + parseInt(parts[2]) / Math.pow(10, parts[2].length);
  }
  if (parts.length === 2) {
    // "X:Y" 中 Y≥60 不可能是合法秒数，视为漏读分钟的秒.毫秒
    const a = parseInt(parts[0]), b = parseInt(parts[1]);
    if (b >= 60) return a + b / Math.pow(10, parts[1].length);
    return a * 60 + b;
  }
  return null;
}

function ssParseDistanceText(text) {
  const val = ssExtractDistanceValue(text);
  return val !== null ? parseFloat(val) : null;
}

// ===== SpeedScope 动画状态 =====
// 扫描头平滑动画 + 曲线淡入效果
let _ssAnimHeadTargetX = null;    // 目标 headX（像素）
let _ssAnimHeadCurrentX = null;   // 当前 headX（像素），插值中
let _ssAnimHeadLastT = 0;         // 上次动画时间戳
let _ssAnimHeadRaf = null;        // rAF id
// 扫描进行中的实时绘制参数：{ xMax, yMax }
// 非空表示「正在扫描」——此时坐标范围锁定，曲线只会向右延伸，不会整体缩放抖动。
let _ssLiveOpts = null;
let _ssLastLiveDraw = 0;          // 实时重绘节流时间戳
// 扫描结束后的范围过渡动画：{ start, fromX, fromY }
let _ssSettle = null;

/** 从扫描锁定范围平滑过渡到成品自适应范围（约 350ms） */
function ssStartSettle(fromX, fromY) {
  _ssSettle = { start: performance.now(), fromX, fromY };
  const tick = () => {
    if (!_ssSettle) return;
    // 兜底：空数据时 ssDrawChart 会提前 return、不会清 _ssSettle，
    // 这里按时间强制结束，避免无限 rAF 持续吃 CPU/电量
    if (performance.now() - _ssSettle.start > 600) { _ssSettle = null; return; }
    try { ssDrawChart(); } catch (_) {}
    if (_ssSettle) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
let _ssAnimPrevCounts = {};       // {videoId: count}  上次绘制的点数，用于计算新增段
let _ssAnimFadeStart = {};        // {videoId: timestamp}  新增段的淡入开始时间

function ssAnimateScanHead() {
  if (_ssAnimHeadTargetX === null || _ssAnimHeadCurrentX === null) {
    _ssAnimHeadRaf = null;   // 清空句柄，后续绘制才能重新启动动画
    return;
  }
  if (Math.abs(_ssAnimHeadTargetX - _ssAnimHeadCurrentX) < 0.5) {
    _ssAnimHeadCurrentX = _ssAnimHeadTargetX;
    _ssAnimHeadRaf = null;   // 收敛后同样清空，目标再次前进时会被重新拉起
    return;
  }
  const now = performance.now();
  const dt = Math.min(64, now - _ssAnimHeadLastT); // 上限64ms防跳变
  _ssAnimHeadLastT = now;
  // 固定速度追赶（900px/s）：目标每步都在前进，指数平滑会持续滞后；
  // 固定速度能快速跟上，同时仍比「直接跳到目标」平顺。
  const diff = _ssAnimHeadTargetX - _ssAnimHeadCurrentX;
  const maxStep = 900 * (dt / 1000);
  if (Math.abs(diff) <= maxStep) {
    _ssAnimHeadCurrentX = _ssAnimHeadTargetX;
  } else {
    _ssAnimHeadCurrentX += Math.sign(diff) * maxStep;
  }
  // 重绘（仅动画 head）；节流到 ~30fps，避免安卓上整图重绘过重
  const now2 = performance.now();
  if (now2 - _ssLastLiveDraw >= 33) {
    _ssLastLiveDraw = now2;
    try { ssDrawChart(); } catch (_) {}
  }
  _ssAnimHeadRaf = requestAnimationFrame(ssAnimateScanHead);
}

// ===== SpeedScope 绘制速度曲线图 =====
// opts: { filterZeroSpeed: boolean } — true 时只统计 speed>0 的点计算Y轴范围
// ===== 读取 CSS 主题变量（支持深色模式）=====
function ssChartColors() {
  const s = getComputedStyle(document.documentElement);
  const v = (name, fallback) => s.getPropertyValue(name).trim() || fallback;
  return {
    bg:         v('--bg', '#fafafa'),
    bgCard:     v('--bg-card', '#ffffff'),
    text:       v('--text', '#18181b'),
    textMuted:  v('--text-muted', '#71717a'),
    border:     v('--border', '#e4e4e7'),
    gridLine:   v('--border', '#e4e4e7'),
    axisLine:   v('--text-muted', '#71717a'),
    axisLabel:  v('--text-muted', '#71717a'),
  };
}

// ===== 读取 canvas 父容器宽度，高度固定 400px（防止反馈循环）=====
function ssChartSize(canvas) {
  const dpr = window.devicePixelRatio || 1;
  // 宽度跟随父容器，高度固定 400px —— 绝不从 parent 读高度，避免 canvas→parent→canvas 死循环
  const w = Math.floor(canvas.parentElement.getBoundingClientRect().width) || 800;
  const h = w < 520 ? 240 : (w < 900 ? 320 : 400);
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  return { w, h, dpr };
}

// ===== 仪表虚速 ↔ 真实速度 =====
// 游戏内实测的分段线性映射（以 km/h 定义）：仪表读数不是真实速度乘固定倍数，
// 而是逐段使用不同斜率，所以反算必须按区间处理。
// 每条记录 = 一个断点（dash 仪表读数 / real 真实速度），slope 是该断点到下一断点的斜率。
// 断点：真实 0/100/200/300/350 → 仪表 0/100/235/420/550（真实 400 处约 599）
const SS_SPEED_MAP = [
  { dash: 0,   real: 0,   slope: 1.00 },
  { dash: 100, real: 100, slope: 1.35 },
  { dash: 235, real: 200, slope: 1.85 },
  { dash: 420, real: 300, slope: 2.60 },
  { dash: 550, real: 350, slope: 0.98 },
];

// 仪表读数 → 真实速度（按当前单位互转；映射本身以 km/h 定义）
// ctx 可选：默认片段对比 ssState；同帧对比传入自己的 { speedUnit }
function ssDashToReal(v, ctx) {
  if (typeof v !== 'number' || !isFinite(v) || v <= 0) return v;
  const C = ctx || ssState;
  const k = C.speedUnit === 'mph' ? 1.609344 : 1;
  const d = v * k;                       // → km/h
  let real = d;
  for (let i = SS_SPEED_MAP.length - 1; i >= 0; i--) {
    const seg = SS_SPEED_MAP[i];
    if (d >= seg.dash) { real = seg.real + (d - seg.dash) / seg.slope; break; }
  }
  return real / k;                       // → 当前单位
}

// 按当前模式取一条曲线的数据：虚速原样返回，真实速度逐点反算
// ctx 可选：默认片段对比的 ssState；同帧对比传入自己的 { speedData, speedMode }
function ssSeriesFor(id, ctx) {
  const C = ctx || ssState;
  const arr = C.speedData[id];
  if (C.speedMode !== 'real' || !Array.isArray(arr)) return arr;
  return arr.map(d => (d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0)
    ? Object.assign({}, d, { speed: ssDashToReal(d.speed, C) })
    : d);
}

// 当前模式下 Y 轴上限：虚速与真实速度都按游戏上限 600（mph 375），保证两种模式刻度一致
// ctx 可选：默认片段对比 ssState
function ssSpeedAxisMax(ctx) {
  const C = ctx || ssState;
  return C.speedUnit === 'mph' ? 375 : 600;
}

// 同步切换控件的选中态
function ssSyncSpeedModeUI(m) {
  document.querySelectorAll('#ssSpeedModeToggle .ss-speed-mode-btn').forEach(btn => {
    const on = btn.dataset.mode === m;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

// 切换速度显示模式（默认虚速）
function ssSetSpeedMode(mode) {
  const m = mode === 'real' ? 'real' : 'display';
  if (ssState.speedMode === m) return;
  ssState.speedMode = m;
  ssSyncSpeedModeUI(m);
  ssDrawChart({ filterZeroSpeed: true });
}

function ssDrawChart(opts = {}) {
  // C：数据源上下文（默认片段对比 ssState；同帧对比传入自己的 videos/speedData/speedUnit）
  const C = opts.ctx || ssState;
  const canvas = document.getElementById(opts.canvasId || 'ss-speedChart');
  if (!canvas) { console.error('[SpeedScope] canvas not found'); return; }

  const { w, h, dpr } = ssChartSize(canvas);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const width = w;
  const height = h;
  const theme = ssChartColors();

  // 内边距
  const compact = width < 520;
  const padding = { top: compact ? 22 : 30, right: compact ? 14 : 30, bottom: compact ? 40 : 50, left: compact ? 42 : 70 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  // 背景：与卡片同色，避免画布在卡片里呈现一块突兀的深色矩形
  ctx.fillStyle = theme.bgCard;
  ctx.fillRect(0, 0, width, height);

  // 收集所有数据点确定范围（数据已是相对时间，X=0 对应各视频起点）
  let allData = [];
  const videoIds = Object.keys(C.speedData);
  const colors = SS_SERIES_COLORS;
  const filterZero = opts.filterZeroSpeed === true;
  // 当前速度模式对应的曲线数据（虚速 / 真实速度）
  const seriesMap = {};
  videoIds.forEach(id => { seriesMap[id] = ssSeriesFor(id, C); });

  if (SS_DEBUG) console.log('[SpeedScope] ssDrawChart: videoIds =', videoIds, 'speedData keys =', Object.keys(C.speedData));

  // 扫描进行中：扫描头取「已经真正画出来的最右端」，而不是扫描线程读到的时间。
  // 这样即使某帧 OCR 失败被过滤，头也不会跑到曲线前面去。
  let liveTipTime = 0;
  videoIds.forEach(id => {
    const data = seriesMap[id];
    if (data && data.length > 0) {
      // 只保留 speed > 0 的有效数据点
      const valid = data.filter(d => d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0);
      allData = allData.concat(valid);
      for (const p of valid) { if (p.time > liveTipTime) liveTipTime = p.time; }
    }
  });

  if (SS_DEBUG) console.log('[SpeedScope] ssDrawChart: allData.length =', allData.length);

  if (allData.length === 0) {
    ctx.fillStyle = theme.textMuted;
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('暂无速度数据', width / 2, height / 2);
    return;
  }

  // 计算X/Y范围 — X轴用视频时间
  let minX = Infinity, maxX = -Infinity;
  let minSpeed = Infinity, maxSpeed = -Infinity;
  allData.forEach(d => {
    const xVal = d.time;
    if (xVal < minX) minX = xVal;
    if (xVal > maxX) maxX = xVal;
    if (d.speed < minSpeed) minSpeed = d.speed;
    if (d.speed > maxSpeed) maxSpeed = d.speed;
  });

  // Y 轴始终固定为游戏速度上限：虚速与真实速度都是 0–600（mph 375）。
  // 这样扫描过程中、成品曲线、以及两种速度模式之间的纵向刻度完全一致，不会二次缩放。
  minSpeed = 0;
  maxSpeed = ssSpeedAxisMax(C);

  // X 轴的数据自适应范围（成品目标值）——在套用扫描锁定之前保存
  const fitMaxX = maxX;
  const fitMaxSpeed = maxSpeed;

  // 扫描进行中：锁定坐标范围，让曲线「向右延伸」而不是每次重绘都重新缩放/平移。
  // x 轴固定为计划总时长、y 轴固定为预设上限（不再随已识别数据增长而抖动）。
  if (_ssLiveOpts) {
    if (_ssLiveOpts.xMax > 0) { minX = 0; maxX = _ssLiveOpts.xMax; }
  }

  // 扫描结束后的收尾过渡：X 轴从「扫描锁定的计划时长」平滑过渡到「实际数据时长」，
  // 避免扫描一结束曲线整体突然横向缩放一次（约 350ms，smoothstep）。Y 轴固定，不参与过渡。
  if (_ssSettle) {
    const t = Math.min(1, (performance.now() - _ssSettle.start) / 350);
    const e = t * t * (3 - 2 * t);
    maxX = _ssSettle.fromX + (fitMaxX - _ssSettle.fromX) * e;
    maxSpeed = _ssSettle.fromY + (fitMaxSpeed - _ssSettle.fromY) * e;
    if (t >= 1) _ssSettle = null;
  }

  const xMargin = (maxX - minX) * 0.05 || 0.5;
  minX = Math.max(0, minX - xMargin);
  maxX = maxX + xMargin;

  // 应用缩放和偏移
  const xRange = { min: minX, max: maxX };
  const yRange = { min: minSpeed, max: maxSpeed };

  // 通过zoom和pan调整范围（zoom>1=放大=缩小可见范围）——从当前画布的数据源上下文读取，
  // 同帧对比用 state 持久化的 zoom/pan，片段对比用 ssState，互不干扰
  const zoom = C.chartZoom || 1;
  const xSpan = (xRange.max - xRange.min) / zoom;
  const ySpan = (yRange.max - yRange.min) / zoom;
  const xCenter = (xRange.min + xRange.max) / 2;
  const yCenter = (yRange.min + yRange.max) / 2;
  xRange.min = xCenter - xSpan / 2 + (C.chartPanX || 0) * xSpan * 0.1;
  xRange.max = xCenter + xSpan / 2 + (C.chartPanX || 0) * xSpan * 0.1;
  yRange.min = yCenter - ySpan / 2 + (C.chartPanY || 0) * ySpan * 0.1;
  yRange.max = yCenter + ySpan / 2 + (C.chartPanY || 0) * ySpan * 0.1;

  // 限制pan确保不超出图表范围
  const origXSpan = (maxX - minX) / zoom;
  const origYSpan = (maxSpeed - minSpeed) / zoom;
  const maxPanX = Math.max(0, (origXSpan - (xRange.max - xRange.min)) / 2 / (xSpan * 0.1));
  const maxPanY = Math.max(0, (origYSpan - (yRange.max - yRange.min)) / 2 / (ySpan * 0.1));
  C.chartPanX = Math.max(-maxPanX, Math.min(maxPanX, C.chartPanX || 0));
  C.chartPanY = Math.max(-maxPanY, Math.min(maxPanY, C.chartPanY || 0));
  // 重新计算
  xRange.min = xCenter - xSpan / 2 + C.chartPanX * xSpan * 0.1;
  xRange.max = xCenter + xSpan / 2 + C.chartPanX * xSpan * 0.1;
  yRange.min = yCenter - ySpan / 2 + C.chartPanY * ySpan * 0.1;
  yRange.max = yCenter + ySpan / 2 + C.chartPanY * ySpan * 0.1;

  // 绘制网格
  ssDrawGrid(ctx, chartW, chartH, padding, xRange, yRange);

  // 绘制曲线
  const legendItems = [];
  const now = performance.now();
  videoIds.forEach((id, i) => {
    const data = seriesMap[id];
    if (!data || data.length === 0) return;
    // 只保留 speed > 0 的有效数据点
    const validData = data.filter(d => d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0);
    if (validData.length === 0) return;
    // 检测新增段（点变多了）→ 记录开始时间用于淡入
    const prevCount = _ssAnimPrevCounts[id] || 0;
    if (validData.length > prevCount) {
      _ssAnimFadeStart[id] = now;
    }
    _ssAnimPrevCounts[id] = validData.length;
    const color = colors[i % colors.length];
    // 计算淡入透明度：新增段 300ms 内从 0.3 → 1
    const fadeStart = _ssAnimFadeStart[id];
    const animAlpha = fadeStart ? Math.min(1, 0.3 + (now - fadeStart) / 300 * 0.7) : 1;
    if (validData.length === 1) {
      // Draw single point (clipped)
      ctx.save();
      ctx.beginPath();
      ctx.rect(padding.left, padding.top, chartW, chartH);
      ctx.clip();
      if (animAlpha < 1) ctx.globalAlpha = animAlpha;
      const d = validData[0];
      const x = padding.left + (d.time - xRange.min) / (xRange.max - xRange.min) * chartW;
      const y = padding.top + chartH - ((d.speed - yRange.min) / (yRange.max - yRange.min)) * chartH;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      if (animAlpha < 1) ctx.globalAlpha = 1;
      ctx.restore();
    } else {
      ssDrawCurve(ctx, validData, color, chartW, chartH, padding, xRange, yRange, animAlpha);
    }
    const vName = C.videos.find(v => v.id === id);
    legendItems.push({ name: vName ? vName.name : `视频${i + 1}`, color });
  });

  // 绘制坐标轴标签
  ctx.fillStyle = theme.axisLabel;
  ctx.font = `${compact ? 10 : 12}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const xLabel = '时间 (s)';
  ctx.fillText(xLabel, padding.left + chartW / 2, height - 10);

  ctx.save();
  ctx.translate(15, padding.top + chartH / 2);
  ctx.rotate(-Math.PI / 2);
  const speedLabel = (C.speedMode === 'real' ? 'REAL SPEED' : 'SPEED') + (C.speedUnit === 'mph' ? ' (MPH)' : ' (KM/H)');
  ctx.fillText(speedLabel, 0, 0);
  ctx.restore();

  // 设置缩放和拖拽事件（传入本次绘制的数据源与画布 id，避免同帧对比误用片段对比状态）
  ssSetupChartInteraction(canvas, chartW, chartH, padding, xRange, yRange, {
    ctx: C,
    canvasId: opts.canvasId || 'ss-speedChart',
    legendId: opts.legendId || 'ssChartLegend',
    redraw: () => ssDrawChart(opts)
  });

  // ===== 扫描识别头（实时扫描进度标记，带平滑动画）=====
  // 扫描期间两条曲线共用同一个头，位置取已绘制曲线的最右端，
  // 视觉上就是「两条线在同一位置同步向右推进」。
  // 扫描头位置 = 已绘制曲线的最右端（两条线共用同一个头，视觉上始终贴着笔尖）
  const liveHead = _ssLiveOpts ? liveTipTime : null;
  if (typeof opts.scanHeadTime === 'number' && opts.scanHeadTime !== null) {
    const targetX = padding.left + ((opts.scanHeadTime - xRange.min) / (xRange.max - xRange.min)) * chartW;
    _ssAnimHeadTargetX = targetX;
    if (_ssAnimHeadCurrentX === null) _ssAnimHeadCurrentX = targetX; // 第一次直接定位
    // 启动平滑动画 rAF（每帧从 target 收敛到 current）
    if (_ssAnimHeadRaf === null) {
      _ssAnimHeadLastT = performance.now();
      _ssAnimHeadRaf = requestAnimationFrame(ssAnimateScanHead);
    }
  }
  if (liveHead !== null) {
    const targetX = padding.left + ((liveHead - xRange.min) / (xRange.max - xRange.min)) * chartW;
    _ssAnimHeadTargetX = targetX;
    if (_ssAnimHeadCurrentX === null) _ssAnimHeadCurrentX = targetX;
    if (_ssAnimHeadRaf === null) {
      _ssAnimHeadLastT = performance.now();
      _ssAnimHeadRaf = requestAnimationFrame(ssAnimateScanHead);
    }
  }
  if (_ssAnimHeadCurrentX !== null) {
    const headX = _ssAnimHeadCurrentX;
    if (headX >= padding.left && headX <= padding.left + chartW) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(padding.left, padding.top, chartW, chartH);
      ctx.clip();

      const headColor = '#818cf8';
      const headColor2 = '#6366f1';

      // 发光竖线
      ctx.shadowColor = headColor;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = headColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(headX, padding.top);
      ctx.lineTo(headX, padding.top + chartH);
      ctx.stroke();

      // 第二层窄线
      ctx.shadowBlur = 6;
      ctx.strokeStyle = headColor2;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(headX, padding.top);
      ctx.lineTo(headX, padding.top + chartH);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 顶部菱形指针
      const diamondY = padding.top;
      const dw = 5, dh = 8;
      ctx.fillStyle = headColor;
      ctx.beginPath();
      ctx.moveTo(headX, diamondY - dh);
      ctx.lineTo(headX + dw, diamondY);
      ctx.lineTo(headX, diamondY + dh * 0.3);
      ctx.lineTo(headX - dw, diamondY);
      ctx.closePath();
      ctx.fill();

      // 上横杠
      ctx.strokeStyle = headColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(headX - 10, padding.top + 8);
      ctx.lineTo(headX + 10, padding.top + 8);
      ctx.stroke();

      // 下横杠
      ctx.beginPath();
      ctx.moveTo(headX - 8, padding.top + chartH - 8);
      ctx.lineTo(headX + 8, padding.top + chartH - 8);
      ctx.stroke();

      // 顶部小圆点
      ctx.beginPath();
      ctx.arc(headX, padding.top + 20, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(129,140,248,0.55)';
      ctx.fill();

      ctx.restore();
    }
  }

  // 移除旧 ResizeObserver（曾导致 canvas→parent→canvas 死循环，现高度固定 400px 无需监听）
  if (canvas._resizeObserver) { canvas._resizeObserver.disconnect(); canvas._resizeObserver = null; }

  // 更新图例HTML
  const legendContainer = document.getElementById(opts.legendId || 'ss-chartLegend');
  if (legendContainer) {
    legendContainer.innerHTML = legendItems.map(item =>
      `<span class="ss-legend-item"><span class="ss-legend-swatch" style="background:${item.color}"></span>${escapeHTML(item.name)}</span>`
    ).join('');
  }
}

// ===== SpeedScope 绘制网格 =====
function ssDrawGrid(ctx, chartW, chartH, padding, xRange, yRange) {
  const theme = ssChartColors();
  const small = chartW < 420;          // 窄屏：减少网格密度、缩小字号
  ctx.strokeStyle = theme.gridLine;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);             // 虚线网格更轻，不抢曲线

  // X轴网格线（时间）
  const xStep = ssCalcGridStep(xRange.max - xRange.min, small ? 5 : 8);
  const xStart = Math.ceil(xRange.min / xStep) * xStep;
  ctx.fillStyle = theme.axisLabel;
  ctx.font = `${small ? 10 : 11}px system-ui, sans-serif`;
  ctx.textAlign = 'center';

  for (let t = xStart; t <= xRange.max; t += xStep) {
    const x = padding.left + ((t - xRange.min) / (xRange.max - xRange.min)) * chartW;
    ctx.beginPath();
    ctx.moveTo(x, padding.top);
    ctx.lineTo(x, padding.top + chartH);
    ctx.stroke();
    ctx.fillText(t.toFixed(xStep < 1 ? 1 : 0), x, padding.top + chartH + 18);
  }

  // Y轴网格线（速度）
  const yStep = ssCalcGridStep(yRange.max - yRange.min, small ? 4 : 6);
  const yStart = Math.ceil(yRange.min / yStep) * yStep;
  ctx.textAlign = 'right';

  for (let s = yStart; s <= yRange.max; s += yStep) {
    const y = padding.top + chartH - ((s - yRange.min) / (yRange.max - yRange.min)) * chartH;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + chartW, y);
    ctx.stroke();
    ctx.fillText(s.toFixed(yStep < 1 ? 1 : 0), padding.left - 8, y + 4);
  }

  // 轴线（稍深色，区分网格）
  ctx.strokeStyle = theme.axisLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, padding.top + chartH);
  ctx.lineTo(padding.left + chartW, padding.top + chartH);
  ctx.stroke();
  ctx.setLineDash([]);                 // 复位虚线，后续绘制（曲线/扫描头）保持实线
}

// ===== SpeedScope 计算网格步长 =====
function ssCalcGridStep(range, targetLines) {
  if (range <= 0) return targetLines > 0 ? 1 : 10;
  const rawStep = range / targetLines;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceStep;
  if (normalized <= 1) niceStep = 1;
  else if (normalized <= 2) niceStep = 2;
  else if (normalized <= 5) niceStep = 5;
  else niceStep = 10;

  return niceStep * magnitude;
}

// ===== 十六进制颜色 → rgba 字符串（用于渐变填充）=====
function ssHexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ===== 单调三次插值（Fritsch–Carlson）=====
// 把「点与点之间用直线连」改成顺滑曲线，同时保证：
//   ① 曲线严格穿过每一个实测点（不修改任何数据）；
//   ② 段内不产生新的极值（不会凭空冒出波峰/波谷）。
// 返回每段水平跨度 dx 与各点切线斜率 t（单位 dy/dx）。
function ssMonotoneTangents(pts) {
  const n = pts.length;
  const dx = new Array(Math.max(0, n - 1));
  const m = new Array(Math.max(0, n - 1));
  for (let i = 0; i < n - 1; i++) {
    dx[i] = Math.max(1e-6, pts[i + 1].x - pts[i].x);
    m[i] = (pts[i + 1].y - pts[i].y) / dx[i];
  }
  const t = new Array(n);
  if (n === 0) return { dx, t };
  if (n === 1) { t[0] = 0; return { dx, t }; }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      t[i] = 0; // 极值点切线取水平，避免过冲
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      t[i] = (w1 + w2) / (w1 / m[i - 1] + w2 / m[i]);
    }
  }
  // 限幅（Fritsch–Carlson）：切线不超过相邻割线斜率的 3 倍
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * m[i];
      t[i + 1] = tau * b * m[i];
    }
  }
  return { dx, t };
}

/** 在当前 canvas 路径上追加单调三次贝塞尔段（调用前需 moveTo 到首点） */
function ssMonotoneCubicTo(ctx, pts) {
  const n = pts.length;
  if (n < 2) return;
  const { dx, t } = ssMonotoneTangents(pts);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i];
    ctx.bezierCurveTo(
      pts[i].x + h / 3, pts[i].y + (t[i] * h) / 3,
      pts[i + 1].x - h / 3, pts[i + 1].y - (t[i + 1] * h) / 3,
      pts[i + 1].x, pts[i + 1].y
    );
  }
}

/** 生成单调三次插值的 SVG path（与画布同源，导出的图表不再呈锯齿） */
function ssMonotoneSvgPath(pts) {
  if (!pts.length) return '';
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  if (pts.length < 2) return d;
  const { dx, t } = ssMonotoneTangents(pts);
  for (let i = 0; i < pts.length - 1; i++) {
    const h = dx[i];
    d += ` C${(pts[i].x + h / 3).toFixed(1)},${(pts[i].y + (t[i] * h) / 3).toFixed(1)}` +
         ` ${(pts[i + 1].x - h / 3).toFixed(1)},${(pts[i + 1].y - (t[i + 1] * h) / 3).toFixed(1)}` +
         ` ${pts[i + 1].x.toFixed(1)},${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

// ===== SpeedScope 绘制曲线（单调三次平滑 + 裁剪 + 发光） =====
// alpha: 全局透明度（用于新增段淡入动画）
function ssDrawCurve(ctx, data, color, chartW, chartH, padding, xRange, yRange, alpha = 1) {
  if (data.length < 1) return;

  const sorted = [...data].sort((a, b) => a.time - b.time);

  const yMin = yRange.min;
  const yMax = yRange.max;
  const xMin = xRange.min;
  const xMax = xRange.max;
  const yDenom = Math.max(1, yMax - yMin);
  const xDenom = Math.max(1, xMax - xMin);

  // 像素坐标映射
  function toPixel(d) {
    return {
      x: padding.left + ((d.time - xMin) / xDenom) * chartW,
      y: padding.top + chartH - ((d.speed - yMin) / yDenom) * chartH
    };
  }

  // 裁剪区域（只在图表绘图区内绘制）
  ctx.save();
  ctx.beginPath();
  ctx.rect(padding.left, padding.top, chartW, chartH);
  ctx.clip();
  // 应用全局透明度（淡入动画）
  if (alpha < 1) ctx.globalAlpha = alpha;

  // 曲线下方渐变填充（从曲线色淡出到底部透明），多条曲线叠加也保持可读
  if (sorted.length >= 2) {
    const pts = sorted.map(toPixel);
    const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    grad.addColorStop(0, ssHexToRgba(color, 0.16));
    grad.addColorStop(1, ssHexToRgba(color, 0));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, padding.top + chartH);
    ctx.lineTo(pts[0].x, pts[0].y);
    ssMonotoneCubicTo(ctx, pts);
    ctx.lineTo(pts[pts.length - 1].x, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // 线条样式：柔和发光让曲线更有层次
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 0;

  if (sorted.length === 1) {
    const p = toPixel(sorted[0]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  } else if (sorted.length === 2) {
    const p0 = toPixel(sorted[0]);
    const p1 = toPixel(sorted[1]);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  } else {
    // 单调三次插值：顺滑曲线，严格穿过每个实测点且不制造假峰谷
    const pts = sorted.map(toPixel);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ssMonotoneCubicTo(ctx, pts);
    ctx.stroke();
  }

  // 关闭发光
  ctx.shadowBlur = 0;
  if (alpha < 1) ctx.globalAlpha = 1;

  ctx.restore(); // 恢复裁剪
}

// ===== SpeedScope 图表交互 =====
function ssSetupChartInteraction(canvas, chartW, chartH, padding, xRange, yRange, opts = {}) {
  // 每次重绘都更新绘制参数（tooltip/点击定位依赖最新范围，否则数值与曲线位置错位）
  // 同时更新数据源上下文：同帧对比与片段对比共用本函数，事件闭包必须读到当前画布对应的 C。
  canvas._chartParams = { chartW, chartH, padding, xRange, yRange };
  canvas._chartOpts = opts;

  // 防止重复添加事件监听器
  if (canvas._chartListenersAttached) return;
  canvas._chartListenersAttached = true;

  // 创建 tooltip 元素
  let tooltip = canvas._chartTooltip;
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.style.cssText = 'position:absolute;pointer-events:none;background:rgba(24,24,27,0.95);color:#fff;padding:10px 14px 10px 12px;border-radius:8px;font-size:12px;line-height:1.8;white-space:nowrap;z-index:100;display:none;font-family:monospace;border:1px solid rgba(255,255,255,0.08);border-left:4px solid #6366f1;box-shadow:0 8px 24px rgba(0,0,0,0.18);backdrop-filter:blur(4px);';
    canvas.parentElement.style.position = 'relative';
    canvas.parentElement.appendChild(tooltip);
    canvas._chartTooltip = tooltip;
  }

  // 创建竖线指示器
  let crosshair = canvas._chartCrosshair;
  if (!crosshair) {
    crosshair = document.createElement('div');
    crosshair.style.cssText = 'position:absolute;top:0;width:1px;background:rgba(0,0,0,0.3);pointer-events:none;z-index:99;display:none;';
    canvas.parentElement.appendChild(crosshair);
    canvas._chartCrosshair = crosshair;
  }

  // Tooltip throttle
  let lastTooltipUpdate = 0;
  const TOOLTIP_THROTTLE = 16; // ~60fps

  // 鼠标滚轮缩放（缩放状态挂在数据源上下文上，两个板块互不干扰）
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const C = canvas._chartOpts.ctx || ssState;
    C.chartZoom = Math.max(0.5, Math.min(5, (C.chartZoom || 1) * delta));
    const redraw = canvas._chartOpts.redraw;
    if (redraw) redraw(); else ssDrawChart();
  }, { passive: false });

  // 鼠标拖拽平移
  let isPanning = false;
  let hasDragged = false;
  let lastPanX, lastPanY;
  let dragStartX, dragStartY;

  canvas.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    isPanning = true;
    hasDragged = false;
    lastPanX = e.clientX;
    lastPanY = e.clientY;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    canvas.style.cursor = 'grabbing';
  });

  canvas.addEventListener('mousemove', e => {
    const now = performance.now();
    if (now - lastTooltipUpdate < TOOLTIP_THROTTLE) return;
    lastTooltipUpdate = now;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const p = canvas._chartParams;
    if (!p) return;

    if (isPanning) {
      const totalDx = e.clientX - dragStartX;
      const totalDy = e.clientY - dragStartY;
      if (Math.abs(totalDx) > 4 || Math.abs(totalDy) > 4) hasDragged = true;
      const dx = (e.clientX - lastPanX) / p.chartW;
      const dy = (e.clientY - lastPanY) / p.chartH;
      const C = canvas._chartOpts.ctx || ssState;
      C.chartPanX = (C.chartPanX || 0) + dx * 5;
      C.chartPanY = (C.chartPanY || 0) - dy * 5;
      lastPanX = e.clientX;
      lastPanY = e.clientY;
      const redraw = canvas._chartOpts.redraw;
      if (redraw) redraw(); else ssDrawChart();
      return;
    }

    // 悬浮提示
    if (mouseX >= p.padding.left && mouseX <= p.padding.left + p.chartW &&
        mouseY >= p.padding.top && mouseY <= p.padding.top + p.chartH) {
      const ratio = (mouseX - p.padding.left) / p.chartW;
      const hoverTime = p.xRange.min + ratio * (p.xRange.max - p.xRange.min);

      // 竖线
      crosshair.style.display = '';
      crosshair.style.left = '0';
      crosshair.style.width = '1px';
      crosshair.style.transform = `translateX(${mouseX}px)`;

      // 收集各视频在该时刻的速度（数据源取自当前画布对应的上下文）
      const lines = [];
      const colors = SS_SERIES_COLORS;
      const C = canvas._chartOpts.ctx || ssState;
      C.videos.forEach((v, i) => {
        const data = ssSeriesFor(v.id, C);
        if (!data || data.length === 0) return;
        const c = colors[i % colors.length];
        const valid = data.filter(d => d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0);
        if (valid.length === 0) {
          // 全部未识别，显示视频名
          lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#666;font-weight:700;">未识别</span></div>`);
          return;
        }
        // 检查 hoverTime 是否在该视频数据范围内
        const sorted = [...valid].sort((a, b) => a.time - b.time);
        const firstT = sorted[0].time;
        const lastT = sorted[sorted.length - 1].time;
        if (hoverTime < firstT || hoverTime > lastT) {
          // 超出数据范围，显示「无」
          lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#666;font-weight:700;">无</span></div>`);
          return;
        }
        // 找最近的数据点
        let nearest = sorted[0];
        let minDist = Math.abs(sorted[0].time - hoverTime);
        for (let j = 1; j < sorted.length; j++) {
          const dist = Math.abs(sorted[j].time - hoverTime);
          if (dist < minDist) { minDist = dist; nearest = sorted[j]; }
        }
        lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#fff;font-weight:700;">${nearest.speed.toFixed(1)}</span><span style="color:#a1a1aa;">${C.speedUnit === 'mph' ? 'MPH' : 'KM/H'}</span></div>`);
      });

      tooltip.innerHTML = `<div style="margin-bottom:6px;color:#fff;font-weight:700;letter-spacing:0.02em;">时间 ${hoverTime.toFixed(2)}s</div>` + lines.join('');
      tooltip.style.display = '';

      let tx = mouseX + 14;
      let ty = mouseY - 10;
      const cRect = canvas.parentElement.getBoundingClientRect();
      requestAnimationFrame(() => {
        const tRect = tooltip.getBoundingClientRect();
        if (tx + tRect.width > cRect.width) tx = mouseX - tRect.width - 14;
        if (ty < 0) ty = 4;
        tooltip.style.left = tx + 'px';
        tooltip.style.top = ty + 'px';
      });
      tooltip.style.left = tx + 'px';
      tooltip.style.top = ty + 'px';

      canvas.style.cursor = 'crosshair';
    } else {
      tooltip.style.display = 'none';
      crosshair.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseup', () => {
    isPanning = false;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    isPanning = false;
    tooltip.style.display = 'none';
    crosshair.style.display = 'none';
    canvas.style.cursor = 'default';
  });

  // 点击定位：将视频进度同步到点击位置
  canvas.addEventListener('click', e => {
    if (hasDragged) return; // 拖拽后不触发点击定位
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const p = canvas._chartParams;
    if (!p) return;

    if (mouseX < p.padding.left || mouseX > p.padding.left + p.chartW) return;

    const ratio = (mouseX - p.padding.left) / p.chartW;
    const clickTime = p.xRange.min + ratio * (p.xRange.max - p.xRange.min);

    // 找最长片段时长（与播放总时长/滑块映射一致）
    let totalDur = 0;
    const C = canvas._chartOpts.ctx || ssState;
    C.videos.forEach(v => {
      const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
      if (!videoEl) return;
      const dur = (parseFloat(videoEl.dataset.end) || 0) - (parseFloat(videoEl.dataset.start) || 0);
      if (dur > 0 && dur > totalDur) totalDur = dur;
    });
    if (totalDur <= 0) return;

    // clickTime 已是相对时间（从 0 开始），直接用
    const elapsed = clickTime;
    if (elapsed < 0 || elapsed > totalDur) return;

    // 更新滑块
    const slider = document.getElementById('ss-segSeekSlider');
    if (slider) slider.value = Math.round(Math.min(1, elapsed / totalDur) * 1000);
    const timeDisplay = document.getElementById('ss-segTimeDisplay');
    if (timeDisplay) timeDisplay.textContent = elapsed.toFixed(1) + 's';

    // seek 视频（点击定位是片段对比专属：CS 图表的 totalDur=0 会在上面提前 return）
    if (ssSyncEngine) {
      ssSyncEngine.seekTo(elapsed);
    } else {
      C.videos.forEach(v => {
        const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
        if (!videoEl) return;
        const startTime = parseFloat(videoEl.dataset.start) || 0;
        const endTime = parseFloat(videoEl.dataset.end) || videoEl.duration;
        videoEl.currentTime = Math.max(startTime, Math.min(startTime + elapsed, endTime));
      });
    }

    // 暂停播放
    if (ssState.segmentPlaying) {
      if (ssSyncEngine) ssSyncEngine.pause();
      ssState.segmentPlaying = false;
      const btn = document.getElementById('ssPlayBtn');
      if (btn) { setBtnLabel(btn, 'play', '播放'); btn.classList.remove('active-play'); }
    }
  });

  // ===== 触屏支持 =====
  let touchStartX, touchStartY;
  let touchHasDragged = false;

  canvas.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchHasDragged = false;
  }, { passive: true });

  canvas.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const touchX = touch.clientX - rect.left;
    const touchY = touch.clientY - rect.top;
    const p = canvas._chartParams;
    if (!p) return;

    const totalDx = touch.clientX - touchStartX;
    const totalDy = touch.clientY - touchStartY;
    if (Math.abs(totalDx) > 4 || Math.abs(totalDy) > 4) touchHasDragged = true;

    if (touchHasDragged) {
      // 触屏拖拽平移（同样使用当前画布的数据源）
      const dx = (touch.clientX - touchStartX) / p.chartW;
      const dy = (touch.clientY - touchStartY) / p.chartH;
      const Ct = canvas._chartOpts.ctx || ssState;
      Ct.chartPanX = (Ct.chartPanX || 0) + dx * 5;
      Ct.chartPanY = (Ct.chartPanY || 0) - dy * 5;
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      const redraw = canvas._chartOpts.redraw;
      if (redraw) redraw(); else ssDrawChart();
    } else {
      // 触屏悬浮提示
      const now = performance.now();
      if (now - lastTooltipUpdate < TOOLTIP_THROTTLE) return;
      lastTooltipUpdate = now;

      if (touchX >= p.padding.left && touchX <= p.padding.left + p.chartW &&
          touchY >= p.padding.top && touchY <= p.padding.top + p.chartH) {
        const ratio = (touchX - p.padding.left) / p.chartW;
        const hoverTime = p.xRange.min + ratio * (p.xRange.max - p.xRange.min);

        crosshair.style.display = '';
        crosshair.style.left = '0';
        crosshair.style.width = '1px';
        crosshair.style.transform = `translateX(${touchX}px)`;

        const lines = [];
        const colors = SS_SERIES_COLORS;
        const Ct = canvas._chartOpts.ctx || ssState;
        Ct.videos.forEach((v, i) => {
          const data = ssSeriesFor(v.id, Ct);
          if (!data || data.length === 0) return;
          const c = colors[i % colors.length];
          const valid = data.filter(d => d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0);
          if (valid.length === 0) {
            lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#666;font-weight:700;">未识别</span></div>`);
            return;
          }
          const sorted = [...valid].sort((a, b) => a.time - b.time);
          const firstT = sorted[0].time;
          const lastT = sorted[sorted.length - 1].time;
          if (hoverTime < firstT || hoverTime > lastT) {
            lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#666;font-weight:700;">无</span></div>`);
            return;
          }
          let nearest = sorted[0];
          let minDist = Math.abs(sorted[0].time - hoverTime);
          for (let j = 1; j < sorted.length; j++) {
            const dist = Math.abs(sorted[j].time - hoverTime);
            if (dist < minDist) { minDist = dist; nearest = sorted[j]; }
          }
lines.push(`<div style="display:flex;align-items:center;gap:7px;"><span style="width:8px;height:8px;border-radius:50%;background:${c};flex-shrink:0;display:inline-block;"></span><span style="color:#a1a1aa;">${escapeHTML(v.name)}</span><span style="color:#fff;font-weight:700;">${nearest.speed.toFixed(1)}</span><span style="color:#a1a1aa;">${Ct.speedUnit === 'mph' ? 'MPH' : 'KM/H'}</span></div>`);
        });

        tooltip.innerHTML = `<div style="margin-bottom:6px;color:#fff;font-weight:700;letter-spacing:0.02em;">时间 ${hoverTime.toFixed(2)}s</div>` + lines.join('');
        tooltip.style.display = '';

        let tx = touchX + 14;
        let ty = touchY - 10;
        const cRect = canvas.parentElement.getBoundingClientRect();
        requestAnimationFrame(() => {
          const tRect = tooltip.getBoundingClientRect();
          if (tx + tRect.width > cRect.width) tx = touchX - tRect.width - 14;
          if (ty < 0) ty = 4;
          tooltip.style.left = tx + 'px';
          tooltip.style.top = ty + 'px';
        });
        tooltip.style.left = tx + 'px';
        tooltip.style.top = ty + 'px';
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchend', e => {
    if (!touchHasDragged && touchStartX != null) {
      // 触屏点击定位（未拖拽）
      const rect = canvas.getBoundingClientRect();
      const touchX = touchStartX - rect.left;
      const p = canvas._chartParams;
      if (p && touchX >= p.padding.left && touchX <= p.padding.left + p.chartW) {
        const ratio = (touchX - p.padding.left) / p.chartW;
        const clickTime = p.xRange.min + ratio * (p.xRange.max - p.xRange.min);

        let totalDur = 0;
        const Ct = canvas._chartOpts.ctx || ssState;
        Ct.videos.forEach(v => {
          const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
          if (!videoEl) return;
          const dur = (parseFloat(videoEl.dataset.end) || 0) - (parseFloat(videoEl.dataset.start) || 0);
          if (dur > 0 && dur > totalDur) totalDur = dur;
        });
        if (totalDur > 0) {
          const elapsed = clickTime;
          if (elapsed >= 0 && elapsed <= totalDur) {
            const slider = document.getElementById('ss-segSeekSlider');
            if (slider) slider.value = Math.round(Math.min(1, elapsed / totalDur) * 1000);
            const timeDisplay = document.getElementById('ss-segTimeDisplay');
            if (timeDisplay) timeDisplay.textContent = elapsed.toFixed(1) + 's';
            if (ssSyncEngine) {
              ssSyncEngine.seekTo(elapsed);
            } else {
              Ct.videos.forEach(v => {
                const videoEl = document.getElementById(`ss-seg-video-el-${v.id}`);
                if (!videoEl) return;
                const startTime = parseFloat(videoEl.dataset.start) || 0;
                const endTime = parseFloat(videoEl.dataset.end) || videoEl.duration;
                videoEl.currentTime = Math.max(startTime, Math.min(startTime + elapsed, endTime));
              });
            }
            if (ssState.segmentPlaying) {
              if (ssSyncEngine) ssSyncEngine.pause();
              ssState.segmentPlaying = false;
              const btn = document.getElementById('ssPlayBtn');
              if (btn) { setBtnLabel(btn, 'play', '播放'); btn.classList.remove('active-play'); }
            }
          }
        }
      }
    }
    tooltip.style.display = 'none';
    crosshair.style.display = 'none';
    touchStartX = null;
  });
}

// ===== SpeedScope 计算统计数据 =====
function ssCalculateStats() {
  ssState.stats = {};

  ssState.videos.forEach(v => {
    const data = ssState.speedData[v.id];
    if (!data || data.length === 0) {
      ssState.stats[v.id] = { maxSpeed: 0, avgSpeed: 0, samples: 0 };
      return;
    }

    let maxSpeed = -Infinity;
    let totalSpeed = 0;
    data.forEach(d => {
      if (d.speed > maxSpeed) maxSpeed = d.speed;
      totalSpeed += d.speed;
    });

    ssState.stats[v.id] = {
      maxSpeed: maxSpeed,
      avgSpeed: totalSpeed / data.length,
      samples: data.length
    };
  });
}

// ===== SpeedScope 渲染统计面板 =====
function ssRenderStats() {
  const container = document.getElementById('ss-statsPanel');
  if (!container) return;

  const colors = SS_SERIES_COLORS;
  const unit = ssState.speedUnit === 'mph' ? 'MPH' : 'KM/H';

  container.innerHTML = ssState.videos.map((v, i) => {
    const stats = ssState.stats[v.id] || { maxSpeed: 0, avgSpeed: 0, samples: 0 };
    return `
      <div class="ss-stat-card" style="border-left: 4px solid ${colors[i % colors.length]}">
        <h4>${escapeHTML(v.name)}</h4>
        <div class="ss-stat-row">
          <span class="ss-stat-label">最高速度</span>
          <span class="ss-stat-value">${stats.maxSpeed.toFixed(1)} ${unit}</span>
        </div>
        <div class="ss-stat-row">
          <span class="ss-stat-label">平均速度</span>
          <span class="ss-stat-value">${stats.avgSpeed.toFixed(1)} ${unit}</span>
        </div>
        <div class="ss-stat-row">
          <span class="ss-stat-label">采样数</span>
          <span class="ss-stat-value">${stats.samples} 个点</span>
        </div>
      </div>
    `;
  }).join('');
}

// ===== 生成速度曲线（带进度条）=====
async function ssGenerateSpeedCurve() {
  const progressEl = document.getElementById('ssSpeedCurveProgress');
  const fillEl = document.getElementById('ssSpeedCurveFill');
  const labelEl = document.getElementById('ssSpeedCurveLabel');
  if (!progressEl || !fillEl || !labelEl) return;

  const genBtn = document.getElementById('ssGenSpeedCurveBtn');
  if (genBtn) { genBtn.classList.add('hidden'); genBtn.style.display = 'none'; }
  // 隐藏整个「扫描设置」框（单位 + 采样率），识别期间不再需要它
  const scanSettingsBox = document.getElementById('ssScanSettings');
  if (scanSettingsBox) { scanSettingsBox.classList.add('hidden'); scanSettingsBox.style.display = 'none'; }
  // 隐藏单位选择器 + 采样率滑块
  const unitInline = document.querySelector('.ss-unit-inline');
  if (unitInline) { unitInline.classList.add('hidden'); unitInline.style.display = 'none'; }
  const sampleInline = document.querySelector('.ss-sample-inline');
  if (sampleInline) { sampleInline.classList.add('hidden'); sampleInline.style.display = 'none'; }

  // 单调递增的进度更新器（只前进不后退，宽度平滑插值）
  let curveCur = 0;
  const curveSet = (pct, label) => {
    if (pct >= curveCur) {
      curveCur = pct;
      ssProgressTo(fillEl, pct);
    }
    if (label) labelEl.textContent = label;
  };

  // 显示进度条
  progressEl.classList.remove('hidden');
  progressEl.style.display = '';
  curveCur = 0;
  ssProgressTo(fillEl, 0, { reset: true });
  labelEl.textContent = '正在逐帧识别速度...';

  // 立即显示图表区域（扫描过程中实时更新曲线）
  const chartContainer = document.getElementById('ss-segmentChartContainer');
  if (chartContainer) { chartContainer.classList.remove('hidden'); chartContainer.style.display = ''; }

  // 扫描期间禁用导出按钮
  ssSetExportButtonsEnabled(false);

  try {
    await ssFullSpeedScan(fillEl, labelEl, 5, 80, curveSet);
    curveSet(80, '正在绘制图表...');

    // 扫描成功：立即显示导出区域（不依赖图表绘制是否成功）
    if (genBtn) genBtn.classList.add('hidden');
    const exportSection = document.getElementById('ssExportVideoSection');
    if (exportSection) { exportSection.classList.remove('hidden'); exportSection.style.display = ''; }
    ssRefreshExportUI();

    try { ssDrawChart(); } catch (chartErr) { console.warn('[SpeedScope] 图表绘制异常:', chartErr); }
    // 扫描完成后让 head 动画平滑滑到最右端
    if (_ssAnimHeadRaf !== null) {
      cancelAnimationFrame(_ssAnimHeadRaf);
      _ssAnimHeadRaf = null;
    }
    _ssAnimHeadTargetX = _ssAnimHeadCurrentX; // 锁定当前位置
    // 扫描完成后启用导出按钮
    ssSetExportButtonsEnabled(true);
    curveSet(100, '完成！');
    setTimeout(() => { progressEl.classList.add('hidden'); }, 1000);
  } catch (e) {
    console.error('[SpeedScope] 生成速度曲线失败:', e);
    labelEl.textContent = '生成失败: ' + e.message;
    ssProgressTo(fillEl, 0, { reset: true });
    // 失败时隐藏图表和导出，只保留错误文字
    if (chartContainer) { chartContainer.classList.add('hidden'); chartContainer.style.display = 'none'; }
    const exportSectionErr = document.getElementById('ssExportVideoSection');
    if (exportSectionErr) { exportSectionErr.classList.add('hidden'); exportSectionErr.style.display = 'none'; }
    // 失败时恢复「生成速度曲线」按钮和扫描设置，方便调整后重试
    if (genBtn) { genBtn.disabled = false; genBtn.classList.remove('hidden'); genBtn.style.display = ''; }
    if (scanSettingsBox) { scanSettingsBox.classList.remove('hidden'); scanSettingsBox.style.display = ''; }
    if (unitInline) { unitInline.classList.remove('hidden'); unitInline.style.display = ''; }
    if (sampleInline) { sampleInline.classList.remove('hidden'); sampleInline.style.display = ''; }
    ssSetExportButtonsEnabled(false);
  }
}

// ===== SpeedScope OCR 纠错面板 =====
let _ssOcrCorrectVisible = false;
let _ssOcrCorrectTab = 'speed'; // 'speed' | 'timer'

function ssSetOcrCorrectTab(tab) {
  if (tab !== 'speed' && tab !== 'timer') return;
  _ssOcrCorrectTab = tab;
  document.querySelectorAll('.ss-ocr-correct-tabs .bitrate-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  ssRenderOcrCorrectTable();
}

function ssToggleOcrCorrectPanel() {
  const panel = document.getElementById('ssOcrCorrectPanel');
  if (!panel) return;
  _ssOcrCorrectVisible = !_ssOcrCorrectVisible;
  if (_ssOcrCorrectVisible) {
    ssPopulateOcrCorrectVideoSelect();
    ssRenderOcrCorrectTable();
    panel.classList.remove('hidden');
    panel.style.display = '';
    ssInitOcrCorrectDrag(); // 首次显示时绑定拖拽
  } else {
    panel.classList.add('hidden');
    panel.style.display = 'none';
  }
  // 面板展开/收起后父容器宽度变化，延迟重绘图表让 canvas 跟随宽度
  requestAnimationFrame(() => {
    try { ssDrawChart({ filterZeroSpeed: true }); } catch (_) {}
  });
}

// OCR纠错面板拖拽：抓住 header 移动整个面板（基于 fixed 定位）
function ssInitOcrCorrectDrag() {
  const panel = document.getElementById('ssOcrCorrectPanel');
  const handle = document.getElementById('ssOcrCorrectDragHandle');
  if (!panel || !handle) return;
  if (handle._dragBound) return;
  handle._dragBound = true;

  let dragging = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;
  const onDown = (e) => {
    // 只允许鼠标 / 触屏拖拽，忽略点击关闭按钮等子元素
    if (e.target.closest('button')) return;
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX;
    startY = pt.clientY;
    const rect = panel.getBoundingClientRect();
    // 把 right/top 转为 left/top，避免拖拽时位置跳变
    panel.style.left = rect.left + 'px';
    panel.style.top = rect.top + 'px';
    panel.style.right = 'auto';
    origLeft = rect.left;
    origTop = rect.top;
    e.preventDefault();
  };
  const onMove = (e) => {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - startX;
    const dy = pt.clientY - startY;
    let nl = origLeft + dx;
    let nt = origTop + dy;
    // 限制在视口内
    const w = panel.offsetWidth, h = panel.offsetHeight;
    nl = Math.max(0, Math.min(window.innerWidth - w, nl));
    nt = Math.max(0, Math.min(window.innerHeight - h, nt));
    panel.style.left = nl + 'px';
    panel.style.top = nt + 'px';
  };
  const onUp = () => { dragging = false; };
  handle.addEventListener('mousedown', onDown);
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  handle.addEventListener('touchstart', onDown, { passive: false });
  document.addEventListener('touchmove', onMove, { passive: false });
  document.addEventListener('touchend', onUp);
}

function ssPopulateOcrCorrectVideoSelect() {
  const sel = document.getElementById('ssOcrCorrectVideoSelect');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = '';
  ssState.videos.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.name;
    sel.appendChild(opt);
  });
  if (prev && ssState.videos.some(v => v.id === prev)) sel.value = prev;
}

function ssRenderOcrCorrectTable() {
  const sel = document.getElementById('ssOcrCorrectVideoSelect');
  const tableDiv = document.getElementById('ssOcrCorrectTable');
  if (!sel || !tableDiv) return;
  // 防御：下拉为空时先填充一次
  if (sel.options.length === 0) ssPopulateOcrCorrectVideoSelect();
  const videoId = sel.value;
  const data = ssState.speedData[videoId] || [];
  if (data.length === 0) {
    tableDiv.innerHTML = '<div style="color:#666;text-align:center;padding:30px 20px;">暂无数据</div>';
    return;
  }

  // ===== 计时器纠错表 =====
  if (_ssOcrCorrectTab === 'timer') {
    let html = `<table class="ss-ocr-correct-table">
      <colgroup>
        <col style="width:50px">
        <col style="width:120px">
        <col style="width:80px">
        <col style="width:70px">
      </colgroup>
      <thead><tr>
        <th>时间点</th>
        <th>计时器图像</th>
        <th>识别结果</th>
        <th>纠正（秒）</th>
      </tr></thead><tbody>`;
    data.forEach((d, idx) => {
      const isCorrected = d.userCorrectedTimer === true;
      const isFailed = d.timerVal === null || d.timerVal === undefined;
      const origTimer = d.originalTimerVal !== undefined ? d.originalTimerVal : d.timerVal;
      const correctionVal = isCorrected ? (d.timerVal != null ? d.timerVal.toFixed(3) : '') : '';
      const thumb = d.timerThumb || '';
      const ocrText = isFailed ? '<span class="ocr-failed">未识别</span>' : `<span class="ocr-value">${origTimer.toFixed(3)}s</span>`;
      const placeholder = isFailed ? '请输入秒数' : (origTimer != null ? origTimer.toFixed(3) : '');
      html += `<tr class="${isCorrected ? 'corrected' : ''} ${isFailed ? 'ocr-failed-row' : ''}">
        <td class="cell-time">${d.time.toFixed(2)}s</td>
        <td class="cell-thumb">${thumb ? `<img src="${thumb}" alt="timer" loading="lazy">` : '<span class="no-img">无图</span>'}</td>
        <td class="cell-ocr">${ocrText}</td>
        <td class="cell-correct">
          <input type="number" step="0.001" data-vid="${videoId}" data-idx="${idx}" data-kind="timer" class="ss-ocr-correct-input"
                 value="${correctionVal}" placeholder="${placeholder}"
                 onchange="ssOcrCorrectUpdate(this)" onclick="event.stopPropagation()">
        </td>
      </tr>`;
    });
    html += '</tbody></table>';
    tableDiv.innerHTML = html;
    return;
  }

  // ===== 速度纠错表 =====
  const unit = ssState.speedUnit === 'mph' ? 'MPH' : 'KM/H';
  let html = `<table class="ss-ocr-correct-table">
    <colgroup>
      <col style="width:50px">
      <col style="width:120px">
      <col style="width:70px">
      <col style="width:70px">
    </colgroup>
    <thead><tr>
      <th>时间</th>
      <th>速度表图像</th>
      <th>识别结果</th>
      <th>纠正</th>
    </tr></thead><tbody>`;
  data.forEach((d, idx) => {
    const isCorrected = d.userCorrected === true;
    const isFailed = d.ocrFailed === true || d.speed === null;
    const origSpeed = d.originalSpeed !== undefined ? d.originalSpeed : d.speed;
    const correctionVal = isCorrected ? (d.speed != null ? d.speed.toFixed(1) : '') : '';
    const thumb = d.speedThumb || '';
    const ocrText = isFailed ? '<span class="ocr-failed">未识别</span>' : `<span class="ocr-value">${origSpeed.toFixed(1)}</span><span class="ocr-unit">${unit}</span>`;
    const placeholder = isFailed ? '请输入速度值' : (origSpeed != null ? origSpeed.toFixed(1) : '');
    html += `<tr class="${isCorrected ? 'corrected' : ''} ${isFailed ? 'ocr-failed-row' : ''}">
      <td class="cell-time">${d.time.toFixed(2)}s</td>
      <td class="cell-thumb">${thumb ? `<img src="${thumb}" alt="speed" loading="lazy">` : '<span class="no-img">无图</span>'}</td>
      <td class="cell-ocr">${ocrText}</td>
      <td class="cell-correct">
        <input type="number" step="any" data-vid="${videoId}" data-idx="${idx}" data-kind="speed" class="ss-ocr-correct-input"
               value="${correctionVal}" placeholder="${placeholder}"
               onchange="ssOcrCorrectUpdate(this)" onclick="event.stopPropagation()">
      </td>
    </tr>`;
  });
  html += '</tbody></table>';
  tableDiv.innerHTML = html;
}

function ssOcrCorrectUpdate(input) {
  const videoId = input.dataset.vid;
  const idx = parseInt(input.dataset.idx);
  const kind = input.dataset.kind === 'timer' ? 'timer' : 'speed';
  const data = ssState.speedData[videoId];
  if (!data || !data[idx]) return;

  // ===== 计时器纠错 =====
  if (kind === 'timer') {
    const d = data[idx];
    // 首次纠错时记录原始 OCR 值
    if (d.originalTimerVal === undefined) {
      d.originalTimerVal = d.timerVal;
    }
    const rawInput = input.value.trim();
    const framesArr = ssState.scanResults[videoId] && ssState.scanResults[videoId].frames;
    if (rawInput === '') {
      // 输入框为空 → 回退到 OCR 原值，标记为未纠正
      d.timerVal = d.originalTimerVal !== undefined ? d.originalTimerVal : d.timerVal;
      d.timerText = d.timerVal != null ? d.timerVal.toFixed(3) : '';
      delete d.userCorrectedTimer;
      if (framesArr && framesArr[idx]) {
        framesArr[idx].timerVal = d.timerVal;
        framesArr[idx].timerText = d.timerText;
        delete framesArr[idx].userCorrectedTimer;
      }
    } else {
      const newVal = parseFloat(rawInput);
      if (!isFinite(newVal)) return;
      d.timerVal = newVal;
      d.timerText = newVal.toFixed(3);
      d.userCorrectedTimer = true;
      if (framesArr && framesArr[idx]) {
        framesArr[idx].timerVal = newVal;
        framesArr[idx].timerText = newVal.toFixed(3);
        framesArr[idx].userCorrectedTimer = true;
      }
    }
    ssRenderOcrCorrectTable();
    return;
  }

  // ===== 速度纠错 =====
  // 首次纠错时记录原始 OCR 值
  if (data[idx].originalSpeed === undefined) {
    data[idx].originalSpeed = data[idx].speed;
  }
  const rawInput = input.value.trim();
  // 输入框为空 → 回退到 OCR 原值，标记为未纠正
  if (rawInput === '') {
    const origSpeed = data[idx].originalSpeed !== undefined ? data[idx].originalSpeed : data[idx].speed;
    data[idx].speed = origSpeed; // 可能是 null（OCR 未识别）
    delete data[idx].userCorrected;
    delete data[idx].ocrFailed;
    if (ssState.scanResults[videoId] && ssState.scanResults[videoId].frames) {
      ssState.scanResults[videoId].frames[idx].speed = origSpeed;
      delete ssState.scanResults[videoId].frames[idx].userCorrected;
      delete ssState.scanResults[videoId].frames[idx].ocrFailed;
    }
  } else {
    const newVal = parseFloat(rawInput);
    if (!isFinite(newVal)) return;
    data[idx].speed = newVal;
    data[idx].userCorrected = true;
    if (ssState.scanResults[videoId] && ssState.scanResults[videoId].frames) {
      ssState.scanResults[videoId].frames[idx].speed = newVal;
      ssState.scanResults[videoId].frames[idx].userCorrected = true;
    }
  }
  try { ssDrawChart({ filterZeroSpeed: true }); } catch (_) {}
  ssRenderOcrCorrectTable();
}

function ssOcrCorrectReset(videoId, idx) {
  // 已废弃：清空纠正输入框即可恢复 OCR 原值
}

// ===== SpeedScope 导出CSV =====
function ssCell(v) {
  if (v === null || v === undefined || v === '') return '';
  const str = String(v);
  return /[",\n\r]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str;
}

function ssGameTimeText(sec) {
  if (typeof sec !== 'number' || !isFinite(sec) || sec < 0) return '';
  // 先四舍五入总毫秒再拆分，避免 1.9996 被拆成 00:01.1000（非法格式）
  const totalMs = Math.round(sec * 1000);
  const m = Math.floor(totalMs / 60000);
  const secPart = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return String(m).padStart(2, '0') + ':' + String(secPart).padStart(2, '0') + '.' + String(ms).padStart(3, '0');
}

function ssToKmh(v, ctx) {
  const C = ctx || ssState;
  if (typeof v !== 'number' || !isFinite(v)) return '';
  return Number((v * (C.speedUnit === 'mph' ? 1.609344 : 1)).toFixed(3));
}

function ssExportCSV(opts = {}) {
  // C：数据源上下文（默认片段对比；同帧对比传入自己的 videos/speedData）
  const C = opts.ctx || ssState;
  const headers = ['序号', '导出偏好', '局内时间', '局内时间秒', '速度_kmh',
    'OCR原始时间', 'OCR原始时间秒', 'OCR原始速度_kmh',
    '修正后时间', '修正后时间秒', '修正后速度_kmh',
    '视频位置秒', '采集方式', '手动真值锁定', 'OCR置信度',
    '时间已修正', '速度已修正', '速度修正原因'];
  const lines = [headers.map(ssCell).join(',')];
  let index = 0;

  C.videos.forEach(v => {
    const data = C.speedData[v.id];
    if (!data) return;
    data.forEach(d => {
      if (d.speed == null || !isFinite(d.speed)) return;
      index += 1;
      const t = d.time;
      const rawTimer = (d.originalTimerVal !== undefined && d.originalTimerVal !== null)
        ? d.originalTimerVal : d.timerVal;
      const curTimer = d.timerVal;
      const rawSpeed = (d.originalSpeed !== undefined && d.originalSpeed !== null)
        ? d.originalSpeed : d.speed;
      const curSpeed = (C.speedMode === 'real' ? ssDashToReal(d.speed, C) : d.speed);
      const fields = [
        index,
        '修正后数据',
        ssGameTimeText(t),
        Number(t.toFixed(3)),
        ssToKmh(curSpeed, C),
        ssGameTimeText(rawTimer),
        (typeof rawTimer === 'number' && isFinite(rawTimer)) ? Number(rawTimer.toFixed(3)) : '',
        ssToKmh(rawSpeed, C),
        ssGameTimeText(curTimer),
        (typeof curTimer === 'number' && isFinite(curTimer)) ? Number(curTimer.toFixed(3)) : '',
        ssToKmh(curSpeed, C),
        (typeof d.rawTime === 'number' && isFinite(d.rawTime)) ? Number(d.rawTime.toFixed(3)) : '',
        'OCR',
        d.userCorrected || d.userCorrectedTimer ? '是' : '否',
        '',
        d.userCorrectedTimer ? '是' : '否',
        d.userCorrected ? '是' : '否',
        '',
      ];
      lines.push(fields.map(ssCell).join(','));
    });
  });

  const csv = lines.join('\n') + '\n';
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = opts.fileName || `speedscope_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ===== SpeedScope 导出PNG =====
function ssExportPNG(opts = {}) {
  const canvas = document.getElementById(opts.canvasId || 'ss-speedChart');
  if (!canvas) return;

  const link = document.createElement('a');
  link.download = opts.fileName || `speedscope_${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ===== SpeedScope 导出图表（SVG 格式，可在矢量编辑器中打开）=====
function ssExportChart(opts = {}) {
  const C = opts.ctx || ssState;
  const canvas = document.getElementById(opts.canvasId || 'ss-speedChart');
  if (!canvas) return;
  const w = canvas.width, h = canvas.height;
  // 从 canvas 提取每条曲线的路径数据，重新渲染为 SVG
  const colors = SS_SERIES_COLORS;
  const unit = C.speedUnit === 'mph' ? 'MPH' : 'KM/H';
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
  svg += `<rect width="${w}" height="${h}" fill="#0a0a0a"/>`;
  svg += `<style>.axis{stroke:#444;stroke-width:1;fill:none}.grid{stroke:#222;stroke-width:0.5;fill:none}.label{fill:#888;font:11px monospace}.title{fill:#fff;font:13px sans-serif}</style>`;
  // 重新计算坐标
  const allData = [];
  C.videos.forEach(v => {
    const data = (ssSeriesFor(v.id, C) || []).filter(d => d && typeof d.speed === 'number' && isFinite(d.speed) && d.speed > 0);
    if (data.length > 0) allData.push({ video: v, data: [...data].sort((a, b) => a.time - b.time) });
  });
  if (allData.length === 0) { showAlert('提示', '无可导出的数据'); return; }
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  allData.forEach(d => d.data.forEach(p => {
    if (p.time < xMin) xMin = p.time;
    if (p.time > xMax) xMax = p.time;
    if (p.speed < yMin) yMin = p.speed;
    if (p.speed > yMax) yMax = p.speed;
  }));
  yMin = 0; yMax = ssSpeedAxisMax(C);   // 与页面图表一致：虚速/真实速度都固定 0–600（mph 375）
  const padL = 60, padR = 20, padT = 30, padB = 40;
  const cw = w - padL - padR, ch = h - padT - padB;
  const toX = t => padL + ((t - xMin) / Math.max(1, xMax - xMin)) * cw;
  const toY = s => padT + ch - ((s - yMin) / Math.max(1, yMax - yMin)) * ch;
  // 网格 + 轴（用 ssCalcGridStep 匹配网页刻度间距）
  svg += `<rect class="grid" x="${padL}" y="${padT}" width="${cw}" height="${ch}"/>`;
  // Y轴刻度
  const yStep = ssCalcGridStep(yMax - yMin, 6);
  const yStart = Math.ceil(yMin / yStep) * yStep;
  for (let s = yStart; s <= yMax; s += yStep) {
    const yp = toY(s);
    svg += `<line class="grid" x1="${padL}" y1="${yp}" x2="${padL + cw}" y2="${yp}"/>`;
    svg += `<text class="label" x="${padL - 6}" y="${yp + 3}" text-anchor="end">${s.toFixed(yStep < 1 ? 1 : 0)}</text>`;
  }
  // X轴刻度
  const xStep = ssCalcGridStep(xMax - xMin, 8);
  const xStartT = Math.ceil(xMin / xStep) * xStep;
  for (let t = xStartT; t <= xMax; t += xStep) {
    const xp = toX(t);
    svg += `<line class="grid" x1="${xp}" y1="${padT}" x2="${xp}" y2="${padT + ch}"/>`;
    svg += `<text class="label" x="${xp}" y="${padT + ch + 14}" text-anchor="middle">${t.toFixed(xStep < 1 ? 1 : 0)}s</text>`;
  }
  svg += `<text class="title" x="${w / 2}" y="18" text-anchor="middle">${C.speedMode === 'real' ? 'REAL SPEED' : 'SPEED'} (${unit})</text>`;
  // 图例：按名称长度动态计算间距，防止重叠
  let legendX = padL;
  allData.forEach((d, i) => {
    const c = colors[i % colors.length];
    // 与画布渲染同源：单调三次插值，导出的图表不再呈锯齿
    const pts = [...d.data].sort((a, b) => a.time - b.time).map(p => ({ x: toX(p.time), y: toY(p.speed) }));
    const path = ssMonotoneSvgPath(pts);
    svg += `<path d="${path}" stroke="${c}" stroke-width="2" fill="none"/>`;
    // 图例：色块 + 文字，按实际名称宽度排列
    const name = d.video.name || ('视频' + (i + 1));
    const nameWidth = name.length * 7 + 14;
    svg += `<rect x="${legendX}" y="${h - 14}" width="10" height="10" fill="${c}"/>`;
    svg += `<text class="label" x="${legendX + 14}" y="${h - 5}">${escapeHTML(name)}</text>`;
    legendX += nameWidth + 10;
  });
  svg += `</svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = opts.fileName || `speedscope_${new Date().toISOString().slice(0, 10)}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ===== 启用/禁用图表导出按钮 =====
function ssSetExportButtonsEnabled(enabled) {
  const ids = ['ssExportTableBtn', 'ssExportChartBtn', 'ssExportImageBtn'];
  ids.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = !enabled;
  });
}

// ===== SpeedScope 导出视频（原生优先，网页端走 WebCodecs）=====

// 初始化导出滑块事件（页面加载后调用）
function ssInitExportSliders() {
  const RESOPTIONS = [480, 720, 1080, 1440, 2160];
  const FPSOPTIONS = [25, 30, 60, 90, 120];

  const resSlider = document.getElementById('ssExportRes');
  const fpsSlider = document.getElementById('ssExportFps');
  const resVal = document.getElementById('ssExportResVal');
  const fpsVal = document.getElementById('ssExportFpsVal');
  const formatSel = document.getElementById('ssExportFormat');

  // 用 _handler 标记，确保重复调用时不重复绑定（和同帧对比一致）
  if (resSlider && resVal) {
    if (resSlider._handler) resSlider.removeEventListener('input', resSlider._handler);
    resSlider._handler = () => {
      resVal.textContent = RESOPTIONS[resSlider.value] + 'p';
    };
    resSlider.addEventListener('input', resSlider._handler);
    resVal.textContent = RESOPTIONS[resSlider.value] + 'p';
  }
  if (fpsSlider && fpsVal) {
    if (fpsSlider._handler) fpsSlider.removeEventListener('input', fpsSlider._handler);
    fpsSlider._handler = () => {
      fpsVal.textContent = FPSOPTIONS[fpsSlider.value] + 'fps';
    };
    fpsSlider.addEventListener('input', fpsSlider._handler);
    fpsVal.textContent = FPSOPTIONS[fpsSlider.value] + 'fps';
  }
  // 格式下拉框（之前漏了事件绑定，现在加上）
  if (formatSel && !formatSel._bound) {
    formatSel._bound = true;
    // 标记当前选中状态（用于 UI 反馈，这里只是确保事件不丢失）
    formatSel.addEventListener('change', () => {
      console.log('[ssExport] 格式切换为:', formatSel.value);
    });
  }

  // 码率按钮（事件委托，兼容多次调用）
  const bitrateBtns = document.getElementById('ssBitrateBtns');
  if (bitrateBtns && !bitrateBtns._handler) {
    bitrateBtns._handler = (e) => {
      const btn = e.target.closest('.bitrate-btn');
      if (!btn) return;
      bitrateBtns.querySelectorAll('.bitrate-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    };
    bitrateBtns.addEventListener('click', bitrateBtns._handler);
  }

  // 预设 / 高级折叠 / 预估（只初始化一次，扫描完成后用真实时长刷新）
  if (!window.__ssExportCtl) {
    window.__ssExportCtl = initExportControls({
      resId: 'ssExportRes', fpsId: 'ssExportFps',
      resValId: 'ssExportResVal', fpsValId: 'ssExportFpsVal',
      bitrateId: 'ssBitrateBtns', presetsId: 'ssExportPresets', estimateId: 'ssExportEstimate',
      durationSec: 0,
    });
  }
}

// ===== 片段对比：导出 UI 与多视频合成导出 =====
let _ssLastExportPath = null;
let _ssExportUIBound = false;
// 同帧对比：最近一次原生导出路径（供"打开所在文件夹/发布到下载"复用）
let _csLastExportPath = null;

// 导出区刷新：布局缩略图 + 顺序列表（仅统计已完成片段扫描的视频）
function ssRefreshExportUI() {
  const scanned = ssState.videos.filter(v => {
    const r = ssState.scanResults[v.id];
    return r && r.startTime != null && r.endTime != null;
  });
  const grid = document.getElementById('ssExportLayoutGrid');
  const list = document.getElementById('ssExportOrderList');

  // 用真实片段时长刷新导出预估
  if (window.__ssExportCtl) {
    const durs = scanned.map(v => ssState.scanResults[v.id].endTime - ssState.scanResults[v.id].startTime);
    window.__ssExportCtl.refresh(durs.length ? Math.max(...durs) : 0);
  }

  if (!grid || !list) return;

  if (scanned.length < 2) {
    grid.innerHTML = '<div style="color:#888;font-size:12px;padding:8px 2px;">完成至少两个视频的片段扫描后可选择布局</div>';
    list.innerHTML = '';
    return;
  }

  // 布局缩略图（复用同帧对比的 SVG 生成器），重绑为片段对比自己的选择逻辑
  grid.innerHTML = generateLayoutThumbnails(scanned.length);
  grid.querySelectorAll('.layout-thumb').forEach(el => {
    el.onclick = () => ssSelectLayout(el.dataset.layout);
  });
  let sel = ssState.exportLayout || 'vertical';
  if (!grid.querySelector(`.layout-thumb[data-layout="${sel}"]`)) sel = 'vertical';
  ssSelectLayout(sel);

  // 顺序列表
  list.innerHTML = scanned.map((v, i) => `
    <div class="export-order-item" data-vid="${v.id}">
      <span class="drag-handle">⣿</span>
      <span class="order-name">${escapeHTML(v.name)}</span>
      <span class="order-num">#${i + 1}</span>
    </div>`).join('');
  ssInitOrderDrag();

  // 参数变化 → 提示可重新导出（幂等绑定一次）
  if (!_ssExportUIBound) {
    _ssExportUIBound = true;
    ['ssExportRes', 'ssExportFps'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => ssMarkExportDirty());
    });
    document.querySelectorAll('#ssBitrateBtns .bitrate-btn').forEach(btn => {
      btn.addEventListener('click', () => setTimeout(ssMarkExportDirty, 0));
    });
  }
}

function ssSelectLayout(layoutId) {
  const grid = document.getElementById('ssExportLayoutGrid');
  if (!grid) return;
  grid.querySelectorAll('.layout-thumb').forEach(el => el.classList.remove('selected'));
  const el = grid.querySelector(`.layout-thumb[data-layout="${layoutId}"]`);
  if (el) el.classList.add('selected');
  ssState.exportLayout = layoutId;
  ssMarkExportDirty();
}

// 拖拽排序：Pointer Events 实现（与同帧对比共用 attachPointerOrderDrag）
// 仅重排 DOM（data-vid 稳定），不影响对比页展示顺序
function ssInitOrderDrag() {
  const list = document.getElementById('ssExportOrderList');
  if (!list) return;
  attachPointerOrderDrag(list, () => {
    // 落定后重新编号（顺序由 DOM data-vid 表达，导出时按 DOM 读取）
    list.querySelectorAll('.export-order-item .order-num').forEach((num, i) => {
      num.textContent = '#' + (i + 1);
    });
    ssMarkExportDirty();
  });
}

// 按 UI 顺序取已扫描视频
function ssGetExportVideos() {
  const scanned = ssState.videos.filter(v => {
    const r = ssState.scanResults[v.id];
    return r && r.startTime != null && r.endTime != null;
  });
  const list = document.getElementById('ssExportOrderList');
  if (!list) return scanned;
  const ids = Array.from(list.querySelectorAll('.export-order-item')).map(el => el.dataset.vid);
  if (ids.length === 0) return scanned;
  return ids.map(id => scanned.find(v => v.id === id)).filter(Boolean);
}

// 导出完成卡片（统一风格，替代内联小字 + 手动按钮）
// opts: { actions: [{ label, onclick }], note: '已保存到相册...' }
function exportDoneCard(res, opts) {
  opts = opts || {};
  const size = (res.size / 1048576).toFixed(1);
  const elapsed = ((res.elapsedMs || 0) / 1000).toFixed(1);
  const actions = (opts.actions || []).map(a =>
    `<button class="btn btn-secondary" onclick="${a.onclick}">${a.label}</button>`).join('');
  const note = opts.note
    ? `<div class="export-done-meta"><span>${opts.note}</span></div>` : '';
  // 编码路径徽章：显示具体编码器（QSV/NVENC/AMF/MediaCodec/libx264），title 保留完整引擎串便于排障
  const engine = opts.engine || (res && res.engine) || '';
  const isHw = engine.includes('MediaCodec') || /qsv|nvenc|amf|硬编/.test(engine);
  const engineShort = (() => {
    if (!engine) return '';
    if (/qsv/i.test(engine)) return `${icon('bolt')} QSV`;
    if (/nvenc/i.test(engine)) return `${icon('bolt')} NVENC`;
    if (/amf/i.test(engine)) return `${icon('bolt')} AMF`;
    if (/MediaCodec/i.test(engine)) return `${icon('bolt')} MediaCodec`;
    if (/libx264|软编/i.test(engine)) return `${icon('cpu')} libx264`;
    return isHw ? `${icon('bolt')} 硬编` : `${icon('cpu')} 软编`;
  })();
  const engineBadge = engine
    ? `<span class="export-engine-badge" data-engine="${isHw ? 'hw' : 'sw'}" title="${engine}">${engineShort}</span>`
    : '';
  // 成片亮度自检：原生端回传 avgLuma，过低说明硬解很可能输出了黑帧（GL 管线的已知风险）
  const luma = (res && typeof res.avgLuma === 'number' && isFinite(res.avgLuma)) ? res.avgLuma : null;
  const lumaWarn = (luma !== null && luma < EXPORT_LUMA_WARN_THRESHOLD)
    ? `<div class="export-done-meta"><span>${icon('alert')} 成片平均亮度仅 ${Math.round(luma)}/255，画面可能异常（硬解出黑帧），建议重试或降低分辨率后导出</span></div>`
    : '';
  return `
    <div class="export-done-title">${icon('check')} 导出完成</div>
    <div class="export-done-meta">
      <span>${size} MB</span><span>耗时 ${elapsed}s</span><span>${res.width}×${res.height}</span>${engineBadge}
    </div>
    <div class="export-done-path">${icon('folder')} ${res.path}</div>
    ${note}
    ${lumaWarn}
    ${actions ? `<div class="export-done-actions">${actions}</div>` : ''}
  `;
}

// 参数修改提示（保留上次成功结果的同时提示可重新导出）
function ssMarkExportDirty() {
  const p = document.getElementById('ssExportVideoProgress');
  if (!p || p.dataset.state !== 'done') return;
  let hint = document.getElementById('ssExportDirtyHint');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'ssExportDirtyHint';
    hint.className = 'export-dirty-hint';
    p.appendChild(hint);
  }
  hint.innerHTML = icon('settings') + ' 参数已修改，点击「重新导出」生成新文件';
}

async function ssRevealExportFile() {
  if (!_ssLastExportPath || !(window.__TAURI__ && window.__TAURI__.core)) return;
  try { await window.__TAURI__.core.invoke('reveal_in_explorer', { path: _ssLastExportPath }); } catch (_) {}
}

// ===== 安卓原生桥（NativeBridge）：导出走内置 ffmpeg，OCR 统一网页端 WASM =====
const ssNB = window.NativeBridge;
const ssNBOk = !!(ssNB && typeof ssNB.version === 'function' && /^phase[23]/.test(String(ssNB.version())));
csLog('bridge', `检测 NativeBridge=${!!ssNB} 可用=${ssNBOk} version=${ssNB ? String(ssNB.version()) : '无'}`);
csLog('bridge', `Tauri=${!!(window.__TAURI__ && window.__TAURI__.core)} UA=${navigator.userAgent.slice(0, 120)}`);
let ssNativeExportSeq = 0;
window.__onNativeExport = function (payload) {
  if (typeof window.__onNativeExportOnce === 'function') window.__onNativeExportOnce(payload);
};
async function ssPublishExportToDownloads() {
  if (!(ssNBOk && _ssLastExportPath)) return;
  try {
    const pub = String(window.NativeBridge.publishToDownloads(_ssLastExportPath) || '');
    showAlert(pub ? '已保存' : '提示', pub ? `已保存到系统下载目录：${pub}` : '当前系统不支持自动发布到下载');
  } catch (e) {
    showAlert('保存失败', e.message || String(e));
  }
}

// 片段对比：用系统播放器打开导出的视频（安卓）
function ssOpenExportVideo() {
  if (!(ssNBOk && _ssLastExportPath)) return;
  try {
    const ok = window.NativeBridge.openVideo(_ssLastExportPath) === true;
    if (!ok) showAlert('提示', '无法直接打开，请到相册 Movies/ChronoSync 查看');
  } catch (e) {
    showAlert('提示', '无法打开视频：' + (e.message || e));
  }
}

// OCR 单次推理超时：正常一次 predict 数十~数百 ms，超时视为底层挂死（WebGPU device 挂起 / worker 卡死）。
// 三层自愈：①worker 单实例超时→终止重建；②累计超时→弃池回退主线程；③主线程连续超时→强制降级 wasm 重建。
const OCR_PREDICT_TIMEOUT_MS = 25000;
let ssOcrTimeoutStreak = 0;
function ssWithTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(label + '超时(' + Math.round(ms / 1000) + 's，已跳过该帧)')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

async function ssPredictCanvas(canvas, timeoutMs) {
  const to = timeoutMs || OCR_PREDICT_TIMEOUT_MS;
  let timedOutHandle = null, timedOutId = null;
  try {
    // Worker 池：挑当前待处理最少的实例（并行度由 OCR_CONCURRENCY 与池大小对齐）
    if (ssPPOCR.mode === 'worker' && ssPPOCR.workers.length > 0) {
      const handle = ssPPOCR.workers.reduce((a, b) => (b.pending.size < a.pending.size ? b : a));
      const bitmap = await createImageBitmap(canvas);
      const id = handle.nextId++;
      timedOutHandle = handle; timedOutId = id;
      const results = await ssWithTimeout(new Promise((resolve, reject) => {
        handle.pending.set(id, { resolve, reject });
        handle.w.postMessage({ type: 'predict', id, bitmap }, [bitmap]);
      }), to, 'OCR worker 推理');
      ssOcrTimeoutStreak = 0;
      return results;
    }
    const r = await ssWithTimeout(ssPPOCR.ocrInstance.predict(canvas), to, 'OCR 推理');
    ssOcrTimeoutStreak = 0;
    return r;
  } catch (e) {
    const isTimeout = e && /超时/.test(String(e.message || e));
    if (!isTimeout) throw e;
    ssOcrTimeoutStreak++;
    console.warn(`[PP-OCR] 推理超时（累计 ${ssOcrTimeoutStreak}），mode=${ssPPOCR.mode}`);

    // ① worker 单实例挂死：先精确清理超时任务的 pending 条目（避免陈旧条目让 pending.size 虚高、
    // 误导后续调度），再终止并原地重建，挂在该实例上的任务全部放行（跳帧）
    if (timedOutHandle && timedOutId !== null) {
      timedOutHandle.pending.delete(timedOutId);
    }
    if (ssPPOCR.mode === 'worker' && ssPPOCR.workers.length > 0) {
      const handle = timedOutHandle || ssPPOCR.workers.reduce((a, b) => (b.pending.size < a.pending.size ? b : a));
      try { handle.w.terminate(); } catch (_) {}
      for (const [, p] of handle.pending) { try { p.reject(new Error('OCR worker 已重启')); } catch (_) {} }
      handle.pending.clear();
      const idx = ssPPOCR.workers.indexOf(handle);
      ssPPOCR.workers = ssPPOCR.workers.filter(h => h !== handle);
      ssSpawnOcrWorker(ssPPOCR.lastOptions).then(h => {
        if (idx >= 0 && idx <= ssPPOCR.workers.length) ssPPOCR.workers.splice(idx, 0, h);
        else ssPPOCR.workers.push(h);
        console.log('[PP-OCR] worker 实例已重建');
      }).catch(err => console.warn('[PP-OCR] worker 重建失败:', err && err.message || err));
    }

    // ② 连续超时达到阈值：整个池/实例弃用，强制降级 wasm 重建（一次性）
    const threshold = ssPPOCR.mode === 'worker' ? 4 : 2;
    if (ssOcrTimeoutStreak >= threshold && !ssPPOCR.forcedWasm) {
      ssPPOCR.forcedWasm = true;
      console.warn('[PP-OCR] 连续推理超时，强制降级重建（backend=wasm）');
      try { for (const h of ssPPOCR.workers) h.w.terminate(); } catch (_) {}
      try { await ssPPOCR.ocrInstance?.release?.(); } catch (_) {}
      ssPPOCR.workers = [];
      ssPPOCR.ocrInstance = null;
      ssPPOCR.ready = false;
      ssPPOCR.mode = '';
      ssPPOCR.initPromise = null;
      const wasmOptions = Object.assign({}, ssPPOCR.lastOptions, {
        ortOptions: { backend: 'wasm', wasmPaths: '/' }
      });
      if (typeof PaddleOCR === 'undefined') throw new Error('PaddleOCR 模块未加载');
      ssPPOCR.ocrInstance = await PaddleOCR.create(wasmOptions);
      ssPPOCR.mode = 'main';
      OCR_CONCURRENCY = 1;
      ssPPOCR.ready = true;
      ssOcrTimeoutStreak = 0;
      console.log('[PP-OCR] 已降级为主线程 wasm 实例，继续扫描');
    }
    throw e; // 当前帧由上层 catch 跳过，后续帧用（重建后的）实例继续
  }
}

// ===== 多视频对比导出（原生 ffmpeg 优先，回落 wasm 合成）=====
async function ssExportVideo() {
  if (ssState.exporting) return;
  const exportBtn = document.getElementById('ssExportVideoBtn');
  const progressEl = document.getElementById('ssExportVideoProgress');
  if (!exportBtn || !progressEl) return;

  const orderedVideos = ssGetExportVideos();
  if (orderedVideos.length < 2) {
    showAlert('提示', '请至少完成两个视频的片段扫描后再导出');
    return;
  }

  ssState.exporting = true;
  exportBtn.disabled = true;
  setBtnLabel(exportBtn, 'loader', '导出中...');
  progressEl.classList.remove('hidden');
  // CSS 里 .export-progress 默认 display:none，必须内联覆盖，否则整个进度区域不可见
  progressEl.style.display = 'block';
  progressEl.dataset.state = 'running';
  progressEl.innerHTML = '准备导出...';

  if (ssState.segmentPlaying && ssSyncEngine) ssSyncEngine.pause();

  try {
    const layout = ssState.exportLayout || 'vertical';
    const layoutName = { horizontal: '横向', vertical: '竖向', 'top1-bottom2': '上1下2', 'top2-bottom1': '上2下一', 'grid-4': '2x2网格' }[layout] || layout;
    const dateStr = new Date().toISOString().slice(0, 10);

    // 设置读取（与同帧对比一致）
    const RESOPTIONS = [480, 720, 1080, 1440, 2160];
    const FPSOPTIONS = [25, 30, 60, 90, 120];
    const BITRATEMULTI = { low: 0.5, normal: 1, high: 2 };
    const lowMemDevice = (navigator.deviceMemory || 8) <= 4;   // 低内存设备：防 OOM 优先
    let targetRes = RESOPTIONS[document.getElementById('ssExportRes')?.value || 1];
    if (lowMemDevice && targetRes > 720) {
      targetRes = 720;
      const resSelect = document.getElementById('ssExportRes');
      if (resSelect) resSelect.value = String(RESOPTIONS.indexOf(720));
    }
    const targetFps = FPSOPTIONS[document.getElementById('ssExportFps')?.value || 1];
    const bitrateKey = document.querySelector('#ssBitrateBtns .bitrate-btn.active')?.dataset.val || 'normal';
    const bitrateMulti = BITRATEMULTI[bitrateKey];

    const videoCount = orderedVideos.length;
    if (videoCount >= 4 && targetRes >= 1080) {
      targetRes = 720;
      const resSelect = document.getElementById('ssExportRes');
      if (resSelect) resSelect.value = String(RESOPTIONS.indexOf(720));
    }

    // 码率随合成画面总像素数走：多路合成时每一路都要保住单路 1080p 的码率密度
    //（此前 2 路 1080p 合成只有 8Mbps，画质被腰斩）
    const baseBitrate = 8_000_000;
    const estVh = Math.min(targetRes, 1080);
    const bitrate = Math.round(baseBitrate * (estVh / 1080) * (targetFps / 30) * bitrateMulti * videoCount);

    const segs = orderedVideos.map(v => ssState.scanResults[v.id]);
    const maxDur = Math.max(...segs.map(s => s.endTime - s.startTime));
    if (!(maxDur > 0)) throw new Error('片段范围无效');

    // ===== 原生分支（Tauri + 全部视频已持久化）：ffmpeg 多输入合成 =====
    const allNative = orderedVideos.every(v => v.nativePath);
    if (window.__TAURI__ && window.__TAURI__.core && allNative) {
      progressEl.innerHTML = '选择保存位置...';
      let savePath = null;
      try {
        savePath = await window.__TAURI__.core.invoke('pick_save_location', {
          defaultName: `片段对比_${layoutName}_${dateStr}.mp4`
        });
      } catch (_) {}
      if (!savePath) {
        progressEl.innerHTML = '已取消导出';
        return;
      }

      progressEl.innerHTML = '准备原生导出（硬件编码优先）...';
      let unlisten = null;
      // 看门狗：与同帧对比一致——30 秒收不到进度事件则终止 ffmpeg（防止无声卡死）
      let wdTimer = null;
      const kickWd = () => {
        clearTimeout(wdTimer);
        wdTimer = setTimeout(() => {
          try { window.__TAURI__.core.invoke('cancel_export'); } catch (_) {}
        }, NATIVE_TASK_TIMEOUT_MS);
      };
      try {
        kickWd();
        unlisten = await window.__TAURI__.event.listen('export-progress', ev => {
          kickWd();
          const p = ev.payload || {};
          if (p.stage === 'encode') {
            progressEl.textContent = `编码中 ${Math.round(p.pct || 0)}%（${p.frames}/${p.total} 帧）`;
          }
        });
        const res = await window.__TAURI__.core.invoke('export_video_native', {
          inputs: orderedVideos.map((v, i) => ({
            path: v.nativePath,
            startSec: segs[i].startTime,
            endSec: segs[i].endTime
          })),
          layout: layout,
          targetHeight: targetRes,
          targetFps: targetFps,
          bitrateBps: bitrate,
          outputPath: savePath
        });
        _ssLastExportPath = res.path;
        progressEl.dataset.state = 'done';
        progressEl.innerHTML = exportDoneCard(res, {
          actions: [{ label: icon('folder-open') + '<span>打开所在文件夹</span>', onclick: 'ssRevealExportFile()' }]
        });
        return;
      } catch (err) {
        // 看门狗取消：原生进程已挂死，不再尝试其他路径
        if (String((err && err.message) || err).includes('已取消')) {
          progressEl.dataset.state = 'error';
          progressEl.textContent = '导出已取消（30 秒无响应，已终止原生进程）';
          return;
        }
        console.warn('[native] 原生导出失败:', err);
        progressEl.dataset.state = 'error';
        progressEl.textContent = `原生导出失败：${(err && err.message) || err}。未自动回落兼容模式（兼容模式会慢数十倍且无法取消），可尝试降低分辨率/帧率后重试。`;
        return;
      } finally {
        clearTimeout(wdTimer);
        if (unlisten) unlisten();
      }
    }

    // ===== 安卓原生分支：内置 ffmpeg 合成 =====
    if (ssNBOk && allNative) {
      progressEl.textContent = '准备安卓原生导出...';
      try {
        const res = await new Promise((resolve, reject) => {
          const jobId = ++ssNativeExportSeq;
          // 看门狗：30 秒收不到任何原生回调则取消进程并报错（防止无声卡死）
          const armWatchdog = () => setTimeout(() => {
            try { window.NativeBridge.cancelExport && window.NativeBridge.cancelExport(); } catch (_) {}
            reject(new Error('原生导出无响应（30秒无回调，已取消）'));
          }, NATIVE_TASK_TIMEOUT_MS);
          let watchdog = armWatchdog();
          const kick = () => { clearTimeout(watchdog); watchdog = armWatchdog(); };
          window.__onNativeExportOnce = (payload) => {
            if ((payload.jobId || 0) !== jobId) return;
            if (payload.stage === 'encode') {
              kick();
              progressEl.textContent = `编码中 ${Math.round(payload.pct || 0)}%（${payload.frames}/${payload.total} 帧）`;
            } else if (payload.stage === 'done') { clearTimeout(watchdog); resolve(payload.result); }
            else if (payload.stage === 'error') { clearTimeout(watchdog); reject(new Error(payload.error || '导出失败')); }
          };
          const params = JSON.stringify({
            inputs: orderedVideos.map((v, i) => ({
              path: v.nativePath,
              startSec: segs[i].startTime,
              endSec: segs[i].endTime
            })),
            layout: layout,
            targetHeight: targetRes,
            targetFps: targetFps,
            bitrateBps: bitrate
          });
          if (!window.NativeBridge.exportVideoAsync(jobId, params)) {
            clearTimeout(watchdog);
            reject(new Error('原生导出提交失败'));
          }
        });
        _ssLastExportPath = res.path;
        progressEl.dataset.state = 'done';
        const inGallery = /Movies\/ChronoSync\//.test(res.path);
        progressEl.innerHTML = exportDoneCard(res, inGallery
          ? { note: icon('image') + ' 已保存到相册：Movies/ChronoSync/' + (res.path.split('/').pop() || ''),
              engine: res.engine,
              actions: [{ label: icon('play') + '<span>打开视频</span>', onclick: 'ssOpenExportVideo()' }] }
          : {
              note: icon('folder') + ' 已保存到应用目录（相册未收录），可导出到系统下载',
              engine: res.engine,
              actions: [{ label: icon('download') + '<span>保存到系统下载</span>', onclick: 'ssPublishExportToDownloads()' }]
            });
        return;
      } catch (err) {
        console.warn('[native-android] 导出失败:', err);
        progressEl.dataset.state = 'error';
        progressEl.textContent = `原生导出失败：${(err && err.message) || err}。未自动回落兼容模式（兼容模式会慢数十倍且无法取消），可尝试降低分辨率/帧率后重试。`;
        return;
      }
    }

    // ===== WebCodecs 合成路径（浏览器 / 无原生路径时）=====
    if (!window.WebCodecsExport || !window.WebCodecsExport.isSupported()) {
      throw new Error('当前浏览器不支持 WebCodecs（需要 Chrome/Edge 94+ 或同等内核）');
    }
    progressEl.textContent = 'WebCodecs 导出中（硬件解码+编码）...';

    // 单元格尺寸基于第一个视频源分辨率（用 <video> 读一次元数据）
    const metaVid = document.createElement('video');
    metaVid.src = orderedVideos[0].url; metaVid.muted = true; metaVid.preload = 'metadata';
    await new Promise((resolve, reject) => {
      metaVid.addEventListener('loadedmetadata', resolve);
      metaVid.addEventListener('error', () => reject(new Error('视频加载失败: ' + orderedVideos[0].name)));
      metaVid.load();
    });
    const rawW = metaVid.videoWidth;
    const rawH = metaVid.videoHeight;
    metaVid.src = ''; metaVid.load();
    if (!rawW || !rawH) throw new Error('无法读取视频尺寸');
    const scale = Math.min(targetRes / rawH, 1.0);
    const vw = Math.round(rawW * scale);
    const vh = Math.round(rawH * scale);

    const cw = (layout === 'horizontal') ? vw * videoCount
      : (layout === 'grid-4' || ((layout === 'top1-bottom2' || layout === 'top2-bottom1') && videoCount === 3)) ? vw * 2
      : vw;
    const ch = (layout === 'horizontal') ? vh
      : (layout === 'grid-4' || ((layout === 'top1-bottom2' || layout === 'top2-bottom1') && videoCount === 3)) ? vh * 2
      : vh * videoCount;
    const maxPixels = (navigator.deviceMemory || 8) <= 4 ? 4_000_000 : 8_000_000;
    if (cw * ch > maxPixels) {
      throw new Error(`画布太大 (${cw}×${ch} = ${(cw * ch / 1000000).toFixed(1)}MP)，请降低分辨率`);
    }
    progressEl.textContent = `准备编码器...（画面 ${cw}×${ch} @ ${targetFps}fps）`;

    const inputs = orderedVideos.map((v, i) => ({
      file: v.file || null, url: v.url, name: v.name,
      start: segs[i].startTime, end: segs[i].endTime,
    }));

    const renderStart = performance.now();
    const blob = await window.WebCodecsExport.exportComposite(inputs, {
      width: vw, height: vh, fps: targetFps, bitrate,
      layout, videoCount,
      durationSec: maxDur,
      onProgress: (stage, frac, info) => {
        const pct = Math.min(100, Math.round(frac * 100));
        if (stage === 'encode') {
          const done = info && info.frame || 0, total = info && info.total || 0;
          const elapsed = (performance.now() - renderStart) / 1000;
          const speed = done / Math.max(0.1, elapsed);
          progressEl.textContent = `编码中 ${pct}%（${done}/${total} 帧）· ~${speed.toFixed(1)}帧/s`;
        } else if (stage === 'demux') {
          progressEl.textContent = `解析视频 ${pct}%...`;
        } else if (stage === 'mux') {
          progressEl.textContent = '封装 MP4...';
        }
      },
      shouldCancel: () => !ssState.exporting,
    });

    progressEl.textContent = '保存文件...';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `片段对比_${layoutName}_${dateStr}.mp4`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);   // 大文件，给浏览器留足读取时间

    const elapsed = ((performance.now() - renderStart) / 1000).toFixed(0);
    progressEl.dataset.state = 'done';
    progressEl.innerHTML =
      `${icon('check')} 导出完成 · WebCodecs · ${(blob.size / 1048576).toFixed(1)}MB · ${elapsed}s · ${cw}×${ch}` +
      `<br><span style="font-size:11px;color:#666;">浏览器已下载：片段对比_${layoutName}_${dateStr}.mp4</span>`;
  } catch (err) {
    console.error('[SpeedScope] 导出失败:', err);
    const progressEl2 = document.getElementById('ssExportVideoProgress');
    if (progressEl2) {
      progressEl2.dataset.state = 'error';
      progressEl2.textContent = '导出失败: ' + (String(err && err.message || err) === 'EXPORT_CANCELLED' ? '导出已取消' : (err && err.message || err));
    }
  } finally {
    exportBtn.disabled = false;
    setBtnLabel(exportBtn, 'film', '重新导出视频');
    ssState.exporting = false;
  }
}

function ssOcrTestLoadHistory() {
  try {
    const raw = localStorage.getItem(SS_OCR_TEST_KEY);
    ssState.ocrTest.history = raw ? JSON.parse(raw) : [];
  } catch (e) { ssState.ocrTest.history = []; }
  try {
    const eng = localStorage.getItem(SS_OCR_TEST_ENGINE_KEY);
    if (eng === 'ppocr') ssState.ocrTest.engine = eng;
  } catch (e) { /* ignore */ }
}

function ssOcrTestSaveHistory() {
  try { localStorage.setItem(SS_OCR_TEST_KEY, JSON.stringify(ssState.ocrTest.history)); } catch (e) { /* ignore */ }
}

// 测试板块独立上传
function ssOcrTestUploadFiles(files) {
  const validFiles = Array.from(files).filter(f => f.type.startsWith('video/'));
  if (validFiles.length === 0) { showAlert('提示', '请选择视频文件'); return; }
  const test = ssState.ocrTest;
  if (test.videos.length + validFiles.length > SS_OCR_TEST_MAX_VIDEOS) {
    showAlert('提示', `最多只能添加 ${SS_OCR_TEST_MAX_VIDEOS} 个测试视频`);
    return;
  }
  for (const file of validFiles) {
    const id = generateId();
    test.videos.push({ id, file, url: URL.createObjectURL(file), name: file.name, duration: 0 });
  }
  // 自动选中第一个新上传的视频
  if (!test.videoId) test.videoId = test.videos[0].id;
  test.frames = [];
  ssOcrTestRender();
}

// 移除测试视频
function ssOcrTestRemoveVideo(id) {
  const test = ssState.ocrTest;
  const idx = test.videos.findIndex(v => v.id === id);
  if (idx >= 0) {
    URL.revokeObjectURL(test.videos[idx].url);
    test.videos.splice(idx, 1);
  }
  if (test.videoId === id) test.videoId = test.videos[0]?.id || null;
  test.frames = [];
  ssOcrTestRender();
}

// 选择测试视频
function ssOcrTestSelectVideo(videoId) {
  ssState.ocrTest.videoId = videoId;
  ssState.ocrTest.frames = [];
  ssOcrTestRender();
}

// 选择测试区域类型
function ssOcrTestSelectKind(kind) {
  ssState.ocrTest.kind = kind;
  ssState.ocrTest.frames = [];
  ssOcrTestRender();
}

// 区域裁剪缩略图（放大到固定宽度，便于人眼核对）
function ssOcrTestCaptureThumb(video, region) {
  const vw = video.videoWidth, vh = video.videoHeight;
  const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, region);
  const TW = 240;
  const TH = Math.max(30, Math.round(TW * rh / rw));
  const c = document.createElement('canvas');
  c.width = TW; c.height = TH;
  const ctx = c.getContext('2d');
  ctx.drawImage(video, rx, ry, rw, rh, 0, 0, TW, TH);
  return c.toDataURL('image/jpeg', 0.8);
}

// 均匀抽取 10 个时间点（含轻微抖动，避免恰好卡在关键帧）
function ssOcrTestPickTimes(duration, n = 10) {
  const times = [];
  for (let i = 0; i < n; i++) {
    let t = (duration * (i + 0.5)) / n;
    t += (Math.random() - 0.5) * (duration / n) * 0.3;
    times.push(Math.max(0.05, Math.min(duration - 0.05, t)));
  }
  return times;
}

// 加载测试视频到独立 video 元素
function ssOcrTestLoadVideo(v) {
  return new Promise((resolve, reject) => {
    if (!v || !v.url) { reject(new Error('视频数据缺失（可能是页面刷新后 blob 失效，请重新上传视频）')); return; }
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = v.url;
    const to = setTimeout(() => reject(new Error('视频加载超时')), VIDEO_LOAD_TIMEOUT_MS);
    video.addEventListener('loadedmetadata', () => { clearTimeout(to); resolve(video); }, { once: true });
    video.addEventListener('error', () => {
      clearTimeout(to);
      // 区分 MEDIA_ERR_* 类型，便于定位根因（格式不支持/网络/解码）
      const code = video.error ? video.error.code : 'unknown';
      const MEDIA_ERR = { 1: 'MEDIA_ERR_ABORTED(被中断)', 2: 'MEDIA_ERR_NETWORK(网络/文件读取错误)', 3: 'MEDIA_ERR_DECODE(解码失败，视频编码不受支持)', 4: 'MEDIA_ERR_SRC_NOT_SUPPORTED(格式不支持)' };
      reject(new Error(`视频加载失败 ${MEDIA_ERR[code] || code}`));
    }, { once: true });
    video.load();
  });
}

// ===== PP-OCR 引擎（Worker 池并行推理，主线程单实例回退）=====
// 使用 @paddleocr/paddleocr-js ESM bundle + onnxruntime-web（WebGPU 自动探测，回退 WASM）
// 模型本地部署（ocr/ 下）；每个 Worker 独立加载一份模型

// 复用 canvas 池，避免反复创建/销毁
const ssCanvasPool = [];
function ssGetCanvas(w, h) {
  let c = ssCanvasPool.pop();
  if (!c) c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function ssReturnCanvas(c) { c.width = 0; c.height = 0; ssCanvasPool.push(c); }

// OCR 并行度 = Worker 池大小（初始化后写入）；主线程回退时为 1。
// 队列只做节流，真正的并行发生在多个 Worker 实例之间
let OCR_CONCURRENCY = 1;
const ssPPOCR = { ready: false, initPromise: null, initError: null, ocrInstance: null, workers: [], mode: null };
const ssOCRQueue = { tasks: [], workers: 0 };
function ssEnqueueOCR(video, region, kind) {
  return new Promise((resolve, reject) => {
    ssOCRQueue.tasks.push({ video, region, kind, resolve, reject });
    ssDrainOCRQueue();
  });
}
function ssEnqueueOCRCanvas(canvas) {
  return new Promise((resolve, reject) => {
    ssOCRQueue.tasks.push({ canvas, resolve, reject });
    ssDrainOCRQueue();
  });
}
async function ssDrainOCRQueue() {
  while (ssOCRQueue.workers < OCR_CONCURRENCY && ssOCRQueue.tasks.length > 0) {
    ssOCRQueue.workers++;
    (async () => {
      while (ssOCRQueue.tasks.length > 0) {
        const task = ssOCRQueue.tasks.shift();
        try {
          if (task.canvas) {
            const results = await ssPredictCanvas(task.canvas);
            const first = results && results[0] ? results[0] : { items: [] };
            const items = first.items || [];
            const text = items.map(i => i.text).join(' ');
            const confidence = items.length > 0
              ? Math.round(items.reduce((s, i) => s + (i.score || 0), 0) / items.length * 100)
              : 0;
            task.resolve({ data: { text, confidence } });
          } else {
            const result = await ssOcrPPReadRegion(task.video, task.region, task.kind);
            task.resolve(result);
          }
        } catch (e) {
          task.reject(e);
        }
      }
      ssOCRQueue.workers--;
      if (ssOCRQueue.tasks.length > 0) ssDrainOCRQueue();
    })();
  }
}

// Worker 数量：每个实例独立占一份模型 + WASM 堆，安卓内存受限压到 2，桌面最多 4
function ssOcrWorkerCount() {
  const isAndroid = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const cores = navigator.hardwareConcurrency || 4;
  // 每个 OCR Worker 独立持有 ORT WASM 堆（数百 MB），低内存设备开多个会被系统杀后台
  const deviceMemory = navigator.deviceMemory || 8;   // GB（Chrome 提供，Safari 无 → 视为充足）
  const lowMem = deviceMemory <= 4;
  const cap = lowMem ? 1 : (isAndroid ? 2 : 4);
  return Math.max(1, Math.min(cap, cores - 2));
}

// 启动一个 OCR Worker 并等待其模型加载完成。resolve 出 { w, nextId, pending } 句柄
function ssSpawnOcrWorker(options) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let worker;
    try {
      worker = new Worker('./ocr/ocr-worker.js');
    } catch (e) { reject(e); return; }
    const handle = { w: worker, nextId: 2, pending: new Map() }; // id 1 留给 init
    const failAll = (err) => {
      for (const [, p] of handle.pending) p.reject(err instanceof Error ? err : new Error(String(err)));
      handle.pending.clear();
    };
    const finish = (fn, arg) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(arg);
    };
    // 首次初始化需加载 opencv(10MB) + 模型(21MB) + WASM，放宽到 90s
    const timer = setTimeout(() => {
      if (settled) return;
      try { worker.terminate(); } catch (_) {}
      reject(new Error('OCR worker 初始化超时'));
    }, 90000);
    worker.onmessage = (ev) => {
      const msg = ev.data || {};
      const p = handle.pending.get(msg.id);
      if (!p) return;
      handle.pending.delete(msg.id);
      if (msg.ok) p.resolve(msg.results);
      else {
        const err = new Error(msg.error || 'worker error');
        if (msg.stack) err.stack = msg.stack;
        p.reject(err);
      }
    };
    worker.onerror = (e) => {
      const err = new Error('OCR worker 加载失败: ' + (e.message || 'unknown'));
      finish(reject, err);
      failAll(err);
    };
    worker.onmessageerror = () => {
      const err = new Error('OCR worker 消息反序列化失败');
      finish(reject, err);
      failAll(err);
    };
    handle.pending.set(1, {
      resolve: () => finish(resolve, handle),
      reject: (e) => { try { worker.terminate(); } catch (_) {} finish(reject, e); },
    });
    worker.postMessage({ type: 'init', id: 1, options });
  });
}

// 延迟初始化 PP-OCR（首次使用才加载）
// conservative=true：最保守配置（WASM 单线程 + 主线程单实例），用于首次失败后的降级重试
async function ssOcrPPInit(conservative) {
  if (ssPPOCR.ready) return true;
  if (ssPPOCR.initPromise) return ssPPOCR.initPromise;
      ssPPOCR.initPromise = (async () => {
        try {
          const options = {
            lang: 'ch',
            ocrVersion: 'PP-OCRv5',
            textDetectionModelName: 'PP-OCRv5_mobile_det',
            textDetectionModelAsset: { url: './ocr/models/PP-OCRv5_mobile_det_onnx_infer.tar' },
            textRecognitionModelName: 'PP-OCRv5_mobile_rec',
            textRecognitionModelAsset: { url: './ocr/models/PP-OCRv5_mobile_rec_onnx_infer.tar' },
            // backend 'auto'：支持 WebGPU 的环境（桌面 WebView2 等）自动启用 GPU 推理，
            // 会话创建失败或不可用时库内部自动回退 wasm；
            // 保守模式强制 wasm + 单线程，规避 GPU/多线程在部分设备上的兼容问题
            ortOptions: conservative
              ? { backend: 'wasm', wasmPaths: '/', numThreads: 1 }
              : { backend: 'auto', wasmPaths: '/' },
          };
          ssPPOCR.lastOptions = options; // 保存供 worker 重建 / wasm 降级时复用

      // 优先 Worker 池：OCR 不占主线程，多实例真并行（速度曲线扫描的大头）
      if (!conservative && typeof Worker === 'function') {
        try {
          const n = ssOcrWorkerCount();
          const handles = [];
          for (let i = 0; i < n; i++) handles.push(await ssSpawnOcrWorker(options));
          ssPPOCR.workers = handles;
          ssPPOCR.mode = 'worker';
          OCR_CONCURRENCY = n;
          console.log(`[PP-OCR] Worker 池就绪：${n} 实例并行（backend=auto）`);
        } catch (e) {
          const firstErr = (e && e.message) || String(e);
          console.warn('[PP-OCR] Worker 池初始化失败:', firstErr);
          for (const h of ssPPOCR.workers) { try { h.w.terminate(); } catch (_) {} }
          ssPPOCR.workers = [];
          // 池失败后一律降级为单 Worker 重试（不管池原本是几个），并用最保守的 ort 配置。
          // 「backend=auto」在部分设备上会尝试 WebGPU 后卡死；强制 wasm 单线程更稳。
          try {
            console.log('[PP-OCR] 降级为单 Worker + wasm 单线程重试…');
            const safeOptions = {
              ...options,
              ortOptions: { backend: 'wasm', wasmPaths: '/', numThreads: 1 }
            };
            const h = await ssSpawnOcrWorker(safeOptions);
            ssPPOCR.workers = [h];
            ssPPOCR.mode = 'worker';
            OCR_CONCURRENCY = 1;
            console.log('[PP-OCR] 单 Worker（wasm）就绪');
          } catch (e2) {
            const secondErr = (e2 && e2.message) || String(e2);
            console.warn('[PP-OCR] 单 Worker（wasm）也失败:', secondErr);
            // 把真实错误存下来，供最终诊断弹窗展示（不再只报笼统的「Worker 初始化失败」）
            ssPPOCR.initError = `Worker 池失败：${firstErr}；单 Worker 重试失败：${secondErr}`;
            for (const h of ssPPOCR.workers) { try { h.w.terminate(); } catch (_) {} }
            ssPPOCR.workers = [];
          }
        }
      }

      // 回退：主线程单实例（Worker 池与单 Worker 都失败时的最后兜底）
      if (!ssPPOCR.mode) {
        // 移动端主线程加载 36MB 依赖会卡死 UI（实测 >90s 无响应），跳过并显示真实 Worker 错误
        if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
          const detail = ssPPOCR.initError || 'Worker 初始化失败（未知原因）';
          throw new Error(detail);
        }
        // 主线程路径与 Worker 同依赖：先 opencv.js（classic UMD，挂全局 cv），再 ESM loader
        if (typeof cv === 'undefined' || !cv.Mat) {
          if (typeof cv === 'undefined') {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script');
              s.src = './ocr/opencv.js';
              s.onload = () => resolve();
              s.onerror = () => reject(new Error('opencv.js 加载失败（请确认 ocr/ 目录完整）'));
              document.head.appendChild(s);
            });
          }
          // opencv wasm 运行时异步初始化：轮询等 cv.Mat 可用（最多 15 秒）
          for (let i = 0; i < 150; i++) {
            const c = window.cv;
            if (c && c.Mat) break;
            if (c && typeof c.then === 'function') { try { await c; } catch (_) {} }
            else await new Promise(r => setTimeout(r, 100));
          }
          if (!window.cv || !window.cv.Mat) throw new Error('opencv.js 运行时初始化超时');
        }
        // 主线程路径需要 window.PaddleOCR：index.html 不预加载，这里动态引入 ESM loader
        if (typeof PaddleOCR === 'undefined') {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.type = 'module';
            s.src = './ocr/paddleocr-loader.mjs';
            s.onload = () => resolve();
            s.onerror = () => reject(new Error('paddleocr-loader.mjs 加载失败（请确认 ocr/ 目录完整）'));
            document.head.appendChild(s);
          });
          // 模块执行是异步的，轮询等待全局挂载
          for (let i = 0; i < 50 && typeof PaddleOCR === 'undefined'; i++) {
            await new Promise(r => setTimeout(r, 100));
          }
        }
        if (typeof PaddleOCR === 'undefined') {
          throw new Error('PaddleOCR 模块未加载（paddleocr-loader.mjs 已引入但未导出 PaddleOCR）');
        }
        ssPPOCR.ocrInstance = await PaddleOCR.create(options);
        ssPPOCR.mode = 'main';
        OCR_CONCURRENCY = 1;
        console.log('[PP-OCR] 主线程单实例就绪（Worker 池不可用或保守模式）');
      }

      ssPPOCR.ready = true;
      ssPPOCR.initError = null;
      return true;
    } catch (e) {
      ssPPOCR.ready = false;
      ssPPOCR.initError = e.message || String(e);
      ssPPOCR.initPromise = null;
      throw e;
    }
  })();
  return ssPPOCR.initPromise;
}

// WASM SIMD 能力探测：PP-OCRv5 依赖 onnxruntime 的 SIMD 指令，缺失时初始化必然失败。
// 旧版 WebView（如 Chromium 83）不支持，报错时把这个信息直接告诉用户，避免去查不存在的文件。
// 探测片段是一个最小 wasm 模块：含 v128 类型 (0x7b) 与 0xfd 前缀 SIMD 指令，只有支持 SIMD 才能通过校验。
function ssWasmSimdSupported() {
  try {
    return WebAssembly.validate(new Uint8Array([
      0, 97, 115, 109, 1, 0, 0, 0,   // magic + version
      1, 5, 1, 96, 0, 1, 123,        // type section: () -> v128
      3, 2, 1, 0,                    // function section
      10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11  // code: i32.const 0; i8x16.splat; ...
    ]));
  } catch (_) {
    return false;
  }
}

function ssRuntimeCapabilitiesText() {
  const simd = ssWasmSimdSupported();
  const gpu = !!(navigator && navigator.gpu);
  const wasm = typeof WebAssembly === 'object';
  return `SIMD ${simd ? '✓' : '✗'} · WebGPU ${gpu ? '✓' : '✗'} · WebAssembly ${wasm ? '✓' : '✗'}`;
}

function ssOcrInitErrorText(e) {
  const simd = ssWasmSimdSupported();
  const caps = ssRuntimeCapabilitiesText();
  const hint = simd
    ? '• 模型文件缺失（请确认 ocr/models/ 下两个 PP-OCRv5 *.tar 存在）\n• WASM 运行时未加载（请确认根目录 ort-wasm-simd-threaded.jsep.mjs/.wasm 存在）'
    : '• 当前浏览器/WebView 不支持 WASM SIMD（需 Chromium 91+）：请更新系统 WebView 或改用桌面版/Chrome';
  return `PP-OCR 引擎初始化失败：${e.message}\n\n运行环境：${caps}\n\n可能原因：\n${hint}`;
}

// 用 PP-OCR 识别单个区域
async function ssOcrPPReadRegion(video, region, kind) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const { rx, ry, rw, rh } = ssRegionToPixels(vw, vh, region);
  // 缩小到合理尺寸，让 det 模型能找到大号数字（PP-OCR det 对输入尺寸敏感，不能放大）
  const cw = Math.max(64, Math.min(300, rw));
  const ch = Math.max(24, Math.min(120, rh));

  const canvas = ssGetCanvas(cw, ch);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(video, rx, ry, rw, rh, 0, 0, cw, ch);

  // 预处理：灰度二值化反色
  const imgData = ctx.getImageData(0, 0, cw, ch);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const gray = Math.round(d[i] * 0.299 + d[i+1] * 0.587 + d[i+2] * 0.114);
    const val = gray > 140 ? 255 : 0;
    d[i] = 255 - val;
    d[i + 1] = 255 - val;
    d[i + 2] = 255 - val;
  }
  ctx.putImageData(imgData, 0, 0);

  const results = await ssPredictCanvas(canvas);
  ssReturnCanvas(canvas);

  const firstResult = results && results[0] ? results[0] : { items: [] };
  const raw = (firstResult.items || []).map(i => i.text).join('').replace(/\s/g, '');
  let value;
  if (kind === 'speed') value = ssExtractSpeedValue(raw);
  else if (kind === 'distance') value = ssExtractDistanceValue(raw);
  else value = ssExtractTimerValue(raw);
  const items = firstResult.items || [];
  const confidence = items.length > 0
    ? Math.round(items.reduce((s, i) => s + (i.score || 0), 0) / items.length * 100)
    : (value ? 90 : 0);
  if (SS_DEBUG) console.log(`[PP-OCR] ${kind}: raw="${raw}" → value=${value}, confidence=${confidence}`);
  return { value, raw, confidence };
}

// 执行抽帧识别
async function ssOcrTestRun() {
  const test = ssState.ocrTest;
  if (test.running) return;
  const v = test.videos.find(x => x.id === test.videoId);
  if (!v) { showAlert('提示', '请先上传并选择测试视频'); return; }

  // 确保 PP-OCR 引擎就绪
  test.running = true;
  ssOcrTestRender();
  try {
    const ok = await ssOcrPPInit();
    if (!ok) throw new Error('初始化失败');
  } catch (e) {
    showAlert('错误', ssOcrInitErrorText(e));
    test.running = false;
    ssOcrTestRender();
    return;
  }

  // 区域：优先用主流程已配置的框，否则用默认框
  const region = (ssState.regions[v.id] && ssState.regions[v.id][test.kind]) || SS_DEFAULT_REGIONS[test.kind];

  test.frames = [];
  ssOcrTestRender();

  let video;
  try {
    video = await ssOcrTestLoadVideo(v);
  } catch (e) {
    showAlert('错误', `无法加载视频：${e.message}`);
    test.running = false;
    ssOcrTestRender();
    return;
  }

  const times = ssOcrTestPickTimes(video.duration || 0);
  try {
    for (let i = 0; i < times.length; i++) {
      await ssSeekVideo(video, times[i]);
      const result = await ssEnqueueOCR(video, region, test.kind);
      const thumb = ssOcrTestCaptureThumb(video, region);
      test.frames.push({
        time: times[i],
        value: result.value,
        raw: result.raw,
        confidence: result.confidence,
        thumb,
        userValue: '',
      });
      // 逐帧刷新进度
      ssOcrTestRender();
    }
  } catch (e) {
    showAlert('错误', '抽帧识别中断：' + (e && e.message || e));
  } finally {
    // 任何异常都要恢复按钮状态并释放 video，否则「抽取10帧识别」永久禁用
    video.removeAttribute('src');
    video.load();
    test.running = false;
    ssOcrTestRender();
  }
}

// 用户填写正确值
function ssOcrTestSetUserValue(index, value) {
  const test = ssState.ocrTest;
  if (test.frames[index]) test.frames[index].userValue = value.trim();
}

// 归一化比较（容忍空格/全角冒号差异；"空/无/none/-"等视为空串）
function ssOcrTestNormalize(s) {
  const t = String(s || '').trim().replace(/\s+/g, '').replace(/[：]/g, ':');
  if (!t) return '';
  if (/^(空|无|none|null|undefined|-)$/i.test(t)) return '';
  return t;
}

// 提交反馈：写入历史并统计
function ssOcrTestSubmit() {
  const test = ssState.ocrTest;
  const v = test.videos.find(x => x.id === test.videoId);
  let saved = 0, skipped = 0;
  for (const f of test.frames) {
    if (!f.userValue) { skipped++; continue; }
    test.history.push({
      videoName: v?.name || '?',
      kind: test.kind,
      time: f.time,
      ocrValue: f.value,
      raw: f.raw,
      confidence: f.confidence,
      userValue: f.userValue,
      thumb: f.thumb || '',
      ts: Date.now(),
    });
    saved++;
  }
  ssOcrTestSaveHistory();
  test.frames = [];
  ssOcrTestRender();
  console.log(`[识别测试] 已保存 ${saved} 条反馈${skipped ? `，跳过 ${skipped} 条未填写` : ''}`);
  showAlert('提示', `已保存 ${saved} 条识别反馈${skipped ? `（${skipped} 条未填写已跳过）` : ''}。可在下方查看准确率统计。`);
}

// 准确率统计（按区域类型）
function ssOcrTestStats() {
  const test = ssState.ocrTest;
  const kinds = ['distance', 'timer', 'speed'];
  const labels = { distance: '路程', timer: '计时器', speed: '速度' };
  const out = [];
  for (const kind of kinds) {
    const items = test.history.filter(h => h.kind === kind);
    if (items.length === 0) { out.push({ kind, label: labels[kind], total: 0, correct: 0, accuracy: null }); continue; }
    const correct = items.filter(h => ssOcrTestNormalize(h.ocrValue) === ssOcrTestNormalize(h.userValue)).length;
    out.push({ kind, label: labels[kind], total: items.length, correct, accuracy: Math.round(correct / items.length * 100) });
  }
  return out;
}

// 渲染测试面板
function ssOcrTestRender() {
  const panel = document.getElementById('ss-ocrTestPanel');
  if (!panel) return;
  const test = ssState.ocrTest;
  const labels = { distance: '路程%', timer: '计时器', speed: '速度' };
  const colors = { distance: '#2eaa6f', timer: '#ff6b35', speed: '#4a9eff' };

  // 视频选择（独立列表 + 上传入口）
  const videoBtns = test.videos.map(v => `
    <span class="ss-ocr-test-vid-wrap">
      <button class="ss-ocr-test-vid ${v.id === test.videoId ? 'active' : ''}"
              onclick="ssOcrTestSelectVideo('${v.id}')">${escapeHTML(v.name)}</button>
      <button class="ss-ocr-test-vid-remove" onclick="ssOcrTestRemoveVideo('${v.id}')" aria-label="移除 ${escapeHTML(v.name)}">${icon('x')}</button>
    </span>
  `).join('');

  const uploadHtml = `
    <label class="ss-ocr-test-upload btn btn-secondary">
      ${icon('upload')} 上传视频
      <input type="file" id="ss-ocrTestFileInput" accept="video/*" multiple hidden
             onchange="ssOcrTestUploadFiles(this.files); this.value='';">
    </label>
  `;

  // 区域选择
  const kindBtns = Object.keys(labels).map(k => `
    <button class="ss-ocr-test-kind ${k === test.kind ? 'active' : ''}"
            data-kind="${k}" onclick="ssOcrTestSelectKind('${k}')">
      <span class="ss-type-color" style="background:${colors[k]}"></span> ${labels[k]}
    </button>
  `).join('');

  // 帧卡片
  const framesHtml = test.frames.length === 0
    ? '<div class="ss-ocr-test-empty">点击「抽取10帧识别」开始测试</div>'
    : `<div class="ss-ocr-test-grid">
        ${test.frames.map((f, i) => `
          <div class="ss-ocr-test-card">
            <img src="${f.thumb}" alt="第${i + 1}帧区域" />
            <div class="ss-ocr-test-time">t=${f.time.toFixed(2)}s</div>
            <div class="ss-ocr-test-result">识别: <b>${escapeHTML(f.value !== '' ? String(f.value) : '(空)')}</b></div>
            <div class="ss-ocr-test-conf">置信度 ${Math.round(f.confidence)}%</div>
            <input class="ss-ocr-test-input" type="text" placeholder="正确值" value="${escapeHTML(String(f.userValue || ''))}"
                   onchange="ssOcrTestSetUserValue(${i}, this.value)" />
          </div>
        `).join('')}
      </div>`;

  // 历史准确率统计
  const stats = ssOcrTestStats();
  const statsHtml = stats.map(s => `
    <div class="ss-ocr-test-stat">
      <span class="ss-ocr-test-stat-label">${s.label}</span>
      ${s.total === 0
        ? '<span class="ss-ocr-test-stat-val muted">暂无数据</span>'
        : `<span class="ss-ocr-test-stat-val ${s.accuracy >= 80 ? 'good' : s.accuracy >= 50 ? 'warn' : 'bad'}">${s.accuracy}% <small>(${s.correct}/${s.total})</small></span>`}
    </div>
  `).join('');

  panel.innerHTML = `
    <div class="ss-ocr-test">
      <div class="ss-ocr-test-head">
        <span class="ss-ocr-test-title">🎯 识别测试</span>
        <span class="ss-ocr-test-hint">独立于分析流程：上传视频（1个即可）→ 选区域类型 → 抽取10帧识别 → 填写正确值 → 查看准确率。数据仅保存在本地。</span>
      </div>
      <div class="ss-ocr-test-row">
        <span class="ss-ocr-test-row-label">视频</span>
        <div class="ss-ocr-test-vids">
          ${uploadHtml}
          ${videoBtns || '<span class="muted">尚未上传测试视频</span>'}
        </div>
      </div>
      <div class="ss-ocr-test-row">
        <span class="ss-ocr-test-row-label">区域</span>
        <div class="ss-ocr-test-kinds">${kindBtns}</div>
      </div>
      <div class="ss-ocr-test-row">
        <span class="ss-ocr-test-row-label">引擎</span>
        <div class="ss-ocr-test-kinds">
          <span class="ss-ocr-test-kind active">🐋 PP-OCR</span>
        </div>
        <span class="ss-ocr-test-engine-note ${ssPPOCR.initError ? 'err' : ''}" style="font-size:12px;color:${ssPPOCR.initError ? '#c0392b' : '#888'};margin-left:8px">
          本地模型 · 首次识别需加载约 11MB${ssPPOCR.initError ? ` · 初始化失败：${ssPPOCR.initError}` : ''}
        </span>
      </div>
      <div class="ss-ocr-test-actions">
        <button class="btn btn-primary" onclick="ssOcrTestRun()" ${test.running ? 'disabled' : ''}>
          ${test.running ? icon('loader', 'icon-spin') + '识别中…' : icon('dice') + '抽取10帧识别'}
        </button>
        ${test.frames.length > 0 && !test.running ? '<button class="btn btn-secondary" onclick="ssOcrTestSubmit()">' + icon('check') + '提交反馈</button>' : ''}
      </div>
      ${framesHtml}
      <div class="ss-ocr-test-stats">
        <div class="ss-ocr-test-stats-title">${icon('chart')} 历史准确率</div>
        <div class="ss-ocr-test-stats-row">${statsHtml}</div>
        <div class="ss-ocr-test-stats-actions">
          ${test.history.length > 0 ? '<button class="btn btn-secondary" onclick="ssOcrTestExportData()">' + icon('copy') + '复制识别数据</button>' : ''}
          ${test.history.length > 0 ? '<button class="btn btn-secondary" onclick="ssOcrTestExportThumbs()">' + icon('image') + '导出区域图像</button>' : ''}
          ${test.history.length > 0 ? '<button class="btn btn-secondary ss-ocr-test-clear" onclick="ssOcrTestClearHistory()">' + icon('x') + '清空历史</button>' : ''}
        </div>
      </div>
    </div>
  `;
}

async function ssOcrTestClearHistory() {
  if (!await showConfirm('清空历史', '确定清空全部识别测试历史？')) return;
  ssState.ocrTest.history = [];
  ssOcrTestSaveHistory();
  ssOcrTestRender();
}

// 导出识别反馈数据（识别值 vs 纠正值），供粘贴给 AI 分析
function ssOcrTestExportData() {
  const test = ssState.ocrTest;
  if (test.history.length === 0) { showAlert('提示', '暂无已提交的识别反馈数据'); return; }
  const kindsLabel = { distance: '路程%', timer: '计时器', speed: '速度' };
  const lines = [];
  lines.push('【识别测试反馈数据】');
  lines.push(`共 ${test.history.length} 条，导出时间：${new Date().toLocaleString()}`);
  lines.push('');
  let n = 0;
  for (const h of test.history) {
    n++;
    const match = ssOcrTestNormalize(h.ocrValue) === ssOcrTestNormalize(h.userValue);
    lines.push(`${n}. ${h.videoName} | ${kindsLabel[h.kind] || h.kind} | t=${Number(h.time).toFixed(2)}s`);
    lines.push(`   识别值: ${h.ocrValue !== '' ? h.ocrValue : '(空)'}${h.raw !== undefined && h.raw !== '' && h.raw !== h.ocrValue ? ' (raw: ' + h.raw + ')' : ''} | 置信度: ${Math.round(h.confidence || 0)}%`);
    lines.push(`   纠正值: ${h.userValue} | 结果: ${match ? '✓ 正确' : '✗ 不一致'}`);
    lines.push('');
  }
  const text = lines.join('\n');
  // 复制到剪贴板（兼容非安全上下文）
  const done = () => showAlert('提示', '已复制识别反馈数据，粘贴到对话中即可交给 AI 分析');
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(() => { ssOcrTestCopyFallback(text); done(); });
  } else {
    ssOcrTestCopyFallback(text);
    done();
  }
}

// 复制兜底：临时 textarea 方案
function ssOcrTestCopyFallback(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}

// 导出区域图像：新窗口放大展示所有历史条目的区域缩略图（OCR 实际输入像素），供核对/截图
function ssOcrTestExportThumbs() {
  const test = ssState.ocrTest;
  const items = test.history.filter(h => h.thumb);
  if (items.length === 0) {
    showAlert('提示', '暂无带缩略图的历史数据。请先「抽取10帧识别」→ 填写正确值 →「提交反馈」，再导出区域图像。');
    return;
  }
  const kindsLabel = { distance: '路程%', timer: '计时器', speed: '速度' };
  const cards = items.map((h, i) => {
    const match = ssOcrTestNormalize(h.ocrValue) === ssOcrTestNormalize(h.userValue);
    return `
      <div class="th-card">
        <div class="th-head">#${i + 1} ${escapeHTML(String(h.videoName || '?'))} | ${escapeHTML(String(kindsLabel[h.kind] || h.kind))} | t=${Number(h.time).toFixed(2)}s</div>
        <img src="${h.thumb}" alt="区域图像 ${i + 1}" />
        <div class="th-meta">识别: <b>${escapeHTML(h.ocrValue !== '' ? String(h.ocrValue) : '(空)')}</b>${h.raw !== undefined && h.raw !== '' && h.raw !== h.ocrValue ? ' (raw: ' + escapeHTML(String(h.raw)) + ')' : ''} | 置信度 ${Math.round(h.confidence || 0)}%</div>
        <div class="th-meta">纠正: ${escapeHTML(String(h.userValue || '(未填)'))} | 结果: ${match ? '✓ 正确' : '✗ 不一致'}</div>
      </div>`;
  }).join('');
  const win = window.open('', '_blank');
  if (!win) { showAlert('错误', '浏览器阻止了新窗口，请允许弹窗后重试'); return; }
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>识别测试 - 区域图像</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #f0f2f5; margin: 24px; }
      h1 { font-size: 18px; }
      .th-note { color: #c0392b; font-size: 14px; margin-bottom: 16px; }
      .th-grid { display: flex; flex-wrap: wrap; gap: 16px; }
      .th-card { background: #fff; border-radius: 10px; padding: 12px; box-shadow: 0 1px 4px rgba(0,0,0,.12); width: 280px; }
      .th-head { font-size: 12px; color: #555; margin-bottom: 8px; font-weight: 600; }
      .th-card img { width: 100%; border: 1px solid #ddd; border-radius: 6px; image-rendering: pixelated; background: #111; }
      .th-meta { font-size: 12px; color: #333; margin-top: 6px; }
    </style></head><body>
    <h1>🎯 识别测试 — 区域图像（OCR 实际输入的像素）</h1>
    <p class="th-note">核对要点：速度区域图里能否看到<b>完整的三位数</b>（如 293 的 "2"）？左边是否被裁掉/只有半截数字？截图发回即可。</p>
    <div class="th-grid">${cards}</div>
  </body></html>`);
  win.document.close();
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', () => {
  init();
  ssOcrTestLoadHistory();
  ssInitExportSliders();
  renderStoragePanel();
});
