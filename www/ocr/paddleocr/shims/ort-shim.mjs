// Shim: redirect onnxruntime-web import to the global `ort` loaded by ort.wasm.min.js script tag
export default window.ort;
