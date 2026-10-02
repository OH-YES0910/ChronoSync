// OCR 专用 Worker：每个实例独立加载 PP-OCR 模型，多 Worker 并行识别。
// 经典 Worker（非 module）：
// 1. importScripts 加载 opencv.js —— 它是 classic UMD，顶层 `var cv` 只有在
//    classic 脚本里才会挂到全局；ESM import 拿不到
// 2. 动态 import ESM 的 paddleocr.mjs —— bundle 求值时读取 window.cv，
//    必须先垫 self.window = self 且 cv 已就位
// 协议：{ type:'init'|'predict', id, options?, bitmap? } → { id, ok, results?|error? }

self.window = self;

// opencv.js 的 imread/imshow 用 `instanceof HTMLImageElement/HTMLCanvasElement`
// 判断输入类型，Worker 里这两个构造器不存在会直接 ReferenceError。
// 垫空壳类让 instanceof 安全返回 false，走到它已有的 OffscreenCanvas 分支
if (typeof self.HTMLImageElement === 'undefined') self.HTMLImageElement = class HTMLImageElement {};
if (typeof self.HTMLCanvasElement === 'undefined') self.HTMLCanvasElement = class HTMLCanvasElement {};

let ocrInstance = null;
let initPromise = null;
// ORT 的 WASM session 不支持并发 run（"Session already started"）：
// 同一 worker 内的 predict 必须串行；并行靠多个 worker 实例
let predictChain = Promise.resolve();

// Worker 脚本位于 /ocr/ 下，bundle 内的相对 URL（模型 tar、wasmPaths）会相对
// worker 位置解析而 404；统一改写为基于站点根的绝对 URL
function normalizeOptions(options) {
  const root = self.location.origin + '/';
  const fix = (u) => { try { return new URL(u, root).href; } catch (_) { return u; } };
  const o = { ...options };
  if (o.textDetectionModelAsset && o.textDetectionModelAsset.url) {
    o.textDetectionModelAsset = { ...o.textDetectionModelAsset, url: fix(o.textDetectionModelAsset.url) };
  }
  if (o.textRecognitionModelAsset && o.textRecognitionModelAsset.url) {
    o.textRecognitionModelAsset = { ...o.textRecognitionModelAsset, url: fix(o.textRecognitionModelAsset.url) };
  }
  if (o.ortOptions && o.ortOptions.wasmPaths && !/^[a-z]+:\/\//i.test(o.ortOptions.wasmPaths)) {
    o.ortOptions = { ...o.ortOptions, wasmPaths: fix(o.ortOptions.wasmPaths) };
  }
  return o;
}

function ensureOcr(options) {
  if (!initPromise) {
    initPromise = (async () => {
      if (!self.cv) {
        importScripts('./opencv.js');
      }
      const mod = await import('./paddleocr.mjs');
      ocrInstance = await mod.PaddleOCR.create(normalizeOptions(options));
      return true;
    })();
  }
  return initPromise;
}

self.onmessage = async (e) => {
  const msg = e.data || {};
  const { type, id } = msg;
  try {
    if (type === 'init') {
      await ensureOcr(msg.options);
      if (!ocrInstance) throw new Error('OCR 实例初始化失败');
      self.postMessage({ id, ok: true });
    } else if (type === 'predict') {
      if (!ocrInstance) throw new Error('worker OCR 未初始化');
      // bitmap 不在此处 close：sourceToMat 的 dispose() 会关闭它
      const bitmap = msg.bitmap;
      // 响应由串行链异步回发；链内自己消化错误，避免毒化后续任务
      predictChain = predictChain.then(async () => {
        try {
          const results = await ocrInstance.predict(bitmap);
          self.postMessage({ id, ok: true, results });
        } catch (err) {
          self.postMessage({
            id, ok: false,
            error: (err && err.message) || String(err),
            stack: err && err.stack ? String(err.stack).slice(0, 1000) : undefined,
          });
        }
      });
      return;
    } else {
      self.postMessage({ id, ok: false, error: 'unknown message type: ' + type });
    }
  } catch (err) {
    self.postMessage({
      id, ok: false,
      error: (err && err.message) || String(err),
      stack: err && err.stack ? String(err.stack).slice(0, 1000) : undefined,
    });
  }
};
