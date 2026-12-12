// 客户端更新检查：读取 update.json，发现新版本弹窗展示更新日志；
// 用户点「下载更新」后开始下载并实时显示进度，下载完成后点「安装」触发安装
(function () {
  'use strict';

  // 更新清单源：Gitee 优先，失败回退 GitHub
  const UPDATE_URLS = [
    'https://gitee.com/harry09217891/ChronoSync/raw/main/www/update.json',
    'https://oh-yes0910.github.io/ChronoSync/update.json'
  ];
  const CURRENT_VERSION = '2.1.0'; // 兜底版本号（网页端使用）
  const KEY_SKIP = 'csUpdateSkipVersion';
  const KEY_LAST_CHECK = 'csUpdateLastCheck';
  const CHECK_INTERVAL = 6 * 60 * 60 * 1000; // 每 6 小时最多自动检查一次

  function isTauri() {
    return !!(window.__TAURI__ && window.__TAURI__.core);
  }
  function isAndroid() {
    return !!(window.NativeBridge && typeof window.NativeBridge.version === 'function');
  }
  function isNative() { return isTauri() || isAndroid(); }

  // 运行时真实版本：安卓读 APK versionName，桌面读应用版本，网页用兜底常量
  let runtimeVersion = null;
  function detectVersion() {
    if (runtimeVersion) return Promise.resolve(runtimeVersion);
    if (isAndroid() && typeof window.NativeBridge.appVersionName === 'function') {
      try {
        const v = window.NativeBridge.appVersionName();
        if (v) { runtimeVersion = String(v); return Promise.resolve(runtimeVersion); }
      } catch (_) {}
    }
    // 桌面端不读 Tauri 的 app.getVersion()：Cargo.toml 的 crate 版本（1.0.0）与
    // 对外发布版本号（2.1.0，见 CURRENT_VERSION / update.json）不是一回事，
    // 直接读会让每次启动都误判为「有新版本」。发布版本号以本常量为准统一维护。
    runtimeVersion = CURRENT_VERSION;
    return Promise.resolve(runtimeVersion);
  }

  // 把首页版本标签更新成真实版本号（保留“检查更新”提示）
  function syncVersionTag() {
    detectVersion().then(v => {
      const tag = document.getElementById('csVersionTag');
      if (tag) tag.textContent = 'v' + v + ' · 检查更新';
    }).catch(() => {});
  }

  function parseVer(v) {
    return String(v || '').split(/[.\-]/).map(n => parseInt(n, 10) || 0);
  }

  function newer(remote, local) {
    const a = parseVer(remote), b = parseVer(local);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const x = a[i] || 0, y = b[i] || 0;
      if (x > y) return true;
      if (x < y) return false;
    }
    return false;
  }

  // 读取单个清单地址：安卓优先走原生 HTTP（绕过 WebView 的 CORS 限制），其它端用 fetch
  function fetchOne(url) {
    if (isAndroid() && typeof window.NativeBridge.httpGetAsync === 'function') {
      return new Promise(resolve => {
        const prev = window.__onHttpGet;
        let settled = false;
        const finish = (value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          window.__onHttpGet = prev;
          resolve(value);
        };
        // 原生回调丢失/超时时不能让整个更新检查永久挂起
        const timer = setTimeout(() => finish(null), 20000);
        window.__onHttpGet = (p) => {
          if (!p || p.id !== 'manifest') return;
          const text = p.text;
          if (typeof text === 'string' && text && text.charAt(0) !== '!') {
            try { finish(JSON.parse(text)); } catch (_) { finish(null); }
          } else { finish(null); }
        };
        try { window.NativeBridge.httpGetAsync(url, 'manifest'); }
        catch (_) { finish(null); }
      });
    }
    return (async () => {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    })();
  }

  // 清单源逐个尝试：Gitee 优先，失败回退 GitHub
  async function fetchManifest() {
    for (const url of UPDATE_URLS) {
      try {
        const info = await fetchOne(url);
        if (info && info.version) return info;
      } catch (_) { /* 该源不可用，继续下一个 */ }
    }
    return null;
  }

  // 取下载链接：优先 Gitee 地址，不存在则回退 GitHub 地址
  function downloadUrl(info, useBackup) {
    const key = isAndroid() ? 'android' : 'windows';
    const files = info.files || {};
    const gitee = files.gitee && files.gitee[key];
    const github = files.github && files.github[key];
    if (useBackup) return github || '';
    if (gitee) return gitee;
    return github || (typeof files[key] === 'string' ? files[key] : '');
  }

  function fileNameFromUrl(url) {
    try {
      const p = new URL(url).pathname.split('/').filter(Boolean);
      let name = decodeURIComponent(p[p.length - 1] || 'ChronoSync-update');
      name = name.replace(/[^A-Za-z0-9._-]/g, '_');
      return name || 'ChronoSync-update';
    } catch (_) {
      return 'ChronoSync-update';
    }
  }

  // 桌面：Tauri 原生流式下载，进度经 cs://download-progress 事件上报
  function downloadDesktop(url, name, onProgress) {
    return new Promise((resolve, reject) => {
      let off = null;
      const finish = (fn, val) => {
        if (off && typeof off === 'function') off();
        fn(val);
      };
      window.__TAURI__.core.invoke('download_file', { url, fileName: name, file_name: name })
        .then(path => finish(resolve, path))
        .catch(err => finish(reject, err));
      // 监听进度事件（Tauri v2：listen 返回取消监听函数）
      if (window.__TAURI__.event && typeof window.__TAURI__.event.listen === 'function') {
        window.__TAURI__.event.listen('cs://download-progress', e => {
          if (e && e.payload) onProgress(e.payload.pct || 0);
        }).then(unlisten => { off = unlisten; }).catch(() => {});
      }
    });
  }

  // 安卓：bridge 异步流式下载，进度经 window.__onUpdateDownload 回调上报
  function downloadAndroid(url, name, onProgress) {
    return new Promise((resolve, reject) => {
      const prev = window.__onUpdateDownload;
      let settled = false;
      const cleanup = () => { clearTimeout(timer); window.__onUpdateDownload = prev; };
      const finishOk = (path) => { if (settled) return; settled = true; cleanup(); resolve(path); };
      const finishErr = (err) => { if (settled) return; settled = true; cleanup(); reject(err); };
      // 原生下载回调丢失时给一个兜底超时（大包可能较慢，取 10 分钟）
      const timer = setTimeout(() => finishErr('下载超时，请重试'), 10 * 60 * 1000);
      window.__onUpdateDownload = (p) => {
        if (!p) return;
        if (p.stage === 'progress') onProgress(p.pct || 0);
        else if (p.stage === 'done') finishOk(p.path);
        else if (p.stage === 'error') finishErr(p.error || '下载失败');
      };
      try {
        const ok = window.NativeBridge.downloadUpdateAsync(url, name);
        if (ok === false) finishErr('无法开始下载');
      } catch (e) {
        finishErr(String(e));
      }
    });
  }

  // 网页兜底：用 fetch 读取流并显示进度，完成后交给浏览器保存为 Blob（无法静默安装）
  async function downloadWeb(url, onProgress) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const total = Number(res.headers.get('Content-Length')) || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let downloaded = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        downloaded += value.length;
        onProgress(total > 0 ? Math.min(100, Math.round(downloaded * 100 / total)) : 0);
      }
      const blob = new Blob(chunks);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileNameFromUrl(url);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      return '';
    } catch (_) {
      window.open(url, '_blank', 'noopener');
      return '';
    }
  }

  // 检查本地是否已有同名更新包（下载过但未安装时直接复用，避免重复下载）
  async function checkDownloaded(name) {
    try {
      if (isTauri() && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
        const path = await window.__TAURI__.core.invoke('check_downloaded', { fileName: name, file_name: name });
        return path || '';
      }
      if (isAndroid() && window.NativeBridge && typeof window.NativeBridge.checkUpdateDownloaded === 'function') {
        return window.NativeBridge.checkUpdateDownloaded(name) || '';
      }
    } catch (_) {}
    return '';
  }

  // 下载安装包（优先 Gitee 源，失败回退 GitHub），返回本地路径
  // onCached(path)：命中本地已下载文件时回调，用于跳过进度直接进安装态
  async function downloadUpdate(info, onProgress, onCached) {
    const name = fileNameFromUrl(downloadUrl(info) || 'ChronoSync-update');
    // 已下载过（但没点安装）直接复用，不重复下载
    const cached = await checkDownloaded(name);
    if (cached) {
      if (typeof onCached === 'function') onCached(cached);
      return cached;
    }
    const errors = [];
    for (const useBackup of [false, true]) {
      const url = downloadUrl(info, useBackup);
      if (!url) continue;
      try {
        if (isTauri()) return await downloadDesktop(url, name, onProgress);
        if (isAndroid()) return await downloadAndroid(url, name, onProgress);
        return await downloadWeb(url, onProgress);
      } catch (e) {
        errors.push(String(e && e.message || e));
      }
    }
    throw new Error('所有下载源均失败' + (errors.length ? '：' + errors.slice(0, 2).join('；') : ''));
  }

  // 安装：桌面走 Tauri install_update，安卓走 bridge installUpdate，网页无安装能力
  async function installUpdate(path) {
    if (isTauri()) {
      await window.__TAURI__.core.invoke('install_update', { path });
      return true;
    }
    if (isAndroid() && typeof window.NativeBridge.installUpdate === 'function') {
      return !!window.NativeBridge.installUpdate(path);
    }
    return false;
  }

  function closeDialog() {
    const m = document.getElementById('csUpdateModal');
    if (m) m.remove();
  }

  function showDialog(info, curVer) {
    if (document.getElementById('csUpdateModal')) return;
    const overlay = document.createElement('div');
    overlay.id = 'csUpdateModal';
    overlay.className = 'cs-update-overlay';
    const changelog = (info.changelog || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');
    overlay.innerHTML = `
      <div class="cs-update-box" role="dialog" aria-modal="true" aria-label="发现新版本">
        <div class="cs-update-head">
          <strong>发现新版本 v${escapeHtml(info.version)}</strong>
          <button type="button" class="cs-update-x" aria-label="关闭">×</button>
        </div>
        <div class="cs-update-meta">当前版本 v${escapeHtml(curVer || CURRENT_VERSION)} · ${escapeHtml(info.date || '')}</div>
        <div class="cs-update-log"><div class="cs-update-log-title">更新内容</div><ul>${changelog || '<li>暂无说明</li>'}</ul></div>
        <div class="cs-update-actions">
          <button type="button" class="cs-update-later">稍后再说</button>
          <button type="button" class="cs-update-skip">跳过此版本</button>
          <button type="button" class="cs-update-ok">下载更新</button>
        </div>
        <div class="cs-update-progress" style="display:none">
          <div class="cs-update-bar"><div class="cs-update-bar-fill"></div></div>
          <div class="cs-update-pct">准备下载…</div>
        </div>
        <div class="cs-update-result" style="display:none"></div>
      </div>`;
    // 挂到 html 根节点；部分安卓 WebView 对 fixed 定位异常，用 absolute + 视口偏移兜底
    (document.documentElement || document.body).appendChild(overlay);
    if (isAndroid()) {
      // 安卓 WebView 上用 inline 样式强制固定全屏，规避页面 CSS 覆盖 position
      overlay.style.setProperty('position', 'fixed', 'important');
      overlay.style.setProperty('top', '0', 'important');
      overlay.style.setProperty('left', '0', 'important');
      overlay.style.setProperty('right', '0', 'important');
      overlay.style.setProperty('bottom', '0', 'important');
      overlay.style.setProperty('width', '100vw', 'important');
      overlay.style.setProperty('height', '100vh', 'important');
      overlay.style.setProperty('z-index', '2147483647', 'important');
      overlay.style.setProperty('transform', 'none', 'important');
    }

    const btnLater = overlay.querySelector('.cs-update-later');
    const btnSkip = overlay.querySelector('.cs-update-skip');
    const btnOk = overlay.querySelector('.cs-update-ok');
    const barWrap = overlay.querySelector('.cs-update-progress');
    const barFill = overlay.querySelector('.cs-update-bar-fill');
    const pctText = overlay.querySelector('.cs-update-pct');
    const result = overlay.querySelector('.cs-update-result');

    overlay.querySelector('.cs-update-x').onclick = closeDialog;
    btnLater.onclick = closeDialog;
    btnSkip.onclick = () => {
      try { localStorage.setItem(KEY_SKIP, info.version); } catch (_) {}
      closeDialog();
    };

    btnOk.onclick = async () => {
      btnOk.disabled = true;
      btnLater.disabled = true;
      btnSkip.disabled = true;
      let cached = false;
      const enterInstallState = (path) => {
        barFill.style.width = '100%';
        pctText.textContent = cached ? '更新包已下载，可直接安装' : '下载完成';
        btnOk.textContent = '安装';
        btnOk.classList.add('cs-update-install');
        btnOk.disabled = false;
        if (cached) barWrap.style.display = 'none';
      };
      // 先查本地是否已有该版本更新包；有则完全跳过下载和进度条
      const name0 = fileNameFromUrl(downloadUrl(info) || 'ChronoSync-update');
      const existing = await checkDownloaded(name0);
      if (existing) {
        cached = true;
        const path = existing;
        enterInstallState(path);
        btnOk.onclick = async () => {
          btnOk.disabled = true;
          btnOk.textContent = '正在安装…';
          const ok = await installUpdate(path || '');
          if (ok) {
            result.style.display = 'block';
            result.textContent = '已启动安装，请按系统提示完成。';
            if (isTauri()) setTimeout(() => { try { window.__TAURI__.core.invoke('exit_app'); } catch (_) {} }, 800);
          } else {
            result.style.display = 'block';
            result.textContent = isNative() ? '无法自动安装，安装包已保存，请手动打开安装。' : '浏览器环境无法自动安装，安装包已保存到下载目录。';
            btnOk.disabled = false;
            btnOk.textContent = '安装';
          }
        };
        return;
      }
      btnOk.textContent = '正在下载…';
      barWrap.style.display = 'block';
      barFill.style.width = '0%';
      pctText.textContent = '正在连接…';
      try {
        const path = await downloadUpdate(info, pct => {
          barFill.style.width = pct + '%';
          pctText.textContent = '正在下载 ' + pct + '%';
        });
        enterInstallState(path);
        btnOk.onclick = async () => {
          btnOk.disabled = true;
          btnOk.textContent = '正在安装…';
          const ok = await installUpdate(path || '');
          if (ok) {
            result.style.display = 'block';
            result.textContent = '已启动安装，请按系统提示完成。';
            // 桌面端启动安装后延迟退出，给安装进程留出启动时间
            if (isTauri()) setTimeout(() => {
              try { window.__TAURI__.core.invoke('exit_app'); } catch (_) {}
            }, 800);
          } else {
            result.style.display = 'block';
            result.textContent = isNative()
              ? '无法自动安装，安装包已保存，请手动打开安装。'
              : '浏览器环境无法自动安装，安装包已保存到下载目录。';
            btnOk.disabled = false;
            btnOk.textContent = '安装';
          }
        };
      } catch (e) {
        barWrap.style.display = 'none';
        result.style.display = 'block';
        // textContent 不做实体解析，不能再套 escapeHtml，否则会显示成 &amp;amp;
        result.textContent = '下载失败：' + String(e && e.message || e) + '，请检查网络后重试。';
        btnOk.disabled = false;
        btnOk.textContent = '重试下载';
      }
    };
    overlay.addEventListener('click', e => { if (e.target === overlay) closeDialog(); });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  async function check(force) {
    const now = Date.now();
    if (!force) {
      try {
        const last = Number(localStorage.getItem(KEY_LAST_CHECK) || 0);
        if (now - last < CHECK_INTERVAL) return;
      } catch (_) {}
    }
    const [info, curVer] = await Promise.all([fetchManifest(), detectVersion()]);
    // 只有成功拿到清单才记录检查时间：启动早期网络/bridge 未就绪时失败不占用 6 小时窗口
    if (!info) return false;
    try { localStorage.setItem(KEY_LAST_CHECK, String(now)); } catch (_) {}
    if (versionCodeNewer(info) || newer(info.version, curVer)) {
      let skip = null;
      try { skip = localStorage.getItem(KEY_SKIP); } catch (_) {}
      if (skip !== info.version) showDialog(info, curVer);
    }
    return true;
  }

  // 启动自动检查：失败（网络/bridge 未就绪）按退避重试，保证首次启动也能弹更新
  function autoCheck(attempt) {
    check(false).then(ok => {
      if (ok) return;
      if (attempt >= 4) return;
      const delay = [5000, 10000, 30000, 60000][attempt] || 60000;
      setTimeout(() => autoCheck(attempt + 1), delay);
    }).catch(() => {
      if (attempt >= 4) return;
      const delay = [5000, 10000, 30000, 60000][attempt] || 60000;
      setTimeout(() => autoCheck(attempt + 1), delay);
    });
  }

  // 安卓用 versionCode 判断更可靠；桌面端用版本字符串
  function versionCodeNewer(info) {
    if (isAndroid() && info.versionCode && typeof window.NativeBridge.appVersionCode === 'function') {
      try {
        const cur = Number(window.NativeBridge.appVersionCode());
        return Number(info.versionCode) > cur;
      } catch (_) {}
    }
    return false;
  }

  function injectStyle() {
    if (document.getElementById('csUpdateStyle')) return;
    const st = document.createElement('style');
    st.id = 'csUpdateStyle';
    st.textContent = `
      .cs-update-overlay{position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}
      .cs-update-box{width:min(460px,94vw);background:#fff;color:#1f2430;border-radius:16px;box-shadow:0 12px 48px rgba(0,0,0,.3);overflow:hidden;}
      .cs-update-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 10px;font-size:17px;}
      .cs-update-x{border:0;background:none;font-size:24px;line-height:1;color:#888;cursor:pointer;}
      .cs-update-meta{padding:0 20px 12px;font-size:12px;color:#8a90a0;}
      .cs-update-log{margin:0 20px 16px;background:#f5f6fa;border-radius:10px;padding:12px 14px;max-height:220px;overflow:auto;}
      .cs-update-log-title{font-size:12px;font-weight:600;color:#666;margin-bottom:6px;}
      .cs-update-log ul{margin:0;padding-left:18px;font-size:13px;line-height:1.8;}
      .cs-update-actions{display:flex;gap:8px;padding:0 20px 12px;flex-wrap:wrap;}
      .cs-update-actions button{flex:1;min-width:88px;padding:10px 8px;border-radius:9px;border:1px solid #d8dbe4;background:#fff;color:#444;font-size:13px;cursor:pointer;}
      .cs-update-actions .cs-update-ok{flex:1.4;background:linear-gradient(135deg,#2f3e5c,#1f2a44);border-color:transparent;color:#fff;font-weight:600;}
      .cs-update-actions .cs-update-install{background:linear-gradient(135deg,#1f6b53,#164934);}
      .cs-update-actions button:disabled{opacity:.6;cursor:default;}
      .cs-update-progress{margin:0 20px 16px;}
      .cs-update-bar{height:8px;border-radius:6px;background:#e8eaf0;overflow:hidden;}
      .cs-update-bar-fill{height:100%;width:0%;background:linear-gradient(90deg,#2f3e5c,#4a5f86);transition:width .15s ease-out;}
      .cs-update-pct{margin-top:6px;font-size:12px;color:#888;}
      .cs-update-result{margin:0 20px 20px;padding:10px 12px;border-radius:9px;background:#eef4f1;color:#1f6b53;font-size:12px;line-height:1.6;word-break:break-all;}
      @media (prefers-color-scheme:dark){.cs-update-box{background:#1e1e22;color:#e8e8ec}.cs-update-log{background:#2a2a30}.cs-update-log-title{color:#aaa}.cs-update-actions button{background:#2a2a30;border-color:#3a3a42;color:#ddd}.cs-update-actions .cs-update-ok{background:linear-gradient(135deg,#3b4d6e,#1f2a44);color:#fff}.cs-update-install{background:linear-gradient(135deg,#1f6b53,#164934)}.cs-update-bar{background:#333}.cs-update-result{background:#16302a;color:#7fd1ac}}
    `;
    document.head.appendChild(st);
  }

  injectStyle();
  // 启动后自动检查（延迟给原生 bridge 注入留时间），失败自动退避重试
  function scheduleAutoCheck() {
    syncVersionTag();
    setTimeout(() => autoCheck(0), 3000);
  }
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', scheduleAutoCheck);
  } else {
    scheduleAutoCheck();
  }
  window.csCheckUpdate = () => check(true);
})();
