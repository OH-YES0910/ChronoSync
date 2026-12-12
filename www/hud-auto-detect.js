// HUD 区域自动识别：用已加载的 PP-OCR 在整帧上检测文字框，
// 按文本模式把 检测框归类为 路程 / 计时器 / 速度 三个 HUD 区域。
//
// 不额外训练新模型：游戏 HUD 的数字本身就是 OCR 检测模型能找到的文字框，
// 自动识别要做的只是「把找到的框按语义归类」。
(function () {
  'use strict';

  const TYPES = ['distance', 'timer', 'speed'];

  // 检测框四点 → 轴对齐外接矩形（相对画面的百分比）
  function polyToRect(poly, vw, vh) {
    // OCR 偶发返回畸形 poly（空数组/非数值坐标），直接算会得 NaN/Infinity，污染分类
    if (!Array.isArray(poly) || !poly.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of poly) {
      const x = Number(Array.isArray(p) ? p[0] : p && p.x);
      const y = Number(Array.isArray(p) ? p[1] : p && p.y);
      if (!isFinite(x) || !isFinite(y)) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (!isFinite(x0) || !isFinite(y0)) return null;
    return {
      x: x0 / vw * 100, y: y0 / vh * 100,
      w: (x1 - x0) / vw * 100, h: (y1 - y0) / vh * 100,
      cx: (x0 + x1) / 2 / vw * 100, cy: (y0 + y1) / 2 / vh * 100
    };
  }

  const compact = s => String(s || '').replace(/\s/g, '');

  // 文本形态判定（只认数字符号，与界面语言无关：
  // 中文「路程/KM/H」、英文「DISTANCE/MPH」等多语言游戏都能用）
  // OCR 常把 % 误读为 %%、: 误读为 . 等，做宽松Matcher
  const isPercent = t => /^\d{1,3}(\.\d+)?%+%?$/.test(t);
  const isClock = t => /^\d{1,2}[:.,]\d{2}([.,]\d{1,3})?$/.test(t);
  const isNumber = t => /^\d{1,5}$/.test(t);
  // 速度单位：KM/H 是国际通用写法，作为速度框的强辅助线索
  const isSpeedUnit = t => /^(km\/?h|mph|kmh|mph)$/i.test(t);

  /**
   * 把一帧的 OCR 结果归类为三个 HUD 区域。
   * @param items predict 返回的 [{poly, text, score}, ...]
   * @param vw vh 画面尺寸
   * @returns {{distance?, timer?, speed?}} 各类型的百分比区域，未识别到的类型缺省
   */
  function classify(items, vw, vh) {
    const boxes = (items || []).map(it => {
      const rect = polyToRect(it.poly, vw, vh);
      if (!rect) return null;
      return Object.assign(rect, { text: compact(it.text), score: it.score });
    }).filter(b => b && b.w > 0.3 && b.h > 0.3 && b.w < 60 && b.h < 40);

    // 忽略低置信度的杂散检测结果（噪声框），避免误归类
    const solid = boxes.filter(b => (b.score == null || b.score >= 0.5));

    // ── 路程：带 % 的文本（屏幕左侧赛道进度）。多个时取最左、数字大的 ──
    const percents = solid.filter(b => isPercent(b.text));
    let distance = null;
    if (percents.length) {
      percents.sort((a, b) => (a.cx - b.cx) || (b.w * b.h - a.w * a.h));
      distance = percents[0];
    }

    // ── 计时器：mm:ss[.SSS] 形态。多个时取最靠上、最靠右的（右上角当前计时）──
    // 注意：总时间/圈速也可能是 mm:ss，但通常更大更靠下/靠中，取「右上最小 y」避开。
    const clocks = solid.filter(b => isClock(b.text));
    let timer = null;
    if (clocks.length) {
      clocks.sort((a, b) => (a.y - b.y) || (b.cx - a.cx));
      timer = clocks[0];
    }

    // ── 速度：纯数字，字高最大、位于右上角；紧挨速度数字上方的 KM/H 是强辅助 ──
    // 排除：已认作路程/计时的框、名次(1/1)、带单位之外的短小数字
    const nums = solid.filter(b => isNumber(b.text) && b !== distance && b !== timer);
    let speed = null;
    if (nums.length) {
      // 速度数字是 HUD 里字高最大的（真实帧里 h≈9~10%，计时器≈4%）
      const upperRight = nums.filter(b => b.cx > 60 && b.y < 30);
      const pool = upperRight.length ? upperRight : nums;
      pool.sort((a, b) => (b.h - a.h) || (b.cx - a.cx));
      speed = pool[0];
    }
    // 若有 KM/H 单位框，且它正上方的数字更大，则确认/修正速度框
    const unit = solid.find(b => isSpeedUnit(b.text));
    if (unit && speed) {
      const num = nums.filter(b =>
        b.cx > unit.cx - 5 && Math.abs((b.y + b.h) - unit.y) < 12 && b.h >= speed.h * 0.6
      ).sort((a, b) => b.h - a.h)[0];
      if (num) speed = num;
    }

    return { distance, timer, speed };
  }

  /**
   * 给识别出的框加边距并转成区域格式。四个方向分别可设，
   * 因为 HUD 里速度数字和计时器上下紧贴，必须用非对称边距避免两框重叠。
   */
  function pad(b, vw, vh, padL, padR, padT, padB) {
    const lx = (b.w / 100 * vw) * padL;
    const rx = (b.w / 100 * vw) * padR;
    const ty = (b.h / 100 * vh) * padT;
    const by = (b.h / 100 * vh) * padB;
    const x0 = Math.max(0, b.x / 100 * vw - lx);
    const y0 = Math.max(0, b.y / 100 * vh - ty);
    const x1 = Math.min(vw, Math.max(x0 + 1, (b.x + b.w) / 100 * vw + rx));
    const y1 = Math.min(vh, Math.max(y0 + 1, (b.y + b.h) / 100 * vh + by));
    return {
      x: +(x0 / vw * 100).toFixed(1),
      y: +(y0 / vh * 100).toFixed(1),
      w: +((x1 - x0) / vw * 100).toFixed(1),
      h: +((y1 - y0) / vh * 100).toFixed(1)
    };
  }

  /** 把 classify 的结果转成 {distance:{x,y,w,h}, ...} */
  function toRegions(found, vw, vh) {
    const out = {};
    // 水平：按字宽留余量，保证位数变化（99→100）时仍能读全。
    // 竖直：速度下方紧挨计时器（真实帧里两者只隔 0.5% 画面高），
    // 所以速度下边距=0、计时器上边距=0，两框刚好错开而不重叠。
    if (found.speed)    out.speed    = pad(found.speed,    vw, vh, 0.35, 0.35, 0.12, 0);
    if (found.timer)    out.timer    = pad(found.timer,    vw, vh, 0.20, 0.20, 0, 0.30);
    // 路程框竖直方向几乎不向上扩：百分比文字正上方紧挨着「排名 1/1」那一行
    // （真实帧里 1/1 底边 y≈6.2%，百分比顶边 y≈7%），向上扩 0.4 倍框高会把
    // 「1/1」的下缘框进来，OCR 把两行混读，17% 被读成 1。
    // 改用向上=0、向下留少量，右缘多留位数空间。
    if (found.distance) out.distance = pad(found.distance, vw, vh, 0.15, 1.20, 0, 0.12);

    // 兜底：某些游戏/分辨率下速度与计时器数字贴得更近，消解残余重叠。
    // 否则裁剪框会把两段文字拼在一起，OCR 读出错误数值（如 "37700:19.874"）。
    if (out.speed && out.timer) {
      const sBottom = out.speed.y + out.speed.h;
      if (sBottom > out.timer.y) {
        out.speed.h = Math.max(1, +(out.timer.y - out.speed.y - 0.2).toFixed(1));
      }
    }
    return out;
  }

  /**
   * 自动识别一帧画面的 HUD 区域。
   * @param {HTMLVideoElement|HTMLImageElement|HTMLCanvasElement} source
   * @param {(canvas: HTMLCanvasElement) => Promise<Array>} predict 调用 OCR 推理，返回 predict 的结果数组
   * @param {(code: string, message: string) => void} [onProgress]
   * @returns {Promise<{distance:{x,y,w,h}, timer:{x,y,w,h}, speed:{x,y,w,h}}>}
   */
  async function detect(source, predict, onProgress) {
    const vw = source.videoWidth || source.naturalWidth || source.width;
    const vh = source.videoHeight || source.naturalHeight || source.height;
    if (!vw || !vh) throw new Error('画面尚未就绪，无法识别');

    // 识别用固定宽度：够看清数字即可，太大会拖慢检测
    const DW = 960;
    const scale = Math.min(1, DW / vw);
    const dw = Math.round(vw * scale), dh = Math.round(vh * scale);

    const canvas = document.createElement('canvas');
    canvas.width = dw; canvas.height = dh;
    const ctx = canvas.getContext('2d', { willReadFrequently: false });
    // 检测模型对暗背景亮字更敏感；HUD 数字一般是亮色，直接绘制即可
    ctx.drawImage(source, 0, 0, dw, dh);

    if (onProgress) onProgress('detect', '正在检测画面文字…');
    const results = await predict(canvas);
    const rawItems = results && results[0] && results[0].items;
    const items = Array.isArray(rawItems) ? rawItems : [];
    if (onProgress) onProgress('classify', `检测到 ${items.length} 个文字框`);

    const found = classify(items, dw, dh);
    const regions = toRegions(found, dw, dh);

    const missing = TYPES.filter(t => !regions[t]);
    return { regions, found, missing, itemCount: items.length };
  }

  window.HudAutoDetect = { detect, classify, toRegions, TYPES };
})();
