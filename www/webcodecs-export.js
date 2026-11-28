// ===== WebCodecs 导出引擎：解码 → canvas 合成 → 硬件编码 → MP4 muxer =====
// 替代原 ffmpeg.wasm 合成路径（31MB wasm + JPEG 抽帧 + 单线程软编）。
// 管线：
//   VideoDecoder（各路视频 demux 后逐帧解码，GPU）
//   → OffscreenCanvas drawImage 合成布局
//   → VideoEncoder（平台硬编：H.264/Chrome 各平台一致；Firefox 回退 wasm 已移除）
//   → 自带 MP4 muxer（纯 JS 写 mp4 box，无第三方库）
// 音频：对比视频无声（与原 wasm 行为一致）。
//
// 能力检测与回退由调用方负责：window.WebCodecsExport.isSupported()。

(function () {
  'use strict';

  // ---------- MP4 muxer（纯 JS，AVC in MP4，stco/co64 自适应） ----------
  // 仅支持：单视频轨、avc1、timescale=90000。写入 ArrayBuffer 数组，最后 concat。
  class Mp4Writer {
    constructor(width, height, fps) {
      this.width = width; this.height = height; this.fps = fps;
      this.timescale = 90000;
      this.samples = [];        // { data: ArrayBuffer|Uint8Array, cts, dts, key }
      this.trakBytes = null;    // avcC 在第一个样本后生成
      this.chunks = [];
      this.totalSize = 0;
    }

    addFrame(data, { cts, dts, key }) {
      this.samples.push({ data, cts, dts, key });
    }

    // 累积写入（内存友好：直接 concat 到 chunks 列表，最后一次性 Blob）
    _push(buf) {
      const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
      this.chunks.push(b);
      this.totalSize += b.byteLength;
    }

    _u8(n) { return new Uint8Array([n & 0xff]); }
    _u16(n) { return new Uint8Array([(n >> 8) & 0xff, n & 0xff]); }
    _u32(n) { return new Uint8Array([(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]); }
    _i32(n) { return this._u32(n < 0 ? n + 0x100000000 : n); }
    _str(s) { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
    _box(type, ...payloads) {
      let size = 8; for (const p of payloads) size += p.byteLength;
      const out = new Uint8Array(size);
      out.set(this._u32(size), 0);
      out.set(this._str(type), 4);
      let off = 8;
      for (const p of payloads) { out.set(p, off); off += p.byteLength; }
      return out;
    }
    _fullbox(type, version, flags, ...payloads) {
      return this._box(type, this._u8(version), this._u24(flags), ...payloads);
    }
    _u24(n) { return new Uint8Array([(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff]); }
    _u64(n) { return new Uint8Array([(n / 0x100000000) & 0xff, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].slice(0, 8)); }
    // JS 里 64 位：拆高低 32 位
    _u64v(n) {
      const hi = Math.floor(n / 0x100000000), lo = n >>> 0;
      return new Uint8Array([(hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff, (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff]);
    }
    _i64v(n) {
      // 有符号 64：负数加 2^64
      let v = n < 0 ? n + 0x10000000000000000 : n;
      return this._u64v(v);
    }

    finish(description) {
      // description: VideoEncoder 输出的 ArrayBuffer（avc1 description，内含 avcC）
      const desc = new Uint8Array(description);
      const ts = this.timescale;
      const sampleCount = this.samples.length;
      // 末帧 duration 按中位 delta 补足（和 stts 的统一 delta 一致）
      const _deltas = [];
      for (let i = 1; i < sampleCount; i++) _deltas.push(this.samples[i].dts - this.samples[i - 1].dts);
      _deltas.sort((a, b) => a - b);
      const frameDelta = _deltas.length ? Math.max(1, _deltas[Math.floor(_deltas.length / 2)]) : Math.round(ts / this.fps);
      const duration = sampleCount ? this.samples[sampleCount - 1].cts + frameDelta : 0;

      // ---- stbl 表 ----
      const stsz = [];
      const stss = [];      // 关键帧序号（1-based）
      const sttsEntries = []; // [count, delta]
      const stscEntries = []; // [firstChunk, samplesPerChunk, sampleDescIdx]
      const stcoEntries = [];

      // 帧间隔统一用 cts 差值的中位数（避免坏帧导致 delta=0）
      const deltas = [];
      for (let i = 1; i < sampleCount; i++) deltas.push(this.samples[i].dts - this.samples[i - 1].dts);
      deltas.sort((a, b) => a - b);
      const delta = deltas.length ? Math.max(1, deltas[Math.floor(deltas.length / 2)]) : Math.round(ts / this.fps);

      // stts：全部统一 delta（固定帧率输出）
      sttsEntries.push([sampleCount, delta]);

      // stsc/stco：一 chunk 一 sample（简单可靠）
      let offset = 0; // 先占位算 mdat 偏移：offset 由外层布局决定
      // 注意：这里先把表做成不带绝对 offset 的形式，等 mdat 位置确定后回填。

      // sizes & sync samples
      for (let i = 0; i < sampleCount; i++) {
        const s = this.samples[i];
        stsz.push(s.data.byteLength);
        if (s.key) stss.push(i + 1);
      }

      // ---- 组装 moov（先不带 stco 内容，算出 mdat 起始后再回填）----
      const mkStcoPlaceholder = sampleCount; // chunk 数 = sample 数
      const stcoSize = 16 + 4 + mkStcoPlaceholder * 4;

      // 各 box 大小预计算（用于 mdat 偏移）：
      // ftyp + mdat header 在 moov 前；这里布局: ftyp + mdat + moov
      const ftypSize = 28; // 8头 + 4 isom + 4 minor + 12 (isom/avc1/mp42)
      // mdatSize = 8 + 所有样本
      let mdatPayload = 0;
      for (const s of this.samples) mdatPayload += s.data.byteLength;
      const mdatSize = 8 + mdatPayload;
      // moov 大小：粗算 = mvhd(120) + trak 组成；直接组完 moov 量长度更准，但 stco 依赖 mdat 偏移，
      // 而 mdat 偏移依赖 moov 大小 → 先用「零填充 stco」组一次 moov 量长度，再回填真实 offset 重组一次。
      const buildMoov = (dataOffset) => {
        // ... 真正的 box 组装在下面 buildMoovReal；此处仅占位防止重构漂移
        return buildMoovReal(dataOffset);
      };

      const buildMoovReal = (dataOffset) => {
        // chunk offsets
        const offsets = [];
        let pos = dataOffset;
        for (let i = 0; i < sampleCount; i++) { offsets.push(pos); pos += this.samples[i].data.byteLength; }

        const avcc = desc; // avcC 内容（含 4 字节长度前缀的完整 description）

        const avc1 = this._box('avc1',
          new Uint8Array(6),          // reserved (SampleEntry)
          this._u16(1),               // data_reference_index = 1
          this._u16(0),               // pre_defined
          this._u16(0),               // reserved
          new Uint8Array(12),         // pre_defined[3]
          this._u16(this.width), this._u16(this.height),
          this._u32(0x00480000),      // horizresolution 72dpi
          this._u32(0x00480000),      // vertresolution
          this._u32(0),               // reserved
          this._u16(1),               // frame_count
          new Uint8Array(32),         // compressorname
          this._u16(0x0018), this._u16(0xffff), // depth / pre_defined
          this._box('avcC', avcc)
        );

        const smhd = this._fullbox('smhd', 0, 0, this._u16(0), this._u16(0));
        const dinfDref = this._fullbox('dref', 0, 0, this._u32(1), this._fullbox('url ', 0, 1));
        const dinf = this._box('dinf', dinfDref);

        const stbl = this._box('stbl',
          this._fullbox('stsd', 0, 0, this._u32(1), avc1),
          (() => {
            const entries = [];
            for (const [c, d] of sttsEntries) entries.push(this._u32(c), this._u32(d));
            return this._fullbox('stts', 0, 0, this._u32(sttsEntries.length), ...entries);
          })(),
          this._fullbox('stsc', 0, 0, this._u32(sampleCount ? 1 : 0), this._u32(sampleCount ? 1 : 0), this._u32(1), this._u32(1)),
          this._fullbox('stco', 0, 0, this._u32(sampleCount), ...offsets.map(o => this._u32(o))),
          this._fullbox('stsz', 0, 0, this._u32(0), this._u32(sampleCount), ...stsz.map(x => this._u32(x))),
          (() => {
            if (!stss.length) return new Uint8Array(0);
            return this._fullbox('stss', 0, 0, this._u32(stss.length), ...stss.map(x => this._u32(x)));
          })()
        );

        // 固定帧率 → 保持默认（无 ctts）

        const minf = this._box('minf', smhd, dinf, stbl);
        const hdlr = this._fullbox('hdlr', 0, 0,
          this._u32(0), this._str('vide'), this._u32(0), this._u32(0), this._u32(0),
          this._str('VideoHandler'), this._u8(0));
        const mdhd = this._fullbox('mdhd', 0, 0,
          this._u32(0), this._u32(0), this._u32(ts), this._u32(duration),
          this._u16(0x55C4), this._u16(0));
        const mdia = this._box('mdia', mdhd, hdlr, minf);

        const tkhd = this._fullbox('tkhd', 0, 7,
          this._u32(0), this._u32(0),            // creation / modification
          this._u32(1),                          // track_id
          this._u32(0),                          // reserved
          this._u32(duration),                   // duration
          this._u32(0), this._u32(0),            // reserved
          this._u16(0), this._u16(0),            // layer / alt group
          this._u16(0),                          // volume
          this._u16(0),                          // reserved
          // matrix (unity)
          this._u32(0x00010000), this._u32(0), this._u32(0),
          this._u32(0), this._u32(0x00010000), this._u32(0),
          this._u32(0), this._u32(0), this._u32(0x40000000),
          this._u32(this.width << 16), this._u32(this.height << 16) // width/height 16.16
        );
        const trak = this._box('trak', tkhd, mdia);

        const mvhd = this._fullbox('mvhd', 0, 0,
          this._u32(0), this._u32(0),            // timescale=0? no: creation, modification
          this._u32(ts), this._u32(duration),
          this._u32(0x00010000),                 // rate
          this._u16(0x0100), this._u16(0),       // volume, reserved
          this._u32(0), this._u32(0),            // reserved
          // matrix
          this._u32(0x00010000), this._u32(0), this._u32(0),
          this._u32(0), this._u32(0x00010000), this._u32(0),
          this._u32(0), this._u32(0), this._u32(0x40000000),
          new Uint8Array(24),                    // pre_defined
          this._u32(2)                           // next_track_id
        );
        return this._box('moov', mvhd, trak);
      };

      // ftyp
      const ftyp = this._box('ftyp',
        this._str('isom'),
        this._u32(0x200),        // minor version
        this._str('isom'), this._str('avc1'), this._str('mp42')
      );

      // 第一遍：mdat 起始 = ftypSize + mdatSize；mdat 之后是 moov。
      // stco 的 chunk offset 指向 mdat 内部绝对位置 = ftypSize + 8 + 各样本累计。
      const mdatDataStart = ftypSize + 8;
      const moov1 = buildMoovReal(0); // 仅为量长度
      const moovSize = moov1.byteLength;
      void moov1; void buildMoov;
      const dataOffset = ftypSize + mdatSize + moovSize; // 不对——mdat 在 moov 前
      // 布局：ftyp + mdat + moov → 数据起始 = ftypSize + 8（mdat 头），stco offset 与 moov 无关。
      void dataOffset;

      this._push(ftyp);
      // mdat 整体组装：头(8) + 全部样本
      const mdatBox = new Uint8Array(8 + mdatPayload);
      mdatBox.set(this._u32(8 + mdatPayload), 0);
      mdatBox.set(this._str('mdat'), 4);
      {
        let o = 8;
        for (const smp of this.samples) { mdatBox.set(smp.data instanceof Uint8Array ? smp.data : new Uint8Array(smp.data), o); o += smp.data.byteLength; }
      }
      this._push(mdatBox);
      const moov = buildMoovReal(mdatDataStart);
      this._push(moov);

      return new Blob(this.chunks, { type: 'video/mp4' });
    }
  }

  // ---------- 工具 ----------
  function pickEncoderCodec() {
    const candidates = ['avc1.640033', 'avc1.640032', 'avc1.640029', 'avc1.42E01F', 'avc1.42E01E'];
    for (const codec of candidates) {
      try {
        const support = VideoEncoder.isConfigSupported({
          codec, width: 1280, height: 720, bitrate: 4_000_000, framerate: 30,
          avc: { format: 'avc' },   // AVCC 格式（长度前缀），muxer 需要
        });
        // isConfigSupported 同步返回 Support 对象（Chrome 94+ 为 Promise）——统一 await
      } catch (_) {}
    }
    return null;
  }

  async function selectEncoder(width, height, fps, bitrate) {
    const codecs = ['avc1.640033', 'avc1.640032', 'avc1.640029', 'avc1.42E01F', 'avc1.42E01E'];
    // 两轮：先硬编偏好；环境没有硬编时回落软编（headless/部分移动浏览器）
    for (const hw of ['prefer-hardware', 'no-preference']) {
      for (const codec of codecs) {
        try {
          const cfg = {
            codec, width, height, bitrate, framerate: fps,
            avc: { format: 'avc' },
            latencyMode: 'quality',
            hardwareAcceleration: hw,
          };
          const s = await VideoEncoder.isConfigSupported(cfg);
          if (s && s.supported) return cfg;
        } catch (_) {}
      }
    }
    return null;
  }

  // demux：解析 MP4 的 moov→trak→stbl，拿到样本表 + avcC。
  // 内存策略：不把整个文件读进内存——只分窗读 box 头与 moov（样本表），
  // 样本数据在解码时按需从 Blob 分窗读（见 ensureData），低内存设备不再有整文件缓冲。
  // 轨选择：遍历所有 trak，取「视频轨」（stsd 内含 avc1+avcC）；音轨/字幕轨一律忽略。
  // 不支持：分段式 MP4（moof）、HEVC/VP9/AV1 源（明确报错）。
  async function demuxMp4(fileOrUrl, onProgress) {
    // 统一成 Blob（字符串 URL → fetch().blob()；都不整读进内存）
    const blob = fileOrUrl instanceof Blob ? fileOrUrl
      : (fileOrUrl instanceof ArrayBuffer ? new Blob([fileOrUrl]) : await (await fetch(fileOrUrl)).blob());

    const readBuf = async (off, len) => new Uint8Array(await blob.slice(off, off + len).arrayBuffer());

    // —— 顶层遍历：逐个读 box 头（mdat 跳过不读），定位 moov / 检测 fMP4 ——
    let moovBuf = null, fragmented = false;
    let off = 0;
    while (off + 8 <= blob.size) {
      const hdr = await readBuf(off, 16);
      const hdv = new DataView(hdr.buffer, hdr.byteOffset, hdr.byteLength);
      let size = hdv.getUint32(0, false);
      const type = String.fromCharCode(hdr[4], hdr[5], hdr[6], hdr[7]);
      let headerSize = 8;
      if (size === 1) { size = Number(hdv.getBigUint64(8, false)); headerSize = 16; }
      else if (size === 0) { size = blob.size - off; }
      if (size < headerSize || off + size > blob.size) throw new Error('MP4: box 结构损坏');
      if (type === 'moof') fragmented = true;
      if (type === 'moov') {
        if (size > 256 * 1024 * 1024) throw new Error('MP4: moov 异常过大');
        moovBuf = await readBuf(off, size);   // moov 全量（样本表通常 < 2MB）
        break;
      }
      off += size;
    }
    if (!moovBuf) throw new Error('MP4: 未找到 moov（仅支持 MP4 源）');
    if (fragmented) throw new Error('MP4: 分段式封装（fMP4/moof）暂不支持，请用普通 MP4 源');

    // —— moov 内部解析工具（坐标都相对 moovBuf）——
    const dv = new DataView(moovBuf.buffer, moovBuf.byteOffset, moovBuf.byteLength);
    const boxType = (o) => String.fromCharCode(moovBuf[o + 4], moovBuf[o + 5], moovBuf[o + 6], moovBuf[o + 7]);
    const walk = (start, end, cb) => {
      let o = start;
      while (o + 8 <= end) {
        let size = dv.getUint32(o, false);
        const type = boxType(o);
        let h = 8;
        if (size === 1) { size = Number(dv.getBigUint64(o + 8, false)); h = 16; }
        else if (size === 0) { size = end - o; }
        if (size < h || o + size > end) break;
        cb(type, o + h, o + size);
        o += size;
      }
    };

    // —— 解析单个 trak 的全部样本表字段（一次遍历收齐）——
    function parseTrak(trakStart, trakEnd) {
      const c = { timescale: 90000, avcC: null, hevc: false, isVideo: false,
        sizes: [], chunkOffsets: [], stsc: [], stts: [], keyframes: new Set(), w: 0, h: 0 };
      walk(trakStart, trakEnd, (t, s, e) => {
        if (t !== 'mdia') return;
        walk(s, e, (t2, s2, e2) => {
          if (t2 === 'mdhd') {
            const v = dv.getUint8(s2);
            const base = v === 1 ? s2 + 4 + 16 : s2 + 4 + 8;
            c.timescale = dv.getUint32(base + 4, false) || c.timescale;
          } else if (t2 === 'minf') {
            walk(s2, e2, (t3, s3, e3) => {
              if (t3 !== 'stbl') return;
              walk(s3, e3, (t4, s4) => {
                if (t4 === 'stsd') {
                  const cnt = dv.getUint32(s4 + 4, false);
                  let o = s4 + 8;
                  for (let i = 0; i < cnt; i++) {
                    const entrySize = dv.getUint32(o, false);
                    const entryType = boxType(o);
                    // VisualSampleEntry：宽高在 box 起始 +32/+34
                    if (entryType === 'avc1') { c.isVideo = true; c.w = dv.getUint16(o + 32, false); c.h = dv.getUint16(o + 34, false); }
                    if (entryType === 'hvc1' || entryType === 'hev1') { c.hevc = true; c.isVideo = true; }
                    // 子 box 在固定区 78 字节之后（avcC 等）
                    let p = o + 8 + 78;
                    const entryEnd = o + entrySize;
                    while (p + 8 <= entryEnd) {
                      const cs = dv.getUint32(p, false);
                      const ct = boxType(p);
                      if (ct === 'avcC') { c.avcC = moovBuf.slice(p + 8, p + cs); c.isVideo = true; break; }
                      p += cs;
                      if (cs < 8) break;
                    }
                    o += entrySize;
                  }
                } else if (t4 === 'stsz') {
                  const fixed = dv.getUint32(s4 + 4, false);
                  const n = dv.getUint32(s4 + 8, false);
                  if (fixed !== 0) { for (let i = 0; i < n; i++) c.sizes.push(fixed); }
                  else { for (let i = 0; i < n; i++) c.sizes.push(dv.getUint32(s4 + 12 + i * 4, false)); }
                } else if (t4 === 'stco') {
                  const n = dv.getUint32(s4 + 4, false);
                  for (let i = 0; i < n; i++) c.chunkOffsets.push(dv.getUint32(s4 + 8 + i * 4, false));
                } else if (t4 === 'co64') {
                  const n = dv.getUint32(s4 + 4, false);
                  for (let i = 0; i < n; i++) c.chunkOffsets.push(Number(dv.getBigUint64(s4 + 8 + i * 8, false)));
                } else if (t4 === 'stsc') {
                  const n = dv.getUint32(s4 + 4, false);
                  for (let i = 0; i < n; i++) c.stsc.push({ first: dv.getUint32(s4 + 8 + i * 12, false), per: dv.getUint32(s4 + 12 + i * 12, false) });
                } else if (t4 === 'stts') {
                  const n = dv.getUint32(s4 + 4, false);
                  for (let i = 0; i < n; i++) c.stts.push({ count: dv.getUint32(s4 + 8 + i * 8, false), delta: dv.getUint32(s4 + 12 + i * 8, false) });
                } else if (t4 === 'stss') {
                  const n = dv.getUint32(s4 + 4, false);
                  for (let i = 0; i < n; i++) c.keyframes.add(dv.getUint32(s4 + 8 + i * 4, false) - 1);
                }
              });
            });
          }
        });
      });
      return c;
    }

    // —— 遍历所有 trak，选「视频轨」（stsd 含 avc1+avcC）——
    const candidates = [];
    walk(8, moovBuf.length, (t, s, e) => { if (t === 'trak') candidates.push(parseTrak(s, e)); });
    if (!candidates.length) throw new Error('MP4: 未找到任何轨');
    const videoTrak = candidates.find(c => c.avcC);
    if (!videoTrak) {
      if (candidates.some(c => c.hevc)) throw new Error('源视频为 H.265，浏览器解码器不支持，请用 H.264 源');
      throw new Error('MP4: 未找到 H.264 视频轨（文件可能只有音轨）');
    }

    if (!videoTrak.sizes.length || !videoTrak.chunkOffsets.length) throw new Error('MP4: 样本表为空');

    // —— stco/stsc 展平：chunk → 样本 offset ——
    const samples = [];
    let si = 0;
    const perChunk = (chunkIdx) => {
      let cur = null;
      for (const e of videoTrak.stsc) { if (chunkIdx >= e.first) cur = e; else break; }
      return cur ? cur.per : 1;
    };
    for (let c = 0; c < videoTrak.chunkOffsets.length && si < videoTrak.sizes.length; c++) {
      let p = videoTrak.chunkOffsets[c];
      const n = perChunk(c + 1);
      for (let k = 0; k < n && si < videoTrak.sizes.length; k++) {
        samples.push({ off: p, size: videoTrak.sizes[si] });
        p += videoTrak.sizes[si];
        si++;
      }
    }
    // stts 展平成 dts
    const dtsList = [];
    let t0 = 0;
    for (const e of videoTrak.stts) for (let i = 0; i < e.count; i++) { dtsList.push(t0); t0 += e.delta; }

    return {
      blob, fileSize: blob.size,
      width: videoTrak.w, height: videoTrak.h, timescale: videoTrak.timescale,
      samples: samples.map((s, i) => ({ ...s, dts: dtsList[i] ?? i, key: videoTrak.keyframes.has(i) })),
      avcC: videoTrak.avcC,
    };
  }

  // ---------- 合成布局 ----------
  function layoutGrid(count, layout) {
    if (layout === 'horizontal') return { cols: count, rows: 1 };
    if (layout === 'top1-bottom2' || layout === 'top2-bottom1') return { cols: 2, rows: 2 };
    if (layout === 'grid-4') return { cols: 2, rows: 2 };
    return { cols: 1, rows: count }; // vertical
  }
  function layoutRect(count, layout, i, vw, vh) {
    if (layout === 'top1-bottom2') {
      if (i === 0) return { x: vw * 0.5, y: 0, w: vw, h: vh };
      if (i === 1) return { x: 0, y: vh, w: vw, h: vh };
      return { x: vw, y: vh, w: vw, h: vh };
    }
    if (layout === 'top2-bottom1') {
      if (i === 0) return { x: 0, y: 0, w: vw, h: vh };
      if (i === 1) return { x: vw, y: 0, w: vw, h: vh };
      return { x: vw * 0.5, y: vh, w: vw, h: vh };
    }
    const { cols } = layoutGrid(count, layout);
    if (layout === 'horizontal') return { x: i * vw, y: 0, w: vw, h: vh };
    if (layout === 'grid-4') return { x: (i % 2) * vw, y: Math.floor(i / 2) * vh, w: vw, h: vh };
    return { x: 0, y: i * vh, w: vw, h: vh }; // vertical
  }

  // ---------- 主导出流程 ----------
  // inputs: [{ file|url, start, end }]
  // opts: { width, height, fps, bitrate, layout, videoCount, onProgress(stage, pct, info), shouldCancel() }
  async function exportComposite(inputs, opts) {
    const {
      width: vw, height: vh, fps, bitrate, layout, videoCount,
      onProgress = () => {}, shouldCancel = () => false,
    } = opts;

    const encCfg = await selectEncoder(vw, vh, fps, bitrate);
    if (!encCfg) throw new Error('浏览器不支持 WebCodecs H.264 编码');

    // 低内存设备：收紧画布上限与解码前瞻窗口（防 OOM 被系统杀）
    const lowMem = (navigator.deviceMemory || 8) <= 4;

    // 画布
    let cw, ch;
    if (layout === 'horizontal') { cw = vw * videoCount; ch = vh; }
    else if (layout === 'grid-4' || ((layout === 'top1-bottom2' || layout === 'top2-bottom1') && videoCount === 3)) { cw = vw * 2; ch = vh * 2; }
    else { cw = vw; ch = vh * videoCount; }
    const maxPixels = lowMem ? 4_000_000 : 8_000_000;
    if (cw * ch > maxPixels) throw new Error(`画布太大 (${cw}×${ch})，请降低分辨率`);

    const canvas = new OffscreenCanvas(cw, ch);
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cw, ch);

    // 解码器装配
    const totalFrames = Math.ceil(opts.durationSec * fps);
    const frameIntervalUs = 1e6 / fps;

    const muxer = new Mp4Writer(cw, ch, fps);
    let encDescription = null;   // 编码器输出的 avcC record（第一个 key chunk 携带）

    // 逐视频 demux（一次全部完成，便于按帧号取齐）
    const demuxes = [];
    for (let i = 0; i < inputs.length; i++) {
      const inp = inputs[i];
      onProgress('demux', (i + 0.5) / inputs.length, inp.name || `视频${i + 1}`);
      const d = await demuxMp4(inp.file || inp.url);
      d.name = inp.name; d.trimStart = inp.start; d.trimEnd = inp.end;
      demuxes.push(d);
    }

    // 时间基准：输出第 fi 帧对应每路源时间 start + fi/fps（截到 end）
    // 为每路建「源 sample 索引 → 输出帧」的取帧计划
    const plans = demuxes.map(d => {
      const ts = d.timescale;
      const startTs = d.trimStart * ts;
      const endTs = Math.min(d.trimEnd * ts, d.samples.length ? d.samples[d.samples.length - 1].dts + ts : Infinity);
      const idxs = [];
      for (let f = 0; f < totalFrames; f++) {
        const target = startTs + (f / fps) * ts;
        if (target > endTs) break;
        // 二分找 ≤ target 的最近 sample（dts 单调）
        let lo = 0, hi = d.samples.length - 1, ans = 0;
        while (lo <= hi) { const mid = (lo + hi) >> 1; if (d.samples[mid].dts <= target) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
        idxs.push(ans);
      }
      return idxs;
    });

    // 编码器
    let encError = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (!encDescription && meta && meta.decoderConfig && meta.decoderConfig.description) {
          encDescription = new Uint8Array(meta.decoderConfig.description);
        }
        const d = new Uint8Array(chunk.byteLength);
        chunk.copyTo(d);
        // AVCC → AnnexB 无需转换：decoder 输出就是 AVCC 长度前缀（format: 'avc'）
        muxer.addFrame(d, {
          cts: Math.round(chunk.timestamp / 1e6 * muxer.timescale),
          dts: Math.round((chunk.timestamp - (chunk.duration || 0) * 0) / 1e6 * muxer.timescale),
          key: chunk.type === 'key',
        });
      },
      error: (e) => { encError = e; },
    });
    encoder.configure({ ...encCfg, width: cw, height: ch, bitrate, framerate: fps });

    // 帧内解码状态：每路一个 decoder 轮流取帧太慢 → 用「按需窗口解码」：
    // 对每路保持一个独立 decoder，按输出帧序消费 decodeQueue。
    // 简化实现：逐输出帧循环，各路把需要的 sample 喂给各自 decoder（keyframe 起步）。
    const decoders = demuxes.map(() => null);
    const decCursor = demuxes.map(() => 0);   // 下一个未解码 sample
    const decFrames = demuxes.map(() => []);  // 已解出的帧队列（VideoFrame）
    let decErr = demuxes.map(() => null);
    const eofFlushed = demuxes.map(() => false);   // EOF flush 每路只做一次
    // 事件驱动取帧：dts → { resolve, reject }，输出回调直接唤醒，避免轮询延迟
    const pendingTakes = demuxes.map(() => new Map());

    function deliverFrame(i, frame) {
      if (!pendingTakes[i].size) return false;
      const d = demuxes[i];
      const dts = Math.round(frame.timestamp / 1e6 * d.timescale);
      // 找时间最近的 pending（硬解器可能微调 timestamp，精确匹配不可靠）
      let bestDts = -1, bestDiff = Infinity;
      for (const key of pendingTakes[i].keys()) {
        const diff = Math.abs(key - dts);
        if (diff < bestDiff) { bestDiff = diff; bestDts = key; }
      }
      const p = pendingTakes[i].get(bestDts);
      pendingTakes[i].delete(bestDts);
      p.resolve(frame);
      return true;
    }

    function makeDecoder(i) {
      const d = demuxes[i];
      const dec = new VideoDecoder({
        output: (frame) => {
          if (!deliverFrame(i, frame)) decFrames[i].push(frame);
        },
        error: (e) => {
          // 单帧解码失败不致命：记录后重置解码器（下帧从关键帧重启），等待者用邻近帧兜底
          console.warn('[wce] decoder', i, 'error:', String(e && e.message || e).slice(0, 160), 'cursor', decCursor[i]);
          decErr[i] = null;
          try { dec.close(); } catch (_) {}
          decoders[i] = makeDecoder(i);
          // 从当前 cursor 之后的下一个关键帧重启
          let k = decCursor[i];
          while (k < d.samples.length && !d.samples[k].key) k++;
          decCursor[i] = Math.min(k, d.samples.length);
          decFrames[i].length = 0;
          for (const [, p] of pendingTakes[i]) p.reject(new Error('FRAME_SKIP'));
          pendingTakes[i].clear();
        },
      });
      // 需要 SPS/PPS：用 avcC 拼 description（avcC 本身就是 description）
      dec.configure({
        codec: 'avc1.640029',
        codedWidth: d.width || vw, codedHeight: d.height || vh,
        description: d.avcC,
      });
      return dec;
    }

    // 前瞻窗口：解码器始终比消费点多喂 LOOKAHEAD 帧，输出按播出顺序自然到达，
    // 全程无需 flush（只在喂完整个视频的 EOF 时 flush 一次收尾）。
    // 前瞻窗口按设备内存收紧（每帧约 3MB 原生内存）
    const LOOKAHEAD = lowMem ? 8 : 12;

    // 每路缓存一个数据窗（默认 4MB）：样本按序消费，命中窗口直接取，越界重读
    const dataWin = demuxes.map(() => null);   // { start, end, u8 }
    async function ensureData(i, off, size) {
      const d = demuxes[i];
      if (d.win && off >= d.win.start && off + size <= d.win.end) {
        return d.win.u8.subarray(off - d.win.start, off - d.win.start + size);
      }
      const WIN = lowMem ? 2 * 1024 * 1024 : 4 * 1024 * 1024;
      const start = Math.max(0, off);
      const end = Math.min(d.fileSize, Math.max(start + WIN, start + size));
      const u8 = new Uint8Array(await d.blob.slice(start, end).arrayBuffer());
      d.win = { start, end, u8 };
      return u8.subarray(off - start, off - start + size);
    }

    const needSample = async (i, idx) => {
      // 确保解码器已喂到 idx + LOOKAHEAD（dts 顺序喂入，倒退 seek 时重置解码器）
      const d = demuxes[i];
      if (!decoders[i]) decoders[i] = makeDecoder(i);
      if (decErr[i]) throw decErr[i];
      // 找到覆盖 idx 的关键帧
      let kf = 0;
      for (let k = idx; k >= 0; k--) { if (d.samples[k].key) { kf = k; break; } }
      if (decCursor[i] === 0 || kf < decCursor[i]) {
        // 倒退 seek —— 重置解码器
        try { decoders[i].close(); } catch (_) {}
        decoders[i] = makeDecoder(i);
        decCursor[i] = kf;
        decFrames[i].length = 0;
        eofFlushed[i] = false;
      }
      if (idx >= d.samples.length) throw new Error('plan idx ' + idx + ' >= samples ' + d.samples.length + ' (name=' + (d.name || '?') + ')');
      const upto = Math.min(d.samples.length, idx + 1 + LOOKAHEAD);
      while (decCursor[i] < upto) {
        const s = d.samples[decCursor[i]];
        // 样本数据按需从 Blob 分窗读（EncodedVideoChunk 内部会拷贝）
        const data = await ensureData(i, s.off, s.size);
        decoders[i].decode(new EncodedVideoChunk({
          type: s.key ? 'key' : 'delta',
          timestamp: Math.round(s.dts / d.timescale * 1e6),
          data,
        }));
        decCursor[i]++;
      }
    };

    const takeFrame = (i, idx) => new Promise((resolve, reject) => {
      const d = demuxes[i];
      const wantDts = d.samples[idx].dts;
      const tolerance = Math.round(0.5 / 30 * 1e6 * d.timescale / 1e6 * 1e6); // 半帧容差（按输出帧率 30fps 折算）
      const toleranceTs = Math.round(0.5 * (1 / 30) * d.timescale * (30 / 30)); // 半个输出帧间隔
      const tTol = Math.max(1, Math.round(0.5 * d.timescale / 30));
      // 已在队列 → 取时间最近的
      let qi = -1, bestDiff = Infinity;
      for (let k = 0; k < decFrames[i].length; k++) {
        const ts = Math.round(decFrames[i][k].timestamp / 1e6 * d.timescale);
        const diff = Math.abs(ts - wantDts);
        if (diff < bestDiff) { bestDiff = diff; qi = k; }
      }
      if (qi >= 0 && bestDiff <= tTol) {
        const got = decFrames[i].splice(qi, 1)[0];
        // 队列瘦身：丢掉早于 wantDts 的帧
        for (let k = decFrames[i].length - 1; k >= 0; k--) {
          const ts = Math.round(decFrames[i][k].timestamp / 1e6 * d.timescale);
          if (ts < wantDts - tTol) { decFrames[i][k].close(); decFrames[i].splice(k, 1); }
        }
        return resolve(got);
      }
      // EOF 已 flush 仍没有 → 真缺失
      if (eofFlushed[i] && decCursor[i] >= d.samples.length) {
        // 兜底：用队列里最后一帧补位（解码失败的帧跳过，画面冻结一帧）
        if (decFrames[i].length) {
          const last = decFrames[i].pop();
          return resolve(last);
        }
        return reject(new Error('解码器未产出帧 idx=' + idx));
      }
      // 注册等待，输出回调到达即唤醒；15s 超时兜底
      const timer = setTimeout(() => {
        pendingTakes[i].delete(wantDts);
        reject(new Error('解码等待超时 idx=' + idx));
      }, 15000);
      pendingTakes[i].set(wantDts, {
        resolve: (f) => { clearTimeout(timer); resolve(f); },
        reject: (e) => {
          clearTimeout(timer);
          if (e && e.message === 'FRAME_SKIP') {
            // 用队列里 dts 最近的帧补位；队列空则给一个 1×1 黑帧占位
            if (decFrames[i].length) return resolve(decFrames[i].pop());
            const black = new VideoFrame(new Uint8Array(3), { format: 'RGB', codedWidth: 1, codedHeight: 1, timestamp: 0 });
            return resolve(black);
          }
          reject(e);
        },
      });
      // 若该路已喂完（光标到 EOF）且不在等待新输入，主动 flush 触发产出
      if (decCursor[i] >= d.samples.length && !eofFlushed[i]) {
        eofFlushed[i] = true;
        decoders[i].flush().catch(e => { clearTimeout(timer); reject(e); });
      }
    });

    // 主循环
    for (let f = 0; f < totalFrames; f++) {
      if (shouldCancel()) { try { encoder.close(); } catch (_) {} throw new Error('EXPORT_CANCELLED'); }
      if (encError) throw encError;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, cw, ch);

      const frames = [];
      for (let i = 0; i < inputs.length; i++) {
        if (f >= plans[i].length) continue;   // 该路已到结尾，留黑
        const idx = plans[i][f];
        await needSample(i, idx);
        const frame = await takeFrame(i, idx);
        frames.push({ i, frame });
      }
      for (const { i, frame } of frames) {
        const r = layoutRect(videoCount, layout, i, vw, vh);
        ctx.drawImage(frame, r.x, r.y, r.w, r.h);
      }
      for (const { frame } of frames) frame.close();

      const timestamp = Math.round(f * frameIntervalUs);
      const keyEvery = Math.max(1, Math.round(fps * 2)); // 2 秒一个关键帧
      // VideoFrame 持有原生位图内存（1080p 约 9MB/帧），encode 后必须立即 close，
      // 否则 300 帧全靠 GC 回收，移动端会直接 OOM 被系统杀掉
      const outFrame = new VideoFrame(canvas, { timestamp, duration: Math.round(frameIntervalUs) });
      encoder.encode(outFrame, { keyFrame: f % keyEvery === 0 });
      outFrame.close();
      if (encoder.encodeQueueSize > 8) {
        const qStart = performance.now();
        await new Promise((r, rej) => { const t = setInterval(() => {
          if (encError) { clearInterval(t); rej(encError); return; }
          if (encoder.encodeQueueSize <= 4 || performance.now() - qStart > 60000) { clearInterval(t); r(); }
        }, 4); });
      }

      if (f % Math.max(1, Math.floor(fps)) === 0 || f === totalFrames - 1) {
        onProgress('encode', (f + 1) / totalFrames, { frame: f + 1, total: totalFrames });
      }
    }

    await encoder.flush();
    encoder.close();
    for (const d of decoders) { try { d && d.close(); } catch (_) {} }
    for (const list of decFrames) for (const f of list) { try { f.close(); } catch (_) {} }

    onProgress('mux', 1, null);
    // 必须用编码器自己的 avcC（其 SPS 尺寸=编码尺寸），源视频的 SPS 尺寸不同会导致解码错乱
    const blob = muxer.finish(encDescription || (demuxes.length ? demuxes[0].avcC : null));
    return blob;
  }

  // ---------- 对外 ----------
  window.WebCodecsExport = {
    isSupported: () =>
      typeof window.VideoEncoder === 'function' &&
      typeof window.VideoDecoder === 'function' &&
      typeof window.OffscreenCanvas === 'function' &&
      typeof window.VideoFrame === 'function' &&
      typeof window.EncodedVideoChunk === 'function',
    exportComposite,
    selectEncoder,
  };
})();
