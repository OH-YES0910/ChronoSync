// ChronoSync 原生窗口控制：仅在 Tauri 环境生效，浏览器（http.server）环境自动跳过
// 设计：无独立标题栏——三键悬浮在应用自身头部右上角，应用自己的页头即拖拽区
(function () {
  if (!window.__TAURI__ || !window.__TAURI__.window) return;
  var win = window.__TAURI__.window.getCurrentWindow();

  // 按钮字形使用系统图标字体 Segoe Fluent Icons（Win11）/ Segoe MDL2 Assets（Win10）
  // —— 与 Windows 原生标题栏按钮同源（E921 最小化 / E922 最大化 / E923 还原 / E8BB 关闭）
  var style = document.createElement('style');
  style.textContent = [
    /* 悬浮按键群：无背景、不占布局空间，叠在应用头部右上角 */
    '#native-titlebar { position: fixed; top: 0; right: 0; width: 138px; height: 36px;',
    '  z-index: 900; display: flex; user-select: none; }',
    '#native-titlebar .nw-btn { width: 46px; height: 100%; border: none; background: transparent;',
    '  color: var(--text-muted, #71717a); cursor: default;',
    "  font-family: 'Segoe Fluent Icons', 'Segoe MDL2 Assets', sans-serif;",
    '  font-size: 10px; display: flex; align-items: center; justify-content: center;',
    '  transition: background .12s ease-out, color .12s ease-out; }',
    '#native-titlebar .nw-btn:hover { background: rgba(0,0,0,.06); color: var(--text, #18181b); }',
    '#native-titlebar .nw-btn:active { background: rgba(0,0,0,.1); }',
    '#native-titlebar .nw-close:hover { background: #e81123; color: #fff; }'
  ].join('\n');
  document.head.appendChild(style);

  function mount() {
    var bar = document.createElement('div');
    bar.id = 'native-titlebar';
    bar.innerHTML =
      '<button class="nw-btn" id="nw-min" title="最小化">&#xE921;</button>' +
      '<button class="nw-btn" id="nw-max" title="最大化 / 还原">&#xE922;</button>' +
      '<button class="nw-btn nw-close" id="nw-close" title="关闭">&#xE8BB;</button>';
    document.body.appendChild(bar);

    // 应用自身的页头 = 拖拽区（点在页头空白处即可拖动/双击最大化；
    // data-tauri-drag-region 仅在直接命中该元素时触发，不影响返回按钮等子元素点击）
    document.querySelectorAll('.home-header, .tool-header').forEach(function (h) {
      h.setAttribute('data-tauri-drag-region', '');
    });

    document.getElementById('nw-min').addEventListener('click', function () { win.minimize(); });
    document.getElementById('nw-max').addEventListener('click', function () { win.toggleMaximize(); });
    document.getElementById('nw-close').addEventListener('click', function () { win.close(); });

    // 最大化状态切换图标 E922（最大化）↔ E923（还原）
    var maxBtn = document.getElementById('nw-max');
    var syncMaxGlyph = function () {
      win.isMaximized().then(function (m) {
        maxBtn.innerHTML = m ? '&#xE923;' : '&#xE922;';
      }).catch(function () {});
    };
    try { win.onResized(syncMaxGlyph); } catch (_) {}
    syncMaxGlyph();
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
