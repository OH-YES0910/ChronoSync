// 客户端更新检查：读取 update.json，发现新版本弹窗展示更新日志并自动下载安装包
(function () {
  'use strict';

  // 更新清单源：Gitee 优先，失败回退 GitHub
  const UPDATE_URLS = [
    'https://gitee.com/harry09217891/ChronoSync/raw/main/www/update.json',
    'https://oh-yes0910.github.io/ChronoSync/update.json'
  ];
  const CURRENT_VERSION = '2.0.0';
  const KEY_SKIP = 'csUpdateSkipVersion';
  const KEY_LAST_CHECK = 'csUpdateLastCheck';
  const CHECK_INTERVAL = 6 * 60 * 60 * 1000; // 每 6 小时最多自动检查一次

  function isNative() {
    return !!(window.__TAURI__ && window.__TAURI__.core) ||
      !!(window.NativeBridge && typeof window.NativeBridge.version === 'function');
  }

  function isAndroid() {
    return !!(window.NativeBridge && typeof window.NativeBridge.version === 'function');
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

  // 清单源逐个尝试：Gitee 优先，失败回退 GitHub
  async function fetchManifest() {
    for (const url of UPDATE_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const info = await res.json();
        if (info && info.version) return info;
      } catch (_) { /* 该源不可用，继续下一个 */ }
    }
    return null;
  }

  // 取下载链接：优先 Gitee 地址，不存在则回退 GitHub 地址
  function downloadUrl(info) {
    const key = isAndroid() ? 'android' : 'windows';
    const files = info.files || {};
    const gitee = files.gitee && files.gitee[key];
    if (gitee) return gitee;
    const direct = files[key];
    if (direct) return direct;
    // 兼容旧结构：files.windows / files.android 本身是字符串，按平台取
    return typeof direct === 'string' ? direct : '';
  }

  function backupUrl(info) {
    const key = isAndroid() ? 'android' : 'windows';
    const files = info.files || {};
    return (files.github && files.github[key]) || '';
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

  // 应用内自动下载：桌面走 Tauri 原生 download_file，安卓走 bridge 下载，网页兜底 a[download]
  async function downloadUpdate(info) {
    const primary = downloadUrl(info);
    const backup = backupUrl(info);
    const name = fileNameFromUrl(primary || backup || '');
    if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
      for (const url of [primary, backup].filter(Boolean)) {
        try {
          const path = await window.__TAURI__.core.invoke('download_file', { url, fileName: name });
          return { ok: true, path };
        } catch (_) { /* 该源下载失败，尝试下一个 */ }
      }
      return { ok: false };
    }
    if (window.NativeBridge && typeof window.NativeBridge.downloadFile === 'function') {
      for (const url of [primary, backup].filter(Boolean)) {
        try {
          const path = await window.NativeBridge.downloadFile(url, name);
          if (path && String(path).charAt(0) !== '!') return { ok: true, path };
        } catch (_) {}
      }
      return { ok: false };
    }
    // 网页兜底：无法静默下载，退回点击链接
    const url = primary || backup;
    if (url) window.open(url, '_blank', 'noopener');
    return { ok: !!url, path: '' };
  }

  function closeDialog() {
    const m = document.getElementById('csUpdateModal');
    if (m) m.remove();
  }

  function showDialog(info) {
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
        <div class="cs-update-meta">当前版本 v${CURRENT_VERSION} · ${escapeHtml(info.date || '')}</div>
        <div class="cs-update-log"><div class="cs-update-log-title">更新内容</div><ul>${changelog || '<li>暂无说明</li>'}</ul></div>
        <div class="cs-update-actions">
          <button type="button" class="cs-update-later">稍后再说</button>
          <button type="button" class="cs-update-skip">跳过此版本</button>
          <button type="button" class="cs-update-ok">下载更新</button>
        </div>
        <div class="cs-update-result" style="display:none"></div>
      </div>`;
    document.body.appendChild(overlay);

    overlay.querySelector('.cs-update-x').onclick = closeDialog;
    overlay.querySelector('.cs-update-later').onclick = closeDialog;
    overlay.querySelector('.cs-update-skip').onclick = () => {
      try { localStorage.setItem(KEY_SKIP, info.version); } catch (_) {}
      closeDialog();
    };
    overlay.querySelector('.cs-update-ok').onclick = async () => {
      const btn = overlay.querySelector('.cs-update-ok');
      const result = overlay.querySelector('.cs-update-result');
      btn.disabled = true;
      btn.textContent = '正在下载…';
      const r = await downloadUpdate(info);
      if (r.ok) {
        result.style.display = 'block';
        result.textContent = r.path
          ? `下载完成，文件已保存到：${r.path}`
          : '下载已开始，请查看系统下载通知或下载目录。';
        btn.textContent = '已下载';
        setTimeout(closeDialog, 4000);
      } else {
        result.style.display = 'block';
        result.textContent = '下载失败，请检查网络后重试。';
        btn.disabled = false;
        btn.textContent = '重试下载';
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
    if (!isNative() && !force) return;
    const now = Date.now();
    if (!force) {
      try {
        const last = Number(localStorage.getItem(KEY_LAST_CHECK) || 0);
        if (now - last < CHECK_INTERVAL) return;
      } catch (_) {}
    }
    try { localStorage.setItem(KEY_LAST_CHECK, String(now)); } catch (_) {}
    const info = await fetchManifest();
    if (!info) return;
    if (versionCodeNewer(info) || newer(info.version, CURRENT_VERSION)) {
      let skip = null;
      try { skip = localStorage.getItem(KEY_SKIP); } catch (_) {}
      if (skip !== info.version) showDialog(info);
    }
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
      .cs-update-overlay{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;}
      .cs-update-box{width:min(460px,94vw);background:#fff;color:#1f2430;border-radius:16px;box-shadow:0 12px 48px rgba(0,0,0,.3);overflow:hidden;}
      .cs-update-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 10px;font-size:17px;}
      .cs-update-x{border:0;background:none;font-size:24px;line-height:1;color:#888;cursor:pointer;}
      .cs-update-meta{padding:0 20px 12px;font-size:12px;color:#8a90a0;}
      .cs-update-log{margin:0 20px 16px;background:#f5f6fa;border-radius:10px;padding:12px 14px;max-height:220px;overflow:auto;}
      .cs-update-log-title{font-size:12px;font-weight:600;color:#666;margin-bottom:6px;}
      .cs-update-log ul{margin:0;padding-left:18px;font-size:13px;line-height:1.8;}
      .cs-update-actions{display:flex;gap:8px;padding:0 20px 12px;flex-wrap:wrap;}
      .cs-update-actions button{flex:1;min-width:88px;padding:10px 8px;border-radius:9px;border:1px solid #d8dbe4;background:#fff;color:#444;font-size:13px;cursor:pointer;}
      .cs-update-actions .cs-update-ok{flex:1.4;background:linear-gradient(135deg,#6366f1,#8b5cf6);border-color:transparent;color:#fff;font-weight:600;}
      .cs-update-actions button:disabled{opacity:.6;cursor:default;}
      .cs-update-result{margin:0 20px 20px;padding:10px 12px;border-radius:9px;background:#eef7ef;color:#2a7a3a;font-size:12px;line-height:1.6;word-break:break-all;}
      @media (prefers-color-scheme:dark){.cs-update-box{background:#1e1e22;color:#e8e8ec}.cs-update-log{background:#2a2a30}.cs-update-log-title{color:#aaa}.cs-update-actions button{background:#2a2a30;border-color:#3a3a42;color:#ddd}.cs-update-actions .cs-update-ok{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff}.cs-update-result{background:#1d3a26;color:#8ee0a0}}
    `;
    document.head.appendChild(st);
  }

  injectStyle();
  // 页面加载 3 秒后自动检查（不阻塞首屏）
  window.addEventListener('DOMContentLoaded', () => setTimeout(() => check(false), 3000));
  window.csCheckUpdate = () => check(true);
})();
