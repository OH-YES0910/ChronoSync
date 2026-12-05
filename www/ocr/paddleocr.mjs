var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn2, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb2, mod) => function __require2() {
  try {
    return mod || (0, cb2[__getOwnPropNames(cb2)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to2, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to2, key) && key !== except)
        __defProp(to2, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to2;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/clipper-lib/clipper.js
var require_clipper = __commonJS({
  "Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/clipper-lib/clipper.js"(exports, module) {
    (function() {
      "use strict";
      var ClipperLib2 = {};
      ClipperLib2.version = "6.4.2.2";
      ClipperLib2.use_lines = true;
      ClipperLib2.use_xyz = false;
      var isNode = false;
      if (typeof module !== "undefined" && module.exports) {
        module.exports = ClipperLib2;
        isNode = true;
      } else {
        if (typeof define === "function" && define.amd) {
          define(ClipperLib2);
        }
        if (typeof document !== "undefined") window.ClipperLib = ClipperLib2;
        else self["ClipperLib"] = ClipperLib2;
      }
      var navigator_appName;
      if (!isNode) {
        var nav = navigator.userAgent.toString().toLowerCase();
        navigator_appName = navigator.appName;
      } else {
        var nav = "chrome";
        navigator_appName = "Netscape";
      }
      var browser = {};
      if (nav.indexOf("chrome") != -1 && nav.indexOf("chromium") == -1) browser.chrome = 1;
      else browser.chrome = 0;
      if (nav.indexOf("chromium") != -1) browser.chromium = 1;
      else browser.chromium = 0;
      if (nav.indexOf("safari") != -1 && nav.indexOf("chrome") == -1 && nav.indexOf("chromium") == -1) browser.safari = 1;
      else browser.safari = 0;
      if (nav.indexOf("firefox") != -1) browser.firefox = 1;
      else browser.firefox = 0;
      if (nav.indexOf("firefox/17") != -1) browser.firefox17 = 1;
      else browser.firefox17 = 0;
      if (nav.indexOf("firefox/15") != -1) browser.firefox15 = 1;
      else browser.firefox15 = 0;
      if (nav.indexOf("firefox/3") != -1) browser.firefox3 = 1;
      else browser.firefox3 = 0;
      if (nav.indexOf("opera") != -1) browser.opera = 1;
      else browser.opera = 0;
      if (nav.indexOf("msie 10") != -1) browser.msie10 = 1;
      else browser.msie10 = 0;
      if (nav.indexOf("msie 9") != -1) browser.msie9 = 1;
      else browser.msie9 = 0;
      if (nav.indexOf("msie 8") != -1) browser.msie8 = 1;
      else browser.msie8 = 0;
      if (nav.indexOf("msie 7") != -1) browser.msie7 = 1;
      else browser.msie7 = 0;
      if (nav.indexOf("msie ") != -1) browser.msie = 1;
      else browser.msie = 0;
      ClipperLib2.biginteger_used = null;
      var dbits;
      var canary = 244837814094590;
      var j_lm = (canary & 16777215) == 15715070;
      function BigInteger(a, b, c) {
        ClipperLib2.biginteger_used = 1;
        if (a != null)
          if ("number" == typeof a && "undefined" == typeof b) this.fromInt(a);
          else if ("number" == typeof a) this.fromNumber(a, b, c);
          else if (b == null && "string" != typeof a) this.fromString(a, 256);
          else this.fromString(a, b);
      }
      function nbi() {
        return new BigInteger(null, void 0, void 0);
      }
      function am1(i, x, w, j2, c, n) {
        while (--n >= 0) {
          var v = x * this[i++] + w[j2] + c;
          c = Math.floor(v / 67108864);
          w[j2++] = v & 67108863;
        }
        return c;
      }
      function am2(i, x, w, j2, c, n) {
        var xl2 = x & 32767, xh2 = x >> 15;
        while (--n >= 0) {
          var l = this[i] & 32767;
          var h = this[i++] >> 15;
          var m = xh2 * l + h * xl2;
          l = xl2 * l + ((m & 32767) << 15) + w[j2] + (c & 1073741823);
          c = (l >>> 30) + (m >>> 15) + xh2 * h + (c >>> 30);
          w[j2++] = l & 1073741823;
        }
        return c;
      }
      function am3(i, x, w, j2, c, n) {
        var xl2 = x & 16383, xh2 = x >> 14;
        while (--n >= 0) {
          var l = this[i] & 16383;
          var h = this[i++] >> 14;
          var m = xh2 * l + h * xl2;
          l = xl2 * l + ((m & 16383) << 14) + w[j2] + c;
          c = (l >> 28) + (m >> 14) + xh2 * h;
          w[j2++] = l & 268435455;
        }
        return c;
      }
      if (j_lm && navigator_appName == "Microsoft Internet Explorer") {
        BigInteger.prototype.am = am2;
        dbits = 30;
      } else if (j_lm && navigator_appName != "Netscape") {
        BigInteger.prototype.am = am1;
        dbits = 26;
      } else {
        BigInteger.prototype.am = am3;
        dbits = 28;
      }
      BigInteger.prototype.DB = dbits;
      BigInteger.prototype.DM = (1 << dbits) - 1;
      BigInteger.prototype.DV = 1 << dbits;
      var BI_FP = 52;
      BigInteger.prototype.FV = Math.pow(2, BI_FP);
      BigInteger.prototype.F1 = BI_FP - dbits;
      BigInteger.prototype.F2 = 2 * dbits - BI_FP;
      var BI_RM = "0123456789abcdefghijklmnopqrstuvwxyz";
      var BI_RC = new Array();
      var rr2, vv;
      rr2 = "0".charCodeAt(0);
      for (vv = 0; vv <= 9; ++vv) BI_RC[rr2++] = vv;
      rr2 = "a".charCodeAt(0);
      for (vv = 10; vv < 36; ++vv) BI_RC[rr2++] = vv;
      rr2 = "A".charCodeAt(0);
      for (vv = 10; vv < 36; ++vv) BI_RC[rr2++] = vv;
      function int2char(n) {
        return BI_RM.charAt(n);
      }
      function intAt(s, i) {
        var c = BI_RC[s.charCodeAt(i)];
        return c == null ? -1 : c;
      }
      function bnpCopyTo(r) {
        for (var i = this.t - 1; i >= 0; --i) r[i] = this[i];
        r.t = this.t;
        r.s = this.s;
      }
      function bnpFromInt(x) {
        this.t = 1;
        this.s = x < 0 ? -1 : 0;
        if (x > 0) this[0] = x;
        else if (x < -1) this[0] = x + this.DV;
        else this.t = 0;
      }
      function nbv(i) {
        var r = nbi();
        r.fromInt(i);
        return r;
      }
      function bnpFromString(s, b) {
        var k2;
        if (b == 16) k2 = 4;
        else if (b == 8) k2 = 3;
        else if (b == 256) k2 = 8;
        else if (b == 2) k2 = 1;
        else if (b == 32) k2 = 5;
        else if (b == 4) k2 = 2;
        else {
          this.fromRadix(s, b);
          return;
        }
        this.t = 0;
        this.s = 0;
        var i = s.length, mi = false, sh2 = 0;
        while (--i >= 0) {
          var x = k2 == 8 ? s[i] & 255 : intAt(s, i);
          if (x < 0) {
            if (s.charAt(i) == "-") mi = true;
            continue;
          }
          mi = false;
          if (sh2 == 0)
            this[this.t++] = x;
          else if (sh2 + k2 > this.DB) {
            this[this.t - 1] |= (x & (1 << this.DB - sh2) - 1) << sh2;
            this[this.t++] = x >> this.DB - sh2;
          } else
            this[this.t - 1] |= x << sh2;
          sh2 += k2;
          if (sh2 >= this.DB) sh2 -= this.DB;
        }
        if (k2 == 8 && (s[0] & 128) != 0) {
          this.s = -1;
          if (sh2 > 0) this[this.t - 1] |= (1 << this.DB - sh2) - 1 << sh2;
        }
        this.clamp();
        if (mi) BigInteger.ZERO.subTo(this, this);
      }
      function bnpClamp() {
        var c = this.s & this.DM;
        while (this.t > 0 && this[this.t - 1] == c) --this.t;
      }
      function bnToString(b) {
        if (this.s < 0) return "-" + this.negate().toString(b);
        var k2;
        if (b == 16) k2 = 4;
        else if (b == 8) k2 = 3;
        else if (b == 2) k2 = 1;
        else if (b == 32) k2 = 5;
        else if (b == 4) k2 = 2;
        else return this.toRadix(b);
        var km = (1 << k2) - 1, d, m = false, r = "", i = this.t;
        var p = this.DB - i * this.DB % k2;
        if (i-- > 0) {
          if (p < this.DB && (d = this[i] >> p) > 0) {
            m = true;
            r = int2char(d);
          }
          while (i >= 0) {
            if (p < k2) {
              d = (this[i] & (1 << p) - 1) << k2 - p;
              d |= this[--i] >> (p += this.DB - k2);
            } else {
              d = this[i] >> (p -= k2) & km;
              if (p <= 0) {
                p += this.DB;
                --i;
              }
            }
            if (d > 0) m = true;
            if (m) r += int2char(d);
          }
        }
        return m ? r : "0";
      }
      function bnNegate() {
        var r = nbi();
        BigInteger.ZERO.subTo(this, r);
        return r;
      }
      function bnAbs() {
        return this.s < 0 ? this.negate() : this;
      }
      function bnCompareTo(a) {
        var r = this.s - a.s;
        if (r != 0) return r;
        var i = this.t;
        r = i - a.t;
        if (r != 0) return this.s < 0 ? -r : r;
        while (--i >= 0)
          if ((r = this[i] - a[i]) != 0) return r;
        return 0;
      }
      function nbits(x) {
        var r = 1, t;
        if ((t = x >>> 16) != 0) {
          x = t;
          r += 16;
        }
        if ((t = x >> 8) != 0) {
          x = t;
          r += 8;
        }
        if ((t = x >> 4) != 0) {
          x = t;
          r += 4;
        }
        if ((t = x >> 2) != 0) {
          x = t;
          r += 2;
        }
        if ((t = x >> 1) != 0) {
          x = t;
          r += 1;
        }
        return r;
      }
      function bnBitLength() {
        if (this.t <= 0) return 0;
        return this.DB * (this.t - 1) + nbits(this[this.t - 1] ^ this.s & this.DM);
      }
      function bnpDLShiftTo(n, r) {
        var i;
        for (i = this.t - 1; i >= 0; --i) r[i + n] = this[i];
        for (i = n - 1; i >= 0; --i) r[i] = 0;
        r.t = this.t + n;
        r.s = this.s;
      }
      function bnpDRShiftTo(n, r) {
        for (var i = n; i < this.t; ++i) r[i - n] = this[i];
        r.t = Math.max(this.t - n, 0);
        r.s = this.s;
      }
      function bnpLShiftTo(n, r) {
        var bs2 = n % this.DB;
        var cbs = this.DB - bs2;
        var bm = (1 << cbs) - 1;
        var ds2 = Math.floor(n / this.DB), c = this.s << bs2 & this.DM, i;
        for (i = this.t - 1; i >= 0; --i) {
          r[i + ds2 + 1] = this[i] >> cbs | c;
          c = (this[i] & bm) << bs2;
        }
        for (i = ds2 - 1; i >= 0; --i) r[i] = 0;
        r[ds2] = c;
        r.t = this.t + ds2 + 1;
        r.s = this.s;
        r.clamp();
      }
      function bnpRShiftTo(n, r) {
        r.s = this.s;
        var ds2 = Math.floor(n / this.DB);
        if (ds2 >= this.t) {
          r.t = 0;
          return;
        }
        var bs2 = n % this.DB;
        var cbs = this.DB - bs2;
        var bm = (1 << bs2) - 1;
        r[0] = this[ds2] >> bs2;
        for (var i = ds2 + 1; i < this.t; ++i) {
          r[i - ds2 - 1] |= (this[i] & bm) << cbs;
          r[i - ds2] = this[i] >> bs2;
        }
        if (bs2 > 0) r[this.t - ds2 - 1] |= (this.s & bm) << cbs;
        r.t = this.t - ds2;
        r.clamp();
      }
      function bnpSubTo(a, r) {
        var i = 0, c = 0, m = Math.min(a.t, this.t);
        while (i < m) {
          c += this[i] - a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        if (a.t < this.t) {
          c -= a.s;
          while (i < this.t) {
            c += this[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += this.s;
        } else {
          c += this.s;
          while (i < a.t) {
            c -= a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c -= a.s;
        }
        r.s = c < 0 ? -1 : 0;
        if (c < -1) r[i++] = this.DV + c;
        else if (c > 0) r[i++] = c;
        r.t = i;
        r.clamp();
      }
      function bnpMultiplyTo(a, r) {
        var x = this.abs(), y = a.abs();
        var i = x.t;
        r.t = i + y.t;
        while (--i >= 0) r[i] = 0;
        for (i = 0; i < y.t; ++i) r[i + x.t] = x.am(0, y[i], r, i, 0, x.t);
        r.s = 0;
        r.clamp();
        if (this.s != a.s) BigInteger.ZERO.subTo(r, r);
      }
      function bnpSquareTo(r) {
        var x = this.abs();
        var i = r.t = 2 * x.t;
        while (--i >= 0) r[i] = 0;
        for (i = 0; i < x.t - 1; ++i) {
          var c = x.am(i, x[i], r, 2 * i, 0, 1);
          if ((r[i + x.t] += x.am(i + 1, 2 * x[i], r, 2 * i + 1, c, x.t - i - 1)) >= x.DV) {
            r[i + x.t] -= x.DV;
            r[i + x.t + 1] = 1;
          }
        }
        if (r.t > 0) r[r.t - 1] += x.am(i, x[i], r, 2 * i, 0, 1);
        r.s = 0;
        r.clamp();
      }
      function bnpDivRemTo(m, q, r) {
        var pm = m.abs();
        if (pm.t <= 0) return;
        var pt2 = this.abs();
        if (pt2.t < pm.t) {
          if (q != null) q.fromInt(0);
          if (r != null) this.copyTo(r);
          return;
        }
        if (r == null) r = nbi();
        var y = nbi(), ts2 = this.s, ms2 = m.s;
        var nsh = this.DB - nbits(pm[pm.t - 1]);
        if (nsh > 0) {
          pm.lShiftTo(nsh, y);
          pt2.lShiftTo(nsh, r);
        } else {
          pm.copyTo(y);
          pt2.copyTo(r);
        }
        var ys2 = y.t;
        var y0 = y[ys2 - 1];
        if (y0 == 0) return;
        var yt = y0 * (1 << this.F1) + (ys2 > 1 ? y[ys2 - 2] >> this.F2 : 0);
        var d1 = this.FV / yt, d2 = (1 << this.F1) / yt, e = 1 << this.F2;
        var i = r.t, j2 = i - ys2, t = q == null ? nbi() : q;
        y.dlShiftTo(j2, t);
        if (r.compareTo(t) >= 0) {
          r[r.t++] = 1;
          r.subTo(t, r);
        }
        BigInteger.ONE.dlShiftTo(ys2, t);
        t.subTo(y, y);
        while (y.t < ys2) y[y.t++] = 0;
        while (--j2 >= 0) {
          var qd2 = r[--i] == y0 ? this.DM : Math.floor(r[i] * d1 + (r[i - 1] + e) * d2);
          if ((r[i] += y.am(0, qd2, r, j2, 0, ys2)) < qd2) {
            y.dlShiftTo(j2, t);
            r.subTo(t, r);
            while (r[i] < --qd2) r.subTo(t, r);
          }
        }
        if (q != null) {
          r.drShiftTo(ys2, q);
          if (ts2 != ms2) BigInteger.ZERO.subTo(q, q);
        }
        r.t = ys2;
        r.clamp();
        if (nsh > 0) r.rShiftTo(nsh, r);
        if (ts2 < 0) BigInteger.ZERO.subTo(r, r);
      }
      function bnMod(a) {
        var r = nbi();
        this.abs().divRemTo(a, null, r);
        if (this.s < 0 && r.compareTo(BigInteger.ZERO) > 0) a.subTo(r, r);
        return r;
      }
      function Classic(m) {
        this.m = m;
      }
      function cConvert(x) {
        if (x.s < 0 || x.compareTo(this.m) >= 0) return x.mod(this.m);
        else return x;
      }
      function cRevert(x) {
        return x;
      }
      function cReduce(x) {
        x.divRemTo(this.m, null, x);
      }
      function cMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      function cSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      Classic.prototype.convert = cConvert;
      Classic.prototype.revert = cRevert;
      Classic.prototype.reduce = cReduce;
      Classic.prototype.mulTo = cMulTo;
      Classic.prototype.sqrTo = cSqrTo;
      function bnpInvDigit() {
        if (this.t < 1) return 0;
        var x = this[0];
        if ((x & 1) == 0) return 0;
        var y = x & 3;
        y = y * (2 - (x & 15) * y) & 15;
        y = y * (2 - (x & 255) * y) & 255;
        y = y * (2 - ((x & 65535) * y & 65535)) & 65535;
        y = y * (2 - x * y % this.DV) % this.DV;
        return y > 0 ? this.DV - y : -y;
      }
      function Montgomery(m) {
        this.m = m;
        this.mp = m.invDigit();
        this.mpl = this.mp & 32767;
        this.mph = this.mp >> 15;
        this.um = (1 << m.DB - 15) - 1;
        this.mt2 = 2 * m.t;
      }
      function montConvert(x) {
        var r = nbi();
        x.abs().dlShiftTo(this.m.t, r);
        r.divRemTo(this.m, null, r);
        if (x.s < 0 && r.compareTo(BigInteger.ZERO) > 0) this.m.subTo(r, r);
        return r;
      }
      function montRevert(x) {
        var r = nbi();
        x.copyTo(r);
        this.reduce(r);
        return r;
      }
      function montReduce(x) {
        while (x.t <= this.mt2)
          x[x.t++] = 0;
        for (var i = 0; i < this.m.t; ++i) {
          var j2 = x[i] & 32767;
          var u0 = j2 * this.mpl + ((j2 * this.mph + (x[i] >> 15) * this.mpl & this.um) << 15) & x.DM;
          j2 = i + this.m.t;
          x[j2] += this.m.am(0, u0, x, i, 0, this.m.t);
          while (x[j2] >= x.DV) {
            x[j2] -= x.DV;
            x[++j2]++;
          }
        }
        x.clamp();
        x.drShiftTo(this.m.t, x);
        if (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
      }
      function montSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      function montMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      Montgomery.prototype.convert = montConvert;
      Montgomery.prototype.revert = montRevert;
      Montgomery.prototype.reduce = montReduce;
      Montgomery.prototype.mulTo = montMulTo;
      Montgomery.prototype.sqrTo = montSqrTo;
      function bnpIsEven() {
        return (this.t > 0 ? this[0] & 1 : this.s) == 0;
      }
      function bnpExp(e, z) {
        if (e > 4294967295 || e < 1) return BigInteger.ONE;
        var r = nbi(), r2 = nbi(), g = z.convert(this), i = nbits(e) - 1;
        g.copyTo(r);
        while (--i >= 0) {
          z.sqrTo(r, r2);
          if ((e & 1 << i) > 0) z.mulTo(r2, g, r);
          else {
            var t = r;
            r = r2;
            r2 = t;
          }
        }
        return z.revert(r);
      }
      function bnModPowInt(e, m) {
        var z;
        if (e < 256 || m.isEven()) z = new Classic(m);
        else z = new Montgomery(m);
        return this.exp(e, z);
      }
      BigInteger.prototype.copyTo = bnpCopyTo;
      BigInteger.prototype.fromInt = bnpFromInt;
      BigInteger.prototype.fromString = bnpFromString;
      BigInteger.prototype.clamp = bnpClamp;
      BigInteger.prototype.dlShiftTo = bnpDLShiftTo;
      BigInteger.prototype.drShiftTo = bnpDRShiftTo;
      BigInteger.prototype.lShiftTo = bnpLShiftTo;
      BigInteger.prototype.rShiftTo = bnpRShiftTo;
      BigInteger.prototype.subTo = bnpSubTo;
      BigInteger.prototype.multiplyTo = bnpMultiplyTo;
      BigInteger.prototype.squareTo = bnpSquareTo;
      BigInteger.prototype.divRemTo = bnpDivRemTo;
      BigInteger.prototype.invDigit = bnpInvDigit;
      BigInteger.prototype.isEven = bnpIsEven;
      BigInteger.prototype.exp = bnpExp;
      BigInteger.prototype.toString = bnToString;
      BigInteger.prototype.negate = bnNegate;
      BigInteger.prototype.abs = bnAbs;
      BigInteger.prototype.compareTo = bnCompareTo;
      BigInteger.prototype.bitLength = bnBitLength;
      BigInteger.prototype.mod = bnMod;
      BigInteger.prototype.modPowInt = bnModPowInt;
      BigInteger.ZERO = nbv(0);
      BigInteger.ONE = nbv(1);
      function bnClone() {
        var r = nbi();
        this.copyTo(r);
        return r;
      }
      function bnIntValue() {
        if (this.s < 0) {
          if (this.t == 1) return this[0] - this.DV;
          else if (this.t == 0) return -1;
        } else if (this.t == 1) return this[0];
        else if (this.t == 0) return 0;
        return (this[1] & (1 << 32 - this.DB) - 1) << this.DB | this[0];
      }
      function bnByteValue() {
        return this.t == 0 ? this.s : this[0] << 24 >> 24;
      }
      function bnShortValue() {
        return this.t == 0 ? this.s : this[0] << 16 >> 16;
      }
      function bnpChunkSize(r) {
        return Math.floor(Math.LN2 * this.DB / Math.log(r));
      }
      function bnSigNum() {
        if (this.s < 0) return -1;
        else if (this.t <= 0 || this.t == 1 && this[0] <= 0) return 0;
        else return 1;
      }
      function bnpToRadix(b) {
        if (b == null) b = 10;
        if (this.signum() == 0 || b < 2 || b > 36) return "0";
        var cs2 = this.chunkSize(b);
        var a = Math.pow(b, cs2);
        var d = nbv(a), y = nbi(), z = nbi(), r = "";
        this.divRemTo(d, y, z);
        while (y.signum() > 0) {
          r = (a + z.intValue()).toString(b).substr(1) + r;
          y.divRemTo(d, y, z);
        }
        return z.intValue().toString(b) + r;
      }
      function bnpFromRadix(s, b) {
        this.fromInt(0);
        if (b == null) b = 10;
        var cs2 = this.chunkSize(b);
        var d = Math.pow(b, cs2), mi = false, j2 = 0, w = 0;
        for (var i = 0; i < s.length; ++i) {
          var x = intAt(s, i);
          if (x < 0) {
            if (s.charAt(i) == "-" && this.signum() == 0) mi = true;
            continue;
          }
          w = b * w + x;
          if (++j2 >= cs2) {
            this.dMultiply(d);
            this.dAddOffset(w, 0);
            j2 = 0;
            w = 0;
          }
        }
        if (j2 > 0) {
          this.dMultiply(Math.pow(b, j2));
          this.dAddOffset(w, 0);
        }
        if (mi) BigInteger.ZERO.subTo(this, this);
      }
      function bnpFromNumber(a, b, c) {
        if ("number" == typeof b) {
          if (a < 2) this.fromInt(1);
          else {
            this.fromNumber(a, c);
            if (!this.testBit(a - 1))
              this.bitwiseTo(BigInteger.ONE.shiftLeft(a - 1), op_or, this);
            if (this.isEven()) this.dAddOffset(1, 0);
            while (!this.isProbablePrime(b)) {
              this.dAddOffset(2, 0);
              if (this.bitLength() > a) this.subTo(BigInteger.ONE.shiftLeft(a - 1), this);
            }
          }
        } else {
          var x = new Array(), t = a & 7;
          x.length = (a >> 3) + 1;
          b.nextBytes(x);
          if (t > 0) x[0] &= (1 << t) - 1;
          else x[0] = 0;
          this.fromString(x, 256);
        }
      }
      function bnToByteArray() {
        var i = this.t, r = new Array();
        r[0] = this.s;
        var p = this.DB - i * this.DB % 8, d, k2 = 0;
        if (i-- > 0) {
          if (p < this.DB && (d = this[i] >> p) != (this.s & this.DM) >> p)
            r[k2++] = d | this.s << this.DB - p;
          while (i >= 0) {
            if (p < 8) {
              d = (this[i] & (1 << p) - 1) << 8 - p;
              d |= this[--i] >> (p += this.DB - 8);
            } else {
              d = this[i] >> (p -= 8) & 255;
              if (p <= 0) {
                p += this.DB;
                --i;
              }
            }
            if ((d & 128) != 0) d |= -256;
            if (k2 == 0 && (this.s & 128) != (d & 128)) ++k2;
            if (k2 > 0 || d != this.s) r[k2++] = d;
          }
        }
        return r;
      }
      function bnEquals(a) {
        return this.compareTo(a) == 0;
      }
      function bnMin(a) {
        return this.compareTo(a) < 0 ? this : a;
      }
      function bnMax(a) {
        return this.compareTo(a) > 0 ? this : a;
      }
      function bnpBitwiseTo(a, op, r) {
        var i, f, m = Math.min(a.t, this.t);
        for (i = 0; i < m; ++i) r[i] = op(this[i], a[i]);
        if (a.t < this.t) {
          f = a.s & this.DM;
          for (i = m; i < this.t; ++i) r[i] = op(this[i], f);
          r.t = this.t;
        } else {
          f = this.s & this.DM;
          for (i = m; i < a.t; ++i) r[i] = op(f, a[i]);
          r.t = a.t;
        }
        r.s = op(this.s, a.s);
        r.clamp();
      }
      function op_and(x, y) {
        return x & y;
      }
      function bnAnd(a) {
        var r = nbi();
        this.bitwiseTo(a, op_and, r);
        return r;
      }
      function op_or(x, y) {
        return x | y;
      }
      function bnOr(a) {
        var r = nbi();
        this.bitwiseTo(a, op_or, r);
        return r;
      }
      function op_xor(x, y) {
        return x ^ y;
      }
      function bnXor(a) {
        var r = nbi();
        this.bitwiseTo(a, op_xor, r);
        return r;
      }
      function op_andnot(x, y) {
        return x & ~y;
      }
      function bnAndNot(a) {
        var r = nbi();
        this.bitwiseTo(a, op_andnot, r);
        return r;
      }
      function bnNot() {
        var r = nbi();
        for (var i = 0; i < this.t; ++i) r[i] = this.DM & ~this[i];
        r.t = this.t;
        r.s = ~this.s;
        return r;
      }
      function bnShiftLeft(n) {
        var r = nbi();
        if (n < 0) this.rShiftTo(-n, r);
        else this.lShiftTo(n, r);
        return r;
      }
      function bnShiftRight(n) {
        var r = nbi();
        if (n < 0) this.lShiftTo(-n, r);
        else this.rShiftTo(n, r);
        return r;
      }
      function lbit(x) {
        if (x == 0) return -1;
        var r = 0;
        if ((x & 65535) == 0) {
          x >>= 16;
          r += 16;
        }
        if ((x & 255) == 0) {
          x >>= 8;
          r += 8;
        }
        if ((x & 15) == 0) {
          x >>= 4;
          r += 4;
        }
        if ((x & 3) == 0) {
          x >>= 2;
          r += 2;
        }
        if ((x & 1) == 0) ++r;
        return r;
      }
      function bnGetLowestSetBit() {
        for (var i = 0; i < this.t; ++i)
          if (this[i] != 0) return i * this.DB + lbit(this[i]);
        if (this.s < 0) return this.t * this.DB;
        return -1;
      }
      function cbit(x) {
        var r = 0;
        while (x != 0) {
          x &= x - 1;
          ++r;
        }
        return r;
      }
      function bnBitCount() {
        var r = 0, x = this.s & this.DM;
        for (var i = 0; i < this.t; ++i) r += cbit(this[i] ^ x);
        return r;
      }
      function bnTestBit(n) {
        var j2 = Math.floor(n / this.DB);
        if (j2 >= this.t) return this.s != 0;
        return (this[j2] & 1 << n % this.DB) != 0;
      }
      function bnpChangeBit(n, op) {
        var r = BigInteger.ONE.shiftLeft(n);
        this.bitwiseTo(r, op, r);
        return r;
      }
      function bnSetBit(n) {
        return this.changeBit(n, op_or);
      }
      function bnClearBit(n) {
        return this.changeBit(n, op_andnot);
      }
      function bnFlipBit(n) {
        return this.changeBit(n, op_xor);
      }
      function bnpAddTo(a, r) {
        var i = 0, c = 0, m = Math.min(a.t, this.t);
        while (i < m) {
          c += this[i] + a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        if (a.t < this.t) {
          c += a.s;
          while (i < this.t) {
            c += this[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += this.s;
        } else {
          c += this.s;
          while (i < a.t) {
            c += a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          c += a.s;
        }
        r.s = c < 0 ? -1 : 0;
        if (c > 0) r[i++] = c;
        else if (c < -1) r[i++] = this.DV + c;
        r.t = i;
        r.clamp();
      }
      function bnAdd(a) {
        var r = nbi();
        this.addTo(a, r);
        return r;
      }
      function bnSubtract(a) {
        var r = nbi();
        this.subTo(a, r);
        return r;
      }
      function bnMultiply(a) {
        var r = nbi();
        this.multiplyTo(a, r);
        return r;
      }
      function bnSquare() {
        var r = nbi();
        this.squareTo(r);
        return r;
      }
      function bnDivide(a) {
        var r = nbi();
        this.divRemTo(a, r, null);
        return r;
      }
      function bnRemainder(a) {
        var r = nbi();
        this.divRemTo(a, null, r);
        return r;
      }
      function bnDivideAndRemainder(a) {
        var q = nbi(), r = nbi();
        this.divRemTo(a, q, r);
        return new Array(q, r);
      }
      function bnpDMultiply(n) {
        this[this.t] = this.am(0, n - 1, this, 0, 0, this.t);
        ++this.t;
        this.clamp();
      }
      function bnpDAddOffset(n, w) {
        if (n == 0) return;
        while (this.t <= w) this[this.t++] = 0;
        this[w] += n;
        while (this[w] >= this.DV) {
          this[w] -= this.DV;
          if (++w >= this.t) this[this.t++] = 0;
          ++this[w];
        }
      }
      function NullExp() {
      }
      function nNop(x) {
        return x;
      }
      function nMulTo(x, y, r) {
        x.multiplyTo(y, r);
      }
      function nSqrTo(x, r) {
        x.squareTo(r);
      }
      NullExp.prototype.convert = nNop;
      NullExp.prototype.revert = nNop;
      NullExp.prototype.mulTo = nMulTo;
      NullExp.prototype.sqrTo = nSqrTo;
      function bnPow(e) {
        return this.exp(e, new NullExp());
      }
      function bnpMultiplyLowerTo(a, n, r) {
        var i = Math.min(this.t + a.t, n);
        r.s = 0;
        r.t = i;
        while (i > 0) r[--i] = 0;
        var j2;
        for (j2 = r.t - this.t; i < j2; ++i) r[i + this.t] = this.am(0, a[i], r, i, 0, this.t);
        for (j2 = Math.min(a.t, n); i < j2; ++i) this.am(0, a[i], r, i, 0, n - i);
        r.clamp();
      }
      function bnpMultiplyUpperTo(a, n, r) {
        --n;
        var i = r.t = this.t + a.t - n;
        r.s = 0;
        while (--i >= 0) r[i] = 0;
        for (i = Math.max(n - this.t, 0); i < a.t; ++i)
          r[this.t + i - n] = this.am(n - i, a[i], r, 0, 0, this.t + i - n);
        r.clamp();
        r.drShiftTo(1, r);
      }
      function Barrett(m) {
        this.r2 = nbi();
        this.q3 = nbi();
        BigInteger.ONE.dlShiftTo(2 * m.t, this.r2);
        this.mu = this.r2.divide(m);
        this.m = m;
      }
      function barrettConvert(x) {
        if (x.s < 0 || x.t > 2 * this.m.t) return x.mod(this.m);
        else if (x.compareTo(this.m) < 0) return x;
        else {
          var r = nbi();
          x.copyTo(r);
          this.reduce(r);
          return r;
        }
      }
      function barrettRevert(x) {
        return x;
      }
      function barrettReduce(x) {
        x.drShiftTo(this.m.t - 1, this.r2);
        if (x.t > this.m.t + 1) {
          x.t = this.m.t + 1;
          x.clamp();
        }
        this.mu.multiplyUpperTo(this.r2, this.m.t + 1, this.q3);
        this.m.multiplyLowerTo(this.q3, this.m.t + 1, this.r2);
        while (x.compareTo(this.r2) < 0) x.dAddOffset(1, this.m.t + 1);
        x.subTo(this.r2, x);
        while (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
      }
      function barrettSqrTo(x, r) {
        x.squareTo(r);
        this.reduce(r);
      }
      function barrettMulTo(x, y, r) {
        x.multiplyTo(y, r);
        this.reduce(r);
      }
      Barrett.prototype.convert = barrettConvert;
      Barrett.prototype.revert = barrettRevert;
      Barrett.prototype.reduce = barrettReduce;
      Barrett.prototype.mulTo = barrettMulTo;
      Barrett.prototype.sqrTo = barrettSqrTo;
      function bnModPow(e, m) {
        var i = e.bitLength(), k2, r = nbv(1), z;
        if (i <= 0) return r;
        else if (i < 18) k2 = 1;
        else if (i < 48) k2 = 3;
        else if (i < 144) k2 = 4;
        else if (i < 768) k2 = 5;
        else k2 = 6;
        if (i < 8)
          z = new Classic(m);
        else if (m.isEven())
          z = new Barrett(m);
        else
          z = new Montgomery(m);
        var g = new Array(), n = 3, k1 = k2 - 1, km = (1 << k2) - 1;
        g[1] = z.convert(this);
        if (k2 > 1) {
          var g2 = nbi();
          z.sqrTo(g[1], g2);
          while (n <= km) {
            g[n] = nbi();
            z.mulTo(g2, g[n - 2], g[n]);
            n += 2;
          }
        }
        var j2 = e.t - 1, w, is1 = true, r2 = nbi(), t;
        i = nbits(e[j2]) - 1;
        while (j2 >= 0) {
          if (i >= k1) w = e[j2] >> i - k1 & km;
          else {
            w = (e[j2] & (1 << i + 1) - 1) << k1 - i;
            if (j2 > 0) w |= e[j2 - 1] >> this.DB + i - k1;
          }
          n = k2;
          while ((w & 1) == 0) {
            w >>= 1;
            --n;
          }
          if ((i -= n) < 0) {
            i += this.DB;
            --j2;
          }
          if (is1) {
            g[w].copyTo(r);
            is1 = false;
          } else {
            while (n > 1) {
              z.sqrTo(r, r2);
              z.sqrTo(r2, r);
              n -= 2;
            }
            if (n > 0) z.sqrTo(r, r2);
            else {
              t = r;
              r = r2;
              r2 = t;
            }
            z.mulTo(r2, g[w], r);
          }
          while (j2 >= 0 && (e[j2] & 1 << i) == 0) {
            z.sqrTo(r, r2);
            t = r;
            r = r2;
            r2 = t;
            if (--i < 0) {
              i = this.DB - 1;
              --j2;
            }
          }
        }
        return z.revert(r);
      }
      function bnGCD(a) {
        var x = this.s < 0 ? this.negate() : this.clone();
        var y = a.s < 0 ? a.negate() : a.clone();
        if (x.compareTo(y) < 0) {
          var t = x;
          x = y;
          y = t;
        }
        var i = x.getLowestSetBit(), g = y.getLowestSetBit();
        if (g < 0) return x;
        if (i < g) g = i;
        if (g > 0) {
          x.rShiftTo(g, x);
          y.rShiftTo(g, y);
        }
        while (x.signum() > 0) {
          if ((i = x.getLowestSetBit()) > 0) x.rShiftTo(i, x);
          if ((i = y.getLowestSetBit()) > 0) y.rShiftTo(i, y);
          if (x.compareTo(y) >= 0) {
            x.subTo(y, x);
            x.rShiftTo(1, x);
          } else {
            y.subTo(x, y);
            y.rShiftTo(1, y);
          }
        }
        if (g > 0) y.lShiftTo(g, y);
        return y;
      }
      function bnpModInt(n) {
        if (n <= 0) return 0;
        var d = this.DV % n, r = this.s < 0 ? n - 1 : 0;
        if (this.t > 0)
          if (d == 0) r = this[0] % n;
          else
            for (var i = this.t - 1; i >= 0; --i) r = (d * r + this[i]) % n;
        return r;
      }
      function bnModInverse(m) {
        var ac2 = m.isEven();
        if (this.isEven() && ac2 || m.signum() == 0) return BigInteger.ZERO;
        var u = m.clone(), v = this.clone();
        var a = nbv(1), b = nbv(0), c = nbv(0), d = nbv(1);
        while (u.signum() != 0) {
          while (u.isEven()) {
            u.rShiftTo(1, u);
            if (ac2) {
              if (!a.isEven() || !b.isEven()) {
                a.addTo(this, a);
                b.subTo(m, b);
              }
              a.rShiftTo(1, a);
            } else if (!b.isEven()) b.subTo(m, b);
            b.rShiftTo(1, b);
          }
          while (v.isEven()) {
            v.rShiftTo(1, v);
            if (ac2) {
              if (!c.isEven() || !d.isEven()) {
                c.addTo(this, c);
                d.subTo(m, d);
              }
              c.rShiftTo(1, c);
            } else if (!d.isEven()) d.subTo(m, d);
            d.rShiftTo(1, d);
          }
          if (u.compareTo(v) >= 0) {
            u.subTo(v, u);
            if (ac2) a.subTo(c, a);
            b.subTo(d, b);
          } else {
            v.subTo(u, v);
            if (ac2) c.subTo(a, c);
            d.subTo(b, d);
          }
        }
        if (v.compareTo(BigInteger.ONE) != 0) return BigInteger.ZERO;
        if (d.compareTo(m) >= 0) return d.subtract(m);
        if (d.signum() < 0) d.addTo(m, d);
        else return d;
        if (d.signum() < 0) return d.add(m);
        else return d;
      }
      var lowprimes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607, 613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997];
      var lplim = (1 << 26) / lowprimes[lowprimes.length - 1];
      function bnIsProbablePrime(t) {
        var i, x = this.abs();
        if (x.t == 1 && x[0] <= lowprimes[lowprimes.length - 1]) {
          for (i = 0; i < lowprimes.length; ++i)
            if (x[0] == lowprimes[i]) return true;
          return false;
        }
        if (x.isEven()) return false;
        i = 1;
        while (i < lowprimes.length) {
          var m = lowprimes[i], j2 = i + 1;
          while (j2 < lowprimes.length && m < lplim) m *= lowprimes[j2++];
          m = x.modInt(m);
          while (i < j2)
            if (m % lowprimes[i++] == 0) return false;
        }
        return x.millerRabin(t);
      }
      function bnpMillerRabin(t) {
        var n1 = this.subtract(BigInteger.ONE);
        var k2 = n1.getLowestSetBit();
        if (k2 <= 0) return false;
        var r = n1.shiftRight(k2);
        t = t + 1 >> 1;
        if (t > lowprimes.length) t = lowprimes.length;
        var a = nbi();
        for (var i = 0; i < t; ++i) {
          a.fromInt(lowprimes[Math.floor(Math.random() * lowprimes.length)]);
          var y = a.modPow(r, this);
          if (y.compareTo(BigInteger.ONE) != 0 && y.compareTo(n1) != 0) {
            var j2 = 1;
            while (j2++ < k2 && y.compareTo(n1) != 0) {
              y = y.modPowInt(2, this);
              if (y.compareTo(BigInteger.ONE) == 0) return false;
            }
            if (y.compareTo(n1) != 0) return false;
          }
        }
        return true;
      }
      BigInteger.prototype.chunkSize = bnpChunkSize;
      BigInteger.prototype.toRadix = bnpToRadix;
      BigInteger.prototype.fromRadix = bnpFromRadix;
      BigInteger.prototype.fromNumber = bnpFromNumber;
      BigInteger.prototype.bitwiseTo = bnpBitwiseTo;
      BigInteger.prototype.changeBit = bnpChangeBit;
      BigInteger.prototype.addTo = bnpAddTo;
      BigInteger.prototype.dMultiply = bnpDMultiply;
      BigInteger.prototype.dAddOffset = bnpDAddOffset;
      BigInteger.prototype.multiplyLowerTo = bnpMultiplyLowerTo;
      BigInteger.prototype.multiplyUpperTo = bnpMultiplyUpperTo;
      BigInteger.prototype.modInt = bnpModInt;
      BigInteger.prototype.millerRabin = bnpMillerRabin;
      BigInteger.prototype.clone = bnClone;
      BigInteger.prototype.intValue = bnIntValue;
      BigInteger.prototype.byteValue = bnByteValue;
      BigInteger.prototype.shortValue = bnShortValue;
      BigInteger.prototype.signum = bnSigNum;
      BigInteger.prototype.toByteArray = bnToByteArray;
      BigInteger.prototype.equals = bnEquals;
      BigInteger.prototype.min = bnMin;
      BigInteger.prototype.max = bnMax;
      BigInteger.prototype.and = bnAnd;
      BigInteger.prototype.or = bnOr;
      BigInteger.prototype.xor = bnXor;
      BigInteger.prototype.andNot = bnAndNot;
      BigInteger.prototype.not = bnNot;
      BigInteger.prototype.shiftLeft = bnShiftLeft;
      BigInteger.prototype.shiftRight = bnShiftRight;
      BigInteger.prototype.getLowestSetBit = bnGetLowestSetBit;
      BigInteger.prototype.bitCount = bnBitCount;
      BigInteger.prototype.testBit = bnTestBit;
      BigInteger.prototype.setBit = bnSetBit;
      BigInteger.prototype.clearBit = bnClearBit;
      BigInteger.prototype.flipBit = bnFlipBit;
      BigInteger.prototype.add = bnAdd;
      BigInteger.prototype.subtract = bnSubtract;
      BigInteger.prototype.multiply = bnMultiply;
      BigInteger.prototype.divide = bnDivide;
      BigInteger.prototype.remainder = bnRemainder;
      BigInteger.prototype.divideAndRemainder = bnDivideAndRemainder;
      BigInteger.prototype.modPow = bnModPow;
      BigInteger.prototype.modInverse = bnModInverse;
      BigInteger.prototype.pow = bnPow;
      BigInteger.prototype.gcd = bnGCD;
      BigInteger.prototype.isProbablePrime = bnIsProbablePrime;
      BigInteger.prototype.square = bnSquare;
      var Int128 = BigInteger;
      Int128.prototype.IsNegative = function() {
        if (this.compareTo(Int128.ZERO) == -1) return true;
        else return false;
      };
      Int128.op_Equality = function(val1, val2) {
        if (val1.compareTo(val2) == 0) return true;
        else return false;
      };
      Int128.op_Inequality = function(val1, val2) {
        if (val1.compareTo(val2) != 0) return true;
        else return false;
      };
      Int128.op_GreaterThan = function(val1, val2) {
        if (val1.compareTo(val2) > 0) return true;
        else return false;
      };
      Int128.op_LessThan = function(val1, val2) {
        if (val1.compareTo(val2) < 0) return true;
        else return false;
      };
      Int128.op_Addition = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).add(new Int128(rhs, void 0, void 0));
      };
      Int128.op_Subtraction = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).subtract(new Int128(rhs, void 0, void 0));
      };
      Int128.Int128Mul = function(lhs, rhs) {
        return new Int128(lhs, void 0, void 0).multiply(new Int128(rhs, void 0, void 0));
      };
      Int128.op_Division = function(lhs, rhs) {
        return lhs.divide(rhs);
      };
      Int128.prototype.ToDouble = function() {
        return parseFloat(this.toString());
      };
      var Inherit = function(ce, ce2) {
        var p;
        if (typeof Object.getOwnPropertyNames === "undefined") {
          for (p in ce2.prototype)
            if (typeof ce.prototype[p] === "undefined" || ce.prototype[p] === Object.prototype[p]) ce.prototype[p] = ce2.prototype[p];
          for (p in ce2)
            if (typeof ce[p] === "undefined") ce[p] = ce2[p];
          ce.$baseCtor = ce2;
        } else {
          var props = Object.getOwnPropertyNames(ce2.prototype);
          for (var i = 0; i < props.length; i++)
            if (typeof Object.getOwnPropertyDescriptor(ce.prototype, props[i]) === "undefined") Object.defineProperty(ce.prototype, props[i], Object.getOwnPropertyDescriptor(ce2.prototype, props[i]));
          for (p in ce2)
            if (typeof ce[p] === "undefined") ce[p] = ce2[p];
          ce.$baseCtor = ce2;
        }
      };
      ClipperLib2.Path = function() {
        return [];
      };
      ClipperLib2.Path.prototype.push = Array.prototype.push;
      ClipperLib2.Paths = function() {
        return [];
      };
      ClipperLib2.Paths.prototype.push = Array.prototype.push;
      ClipperLib2.DoublePoint = function() {
        var a = arguments;
        this.X = 0;
        this.Y = 0;
        if (a.length === 1) {
          this.X = a[0].X;
          this.Y = a[0].Y;
        } else if (a.length === 2) {
          this.X = a[0];
          this.Y = a[1];
        }
      };
      ClipperLib2.DoublePoint0 = function() {
        this.X = 0;
        this.Y = 0;
      };
      ClipperLib2.DoublePoint0.prototype = ClipperLib2.DoublePoint.prototype;
      ClipperLib2.DoublePoint1 = function(dp) {
        this.X = dp.X;
        this.Y = dp.Y;
      };
      ClipperLib2.DoublePoint1.prototype = ClipperLib2.DoublePoint.prototype;
      ClipperLib2.DoublePoint2 = function(x, y) {
        this.X = x;
        this.Y = y;
      };
      ClipperLib2.DoublePoint2.prototype = ClipperLib2.DoublePoint.prototype;
      ClipperLib2.PolyNode = function() {
        this.m_Parent = null;
        this.m_polygon = new ClipperLib2.Path();
        this.m_Index = 0;
        this.m_jointype = 0;
        this.m_endtype = 0;
        this.m_Childs = [];
        this.IsOpen = false;
      };
      ClipperLib2.PolyNode.prototype.IsHoleNode = function() {
        var result = true;
        var node = this.m_Parent;
        while (node !== null) {
          result = !result;
          node = node.m_Parent;
        }
        return result;
      };
      ClipperLib2.PolyNode.prototype.ChildCount = function() {
        return this.m_Childs.length;
      };
      ClipperLib2.PolyNode.prototype.Contour = function() {
        return this.m_polygon;
      };
      ClipperLib2.PolyNode.prototype.AddChild = function(Child) {
        var cnt = this.m_Childs.length;
        this.m_Childs.push(Child);
        Child.m_Parent = this;
        Child.m_Index = cnt;
      };
      ClipperLib2.PolyNode.prototype.GetNext = function() {
        if (this.m_Childs.length > 0)
          return this.m_Childs[0];
        else
          return this.GetNextSiblingUp();
      };
      ClipperLib2.PolyNode.prototype.GetNextSiblingUp = function() {
        if (this.m_Parent === null)
          return null;
        else if (this.m_Index === this.m_Parent.m_Childs.length - 1)
          return this.m_Parent.GetNextSiblingUp();
        else
          return this.m_Parent.m_Childs[this.m_Index + 1];
      };
      ClipperLib2.PolyNode.prototype.Childs = function() {
        return this.m_Childs;
      };
      ClipperLib2.PolyNode.prototype.Parent = function() {
        return this.m_Parent;
      };
      ClipperLib2.PolyNode.prototype.IsHole = function() {
        return this.IsHoleNode();
      };
      ClipperLib2.PolyTree = function() {
        this.m_AllPolys = [];
        ClipperLib2.PolyNode.call(this);
      };
      ClipperLib2.PolyTree.prototype.Clear = function() {
        for (var i = 0, ilen = this.m_AllPolys.length; i < ilen; i++)
          this.m_AllPolys[i] = null;
        this.m_AllPolys.length = 0;
        this.m_Childs.length = 0;
      };
      ClipperLib2.PolyTree.prototype.GetFirst = function() {
        if (this.m_Childs.length > 0)
          return this.m_Childs[0];
        else
          return null;
      };
      ClipperLib2.PolyTree.prototype.Total = function() {
        var result = this.m_AllPolys.length;
        if (result > 0 && this.m_Childs[0] !== this.m_AllPolys[0]) result--;
        return result;
      };
      Inherit(ClipperLib2.PolyTree, ClipperLib2.PolyNode);
      ClipperLib2.Math_Abs_Int64 = ClipperLib2.Math_Abs_Int32 = ClipperLib2.Math_Abs_Double = function(a) {
        return Math.abs(a);
      };
      ClipperLib2.Math_Max_Int32_Int32 = function(a, b) {
        return Math.max(a, b);
      };
      if (browser.msie || browser.opera || browser.safari) ClipperLib2.Cast_Int32 = function(a) {
        return a | 0;
      };
      else ClipperLib2.Cast_Int32 = function(a) {
        return ~~a;
      };
      if (typeof Number.toInteger === "undefined")
        Number.toInteger = null;
      if (browser.chrome) ClipperLib2.Cast_Int64 = function(a) {
        if (a < -2147483648 || a > 2147483647)
          return a < 0 ? Math.ceil(a) : Math.floor(a);
        else return ~~a;
      };
      else if (browser.firefox && typeof Number.toInteger === "function") ClipperLib2.Cast_Int64 = function(a) {
        return Number.toInteger(a);
      };
      else if (browser.msie7 || browser.msie8) ClipperLib2.Cast_Int64 = function(a) {
        return parseInt(a, 10);
      };
      else if (browser.msie) ClipperLib2.Cast_Int64 = function(a) {
        if (a < -2147483648 || a > 2147483647)
          return a < 0 ? Math.ceil(a) : Math.floor(a);
        return a | 0;
      };
      else ClipperLib2.Cast_Int64 = function(a) {
        return a < 0 ? Math.ceil(a) : Math.floor(a);
      };
      ClipperLib2.Clear = function(a) {
        a.length = 0;
      };
      ClipperLib2.PI = 3.141592653589793;
      ClipperLib2.PI2 = 2 * 3.141592653589793;
      ClipperLib2.IntPoint = function() {
        var a = arguments, alen = a.length;
        this.X = 0;
        this.Y = 0;
        if (ClipperLib2.use_xyz) {
          this.Z = 0;
          if (alen === 3) {
            this.X = a[0];
            this.Y = a[1];
            this.Z = a[2];
          } else if (alen === 2) {
            this.X = a[0];
            this.Y = a[1];
            this.Z = 0;
          } else if (alen === 1) {
            if (a[0] instanceof ClipperLib2.DoublePoint) {
              var dp = a[0];
              this.X = ClipperLib2.Clipper.Round(dp.X);
              this.Y = ClipperLib2.Clipper.Round(dp.Y);
              this.Z = 0;
            } else {
              var pt2 = a[0];
              if (typeof pt2.Z === "undefined") pt2.Z = 0;
              this.X = pt2.X;
              this.Y = pt2.Y;
              this.Z = pt2.Z;
            }
          } else {
            this.X = 0;
            this.Y = 0;
            this.Z = 0;
          }
        } else {
          if (alen === 2) {
            this.X = a[0];
            this.Y = a[1];
          } else if (alen === 1) {
            if (a[0] instanceof ClipperLib2.DoublePoint) {
              var dp = a[0];
              this.X = ClipperLib2.Clipper.Round(dp.X);
              this.Y = ClipperLib2.Clipper.Round(dp.Y);
            } else {
              var pt2 = a[0];
              this.X = pt2.X;
              this.Y = pt2.Y;
            }
          } else {
            this.X = 0;
            this.Y = 0;
          }
        }
      };
      ClipperLib2.IntPoint.op_Equality = function(a, b) {
        return a.X === b.X && a.Y === b.Y;
      };
      ClipperLib2.IntPoint.op_Inequality = function(a, b) {
        return a.X !== b.X || a.Y !== b.Y;
      };
      ClipperLib2.IntPoint0 = function() {
        this.X = 0;
        this.Y = 0;
        if (ClipperLib2.use_xyz)
          this.Z = 0;
      };
      ClipperLib2.IntPoint0.prototype = ClipperLib2.IntPoint.prototype;
      ClipperLib2.IntPoint1 = function(pt2) {
        this.X = pt2.X;
        this.Y = pt2.Y;
        if (ClipperLib2.use_xyz) {
          if (typeof pt2.Z === "undefined") this.Z = 0;
          else this.Z = pt2.Z;
        }
      };
      ClipperLib2.IntPoint1.prototype = ClipperLib2.IntPoint.prototype;
      ClipperLib2.IntPoint1dp = function(dp) {
        this.X = ClipperLib2.Clipper.Round(dp.X);
        this.Y = ClipperLib2.Clipper.Round(dp.Y);
        if (ClipperLib2.use_xyz)
          this.Z = 0;
      };
      ClipperLib2.IntPoint1dp.prototype = ClipperLib2.IntPoint.prototype;
      ClipperLib2.IntPoint2 = function(x, y, z) {
        this.X = x;
        this.Y = y;
        if (ClipperLib2.use_xyz) {
          if (typeof z === "undefined") this.Z = 0;
          else this.Z = z;
        }
      };
      ClipperLib2.IntPoint2.prototype = ClipperLib2.IntPoint.prototype;
      ClipperLib2.IntRect = function() {
        var a = arguments, alen = a.length;
        if (alen === 4) {
          this.left = a[0];
          this.top = a[1];
          this.right = a[2];
          this.bottom = a[3];
        } else if (alen === 1) {
          var ir2 = a[0];
          this.left = ir2.left;
          this.top = ir2.top;
          this.right = ir2.right;
          this.bottom = ir2.bottom;
        } else {
          this.left = 0;
          this.top = 0;
          this.right = 0;
          this.bottom = 0;
        }
      };
      ClipperLib2.IntRect0 = function() {
        this.left = 0;
        this.top = 0;
        this.right = 0;
        this.bottom = 0;
      };
      ClipperLib2.IntRect0.prototype = ClipperLib2.IntRect.prototype;
      ClipperLib2.IntRect1 = function(ir2) {
        this.left = ir2.left;
        this.top = ir2.top;
        this.right = ir2.right;
        this.bottom = ir2.bottom;
      };
      ClipperLib2.IntRect1.prototype = ClipperLib2.IntRect.prototype;
      ClipperLib2.IntRect4 = function(l, t, r, b) {
        this.left = l;
        this.top = t;
        this.right = r;
        this.bottom = b;
      };
      ClipperLib2.IntRect4.prototype = ClipperLib2.IntRect.prototype;
      ClipperLib2.ClipType = {
        ctIntersection: 0,
        ctUnion: 1,
        ctDifference: 2,
        ctXor: 3
      };
      ClipperLib2.PolyType = {
        ptSubject: 0,
        ptClip: 1
      };
      ClipperLib2.PolyFillType = {
        pftEvenOdd: 0,
        pftNonZero: 1,
        pftPositive: 2,
        pftNegative: 3
      };
      ClipperLib2.JoinType = {
        jtSquare: 0,
        jtRound: 1,
        jtMiter: 2
      };
      ClipperLib2.EndType = {
        etOpenSquare: 0,
        etOpenRound: 1,
        etOpenButt: 2,
        etClosedLine: 3,
        etClosedPolygon: 4
      };
      ClipperLib2.EdgeSide = {
        esLeft: 0,
        esRight: 1
      };
      ClipperLib2.Direction = {
        dRightToLeft: 0,
        dLeftToRight: 1
      };
      ClipperLib2.TEdge = function() {
        this.Bot = new ClipperLib2.IntPoint0();
        this.Curr = new ClipperLib2.IntPoint0();
        this.Top = new ClipperLib2.IntPoint0();
        this.Delta = new ClipperLib2.IntPoint0();
        this.Dx = 0;
        this.PolyTyp = ClipperLib2.PolyType.ptSubject;
        this.Side = ClipperLib2.EdgeSide.esLeft;
        this.WindDelta = 0;
        this.WindCnt = 0;
        this.WindCnt2 = 0;
        this.OutIdx = 0;
        this.Next = null;
        this.Prev = null;
        this.NextInLML = null;
        this.NextInAEL = null;
        this.PrevInAEL = null;
        this.NextInSEL = null;
        this.PrevInSEL = null;
      };
      ClipperLib2.IntersectNode = function() {
        this.Edge1 = null;
        this.Edge2 = null;
        this.Pt = new ClipperLib2.IntPoint0();
      };
      ClipperLib2.MyIntersectNodeSort = function() {
      };
      ClipperLib2.MyIntersectNodeSort.Compare = function(node1, node2) {
        var i = node2.Pt.Y - node1.Pt.Y;
        if (i > 0) return 1;
        else if (i < 0) return -1;
        else return 0;
      };
      ClipperLib2.LocalMinima = function() {
        this.Y = 0;
        this.LeftBound = null;
        this.RightBound = null;
        this.Next = null;
      };
      ClipperLib2.Scanbeam = function() {
        this.Y = 0;
        this.Next = null;
      };
      ClipperLib2.Maxima = function() {
        this.X = 0;
        this.Next = null;
        this.Prev = null;
      };
      ClipperLib2.OutRec = function() {
        this.Idx = 0;
        this.IsHole = false;
        this.IsOpen = false;
        this.FirstLeft = null;
        this.Pts = null;
        this.BottomPt = null;
        this.PolyNode = null;
      };
      ClipperLib2.OutPt = function() {
        this.Idx = 0;
        this.Pt = new ClipperLib2.IntPoint0();
        this.Next = null;
        this.Prev = null;
      };
      ClipperLib2.Join = function() {
        this.OutPt1 = null;
        this.OutPt2 = null;
        this.OffPt = new ClipperLib2.IntPoint0();
      };
      ClipperLib2.ClipperBase = function() {
        this.m_MinimaList = null;
        this.m_CurrentLM = null;
        this.m_edges = new Array();
        this.m_UseFullRange = false;
        this.m_HasOpenPaths = false;
        this.PreserveCollinear = false;
        this.m_Scanbeam = null;
        this.m_PolyOuts = null;
        this.m_ActiveEdges = null;
      };
      ClipperLib2.ClipperBase.horizontal = -9007199254740992;
      ClipperLib2.ClipperBase.Skip = -2;
      ClipperLib2.ClipperBase.Unassigned = -1;
      ClipperLib2.ClipperBase.tolerance = 1e-20;
      ClipperLib2.ClipperBase.loRange = 47453132;
      ClipperLib2.ClipperBase.hiRange = 4503599627370495;
      ClipperLib2.ClipperBase.near_zero = function(val) {
        return val > -ClipperLib2.ClipperBase.tolerance && val < ClipperLib2.ClipperBase.tolerance;
      };
      ClipperLib2.ClipperBase.IsHorizontal = function(e) {
        return e.Delta.Y === 0;
      };
      ClipperLib2.ClipperBase.prototype.PointIsVertex = function(pt2, pp) {
        var pp2 = pp;
        do {
          if (ClipperLib2.IntPoint.op_Equality(pp2.Pt, pt2))
            return true;
          pp2 = pp2.Next;
        } while (pp2 !== pp);
        return false;
      };
      ClipperLib2.ClipperBase.prototype.PointOnLineSegment = function(pt2, linePt1, linePt2, UseFullRange) {
        if (UseFullRange)
          return pt2.X === linePt1.X && pt2.Y === linePt1.Y || pt2.X === linePt2.X && pt2.Y === linePt2.Y || pt2.X > linePt1.X === pt2.X < linePt2.X && pt2.Y > linePt1.Y === pt2.Y < linePt2.Y && Int128.op_Equality(
            Int128.Int128Mul(pt2.X - linePt1.X, linePt2.Y - linePt1.Y),
            Int128.Int128Mul(linePt2.X - linePt1.X, pt2.Y - linePt1.Y)
          );
        else
          return pt2.X === linePt1.X && pt2.Y === linePt1.Y || pt2.X === linePt2.X && pt2.Y === linePt2.Y || pt2.X > linePt1.X === pt2.X < linePt2.X && pt2.Y > linePt1.Y === pt2.Y < linePt2.Y && (pt2.X - linePt1.X) * (linePt2.Y - linePt1.Y) === (linePt2.X - linePt1.X) * (pt2.Y - linePt1.Y);
      };
      ClipperLib2.ClipperBase.prototype.PointOnPolygon = function(pt2, pp, UseFullRange) {
        var pp2 = pp;
        while (true) {
          if (this.PointOnLineSegment(pt2, pp2.Pt, pp2.Next.Pt, UseFullRange))
            return true;
          pp2 = pp2.Next;
          if (pp2 === pp)
            break;
        }
        return false;
      };
      ClipperLib2.ClipperBase.prototype.SlopesEqual = ClipperLib2.ClipperBase.SlopesEqual = function() {
        var a = arguments, alen = a.length;
        var e1, e2, pt1, pt2, pt3, pt4, UseFullRange;
        if (alen === 3) {
          e1 = a[0];
          e2 = a[1];
          UseFullRange = a[2];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(e1.Delta.Y, e2.Delta.X), Int128.Int128Mul(e1.Delta.X, e2.Delta.Y));
          else
            return ClipperLib2.Cast_Int64(e1.Delta.Y * e2.Delta.X) === ClipperLib2.Cast_Int64(e1.Delta.X * e2.Delta.Y);
        } else if (alen === 4) {
          pt1 = a[0];
          pt2 = a[1];
          pt3 = a[2];
          UseFullRange = a[3];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt2.X - pt3.X), Int128.Int128Mul(pt1.X - pt2.X, pt2.Y - pt3.Y));
          else
            return ClipperLib2.Cast_Int64((pt1.Y - pt2.Y) * (pt2.X - pt3.X)) - ClipperLib2.Cast_Int64((pt1.X - pt2.X) * (pt2.Y - pt3.Y)) === 0;
        } else {
          pt1 = a[0];
          pt2 = a[1];
          pt3 = a[2];
          pt4 = a[3];
          UseFullRange = a[4];
          if (UseFullRange)
            return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt3.X - pt4.X), Int128.Int128Mul(pt1.X - pt2.X, pt3.Y - pt4.Y));
          else
            return ClipperLib2.Cast_Int64((pt1.Y - pt2.Y) * (pt3.X - pt4.X)) - ClipperLib2.Cast_Int64((pt1.X - pt2.X) * (pt3.Y - pt4.Y)) === 0;
        }
      };
      ClipperLib2.ClipperBase.SlopesEqual3 = function(e1, e2, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(e1.Delta.Y, e2.Delta.X), Int128.Int128Mul(e1.Delta.X, e2.Delta.Y));
        else
          return ClipperLib2.Cast_Int64(e1.Delta.Y * e2.Delta.X) === ClipperLib2.Cast_Int64(e1.Delta.X * e2.Delta.Y);
      };
      ClipperLib2.ClipperBase.SlopesEqual4 = function(pt1, pt2, pt3, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt2.X - pt3.X), Int128.Int128Mul(pt1.X - pt2.X, pt2.Y - pt3.Y));
        else
          return ClipperLib2.Cast_Int64((pt1.Y - pt2.Y) * (pt2.X - pt3.X)) - ClipperLib2.Cast_Int64((pt1.X - pt2.X) * (pt2.Y - pt3.Y)) === 0;
      };
      ClipperLib2.ClipperBase.SlopesEqual5 = function(pt1, pt2, pt3, pt4, UseFullRange) {
        if (UseFullRange)
          return Int128.op_Equality(Int128.Int128Mul(pt1.Y - pt2.Y, pt3.X - pt4.X), Int128.Int128Mul(pt1.X - pt2.X, pt3.Y - pt4.Y));
        else
          return ClipperLib2.Cast_Int64((pt1.Y - pt2.Y) * (pt3.X - pt4.X)) - ClipperLib2.Cast_Int64((pt1.X - pt2.X) * (pt3.Y - pt4.Y)) === 0;
      };
      ClipperLib2.ClipperBase.prototype.Clear = function() {
        this.DisposeLocalMinimaList();
        for (var i = 0, ilen = this.m_edges.length; i < ilen; ++i) {
          for (var j2 = 0, jlen = this.m_edges[i].length; j2 < jlen; ++j2)
            this.m_edges[i][j2] = null;
          ClipperLib2.Clear(this.m_edges[i]);
        }
        ClipperLib2.Clear(this.m_edges);
        this.m_UseFullRange = false;
        this.m_HasOpenPaths = false;
      };
      ClipperLib2.ClipperBase.prototype.DisposeLocalMinimaList = function() {
        while (this.m_MinimaList !== null) {
          var tmpLm = this.m_MinimaList.Next;
          this.m_MinimaList = null;
          this.m_MinimaList = tmpLm;
        }
        this.m_CurrentLM = null;
      };
      ClipperLib2.ClipperBase.prototype.RangeTest = function(Pt2, useFullRange) {
        if (useFullRange.Value) {
          if (Pt2.X > ClipperLib2.ClipperBase.hiRange || Pt2.Y > ClipperLib2.ClipperBase.hiRange || -Pt2.X > ClipperLib2.ClipperBase.hiRange || -Pt2.Y > ClipperLib2.ClipperBase.hiRange)
            ClipperLib2.Error("Coordinate outside allowed range in RangeTest().");
        } else if (Pt2.X > ClipperLib2.ClipperBase.loRange || Pt2.Y > ClipperLib2.ClipperBase.loRange || -Pt2.X > ClipperLib2.ClipperBase.loRange || -Pt2.Y > ClipperLib2.ClipperBase.loRange) {
          useFullRange.Value = true;
          this.RangeTest(Pt2, useFullRange);
        }
      };
      ClipperLib2.ClipperBase.prototype.InitEdge = function(e, eNext, ePrev, pt2) {
        e.Next = eNext;
        e.Prev = ePrev;
        e.Curr.X = pt2.X;
        e.Curr.Y = pt2.Y;
        if (ClipperLib2.use_xyz) e.Curr.Z = pt2.Z;
        e.OutIdx = -1;
      };
      ClipperLib2.ClipperBase.prototype.InitEdge2 = function(e, polyType) {
        if (e.Curr.Y >= e.Next.Curr.Y) {
          e.Bot.X = e.Curr.X;
          e.Bot.Y = e.Curr.Y;
          if (ClipperLib2.use_xyz) e.Bot.Z = e.Curr.Z;
          e.Top.X = e.Next.Curr.X;
          e.Top.Y = e.Next.Curr.Y;
          if (ClipperLib2.use_xyz) e.Top.Z = e.Next.Curr.Z;
        } else {
          e.Top.X = e.Curr.X;
          e.Top.Y = e.Curr.Y;
          if (ClipperLib2.use_xyz) e.Top.Z = e.Curr.Z;
          e.Bot.X = e.Next.Curr.X;
          e.Bot.Y = e.Next.Curr.Y;
          if (ClipperLib2.use_xyz) e.Bot.Z = e.Next.Curr.Z;
        }
        this.SetDx(e);
        e.PolyTyp = polyType;
      };
      ClipperLib2.ClipperBase.prototype.FindNextLocMin = function(E) {
        var E2;
        for (; ; ) {
          while (ClipperLib2.IntPoint.op_Inequality(E.Bot, E.Prev.Bot) || ClipperLib2.IntPoint.op_Equality(E.Curr, E.Top))
            E = E.Next;
          if (E.Dx !== ClipperLib2.ClipperBase.horizontal && E.Prev.Dx !== ClipperLib2.ClipperBase.horizontal)
            break;
          while (E.Prev.Dx === ClipperLib2.ClipperBase.horizontal)
            E = E.Prev;
          E2 = E;
          while (E.Dx === ClipperLib2.ClipperBase.horizontal)
            E = E.Next;
          if (E.Top.Y === E.Prev.Bot.Y)
            continue;
          if (E2.Prev.Bot.X < E.Bot.X)
            E = E2;
          break;
        }
        return E;
      };
      ClipperLib2.ClipperBase.prototype.ProcessBound = function(E, LeftBoundIsForward) {
        var EStart;
        var Result = E;
        var Horz;
        if (Result.OutIdx === ClipperLib2.ClipperBase.Skip) {
          E = Result;
          if (LeftBoundIsForward) {
            while (E.Top.Y === E.Next.Bot.Y) E = E.Next;
            while (E !== Result && E.Dx === ClipperLib2.ClipperBase.horizontal) E = E.Prev;
          } else {
            while (E.Top.Y === E.Prev.Bot.Y) E = E.Prev;
            while (E !== Result && E.Dx === ClipperLib2.ClipperBase.horizontal) E = E.Next;
          }
          if (E === Result) {
            if (LeftBoundIsForward) Result = E.Next;
            else Result = E.Prev;
          } else {
            if (LeftBoundIsForward)
              E = Result.Next;
            else
              E = Result.Prev;
            var locMin = new ClipperLib2.LocalMinima();
            locMin.Next = null;
            locMin.Y = E.Bot.Y;
            locMin.LeftBound = null;
            locMin.RightBound = E;
            E.WindDelta = 0;
            Result = this.ProcessBound(E, LeftBoundIsForward);
            this.InsertLocalMinima(locMin);
          }
          return Result;
        }
        if (E.Dx === ClipperLib2.ClipperBase.horizontal) {
          if (LeftBoundIsForward) EStart = E.Prev;
          else EStart = E.Next;
          if (EStart.Dx === ClipperLib2.ClipperBase.horizontal) {
            if (EStart.Bot.X !== E.Bot.X && EStart.Top.X !== E.Bot.X)
              this.ReverseHorizontal(E);
          } else if (EStart.Bot.X !== E.Bot.X)
            this.ReverseHorizontal(E);
        }
        EStart = E;
        if (LeftBoundIsForward) {
          while (Result.Top.Y === Result.Next.Bot.Y && Result.Next.OutIdx !== ClipperLib2.ClipperBase.Skip)
            Result = Result.Next;
          if (Result.Dx === ClipperLib2.ClipperBase.horizontal && Result.Next.OutIdx !== ClipperLib2.ClipperBase.Skip) {
            Horz = Result;
            while (Horz.Prev.Dx === ClipperLib2.ClipperBase.horizontal)
              Horz = Horz.Prev;
            if (Horz.Prev.Top.X > Result.Next.Top.X)
              Result = Horz.Prev;
          }
          while (E !== Result) {
            E.NextInLML = E.Next;
            if (E.Dx === ClipperLib2.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Prev.Top.X)
              this.ReverseHorizontal(E);
            E = E.Next;
          }
          if (E.Dx === ClipperLib2.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Prev.Top.X)
            this.ReverseHorizontal(E);
          Result = Result.Next;
        } else {
          while (Result.Top.Y === Result.Prev.Bot.Y && Result.Prev.OutIdx !== ClipperLib2.ClipperBase.Skip)
            Result = Result.Prev;
          if (Result.Dx === ClipperLib2.ClipperBase.horizontal && Result.Prev.OutIdx !== ClipperLib2.ClipperBase.Skip) {
            Horz = Result;
            while (Horz.Next.Dx === ClipperLib2.ClipperBase.horizontal)
              Horz = Horz.Next;
            if (Horz.Next.Top.X === Result.Prev.Top.X || Horz.Next.Top.X > Result.Prev.Top.X) {
              Result = Horz.Next;
            }
          }
          while (E !== Result) {
            E.NextInLML = E.Prev;
            if (E.Dx === ClipperLib2.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Next.Top.X)
              this.ReverseHorizontal(E);
            E = E.Prev;
          }
          if (E.Dx === ClipperLib2.ClipperBase.horizontal && E !== EStart && E.Bot.X !== E.Next.Top.X)
            this.ReverseHorizontal(E);
          Result = Result.Prev;
        }
        return Result;
      };
      ClipperLib2.ClipperBase.prototype.AddPath = function(pg2, polyType, Closed) {
        if (ClipperLib2.use_lines) {
          if (!Closed && polyType === ClipperLib2.PolyType.ptClip)
            ClipperLib2.Error("AddPath: Open paths must be subject.");
        } else {
          if (!Closed)
            ClipperLib2.Error("AddPath: Open paths have been disabled.");
        }
        var highI = pg2.length - 1;
        if (Closed)
          while (highI > 0 && ClipperLib2.IntPoint.op_Equality(pg2[highI], pg2[0]))
            --highI;
        while (highI > 0 && ClipperLib2.IntPoint.op_Equality(pg2[highI], pg2[highI - 1]))
          --highI;
        if (Closed && highI < 2 || !Closed && highI < 1)
          return false;
        var edges = new Array();
        for (var i = 0; i <= highI; i++)
          edges.push(new ClipperLib2.TEdge());
        var IsFlat = true;
        edges[1].Curr.X = pg2[1].X;
        edges[1].Curr.Y = pg2[1].Y;
        if (ClipperLib2.use_xyz) edges[1].Curr.Z = pg2[1].Z;
        var $1 = {
          Value: this.m_UseFullRange
        };
        this.RangeTest(pg2[0], $1);
        this.m_UseFullRange = $1.Value;
        $1.Value = this.m_UseFullRange;
        this.RangeTest(pg2[highI], $1);
        this.m_UseFullRange = $1.Value;
        this.InitEdge(edges[0], edges[1], edges[highI], pg2[0]);
        this.InitEdge(edges[highI], edges[0], edges[highI - 1], pg2[highI]);
        for (var i = highI - 1; i >= 1; --i) {
          $1.Value = this.m_UseFullRange;
          this.RangeTest(pg2[i], $1);
          this.m_UseFullRange = $1.Value;
          this.InitEdge(edges[i], edges[i + 1], edges[i - 1], pg2[i]);
        }
        var eStart = edges[0];
        var E = eStart, eLoopStop = eStart;
        for (; ; ) {
          if (E.Curr === E.Next.Curr && (Closed || E.Next !== eStart)) {
            if (E === E.Next)
              break;
            if (E === eStart)
              eStart = E.Next;
            E = this.RemoveEdge(E);
            eLoopStop = E;
            continue;
          }
          if (E.Prev === E.Next)
            break;
          else if (Closed && ClipperLib2.ClipperBase.SlopesEqual4(E.Prev.Curr, E.Curr, E.Next.Curr, this.m_UseFullRange) && (!this.PreserveCollinear || !this.Pt2IsBetweenPt1AndPt3(E.Prev.Curr, E.Curr, E.Next.Curr))) {
            if (E === eStart)
              eStart = E.Next;
            E = this.RemoveEdge(E);
            E = E.Prev;
            eLoopStop = E;
            continue;
          }
          E = E.Next;
          if (E === eLoopStop || !Closed && E.Next === eStart) break;
        }
        if (!Closed && E === E.Next || Closed && E.Prev === E.Next)
          return false;
        if (!Closed) {
          this.m_HasOpenPaths = true;
          eStart.Prev.OutIdx = ClipperLib2.ClipperBase.Skip;
        }
        E = eStart;
        do {
          this.InitEdge2(E, polyType);
          E = E.Next;
          if (IsFlat && E.Curr.Y !== eStart.Curr.Y)
            IsFlat = false;
        } while (E !== eStart);
        if (IsFlat) {
          if (Closed)
            return false;
          E.Prev.OutIdx = ClipperLib2.ClipperBase.Skip;
          var locMin = new ClipperLib2.LocalMinima();
          locMin.Next = null;
          locMin.Y = E.Bot.Y;
          locMin.LeftBound = null;
          locMin.RightBound = E;
          locMin.RightBound.Side = ClipperLib2.EdgeSide.esRight;
          locMin.RightBound.WindDelta = 0;
          for (; ; ) {
            if (E.Bot.X !== E.Prev.Top.X) this.ReverseHorizontal(E);
            if (E.Next.OutIdx === ClipperLib2.ClipperBase.Skip) break;
            E.NextInLML = E.Next;
            E = E.Next;
          }
          this.InsertLocalMinima(locMin);
          this.m_edges.push(edges);
          return true;
        }
        this.m_edges.push(edges);
        var leftBoundIsForward;
        var EMin = null;
        if (ClipperLib2.IntPoint.op_Equality(E.Prev.Bot, E.Prev.Top))
          E = E.Next;
        for (; ; ) {
          E = this.FindNextLocMin(E);
          if (E === EMin)
            break;
          else if (EMin === null)
            EMin = E;
          var locMin = new ClipperLib2.LocalMinima();
          locMin.Next = null;
          locMin.Y = E.Bot.Y;
          if (E.Dx < E.Prev.Dx) {
            locMin.LeftBound = E.Prev;
            locMin.RightBound = E;
            leftBoundIsForward = false;
          } else {
            locMin.LeftBound = E;
            locMin.RightBound = E.Prev;
            leftBoundIsForward = true;
          }
          locMin.LeftBound.Side = ClipperLib2.EdgeSide.esLeft;
          locMin.RightBound.Side = ClipperLib2.EdgeSide.esRight;
          if (!Closed)
            locMin.LeftBound.WindDelta = 0;
          else if (locMin.LeftBound.Next === locMin.RightBound)
            locMin.LeftBound.WindDelta = -1;
          else
            locMin.LeftBound.WindDelta = 1;
          locMin.RightBound.WindDelta = -locMin.LeftBound.WindDelta;
          E = this.ProcessBound(locMin.LeftBound, leftBoundIsForward);
          if (E.OutIdx === ClipperLib2.ClipperBase.Skip)
            E = this.ProcessBound(E, leftBoundIsForward);
          var E2 = this.ProcessBound(locMin.RightBound, !leftBoundIsForward);
          if (E2.OutIdx === ClipperLib2.ClipperBase.Skip) E2 = this.ProcessBound(E2, !leftBoundIsForward);
          if (locMin.LeftBound.OutIdx === ClipperLib2.ClipperBase.Skip)
            locMin.LeftBound = null;
          else if (locMin.RightBound.OutIdx === ClipperLib2.ClipperBase.Skip)
            locMin.RightBound = null;
          this.InsertLocalMinima(locMin);
          if (!leftBoundIsForward)
            E = E2;
        }
        return true;
      };
      ClipperLib2.ClipperBase.prototype.AddPaths = function(ppg, polyType, closed) {
        var result = false;
        for (var i = 0, ilen = ppg.length; i < ilen; ++i)
          if (this.AddPath(ppg[i], polyType, closed))
            result = true;
        return result;
      };
      ClipperLib2.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3 = function(pt1, pt2, pt3) {
        if (ClipperLib2.IntPoint.op_Equality(pt1, pt3) || ClipperLib2.IntPoint.op_Equality(pt1, pt2) || ClipperLib2.IntPoint.op_Equality(pt3, pt2))
          return false;
        else if (pt1.X !== pt3.X)
          return pt2.X > pt1.X === pt2.X < pt3.X;
        else
          return pt2.Y > pt1.Y === pt2.Y < pt3.Y;
      };
      ClipperLib2.ClipperBase.prototype.RemoveEdge = function(e) {
        e.Prev.Next = e.Next;
        e.Next.Prev = e.Prev;
        var result = e.Next;
        e.Prev = null;
        return result;
      };
      ClipperLib2.ClipperBase.prototype.SetDx = function(e) {
        e.Delta.X = e.Top.X - e.Bot.X;
        e.Delta.Y = e.Top.Y - e.Bot.Y;
        if (e.Delta.Y === 0) e.Dx = ClipperLib2.ClipperBase.horizontal;
        else e.Dx = e.Delta.X / e.Delta.Y;
      };
      ClipperLib2.ClipperBase.prototype.InsertLocalMinima = function(newLm) {
        if (this.m_MinimaList === null) {
          this.m_MinimaList = newLm;
        } else if (newLm.Y >= this.m_MinimaList.Y) {
          newLm.Next = this.m_MinimaList;
          this.m_MinimaList = newLm;
        } else {
          var tmpLm = this.m_MinimaList;
          while (tmpLm.Next !== null && newLm.Y < tmpLm.Next.Y)
            tmpLm = tmpLm.Next;
          newLm.Next = tmpLm.Next;
          tmpLm.Next = newLm;
        }
      };
      ClipperLib2.ClipperBase.prototype.PopLocalMinima = function(Y, current) {
        current.v = this.m_CurrentLM;
        if (this.m_CurrentLM !== null && this.m_CurrentLM.Y === Y) {
          this.m_CurrentLM = this.m_CurrentLM.Next;
          return true;
        }
        return false;
      };
      ClipperLib2.ClipperBase.prototype.ReverseHorizontal = function(e) {
        var tmp = e.Top.X;
        e.Top.X = e.Bot.X;
        e.Bot.X = tmp;
        if (ClipperLib2.use_xyz) {
          tmp = e.Top.Z;
          e.Top.Z = e.Bot.Z;
          e.Bot.Z = tmp;
        }
      };
      ClipperLib2.ClipperBase.prototype.Reset = function() {
        this.m_CurrentLM = this.m_MinimaList;
        if (this.m_CurrentLM === null)
          return;
        this.m_Scanbeam = null;
        var lm = this.m_MinimaList;
        while (lm !== null) {
          this.InsertScanbeam(lm.Y);
          var e = lm.LeftBound;
          if (e !== null) {
            e.Curr.X = e.Bot.X;
            e.Curr.Y = e.Bot.Y;
            if (ClipperLib2.use_xyz) e.Curr.Z = e.Bot.Z;
            e.OutIdx = ClipperLib2.ClipperBase.Unassigned;
          }
          e = lm.RightBound;
          if (e !== null) {
            e.Curr.X = e.Bot.X;
            e.Curr.Y = e.Bot.Y;
            if (ClipperLib2.use_xyz) e.Curr.Z = e.Bot.Z;
            e.OutIdx = ClipperLib2.ClipperBase.Unassigned;
          }
          lm = lm.Next;
        }
        this.m_ActiveEdges = null;
      };
      ClipperLib2.ClipperBase.prototype.InsertScanbeam = function(Y) {
        if (this.m_Scanbeam === null) {
          this.m_Scanbeam = new ClipperLib2.Scanbeam();
          this.m_Scanbeam.Next = null;
          this.m_Scanbeam.Y = Y;
        } else if (Y > this.m_Scanbeam.Y) {
          var newSb = new ClipperLib2.Scanbeam();
          newSb.Y = Y;
          newSb.Next = this.m_Scanbeam;
          this.m_Scanbeam = newSb;
        } else {
          var sb2 = this.m_Scanbeam;
          while (sb2.Next !== null && Y <= sb2.Next.Y) {
            sb2 = sb2.Next;
          }
          if (Y === sb2.Y) {
            return;
          }
          var newSb1 = new ClipperLib2.Scanbeam();
          newSb1.Y = Y;
          newSb1.Next = sb2.Next;
          sb2.Next = newSb1;
        }
      };
      ClipperLib2.ClipperBase.prototype.PopScanbeam = function(Y) {
        if (this.m_Scanbeam === null) {
          Y.v = 0;
          return false;
        }
        Y.v = this.m_Scanbeam.Y;
        this.m_Scanbeam = this.m_Scanbeam.Next;
        return true;
      };
      ClipperLib2.ClipperBase.prototype.LocalMinimaPending = function() {
        return this.m_CurrentLM !== null;
      };
      ClipperLib2.ClipperBase.prototype.CreateOutRec = function() {
        var result = new ClipperLib2.OutRec();
        result.Idx = ClipperLib2.ClipperBase.Unassigned;
        result.IsHole = false;
        result.IsOpen = false;
        result.FirstLeft = null;
        result.Pts = null;
        result.BottomPt = null;
        result.PolyNode = null;
        this.m_PolyOuts.push(result);
        result.Idx = this.m_PolyOuts.length - 1;
        return result;
      };
      ClipperLib2.ClipperBase.prototype.DisposeOutRec = function(index) {
        var outRec = this.m_PolyOuts[index];
        outRec.Pts = null;
        outRec = null;
        this.m_PolyOuts[index] = null;
      };
      ClipperLib2.ClipperBase.prototype.UpdateEdgeIntoAEL = function(e) {
        if (e.NextInLML === null) {
          ClipperLib2.Error("UpdateEdgeIntoAEL: invalid call");
        }
        var AelPrev = e.PrevInAEL;
        var AelNext = e.NextInAEL;
        e.NextInLML.OutIdx = e.OutIdx;
        if (AelPrev !== null) {
          AelPrev.NextInAEL = e.NextInLML;
        } else {
          this.m_ActiveEdges = e.NextInLML;
        }
        if (AelNext !== null) {
          AelNext.PrevInAEL = e.NextInLML;
        }
        e.NextInLML.Side = e.Side;
        e.NextInLML.WindDelta = e.WindDelta;
        e.NextInLML.WindCnt = e.WindCnt;
        e.NextInLML.WindCnt2 = e.WindCnt2;
        e = e.NextInLML;
        e.Curr.X = e.Bot.X;
        e.Curr.Y = e.Bot.Y;
        e.PrevInAEL = AelPrev;
        e.NextInAEL = AelNext;
        if (!ClipperLib2.ClipperBase.IsHorizontal(e)) {
          this.InsertScanbeam(e.Top.Y);
        }
        return e;
      };
      ClipperLib2.ClipperBase.prototype.SwapPositionsInAEL = function(edge1, edge2) {
        if (edge1.NextInAEL === edge1.PrevInAEL || edge2.NextInAEL === edge2.PrevInAEL) {
          return;
        }
        if (edge1.NextInAEL === edge2) {
          var next = edge2.NextInAEL;
          if (next !== null) {
            next.PrevInAEL = edge1;
          }
          var prev = edge1.PrevInAEL;
          if (prev !== null) {
            prev.NextInAEL = edge2;
          }
          edge2.PrevInAEL = prev;
          edge2.NextInAEL = edge1;
          edge1.PrevInAEL = edge2;
          edge1.NextInAEL = next;
        } else if (edge2.NextInAEL === edge1) {
          var next1 = edge1.NextInAEL;
          if (next1 !== null) {
            next1.PrevInAEL = edge2;
          }
          var prev1 = edge2.PrevInAEL;
          if (prev1 !== null) {
            prev1.NextInAEL = edge1;
          }
          edge1.PrevInAEL = prev1;
          edge1.NextInAEL = edge2;
          edge2.PrevInAEL = edge1;
          edge2.NextInAEL = next1;
        } else {
          var next2 = edge1.NextInAEL;
          var prev2 = edge1.PrevInAEL;
          edge1.NextInAEL = edge2.NextInAEL;
          if (edge1.NextInAEL !== null) {
            edge1.NextInAEL.PrevInAEL = edge1;
          }
          edge1.PrevInAEL = edge2.PrevInAEL;
          if (edge1.PrevInAEL !== null) {
            edge1.PrevInAEL.NextInAEL = edge1;
          }
          edge2.NextInAEL = next2;
          if (edge2.NextInAEL !== null) {
            edge2.NextInAEL.PrevInAEL = edge2;
          }
          edge2.PrevInAEL = prev2;
          if (edge2.PrevInAEL !== null) {
            edge2.PrevInAEL.NextInAEL = edge2;
          }
        }
        if (edge1.PrevInAEL === null) {
          this.m_ActiveEdges = edge1;
        } else {
          if (edge2.PrevInAEL === null) {
            this.m_ActiveEdges = edge2;
          }
        }
      };
      ClipperLib2.ClipperBase.prototype.DeleteFromAEL = function(e) {
        var AelPrev = e.PrevInAEL;
        var AelNext = e.NextInAEL;
        if (AelPrev === null && AelNext === null && e !== this.m_ActiveEdges) {
          return;
        }
        if (AelPrev !== null) {
          AelPrev.NextInAEL = AelNext;
        } else {
          this.m_ActiveEdges = AelNext;
        }
        if (AelNext !== null) {
          AelNext.PrevInAEL = AelPrev;
        }
        e.NextInAEL = null;
        e.PrevInAEL = null;
      };
      ClipperLib2.Clipper = function(InitOptions) {
        if (typeof InitOptions === "undefined") InitOptions = 0;
        this.m_PolyOuts = null;
        this.m_ClipType = ClipperLib2.ClipType.ctIntersection;
        this.m_Scanbeam = null;
        this.m_Maxima = null;
        this.m_ActiveEdges = null;
        this.m_SortedEdges = null;
        this.m_IntersectList = null;
        this.m_IntersectNodeComparer = null;
        this.m_ExecuteLocked = false;
        this.m_ClipFillType = ClipperLib2.PolyFillType.pftEvenOdd;
        this.m_SubjFillType = ClipperLib2.PolyFillType.pftEvenOdd;
        this.m_Joins = null;
        this.m_GhostJoins = null;
        this.m_UsingPolyTree = false;
        this.ReverseSolution = false;
        this.StrictlySimple = false;
        ClipperLib2.ClipperBase.call(this);
        this.m_Scanbeam = null;
        this.m_Maxima = null;
        this.m_ActiveEdges = null;
        this.m_SortedEdges = null;
        this.m_IntersectList = new Array();
        this.m_IntersectNodeComparer = ClipperLib2.MyIntersectNodeSort.Compare;
        this.m_ExecuteLocked = false;
        this.m_UsingPolyTree = false;
        this.m_PolyOuts = new Array();
        this.m_Joins = new Array();
        this.m_GhostJoins = new Array();
        this.ReverseSolution = (1 & InitOptions) !== 0;
        this.StrictlySimple = (2 & InitOptions) !== 0;
        this.PreserveCollinear = (4 & InitOptions) !== 0;
        if (ClipperLib2.use_xyz) {
          this.ZFillFunction = null;
        }
      };
      ClipperLib2.Clipper.ioReverseSolution = 1;
      ClipperLib2.Clipper.ioStrictlySimple = 2;
      ClipperLib2.Clipper.ioPreserveCollinear = 4;
      ClipperLib2.Clipper.prototype.Clear = function() {
        if (this.m_edges.length === 0)
          return;
        this.DisposeAllPolyPts();
        ClipperLib2.ClipperBase.prototype.Clear.call(this);
      };
      ClipperLib2.Clipper.prototype.InsertMaxima = function(X) {
        var newMax = new ClipperLib2.Maxima();
        newMax.X = X;
        if (this.m_Maxima === null) {
          this.m_Maxima = newMax;
          this.m_Maxima.Next = null;
          this.m_Maxima.Prev = null;
        } else if (X < this.m_Maxima.X) {
          newMax.Next = this.m_Maxima;
          newMax.Prev = null;
          this.m_Maxima = newMax;
        } else {
          var m = this.m_Maxima;
          while (m.Next !== null && X >= m.Next.X) {
            m = m.Next;
          }
          if (X === m.X) {
            return;
          }
          newMax.Next = m.Next;
          newMax.Prev = m;
          if (m.Next !== null) {
            m.Next.Prev = newMax;
          }
          m.Next = newMax;
        }
      };
      ClipperLib2.Clipper.prototype.Execute = function() {
        var a = arguments, alen = a.length, ispolytree = a[1] instanceof ClipperLib2.PolyTree;
        if (alen === 4 && !ispolytree) {
          var clipType = a[0], solution = a[1], subjFillType = a[2], clipFillType = a[3];
          if (this.m_ExecuteLocked)
            return false;
          if (this.m_HasOpenPaths)
            ClipperLib2.Error("Error: PolyTree struct is needed for open path clipping.");
          this.m_ExecuteLocked = true;
          ClipperLib2.Clear(solution);
          this.m_SubjFillType = subjFillType;
          this.m_ClipFillType = clipFillType;
          this.m_ClipType = clipType;
          this.m_UsingPolyTree = false;
          try {
            var succeeded = this.ExecuteInternal();
            if (succeeded) this.BuildResult(solution);
          } finally {
            this.DisposeAllPolyPts();
            this.m_ExecuteLocked = false;
          }
          return succeeded;
        } else if (alen === 4 && ispolytree) {
          var clipType = a[0], polytree = a[1], subjFillType = a[2], clipFillType = a[3];
          if (this.m_ExecuteLocked)
            return false;
          this.m_ExecuteLocked = true;
          this.m_SubjFillType = subjFillType;
          this.m_ClipFillType = clipFillType;
          this.m_ClipType = clipType;
          this.m_UsingPolyTree = true;
          try {
            var succeeded = this.ExecuteInternal();
            if (succeeded) this.BuildResult2(polytree);
          } finally {
            this.DisposeAllPolyPts();
            this.m_ExecuteLocked = false;
          }
          return succeeded;
        } else if (alen === 2 && !ispolytree) {
          var clipType = a[0], solution = a[1];
          return this.Execute(clipType, solution, ClipperLib2.PolyFillType.pftEvenOdd, ClipperLib2.PolyFillType.pftEvenOdd);
        } else if (alen === 2 && ispolytree) {
          var clipType = a[0], polytree = a[1];
          return this.Execute(clipType, polytree, ClipperLib2.PolyFillType.pftEvenOdd, ClipperLib2.PolyFillType.pftEvenOdd);
        }
      };
      ClipperLib2.Clipper.prototype.FixHoleLinkage = function(outRec) {
        if (outRec.FirstLeft === null || outRec.IsHole !== outRec.FirstLeft.IsHole && outRec.FirstLeft.Pts !== null)
          return;
        var orfl = outRec.FirstLeft;
        while (orfl !== null && (orfl.IsHole === outRec.IsHole || orfl.Pts === null))
          orfl = orfl.FirstLeft;
        outRec.FirstLeft = orfl;
      };
      ClipperLib2.Clipper.prototype.ExecuteInternal = function() {
        try {
          this.Reset();
          this.m_SortedEdges = null;
          this.m_Maxima = null;
          var botY = {}, topY = {};
          if (!this.PopScanbeam(botY)) {
            return false;
          }
          this.InsertLocalMinimaIntoAEL(botY.v);
          while (this.PopScanbeam(topY) || this.LocalMinimaPending()) {
            this.ProcessHorizontals();
            this.m_GhostJoins.length = 0;
            if (!this.ProcessIntersections(topY.v)) {
              return false;
            }
            this.ProcessEdgesAtTopOfScanbeam(topY.v);
            botY.v = topY.v;
            this.InsertLocalMinimaIntoAEL(botY.v);
          }
          var outRec, i, ilen;
          for (i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
            outRec = this.m_PolyOuts[i];
            if (outRec.Pts === null || outRec.IsOpen) continue;
            if ((outRec.IsHole ^ this.ReverseSolution) == this.Area$1(outRec) > 0)
              this.ReversePolyPtLinks(outRec.Pts);
          }
          this.JoinCommonEdges();
          for (i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
            outRec = this.m_PolyOuts[i];
            if (outRec.Pts === null)
              continue;
            else if (outRec.IsOpen)
              this.FixupOutPolyline(outRec);
            else
              this.FixupOutPolygon(outRec);
          }
          if (this.StrictlySimple) this.DoSimplePolygons();
          return true;
        } finally {
          this.m_Joins.length = 0;
          this.m_GhostJoins.length = 0;
        }
      };
      ClipperLib2.Clipper.prototype.DisposeAllPolyPts = function() {
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; ++i)
          this.DisposeOutRec(i);
        ClipperLib2.Clear(this.m_PolyOuts);
      };
      ClipperLib2.Clipper.prototype.AddJoin = function(Op1, Op2, OffPt) {
        var j2 = new ClipperLib2.Join();
        j2.OutPt1 = Op1;
        j2.OutPt2 = Op2;
        j2.OffPt.X = OffPt.X;
        j2.OffPt.Y = OffPt.Y;
        if (ClipperLib2.use_xyz) j2.OffPt.Z = OffPt.Z;
        this.m_Joins.push(j2);
      };
      ClipperLib2.Clipper.prototype.AddGhostJoin = function(Op, OffPt) {
        var j2 = new ClipperLib2.Join();
        j2.OutPt1 = Op;
        j2.OffPt.X = OffPt.X;
        j2.OffPt.Y = OffPt.Y;
        if (ClipperLib2.use_xyz) j2.OffPt.Z = OffPt.Z;
        this.m_GhostJoins.push(j2);
      };
      ClipperLib2.Clipper.prototype.SetZ = function(pt2, e1, e2) {
        if (this.ZFillFunction !== null) {
          if (pt2.Z !== 0 || this.ZFillFunction === null) return;
          else if (ClipperLib2.IntPoint.op_Equality(pt2, e1.Bot)) pt2.Z = e1.Bot.Z;
          else if (ClipperLib2.IntPoint.op_Equality(pt2, e1.Top)) pt2.Z = e1.Top.Z;
          else if (ClipperLib2.IntPoint.op_Equality(pt2, e2.Bot)) pt2.Z = e2.Bot.Z;
          else if (ClipperLib2.IntPoint.op_Equality(pt2, e2.Top)) pt2.Z = e2.Top.Z;
          else this.ZFillFunction(e1.Bot, e1.Top, e2.Bot, e2.Top, pt2);
        }
      };
      ClipperLib2.Clipper.prototype.InsertLocalMinimaIntoAEL = function(botY) {
        var lm = {};
        var lb2;
        var rb2;
        while (this.PopLocalMinima(botY, lm)) {
          lb2 = lm.v.LeftBound;
          rb2 = lm.v.RightBound;
          var Op1 = null;
          if (lb2 === null) {
            this.InsertEdgeIntoAEL(rb2, null);
            this.SetWindingCount(rb2);
            if (this.IsContributing(rb2))
              Op1 = this.AddOutPt(rb2, rb2.Bot);
          } else if (rb2 === null) {
            this.InsertEdgeIntoAEL(lb2, null);
            this.SetWindingCount(lb2);
            if (this.IsContributing(lb2))
              Op1 = this.AddOutPt(lb2, lb2.Bot);
            this.InsertScanbeam(lb2.Top.Y);
          } else {
            this.InsertEdgeIntoAEL(lb2, null);
            this.InsertEdgeIntoAEL(rb2, lb2);
            this.SetWindingCount(lb2);
            rb2.WindCnt = lb2.WindCnt;
            rb2.WindCnt2 = lb2.WindCnt2;
            if (this.IsContributing(lb2))
              Op1 = this.AddLocalMinPoly(lb2, rb2, lb2.Bot);
            this.InsertScanbeam(lb2.Top.Y);
          }
          if (rb2 !== null) {
            if (ClipperLib2.ClipperBase.IsHorizontal(rb2)) {
              if (rb2.NextInLML !== null) {
                this.InsertScanbeam(rb2.NextInLML.Top.Y);
              }
              this.AddEdgeToSEL(rb2);
            } else {
              this.InsertScanbeam(rb2.Top.Y);
            }
          }
          if (lb2 === null || rb2 === null) continue;
          if (Op1 !== null && ClipperLib2.ClipperBase.IsHorizontal(rb2) && this.m_GhostJoins.length > 0 && rb2.WindDelta !== 0) {
            for (var i = 0, ilen = this.m_GhostJoins.length; i < ilen; i++) {
              var j2 = this.m_GhostJoins[i];
              if (this.HorzSegmentsOverlap(j2.OutPt1.Pt.X, j2.OffPt.X, rb2.Bot.X, rb2.Top.X))
                this.AddJoin(j2.OutPt1, Op1, j2.OffPt);
            }
          }
          if (lb2.OutIdx >= 0 && lb2.PrevInAEL !== null && lb2.PrevInAEL.Curr.X === lb2.Bot.X && lb2.PrevInAEL.OutIdx >= 0 && ClipperLib2.ClipperBase.SlopesEqual5(lb2.PrevInAEL.Curr, lb2.PrevInAEL.Top, lb2.Curr, lb2.Top, this.m_UseFullRange) && lb2.WindDelta !== 0 && lb2.PrevInAEL.WindDelta !== 0) {
            var Op2 = this.AddOutPt(lb2.PrevInAEL, lb2.Bot);
            this.AddJoin(Op1, Op2, lb2.Top);
          }
          if (lb2.NextInAEL !== rb2) {
            if (rb2.OutIdx >= 0 && rb2.PrevInAEL.OutIdx >= 0 && ClipperLib2.ClipperBase.SlopesEqual5(rb2.PrevInAEL.Curr, rb2.PrevInAEL.Top, rb2.Curr, rb2.Top, this.m_UseFullRange) && rb2.WindDelta !== 0 && rb2.PrevInAEL.WindDelta !== 0) {
              var Op2 = this.AddOutPt(rb2.PrevInAEL, rb2.Bot);
              this.AddJoin(Op1, Op2, rb2.Top);
            }
            var e = lb2.NextInAEL;
            if (e !== null)
              while (e !== rb2) {
                this.IntersectEdges(rb2, e, lb2.Curr);
                e = e.NextInAEL;
              }
          }
        }
      };
      ClipperLib2.Clipper.prototype.InsertEdgeIntoAEL = function(edge, startEdge) {
        if (this.m_ActiveEdges === null) {
          edge.PrevInAEL = null;
          edge.NextInAEL = null;
          this.m_ActiveEdges = edge;
        } else if (startEdge === null && this.E2InsertsBeforeE1(this.m_ActiveEdges, edge)) {
          edge.PrevInAEL = null;
          edge.NextInAEL = this.m_ActiveEdges;
          this.m_ActiveEdges.PrevInAEL = edge;
          this.m_ActiveEdges = edge;
        } else {
          if (startEdge === null)
            startEdge = this.m_ActiveEdges;
          while (startEdge.NextInAEL !== null && !this.E2InsertsBeforeE1(startEdge.NextInAEL, edge))
            startEdge = startEdge.NextInAEL;
          edge.NextInAEL = startEdge.NextInAEL;
          if (startEdge.NextInAEL !== null)
            startEdge.NextInAEL.PrevInAEL = edge;
          edge.PrevInAEL = startEdge;
          startEdge.NextInAEL = edge;
        }
      };
      ClipperLib2.Clipper.prototype.E2InsertsBeforeE1 = function(e1, e2) {
        if (e2.Curr.X === e1.Curr.X) {
          if (e2.Top.Y > e1.Top.Y)
            return e2.Top.X < ClipperLib2.Clipper.TopX(e1, e2.Top.Y);
          else
            return e1.Top.X > ClipperLib2.Clipper.TopX(e2, e1.Top.Y);
        } else
          return e2.Curr.X < e1.Curr.X;
      };
      ClipperLib2.Clipper.prototype.IsEvenOddFillType = function(edge) {
        if (edge.PolyTyp === ClipperLib2.PolyType.ptSubject)
          return this.m_SubjFillType === ClipperLib2.PolyFillType.pftEvenOdd;
        else
          return this.m_ClipFillType === ClipperLib2.PolyFillType.pftEvenOdd;
      };
      ClipperLib2.Clipper.prototype.IsEvenOddAltFillType = function(edge) {
        if (edge.PolyTyp === ClipperLib2.PolyType.ptSubject)
          return this.m_ClipFillType === ClipperLib2.PolyFillType.pftEvenOdd;
        else
          return this.m_SubjFillType === ClipperLib2.PolyFillType.pftEvenOdd;
      };
      ClipperLib2.Clipper.prototype.IsContributing = function(edge) {
        var pft, pft2;
        if (edge.PolyTyp === ClipperLib2.PolyType.ptSubject) {
          pft = this.m_SubjFillType;
          pft2 = this.m_ClipFillType;
        } else {
          pft = this.m_ClipFillType;
          pft2 = this.m_SubjFillType;
        }
        switch (pft) {
          case ClipperLib2.PolyFillType.pftEvenOdd:
            if (edge.WindDelta === 0 && edge.WindCnt !== 1)
              return false;
            break;
          case ClipperLib2.PolyFillType.pftNonZero:
            if (Math.abs(edge.WindCnt) !== 1)
              return false;
            break;
          case ClipperLib2.PolyFillType.pftPositive:
            if (edge.WindCnt !== 1)
              return false;
            break;
          default:
            if (edge.WindCnt !== -1)
              return false;
            break;
        }
        switch (this.m_ClipType) {
          case ClipperLib2.ClipType.ctIntersection:
            switch (pft2) {
              case ClipperLib2.PolyFillType.pftEvenOdd:
              case ClipperLib2.PolyFillType.pftNonZero:
                return edge.WindCnt2 !== 0;
              case ClipperLib2.PolyFillType.pftPositive:
                return edge.WindCnt2 > 0;
              default:
                return edge.WindCnt2 < 0;
            }
          case ClipperLib2.ClipType.ctUnion:
            switch (pft2) {
              case ClipperLib2.PolyFillType.pftEvenOdd:
              case ClipperLib2.PolyFillType.pftNonZero:
                return edge.WindCnt2 === 0;
              case ClipperLib2.PolyFillType.pftPositive:
                return edge.WindCnt2 <= 0;
              default:
                return edge.WindCnt2 >= 0;
            }
          case ClipperLib2.ClipType.ctDifference:
            if (edge.PolyTyp === ClipperLib2.PolyType.ptSubject)
              switch (pft2) {
                case ClipperLib2.PolyFillType.pftEvenOdd:
                case ClipperLib2.PolyFillType.pftNonZero:
                  return edge.WindCnt2 === 0;
                case ClipperLib2.PolyFillType.pftPositive:
                  return edge.WindCnt2 <= 0;
                default:
                  return edge.WindCnt2 >= 0;
              }
            else
              switch (pft2) {
                case ClipperLib2.PolyFillType.pftEvenOdd:
                case ClipperLib2.PolyFillType.pftNonZero:
                  return edge.WindCnt2 !== 0;
                case ClipperLib2.PolyFillType.pftPositive:
                  return edge.WindCnt2 > 0;
                default:
                  return edge.WindCnt2 < 0;
              }
          case ClipperLib2.ClipType.ctXor:
            if (edge.WindDelta === 0)
              switch (pft2) {
                case ClipperLib2.PolyFillType.pftEvenOdd:
                case ClipperLib2.PolyFillType.pftNonZero:
                  return edge.WindCnt2 === 0;
                case ClipperLib2.PolyFillType.pftPositive:
                  return edge.WindCnt2 <= 0;
                default:
                  return edge.WindCnt2 >= 0;
              }
            else
              return true;
        }
        return true;
      };
      ClipperLib2.Clipper.prototype.SetWindingCount = function(edge) {
        var e = edge.PrevInAEL;
        while (e !== null && (e.PolyTyp !== edge.PolyTyp || e.WindDelta === 0))
          e = e.PrevInAEL;
        if (e === null) {
          var pft = edge.PolyTyp === ClipperLib2.PolyType.ptSubject ? this.m_SubjFillType : this.m_ClipFillType;
          if (edge.WindDelta === 0) {
            edge.WindCnt = pft === ClipperLib2.PolyFillType.pftNegative ? -1 : 1;
          } else {
            edge.WindCnt = edge.WindDelta;
          }
          edge.WindCnt2 = 0;
          e = this.m_ActiveEdges;
        } else if (edge.WindDelta === 0 && this.m_ClipType !== ClipperLib2.ClipType.ctUnion) {
          edge.WindCnt = 1;
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        } else if (this.IsEvenOddFillType(edge)) {
          if (edge.WindDelta === 0) {
            var Inside = true;
            var e2 = e.PrevInAEL;
            while (e2 !== null) {
              if (e2.PolyTyp === e.PolyTyp && e2.WindDelta !== 0)
                Inside = !Inside;
              e2 = e2.PrevInAEL;
            }
            edge.WindCnt = Inside ? 0 : 1;
          } else {
            edge.WindCnt = edge.WindDelta;
          }
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        } else {
          if (e.WindCnt * e.WindDelta < 0) {
            if (Math.abs(e.WindCnt) > 1) {
              if (e.WindDelta * edge.WindDelta < 0)
                edge.WindCnt = e.WindCnt;
              else
                edge.WindCnt = e.WindCnt + edge.WindDelta;
            } else
              edge.WindCnt = edge.WindDelta === 0 ? 1 : edge.WindDelta;
          } else {
            if (edge.WindDelta === 0)
              edge.WindCnt = e.WindCnt < 0 ? e.WindCnt - 1 : e.WindCnt + 1;
            else if (e.WindDelta * edge.WindDelta < 0)
              edge.WindCnt = e.WindCnt;
            else
              edge.WindCnt = e.WindCnt + edge.WindDelta;
          }
          edge.WindCnt2 = e.WindCnt2;
          e = e.NextInAEL;
        }
        if (this.IsEvenOddAltFillType(edge)) {
          while (e !== edge) {
            if (e.WindDelta !== 0)
              edge.WindCnt2 = edge.WindCnt2 === 0 ? 1 : 0;
            e = e.NextInAEL;
          }
        } else {
          while (e !== edge) {
            edge.WindCnt2 += e.WindDelta;
            e = e.NextInAEL;
          }
        }
      };
      ClipperLib2.Clipper.prototype.AddEdgeToSEL = function(edge) {
        if (this.m_SortedEdges === null) {
          this.m_SortedEdges = edge;
          edge.PrevInSEL = null;
          edge.NextInSEL = null;
        } else {
          edge.NextInSEL = this.m_SortedEdges;
          edge.PrevInSEL = null;
          this.m_SortedEdges.PrevInSEL = edge;
          this.m_SortedEdges = edge;
        }
      };
      ClipperLib2.Clipper.prototype.PopEdgeFromSEL = function(e) {
        e.v = this.m_SortedEdges;
        if (e.v === null) {
          return false;
        }
        var oldE = e.v;
        this.m_SortedEdges = e.v.NextInSEL;
        if (this.m_SortedEdges !== null) {
          this.m_SortedEdges.PrevInSEL = null;
        }
        oldE.NextInSEL = null;
        oldE.PrevInSEL = null;
        return true;
      };
      ClipperLib2.Clipper.prototype.CopyAELToSEL = function() {
        var e = this.m_ActiveEdges;
        this.m_SortedEdges = e;
        while (e !== null) {
          e.PrevInSEL = e.PrevInAEL;
          e.NextInSEL = e.NextInAEL;
          e = e.NextInAEL;
        }
      };
      ClipperLib2.Clipper.prototype.SwapPositionsInSEL = function(edge1, edge2) {
        if (edge1.NextInSEL === null && edge1.PrevInSEL === null)
          return;
        if (edge2.NextInSEL === null && edge2.PrevInSEL === null)
          return;
        if (edge1.NextInSEL === edge2) {
          var next = edge2.NextInSEL;
          if (next !== null)
            next.PrevInSEL = edge1;
          var prev = edge1.PrevInSEL;
          if (prev !== null)
            prev.NextInSEL = edge2;
          edge2.PrevInSEL = prev;
          edge2.NextInSEL = edge1;
          edge1.PrevInSEL = edge2;
          edge1.NextInSEL = next;
        } else if (edge2.NextInSEL === edge1) {
          var next = edge1.NextInSEL;
          if (next !== null)
            next.PrevInSEL = edge2;
          var prev = edge2.PrevInSEL;
          if (prev !== null)
            prev.NextInSEL = edge1;
          edge1.PrevInSEL = prev;
          edge1.NextInSEL = edge2;
          edge2.PrevInSEL = edge1;
          edge2.NextInSEL = next;
        } else {
          var next = edge1.NextInSEL;
          var prev = edge1.PrevInSEL;
          edge1.NextInSEL = edge2.NextInSEL;
          if (edge1.NextInSEL !== null)
            edge1.NextInSEL.PrevInSEL = edge1;
          edge1.PrevInSEL = edge2.PrevInSEL;
          if (edge1.PrevInSEL !== null)
            edge1.PrevInSEL.NextInSEL = edge1;
          edge2.NextInSEL = next;
          if (edge2.NextInSEL !== null)
            edge2.NextInSEL.PrevInSEL = edge2;
          edge2.PrevInSEL = prev;
          if (edge2.PrevInSEL !== null)
            edge2.PrevInSEL.NextInSEL = edge2;
        }
        if (edge1.PrevInSEL === null)
          this.m_SortedEdges = edge1;
        else if (edge2.PrevInSEL === null)
          this.m_SortedEdges = edge2;
      };
      ClipperLib2.Clipper.prototype.AddLocalMaxPoly = function(e1, e2, pt2) {
        this.AddOutPt(e1, pt2);
        if (e2.WindDelta === 0) this.AddOutPt(e2, pt2);
        if (e1.OutIdx === e2.OutIdx) {
          e1.OutIdx = -1;
          e2.OutIdx = -1;
        } else if (e1.OutIdx < e2.OutIdx)
          this.AppendPolygon(e1, e2);
        else
          this.AppendPolygon(e2, e1);
      };
      ClipperLib2.Clipper.prototype.AddLocalMinPoly = function(e1, e2, pt2) {
        var result;
        var e, prevE;
        if (ClipperLib2.ClipperBase.IsHorizontal(e2) || e1.Dx > e2.Dx) {
          result = this.AddOutPt(e1, pt2);
          e2.OutIdx = e1.OutIdx;
          e1.Side = ClipperLib2.EdgeSide.esLeft;
          e2.Side = ClipperLib2.EdgeSide.esRight;
          e = e1;
          if (e.PrevInAEL === e2)
            prevE = e2.PrevInAEL;
          else
            prevE = e.PrevInAEL;
        } else {
          result = this.AddOutPt(e2, pt2);
          e1.OutIdx = e2.OutIdx;
          e1.Side = ClipperLib2.EdgeSide.esRight;
          e2.Side = ClipperLib2.EdgeSide.esLeft;
          e = e2;
          if (e.PrevInAEL === e1)
            prevE = e1.PrevInAEL;
          else
            prevE = e.PrevInAEL;
        }
        if (prevE !== null && prevE.OutIdx >= 0 && prevE.Top.Y < pt2.Y && e.Top.Y < pt2.Y) {
          var xPrev = ClipperLib2.Clipper.TopX(prevE, pt2.Y);
          var xE = ClipperLib2.Clipper.TopX(e, pt2.Y);
          if (xPrev === xE && e.WindDelta !== 0 && prevE.WindDelta !== 0 && ClipperLib2.ClipperBase.SlopesEqual5(new ClipperLib2.IntPoint2(xPrev, pt2.Y), prevE.Top, new ClipperLib2.IntPoint2(xE, pt2.Y), e.Top, this.m_UseFullRange)) {
            var outPt = this.AddOutPt(prevE, pt2);
            this.AddJoin(result, outPt, e.Top);
          }
        }
        return result;
      };
      ClipperLib2.Clipper.prototype.AddOutPt = function(e, pt2) {
        if (e.OutIdx < 0) {
          var outRec = this.CreateOutRec();
          outRec.IsOpen = e.WindDelta === 0;
          var newOp = new ClipperLib2.OutPt();
          outRec.Pts = newOp;
          newOp.Idx = outRec.Idx;
          newOp.Pt.X = pt2.X;
          newOp.Pt.Y = pt2.Y;
          if (ClipperLib2.use_xyz) newOp.Pt.Z = pt2.Z;
          newOp.Next = newOp;
          newOp.Prev = newOp;
          if (!outRec.IsOpen)
            this.SetHoleState(e, outRec);
          e.OutIdx = outRec.Idx;
          return newOp;
        } else {
          var outRec = this.m_PolyOuts[e.OutIdx];
          var op = outRec.Pts;
          var ToFront = e.Side === ClipperLib2.EdgeSide.esLeft;
          if (ToFront && ClipperLib2.IntPoint.op_Equality(pt2, op.Pt))
            return op;
          else if (!ToFront && ClipperLib2.IntPoint.op_Equality(pt2, op.Prev.Pt))
            return op.Prev;
          var newOp = new ClipperLib2.OutPt();
          newOp.Idx = outRec.Idx;
          newOp.Pt.X = pt2.X;
          newOp.Pt.Y = pt2.Y;
          if (ClipperLib2.use_xyz) newOp.Pt.Z = pt2.Z;
          newOp.Next = op;
          newOp.Prev = op.Prev;
          newOp.Prev.Next = newOp;
          op.Prev = newOp;
          if (ToFront)
            outRec.Pts = newOp;
          return newOp;
        }
      };
      ClipperLib2.Clipper.prototype.GetLastOutPt = function(e) {
        var outRec = this.m_PolyOuts[e.OutIdx];
        if (e.Side === ClipperLib2.EdgeSide.esLeft) {
          return outRec.Pts;
        } else {
          return outRec.Pts.Prev;
        }
      };
      ClipperLib2.Clipper.prototype.SwapPoints = function(pt1, pt2) {
        var tmp = new ClipperLib2.IntPoint1(pt1.Value);
        pt1.Value.X = pt2.Value.X;
        pt1.Value.Y = pt2.Value.Y;
        if (ClipperLib2.use_xyz) pt1.Value.Z = pt2.Value.Z;
        pt2.Value.X = tmp.X;
        pt2.Value.Y = tmp.Y;
        if (ClipperLib2.use_xyz) pt2.Value.Z = tmp.Z;
      };
      ClipperLib2.Clipper.prototype.HorzSegmentsOverlap = function(seg1a, seg1b, seg2a, seg2b) {
        var tmp;
        if (seg1a > seg1b) {
          tmp = seg1a;
          seg1a = seg1b;
          seg1b = tmp;
        }
        if (seg2a > seg2b) {
          tmp = seg2a;
          seg2a = seg2b;
          seg2b = tmp;
        }
        return seg1a < seg2b && seg2a < seg1b;
      };
      ClipperLib2.Clipper.prototype.SetHoleState = function(e, outRec) {
        var e2 = e.PrevInAEL;
        var eTmp = null;
        while (e2 !== null) {
          if (e2.OutIdx >= 0 && e2.WindDelta !== 0) {
            if (eTmp === null)
              eTmp = e2;
            else if (eTmp.OutIdx === e2.OutIdx)
              eTmp = null;
          }
          e2 = e2.PrevInAEL;
        }
        if (eTmp === null) {
          outRec.FirstLeft = null;
          outRec.IsHole = false;
        } else {
          outRec.FirstLeft = this.m_PolyOuts[eTmp.OutIdx];
          outRec.IsHole = !outRec.FirstLeft.IsHole;
        }
      };
      ClipperLib2.Clipper.prototype.GetDx = function(pt1, pt2) {
        if (pt1.Y === pt2.Y)
          return ClipperLib2.ClipperBase.horizontal;
        else
          return (pt2.X - pt1.X) / (pt2.Y - pt1.Y);
      };
      ClipperLib2.Clipper.prototype.FirstIsBottomPt = function(btmPt1, btmPt2) {
        var p = btmPt1.Prev;
        while (ClipperLib2.IntPoint.op_Equality(p.Pt, btmPt1.Pt) && p !== btmPt1)
          p = p.Prev;
        var dx1p = Math.abs(this.GetDx(btmPt1.Pt, p.Pt));
        p = btmPt1.Next;
        while (ClipperLib2.IntPoint.op_Equality(p.Pt, btmPt1.Pt) && p !== btmPt1)
          p = p.Next;
        var dx1n = Math.abs(this.GetDx(btmPt1.Pt, p.Pt));
        p = btmPt2.Prev;
        while (ClipperLib2.IntPoint.op_Equality(p.Pt, btmPt2.Pt) && p !== btmPt2)
          p = p.Prev;
        var dx2p = Math.abs(this.GetDx(btmPt2.Pt, p.Pt));
        p = btmPt2.Next;
        while (ClipperLib2.IntPoint.op_Equality(p.Pt, btmPt2.Pt) && p !== btmPt2)
          p = p.Next;
        var dx2n = Math.abs(this.GetDx(btmPt2.Pt, p.Pt));
        if (Math.max(dx1p, dx1n) === Math.max(dx2p, dx2n) && Math.min(dx1p, dx1n) === Math.min(dx2p, dx2n)) {
          return this.Area(btmPt1) > 0;
        } else {
          return dx1p >= dx2p && dx1p >= dx2n || dx1n >= dx2p && dx1n >= dx2n;
        }
      };
      ClipperLib2.Clipper.prototype.GetBottomPt = function(pp) {
        var dups = null;
        var p = pp.Next;
        while (p !== pp) {
          if (p.Pt.Y > pp.Pt.Y) {
            pp = p;
            dups = null;
          } else if (p.Pt.Y === pp.Pt.Y && p.Pt.X <= pp.Pt.X) {
            if (p.Pt.X < pp.Pt.X) {
              dups = null;
              pp = p;
            } else {
              if (p.Next !== pp && p.Prev !== pp)
                dups = p;
            }
          }
          p = p.Next;
        }
        if (dups !== null) {
          while (dups !== p) {
            if (!this.FirstIsBottomPt(p, dups))
              pp = dups;
            dups = dups.Next;
            while (ClipperLib2.IntPoint.op_Inequality(dups.Pt, pp.Pt))
              dups = dups.Next;
          }
        }
        return pp;
      };
      ClipperLib2.Clipper.prototype.GetLowermostRec = function(outRec1, outRec2) {
        if (outRec1.BottomPt === null)
          outRec1.BottomPt = this.GetBottomPt(outRec1.Pts);
        if (outRec2.BottomPt === null)
          outRec2.BottomPt = this.GetBottomPt(outRec2.Pts);
        var bPt1 = outRec1.BottomPt;
        var bPt2 = outRec2.BottomPt;
        if (bPt1.Pt.Y > bPt2.Pt.Y)
          return outRec1;
        else if (bPt1.Pt.Y < bPt2.Pt.Y)
          return outRec2;
        else if (bPt1.Pt.X < bPt2.Pt.X)
          return outRec1;
        else if (bPt1.Pt.X > bPt2.Pt.X)
          return outRec2;
        else if (bPt1.Next === bPt1)
          return outRec2;
        else if (bPt2.Next === bPt2)
          return outRec1;
        else if (this.FirstIsBottomPt(bPt1, bPt2))
          return outRec1;
        else
          return outRec2;
      };
      ClipperLib2.Clipper.prototype.OutRec1RightOfOutRec2 = function(outRec1, outRec2) {
        do {
          outRec1 = outRec1.FirstLeft;
          if (outRec1 === outRec2)
            return true;
        } while (outRec1 !== null);
        return false;
      };
      ClipperLib2.Clipper.prototype.GetOutRec = function(idx) {
        var outrec = this.m_PolyOuts[idx];
        while (outrec !== this.m_PolyOuts[outrec.Idx])
          outrec = this.m_PolyOuts[outrec.Idx];
        return outrec;
      };
      ClipperLib2.Clipper.prototype.AppendPolygon = function(e1, e2) {
        var outRec1 = this.m_PolyOuts[e1.OutIdx];
        var outRec2 = this.m_PolyOuts[e2.OutIdx];
        var holeStateRec;
        if (this.OutRec1RightOfOutRec2(outRec1, outRec2))
          holeStateRec = outRec2;
        else if (this.OutRec1RightOfOutRec2(outRec2, outRec1))
          holeStateRec = outRec1;
        else
          holeStateRec = this.GetLowermostRec(outRec1, outRec2);
        var p1_lft = outRec1.Pts;
        var p1_rt = p1_lft.Prev;
        var p2_lft = outRec2.Pts;
        var p2_rt = p2_lft.Prev;
        if (e1.Side === ClipperLib2.EdgeSide.esLeft) {
          if (e2.Side === ClipperLib2.EdgeSide.esLeft) {
            this.ReversePolyPtLinks(p2_lft);
            p2_lft.Next = p1_lft;
            p1_lft.Prev = p2_lft;
            p1_rt.Next = p2_rt;
            p2_rt.Prev = p1_rt;
            outRec1.Pts = p2_rt;
          } else {
            p2_rt.Next = p1_lft;
            p1_lft.Prev = p2_rt;
            p2_lft.Prev = p1_rt;
            p1_rt.Next = p2_lft;
            outRec1.Pts = p2_lft;
          }
        } else {
          if (e2.Side === ClipperLib2.EdgeSide.esRight) {
            this.ReversePolyPtLinks(p2_lft);
            p1_rt.Next = p2_rt;
            p2_rt.Prev = p1_rt;
            p2_lft.Next = p1_lft;
            p1_lft.Prev = p2_lft;
          } else {
            p1_rt.Next = p2_lft;
            p2_lft.Prev = p1_rt;
            p1_lft.Prev = p2_rt;
            p2_rt.Next = p1_lft;
          }
        }
        outRec1.BottomPt = null;
        if (holeStateRec === outRec2) {
          if (outRec2.FirstLeft !== outRec1)
            outRec1.FirstLeft = outRec2.FirstLeft;
          outRec1.IsHole = outRec2.IsHole;
        }
        outRec2.Pts = null;
        outRec2.BottomPt = null;
        outRec2.FirstLeft = outRec1;
        var OKIdx = e1.OutIdx;
        var ObsoleteIdx = e2.OutIdx;
        e1.OutIdx = -1;
        e2.OutIdx = -1;
        var e = this.m_ActiveEdges;
        while (e !== null) {
          if (e.OutIdx === ObsoleteIdx) {
            e.OutIdx = OKIdx;
            e.Side = e1.Side;
            break;
          }
          e = e.NextInAEL;
        }
        outRec2.Idx = outRec1.Idx;
      };
      ClipperLib2.Clipper.prototype.ReversePolyPtLinks = function(pp) {
        if (pp === null)
          return;
        var pp1;
        var pp2;
        pp1 = pp;
        do {
          pp2 = pp1.Next;
          pp1.Next = pp1.Prev;
          pp1.Prev = pp2;
          pp1 = pp2;
        } while (pp1 !== pp);
      };
      ClipperLib2.Clipper.SwapSides = function(edge1, edge2) {
        var side = edge1.Side;
        edge1.Side = edge2.Side;
        edge2.Side = side;
      };
      ClipperLib2.Clipper.SwapPolyIndexes = function(edge1, edge2) {
        var outIdx = edge1.OutIdx;
        edge1.OutIdx = edge2.OutIdx;
        edge2.OutIdx = outIdx;
      };
      ClipperLib2.Clipper.prototype.IntersectEdges = function(e1, e2, pt2) {
        var e1Contributing = e1.OutIdx >= 0;
        var e2Contributing = e2.OutIdx >= 0;
        if (ClipperLib2.use_xyz)
          this.SetZ(pt2, e1, e2);
        if (ClipperLib2.use_lines) {
          if (e1.WindDelta === 0 || e2.WindDelta === 0) {
            if (e1.WindDelta === 0 && e2.WindDelta === 0) return;
            else if (e1.PolyTyp === e2.PolyTyp && e1.WindDelta !== e2.WindDelta && this.m_ClipType === ClipperLib2.ClipType.ctUnion) {
              if (e1.WindDelta === 0) {
                if (e2Contributing) {
                  this.AddOutPt(e1, pt2);
                  if (e1Contributing)
                    e1.OutIdx = -1;
                }
              } else {
                if (e1Contributing) {
                  this.AddOutPt(e2, pt2);
                  if (e2Contributing)
                    e2.OutIdx = -1;
                }
              }
            } else if (e1.PolyTyp !== e2.PolyTyp) {
              if (e1.WindDelta === 0 && Math.abs(e2.WindCnt) === 1 && (this.m_ClipType !== ClipperLib2.ClipType.ctUnion || e2.WindCnt2 === 0)) {
                this.AddOutPt(e1, pt2);
                if (e1Contributing)
                  e1.OutIdx = -1;
              } else if (e2.WindDelta === 0 && Math.abs(e1.WindCnt) === 1 && (this.m_ClipType !== ClipperLib2.ClipType.ctUnion || e1.WindCnt2 === 0)) {
                this.AddOutPt(e2, pt2);
                if (e2Contributing)
                  e2.OutIdx = -1;
              }
            }
            return;
          }
        }
        if (e1.PolyTyp === e2.PolyTyp) {
          if (this.IsEvenOddFillType(e1)) {
            var oldE1WindCnt = e1.WindCnt;
            e1.WindCnt = e2.WindCnt;
            e2.WindCnt = oldE1WindCnt;
          } else {
            if (e1.WindCnt + e2.WindDelta === 0)
              e1.WindCnt = -e1.WindCnt;
            else
              e1.WindCnt += e2.WindDelta;
            if (e2.WindCnt - e1.WindDelta === 0)
              e2.WindCnt = -e2.WindCnt;
            else
              e2.WindCnt -= e1.WindDelta;
          }
        } else {
          if (!this.IsEvenOddFillType(e2))
            e1.WindCnt2 += e2.WindDelta;
          else
            e1.WindCnt2 = e1.WindCnt2 === 0 ? 1 : 0;
          if (!this.IsEvenOddFillType(e1))
            e2.WindCnt2 -= e1.WindDelta;
          else
            e2.WindCnt2 = e2.WindCnt2 === 0 ? 1 : 0;
        }
        var e1FillType, e2FillType, e1FillType2, e2FillType2;
        if (e1.PolyTyp === ClipperLib2.PolyType.ptSubject) {
          e1FillType = this.m_SubjFillType;
          e1FillType2 = this.m_ClipFillType;
        } else {
          e1FillType = this.m_ClipFillType;
          e1FillType2 = this.m_SubjFillType;
        }
        if (e2.PolyTyp === ClipperLib2.PolyType.ptSubject) {
          e2FillType = this.m_SubjFillType;
          e2FillType2 = this.m_ClipFillType;
        } else {
          e2FillType = this.m_ClipFillType;
          e2FillType2 = this.m_SubjFillType;
        }
        var e1Wc, e2Wc;
        switch (e1FillType) {
          case ClipperLib2.PolyFillType.pftPositive:
            e1Wc = e1.WindCnt;
            break;
          case ClipperLib2.PolyFillType.pftNegative:
            e1Wc = -e1.WindCnt;
            break;
          default:
            e1Wc = Math.abs(e1.WindCnt);
            break;
        }
        switch (e2FillType) {
          case ClipperLib2.PolyFillType.pftPositive:
            e2Wc = e2.WindCnt;
            break;
          case ClipperLib2.PolyFillType.pftNegative:
            e2Wc = -e2.WindCnt;
            break;
          default:
            e2Wc = Math.abs(e2.WindCnt);
            break;
        }
        if (e1Contributing && e2Contributing) {
          if (e1Wc !== 0 && e1Wc !== 1 || e2Wc !== 0 && e2Wc !== 1 || e1.PolyTyp !== e2.PolyTyp && this.m_ClipType !== ClipperLib2.ClipType.ctXor) {
            this.AddLocalMaxPoly(e1, e2, pt2);
          } else {
            this.AddOutPt(e1, pt2);
            this.AddOutPt(e2, pt2);
            ClipperLib2.Clipper.SwapSides(e1, e2);
            ClipperLib2.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if (e1Contributing) {
          if (e2Wc === 0 || e2Wc === 1) {
            this.AddOutPt(e1, pt2);
            ClipperLib2.Clipper.SwapSides(e1, e2);
            ClipperLib2.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if (e2Contributing) {
          if (e1Wc === 0 || e1Wc === 1) {
            this.AddOutPt(e2, pt2);
            ClipperLib2.Clipper.SwapSides(e1, e2);
            ClipperLib2.Clipper.SwapPolyIndexes(e1, e2);
          }
        } else if ((e1Wc === 0 || e1Wc === 1) && (e2Wc === 0 || e2Wc === 1)) {
          var e1Wc2, e2Wc2;
          switch (e1FillType2) {
            case ClipperLib2.PolyFillType.pftPositive:
              e1Wc2 = e1.WindCnt2;
              break;
            case ClipperLib2.PolyFillType.pftNegative:
              e1Wc2 = -e1.WindCnt2;
              break;
            default:
              e1Wc2 = Math.abs(e1.WindCnt2);
              break;
          }
          switch (e2FillType2) {
            case ClipperLib2.PolyFillType.pftPositive:
              e2Wc2 = e2.WindCnt2;
              break;
            case ClipperLib2.PolyFillType.pftNegative:
              e2Wc2 = -e2.WindCnt2;
              break;
            default:
              e2Wc2 = Math.abs(e2.WindCnt2);
              break;
          }
          if (e1.PolyTyp !== e2.PolyTyp) {
            this.AddLocalMinPoly(e1, e2, pt2);
          } else if (e1Wc === 1 && e2Wc === 1)
            switch (this.m_ClipType) {
              case ClipperLib2.ClipType.ctIntersection:
                if (e1Wc2 > 0 && e2Wc2 > 0)
                  this.AddLocalMinPoly(e1, e2, pt2);
                break;
              case ClipperLib2.ClipType.ctUnion:
                if (e1Wc2 <= 0 && e2Wc2 <= 0)
                  this.AddLocalMinPoly(e1, e2, pt2);
                break;
              case ClipperLib2.ClipType.ctDifference:
                if (e1.PolyTyp === ClipperLib2.PolyType.ptClip && e1Wc2 > 0 && e2Wc2 > 0 || e1.PolyTyp === ClipperLib2.PolyType.ptSubject && e1Wc2 <= 0 && e2Wc2 <= 0)
                  this.AddLocalMinPoly(e1, e2, pt2);
                break;
              case ClipperLib2.ClipType.ctXor:
                this.AddLocalMinPoly(e1, e2, pt2);
                break;
            }
          else
            ClipperLib2.Clipper.SwapSides(e1, e2);
        }
      };
      ClipperLib2.Clipper.prototype.DeleteFromSEL = function(e) {
        var SelPrev = e.PrevInSEL;
        var SelNext = e.NextInSEL;
        if (SelPrev === null && SelNext === null && e !== this.m_SortedEdges)
          return;
        if (SelPrev !== null)
          SelPrev.NextInSEL = SelNext;
        else
          this.m_SortedEdges = SelNext;
        if (SelNext !== null)
          SelNext.PrevInSEL = SelPrev;
        e.NextInSEL = null;
        e.PrevInSEL = null;
      };
      ClipperLib2.Clipper.prototype.ProcessHorizontals = function() {
        var horzEdge = {};
        while (this.PopEdgeFromSEL(horzEdge)) {
          this.ProcessHorizontal(horzEdge.v);
        }
      };
      ClipperLib2.Clipper.prototype.GetHorzDirection = function(HorzEdge, $var) {
        if (HorzEdge.Bot.X < HorzEdge.Top.X) {
          $var.Left = HorzEdge.Bot.X;
          $var.Right = HorzEdge.Top.X;
          $var.Dir = ClipperLib2.Direction.dLeftToRight;
        } else {
          $var.Left = HorzEdge.Top.X;
          $var.Right = HorzEdge.Bot.X;
          $var.Dir = ClipperLib2.Direction.dRightToLeft;
        }
      };
      ClipperLib2.Clipper.prototype.ProcessHorizontal = function(horzEdge) {
        var $var = {
          Dir: null,
          Left: null,
          Right: null
        };
        this.GetHorzDirection(horzEdge, $var);
        var dir = $var.Dir;
        var horzLeft = $var.Left;
        var horzRight = $var.Right;
        var IsOpen = horzEdge.WindDelta === 0;
        var eLastHorz = horzEdge, eMaxPair = null;
        while (eLastHorz.NextInLML !== null && ClipperLib2.ClipperBase.IsHorizontal(eLastHorz.NextInLML))
          eLastHorz = eLastHorz.NextInLML;
        if (eLastHorz.NextInLML === null)
          eMaxPair = this.GetMaximaPair(eLastHorz);
        var currMax = this.m_Maxima;
        if (currMax !== null) {
          if (dir === ClipperLib2.Direction.dLeftToRight) {
            while (currMax !== null && currMax.X <= horzEdge.Bot.X) {
              currMax = currMax.Next;
            }
            if (currMax !== null && currMax.X >= eLastHorz.Top.X) {
              currMax = null;
            }
          } else {
            while (currMax.Next !== null && currMax.Next.X < horzEdge.Bot.X) {
              currMax = currMax.Next;
            }
            if (currMax.X <= eLastHorz.Top.X) {
              currMax = null;
            }
          }
        }
        var op1 = null;
        for (; ; ) {
          var IsLastHorz = horzEdge === eLastHorz;
          var e = this.GetNextInAEL(horzEdge, dir);
          while (e !== null) {
            if (currMax !== null) {
              if (dir === ClipperLib2.Direction.dLeftToRight) {
                while (currMax !== null && currMax.X < e.Curr.X) {
                  if (horzEdge.OutIdx >= 0 && !IsOpen) {
                    this.AddOutPt(horzEdge, new ClipperLib2.IntPoint2(currMax.X, horzEdge.Bot.Y));
                  }
                  currMax = currMax.Next;
                }
              } else {
                while (currMax !== null && currMax.X > e.Curr.X) {
                  if (horzEdge.OutIdx >= 0 && !IsOpen) {
                    this.AddOutPt(horzEdge, new ClipperLib2.IntPoint2(currMax.X, horzEdge.Bot.Y));
                  }
                  currMax = currMax.Prev;
                }
              }
            }
            if (dir === ClipperLib2.Direction.dLeftToRight && e.Curr.X > horzRight || dir === ClipperLib2.Direction.dRightToLeft && e.Curr.X < horzLeft) {
              break;
            }
            if (e.Curr.X === horzEdge.Top.X && horzEdge.NextInLML !== null && e.Dx < horzEdge.NextInLML.Dx)
              break;
            if (horzEdge.OutIdx >= 0 && !IsOpen) {
              if (ClipperLib2.use_xyz) {
                if (dir === ClipperLib2.Direction.dLeftToRight)
                  this.SetZ(e.Curr, horzEdge, e);
                else this.SetZ(e.Curr, e, horzEdge);
              }
              op1 = this.AddOutPt(horzEdge, e.Curr);
              var eNextHorz = this.m_SortedEdges;
              while (eNextHorz !== null) {
                if (eNextHorz.OutIdx >= 0 && this.HorzSegmentsOverlap(horzEdge.Bot.X, horzEdge.Top.X, eNextHorz.Bot.X, eNextHorz.Top.X)) {
                  var op2 = this.GetLastOutPt(eNextHorz);
                  this.AddJoin(op2, op1, eNextHorz.Top);
                }
                eNextHorz = eNextHorz.NextInSEL;
              }
              this.AddGhostJoin(op1, horzEdge.Bot);
            }
            if (e === eMaxPair && IsLastHorz) {
              if (horzEdge.OutIdx >= 0) {
                this.AddLocalMaxPoly(horzEdge, eMaxPair, horzEdge.Top);
              }
              this.DeleteFromAEL(horzEdge);
              this.DeleteFromAEL(eMaxPair);
              return;
            }
            if (dir === ClipperLib2.Direction.dLeftToRight) {
              var Pt2 = new ClipperLib2.IntPoint2(e.Curr.X, horzEdge.Curr.Y);
              this.IntersectEdges(horzEdge, e, Pt2);
            } else {
              var Pt2 = new ClipperLib2.IntPoint2(e.Curr.X, horzEdge.Curr.Y);
              this.IntersectEdges(e, horzEdge, Pt2);
            }
            var eNext = this.GetNextInAEL(e, dir);
            this.SwapPositionsInAEL(horzEdge, e);
            e = eNext;
          }
          if (horzEdge.NextInLML === null || !ClipperLib2.ClipperBase.IsHorizontal(horzEdge.NextInLML)) {
            break;
          }
          horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
          if (horzEdge.OutIdx >= 0) {
            this.AddOutPt(horzEdge, horzEdge.Bot);
          }
          $var = {
            Dir: dir,
            Left: horzLeft,
            Right: horzRight
          };
          this.GetHorzDirection(horzEdge, $var);
          dir = $var.Dir;
          horzLeft = $var.Left;
          horzRight = $var.Right;
        }
        if (horzEdge.OutIdx >= 0 && op1 === null) {
          op1 = this.GetLastOutPt(horzEdge);
          var eNextHorz = this.m_SortedEdges;
          while (eNextHorz !== null) {
            if (eNextHorz.OutIdx >= 0 && this.HorzSegmentsOverlap(horzEdge.Bot.X, horzEdge.Top.X, eNextHorz.Bot.X, eNextHorz.Top.X)) {
              var op2 = this.GetLastOutPt(eNextHorz);
              this.AddJoin(op2, op1, eNextHorz.Top);
            }
            eNextHorz = eNextHorz.NextInSEL;
          }
          this.AddGhostJoin(op1, horzEdge.Top);
        }
        if (horzEdge.NextInLML !== null) {
          if (horzEdge.OutIdx >= 0) {
            op1 = this.AddOutPt(horzEdge, horzEdge.Top);
            horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
            if (horzEdge.WindDelta === 0) {
              return;
            }
            var ePrev = horzEdge.PrevInAEL;
            var eNext = horzEdge.NextInAEL;
            if (ePrev !== null && ePrev.Curr.X === horzEdge.Bot.X && ePrev.Curr.Y === horzEdge.Bot.Y && ePrev.WindDelta === 0 && (ePrev.OutIdx >= 0 && ePrev.Curr.Y > ePrev.Top.Y && ClipperLib2.ClipperBase.SlopesEqual3(horzEdge, ePrev, this.m_UseFullRange))) {
              var op2 = this.AddOutPt(ePrev, horzEdge.Bot);
              this.AddJoin(op1, op2, horzEdge.Top);
            } else if (eNext !== null && eNext.Curr.X === horzEdge.Bot.X && eNext.Curr.Y === horzEdge.Bot.Y && eNext.WindDelta !== 0 && eNext.OutIdx >= 0 && eNext.Curr.Y > eNext.Top.Y && ClipperLib2.ClipperBase.SlopesEqual3(horzEdge, eNext, this.m_UseFullRange)) {
              var op2 = this.AddOutPt(eNext, horzEdge.Bot);
              this.AddJoin(op1, op2, horzEdge.Top);
            }
          } else {
            horzEdge = this.UpdateEdgeIntoAEL(horzEdge);
          }
        } else {
          if (horzEdge.OutIdx >= 0) {
            this.AddOutPt(horzEdge, horzEdge.Top);
          }
          this.DeleteFromAEL(horzEdge);
        }
      };
      ClipperLib2.Clipper.prototype.GetNextInAEL = function(e, Direction) {
        return Direction === ClipperLib2.Direction.dLeftToRight ? e.NextInAEL : e.PrevInAEL;
      };
      ClipperLib2.Clipper.prototype.IsMinima = function(e) {
        return e !== null && e.Prev.NextInLML !== e && e.Next.NextInLML !== e;
      };
      ClipperLib2.Clipper.prototype.IsMaxima = function(e, Y) {
        return e !== null && e.Top.Y === Y && e.NextInLML === null;
      };
      ClipperLib2.Clipper.prototype.IsIntermediate = function(e, Y) {
        return e.Top.Y === Y && e.NextInLML !== null;
      };
      ClipperLib2.Clipper.prototype.GetMaximaPair = function(e) {
        if (ClipperLib2.IntPoint.op_Equality(e.Next.Top, e.Top) && e.Next.NextInLML === null) {
          return e.Next;
        } else {
          if (ClipperLib2.IntPoint.op_Equality(e.Prev.Top, e.Top) && e.Prev.NextInLML === null) {
            return e.Prev;
          } else {
            return null;
          }
        }
      };
      ClipperLib2.Clipper.prototype.GetMaximaPairEx = function(e) {
        var result = this.GetMaximaPair(e);
        if (result === null || result.OutIdx === ClipperLib2.ClipperBase.Skip || result.NextInAEL === result.PrevInAEL && !ClipperLib2.ClipperBase.IsHorizontal(result)) {
          return null;
        }
        return result;
      };
      ClipperLib2.Clipper.prototype.ProcessIntersections = function(topY) {
        if (this.m_ActiveEdges === null)
          return true;
        try {
          this.BuildIntersectList(topY);
          if (this.m_IntersectList.length === 0)
            return true;
          if (this.m_IntersectList.length === 1 || this.FixupIntersectionOrder())
            this.ProcessIntersectList();
          else
            return false;
        } catch ($$e2) {
          this.m_SortedEdges = null;
          this.m_IntersectList.length = 0;
          ClipperLib2.Error("ProcessIntersections error");
        }
        this.m_SortedEdges = null;
        return true;
      };
      ClipperLib2.Clipper.prototype.BuildIntersectList = function(topY) {
        if (this.m_ActiveEdges === null)
          return;
        var e = this.m_ActiveEdges;
        this.m_SortedEdges = e;
        while (e !== null) {
          e.PrevInSEL = e.PrevInAEL;
          e.NextInSEL = e.NextInAEL;
          e.Curr.X = ClipperLib2.Clipper.TopX(e, topY);
          e = e.NextInAEL;
        }
        var isModified = true;
        while (isModified && this.m_SortedEdges !== null) {
          isModified = false;
          e = this.m_SortedEdges;
          while (e.NextInSEL !== null) {
            var eNext = e.NextInSEL;
            var pt2 = new ClipperLib2.IntPoint0();
            if (e.Curr.X > eNext.Curr.X) {
              this.IntersectPoint(e, eNext, pt2);
              if (pt2.Y < topY) {
                pt2 = new ClipperLib2.IntPoint2(ClipperLib2.Clipper.TopX(e, topY), topY);
              }
              var newNode = new ClipperLib2.IntersectNode();
              newNode.Edge1 = e;
              newNode.Edge2 = eNext;
              newNode.Pt.X = pt2.X;
              newNode.Pt.Y = pt2.Y;
              if (ClipperLib2.use_xyz) newNode.Pt.Z = pt2.Z;
              this.m_IntersectList.push(newNode);
              this.SwapPositionsInSEL(e, eNext);
              isModified = true;
            } else
              e = eNext;
          }
          if (e.PrevInSEL !== null)
            e.PrevInSEL.NextInSEL = null;
          else
            break;
        }
        this.m_SortedEdges = null;
      };
      ClipperLib2.Clipper.prototype.EdgesAdjacent = function(inode) {
        return inode.Edge1.NextInSEL === inode.Edge2 || inode.Edge1.PrevInSEL === inode.Edge2;
      };
      ClipperLib2.Clipper.IntersectNodeSort = function(node1, node2) {
        return node2.Pt.Y - node1.Pt.Y;
      };
      ClipperLib2.Clipper.prototype.FixupIntersectionOrder = function() {
        this.m_IntersectList.sort(this.m_IntersectNodeComparer);
        this.CopyAELToSEL();
        var cnt = this.m_IntersectList.length;
        for (var i = 0; i < cnt; i++) {
          if (!this.EdgesAdjacent(this.m_IntersectList[i])) {
            var j2 = i + 1;
            while (j2 < cnt && !this.EdgesAdjacent(this.m_IntersectList[j2]))
              j2++;
            if (j2 === cnt)
              return false;
            var tmp = this.m_IntersectList[i];
            this.m_IntersectList[i] = this.m_IntersectList[j2];
            this.m_IntersectList[j2] = tmp;
          }
          this.SwapPositionsInSEL(this.m_IntersectList[i].Edge1, this.m_IntersectList[i].Edge2);
        }
        return true;
      };
      ClipperLib2.Clipper.prototype.ProcessIntersectList = function() {
        for (var i = 0, ilen = this.m_IntersectList.length; i < ilen; i++) {
          var iNode = this.m_IntersectList[i];
          this.IntersectEdges(iNode.Edge1, iNode.Edge2, iNode.Pt);
          this.SwapPositionsInAEL(iNode.Edge1, iNode.Edge2);
        }
        this.m_IntersectList.length = 0;
      };
      var R1 = function(a) {
        return a < 0 ? Math.ceil(a - 0.5) : Math.round(a);
      };
      var R2 = function(a) {
        return a < 0 ? Math.ceil(a - 0.5) : Math.floor(a + 0.5);
      };
      var R3 = function(a) {
        return a < 0 ? -Math.round(Math.abs(a)) : Math.round(a);
      };
      var R4 = function(a) {
        if (a < 0) {
          a -= 0.5;
          return a < -2147483648 ? Math.ceil(a) : a | 0;
        } else {
          a += 0.5;
          return a > 2147483647 ? Math.floor(a) : a | 0;
        }
      };
      if (browser.msie) ClipperLib2.Clipper.Round = R1;
      else if (browser.chromium) ClipperLib2.Clipper.Round = R3;
      else if (browser.safari) ClipperLib2.Clipper.Round = R4;
      else ClipperLib2.Clipper.Round = R2;
      ClipperLib2.Clipper.TopX = function(edge, currentY) {
        if (currentY === edge.Top.Y)
          return edge.Top.X;
        return edge.Bot.X + ClipperLib2.Clipper.Round(edge.Dx * (currentY - edge.Bot.Y));
      };
      ClipperLib2.Clipper.prototype.IntersectPoint = function(edge1, edge2, ip) {
        ip.X = 0;
        ip.Y = 0;
        var b1, b2;
        if (edge1.Dx === edge2.Dx) {
          ip.Y = edge1.Curr.Y;
          ip.X = ClipperLib2.Clipper.TopX(edge1, ip.Y);
          return;
        }
        if (edge1.Delta.X === 0) {
          ip.X = edge1.Bot.X;
          if (ClipperLib2.ClipperBase.IsHorizontal(edge2)) {
            ip.Y = edge2.Bot.Y;
          } else {
            b2 = edge2.Bot.Y - edge2.Bot.X / edge2.Dx;
            ip.Y = ClipperLib2.Clipper.Round(ip.X / edge2.Dx + b2);
          }
        } else if (edge2.Delta.X === 0) {
          ip.X = edge2.Bot.X;
          if (ClipperLib2.ClipperBase.IsHorizontal(edge1)) {
            ip.Y = edge1.Bot.Y;
          } else {
            b1 = edge1.Bot.Y - edge1.Bot.X / edge1.Dx;
            ip.Y = ClipperLib2.Clipper.Round(ip.X / edge1.Dx + b1);
          }
        } else {
          b1 = edge1.Bot.X - edge1.Bot.Y * edge1.Dx;
          b2 = edge2.Bot.X - edge2.Bot.Y * edge2.Dx;
          var q = (b2 - b1) / (edge1.Dx - edge2.Dx);
          ip.Y = ClipperLib2.Clipper.Round(q);
          if (Math.abs(edge1.Dx) < Math.abs(edge2.Dx))
            ip.X = ClipperLib2.Clipper.Round(edge1.Dx * q + b1);
          else
            ip.X = ClipperLib2.Clipper.Round(edge2.Dx * q + b2);
        }
        if (ip.Y < edge1.Top.Y || ip.Y < edge2.Top.Y) {
          if (edge1.Top.Y > edge2.Top.Y) {
            ip.Y = edge1.Top.Y;
            ip.X = ClipperLib2.Clipper.TopX(edge2, edge1.Top.Y);
            return ip.X < edge1.Top.X;
          } else
            ip.Y = edge2.Top.Y;
          if (Math.abs(edge1.Dx) < Math.abs(edge2.Dx))
            ip.X = ClipperLib2.Clipper.TopX(edge1, ip.Y);
          else
            ip.X = ClipperLib2.Clipper.TopX(edge2, ip.Y);
        }
        if (ip.Y > edge1.Curr.Y) {
          ip.Y = edge1.Curr.Y;
          if (Math.abs(edge1.Dx) > Math.abs(edge2.Dx))
            ip.X = ClipperLib2.Clipper.TopX(edge2, ip.Y);
          else
            ip.X = ClipperLib2.Clipper.TopX(edge1, ip.Y);
        }
      };
      ClipperLib2.Clipper.prototype.ProcessEdgesAtTopOfScanbeam = function(topY) {
        var e = this.m_ActiveEdges;
        while (e !== null) {
          var IsMaximaEdge = this.IsMaxima(e, topY);
          if (IsMaximaEdge) {
            var eMaxPair = this.GetMaximaPairEx(e);
            IsMaximaEdge = eMaxPair === null || !ClipperLib2.ClipperBase.IsHorizontal(eMaxPair);
          }
          if (IsMaximaEdge) {
            if (this.StrictlySimple) {
              this.InsertMaxima(e.Top.X);
            }
            var ePrev = e.PrevInAEL;
            this.DoMaxima(e);
            if (ePrev === null)
              e = this.m_ActiveEdges;
            else
              e = ePrev.NextInAEL;
          } else {
            if (this.IsIntermediate(e, topY) && ClipperLib2.ClipperBase.IsHorizontal(e.NextInLML)) {
              e = this.UpdateEdgeIntoAEL(e);
              if (e.OutIdx >= 0)
                this.AddOutPt(e, e.Bot);
              this.AddEdgeToSEL(e);
            } else {
              e.Curr.X = ClipperLib2.Clipper.TopX(e, topY);
              e.Curr.Y = topY;
            }
            if (ClipperLib2.use_xyz) {
              if (e.Top.Y === topY) e.Curr.Z = e.Top.Z;
              else if (e.Bot.Y === topY) e.Curr.Z = e.Bot.Z;
              else e.Curr.Z = 0;
            }
            if (this.StrictlySimple) {
              var ePrev = e.PrevInAEL;
              if (e.OutIdx >= 0 && e.WindDelta !== 0 && ePrev !== null && ePrev.OutIdx >= 0 && ePrev.Curr.X === e.Curr.X && ePrev.WindDelta !== 0) {
                var ip = new ClipperLib2.IntPoint1(e.Curr);
                if (ClipperLib2.use_xyz) {
                  this.SetZ(ip, ePrev, e);
                }
                var op = this.AddOutPt(ePrev, ip);
                var op2 = this.AddOutPt(e, ip);
                this.AddJoin(op, op2, ip);
              }
            }
            e = e.NextInAEL;
          }
        }
        this.ProcessHorizontals();
        this.m_Maxima = null;
        e = this.m_ActiveEdges;
        while (e !== null) {
          if (this.IsIntermediate(e, topY)) {
            var op = null;
            if (e.OutIdx >= 0)
              op = this.AddOutPt(e, e.Top);
            e = this.UpdateEdgeIntoAEL(e);
            var ePrev = e.PrevInAEL;
            var eNext = e.NextInAEL;
            if (ePrev !== null && ePrev.Curr.X === e.Bot.X && ePrev.Curr.Y === e.Bot.Y && op !== null && ePrev.OutIdx >= 0 && ePrev.Curr.Y === ePrev.Top.Y && ClipperLib2.ClipperBase.SlopesEqual5(e.Curr, e.Top, ePrev.Curr, ePrev.Top, this.m_UseFullRange) && e.WindDelta !== 0 && ePrev.WindDelta !== 0) {
              var op2 = this.AddOutPt(ePrev2, e.Bot);
              this.AddJoin(op, op2, e.Top);
            } else if (eNext !== null && eNext.Curr.X === e.Bot.X && eNext.Curr.Y === e.Bot.Y && op !== null && eNext.OutIdx >= 0 && eNext.Curr.Y === eNext.Top.Y && ClipperLib2.ClipperBase.SlopesEqual5(e.Curr, e.Top, eNext.Curr, eNext.Top, this.m_UseFullRange) && e.WindDelta !== 0 && eNext.WindDelta !== 0) {
              var op2 = this.AddOutPt(eNext, e.Bot);
              this.AddJoin(op, op2, e.Top);
            }
          }
          e = e.NextInAEL;
        }
      };
      ClipperLib2.Clipper.prototype.DoMaxima = function(e) {
        var eMaxPair = this.GetMaximaPairEx(e);
        if (eMaxPair === null) {
          if (e.OutIdx >= 0)
            this.AddOutPt(e, e.Top);
          this.DeleteFromAEL(e);
          return;
        }
        var eNext = e.NextInAEL;
        while (eNext !== null && eNext !== eMaxPair) {
          this.IntersectEdges(e, eNext, e.Top);
          this.SwapPositionsInAEL(e, eNext);
          eNext = e.NextInAEL;
        }
        if (e.OutIdx === -1 && eMaxPair.OutIdx === -1) {
          this.DeleteFromAEL(e);
          this.DeleteFromAEL(eMaxPair);
        } else if (e.OutIdx >= 0 && eMaxPair.OutIdx >= 0) {
          if (e.OutIdx >= 0) this.AddLocalMaxPoly(e, eMaxPair, e.Top);
          this.DeleteFromAEL(e);
          this.DeleteFromAEL(eMaxPair);
        } else if (ClipperLib2.use_lines && e.WindDelta === 0) {
          if (e.OutIdx >= 0) {
            this.AddOutPt(e, e.Top);
            e.OutIdx = ClipperLib2.ClipperBase.Unassigned;
          }
          this.DeleteFromAEL(e);
          if (eMaxPair.OutIdx >= 0) {
            this.AddOutPt(eMaxPair, e.Top);
            eMaxPair.OutIdx = ClipperLib2.ClipperBase.Unassigned;
          }
          this.DeleteFromAEL(eMaxPair);
        } else
          ClipperLib2.Error("DoMaxima error");
      };
      ClipperLib2.Clipper.ReversePaths = function(polys) {
        for (var i = 0, len = polys.length; i < len; i++)
          polys[i].reverse();
      };
      ClipperLib2.Clipper.Orientation = function(poly) {
        return ClipperLib2.Clipper.Area(poly) >= 0;
      };
      ClipperLib2.Clipper.prototype.PointCount = function(pts) {
        if (pts === null)
          return 0;
        var result = 0;
        var p = pts;
        do {
          result++;
          p = p.Next;
        } while (p !== pts);
        return result;
      };
      ClipperLib2.Clipper.prototype.BuildResult = function(polyg) {
        ClipperLib2.Clear(polyg);
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          if (outRec.Pts === null)
            continue;
          var p = outRec.Pts.Prev;
          var cnt = this.PointCount(p);
          if (cnt < 2)
            continue;
          var pg2 = new Array(cnt);
          for (var j2 = 0; j2 < cnt; j2++) {
            pg2[j2] = p.Pt;
            p = p.Prev;
          }
          polyg.push(pg2);
        }
      };
      ClipperLib2.Clipper.prototype.BuildResult2 = function(polytree) {
        polytree.Clear();
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          var cnt = this.PointCount(outRec.Pts);
          if (outRec.IsOpen && cnt < 2 || !outRec.IsOpen && cnt < 3)
            continue;
          this.FixHoleLinkage(outRec);
          var pn2 = new ClipperLib2.PolyNode();
          polytree.m_AllPolys.push(pn2);
          outRec.PolyNode = pn2;
          pn2.m_polygon.length = cnt;
          var op = outRec.Pts.Prev;
          for (var j2 = 0; j2 < cnt; j2++) {
            pn2.m_polygon[j2] = op.Pt;
            op = op.Prev;
          }
        }
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          var outRec = this.m_PolyOuts[i];
          if (outRec.PolyNode === null)
            continue;
          else if (outRec.IsOpen) {
            outRec.PolyNode.IsOpen = true;
            polytree.AddChild(outRec.PolyNode);
          } else if (outRec.FirstLeft !== null && outRec.FirstLeft.PolyNode !== null)
            outRec.FirstLeft.PolyNode.AddChild(outRec.PolyNode);
          else
            polytree.AddChild(outRec.PolyNode);
        }
      };
      ClipperLib2.Clipper.prototype.FixupOutPolyline = function(outRec) {
        var pp = outRec.Pts;
        var lastPP = pp.Prev;
        while (pp !== lastPP) {
          pp = pp.Next;
          if (ClipperLib2.IntPoint.op_Equality(pp.Pt, pp.Prev.Pt)) {
            if (pp === lastPP) {
              lastPP = pp.Prev;
            }
            var tmpPP = pp.Prev;
            tmpPP.Next = pp.Next;
            pp.Next.Prev = tmpPP;
            pp = tmpPP;
          }
        }
        if (pp === pp.Prev) {
          outRec.Pts = null;
        }
      };
      ClipperLib2.Clipper.prototype.FixupOutPolygon = function(outRec) {
        var lastOK = null;
        outRec.BottomPt = null;
        var pp = outRec.Pts;
        var preserveCol = this.PreserveCollinear || this.StrictlySimple;
        for (; ; ) {
          if (pp.Prev === pp || pp.Prev === pp.Next) {
            outRec.Pts = null;
            return;
          }
          if (ClipperLib2.IntPoint.op_Equality(pp.Pt, pp.Next.Pt) || ClipperLib2.IntPoint.op_Equality(pp.Pt, pp.Prev.Pt) || ClipperLib2.ClipperBase.SlopesEqual4(pp.Prev.Pt, pp.Pt, pp.Next.Pt, this.m_UseFullRange) && (!preserveCol || !this.Pt2IsBetweenPt1AndPt3(pp.Prev.Pt, pp.Pt, pp.Next.Pt))) {
            lastOK = null;
            pp.Prev.Next = pp.Next;
            pp.Next.Prev = pp.Prev;
            pp = pp.Prev;
          } else if (pp === lastOK)
            break;
          else {
            if (lastOK === null)
              lastOK = pp;
            pp = pp.Next;
          }
        }
        outRec.Pts = pp;
      };
      ClipperLib2.Clipper.prototype.DupOutPt = function(outPt, InsertAfter) {
        var result = new ClipperLib2.OutPt();
        result.Pt.X = outPt.Pt.X;
        result.Pt.Y = outPt.Pt.Y;
        if (ClipperLib2.use_xyz) result.Pt.Z = outPt.Pt.Z;
        result.Idx = outPt.Idx;
        if (InsertAfter) {
          result.Next = outPt.Next;
          result.Prev = outPt;
          outPt.Next.Prev = result;
          outPt.Next = result;
        } else {
          result.Prev = outPt.Prev;
          result.Next = outPt;
          outPt.Prev.Next = result;
          outPt.Prev = result;
        }
        return result;
      };
      ClipperLib2.Clipper.prototype.GetOverlap = function(a1, a2, b1, b2, $val) {
        if (a1 < a2) {
          if (b1 < b2) {
            $val.Left = Math.max(a1, b1);
            $val.Right = Math.min(a2, b2);
          } else {
            $val.Left = Math.max(a1, b2);
            $val.Right = Math.min(a2, b1);
          }
        } else {
          if (b1 < b2) {
            $val.Left = Math.max(a2, b1);
            $val.Right = Math.min(a1, b2);
          } else {
            $val.Left = Math.max(a2, b2);
            $val.Right = Math.min(a1, b1);
          }
        }
        return $val.Left < $val.Right;
      };
      ClipperLib2.Clipper.prototype.JoinHorz = function(op1, op1b, op2, op2b, Pt2, DiscardLeft) {
        var Dir1 = op1.Pt.X > op1b.Pt.X ? ClipperLib2.Direction.dRightToLeft : ClipperLib2.Direction.dLeftToRight;
        var Dir2 = op2.Pt.X > op2b.Pt.X ? ClipperLib2.Direction.dRightToLeft : ClipperLib2.Direction.dLeftToRight;
        if (Dir1 === Dir2)
          return false;
        if (Dir1 === ClipperLib2.Direction.dLeftToRight) {
          while (op1.Next.Pt.X <= Pt2.X && op1.Next.Pt.X >= op1.Pt.X && op1.Next.Pt.Y === Pt2.Y)
            op1 = op1.Next;
          if (DiscardLeft && op1.Pt.X !== Pt2.X)
            op1 = op1.Next;
          op1b = this.DupOutPt(op1, !DiscardLeft);
          if (ClipperLib2.IntPoint.op_Inequality(op1b.Pt, Pt2)) {
            op1 = op1b;
            op1.Pt.X = Pt2.X;
            op1.Pt.Y = Pt2.Y;
            if (ClipperLib2.use_xyz) op1.Pt.Z = Pt2.Z;
            op1b = this.DupOutPt(op1, !DiscardLeft);
          }
        } else {
          while (op1.Next.Pt.X >= Pt2.X && op1.Next.Pt.X <= op1.Pt.X && op1.Next.Pt.Y === Pt2.Y)
            op1 = op1.Next;
          if (!DiscardLeft && op1.Pt.X !== Pt2.X)
            op1 = op1.Next;
          op1b = this.DupOutPt(op1, DiscardLeft);
          if (ClipperLib2.IntPoint.op_Inequality(op1b.Pt, Pt2)) {
            op1 = op1b;
            op1.Pt.X = Pt2.X;
            op1.Pt.Y = Pt2.Y;
            if (ClipperLib2.use_xyz) op1.Pt.Z = Pt2.Z;
            op1b = this.DupOutPt(op1, DiscardLeft);
          }
        }
        if (Dir2 === ClipperLib2.Direction.dLeftToRight) {
          while (op2.Next.Pt.X <= Pt2.X && op2.Next.Pt.X >= op2.Pt.X && op2.Next.Pt.Y === Pt2.Y)
            op2 = op2.Next;
          if (DiscardLeft && op2.Pt.X !== Pt2.X)
            op2 = op2.Next;
          op2b = this.DupOutPt(op2, !DiscardLeft);
          if (ClipperLib2.IntPoint.op_Inequality(op2b.Pt, Pt2)) {
            op2 = op2b;
            op2.Pt.X = Pt2.X;
            op2.Pt.Y = Pt2.Y;
            if (ClipperLib2.use_xyz) op2.Pt.Z = Pt2.Z;
            op2b = this.DupOutPt(op2, !DiscardLeft);
          }
        } else {
          while (op2.Next.Pt.X >= Pt2.X && op2.Next.Pt.X <= op2.Pt.X && op2.Next.Pt.Y === Pt2.Y)
            op2 = op2.Next;
          if (!DiscardLeft && op2.Pt.X !== Pt2.X)
            op2 = op2.Next;
          op2b = this.DupOutPt(op2, DiscardLeft);
          if (ClipperLib2.IntPoint.op_Inequality(op2b.Pt, Pt2)) {
            op2 = op2b;
            op2.Pt.X = Pt2.X;
            op2.Pt.Y = Pt2.Y;
            if (ClipperLib2.use_xyz) op2.Pt.Z = Pt2.Z;
            op2b = this.DupOutPt(op2, DiscardLeft);
          }
        }
        if (Dir1 === ClipperLib2.Direction.dLeftToRight === DiscardLeft) {
          op1.Prev = op2;
          op2.Next = op1;
          op1b.Next = op2b;
          op2b.Prev = op1b;
        } else {
          op1.Next = op2;
          op2.Prev = op1;
          op1b.Prev = op2b;
          op2b.Next = op1b;
        }
        return true;
      };
      ClipperLib2.Clipper.prototype.JoinPoints = function(j2, outRec1, outRec2) {
        var op1 = j2.OutPt1, op1b = new ClipperLib2.OutPt();
        var op2 = j2.OutPt2, op2b = new ClipperLib2.OutPt();
        var isHorizontal = j2.OutPt1.Pt.Y === j2.OffPt.Y;
        if (isHorizontal && ClipperLib2.IntPoint.op_Equality(j2.OffPt, j2.OutPt1.Pt) && ClipperLib2.IntPoint.op_Equality(j2.OffPt, j2.OutPt2.Pt)) {
          if (outRec1 !== outRec2) return false;
          op1b = j2.OutPt1.Next;
          while (op1b !== op1 && ClipperLib2.IntPoint.op_Equality(op1b.Pt, j2.OffPt))
            op1b = op1b.Next;
          var reverse1 = op1b.Pt.Y > j2.OffPt.Y;
          op2b = j2.OutPt2.Next;
          while (op2b !== op2 && ClipperLib2.IntPoint.op_Equality(op2b.Pt, j2.OffPt))
            op2b = op2b.Next;
          var reverse2 = op2b.Pt.Y > j2.OffPt.Y;
          if (reverse1 === reverse2)
            return false;
          if (reverse1) {
            op1b = this.DupOutPt(op1, false);
            op2b = this.DupOutPt(op2, true);
            op1.Prev = op2;
            op2.Next = op1;
            op1b.Next = op2b;
            op2b.Prev = op1b;
            j2.OutPt1 = op1;
            j2.OutPt2 = op1b;
            return true;
          } else {
            op1b = this.DupOutPt(op1, true);
            op2b = this.DupOutPt(op2, false);
            op1.Next = op2;
            op2.Prev = op1;
            op1b.Prev = op2b;
            op2b.Next = op1b;
            j2.OutPt1 = op1;
            j2.OutPt2 = op1b;
            return true;
          }
        } else if (isHorizontal) {
          op1b = op1;
          while (op1.Prev.Pt.Y === op1.Pt.Y && op1.Prev !== op1b && op1.Prev !== op2)
            op1 = op1.Prev;
          while (op1b.Next.Pt.Y === op1b.Pt.Y && op1b.Next !== op1 && op1b.Next !== op2)
            op1b = op1b.Next;
          if (op1b.Next === op1 || op1b.Next === op2)
            return false;
          op2b = op2;
          while (op2.Prev.Pt.Y === op2.Pt.Y && op2.Prev !== op2b && op2.Prev !== op1b)
            op2 = op2.Prev;
          while (op2b.Next.Pt.Y === op2b.Pt.Y && op2b.Next !== op2 && op2b.Next !== op1)
            op2b = op2b.Next;
          if (op2b.Next === op2 || op2b.Next === op1)
            return false;
          var $val = {
            Left: null,
            Right: null
          };
          if (!this.GetOverlap(op1.Pt.X, op1b.Pt.X, op2.Pt.X, op2b.Pt.X, $val))
            return false;
          var Left = $val.Left;
          var Right = $val.Right;
          var Pt2 = new ClipperLib2.IntPoint0();
          var DiscardLeftSide;
          if (op1.Pt.X >= Left && op1.Pt.X <= Right) {
            Pt2.X = op1.Pt.X;
            Pt2.Y = op1.Pt.Y;
            if (ClipperLib2.use_xyz) Pt2.Z = op1.Pt.Z;
            DiscardLeftSide = op1.Pt.X > op1b.Pt.X;
          } else if (op2.Pt.X >= Left && op2.Pt.X <= Right) {
            Pt2.X = op2.Pt.X;
            Pt2.Y = op2.Pt.Y;
            if (ClipperLib2.use_xyz) Pt2.Z = op2.Pt.Z;
            DiscardLeftSide = op2.Pt.X > op2b.Pt.X;
          } else if (op1b.Pt.X >= Left && op1b.Pt.X <= Right) {
            Pt2.X = op1b.Pt.X;
            Pt2.Y = op1b.Pt.Y;
            if (ClipperLib2.use_xyz) Pt2.Z = op1b.Pt.Z;
            DiscardLeftSide = op1b.Pt.X > op1.Pt.X;
          } else {
            Pt2.X = op2b.Pt.X;
            Pt2.Y = op2b.Pt.Y;
            if (ClipperLib2.use_xyz) Pt2.Z = op2b.Pt.Z;
            DiscardLeftSide = op2b.Pt.X > op2.Pt.X;
          }
          j2.OutPt1 = op1;
          j2.OutPt2 = op2;
          return this.JoinHorz(op1, op1b, op2, op2b, Pt2, DiscardLeftSide);
        } else {
          op1b = op1.Next;
          while (ClipperLib2.IntPoint.op_Equality(op1b.Pt, op1.Pt) && op1b !== op1)
            op1b = op1b.Next;
          var Reverse1 = op1b.Pt.Y > op1.Pt.Y || !ClipperLib2.ClipperBase.SlopesEqual4(op1.Pt, op1b.Pt, j2.OffPt, this.m_UseFullRange);
          if (Reverse1) {
            op1b = op1.Prev;
            while (ClipperLib2.IntPoint.op_Equality(op1b.Pt, op1.Pt) && op1b !== op1)
              op1b = op1b.Prev;
            if (op1b.Pt.Y > op1.Pt.Y || !ClipperLib2.ClipperBase.SlopesEqual4(op1.Pt, op1b.Pt, j2.OffPt, this.m_UseFullRange))
              return false;
          }
          op2b = op2.Next;
          while (ClipperLib2.IntPoint.op_Equality(op2b.Pt, op2.Pt) && op2b !== op2)
            op2b = op2b.Next;
          var Reverse2 = op2b.Pt.Y > op2.Pt.Y || !ClipperLib2.ClipperBase.SlopesEqual4(op2.Pt, op2b.Pt, j2.OffPt, this.m_UseFullRange);
          if (Reverse2) {
            op2b = op2.Prev;
            while (ClipperLib2.IntPoint.op_Equality(op2b.Pt, op2.Pt) && op2b !== op2)
              op2b = op2b.Prev;
            if (op2b.Pt.Y > op2.Pt.Y || !ClipperLib2.ClipperBase.SlopesEqual4(op2.Pt, op2b.Pt, j2.OffPt, this.m_UseFullRange))
              return false;
          }
          if (op1b === op1 || op2b === op2 || op1b === op2b || outRec1 === outRec2 && Reverse1 === Reverse2)
            return false;
          if (Reverse1) {
            op1b = this.DupOutPt(op1, false);
            op2b = this.DupOutPt(op2, true);
            op1.Prev = op2;
            op2.Next = op1;
            op1b.Next = op2b;
            op2b.Prev = op1b;
            j2.OutPt1 = op1;
            j2.OutPt2 = op1b;
            return true;
          } else {
            op1b = this.DupOutPt(op1, true);
            op2b = this.DupOutPt(op2, false);
            op1.Next = op2;
            op2.Prev = op1;
            op1b.Prev = op2b;
            op2b.Next = op1b;
            j2.OutPt1 = op1;
            j2.OutPt2 = op1b;
            return true;
          }
        }
      };
      ClipperLib2.Clipper.GetBounds = function(paths) {
        var i = 0, cnt = paths.length;
        while (i < cnt && paths[i].length === 0) i++;
        if (i === cnt) return new ClipperLib2.IntRect(0, 0, 0, 0);
        var result = new ClipperLib2.IntRect();
        result.left = paths[i][0].X;
        result.right = result.left;
        result.top = paths[i][0].Y;
        result.bottom = result.top;
        for (; i < cnt; i++)
          for (var j2 = 0, jlen = paths[i].length; j2 < jlen; j2++) {
            if (paths[i][j2].X < result.left) result.left = paths[i][j2].X;
            else if (paths[i][j2].X > result.right) result.right = paths[i][j2].X;
            if (paths[i][j2].Y < result.top) result.top = paths[i][j2].Y;
            else if (paths[i][j2].Y > result.bottom) result.bottom = paths[i][j2].Y;
          }
        return result;
      };
      ClipperLib2.Clipper.prototype.GetBounds2 = function(ops) {
        var opStart = ops;
        var result = new ClipperLib2.IntRect();
        result.left = ops.Pt.X;
        result.right = ops.Pt.X;
        result.top = ops.Pt.Y;
        result.bottom = ops.Pt.Y;
        ops = ops.Next;
        while (ops !== opStart) {
          if (ops.Pt.X < result.left)
            result.left = ops.Pt.X;
          if (ops.Pt.X > result.right)
            result.right = ops.Pt.X;
          if (ops.Pt.Y < result.top)
            result.top = ops.Pt.Y;
          if (ops.Pt.Y > result.bottom)
            result.bottom = ops.Pt.Y;
          ops = ops.Next;
        }
        return result;
      };
      ClipperLib2.Clipper.PointInPolygon = function(pt2, path) {
        var result = 0, cnt = path.length;
        if (cnt < 3)
          return 0;
        var ip = path[0];
        for (var i = 1; i <= cnt; ++i) {
          var ipNext = i === cnt ? path[0] : path[i];
          if (ipNext.Y === pt2.Y) {
            if (ipNext.X === pt2.X || ip.Y === pt2.Y && ipNext.X > pt2.X === ip.X < pt2.X)
              return -1;
          }
          if (ip.Y < pt2.Y !== ipNext.Y < pt2.Y) {
            if (ip.X >= pt2.X) {
              if (ipNext.X > pt2.X)
                result = 1 - result;
              else {
                var d = (ip.X - pt2.X) * (ipNext.Y - pt2.Y) - (ipNext.X - pt2.X) * (ip.Y - pt2.Y);
                if (d === 0)
                  return -1;
                else if (d > 0 === ipNext.Y > ip.Y)
                  result = 1 - result;
              }
            } else {
              if (ipNext.X > pt2.X) {
                var d = (ip.X - pt2.X) * (ipNext.Y - pt2.Y) - (ipNext.X - pt2.X) * (ip.Y - pt2.Y);
                if (d === 0)
                  return -1;
                else if (d > 0 === ipNext.Y > ip.Y)
                  result = 1 - result;
              }
            }
          }
          ip = ipNext;
        }
        return result;
      };
      ClipperLib2.Clipper.prototype.PointInPolygon = function(pt2, op) {
        var result = 0;
        var startOp = op;
        var ptx = pt2.X, pty = pt2.Y;
        var poly0x = op.Pt.X, poly0y = op.Pt.Y;
        do {
          op = op.Next;
          var poly1x = op.Pt.X, poly1y = op.Pt.Y;
          if (poly1y === pty) {
            if (poly1x === ptx || poly0y === pty && poly1x > ptx === poly0x < ptx)
              return -1;
          }
          if (poly0y < pty !== poly1y < pty) {
            if (poly0x >= ptx) {
              if (poly1x > ptx)
                result = 1 - result;
              else {
                var d = (poly0x - ptx) * (poly1y - pty) - (poly1x - ptx) * (poly0y - pty);
                if (d === 0)
                  return -1;
                if (d > 0 === poly1y > poly0y)
                  result = 1 - result;
              }
            } else {
              if (poly1x > ptx) {
                var d = (poly0x - ptx) * (poly1y - pty) - (poly1x - ptx) * (poly0y - pty);
                if (d === 0)
                  return -1;
                if (d > 0 === poly1y > poly0y)
                  result = 1 - result;
              }
            }
          }
          poly0x = poly1x;
          poly0y = poly1y;
        } while (startOp !== op);
        return result;
      };
      ClipperLib2.Clipper.prototype.Poly2ContainsPoly1 = function(outPt1, outPt2) {
        var op = outPt1;
        do {
          var res = this.PointInPolygon(op.Pt, outPt2);
          if (res >= 0)
            return res > 0;
          op = op.Next;
        } while (op !== outPt1);
        return true;
      };
      ClipperLib2.Clipper.prototype.FixupFirstLefts1 = function(OldOutRec, NewOutRec) {
        var outRec, firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          firstLeft = ClipperLib2.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (outRec.Pts !== null && firstLeft === OldOutRec) {
            if (this.Poly2ContainsPoly1(outRec.Pts, NewOutRec.Pts))
              outRec.FirstLeft = NewOutRec;
          }
        }
      };
      ClipperLib2.Clipper.prototype.FixupFirstLefts2 = function(innerOutRec, outerOutRec) {
        var orfl = outerOutRec.FirstLeft;
        var outRec, firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          if (outRec.Pts === null || outRec === outerOutRec || outRec === innerOutRec)
            continue;
          firstLeft = ClipperLib2.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (firstLeft !== orfl && firstLeft !== innerOutRec && firstLeft !== outerOutRec)
            continue;
          if (this.Poly2ContainsPoly1(outRec.Pts, innerOutRec.Pts))
            outRec.FirstLeft = innerOutRec;
          else if (this.Poly2ContainsPoly1(outRec.Pts, outerOutRec.Pts))
            outRec.FirstLeft = outerOutRec;
          else if (outRec.FirstLeft === innerOutRec || outRec.FirstLeft === outerOutRec)
            outRec.FirstLeft = orfl;
        }
      };
      ClipperLib2.Clipper.prototype.FixupFirstLefts3 = function(OldOutRec, NewOutRec) {
        var outRec;
        var firstLeft;
        for (var i = 0, ilen = this.m_PolyOuts.length; i < ilen; i++) {
          outRec = this.m_PolyOuts[i];
          firstLeft = ClipperLib2.Clipper.ParseFirstLeft(outRec.FirstLeft);
          if (outRec.Pts !== null && firstLeft === OldOutRec)
            outRec.FirstLeft = NewOutRec;
        }
      };
      ClipperLib2.Clipper.ParseFirstLeft = function(FirstLeft) {
        while (FirstLeft !== null && FirstLeft.Pts === null)
          FirstLeft = FirstLeft.FirstLeft;
        return FirstLeft;
      };
      ClipperLib2.Clipper.prototype.JoinCommonEdges = function() {
        for (var i = 0, ilen = this.m_Joins.length; i < ilen; i++) {
          var join = this.m_Joins[i];
          var outRec1 = this.GetOutRec(join.OutPt1.Idx);
          var outRec2 = this.GetOutRec(join.OutPt2.Idx);
          if (outRec1.Pts === null || outRec2.Pts === null)
            continue;
          if (outRec1.IsOpen || outRec2.IsOpen) {
            continue;
          }
          var holeStateRec;
          if (outRec1 === outRec2)
            holeStateRec = outRec1;
          else if (this.OutRec1RightOfOutRec2(outRec1, outRec2))
            holeStateRec = outRec2;
          else if (this.OutRec1RightOfOutRec2(outRec2, outRec1))
            holeStateRec = outRec1;
          else
            holeStateRec = this.GetLowermostRec(outRec1, outRec2);
          if (!this.JoinPoints(join, outRec1, outRec2)) continue;
          if (outRec1 === outRec2) {
            outRec1.Pts = join.OutPt1;
            outRec1.BottomPt = null;
            outRec2 = this.CreateOutRec();
            outRec2.Pts = join.OutPt2;
            this.UpdateOutPtIdxs(outRec2);
            if (this.Poly2ContainsPoly1(outRec2.Pts, outRec1.Pts)) {
              outRec2.IsHole = !outRec1.IsHole;
              outRec2.FirstLeft = outRec1;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts2(outRec2, outRec1);
              if ((outRec2.IsHole ^ this.ReverseSolution) == this.Area$1(outRec2) > 0)
                this.ReversePolyPtLinks(outRec2.Pts);
            } else if (this.Poly2ContainsPoly1(outRec1.Pts, outRec2.Pts)) {
              outRec2.IsHole = outRec1.IsHole;
              outRec1.IsHole = !outRec2.IsHole;
              outRec2.FirstLeft = outRec1.FirstLeft;
              outRec1.FirstLeft = outRec2;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts2(outRec1, outRec2);
              if ((outRec1.IsHole ^ this.ReverseSolution) == this.Area$1(outRec1) > 0)
                this.ReversePolyPtLinks(outRec1.Pts);
            } else {
              outRec2.IsHole = outRec1.IsHole;
              outRec2.FirstLeft = outRec1.FirstLeft;
              if (this.m_UsingPolyTree)
                this.FixupFirstLefts1(outRec1, outRec2);
            }
          } else {
            outRec2.Pts = null;
            outRec2.BottomPt = null;
            outRec2.Idx = outRec1.Idx;
            outRec1.IsHole = holeStateRec.IsHole;
            if (holeStateRec === outRec2)
              outRec1.FirstLeft = outRec2.FirstLeft;
            outRec2.FirstLeft = outRec1;
            if (this.m_UsingPolyTree)
              this.FixupFirstLefts3(outRec2, outRec1);
          }
        }
      };
      ClipperLib2.Clipper.prototype.UpdateOutPtIdxs = function(outrec) {
        var op = outrec.Pts;
        do {
          op.Idx = outrec.Idx;
          op = op.Prev;
        } while (op !== outrec.Pts);
      };
      ClipperLib2.Clipper.prototype.DoSimplePolygons = function() {
        var i = 0;
        while (i < this.m_PolyOuts.length) {
          var outrec = this.m_PolyOuts[i++];
          var op = outrec.Pts;
          if (op === null || outrec.IsOpen)
            continue;
          do {
            var op2 = op.Next;
            while (op2 !== outrec.Pts) {
              if (ClipperLib2.IntPoint.op_Equality(op.Pt, op2.Pt) && op2.Next !== op && op2.Prev !== op) {
                var op3 = op.Prev;
                var op4 = op2.Prev;
                op.Prev = op4;
                op4.Next = op;
                op2.Prev = op3;
                op3.Next = op2;
                outrec.Pts = op;
                var outrec2 = this.CreateOutRec();
                outrec2.Pts = op2;
                this.UpdateOutPtIdxs(outrec2);
                if (this.Poly2ContainsPoly1(outrec2.Pts, outrec.Pts)) {
                  outrec2.IsHole = !outrec.IsHole;
                  outrec2.FirstLeft = outrec;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts2(outrec2, outrec);
                } else if (this.Poly2ContainsPoly1(outrec.Pts, outrec2.Pts)) {
                  outrec2.IsHole = outrec.IsHole;
                  outrec.IsHole = !outrec2.IsHole;
                  outrec2.FirstLeft = outrec.FirstLeft;
                  outrec.FirstLeft = outrec2;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts2(outrec, outrec2);
                } else {
                  outrec2.IsHole = outrec.IsHole;
                  outrec2.FirstLeft = outrec.FirstLeft;
                  if (this.m_UsingPolyTree) this.FixupFirstLefts1(outrec, outrec2);
                }
                op2 = op;
              }
              op2 = op2.Next;
            }
            op = op.Next;
          } while (op !== outrec.Pts);
        }
      };
      ClipperLib2.Clipper.Area = function(poly) {
        if (!Array.isArray(poly))
          return 0;
        var cnt = poly.length;
        if (cnt < 3)
          return 0;
        var a = 0;
        for (var i = 0, j2 = cnt - 1; i < cnt; ++i) {
          a += (poly[j2].X + poly[i].X) * (poly[j2].Y - poly[i].Y);
          j2 = i;
        }
        return -a * 0.5;
      };
      ClipperLib2.Clipper.prototype.Area = function(op) {
        var opFirst = op;
        if (op === null) return 0;
        var a = 0;
        do {
          a = a + (op.Prev.Pt.X + op.Pt.X) * (op.Prev.Pt.Y - op.Pt.Y);
          op = op.Next;
        } while (op !== opFirst);
        return a * 0.5;
      };
      ClipperLib2.Clipper.prototype.Area$1 = function(outRec) {
        return this.Area(outRec.Pts);
      };
      ClipperLib2.Clipper.SimplifyPolygon = function(poly, fillType) {
        var result = new Array();
        var c = new ClipperLib2.Clipper(0);
        c.StrictlySimple = true;
        c.AddPath(poly, ClipperLib2.PolyType.ptSubject, true);
        c.Execute(ClipperLib2.ClipType.ctUnion, result, fillType, fillType);
        return result;
      };
      ClipperLib2.Clipper.SimplifyPolygons = function(polys, fillType) {
        if (typeof fillType === "undefined") fillType = ClipperLib2.PolyFillType.pftEvenOdd;
        var result = new Array();
        var c = new ClipperLib2.Clipper(0);
        c.StrictlySimple = true;
        c.AddPaths(polys, ClipperLib2.PolyType.ptSubject, true);
        c.Execute(ClipperLib2.ClipType.ctUnion, result, fillType, fillType);
        return result;
      };
      ClipperLib2.Clipper.DistanceSqrd = function(pt1, pt2) {
        var dx = pt1.X - pt2.X;
        var dy = pt1.Y - pt2.Y;
        return dx * dx + dy * dy;
      };
      ClipperLib2.Clipper.DistanceFromLineSqrd = function(pt2, ln1, ln2) {
        var A = ln1.Y - ln2.Y;
        var B = ln2.X - ln1.X;
        var C = A * ln1.X + B * ln1.Y;
        C = A * pt2.X + B * pt2.Y - C;
        return C * C / (A * A + B * B);
      };
      ClipperLib2.Clipper.SlopesNearCollinear = function(pt1, pt2, pt3, distSqrd) {
        if (Math.abs(pt1.X - pt2.X) > Math.abs(pt1.Y - pt2.Y)) {
          if (pt1.X > pt2.X === pt1.X < pt3.X)
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt1, pt2, pt3) < distSqrd;
          else if (pt2.X > pt1.X === pt2.X < pt3.X)
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt2, pt1, pt3) < distSqrd;
          else
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt3, pt1, pt2) < distSqrd;
        } else {
          if (pt1.Y > pt2.Y === pt1.Y < pt3.Y)
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt1, pt2, pt3) < distSqrd;
          else if (pt2.Y > pt1.Y === pt2.Y < pt3.Y)
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt2, pt1, pt3) < distSqrd;
          else
            return ClipperLib2.Clipper.DistanceFromLineSqrd(pt3, pt1, pt2) < distSqrd;
        }
      };
      ClipperLib2.Clipper.PointsAreClose = function(pt1, pt2, distSqrd) {
        var dx = pt1.X - pt2.X;
        var dy = pt1.Y - pt2.Y;
        return dx * dx + dy * dy <= distSqrd;
      };
      ClipperLib2.Clipper.ExcludeOp = function(op) {
        var result = op.Prev;
        result.Next = op.Next;
        op.Next.Prev = result;
        result.Idx = 0;
        return result;
      };
      ClipperLib2.Clipper.CleanPolygon = function(path, distance) {
        if (typeof distance === "undefined") distance = 1.415;
        var cnt = path.length;
        if (cnt === 0)
          return new Array();
        var outPts = new Array(cnt);
        for (var i = 0; i < cnt; ++i)
          outPts[i] = new ClipperLib2.OutPt();
        for (var i = 0; i < cnt; ++i) {
          outPts[i].Pt = path[i];
          outPts[i].Next = outPts[(i + 1) % cnt];
          outPts[i].Next.Prev = outPts[i];
          outPts[i].Idx = 0;
        }
        var distSqrd = distance * distance;
        var op = outPts[0];
        while (op.Idx === 0 && op.Next !== op.Prev) {
          if (ClipperLib2.Clipper.PointsAreClose(op.Pt, op.Prev.Pt, distSqrd)) {
            op = ClipperLib2.Clipper.ExcludeOp(op);
            cnt--;
          } else if (ClipperLib2.Clipper.PointsAreClose(op.Prev.Pt, op.Next.Pt, distSqrd)) {
            ClipperLib2.Clipper.ExcludeOp(op.Next);
            op = ClipperLib2.Clipper.ExcludeOp(op);
            cnt -= 2;
          } else if (ClipperLib2.Clipper.SlopesNearCollinear(op.Prev.Pt, op.Pt, op.Next.Pt, distSqrd)) {
            op = ClipperLib2.Clipper.ExcludeOp(op);
            cnt--;
          } else {
            op.Idx = 1;
            op = op.Next;
          }
        }
        if (cnt < 3)
          cnt = 0;
        var result = new Array(cnt);
        for (var i = 0; i < cnt; ++i) {
          result[i] = new ClipperLib2.IntPoint1(op.Pt);
          op = op.Next;
        }
        outPts = null;
        return result;
      };
      ClipperLib2.Clipper.CleanPolygons = function(polys, distance) {
        var result = new Array(polys.length);
        for (var i = 0, ilen = polys.length; i < ilen; i++)
          result[i] = ClipperLib2.Clipper.CleanPolygon(polys[i], distance);
        return result;
      };
      ClipperLib2.Clipper.Minkowski = function(pattern, path, IsSum, IsClosed) {
        var delta = IsClosed ? 1 : 0;
        var polyCnt = pattern.length;
        var pathCnt = path.length;
        var result = new Array();
        if (IsSum)
          for (var i = 0; i < pathCnt; i++) {
            var p = new Array(polyCnt);
            for (var j2 = 0, jlen = pattern.length, ip = pattern[j2]; j2 < jlen; j2++, ip = pattern[j2])
              p[j2] = new ClipperLib2.IntPoint2(path[i].X + ip.X, path[i].Y + ip.Y);
            result.push(p);
          }
        else
          for (var i = 0; i < pathCnt; i++) {
            var p = new Array(polyCnt);
            for (var j2 = 0, jlen = pattern.length, ip = pattern[j2]; j2 < jlen; j2++, ip = pattern[j2])
              p[j2] = new ClipperLib2.IntPoint2(path[i].X - ip.X, path[i].Y - ip.Y);
            result.push(p);
          }
        var quads = new Array();
        for (var i = 0; i < pathCnt - 1 + delta; i++)
          for (var j2 = 0; j2 < polyCnt; j2++) {
            var quad = new Array();
            quad.push(result[i % pathCnt][j2 % polyCnt]);
            quad.push(result[(i + 1) % pathCnt][j2 % polyCnt]);
            quad.push(result[(i + 1) % pathCnt][(j2 + 1) % polyCnt]);
            quad.push(result[i % pathCnt][(j2 + 1) % polyCnt]);
            if (!ClipperLib2.Clipper.Orientation(quad))
              quad.reverse();
            quads.push(quad);
          }
        return quads;
      };
      ClipperLib2.Clipper.MinkowskiSum = function(pattern, path_or_paths, pathIsClosed) {
        if (!(path_or_paths[0] instanceof Array)) {
          var path = path_or_paths;
          var paths = ClipperLib2.Clipper.Minkowski(pattern, path, true, pathIsClosed);
          var c = new ClipperLib2.Clipper();
          c.AddPaths(paths, ClipperLib2.PolyType.ptSubject, true);
          c.Execute(ClipperLib2.ClipType.ctUnion, paths, ClipperLib2.PolyFillType.pftNonZero, ClipperLib2.PolyFillType.pftNonZero);
          return paths;
        } else {
          var paths = path_or_paths;
          var solution = new ClipperLib2.Paths();
          var c = new ClipperLib2.Clipper();
          for (var i = 0; i < paths.length; ++i) {
            var tmp = ClipperLib2.Clipper.Minkowski(pattern, paths[i], true, pathIsClosed);
            c.AddPaths(tmp, ClipperLib2.PolyType.ptSubject, true);
            if (pathIsClosed) {
              var path = ClipperLib2.Clipper.TranslatePath(paths[i], pattern[0]);
              c.AddPath(path, ClipperLib2.PolyType.ptClip, true);
            }
          }
          c.Execute(
            ClipperLib2.ClipType.ctUnion,
            solution,
            ClipperLib2.PolyFillType.pftNonZero,
            ClipperLib2.PolyFillType.pftNonZero
          );
          return solution;
        }
      };
      ClipperLib2.Clipper.TranslatePath = function(path, delta) {
        var outPath = new ClipperLib2.Path();
        for (var i = 0; i < path.length; i++)
          outPath.push(new ClipperLib2.IntPoint2(path[i].X + delta.X, path[i].Y + delta.Y));
        return outPath;
      };
      ClipperLib2.Clipper.MinkowskiDiff = function(poly1, poly2) {
        var paths = ClipperLib2.Clipper.Minkowski(poly1, poly2, false, true);
        var c = new ClipperLib2.Clipper();
        c.AddPaths(paths, ClipperLib2.PolyType.ptSubject, true);
        c.Execute(ClipperLib2.ClipType.ctUnion, paths, ClipperLib2.PolyFillType.pftNonZero, ClipperLib2.PolyFillType.pftNonZero);
        return paths;
      };
      ClipperLib2.Clipper.PolyTreeToPaths = function(polytree) {
        var result = new Array();
        ClipperLib2.Clipper.AddPolyNodeToPaths(polytree, ClipperLib2.Clipper.NodeType.ntAny, result);
        return result;
      };
      ClipperLib2.Clipper.AddPolyNodeToPaths = function(polynode, nt2, paths) {
        var match = true;
        switch (nt2) {
          case ClipperLib2.Clipper.NodeType.ntOpen:
            return;
          case ClipperLib2.Clipper.NodeType.ntClosed:
            match = !polynode.IsOpen;
            break;
          default:
            break;
        }
        if (polynode.m_polygon.length > 0 && match)
          paths.push(polynode.m_polygon);
        for (var $i3 = 0, $t3 = polynode.Childs(), $l3 = $t3.length, pn2 = $t3[$i3]; $i3 < $l3; $i3++, pn2 = $t3[$i3])
          ClipperLib2.Clipper.AddPolyNodeToPaths(pn2, nt2, paths);
      };
      ClipperLib2.Clipper.OpenPathsFromPolyTree = function(polytree) {
        var result = new ClipperLib2.Paths();
        for (var i = 0, ilen = polytree.ChildCount(); i < ilen; i++)
          if (polytree.Childs()[i].IsOpen)
            result.push(polytree.Childs()[i].m_polygon);
        return result;
      };
      ClipperLib2.Clipper.ClosedPathsFromPolyTree = function(polytree) {
        var result = new ClipperLib2.Paths();
        ClipperLib2.Clipper.AddPolyNodeToPaths(polytree, ClipperLib2.Clipper.NodeType.ntClosed, result);
        return result;
      };
      Inherit(ClipperLib2.Clipper, ClipperLib2.ClipperBase);
      ClipperLib2.Clipper.NodeType = {
        ntAny: 0,
        ntOpen: 1,
        ntClosed: 2
      };
      ClipperLib2.ClipperOffset = function(miterLimit, arcTolerance) {
        if (typeof miterLimit === "undefined") miterLimit = 2;
        if (typeof arcTolerance === "undefined") arcTolerance = ClipperLib2.ClipperOffset.def_arc_tolerance;
        this.m_destPolys = new ClipperLib2.Paths();
        this.m_srcPoly = new ClipperLib2.Path();
        this.m_destPoly = new ClipperLib2.Path();
        this.m_normals = new Array();
        this.m_delta = 0;
        this.m_sinA = 0;
        this.m_sin = 0;
        this.m_cos = 0;
        this.m_miterLim = 0;
        this.m_StepsPerRad = 0;
        this.m_lowest = new ClipperLib2.IntPoint0();
        this.m_polyNodes = new ClipperLib2.PolyNode();
        this.MiterLimit = miterLimit;
        this.ArcTolerance = arcTolerance;
        this.m_lowest.X = -1;
      };
      ClipperLib2.ClipperOffset.two_pi = 6.28318530717959;
      ClipperLib2.ClipperOffset.def_arc_tolerance = 0.25;
      ClipperLib2.ClipperOffset.prototype.Clear = function() {
        ClipperLib2.Clear(this.m_polyNodes.Childs());
        this.m_lowest.X = -1;
      };
      ClipperLib2.ClipperOffset.Round = ClipperLib2.Clipper.Round;
      ClipperLib2.ClipperOffset.prototype.AddPath = function(path, joinType, endType) {
        var highI = path.length - 1;
        if (highI < 0)
          return;
        var newNode = new ClipperLib2.PolyNode();
        newNode.m_jointype = joinType;
        newNode.m_endtype = endType;
        if (endType === ClipperLib2.EndType.etClosedLine || endType === ClipperLib2.EndType.etClosedPolygon)
          while (highI > 0 && ClipperLib2.IntPoint.op_Equality(path[0], path[highI]))
            highI--;
        newNode.m_polygon.push(path[0]);
        var j2 = 0, k2 = 0;
        for (var i = 1; i <= highI; i++)
          if (ClipperLib2.IntPoint.op_Inequality(newNode.m_polygon[j2], path[i])) {
            j2++;
            newNode.m_polygon.push(path[i]);
            if (path[i].Y > newNode.m_polygon[k2].Y || path[i].Y === newNode.m_polygon[k2].Y && path[i].X < newNode.m_polygon[k2].X)
              k2 = j2;
          }
        if (endType === ClipperLib2.EndType.etClosedPolygon && j2 < 2) return;
        this.m_polyNodes.AddChild(newNode);
        if (endType !== ClipperLib2.EndType.etClosedPolygon)
          return;
        if (this.m_lowest.X < 0)
          this.m_lowest = new ClipperLib2.IntPoint2(this.m_polyNodes.ChildCount() - 1, k2);
        else {
          var ip = this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];
          if (newNode.m_polygon[k2].Y > ip.Y || newNode.m_polygon[k2].Y === ip.Y && newNode.m_polygon[k2].X < ip.X)
            this.m_lowest = new ClipperLib2.IntPoint2(this.m_polyNodes.ChildCount() - 1, k2);
        }
      };
      ClipperLib2.ClipperOffset.prototype.AddPaths = function(paths, joinType, endType) {
        for (var i = 0, ilen = paths.length; i < ilen; i++)
          this.AddPath(paths[i], joinType, endType);
      };
      ClipperLib2.ClipperOffset.prototype.FixOrientations = function() {
        if (this.m_lowest.X >= 0 && !ClipperLib2.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon)) {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib2.EndType.etClosedPolygon || node.m_endtype === ClipperLib2.EndType.etClosedLine && ClipperLib2.Clipper.Orientation(node.m_polygon))
              node.m_polygon.reverse();
          }
        } else {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib2.EndType.etClosedLine && !ClipperLib2.Clipper.Orientation(node.m_polygon))
              node.m_polygon.reverse();
          }
        }
      };
      ClipperLib2.ClipperOffset.GetUnitNormal = function(pt1, pt2) {
        var dx = pt2.X - pt1.X;
        var dy = pt2.Y - pt1.Y;
        if (dx === 0 && dy === 0)
          return new ClipperLib2.DoublePoint2(0, 0);
        var f = 1 / Math.sqrt(dx * dx + dy * dy);
        dx *= f;
        dy *= f;
        return new ClipperLib2.DoublePoint2(dy, -dx);
      };
      ClipperLib2.ClipperOffset.prototype.DoOffset = function(delta) {
        this.m_destPolys = new Array();
        this.m_delta = delta;
        if (ClipperLib2.ClipperBase.near_zero(delta)) {
          for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
            var node = this.m_polyNodes.Childs()[i];
            if (node.m_endtype === ClipperLib2.EndType.etClosedPolygon)
              this.m_destPolys.push(node.m_polygon);
          }
          return;
        }
        if (this.MiterLimit > 2)
          this.m_miterLim = 2 / (this.MiterLimit * this.MiterLimit);
        else
          this.m_miterLim = 0.5;
        var y;
        if (this.ArcTolerance <= 0)
          y = ClipperLib2.ClipperOffset.def_arc_tolerance;
        else if (this.ArcTolerance > Math.abs(delta) * ClipperLib2.ClipperOffset.def_arc_tolerance)
          y = Math.abs(delta) * ClipperLib2.ClipperOffset.def_arc_tolerance;
        else
          y = this.ArcTolerance;
        var steps = 3.14159265358979 / Math.acos(1 - y / Math.abs(delta));
        this.m_sin = Math.sin(ClipperLib2.ClipperOffset.two_pi / steps);
        this.m_cos = Math.cos(ClipperLib2.ClipperOffset.two_pi / steps);
        this.m_StepsPerRad = steps / ClipperLib2.ClipperOffset.two_pi;
        if (delta < 0)
          this.m_sin = -this.m_sin;
        for (var i = 0; i < this.m_polyNodes.ChildCount(); i++) {
          var node = this.m_polyNodes.Childs()[i];
          this.m_srcPoly = node.m_polygon;
          var len = this.m_srcPoly.length;
          if (len === 0 || delta <= 0 && (len < 3 || node.m_endtype !== ClipperLib2.EndType.etClosedPolygon))
            continue;
          this.m_destPoly = new Array();
          if (len === 1) {
            if (node.m_jointype === ClipperLib2.JoinType.jtRound) {
              var X = 1, Y = 0;
              for (var j2 = 1; j2 <= steps; j2++) {
                this.m_destPoly.push(new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].X + X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].Y + Y * delta)));
                var X2 = X;
                X = X * this.m_cos - this.m_sin * Y;
                Y = X2 * this.m_sin + Y * this.m_cos;
              }
            } else {
              var X = -1, Y = -1;
              for (var j2 = 0; j2 < 4; ++j2) {
                this.m_destPoly.push(new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].X + X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].Y + Y * delta)));
                if (X < 0)
                  X = 1;
                else if (Y < 0)
                  Y = 1;
                else
                  X = -1;
              }
            }
            this.m_destPolys.push(this.m_destPoly);
            continue;
          }
          this.m_normals.length = 0;
          for (var j2 = 0; j2 < len - 1; j2++)
            this.m_normals.push(ClipperLib2.ClipperOffset.GetUnitNormal(this.m_srcPoly[j2], this.m_srcPoly[j2 + 1]));
          if (node.m_endtype === ClipperLib2.EndType.etClosedLine || node.m_endtype === ClipperLib2.EndType.etClosedPolygon)
            this.m_normals.push(ClipperLib2.ClipperOffset.GetUnitNormal(this.m_srcPoly[len - 1], this.m_srcPoly[0]));
          else
            this.m_normals.push(new ClipperLib2.DoublePoint1(this.m_normals[len - 2]));
          if (node.m_endtype === ClipperLib2.EndType.etClosedPolygon) {
            var k2 = len - 1;
            for (var j2 = 0; j2 < len; j2++)
              k2 = this.OffsetPoint(j2, k2, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
          } else if (node.m_endtype === ClipperLib2.EndType.etClosedLine) {
            var k2 = len - 1;
            for (var j2 = 0; j2 < len; j2++)
              k2 = this.OffsetPoint(j2, k2, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
            this.m_destPoly = new Array();
            var n = this.m_normals[len - 1];
            for (var j2 = len - 1; j2 > 0; j2--)
              this.m_normals[j2] = new ClipperLib2.DoublePoint2(-this.m_normals[j2 - 1].X, -this.m_normals[j2 - 1].Y);
            this.m_normals[0] = new ClipperLib2.DoublePoint2(-n.X, -n.Y);
            k2 = 0;
            for (var j2 = len - 1; j2 >= 0; j2--)
              k2 = this.OffsetPoint(j2, k2, node.m_jointype);
            this.m_destPolys.push(this.m_destPoly);
          } else {
            var k2 = 0;
            for (var j2 = 1; j2 < len - 1; ++j2)
              k2 = this.OffsetPoint(j2, k2, node.m_jointype);
            var pt1;
            if (node.m_endtype === ClipperLib2.EndType.etOpenButt) {
              var j2 = len - 1;
              pt1 = new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_normals[j2].X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_normals[j2].Y * delta));
              this.m_destPoly.push(pt1);
              pt1 = new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X - this.m_normals[j2].X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y - this.m_normals[j2].Y * delta));
              this.m_destPoly.push(pt1);
            } else {
              var j2 = len - 1;
              k2 = len - 2;
              this.m_sinA = 0;
              this.m_normals[j2] = new ClipperLib2.DoublePoint2(-this.m_normals[j2].X, -this.m_normals[j2].Y);
              if (node.m_endtype === ClipperLib2.EndType.etOpenSquare)
                this.DoSquare(j2, k2);
              else
                this.DoRound(j2, k2);
            }
            for (var j2 = len - 1; j2 > 0; j2--)
              this.m_normals[j2] = new ClipperLib2.DoublePoint2(-this.m_normals[j2 - 1].X, -this.m_normals[j2 - 1].Y);
            this.m_normals[0] = new ClipperLib2.DoublePoint2(-this.m_normals[1].X, -this.m_normals[1].Y);
            k2 = len - 1;
            for (var j2 = k2 - 1; j2 > 0; --j2)
              k2 = this.OffsetPoint(j2, k2, node.m_jointype);
            if (node.m_endtype === ClipperLib2.EndType.etOpenButt) {
              pt1 = new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].X - this.m_normals[0].X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].Y - this.m_normals[0].Y * delta));
              this.m_destPoly.push(pt1);
              pt1 = new ClipperLib2.IntPoint2(ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].X + this.m_normals[0].X * delta), ClipperLib2.ClipperOffset.Round(this.m_srcPoly[0].Y + this.m_normals[0].Y * delta));
              this.m_destPoly.push(pt1);
            } else {
              k2 = 1;
              this.m_sinA = 0;
              if (node.m_endtype === ClipperLib2.EndType.etOpenSquare)
                this.DoSquare(0, 1);
              else
                this.DoRound(0, 1);
            }
            this.m_destPolys.push(this.m_destPoly);
          }
        }
      };
      ClipperLib2.ClipperOffset.prototype.Execute = function() {
        var a = arguments, ispolytree = a[0] instanceof ClipperLib2.PolyTree;
        if (!ispolytree) {
          var solution = a[0], delta = a[1];
          ClipperLib2.Clear(solution);
          this.FixOrientations();
          this.DoOffset(delta);
          var clpr = new ClipperLib2.Clipper(0);
          clpr.AddPaths(this.m_destPolys, ClipperLib2.PolyType.ptSubject, true);
          if (delta > 0) {
            clpr.Execute(ClipperLib2.ClipType.ctUnion, solution, ClipperLib2.PolyFillType.pftPositive, ClipperLib2.PolyFillType.pftPositive);
          } else {
            var r = ClipperLib2.Clipper.GetBounds(this.m_destPolys);
            var outer = new ClipperLib2.Path();
            outer.push(new ClipperLib2.IntPoint2(r.left - 10, r.bottom + 10));
            outer.push(new ClipperLib2.IntPoint2(r.right + 10, r.bottom + 10));
            outer.push(new ClipperLib2.IntPoint2(r.right + 10, r.top - 10));
            outer.push(new ClipperLib2.IntPoint2(r.left - 10, r.top - 10));
            clpr.AddPath(outer, ClipperLib2.PolyType.ptSubject, true);
            clpr.ReverseSolution = true;
            clpr.Execute(ClipperLib2.ClipType.ctUnion, solution, ClipperLib2.PolyFillType.pftNegative, ClipperLib2.PolyFillType.pftNegative);
            if (solution.length > 0)
              solution.splice(0, 1);
          }
        } else {
          var solution = a[0], delta = a[1];
          solution.Clear();
          this.FixOrientations();
          this.DoOffset(delta);
          var clpr = new ClipperLib2.Clipper(0);
          clpr.AddPaths(this.m_destPolys, ClipperLib2.PolyType.ptSubject, true);
          if (delta > 0) {
            clpr.Execute(ClipperLib2.ClipType.ctUnion, solution, ClipperLib2.PolyFillType.pftPositive, ClipperLib2.PolyFillType.pftPositive);
          } else {
            var r = ClipperLib2.Clipper.GetBounds(this.m_destPolys);
            var outer = new ClipperLib2.Path();
            outer.push(new ClipperLib2.IntPoint2(r.left - 10, r.bottom + 10));
            outer.push(new ClipperLib2.IntPoint2(r.right + 10, r.bottom + 10));
            outer.push(new ClipperLib2.IntPoint2(r.right + 10, r.top - 10));
            outer.push(new ClipperLib2.IntPoint2(r.left - 10, r.top - 10));
            clpr.AddPath(outer, ClipperLib2.PolyType.ptSubject, true);
            clpr.ReverseSolution = true;
            clpr.Execute(ClipperLib2.ClipType.ctUnion, solution, ClipperLib2.PolyFillType.pftNegative, ClipperLib2.PolyFillType.pftNegative);
            if (solution.ChildCount() === 1 && solution.Childs()[0].ChildCount() > 0) {
              var outerNode = solution.Childs()[0];
              solution.Childs()[0] = outerNode.Childs()[0];
              solution.Childs()[0].m_Parent = solution;
              for (var i = 1; i < outerNode.ChildCount(); i++)
                solution.AddChild(outerNode.Childs()[i]);
            } else
              solution.Clear();
          }
        }
      };
      ClipperLib2.ClipperOffset.prototype.OffsetPoint = function(j2, k2, jointype) {
        this.m_sinA = this.m_normals[k2].X * this.m_normals[j2].Y - this.m_normals[j2].X * this.m_normals[k2].Y;
        if (Math.abs(this.m_sinA * this.m_delta) < 1) {
          var cosA = this.m_normals[k2].X * this.m_normals[j2].X + this.m_normals[j2].Y * this.m_normals[k2].Y;
          if (cosA > 0) {
            this.m_destPoly.push(new ClipperLib2.IntPoint2(
              ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_normals[k2].X * this.m_delta),
              ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_normals[k2].Y * this.m_delta)
            ));
            return k2;
          }
        } else if (this.m_sinA > 1)
          this.m_sinA = 1;
        else if (this.m_sinA < -1)
          this.m_sinA = -1;
        if (this.m_sinA * this.m_delta < 0) {
          this.m_destPoly.push(new ClipperLib2.IntPoint2(
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_normals[k2].X * this.m_delta),
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_normals[k2].Y * this.m_delta)
          ));
          this.m_destPoly.push(new ClipperLib2.IntPoint1(this.m_srcPoly[j2]));
          this.m_destPoly.push(new ClipperLib2.IntPoint2(
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_normals[j2].X * this.m_delta),
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_normals[j2].Y * this.m_delta)
          ));
        } else
          switch (jointype) {
            case ClipperLib2.JoinType.jtMiter: {
              var r = 1 + (this.m_normals[j2].X * this.m_normals[k2].X + this.m_normals[j2].Y * this.m_normals[k2].Y);
              if (r >= this.m_miterLim)
                this.DoMiter(j2, k2, r);
              else
                this.DoSquare(j2, k2);
              break;
            }
            case ClipperLib2.JoinType.jtSquare:
              this.DoSquare(j2, k2);
              break;
            case ClipperLib2.JoinType.jtRound:
              this.DoRound(j2, k2);
              break;
          }
        k2 = j2;
        return k2;
      };
      ClipperLib2.ClipperOffset.prototype.DoSquare = function(j2, k2) {
        var dx = Math.tan(Math.atan2(
          this.m_sinA,
          this.m_normals[k2].X * this.m_normals[j2].X + this.m_normals[k2].Y * this.m_normals[j2].Y
        ) / 4);
        this.m_destPoly.push(new ClipperLib2.IntPoint2(
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_delta * (this.m_normals[k2].X - this.m_normals[k2].Y * dx)),
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_delta * (this.m_normals[k2].Y + this.m_normals[k2].X * dx))
        ));
        this.m_destPoly.push(new ClipperLib2.IntPoint2(
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_delta * (this.m_normals[j2].X + this.m_normals[j2].Y * dx)),
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_delta * (this.m_normals[j2].Y - this.m_normals[j2].X * dx))
        ));
      };
      ClipperLib2.ClipperOffset.prototype.DoMiter = function(j2, k2, r) {
        var q = this.m_delta / r;
        this.m_destPoly.push(new ClipperLib2.IntPoint2(
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + (this.m_normals[k2].X + this.m_normals[j2].X) * q),
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + (this.m_normals[k2].Y + this.m_normals[j2].Y) * q)
        ));
      };
      ClipperLib2.ClipperOffset.prototype.DoRound = function(j2, k2) {
        var a = Math.atan2(
          this.m_sinA,
          this.m_normals[k2].X * this.m_normals[j2].X + this.m_normals[k2].Y * this.m_normals[j2].Y
        );
        var steps = Math.max(ClipperLib2.Cast_Int32(ClipperLib2.ClipperOffset.Round(this.m_StepsPerRad * Math.abs(a))), 1);
        var X = this.m_normals[k2].X, Y = this.m_normals[k2].Y, X2;
        for (var i = 0; i < steps; ++i) {
          this.m_destPoly.push(new ClipperLib2.IntPoint2(
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + X * this.m_delta),
            ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + Y * this.m_delta)
          ));
          X2 = X;
          X = X * this.m_cos - this.m_sin * Y;
          Y = X2 * this.m_sin + Y * this.m_cos;
        }
        this.m_destPoly.push(new ClipperLib2.IntPoint2(
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].X + this.m_normals[j2].X * this.m_delta),
          ClipperLib2.ClipperOffset.Round(this.m_srcPoly[j2].Y + this.m_normals[j2].Y * this.m_delta)
        ));
      };
      ClipperLib2.Error = function(message) {
        try {
          throw new Error(message);
        } catch (err) {
          alert(err.message);
        }
      };
      ClipperLib2.JS = {};
      ClipperLib2.JS.AreaOfPolygon = function(poly, scale) {
        if (!scale) scale = 1;
        return ClipperLib2.Clipper.Area(poly) / (scale * scale);
      };
      ClipperLib2.JS.AreaOfPolygons = function(poly, scale) {
        if (!scale) scale = 1;
        var area = 0;
        for (var i = 0; i < poly.length; i++) {
          area += ClipperLib2.Clipper.Area(poly[i]);
        }
        return area / (scale * scale);
      };
      ClipperLib2.JS.BoundsOfPath = function(path, scale) {
        return ClipperLib2.JS.BoundsOfPaths([path], scale);
      };
      ClipperLib2.JS.BoundsOfPaths = function(paths, scale) {
        if (!scale) scale = 1;
        var bounds = ClipperLib2.Clipper.GetBounds(paths);
        bounds.left /= scale;
        bounds.bottom /= scale;
        bounds.right /= scale;
        bounds.top /= scale;
        return bounds;
      };
      ClipperLib2.JS.Clean = function(polygon, delta) {
        if (!(polygon instanceof Array)) return [];
        var isPolygons = polygon[0] instanceof Array;
        var polygon = ClipperLib2.JS.Clone(polygon);
        if (typeof delta !== "number" || delta === null) {
          ClipperLib2.Error("Delta is not a number in Clean().");
          return polygon;
        }
        if (polygon.length === 0 || polygon.length === 1 && polygon[0].length === 0 || delta < 0) return polygon;
        if (!isPolygons) polygon = [polygon];
        var k_length = polygon.length;
        var len, poly, result, d, p, j2, i;
        var results = [];
        for (var k2 = 0; k2 < k_length; k2++) {
          poly = polygon[k2];
          len = poly.length;
          if (len === 0) continue;
          else if (len < 3) {
            result = poly;
            results.push(result);
            continue;
          }
          result = poly;
          d = delta * delta;
          p = poly[0];
          j2 = 1;
          for (i = 1; i < len; i++) {
            if ((poly[i].X - p.X) * (poly[i].X - p.X) + (poly[i].Y - p.Y) * (poly[i].Y - p.Y) <= d)
              continue;
            result[j2] = poly[i];
            p = poly[i];
            j2++;
          }
          p = poly[j2 - 1];
          if ((poly[0].X - p.X) * (poly[0].X - p.X) + (poly[0].Y - p.Y) * (poly[0].Y - p.Y) <= d)
            j2--;
          if (j2 < len)
            result.splice(j2, len - j2);
          if (result.length) results.push(result);
        }
        if (!isPolygons && results.length) results = results[0];
        else if (!isPolygons && results.length === 0) results = [];
        else if (isPolygons && results.length === 0) results = [
          []
        ];
        return results;
      };
      ClipperLib2.JS.Clone = function(polygon) {
        if (!(polygon instanceof Array)) return [];
        if (polygon.length === 0) return [];
        else if (polygon.length === 1 && polygon[0].length === 0) return [
          []
        ];
        var isPolygons = polygon[0] instanceof Array;
        if (!isPolygons) polygon = [polygon];
        var len = polygon.length, plen, i, j2, result;
        var results = new Array(len);
        for (i = 0; i < len; i++) {
          plen = polygon[i].length;
          result = new Array(plen);
          for (j2 = 0; j2 < plen; j2++) {
            result[j2] = {
              X: polygon[i][j2].X,
              Y: polygon[i][j2].Y
            };
          }
          results[i] = result;
        }
        if (!isPolygons) results = results[0];
        return results;
      };
      ClipperLib2.JS.Lighten = function(polygon, tolerance) {
        if (!(polygon instanceof Array)) return [];
        if (typeof tolerance !== "number" || tolerance === null) {
          ClipperLib2.Error("Tolerance is not a number in Lighten().");
          return ClipperLib2.JS.Clone(polygon);
        }
        if (polygon.length === 0 || polygon.length === 1 && polygon[0].length === 0 || tolerance < 0) {
          return ClipperLib2.JS.Clone(polygon);
        }
        var isPolygons = polygon[0] instanceof Array;
        if (!isPolygons) polygon = [polygon];
        var i, j2, poly, k2, poly2, plen, A, B, P, d, rem, addlast;
        var bxax, byay, l, ax, ay;
        var len = polygon.length;
        var toleranceSq = tolerance * tolerance;
        var results = [];
        for (i = 0; i < len; i++) {
          poly = polygon[i];
          plen = poly.length;
          if (plen === 0) continue;
          for (k2 = 0; k2 < 1e6; k2++) {
            poly2 = [];
            plen = poly.length;
            if (poly[plen - 1].X !== poly[0].X || poly[plen - 1].Y !== poly[0].Y) {
              addlast = 1;
              poly.push(
                {
                  X: poly[0].X,
                  Y: poly[0].Y
                }
              );
              plen = poly.length;
            } else addlast = 0;
            rem = [];
            for (j2 = 0; j2 < plen - 2; j2++) {
              A = poly[j2];
              P = poly[j2 + 1];
              B = poly[j2 + 2];
              ax = A.X;
              ay = A.Y;
              bxax = B.X - ax;
              byay = B.Y - ay;
              if (bxax !== 0 || byay !== 0) {
                l = ((P.X - ax) * bxax + (P.Y - ay) * byay) / (bxax * bxax + byay * byay);
                if (l > 1) {
                  ax = B.X;
                  ay = B.Y;
                } else if (l > 0) {
                  ax += bxax * l;
                  ay += byay * l;
                }
              }
              bxax = P.X - ax;
              byay = P.Y - ay;
              d = bxax * bxax + byay * byay;
              if (d <= toleranceSq) {
                rem[j2 + 1] = 1;
                j2++;
              }
            }
            poly2.push(
              {
                X: poly[0].X,
                Y: poly[0].Y
              }
            );
            for (j2 = 1; j2 < plen - 1; j2++)
              if (!rem[j2]) poly2.push(
                {
                  X: poly[j2].X,
                  Y: poly[j2].Y
                }
              );
            poly2.push(
              {
                X: poly[plen - 1].X,
                Y: poly[plen - 1].Y
              }
            );
            if (addlast) poly.pop();
            if (!rem.length) break;
            else poly = poly2;
          }
          plen = poly2.length;
          if (poly2[plen - 1].X === poly2[0].X && poly2[plen - 1].Y === poly2[0].Y) {
            poly2.pop();
          }
          if (poly2.length > 2)
            results.push(poly2);
        }
        if (!isPolygons) {
          results = results[0];
        }
        if (typeof results === "undefined") {
          results = [];
        }
        return results;
      };
      ClipperLib2.JS.PerimeterOfPath = function(path, closed, scale) {
        if (typeof path === "undefined") return 0;
        var sqrt = Math.sqrt;
        var perimeter = 0;
        var p1, p2, p1x = 0, p1y = 0, p2x = 0, p2y = 0;
        var j2 = path.length;
        if (j2 < 2) return 0;
        if (closed) {
          path[j2] = path[0];
          j2++;
        }
        while (--j2) {
          p1 = path[j2];
          p1x = p1.X;
          p1y = p1.Y;
          p2 = path[j2 - 1];
          p2x = p2.X;
          p2y = p2.Y;
          perimeter += sqrt((p1x - p2x) * (p1x - p2x) + (p1y - p2y) * (p1y - p2y));
        }
        if (closed) path.pop();
        return perimeter / scale;
      };
      ClipperLib2.JS.PerimeterOfPaths = function(paths, closed, scale) {
        if (!scale) scale = 1;
        var perimeter = 0;
        for (var i = 0; i < paths.length; i++) {
          perimeter += ClipperLib2.JS.PerimeterOfPath(paths[i], closed, scale);
        }
        return perimeter;
      };
      ClipperLib2.JS.ScaleDownPath = function(path, scale) {
        var i, p;
        if (!scale) scale = 1;
        i = path.length;
        while (i--) {
          p = path[i];
          p.X = p.X / scale;
          p.Y = p.Y / scale;
        }
      };
      ClipperLib2.JS.ScaleDownPaths = function(paths, scale) {
        var i, j2, p;
        if (!scale) scale = 1;
        i = paths.length;
        while (i--) {
          j2 = paths[i].length;
          while (j2--) {
            p = paths[i][j2];
            p.X = p.X / scale;
            p.Y = p.Y / scale;
          }
        }
      };
      ClipperLib2.JS.ScaleUpPath = function(path, scale) {
        var i, p, round = Math.round;
        if (!scale) scale = 1;
        i = path.length;
        while (i--) {
          p = path[i];
          p.X = round(p.X * scale);
          p.Y = round(p.Y * scale);
        }
      };
      ClipperLib2.JS.ScaleUpPaths = function(paths, scale) {
        var i, j2, p, round = Math.round;
        if (!scale) scale = 1;
        i = paths.length;
        while (i--) {
          j2 = paths[i].length;
          while (j2--) {
            p = paths[i][j2];
            p.X = round(p.X * scale);
            p.Y = round(p.Y * scale);
          }
        }
      };
      ClipperLib2.ExPolygons = function() {
        return [];
      };
      ClipperLib2.ExPolygon = function() {
        this.outer = null;
        this.holes = null;
      };
      ClipperLib2.JS.AddOuterPolyNodeToExPolygons = function(polynode, expolygons) {
        var ep2 = new ClipperLib2.ExPolygon();
        ep2.outer = polynode.Contour();
        var childs = polynode.Childs();
        var ilen = childs.length;
        ep2.holes = new Array(ilen);
        var node, n, i, j2, childs2, jlen;
        for (i = 0; i < ilen; i++) {
          node = childs[i];
          ep2.holes[i] = node.Contour();
          for (j2 = 0, childs2 = node.Childs(), jlen = childs2.length; j2 < jlen; j2++) {
            n = childs2[j2];
            ClipperLib2.JS.AddOuterPolyNodeToExPolygons(n, expolygons);
          }
        }
        expolygons.push(ep2);
      };
      ClipperLib2.JS.ExPolygonsToPaths = function(expolygons) {
        var a, i, alen, ilen;
        var paths = new ClipperLib2.Paths();
        for (a = 0, alen = expolygons.length; a < alen; a++) {
          paths.push(expolygons[a].outer);
          for (i = 0, ilen = expolygons[a].holes.length; i < ilen; i++) {
            paths.push(expolygons[a].holes[i]);
          }
        }
        return paths;
      };
      ClipperLib2.JS.PolyTreeToExPolygons = function(polytree) {
        var expolygons = new ClipperLib2.ExPolygons();
        var node, i, childs, ilen;
        for (i = 0, childs = polytree.Childs(), ilen = childs.length; i < ilen; i++) {
          node = childs[i];
          ClipperLib2.JS.AddOuterPolyNodeToExPolygons(node, expolygons);
        }
        return expolygons;
      };
    })();
  }
});

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/onnxruntime-web/dist/ort.bundle.min.mjs
var ort_bundle_min_exports = {};
__export(ort_bundle_min_exports, {
  InferenceSession: () => _f,
  TRACE: () => Tr,
  TRACE_EVENT_BEGIN: () => _t,
  TRACE_EVENT_END: () => wt,
  TRACE_FUNC_BEGIN: () => Ve,
  TRACE_FUNC_END: () => Re,
  Tensor: () => je,
  default: () => oT,
  env: () => _e,
  registerBackend: () => kt
});
async function cs(t = {}) {
  var e = t, r = !!globalThis.window, n = !!globalThis.WorkerGlobalScope, o = n && self.name?.startsWith("em-pthread");
  e.mountExternalData = (a, l) => {
    a.startsWith("./") && (a = a.substring(2)), (e.Xc || (e.Xc = /* @__PURE__ */ new Map())).set(a, l);
  }, e.unmountExternalData = () => {
    delete e.Xc;
  }, globalThis.SharedArrayBuffer ?? new WebAssembly.Memory({ initial: 0, maximum: 0, shared: true }).buffer.constructor;
  let i = (a) => async (...l) => {
    try {
      if (e.Yc) throw Error("Session already started");
      let h = e.Yc = { Kd: l[0], errors: [] }, f = await a(...l);
      if (e.Yc !== h) throw Error("Session mismatch");
      e.dd?.flush();
      let w = h.errors;
      if (0 < w.length) {
        let C = await Promise.all(w);
        if (C = C.filter((P) => P), 0 < C.length) throw Error(C.join(`
`));
      }
      return f;
    } finally {
      e.Yc = null;
    }
  };
  e.jsepInit = (a, l) => {
    if (a === "webgpu") {
      [e.dd, e.Ad, e.Ed, e.ed, e.Dd, e.$b, e.Fd, e.Hd, e.Bd, e.Cd, e.Gd] = l;
      let h = e.dd;
      e.jsepRegisterBuffer = (f, w, C, P) => h.registerBuffer(f, w, C, P), e.jsepGetBuffer = (f) => h.getBuffer(f), e.jsepCreateDownloader = (f, w, C) => h.createDownloader(f, w, C), e.jsepOnCreateSession = (f) => {
        h.onCreateSession(f);
      }, e.jsepOnReleaseSession = (f) => {
        h.onReleaseSession(f);
      }, e.jsepOnRunStart = (f) => h.onRunStart(f), e.Id = (f, w) => {
        h.upload(f, w);
      };
    } else if (a === "webnn") {
      let h = l[0];
      [e.Sd, e.sd, e.webnnEnsureTensor, e.td, e.webnnDownloadTensor, e.Rd, e.webnnEnableTraceEvent] = l.slice(1), e.webnnReleaseTensorId = e.sd, e.webnnUploadTensor = e.td, e.webnnRegisterMLContext = e.Rd, e.webnnOnRunStart = (f) => h.onRunStart(f), e.webnnOnRunEnd = h.onRunEnd.bind(h), e.webnnOnReleaseSession = (f) => {
        h.onReleaseSession(f);
      }, e.webnnCreateMLTensorDownloader = (f, w) => h.createMLTensorDownloader(f, w), e.webnnRegisterMLTensor = (f, w, C, P) => h.registerMLTensor(f, w, C, P), e.webnnCreateMLContext = (f) => h.createMLContext(f), e.webnnRegisterMLConstant = (f, w, C, P, D, H) => h.registerMLConstant(f, w, C, P, D, e.Xc, H), e.webnnRegisterGraphInput = h.registerGraphInput.bind(h), e.webnnIsGraphInput = h.isGraphInput.bind(h), e.webnnRegisterGraphOutput = h.registerGraphOutput.bind(h), e.webnnIsGraphOutput = h.isGraphOutput.bind(h), e.webnnCreateTemporaryTensor = h.createTemporaryTensor.bind(h), e.webnnIsGraphInputOutputTypeSupported = h.isGraphInputOutputTypeSupported.bind(h);
    }
  };
  let s = () => {
    let a = (l) => (...h) => {
      let f = et;
      return h = l(...h), et != f ? new Promise((w, C) => {
        En = { resolve: w, reject: C };
      }) : h;
    };
    (() => {
      for (let l of ["_OrtAppendExecutionProvider", "_OrtCreateSession", "_OrtRun", "_OrtRunWithBinding", "_OrtBindInput"]) e[l] = a(e[l]);
    })(), i !== void 0 && (e._OrtRun = i(e._OrtRun), e._OrtRunWithBinding = i(e._OrtRunWithBinding)), s = void 0;
  };
  e.asyncInit = () => {
    s?.();
  };
  var u, d, c = (a, l) => {
    throw l;
  }, p = import.meta.url, m = "";
  if (r || n) {
    try {
      m = new URL(".", p).href;
    } catch {
    }
    n && (d = (a) => {
      var l = new XMLHttpRequest();
      return l.open("GET", a, false), l.responseType = "arraybuffer", l.send(null), new Uint8Array(l.response);
    }), u = async (a) => {
      if (z(a)) return new Promise((h, f) => {
        var w = new XMLHttpRequest();
        w.open("GET", a, true), w.responseType = "arraybuffer", w.onload = () => {
          w.status == 200 || w.status == 0 && w.response ? h(w.response) : f(w.status);
        }, w.onerror = f, w.send(null);
      });
      var l = await fetch(a, { credentials: "same-origin" });
      if (l.ok) return l.arrayBuffer();
      throw Error(l.status + " : " + l.url);
    };
  }
  var g, y, b, _, T, x, $ = console.log.bind(console), S = console.error.bind(console), I = $, E = S, A = false, z = (a) => a.startsWith("file://");
  function v() {
    ht.buffer != N.buffer && Me();
  }
  if (o) {
    let a = function(l) {
      try {
        var h = l.data, f = h.Sc;
        if (f === "load") {
          let w = [];
          self.onmessage = (C) => w.push(C), x = () => {
            postMessage({ Sc: "loaded" });
            for (let C of w) a(C);
            self.onmessage = a;
          };
          for (let C of h.xd) e[C] && !e[C].proxy || (e[C] = (...P) => {
            postMessage({ Sc: "callHandler", wd: C, args: P });
          }, C == "print" && (I = e[C]), C == "printErr" && (E = e[C]));
          ht = h.Od, Me(), y = h.Pd, be(), $r();
        } else if (f === "run") {
          (function(w) {
            var C = (v(), L)[w + 52 >>> 2 >>> 0];
            w = (v(), L)[w + 56 >>> 2 >>> 0], Wi(C, C - w), ue(C);
          })(h.Rc), Bn(h.Rc, 0, 0, 1, 0, 0), Go(), In(h.Rc), R || (Mi(), R = true);
          try {
            np(h.Md, h.bd);
          } catch (w) {
            if (w != "unwind") throw w;
          }
        } else h.target !== "setimmediate" && (f === "checkMailbox" ? R && hr() : f && (E(`worker: received unknown command ${f}`), E(h)));
      } catch (w) {
        throw Ri(), w;
      }
    };
    var Zb = a, R = false;
    self.onunhandledrejection = (l) => {
      throw l.reason || l;
    }, self.onmessage = a;
  }
  var N, F, q, X, B, L, Q, Y, Z, te, ae, le = false;
  function Me() {
    var a = ht.buffer;
    e.HEAP8 = N = new Int8Array(a), q = new Int16Array(a), e.HEAPU8 = F = new Uint8Array(a), X = new Uint16Array(a), e.HEAP32 = B = new Int32Array(a), e.HEAPU32 = L = new Uint32Array(a), Q = new Float32Array(a), Y = new Float64Array(a), Z = new BigInt64Array(a), te = new BigUint64Array(a);
  }
  function ve() {
    le = true, o ? x() : ct.sb();
  }
  function M(a) {
    throw E(a = "Aborted(" + a + ")"), A = true, a = new WebAssembly.RuntimeError(a + ". Build with -sASSERTIONS for more info."), T?.(a), a;
  }
  function G() {
    return { a: { ma: Am, gb: Cm, g: op, J: ip, f: ap, o: sp, h: up, ha: dp, b: lp, T: cp, Ha: Zo, n: pp, $: Jo, Xa: ei, Da: ti, Fa: ri, Ya: ni, Va: oi, Oa: ii, Ua: ai, ka: si, Ea: ui, Ba: di, Wa: li, Ca: ci, bb: mp, ea: hp, wa: gp, ua: yp, da: wp, O: vp, H: $p, va: xp, _: kp, xa: Pp, Ra: Op, za: Bp, Ia: Dp, sa: Mp, fa: Rp, Qa: In, _a: Up, R: Wp, r: Kp, c: Sn, hb: jp, y: Zp, M: Qp, D: Yp, l: Xp, s: _i, ib: Jp, I: em, S: tm, j: rm, u: nm, q: om, k: im, La: am, Ma: sm, Na: um, Ja: xi, Ka: Si, ta: Ti, db: lm, ab: mm, v: fm, aa: hm, ga: gm, $a: cm, W: bm, Za: ym, Aa: _m, F: dm, U: wm, la: wr, ya: $m, fb: vm, eb: xm, Sa: Ei, Ta: ki, Ga: _n, V: Pi, ja: Oi, Pa: zi, ia: Bi, kb: cf, na: af, lb: lf, oa: of, G: Zm, e: Om, t: km, w: Em, B: Wm, mb: tf, K: qm, x: Dm, pa: rf, Y: sf, ba: ef, nb: Jm, ob: Xm, P: Gm, qa: Ym, pb: Qm, N: Km, Z: nf, d: Pm, A: Bm, m: zm, jb: pf, p: Rm, z: Um, C: Mm, E: Nm, L: Hm, qb: jm, Q: uf, ca: Fm, X: df, rb: Lm, ra: Vm, i: Tm, a: ht, cb: lr } };
  }
  async function be() {
    function a(f, w) {
      var C = ct = f.exports;
      f = {};
      for (let [P, D] of Object.entries(C)) typeof D == "function" ? (C = Np(D), f[P] = C) : f[P] = D;
      return ct = f, ct = (function() {
        var P = ct, D = (K) => (se) => K(se) >>> 0, H = (K) => () => K() >>> 0;
        return (P = Object.assign({}, P)).tb = D(P.tb), P.Xb = H(P.Xb), P.Zb = D(P.Zb), P.lc = D(P.lc), P.mc = H(P.mc), P.qc = D(P.qc), P;
      })(), Lo.push(ct._b), Di = (f = ct).tb, Mi = f.ub, e._OrtInit = f.vb, e._OrtGetLastError = f.wb, e._OrtCreateSessionOptions = f.xb, e._OrtAppendExecutionProvider = f.yb, e._OrtAddFreeDimensionOverride = f.zb, e._OrtAddSessionConfigEntry = f.Ab, e._OrtReleaseSessionOptions = f.Bb, e._OrtCreateSession = f.Cb, e._OrtReleaseSession = f.Db, e._OrtGetInputOutputCount = f.Eb, e._OrtGetInputOutputMetadata = f.Fb, e._OrtFree = f.Gb, e._OrtCreateTensor = f.Hb, e._OrtGetTensorData = f.Ib, e._OrtReleaseTensor = f.Jb, e._OrtCreateRunOptions = f.Kb, e._OrtAddRunConfigEntry = f.Lb, e._OrtReleaseRunOptions = f.Mb, e._OrtCreateBinding = f.Nb, e._OrtBindInput = f.Ob, e._OrtBindOutput = f.Pb, e._OrtClearBoundOutputs = f.Qb, e._OrtReleaseBinding = f.Rb, e._OrtRunWithBinding = f.Sb, e._OrtRun = f.Tb, e._OrtEndProfiling = f.Ub, e._JsepOutput = f.Vb, e._JsepGetNodeName = f.Wb, vr = f.Xb, tt = e._free = f.Yb, Qt = e._malloc = f.Zb, Bn = f.ac, Ri = f.bc, Ui = f.cc, Ni = f.dc, Dn = f.ec, Vi = f.fc, Li = f.gc, ce = f.hc, Yt = f.ic, Wi = f.jc, ue = f.kc, Mn = f.lc, de = f.mc, Gi = f.nc, Rn = f.oc, Hi = f.pc, Fi = f.qc, qi = f.rc, Un = f.sc, Ki = f.tc, ji = f.uc, Zi = f.vc, Qi = f.wc, Yi = f.xc, Xi = f.yc, Ji = f.zc, ea = f.Ac, ta = f.Bc, ra = f.Cc, na = f.Dc, oa = f.Ec, ia = f.Fc, aa = f.Gc, sa = f.Hc, ua = f.Ic, da = f.Jc, la = f.Kc, ca = f.Lc, pa = f.Mc, ma = f.Nc, fa = f.Pc, ha = f.Qc, ga = f.$c, ba = f.ad, ya = f.fd, _a = f.jd, wa = f.kd, va = f.ld, $a = f.md, xa = f.nd, Sa = f.od, Ta = f.pd, Ia = f.qd, Ca = f.vd, Aa = f.Td, Ea = f.Ud, ka = f.Vd, Pa = f.Wd, y = w, ct;
    }
    var l, h = G();
    return e.instantiateWasm ? new Promise((f) => {
      e.instantiateWasm(h, (w, C) => {
        f(a(w, C));
      });
    }) : o ? a(new WebAssembly.Instance(y, G()), y) : (ae = ae ?? (e.locateFile ? e.locateFile ? e.locateFile("ort-wasm-simd-threaded.jsep.wasm", m) : m + "ort-wasm-simd-threaded.jsep.wasm" : new URL("ort-wasm-simd-threaded.jsep.wasm", import.meta.url).href), l = await (async function(f) {
      var w = ae;
      if (!g && !z(w)) try {
        var C = fetch(w, { credentials: "same-origin" });
        return await WebAssembly.instantiateStreaming(C, f);
      } catch (P) {
        E(`wasm streaming compile failed: ${P}`), E("falling back to ArrayBuffer instantiation");
      }
      return (async function(P, D) {
        try {
          var H = await (async function(K) {
            if (!g) try {
              var se = await u(K);
              return new Uint8Array(se);
            } catch {
            }
            if (K == ae && g) K = new Uint8Array(g);
            else {
              if (!d) throw "both async and sync fetching of the wasm failed";
              K = d(K);
            }
            return K;
          })(P);
          return await WebAssembly.instantiate(H, D);
        } catch (K) {
          E(`failed to asynchronously prepare wasm: ${K}`), M(K);
        }
      })(w, f);
    })(h), a(l.instance, l.module));
  }
  class Ee {
    name = "ExitStatus";
    constructor(l) {
      this.message = `Program terminated with exit(${l})`, this.status = l;
    }
  }
  var $e = (a) => {
    a.terminate(), a.onmessage = () => {
    };
  }, Pe = [], he = 0, Te = null, qe = (a) => {
    ft.length == 0 && (Fo(), Ho(ft[0]));
    var l = ft.pop();
    if (!l) return 6;
    jt.push(l), It[a.Rc] = l, l.Rc = a.Rc;
    var h = { Sc: "run", Md: a.Ld, bd: a.bd, Rc: a.Rc };
    return l.postMessage(h, a.rd), 0;
  }, Ne = 0, Se = (a, l, ...h) => {
    var f, w = 16 * h.length, C = de(), P = Mn(w), D = P >>> 3;
    for (f of h) typeof f == "bigint" ? ((v(), Z)[D++ >>> 0] = 1n, (v(), Z)[D++ >>> 0] = f) : ((v(), Z)[D++ >>> 0] = 0n, (v(), Y)[D++ >>> 0] = f);
    return a = Ui(a, 0, w, P, l), ue(C), a;
  };
  function lr(a) {
    if (o) return Se(0, 1, a);
    if (b = a, !(0 < Ne)) {
      for (var l of jt) $e(l);
      for (l of ft) $e(l);
      ft = [], jt = [], It = {}, A = true;
    }
    c(0, new Ee(a));
  }
  function Vo(a) {
    if (o) return Se(1, 0, a);
    _n(a);
  }
  var _n = (a) => {
    if (b = a, o) throw Vo(a), "unwind";
    lr(a);
  }, ft = [], jt = [], Lo = [], It = {}, Wo = (a) => {
    var l = a.Rc;
    delete It[l], ft.push(a), jt.splice(jt.indexOf(a), 1), a.Rc = 0, Ni(l);
  };
  function Go() {
    Lo.forEach((a) => a());
  }
  var Ho = (a) => new Promise((l) => {
    a.onmessage = (w) => {
      var C = w.data;
      if (w = C.Sc, C.Zc && C.Zc != vr()) {
        var P = It[C.Zc];
        P ? P.postMessage(C, C.rd) : E(`Internal error! Worker sent a message "${w}" to target pthread ${C.Zc}, but that thread no longer exists!`);
      } else w === "checkMailbox" ? hr() : w === "spawnThread" ? qe(C) : w === "cleanupThread" ? fr(() => {
        Wo(It[C.Nd]);
      }) : w === "loaded" ? (a.loaded = true, l(a)) : C.target === "setimmediate" ? a.postMessage(C) : w === "uncaughtException" ? a.onerror(C.error) : w === "callHandler" ? e[C.wd](...C.args) : w && E(`worker sent an unknown command ${w}`);
    }, a.onerror = (w) => {
      throw E(`worker sent an error! ${w.filename}:${w.lineno}: ${w.message}`), w;
    };
    var h, f = [];
    for (h of []) e.propertyIsEnumerable(h) && f.push(h);
    a.postMessage({ Sc: "load", xd: f, Od: ht, Pd: y });
  });
  function Fo() {
    var a = new Worker((() => {
      let l = URL;
      return import.meta.url > "file:" && import.meta.url < "file;" ? new l("ort.bundle.min.mjs", import.meta.url) : new URL(import.meta.url);
    })(), { type: "module", workerData: "em-pthread", name: "em-pthread" });
    ft.push(a);
  }
  var ht, np = (a, l) => {
    Ne = 0, a = Un(a, l), 0 < Ne ? b = a : Dn(a);
  }, cr = [], pr = 0;
  function op(a) {
    var l = new wn(a >>>= 0);
    return (v(), N)[l.Tc + 12 >>> 0] == 0 && (qo(l, true), pr--), Ko(l, false), cr.push(l), Fi(a);
  }
  var Ut = 0, ip = () => {
    ce(0, 0);
    var a = cr.pop();
    Gi(a.cd), Ut = 0;
  };
  function qo(a, l) {
    l = l ? 1 : 0, (v(), N)[a.Tc + 12 >>> 0] = l;
  }
  function Ko(a, l) {
    l = l ? 1 : 0, (v(), N)[a.Tc + 13 >>> 0] = l;
  }
  class wn {
    constructor(l) {
      this.cd = l, this.Tc = l - 24;
    }
  }
  var vn = (a) => {
    var l = Ut;
    if (!l) return Yt(0), 0;
    var h = new wn(l);
    (v(), L)[h.Tc + 16 >>> 2 >>> 0] = l;
    var f = (v(), L)[h.Tc + 4 >>> 2 >>> 0];
    if (!f) return Yt(0), l;
    for (var w of a) {
      if (w === 0 || w === f) break;
      if (Hi(w, f, h.Tc + 16)) return Yt(w), l;
    }
    return Yt(f), l;
  };
  function ap() {
    return vn([]);
  }
  function sp(a) {
    return vn([a >>> 0]);
  }
  function up(a, l, h, f) {
    return vn([a >>> 0, l >>> 0, h >>> 0, f >>> 0]);
  }
  var dp = () => {
    var a = cr.pop();
    a || M("no exception to throw");
    var l = a.cd;
    throw (v(), N)[a.Tc + 13 >>> 0] == 0 && (cr.push(a), Ko(a, true), qo(a, false), pr++), Rn(l), Ut = l;
  };
  function lp(a, l, h) {
    var f = new wn(a >>>= 0);
    throw l >>>= 0, h >>>= 0, (v(), L)[f.Tc + 16 >>> 2 >>> 0] = 0, (v(), L)[f.Tc + 4 >>> 2 >>> 0] = l, (v(), L)[f.Tc + 8 >>> 2 >>> 0] = h, Rn(a), pr++, Ut = a;
  }
  var cp = () => pr;
  function jo(a, l, h, f) {
    return o ? Se(2, 1, a, l, h, f) : Zo(a, l, h, f);
  }
  function Zo(a, l, h, f) {
    if (a >>>= 0, l >>>= 0, h >>>= 0, f >>>= 0, !globalThis.SharedArrayBuffer) return 6;
    var w = [];
    return o && w.length === 0 ? jo(a, l, h, f) : (a = { Ld: h, Rc: a, bd: f, rd: w }, o ? (a.Sc = "spawnThread", postMessage(a, w), 0) : qe(a));
  }
  function pp(a) {
    throw (Ut = Ut || (a >>> 0)), Ut;
  }
  var Qo = globalThis.TextDecoder && new TextDecoder(), Yo = (a, l, h, f) => {
    if (h = l + h, f) return h;
    for (; a[l] && !(l >= h); ) ++l;
    return l;
  }, Xo = (a, l = 0, h, f) => {
    if (16 < (h = Yo(a, l >>>= 0, h, f)) - l && a.buffer && Qo) return Qo.decode(a.buffer instanceof ArrayBuffer ? a.subarray(l, h) : a.slice(l, h));
    for (f = ""; l < h; ) {
      var w = a[l++];
      if (128 & w) {
        var C = 63 & a[l++];
        if ((224 & w) == 192) f += String.fromCharCode((31 & w) << 6 | C);
        else {
          var P = 63 & a[l++];
          65536 > (w = (240 & w) == 224 ? (15 & w) << 12 | C << 6 | P : (7 & w) << 18 | C << 12 | P << 6 | 63 & a[l++]) ? f += String.fromCharCode(w) : (w -= 65536, f += String.fromCharCode(55296 | w >> 10, 56320 | 1023 & w));
        }
      } else f += String.fromCharCode(w);
    }
    return f;
  }, Ae = (a, l, h) => (a >>>= 0) ? Xo((v(), F), a, l, h) : "";
  function Jo(a, l, h) {
    return o ? Se(3, 1, a, l, h) : 0;
  }
  function ei(a, l) {
    if (o) return Se(4, 1, a, l);
  }
  function ti(a, l) {
    if (o) return Se(5, 1, a, l);
  }
  function ri(a, l, h) {
    if (o) return Se(6, 1, a, l, h);
  }
  function ni(a, l, h) {
    return o ? Se(7, 1, a, l, h) : 0;
  }
  function oi(a, l) {
    if (o) return Se(8, 1, a, l);
  }
  function ii(a, l, h) {
    if (o) return Se(9, 1, a, l, h);
  }
  function ai(a, l, h, f) {
    if (o) return Se(10, 1, a, l, h, f);
  }
  function si(a, l, h, f) {
    if (o) return Se(11, 1, a, l, h, f);
  }
  function ui(a, l, h, f) {
    if (o) return Se(12, 1, a, l, h, f);
  }
  function di(a) {
    if (o) return Se(13, 1, a);
  }
  function li(a, l) {
    if (o) return Se(14, 1, a, l);
  }
  function ci(a, l, h) {
    if (o) return Se(15, 1, a, l, h);
  }
  var mp = () => M(""), Je = (a) => {
    a >>>= 0;
    for (var l = ""; ; ) {
      var h = (v(), F)[a++ >>> 0];
      if (!h) return l;
      l += String.fromCharCode(h);
    }
  }, $n = {}, xn = {}, fp = {}, Nt = class extends Error {
    constructor(a) {
      super(a), this.name = "BindingError";
    }
  };
  function lt(a, l, h = {}) {
    return (function(f, w, C = {}) {
      var P = w.name;
      if (!f) throw new Nt(`type "${P}" must have a positive integer typeid pointer`);
      if (xn.hasOwnProperty(f)) {
        if (C.yd) return;
        throw new Nt(`Cannot register type '${P}' twice`);
      }
      xn[f] = w, delete fp[f], $n.hasOwnProperty(f) && (w = $n[f], delete $n[f], w.forEach((D) => D()));
    })(a, l, h);
  }
  var pi = (a, l, h) => {
    switch (l) {
      case 1:
        return h ? (f) => (v(), N)[f >>> 0] : (f) => (v(), F)[f >>> 0];
      case 2:
        return h ? (f) => (v(), q)[f >>> 1 >>> 0] : (f) => (v(), X)[f >>> 1 >>> 0];
      case 4:
        return h ? (f) => (v(), B)[f >>> 2 >>> 0] : (f) => (v(), L)[f >>> 2 >>> 0];
      case 8:
        return h ? (f) => (v(), Z)[f >>> 3 >>> 0] : (f) => (v(), te)[f >>> 3 >>> 0];
      default:
        throw new TypeError(`invalid integer width (${l}): ${a}`);
    }
  };
  function hp(a, l, h, f, w) {
    a >>>= 0, h >>>= 0, l = Je(l >>> 0);
    let C = (P) => P;
    if (f = f === 0n) {
      let P = 8 * h;
      C = (D) => BigInt.asUintN(P, D), w = C(w);
    }
    lt(a, { name: l, Oc: C, Vc: (P, D) => (typeof D == "number" && (D = BigInt(D)), D), Uc: pi(l, h, !f), Wc: null });
  }
  function gp(a, l, h, f) {
    lt(a >>>= 0, { name: l = Je(l >>> 0), Oc: function(w) {
      return !!w;
    }, Vc: function(w, C) {
      return C ? h : f;
    }, Uc: function(w) {
      return this.Oc((v(), F)[w >>> 0]);
    }, Wc: null });
  }
  var mi = [], Ct = [0, 1, , 1, null, 1, true, 1, false, 1];
  function Sn(a) {
    9 < (a >>>= 0) && --Ct[a + 1] === 0 && (Ct[a] = void 0, mi.push(a));
  }
  var He = (a) => {
    if (!a) throw new Nt(`Cannot use deleted val. handle = ${a}`);
    return Ct[a];
  }, Ke = (a) => {
    switch (a) {
      case void 0:
        return 2;
      case null:
        return 4;
      case true:
        return 6;
      case false:
        return 8;
      default:
        let l = mi.pop() || Ct.length;
        return Ct[l] = a, Ct[l + 1] = 1, l;
    }
  };
  function Tn(a) {
    return this.Oc((v(), L)[a >>> 2 >>> 0]);
  }
  var bp = { name: "emscripten::val", Oc: (a) => {
    var l = He(a);
    return Sn(a), l;
  }, Vc: (a, l) => Ke(l), Uc: Tn, Wc: null };
  function yp(a) {
    return lt(a >>> 0, bp);
  }
  var _p = (a, l) => {
    switch (l) {
      case 4:
        return function(h) {
          return this.Oc((v(), Q)[h >>> 2 >>> 0]);
        };
      case 8:
        return function(h) {
          return this.Oc((v(), Y)[h >>> 3 >>> 0]);
        };
      default:
        throw new TypeError(`invalid float width (${l}): ${a}`);
    }
  };
  function wp(a, l, h) {
    h >>>= 0, lt(a >>>= 0, { name: l = Je(l >>> 0), Oc: (f) => f, Vc: (f, w) => w, Uc: _p(l, h), Wc: null });
  }
  function vp(a, l, h, f, w) {
    a >>>= 0, h >>>= 0, l = Je(l >>> 0);
    let C = (D) => D;
    if (f === 0) {
      var P = 32 - 8 * h;
      C = (D) => D << P >>> P, w = C(w);
    }
    lt(a, { name: l, Oc: C, Vc: (D, H) => H, Uc: pi(l, h, f !== 0), Wc: null });
  }
  function $p(a, l, h) {
    function f(C) {
      var P = (v(), L)[C >>> 2 >>> 0];
      return C = (v(), L)[C + 4 >>> 2 >>> 0], new w((v(), N).buffer, C, P);
    }
    var w = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, BigInt64Array, BigUint64Array][l];
    lt(a >>>= 0, { name: h = Je(h >>> 0), Oc: f, Uc: f }, { yd: true });
  }
  var gt = (a, l, h) => {
    var f = (v(), F);
    if (l >>>= 0, 0 < h) {
      var w = l;
      h = l + h - 1;
      for (var C = 0; C < a.length; ++C) {
        var P = a.codePointAt(C);
        if (127 >= P) {
          if (l >= h) break;
          f[l++ >>> 0] = P;
        } else if (2047 >= P) {
          if (l + 1 >= h) break;
          f[l++ >>> 0] = 192 | P >> 6, f[l++ >>> 0] = 128 | 63 & P;
        } else if (65535 >= P) {
          if (l + 2 >= h) break;
          f[l++ >>> 0] = 224 | P >> 12, f[l++ >>> 0] = 128 | P >> 6 & 63, f[l++ >>> 0] = 128 | 63 & P;
        } else {
          if (l + 3 >= h) break;
          f[l++ >>> 0] = 240 | P >> 18, f[l++ >>> 0] = 128 | P >> 12 & 63, f[l++ >>> 0] = 128 | P >> 6 & 63, f[l++ >>> 0] = 128 | 63 & P, C++;
        }
      }
      f[l >>> 0] = 0, a = l - w;
    } else a = 0;
    return a;
  }, mr = (a) => {
    for (var l = 0, h = 0; h < a.length; ++h) {
      var f = a.charCodeAt(h);
      127 >= f ? l++ : 2047 >= f ? l += 2 : 55296 <= f && 57343 >= f ? (l += 4, ++h) : l += 3;
    }
    return l;
  };
  function xp(a, l) {
    lt(a >>>= 0, { name: l = Je(l >>> 0), Oc(h) {
      var f = (v(), L)[h >>> 2 >>> 0];
      return f = Ae(h + 4, f, true), tt(h), f;
    }, Vc(h, f) {
      f instanceof ArrayBuffer && (f = new Uint8Array(f));
      var w = typeof f == "string";
      if (!(w || ArrayBuffer.isView(f) && f.BYTES_PER_ELEMENT == 1)) throw new Nt("Cannot pass non-string to std::string");
      var C = w ? mr(f) : f.length, P = Qt(4 + C + 1), D = P + 4;
      return (v(), L)[P >>> 2 >>> 0] = C, w ? gt(f, D, C + 1) : (v(), F).set(f, D >>> 0), h !== null && h.push(tt, P), P;
    }, Uc: Tn, Wc(h) {
      tt(h);
    } });
  }
  var fi = globalThis.TextDecoder ? new TextDecoder("utf-16le") : void 0, Sp = (a, l, h) => {
    if (a >>>= 1, 16 < (l = Yo((v(), X), a, l / 2, h)) - a && fi) return fi.decode((v(), X).slice(a, l));
    for (h = ""; a < l; ++a) {
      var f = (v(), X)[a >>> 0];
      h += String.fromCharCode(f);
    }
    return h;
  }, Tp = (a, l, h) => {
    if ((h = h ?? 2147483647), 2 > h) return 0;
    var f = l;
    h = (h -= 2) < 2 * a.length ? h / 2 : a.length;
    for (var w = 0; w < h; ++w) {
      var C = a.charCodeAt(w);
      (v(), q)[l >>> 1 >>> 0] = C, l += 2;
    }
    return (v(), q)[l >>> 1 >>> 0] = 0, l - f;
  }, Ip = (a) => 2 * a.length, Cp = (a, l, h) => {
    var f = "";
    a >>>= 2;
    for (var w = 0; !(w >= l / 4); w++) {
      var C = (v(), L)[a + w >>> 0];
      if (!C && !h) break;
      f += String.fromCodePoint(C);
    }
    return f;
  }, Ap = (a, l, h) => {
    if (l >>>= 0, (h = h ?? 2147483647), 4 > h) return 0;
    var f = l;
    h = f + h - 4;
    for (var w = 0; w < a.length; ++w) {
      var C = a.codePointAt(w);
      if (65535 < C && w++, (v(), B)[l >>> 2 >>> 0] = C, (l += 4) + 4 > h) break;
    }
    return (v(), B)[l >>> 2 >>> 0] = 0, l - f;
  }, Ep = (a) => {
    for (var l = 0, h = 0; h < a.length; ++h) 65535 < a.codePointAt(h) && h++, l += 4;
    return l;
  };
  function kp(a, l, h) {
    if (a >>>= 0, l >>>= 0, h = Je(h >>>= 0), l === 2) var f = Sp, w = Tp, C = Ip;
    else f = Cp, w = Ap, C = Ep;
    lt(a, { name: h, Oc: (P) => {
      var D = (v(), L)[P >>> 2 >>> 0];
      return D = f(P + 4, D * l, true), tt(P), D;
    }, Vc: (P, D) => {
      if (typeof D != "string") throw new Nt(`Cannot pass non-string to C++ string type ${h}`);
      var H = C(D), K = Qt(4 + H + l);
      return (v(), L)[K >>> 2 >>> 0] = H / l, w(D, K + 4, H + l), P !== null && P.push(tt, K), K;
    }, Uc: Tn, Wc(P) {
      tt(P);
    } });
  }
  function Pp(a, l) {
    lt(a >>>= 0, { zd: true, name: l = Je(l >>> 0), Oc: () => {
    }, Vc: () => {
    } });
  }
  function Op(a) {
    Bn(a >>> 0, !n, 1, !r, 131072, false), Go();
  }
  var fr = (a) => {
    if (!A) try {
      if (a(), !(0 < Ne)) try {
        o ? vr() && Dn(b) : _n(b);
      } catch (l) {
        l instanceof Ee || l == "unwind" || c(0, l);
      }
    } catch (l) {
      l instanceof Ee || l == "unwind" || c(0, l);
    }
  }, zp = !Atomics.waitAsync || globalThis.navigator?.userAgent && 91 > Number((navigator.userAgent.match(/Chrom(e|ium)\/([0-9]+)\./) || [])[2]);
  function In(a) {
    a >>>= 0, zp || (Atomics.waitAsync((v(), B), a >>> 2, a).value.then(hr), a += 128, Atomics.store((v(), B), a >>> 2, 1));
  }
  var hr = () => fr(() => {
    var a = vr();
    a && (In(a), Li());
  });
  function Bp(a, l) {
    (a >>>= 0) == l >>> 0 ? setTimeout(hr) : o ? postMessage({ Zc: a, Sc: "checkMailbox" }) : (a = It[a]) && a.postMessage({ Sc: "checkMailbox" });
  }
  var Cn = [];
  function Dp(a, l, h, f, w) {
    for (l >>>= 0, w >>>= 0, Cn.length = 0, h = w >>> 3, f = w + f >>> 3; h < f; ) {
      var C;
      C = (v(), Z)[h++ >>> 0] ? (v(), Z)[h++ >>> 0] : (v(), Y)[h++ >>> 0], Cn.push(C);
    }
    return (l ? Nn[l] : Im[a])(...Cn);
  }
  var Mp = () => {
    Ne = 0;
  };
  function Rp(a) {
    a >>>= 0, o ? postMessage({ Sc: "cleanupThread", Nd: a }) : Wo(It[a]);
  }
  function Up(a) {
  }
  var gr = (a) => {
    try {
      a();
    } catch (l) {
      M(l);
    }
  };
  function Np(a) {
    var l = (...h) => {
      br.push(a);
      try {
        return a(...h);
      } finally {
        A || (br.pop(), et && bt === 1 && br.length === 0 && (bt = 0, Ne += 1, gr(Ea), typeof Fibers < "u" && Fibers.Zd()));
      }
    };
    return bi.set(a, l), l;
  }
  var bt = 0, et = null, hi = 0, br = [], An = /* @__PURE__ */ new Map(), gi = /* @__PURE__ */ new Map(), bi = /* @__PURE__ */ new Map(), Vp = 0, En = null, Lp = [], yi = (a) => (function(l) {
    if (!A) {
      if (bt === 0) {
        var h = false, f = false;
        l((w = 0) => {
          if (!A && (hi = w, h = true, f)) {
            bt = 2, gr(() => ka(et)), typeof MainLoop < "u" && MainLoop.ud && MainLoop.resume(), w = false;
            try {
              var C = (function() {
                var H = (v(), B)[et + 8 >>> 2 >>> 0];
                return H = gi.get(H), H = bi.get(H), --Ne, H();
              })();
            } catch (H) {
              C = H, w = true;
            }
            var P = false;
            if (!et) {
              var D = En;
              D && (En = null, (w ? D.reject : D.resolve)(C), P = true);
            }
            if (w && !P) throw C;
          }
        }), f = true, h || (bt = 1, et = (function() {
          var w = Qt(65548), C = w + 12;
          if ((v(), L)[w >>> 2 >>> 0] = C, (v(), L)[w + 4 >>> 2 >>> 0] = C + 65536, C = br[0], !An.has(C)) {
            var P = Vp++;
            An.set(C, P), gi.set(P, C);
          }
          return C = An.get(C), (v(), B)[w + 8 >>> 2 >>> 0] = C, w;
        })(), typeof MainLoop < "u" && MainLoop.ud && MainLoop.pause(), gr(() => Aa(et)));
      } else bt === 2 ? (bt = 0, gr(Pa), tt(et), et = null, Lp.forEach(fr)) : M(`invalid state: ${bt}`);
      return hi;
    }
  })((l) => {
    a().then(l);
  });
  function Wp(a) {
    return a >>>= 0, yi(async () => {
      var l = await He(a);
      return Ke(l);
    });
  }
  var kn = [], Gp = (a) => {
    var l = kn.length;
    return kn.push(a), l;
  }, Hp = (a, l) => {
    for (var h = Array(a), f = 0; f < a; ++f) {
      var w = f, C = (v(), L)[l + 4 * f >>> 2 >>> 0], P = xn[C];
      if (P === void 0) throw a = `parameter ${f}`, C = Di(C), l = Je(C), tt(C), new Nt(`${a} has unknown type ${l}`);
      h[w] = P;
    }
    return h;
  }, Fp = (a, l, h) => {
    var f = [];
    return a = a(f, h), f.length && ((v(), L)[l >>> 2 >>> 0] = Ke(f)), a;
  }, qp = {}, yr = (a) => {
    var l = qp[a];
    return l === void 0 ? Je(a) : l;
  };
  function Kp(a, l, h) {
    var [f, ...w] = Hp(a, l >>> 0);
    l = f.Vc.bind(f);
    var C = w.map((H) => H.Uc.bind(H));
    a--;
    var P = { toValue: He };
    switch (a = C.map((H, K) => {
      var se = `argFromPtr${K}`;
      return P[se] = H, `${se}(args${K ? "+" + 8 * K : ""})`;
    }), h) {
      case 0:
        var D = "toValue(handle)";
        break;
      case 2:
        D = "new (toValue(handle))";
        break;
      case 3:
        D = "";
        break;
      case 1:
        P.getStringOrSymbol = yr, D = "toValue(handle)[getStringOrSymbol(methodName)]";
    }
    return D += `(${a})`, f.zd || (P.toReturnWire = l, P.emval_returnValue = Fp, D = `return emval_returnValue(toReturnWire, destructorsRef, ${D})`), D = `return function (handle, methodName, destructorsRef, args) {
  ${D}
  }`, h = new Function(Object.keys(P), D)(...Object.values(P)), D = `methodCaller<(${w.map((H) => H.name)}) => ${f.name}>`, Gp(Object.defineProperty(h, "name", { value: D }));
  }
  function jp(a, l) {
    return l >>>= 0, (a = He(a >>> 0)) == He(l);
  }
  function Zp(a) {
    return (a >>>= 0) ? (a = yr(a), Ke(globalThis[a])) : Ke(globalThis);
  }
  function Qp(a) {
    return a = yr(a >>> 0), Ke(e[a]);
  }
  function Yp(a, l) {
    return l >>>= 0, a = He(a >>> 0), l = He(l), Ke(a[l]);
  }
  function Xp(a) {
    9 < (a >>>= 0) && (Ct[a + 1] += 1);
  }
  function _i(a, l, h, f, w) {
    return kn[a >>> 0](l >>> 0, h >>> 0, f >>> 0, w >>> 0);
  }
  function Jp(a, l, h, f, w) {
    return _i(a >>> 0, l >>> 0, h >>> 0, f >>> 0, w >>> 0);
  }
  function em() {
    return Ke([]);
  }
  function tm(a) {
    a = He(a >>> 0);
    for (var l = Array(a.length), h = 0; h < a.length; h++) l[h] = a[h];
    return Ke(l);
  }
  function rm(a) {
    return Ke(yr(a >>> 0));
  }
  function nm() {
    return Ke({});
  }
  function om(a) {
    for (var l = He(a >>>= 0); l.length; ) {
      var h = l.pop();
      l.pop()(h);
    }
    Sn(a);
  }
  function im(a, l, h) {
    l >>>= 0, h >>>= 0, a = He(a >>> 0), l = He(l), h = He(h), a[l] = h;
  }
  function am(a, l) {
    a = -9007199254740992 > a || 9007199254740992 < a ? NaN : Number(a), l >>>= 0, a = new Date(1e3 * a), (v(), B)[l >>> 2 >>> 0] = a.getUTCSeconds(), (v(), B)[l + 4 >>> 2 >>> 0] = a.getUTCMinutes(), (v(), B)[l + 8 >>> 2 >>> 0] = a.getUTCHours(), (v(), B)[l + 12 >>> 2 >>> 0] = a.getUTCDate(), (v(), B)[l + 16 >>> 2 >>> 0] = a.getUTCMonth(), (v(), B)[l + 20 >>> 2 >>> 0] = a.getUTCFullYear() - 1900, (v(), B)[l + 24 >>> 2 >>> 0] = a.getUTCDay(), a = (a.getTime() - Date.UTC(a.getUTCFullYear(), 0, 1, 0, 0, 0, 0)) / 864e5 | 0, (v(), B)[l + 28 >>> 2 >>> 0] = a;
  }
  var wi = (a) => a % 4 == 0 && (a % 100 != 0 || a % 400 == 0), vi = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], $i = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  function sm(a, l) {
    a = -9007199254740992 > a || 9007199254740992 < a ? NaN : Number(a), l >>>= 0, a = new Date(1e3 * a), (v(), B)[l >>> 2 >>> 0] = a.getSeconds(), (v(), B)[l + 4 >>> 2 >>> 0] = a.getMinutes(), (v(), B)[l + 8 >>> 2 >>> 0] = a.getHours(), (v(), B)[l + 12 >>> 2 >>> 0] = a.getDate(), (v(), B)[l + 16 >>> 2 >>> 0] = a.getMonth(), (v(), B)[l + 20 >>> 2 >>> 0] = a.getFullYear() - 1900, (v(), B)[l + 24 >>> 2 >>> 0] = a.getDay();
    var h = (wi(a.getFullYear()) ? vi : $i)[a.getMonth()] + a.getDate() - 1 | 0;
    (v(), B)[l + 28 >>> 2 >>> 0] = h, (v(), B)[l + 36 >>> 2 >>> 0] = -60 * a.getTimezoneOffset(), h = new Date(a.getFullYear(), 6, 1).getTimezoneOffset();
    var f = new Date(a.getFullYear(), 0, 1).getTimezoneOffset();
    a = 0 | (h != f && a.getTimezoneOffset() == Math.min(f, h)), (v(), B)[l + 32 >>> 2 >>> 0] = a;
  }
  function um(a) {
    a >>>= 0;
    var l = new Date((v(), B)[a + 20 >>> 2 >>> 0] + 1900, (v(), B)[a + 16 >>> 2 >>> 0], (v(), B)[a + 12 >>> 2 >>> 0], (v(), B)[a + 8 >>> 2 >>> 0], (v(), B)[a + 4 >>> 2 >>> 0], (v(), B)[a >>> 2 >>> 0], 0), h = (v(), B)[a + 32 >>> 2 >>> 0], f = l.getTimezoneOffset(), w = new Date(l.getFullYear(), 6, 1).getTimezoneOffset(), C = new Date(l.getFullYear(), 0, 1).getTimezoneOffset(), P = Math.min(C, w);
    return 0 > h ? (v(), B)[a + 32 >>> 2 >>> 0] = +(w != C && P == f) : 0 < h != (P == f) && (w = Math.max(C, w), l.setTime(l.getTime() + 6e4 * ((0 < h ? P : w) - f))), (v(), B)[a + 24 >>> 2 >>> 0] = l.getDay(), h = (wi(l.getFullYear()) ? vi : $i)[l.getMonth()] + l.getDate() - 1 | 0, (v(), B)[a + 28 >>> 2 >>> 0] = h, (v(), B)[a >>> 2 >>> 0] = l.getSeconds(), (v(), B)[a + 4 >>> 2 >>> 0] = l.getMinutes(), (v(), B)[a + 8 >>> 2 >>> 0] = l.getHours(), (v(), B)[a + 12 >>> 2 >>> 0] = l.getDate(), (v(), B)[a + 16 >>> 2 >>> 0] = l.getMonth(), (v(), B)[a + 20 >>> 2 >>> 0] = l.getYear(), a = l.getTime(), BigInt(isNaN(a) ? -1 : a / 1e3);
  }
  function xi(a, l, h, f, w, C, P) {
    return o ? Se(16, 1, a, l, h, f, w, C, P) : -52;
  }
  function Si(a, l, h, f, w, C) {
    if (o) return Se(17, 1, a, l, h, f, w, C);
  }
  var Zt = {}, dm = () => performance.timeOrigin + performance.now();
  function Ti(a, l) {
    if (o) return Se(18, 1, a, l);
    if (Zt[a] && (clearTimeout(Zt[a].id), delete Zt[a]), !l) return 0;
    var h = setTimeout(() => {
      delete Zt[a], fr(() => Vi(a, performance.timeOrigin + performance.now()));
    }, l);
    return Zt[a] = { id: h, Yd: l }, 0;
  }
  function lm(a, l, h, f) {
    a >>>= 0, l >>>= 0, h >>>= 0, f >>>= 0;
    var w = (/* @__PURE__ */ new Date()).getFullYear(), C = new Date(w, 0, 1).getTimezoneOffset();
    w = new Date(w, 6, 1).getTimezoneOffset();
    var P = Math.max(C, w);
    (v(), L)[a >>> 2 >>> 0] = 60 * P, (v(), B)[l >>> 2 >>> 0] = +(C != w), a = (l = (D) => {
      var H = Math.abs(D);
      return `UTC${0 <= D ? "-" : "+"}${String(Math.floor(H / 60)).padStart(2, "0")}${String(H % 60).padStart(2, "0")}`;
    })(C), l = l(w), w < C ? (gt(a, h, 17), gt(l, f, 17)) : (gt(a, f, 17), gt(l, h, 17));
  }
  var cm = () => Date.now(), pm = 1;
  function mm(a, l, h) {
    if (h >>>= 0, !(0 <= a && 3 >= a)) return 28;
    if (a === 0) a = Date.now();
    else {
      if (!pm) return 52;
      a = performance.timeOrigin + performance.now();
    }
    return a = Math.round(1e6 * a), (v(), Z)[h >>> 3 >>> 0] = BigInt(a), 0;
  }
  var Pn = [], Ii = (a, l) => {
    Pn.length = 0;
    for (var h; h = (v(), F)[a++ >>> 0]; ) {
      var f = h != 105;
      l += (f &= h != 112) && l % 8 ? 4 : 0, Pn.push(h == 112 ? (v(), L)[l >>> 2 >>> 0] : h == 106 ? (v(), Z)[l >>> 3 >>> 0] : h == 105 ? (v(), B)[l >>> 2 >>> 0] : (v(), Y)[l >>> 3 >>> 0]), l += f ? 8 : 4;
    }
    return Pn;
  };
  function fm(a, l, h) {
    return a >>>= 0, l = Ii(l >>> 0, h >>> 0), Nn[a](...l);
  }
  function hm(a, l, h) {
    return a >>>= 0, l = Ii(l >>> 0, h >>> 0), Nn[a](...l);
  }
  var gm = () => {
  };
  function bm(a, l) {
    return E(Ae(a >>> 0, l >>> 0));
  }
  var ym = () => {
    throw Ne += 1, "unwind";
  };
  function _m() {
    return 4294901760;
  }
  var wm = () => navigator.hardwareConcurrency, At = {}, _r = (a) => {
    var l;
    return (l = /\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(a)) ? +l[1] : (l = /:(\d+):\d+(?:\)|$)/.exec(a)) ? 2147483648 | +l[1] : 0;
  }, Ci = (a) => {
    for (var l of a) (a = _r(l)) && (At[a] = l);
  };
  function vm() {
    var a = Error().stack.toString().split(`
`);
    return a[0] == "Error" && a.shift(), Ci(a), At.gd = _r(a[3]), At.Jd = a, At.gd;
  }
  function wr(a) {
    if (!(a = At[a >>> 0])) return 0;
    var l;
    if (l = /^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(a)) a = l[1];
    else if (l = /^\s+at (.*) \(.*\)$/.exec(a)) a = l[1];
    else {
      if (!(l = /^(.+?)@/.exec(a))) return 0;
      a = l[1];
    }
    tt(wr.hd ?? 0), l = mr(a) + 1;
    var h = Qt(l);
    return h && gt(a, h, l), wr.hd = h, wr.hd;
  }
  function $m(a) {
    a >>>= 0;
    var l = (v(), F).length;
    if (a <= l || 4294901760 < a) return false;
    for (var h = 1; 4 >= h; h *= 2) {
      var f = l * (1 + 0.2 / h);
      f = Math.min(f, a + 100663296);
      e: {
        f = (Math.min(4294901760, 65536 * Math.ceil(Math.max(a, f) / 65536)) - ht.buffer.byteLength + 65535) / 65536 | 0;
        try {
          ht.grow(f), Me();
          var w = 1;
          break e;
        } catch {
        }
        w = void 0;
      }
      if (w) return true;
    }
    return false;
  }
  function xm(a, l, h) {
    if (a >>>= 0, l >>>= 0, At.gd == a) var f = At.Jd;
    else (f = Error().stack.toString().split(`
`))[0] == "Error" && f.shift(), Ci(f);
    for (var w = 3; f[w] && _r(f[w]) != a; ) ++w;
    for (a = 0; a < h && f[a + w]; ++a) (v(), B)[l + 4 * a >>> 2 >>> 0] = _r(f[a + w]);
    return a;
  }
  var On, zn = {}, Ai = () => {
    if (!On) {
      var a, l = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8", _: "./this.program" };
      for (a in zn) zn[a] === void 0 ? delete l[a] : l[a] = zn[a];
      var h = [];
      for (a in l) h.push(`${a}=${l[a]}`);
      On = h;
    }
    return On;
  };
  function Ei(a, l) {
    if (o) return Se(19, 1, a, l);
    a >>>= 0, l >>>= 0;
    var h, f = 0, w = 0;
    for (h of Ai()) {
      var C = l + f;
      (v(), L)[a + w >>> 2 >>> 0] = C, f += gt(h, C, 1 / 0) + 1, w += 4;
    }
    return 0;
  }
  function ki(a, l) {
    if (o) return Se(20, 1, a, l);
    a >>>= 0, l >>>= 0;
    var h = Ai();
    for (var f of ((v(), L)[a >>> 2 >>> 0] = h.length, a = 0, h)) a += mr(f) + 1;
    return (v(), L)[l >>> 2 >>> 0] = a, 0;
  }
  function Pi(a) {
    return o ? Se(21, 1, a) : 52;
  }
  function Oi(a, l, h, f) {
    return o ? Se(22, 1, a, l, h, f) : 52;
  }
  function zi(a, l, h, f) {
    return o ? Se(23, 1, a, l, h, f) : 70;
  }
  var Sm = [null, [], []];
  function Bi(a, l, h, f) {
    if (o) return Se(24, 1, a, l, h, f);
    l >>>= 0, h >>>= 0, f >>>= 0;
    for (var w = 0, C = 0; C < h; C++) {
      var P = (v(), L)[l >>> 2 >>> 0], D = (v(), L)[l + 4 >>> 2 >>> 0];
      l += 8;
      for (var H = 0; H < D; H++) {
        var K = a, se = (v(), F)[P + H >>> 0], pe = Sm[K];
        se === 0 || se === 10 ? ((K === 1 ? I : E)(Xo(pe)), pe.length = 0) : pe.push(se);
      }
      w += D;
    }
    return (v(), L)[f >>> 2 >>> 0] = w, 0;
  }
  function Tm(a) {
    return a >>> 0;
  }
  o || (function() {
    for (var a = e.numThreads - 1; a--; ) Fo();
    Pe.push(async () => {
      var l = (async function() {
        if (!o) return Promise.all(ft.map(Ho));
      })();
      he++, await l, --he == 0 && Te && (l = Te, Te = null, l());
    });
  })(), o || (ht = new WebAssembly.Memory({ initial: 256, maximum: 65536, shared: true }), Me()), e.wasmBinary && (g = e.wasmBinary), e.stackSave = () => de(), e.stackRestore = (a) => ue(a), e.stackAlloc = (a) => Mn(a), e.setValue = function(a, l, h = "i8") {
    switch (h.endsWith("*") && (h = "*"), h) {
      case "i1":
      case "i8":
        (v(), N)[a >>> 0] = l;
        break;
      case "i16":
        (v(), q)[a >>> 1 >>> 0] = l;
        break;
      case "i32":
        (v(), B)[a >>> 2 >>> 0] = l;
        break;
      case "i64":
        (v(), Z)[a >>> 3 >>> 0] = BigInt(l);
        break;
      case "float":
        (v(), Q)[a >>> 2 >>> 0] = l;
        break;
      case "double":
        (v(), Y)[a >>> 3 >>> 0] = l;
        break;
      case "*":
        (v(), L)[a >>> 2 >>> 0] = l;
        break;
      default:
        M(`invalid type for setValue: ${h}`);
    }
  }, e.getValue = function(a, l = "i8") {
    switch (l.endsWith("*") && (l = "*"), l) {
      case "i1":
      case "i8":
        return (v(), N)[a >>> 0];
      case "i16":
        return (v(), q)[a >>> 1 >>> 0];
      case "i32":
        return (v(), B)[a >>> 2 >>> 0];
      case "i64":
        return (v(), Z)[a >>> 3 >>> 0];
      case "float":
        return (v(), Q)[a >>> 2 >>> 0];
      case "double":
        return (v(), Y)[a >>> 3 >>> 0];
      case "*":
        return (v(), L)[a >>> 2 >>> 0];
      default:
        M(`invalid type for getValue: ${l}`);
    }
  }, e.UTF8ToString = Ae, e.stringToUTF8 = gt, e.lengthBytesUTF8 = mr;
  var Di, Mi, vr, tt, Qt, Bn, Ri, Ui, Ni, Dn, Vi, Li, ce, Yt, Wi, ue, Mn, de, Gi, Rn, Hi, Fi, qi, Un, Ki, ji, Zi, Qi, Yi, Xi, Ji, ea, ta, ra, na, oa, ia, aa, sa, ua, da, la, ca, pa, ma, fa, ha, ga, ba, ya, _a, wa, va, $a, xa, Sa, Ta, Ia, Ca, Aa, Ea, ka, Pa, ct, Im = [lr, Vo, jo, Jo, ei, ti, ri, ni, oi, ii, ai, si, ui, di, li, ci, xi, Si, Ti, Ei, ki, Pi, Oi, zi, Bi], Nn = { 1003524: (a, l, h, f, w) => {
    if (e === void 0 || !e.Xc) return 1;
    if ((a = Ae(Number(a >>> 0))).startsWith("./") && (a = a.substring(2)), !(a = e.Xc.get(a))) return 2;
    if (l = Number(l >>> 0), h = Number(h >>> 0), f = Number(f >>> 0), l + h > a.byteLength) return 3;
    try {
      let C = a.subarray(l, l + h);
      switch (w) {
        case 0:
          (v(), F).set(C, f >>> 0);
          break;
        case 1:
          e.Qd ? e.Qd(f, C) : e.Id(f, C);
          break;
        default:
          return 4;
      }
      return 0;
    } catch {
      return 4;
    }
  }, 1004348: (a, l, h) => {
    e.td(a, (v(), F).subarray(l >>> 0, l + h >>> 0));
  }, 1004412: () => e.Sd(), 1004454: (a) => {
    e.sd(a);
  }, 1004491: () => {
    e.Bd();
  }, 1004522: () => {
    e.Cd();
  }, 1004551: () => {
    e.Gd();
  }, 1004576: (a) => e.Ad(a), 1004609: (a) => e.Ed(a), 1004641: (a, l, h) => {
    e.ed(Number(a), Number(l), Number(h), true);
  }, 1004704: (a, l, h) => {
    e.ed(Number(a), Number(l), Number(h));
  }, 1004761: () => typeof wasmOffsetConverter < "u", 1004818: (a) => {
    e.$b("Abs", a, void 0);
  }, 1004869: (a) => {
    e.$b("Neg", a, void 0);
  }, 1004920: (a) => {
    e.$b("Floor", a, void 0);
  }, 1004973: (a) => {
    e.$b("Ceil", a, void 0);
  }, 1005025: (a) => {
    e.$b("Reciprocal", a, void 0);
  }, 1005083: (a) => {
    e.$b("Sqrt", a, void 0);
  }, 1005135: (a) => {
    e.$b("Exp", a, void 0);
  }, 1005186: (a) => {
    e.$b("Erf", a, void 0);
  }, 1005237: (a) => {
    e.$b("Sigmoid", a, void 0);
  }, 1005292: (a, l, h) => {
    e.$b("HardSigmoid", a, { alpha: l, beta: h });
  }, 1005371: (a) => {
    e.$b("Log", a, void 0);
  }, 1005422: (a) => {
    e.$b("Sin", a, void 0);
  }, 1005473: (a) => {
    e.$b("Cos", a, void 0);
  }, 1005524: (a) => {
    e.$b("Tan", a, void 0);
  }, 1005575: (a) => {
    e.$b("Asin", a, void 0);
  }, 1005627: (a) => {
    e.$b("Acos", a, void 0);
  }, 1005679: (a) => {
    e.$b("Atan", a, void 0);
  }, 1005731: (a) => {
    e.$b("Sinh", a, void 0);
  }, 1005783: (a) => {
    e.$b("Cosh", a, void 0);
  }, 1005835: (a) => {
    e.$b("Asinh", a, void 0);
  }, 1005888: (a) => {
    e.$b("Acosh", a, void 0);
  }, 1005941: (a) => {
    e.$b("Atanh", a, void 0);
  }, 1005994: (a) => {
    e.$b("Tanh", a, void 0);
  }, 1006046: (a) => {
    e.$b("Not", a, void 0);
  }, 1006097: (a, l, h) => {
    e.$b("Clip", a, { min: l, max: h });
  }, 1006166: (a) => {
    e.$b("Clip", a, void 0);
  }, 1006218: (a, l) => {
    e.$b("Elu", a, { alpha: l });
  }, 1006276: (a) => {
    e.$b("Gelu", a, void 0);
  }, 1006328: (a) => {
    e.$b("Relu", a, void 0);
  }, 1006380: (a, l) => {
    e.$b("LeakyRelu", a, { alpha: l });
  }, 1006444: (a, l) => {
    e.$b("ThresholdedRelu", a, { alpha: l });
  }, 1006514: (a, l) => {
    e.$b("Cast", a, { to: l });
  }, 1006572: (a) => {
    e.$b("Add", a, void 0);
  }, 1006623: (a) => {
    e.$b("Sub", a, void 0);
  }, 1006674: (a) => {
    e.$b("Mul", a, void 0);
  }, 1006725: (a) => {
    e.$b("Div", a, void 0);
  }, 1006776: (a) => {
    e.$b("Pow", a, void 0);
  }, 1006827: (a) => {
    e.$b("Equal", a, void 0);
  }, 1006880: (a) => {
    e.$b("Greater", a, void 0);
  }, 1006935: (a) => {
    e.$b("GreaterOrEqual", a, void 0);
  }, 1006997: (a) => {
    e.$b("Less", a, void 0);
  }, 1007049: (a) => {
    e.$b("LessOrEqual", a, void 0);
  }, 1007108: (a, l, h, f, w) => {
    e.$b("ReduceMean", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1007283: (a, l, h, f, w) => {
    e.$b("ReduceMax", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1007457: (a, l, h, f, w) => {
    e.$b("ReduceMin", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1007631: (a, l, h, f, w) => {
    e.$b("ReduceProd", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1007806: (a, l, h, f, w) => {
    e.$b("ReduceSum", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1007980: (a, l, h, f, w) => {
    e.$b("ReduceL1", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1008153: (a, l, h, f, w) => {
    e.$b("ReduceL2", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1008326: (a, l, h, f, w) => {
    e.$b("ReduceLogSum", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1008503: (a, l, h, f, w) => {
    e.$b("ReduceSumSquare", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1008683: (a, l, h, f, w) => {
    e.$b("ReduceLogSumExp", a, { keepDims: !!l, noopWithEmptyAxes: !!h, axes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1008863: (a) => {
    e.$b("Where", a, void 0);
  }, 1008916: (a, l, h) => {
    e.$b("Transpose", a, { perm: l ? Array.from((v(), B).subarray(Number(l) >>> 0, Number(h) >>> 0)) : [] });
  }, 1009040: (a, l, h, f) => {
    e.$b("DepthToSpace", a, { blocksize: l, mode: Ae(h), format: f ? "NHWC" : "NCHW" });
  }, 1009173: (a, l, h, f) => {
    e.$b("DepthToSpace", a, { blocksize: l, mode: Ae(h), format: f ? "NHWC" : "NCHW" });
  }, 1009306: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie, yt) => {
    e.$b("ConvTranspose", a, { format: H ? "NHWC" : "NCHW", autoPad: l, dilations: [h], group: f, kernelShape: [w], pads: [C, P], strides: [D], wIsConst: () => !!(v(), N)[K >>> 0], outputPadding: se ? Array.from((v(), B).subarray(Number(se) >>> 0, Number(pe) >>> 0)) : [], outputShape: xe ? Array.from((v(), B).subarray(Number(xe) >>> 0, Number(Ie) >>> 0)) : [], activation: Ae(yt) });
  }, 1009739: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("ConvTranspose", a, { format: D ? "NHWC" : "NCHW", autoPad: l, dilations: Array.from((v(), B).subarray(Number(h) >>> 0, (Number(h) >>> 0) + 2 >>> 0)), group: f, kernelShape: Array.from((v(), B).subarray(Number(w) >>> 0, (Number(w) >>> 0) + 2 >>> 0)), pads: Array.from((v(), B).subarray(Number(C) >>> 0, (Number(C) >>> 0) + 4 >>> 0)), strides: Array.from((v(), B).subarray(Number(P) >>> 0, (Number(P) >>> 0) + 2 >>> 0)), wIsConst: () => !!(v(), N)[H >>> 0], outputPadding: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], outputShape: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [], activation: Ae(Ie) });
  }, 1010400: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie, yt) => {
    e.$b("ConvTranspose", a, { format: H ? "NHWC" : "NCHW", autoPad: l, dilations: [h], group: f, kernelShape: [w], pads: [C, P], strides: [D], wIsConst: () => !!(v(), N)[K >>> 0], outputPadding: se ? Array.from((v(), B).subarray(Number(se) >>> 0, Number(pe) >>> 0)) : [], outputShape: xe ? Array.from((v(), B).subarray(Number(xe) >>> 0, Number(Ie) >>> 0)) : [], activation: Ae(yt) });
  }, 1010833: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("ConvTranspose", a, { format: D ? "NHWC" : "NCHW", autoPad: l, dilations: Array.from((v(), B).subarray(Number(h) >>> 0, (Number(h) >>> 0) + 2 >>> 0)), group: f, kernelShape: Array.from((v(), B).subarray(Number(w) >>> 0, (Number(w) >>> 0) + 2 >>> 0)), pads: Array.from((v(), B).subarray(Number(C) >>> 0, (Number(C) >>> 0) + 4 >>> 0)), strides: Array.from((v(), B).subarray(Number(P) >>> 0, (Number(P) >>> 0) + 2 >>> 0)), wIsConst: () => !!(v(), N)[H >>> 0], outputPadding: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], outputShape: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [], activation: Ae(Ie) });
  }, 1011494: (a, l) => {
    e.$b("GlobalAveragePool", a, { format: l ? "NHWC" : "NCHW" });
  }, 1011585: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("AveragePool", a, { format: Ie ? "NHWC" : "NCHW", auto_pad: l, ceil_mode: h, count_include_pad: f, storage_order: w, dilations: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [], kernel_shape: D ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(H) >>> 0)) : [], pads: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], strides: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [] });
  }, 1012064: (a, l) => {
    e.$b("GlobalAveragePool", a, { format: l ? "NHWC" : "NCHW" });
  }, 1012155: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("AveragePool", a, { format: Ie ? "NHWC" : "NCHW", auto_pad: l, ceil_mode: h, count_include_pad: f, storage_order: w, dilations: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [], kernel_shape: D ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(H) >>> 0)) : [], pads: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], strides: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [] });
  }, 1012634: (a, l) => {
    e.$b("GlobalMaxPool", a, { format: l ? "NHWC" : "NCHW" });
  }, 1012721: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("MaxPool", a, { format: Ie ? "NHWC" : "NCHW", auto_pad: l, ceil_mode: h, count_include_pad: f, storage_order: w, dilations: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [], kernel_shape: D ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(H) >>> 0)) : [], pads: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], strides: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [] });
  }, 1013196: (a, l) => {
    e.$b("GlobalMaxPool", a, { format: l ? "NHWC" : "NCHW" });
  }, 1013283: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie) => {
    e.$b("MaxPool", a, { format: Ie ? "NHWC" : "NCHW", auto_pad: l, ceil_mode: h, count_include_pad: f, storage_order: w, dilations: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [], kernel_shape: D ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(H) >>> 0)) : [], pads: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], strides: pe ? Array.from((v(), B).subarray(Number(pe) >>> 0, Number(xe) >>> 0)) : [] });
  }, 1013758: (a, l, h, f, w) => {
    e.$b("Gemm", a, { alpha: l, beta: h, transA: f, transB: w });
  }, 1013862: (a) => {
    e.$b("MatMul", a, void 0);
  }, 1013916: (a, l, h, f) => {
    e.$b("ArgMax", a, { keepDims: !!l, selectLastIndex: !!h, axis: f });
  }, 1014024: (a, l, h, f) => {
    e.$b("ArgMin", a, { keepDims: !!l, selectLastIndex: !!h, axis: f });
  }, 1014132: (a, l) => {
    e.$b("Softmax", a, { axis: l });
  }, 1014195: (a, l) => {
    e.$b("Concat", a, { axis: l });
  }, 1014255: (a, l, h, f, w) => {
    e.$b("Split", a, { axis: l, numOutputs: h, splitSizes: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1014411: (a) => {
    e.$b("Expand", a, void 0);
  }, 1014465: (a, l) => {
    e.$b("Gather", a, { axis: Number(l) });
  }, 1014536: (a, l) => {
    e.$b("GatherElements", a, { axis: Number(l) });
  }, 1014615: (a, l) => {
    e.$b("GatherND", a, { batch_dims: Number(l) });
  }, 1014694: (a, l, h, f, w, C, P, D, H, K, se) => {
    e.$b("Resize", a, { antialias: l, axes: h ? Array.from((v(), B).subarray(Number(h) >>> 0, Number(f) >>> 0)) : [], coordinateTransformMode: Ae(w), cubicCoeffA: C, excludeOutside: P, extrapolationValue: D, keepAspectRatioPolicy: Ae(H), mode: Ae(K), nearestMode: Ae(se) });
  }, 1015056: (a, l, h, f, w, C, P) => {
    e.$b("Slice", a, { starts: l ? Array.from((v(), B).subarray(Number(l) >>> 0, Number(h) >>> 0)) : [], ends: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [], axes: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [] });
  }, 1015320: (a) => {
    e.$b("Tile", a, void 0);
  }, 1015372: (a, l, h) => {
    e.$b("InstanceNormalization", a, { epsilon: l, format: h ? "NHWC" : "NCHW" });
  }, 1015486: (a, l, h) => {
    e.$b("InstanceNormalization", a, { epsilon: l, format: h ? "NHWC" : "NCHW" });
  }, 1015600: (a) => {
    e.$b("Range", a, void 0);
  }, 1015653: (a, l) => {
    e.$b("Einsum", a, { equation: Ae(l) });
  }, 1015734: (a, l, h, f, w) => {
    e.$b("Pad", a, { mode: l, value: h, pads: f ? Array.from((v(), B).subarray(Number(f) >>> 0, Number(w) >>> 0)) : [] });
  }, 1015877: (a, l, h, f, w, C) => {
    e.$b("BatchNormalization", a, { epsilon: l, momentum: h, spatial: !!w, trainingMode: !!f, format: C ? "NHWC" : "NCHW" });
  }, 1016046: (a, l, h, f, w, C) => {
    e.$b("BatchNormalization", a, { epsilon: l, momentum: h, spatial: !!w, trainingMode: !!f, format: C ? "NHWC" : "NCHW" });
  }, 1016215: (a, l, h) => {
    e.$b("CumSum", a, { exclusive: Number(l), reverse: Number(h) });
  }, 1016312: (a, l, h) => {
    e.$b("DequantizeLinear", a, { axis: l, blockSize: h });
  }, 1016402: (a, l, h, f, w) => {
    e.$b("GridSample", a, { align_corners: l, mode: Ae(h), padding_mode: Ae(f), format: w ? "NHWC" : "NCHW" });
  }, 1016572: (a, l, h, f, w) => {
    e.$b("GridSample", a, { align_corners: l, mode: Ae(h), padding_mode: Ae(f), format: w ? "NHWC" : "NCHW" });
  }, 1016742: (a, l) => {
    e.$b("ScatterND", a, { reduction: Ae(l) });
  }, 1016827: (a, l, h, f, w, C, P, D, H) => {
    e.$b("Attention", a, { numHeads: l, isUnidirectional: h, maskFilterValue: f, scale: w, doRotary: C, qkvHiddenSizes: P ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(D) + P >>> 0)) : [], pastPresentShareBuffer: !!H });
  }, 1017099: (a) => {
    e.$b("BiasAdd", a, void 0);
  }, 1017154: (a) => {
    e.$b("BiasSplitGelu", a, void 0);
  }, 1017215: (a) => {
    e.$b("FastGelu", a, void 0);
  }, 1017271: (a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie, yt, Vn) => {
    e.$b("Conv", a, { format: pe ? "NHWC" : "NCHW", auto_pad: l, dilations: h ? Array.from((v(), B).subarray(Number(h) >>> 0, Number(f) >>> 0)) : [], group: w, kernel_shape: C ? Array.from((v(), B).subarray(Number(C) >>> 0, Number(P) >>> 0)) : [], pads: D ? Array.from((v(), B).subarray(Number(D) >>> 0, Number(H) >>> 0)) : [], strides: K ? Array.from((v(), B).subarray(Number(K) >>> 0, Number(se) >>> 0)) : [], w_is_const: () => !!(v(), N)[Number(xe) >>> 0], activation: Ae(Ie), activation_params: yt ? Array.from((v(), Q).subarray(Number(yt) >>> 0, Number(Vn) >>> 0)) : [] });
  }, 1017855: (a) => {
    e.$b("Gelu", a, void 0);
  }, 1017907: (a, l, h, f, w, C, P, D, H) => {
    e.$b("GroupQueryAttention", a, { numHeads: l, kvNumHeads: h, scale: f, softcap: w, doRotary: C, rotaryInterleaved: P, smoothSoftmax: D, localWindowSize: H });
  }, 1018124: (a, l, h, f) => {
    e.$b("LayerNormalization", a, { axis: l, epsilon: h, simplified: !!f });
  }, 1018235: (a, l, h, f) => {
    e.$b("LayerNormalization", a, { axis: l, epsilon: h, simplified: !!f });
  }, 1018346: (a, l, h, f, w, C) => {
    e.$b("MatMulNBits", a, { k: l, n: h, accuracyLevel: f, bits: w, blockSize: C });
  }, 1018473: (a, l, h, f, w, C) => {
    e.$b("MultiHeadAttention", a, { numHeads: l, isUnidirectional: h, maskFilterValue: f, scale: w, doRotary: C });
  }, 1018632: (a, l) => {
    e.$b("QuickGelu", a, { alpha: l });
  }, 1018696: (a, l, h, f, w) => {
    e.$b("RotaryEmbedding", a, { interleaved: !!l, numHeads: h, rotaryEmbeddingDim: f, scale: w });
  }, 1018835: (a, l, h) => {
    e.$b("SkipLayerNormalization", a, { epsilon: l, simplified: !!h });
  }, 1018937: (a, l, h) => {
    e.$b("SkipLayerNormalization", a, { epsilon: l, simplified: !!h });
  }, 1019039: (a, l, h, f) => {
    e.$b("GatherBlockQuantized", a, { gatherAxis: l, quantizeAxis: h, blockSize: f });
  }, 1019160: (a) => {
    e.Fd(a);
  }, 1019194: (a, l) => e.Hd(Number(a), Number(l), e.Yc.Kd, e.Yc.errors) };
  function Cm(a, l, h) {
    return yi(async () => {
      await e.Dd(Number(a), Number(l), Number(h));
    });
  }
  function Am() {
    return typeof wasmOffsetConverter < "u";
  }
  function Em(a, l, h, f) {
    var w = de();
    try {
      return ea(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function km(a, l, h) {
    var f = de();
    try {
      return Qi(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      ce(1, 0);
    }
  }
  function Pm(a) {
    var l = de();
    try {
      Ki(a);
    } catch (h) {
      if (ue(l), h !== h + 0) throw h;
      ce(1, 0);
    }
  }
  function Om(a, l) {
    var h = de();
    try {
      return Un(a, l);
    } catch (f) {
      if (ue(h), f !== f + 0) throw f;
      ce(1, 0);
    }
  }
  function zm(a, l, h) {
    var f = de();
    try {
      qi(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      ce(1, 0);
    }
  }
  function Bm(a, l) {
    var h = de();
    try {
      ta(a, l);
    } catch (f) {
      if (ue(h), f !== f + 0) throw f;
      ce(1, 0);
    }
  }
  function Dm(a, l, h, f, w, C, P) {
    var D = de();
    try {
      return Xi(a, l, h, f, w, C, P);
    } catch (H) {
      if (ue(D), H !== H + 0) throw H;
      ce(1, 0);
    }
  }
  function Mm(a, l, h, f, w, C) {
    var P = de();
    try {
      ji(a, l, h, f, w, C);
    } catch (D) {
      if (ue(P), D !== D + 0) throw D;
      ce(1, 0);
    }
  }
  function Rm(a, l, h, f) {
    var w = de();
    try {
      Ji(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function Um(a, l, h, f, w) {
    var C = de();
    try {
      Zi(a, l, h, f, w);
    } catch (P) {
      if (ue(C), P !== P + 0) throw P;
      ce(1, 0);
    }
  }
  function Nm(a, l, h, f, w, C, P) {
    var D = de();
    try {
      na(a, l, h, f, w, C, P);
    } catch (H) {
      if (ue(D), H !== H + 0) throw H;
      ce(1, 0);
    }
  }
  function Vm(a, l, h, f, w, C, P) {
    var D = de();
    try {
      oa(a, l, h, f, w, C, P);
    } catch (H) {
      if (ue(D), H !== H + 0) throw H;
      ce(1, 0);
    }
  }
  function Lm(a, l, h, f, w, C, P, D) {
    var H = de();
    try {
      ua(a, l, h, f, w, C, P, D);
    } catch (K) {
      if (ue(H), K !== K + 0) throw K;
      ce(1, 0);
    }
  }
  function Wm(a, l, h, f, w) {
    var C = de();
    try {
      return ra(a, l, h, f, w);
    } catch (P) {
      if (ue(C), P !== P + 0) throw P;
      ce(1, 0);
    }
  }
  function Gm(a, l, h) {
    var f = de();
    try {
      return da(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      ce(1, 0);
    }
  }
  function Hm(a, l, h, f, w, C, P, D) {
    var H = de();
    try {
      la(a, l, h, f, w, C, P, D);
    } catch (K) {
      if (ue(H), K !== K + 0) throw K;
      ce(1, 0);
    }
  }
  function Fm(a, l, h, f, w, C, P, D, H, K, se, pe) {
    var xe = de();
    try {
      ia(a, l, h, f, w, C, P, D, H, K, se, pe);
    } catch (Ie) {
      if (ue(xe), Ie !== Ie + 0) throw Ie;
      ce(1, 0);
    }
  }
  function qm(a, l, h, f, w, C) {
    var P = de();
    try {
      return aa(a, l, h, f, w, C);
    } catch (D) {
      if (ue(P), D !== D + 0) throw D;
      ce(1, 0);
    }
  }
  function Km(a, l, h) {
    var f = de();
    try {
      return ca(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      return ce(1, 0), 0n;
    }
  }
  function jm(a, l, h, f, w, C, P, D, H) {
    var K = de();
    try {
      Yi(a, l, h, f, w, C, P, D, H);
    } catch (se) {
      if (ue(K), se !== se + 0) throw se;
      ce(1, 0);
    }
  }
  function Zm(a) {
    var l = de();
    try {
      return pa(a);
    } catch (h) {
      if (ue(l), h !== h + 0) throw h;
      ce(1, 0);
    }
  }
  function Qm(a, l) {
    var h = de();
    try {
      return Ca(a, l);
    } catch (f) {
      if (ue(h), f !== f + 0) throw f;
      return ce(1, 0), 0n;
    }
  }
  function Ym(a) {
    var l = de();
    try {
      return ma(a);
    } catch (h) {
      if (ue(l), h !== h + 0) throw h;
      return ce(1, 0), 0n;
    }
  }
  function Xm(a, l, h, f) {
    var w = de();
    try {
      return _a(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function Jm(a, l, h, f, w) {
    var C = de();
    try {
      return wa(a, l, h, f, w);
    } catch (P) {
      if (ue(C), P !== P + 0) throw P;
      ce(1, 0);
    }
  }
  function ef(a, l, h, f, w, C) {
    var P = de();
    try {
      return va(a, l, h, f, w, C);
    } catch (D) {
      if (ue(P), D !== D + 0) throw D;
      ce(1, 0);
    }
  }
  function tf(a, l, h, f, w, C) {
    var P = de();
    try {
      return $a(a, l, h, f, w, C);
    } catch (D) {
      if (ue(P), D !== D + 0) throw D;
      ce(1, 0);
    }
  }
  function rf(a, l, h, f, w, C, P, D) {
    var H = de();
    try {
      return sa(a, l, h, f, w, C, P, D);
    } catch (K) {
      if (ue(H), K !== K + 0) throw K;
      ce(1, 0);
    }
  }
  function nf(a, l, h, f, w) {
    var C = de();
    try {
      return xa(a, l, h, f, w);
    } catch (P) {
      if (ue(C), P !== P + 0) throw P;
      return ce(1, 0), 0n;
    }
  }
  function of(a, l, h, f) {
    var w = de();
    try {
      return Sa(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function af(a, l, h, f) {
    var w = de();
    try {
      return Ta(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function sf(a, l, h, f, w, C, P, D, H, K, se, pe) {
    var xe = de();
    try {
      return Ia(a, l, h, f, w, C, P, D, H, K, se, pe);
    } catch (Ie) {
      if (ue(xe), Ie !== Ie + 0) throw Ie;
      ce(1, 0);
    }
  }
  function uf(a, l, h, f, w, C, P, D, H, K, se) {
    var pe = de();
    try {
      ba(a, l, h, f, w, C, P, D, H, K, se);
    } catch (xe) {
      if (ue(pe), xe !== xe + 0) throw xe;
      ce(1, 0);
    }
  }
  function df(a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie, yt, Vn) {
    var mf = de();
    try {
      ya(a, l, h, f, w, C, P, D, H, K, se, pe, xe, Ie, yt, Vn);
    } catch (Ln) {
      if (ue(mf), Ln !== Ln + 0) throw Ln;
      ce(1, 0);
    }
  }
  function lf(a, l, h) {
    var f = de();
    try {
      return fa(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      ce(1, 0);
    }
  }
  function cf(a, l, h) {
    var f = de();
    try {
      return ha(a, l, h);
    } catch (w) {
      if (ue(f), w !== w + 0) throw w;
      ce(1, 0);
    }
  }
  function pf(a, l, h, f) {
    var w = de();
    try {
      ga(a, l, h, f);
    } catch (C) {
      if (ue(w), C !== C + 0) throw C;
      ce(1, 0);
    }
  }
  function $r() {
    if (0 < he) Te = $r;
    else if (o) _?.(e), ve();
    else {
      for (var a = Pe; 0 < a.length; ) a.shift()(e);
      0 < he ? Te = $r : (e.calledRun = true, A || (ve(), _?.(e)));
    }
  }
  return o || (ct = await be(), $r()), e.PTR_SIZE = 4, le ? e : new Promise((a, l) => {
    _ = a, T = l;
  });
}
var Wn, ff, hf, gf, Gn, V, Vt, bf, Xt, xr, Et, kt, yf, Oa, Hn, za, Ba, Da, Ma, Oe, Fn, _e, Ra, Ua, Na, Va, qn, La, Wa, Ga, Ha, Fa, qa, Pt, Jt, Ka, ja, Za, Qa, Ya, Xa, De, Sr, je, Kn, Tr, Ja, Ve, Re, _t, wt, jn, Ir, es, _f, ts, rs, ns, os, is, Zn, Le, Cr, ds, ss, us, wf, ls, ps, vf, $f, ms, gs, Xn, xf, We, bs, Yn, Sf, Tf, ys, If, fs, _s, hs, ws, Ar, Jn, eo, Rr, vs, Cf, Af, Ef, Er, ye, vt, Ge, tr, me, Ur, $s, xs, kf, Pf, Of, Lt, zf, Ss, Ts, $t, rt, xt, Wt, rr, Nr, Vr, to, J, nr, ro, Bf, Df, Is, Cs, Lr, Mf, ie, nt, no, ot, k, zt, Wr, As, Es, re, Gr, oo, Ps, ao, Os, Rf, ks, Uf, zs, Hr, Fr, io, Bs, Ds, qr, Nf, Kr, Ms, jr, Rs, so, uo, Vf, Lf, Us, co, lo, Vs, Ls, po, ee, Ce, Bt, fo, we, ze, W, fe, ho, Dt, Ze, j, Zr, O, U, Ws, Qr, mo, Gs, oe, Wf, Hs, Gf, Hf, Ff, qf, Be, Fs, qs, pt, Kf, jf, Zf, Qf, Yf, Xf, Jf, eh, th, rh, it, Ks, js, Zs, Qs, Ys, Xs, Js, eu, tu, ru, nu, at, nh, Xr, go, st, oh, ih, ah, sh, uh, dh, lh, ch, ph, mh, ut, ou, iu, au, su, uu, du, lu, cu, pu, mu, Yr, fu, hu, gu, bo, bu, fh, yo, hh, gh, bh, Gt, yh, yu, Jr, _h, wh, vh, _u, wu, $h, xh, vu, $u, Sh, ge, xu, Su, Tu, Iu, Cu, Au, Eu, ku, Pu, Th, Ou, zu, Bu, Du, or, Mu, en, Ru, Uu, Nu, Vu, Lu, Wu, Gu, Hu, Fu, qu, Ku, ju, Zu, Qu, Yu, Xu, Ju, ed, _o, wo, td, rd, nd, Ih, Ch, od, tn, Ah, Eh, ad, sd, kh, Ph, dt, ud, dd, ld, cd, pd, md, fd, hd, gd, bd, yd, zh, Bh, Dh, Mh, _d, wd, vd, Qe, Ye, Xe, rn, St, ke, $d, nn, xd, Sd, ir, on, an, Rh, Uh, vo, Td, Nh, $o, Vh, ar, sn, Lh, Id, Cd, Wh, Ad, un, Gh, Ed, Hh, kd, Pd, Od, zd, Bd, Dd, Fh, xo, qh, So, To, Md, Kh, jh, Io, Rd, Ud, Nd, Zh, Qh, Yh, Vd, Ld, Xh, Wd, Jh, Gd, Hd, eg, Fd, qd, Kd, tg, rg, ng, jd, Zd, Qd, Co, dn, Yd, og, ig, Ao, Eo, Xd, ag, Jd, el, tl, sg, rl, ug, dg, nl, ol, lg, il, al, cg, pg, sl, ul, dl, mg, ll, cl, pl, fg, hg, ml, fl, hl, gg, bg, gl, bl, yl, yg, _g, _l, wl, vl, mt, Tt, Ht, Ft, wg, vg, $g, xg, Sg, Tg, Ig, Cg, $l, xl, Sl, Ue, kg, Il, Tl, Pg, sr, Cl, ko, Og, zg, Bg, Dg, Po, Al, El, Oo, Mg, ln, kl, zo, Rg, Ug, Pl, Ng, Ol, zl, Bl, Vg, Lg, Dl, Ml, Wg, Gg, Rl, Ul, Hg, Nl, Vl, Fg, qg, Kg, Ll, Wl, Gl, jg, Zg, Qg, Yg, Xg, Jg, eb, tb, Hl, Fl, cn, ql, Kl, jl, Zl, rb, nb, Ql, Yl, Xl, Jl, ec, tc, rc, nc, oc, ic, ac, sc, uc, ib, ab, dc, lc, cc, sb, ub, pc, mc, db, lb, fc, hc, gc, cb, pb, mb, bc, fb, hb, gb, bb, yb, _b, wb, vb, yc, $b, xb, Sb, Tb, Ib, _c, wc, vc, Cb, Ab, $c, xc, Eb, pn, kb, Sc, Pb, Ob, Tc, Ic, Cc, zb, Bb, Ac, Ec, kc, Pc, Db, Mb, Rb, Oc, zc, Ub, Nb, Bc, Dc, Mc, Rc, mn, Uc, Nc, Vb, Lb, Bo, Do, Vc, Lc, ur, Mo, Wb, Wc, Gb, kr, Pr, Mt, Hb, Gc, er, Or, zr, Hc, Br, Dr, Mr, Qn, Rt, Fe, dr, hn, gn, fn, Ro, Uo, qt, Kt, qb, Fc, qc, Kc, jc, Zc, Qc, Yc, No, Xc, Kb, bn, Jc, tp, ep, yn, jb, rp, as, oT;
var init_ort_bundle_min = __esm({
  "Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/onnxruntime-web/dist/ort.bundle.min.mjs"() {
    Wn = Object.defineProperty;
    ff = Object.getOwnPropertyDescriptor;
    hf = Object.getOwnPropertyNames;
    gf = Object.prototype.hasOwnProperty;
    Gn = ((t) => typeof __require < "u" ? __require : typeof Proxy < "u" ? new Proxy(t, { get: (e, r) => (typeof __require < "u" ? __require : e)[r] }) : t)(function(t) {
      if (typeof __require < "u") return __require.apply(this, arguments);
      throw Error('Dynamic require of "' + t + '" is not supported');
    });
    V = (t, e) => () => (t && (e = t(t = 0)), e);
    Vt = (t, e) => {
      for (var r in e) Wn(t, r, { get: e[r], enumerable: true });
    };
    bf = (t, e, r, n) => {
      if (e && typeof e == "object" || typeof e == "function") for (let o of hf(e)) !gf.call(t, o) && o !== r && Wn(t, o, { get: () => e[o], enumerable: !(n = ff(e, o)) || n.enumerable });
      return t;
    };
    Xt = (t) => bf(Wn({}, "__esModule", { value: true }), t);
    Hn = V(() => {
      "use strict";
      xr = /* @__PURE__ */ new Map(), Et = [], kt = (t, e, r) => {
        if (e && typeof e.init == "function" && typeof e.createInferenceSessionHandler == "function") {
          let n = xr.get(t);
          if (n === void 0) xr.set(t, { backend: e, priority: r });
          else {
            if (n.priority > r) return;
            if (n.priority === r && n.backend !== e) throw new Error(`cannot register backend "${t}" using priority ${r}`);
          }
          if (r >= 0) {
            let o = Et.indexOf(t);
            o !== -1 && Et.splice(o, 1);
            for (let i = 0; i < Et.length; i++) if (xr.get(Et[i]).priority <= r) {
              Et.splice(i, 0, t);
              return;
            }
            Et.push(t);
          }
          return;
        }
        throw new TypeError("not a valid backend");
      }, yf = async (t) => {
        let e = xr.get(t);
        if (!e) return "backend not found.";
        if (e.initialized) return e.backend;
        if (e.aborted) return e.error;
        {
          let r = !!e.initPromise;
          try {
            return r || (e.initPromise = e.backend.init(t)), await e.initPromise, e.initialized = true, e.backend;
          } catch (n) {
            return r || (e.error = `${n}`, e.aborted = true), e.error;
          } finally {
            delete e.initPromise;
          }
        }
      }, Oa = async (t) => {
        let e = t.executionProviders || [], r = e.map((d) => typeof d == "string" ? d : d.name), n = r.length === 0 ? Et : r, o, i = [], s = /* @__PURE__ */ new Set();
        for (let d of n) {
          let c = await yf(d);
          typeof c == "string" ? i.push({ name: d, err: c }) : (o || (o = c), o === c && s.add(d));
        }
        if (!o) throw new Error(`no available backend found. ERR: ${i.map((d) => `[${d.name}] ${d.err}`).join(", ")}`);
        for (let { name: d, err: c } of i) r.includes(d) && console.warn(`removing requested execution provider "${d}" from session options because it is not available: ${c}`);
        let u = e.filter((d) => s.has(typeof d == "string" ? d : d.name));
        return [o, new Proxy(t, { get: (d, c) => c === "executionProviders" ? u : Reflect.get(d, c) })];
      };
    });
    za = V(() => {
      "use strict";
      Hn();
    });
    Da = V(() => {
      "use strict";
      Ba = "1.27.0";
    });
    Fn = V(() => {
      "use strict";
      Da();
      Ma = "warning", Oe = { wasm: {}, webgl: {}, webgpu: {}, versions: { common: Ba }, set logLevel(t) {
        if (t !== void 0) {
          if (typeof t != "string" || ["verbose", "info", "warning", "error", "fatal"].indexOf(t) === -1) throw new Error(`Unsupported logging level: ${t}`);
          Ma = t;
        }
      }, get logLevel() {
        return Ma;
      } };
      Object.defineProperty(Oe, "logLevel", { enumerable: true });
    });
    Ra = V(() => {
      "use strict";
      Fn();
      _e = Oe;
    });
    Va = V(() => {
      "use strict";
      Ua = (t, e) => {
        let r = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
        r.width = t.dims[3], r.height = t.dims[2];
        let n = r.getContext("2d");
        if (n != null) {
          let o, i;
          e?.tensorLayout !== void 0 && e.tensorLayout === "NHWC" ? (o = t.dims[2], i = t.dims[3]) : (o = t.dims[3], i = t.dims[2]);
          let s = e?.format !== void 0 ? e.format : "RGB", u = e?.norm, d, c;
          u === void 0 || u.mean === void 0 ? d = [255, 255, 255, 255] : typeof u.mean == "number" ? d = [u.mean, u.mean, u.mean, u.mean] : (d = [u.mean[0], u.mean[1], u.mean[2], 0], u.mean[3] !== void 0 && (d[3] = u.mean[3])), u === void 0 || u.bias === void 0 ? c = [0, 0, 0, 0] : typeof u.bias == "number" ? c = [u.bias, u.bias, u.bias, u.bias] : (c = [u.bias[0], u.bias[1], u.bias[2], 0], u.bias[3] !== void 0 && (c[3] = u.bias[3]));
          let p = i * o, m = 0, g = p, y = p * 2, b = -1;
          s === "RGBA" ? (m = 0, g = p, y = p * 2, b = p * 3) : s === "RGB" ? (m = 0, g = p, y = p * 2) : s === "RBG" && (m = 0, y = p, g = p * 2);
          for (let _ = 0; _ < i; _++) for (let T = 0; T < o; T++) {
            let x = (t.data[m++] - c[0]) * d[0], $ = (t.data[g++] - c[1]) * d[1], S = (t.data[y++] - c[2]) * d[2], I = b === -1 ? 255 : (t.data[b++] - c[3]) * d[3];
            n.fillStyle = "rgba(" + x + "," + $ + "," + S + "," + I + ")", n.fillRect(T, _, 1, 1);
          }
          if ("toDataURL" in r) return r.toDataURL();
          throw new Error("toDataURL is not supported");
        } else throw new Error("Can not access image data");
      }, Na = (t, e) => {
        let r = typeof document < "u" ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d"), n;
        if (r != null) {
          let o, i, s;
          e?.tensorLayout !== void 0 && e.tensorLayout === "NHWC" ? (o = t.dims[2], i = t.dims[1], s = t.dims[3]) : (o = t.dims[3], i = t.dims[2], s = t.dims[1]);
          let u = e !== void 0 && e.format !== void 0 ? e.format : "RGB", d = e?.norm, c, p;
          d === void 0 || d.mean === void 0 ? c = [255, 255, 255, 255] : typeof d.mean == "number" ? c = [d.mean, d.mean, d.mean, d.mean] : (c = [d.mean[0], d.mean[1], d.mean[2], 255], d.mean[3] !== void 0 && (c[3] = d.mean[3])), d === void 0 || d.bias === void 0 ? p = [0, 0, 0, 0] : typeof d.bias == "number" ? p = [d.bias, d.bias, d.bias, d.bias] : (p = [d.bias[0], d.bias[1], d.bias[2], 0], d.bias[3] !== void 0 && (p[3] = d.bias[3]));
          let m = i * o;
          if (e !== void 0 && (e.format !== void 0 && s === 4 && e.format !== "RGBA" || s === 3 && e.format !== "RGB" && e.format !== "BGR")) throw new Error("Tensor format doesn't match input tensor dims");
          let g = 4, y = 0, b = 1, _ = 2, T = 3, x = 0, $ = m, S = m * 2, I = -1;
          u === "RGBA" ? (x = 0, $ = m, S = m * 2, I = m * 3) : u === "RGB" ? (x = 0, $ = m, S = m * 2) : u === "RBG" && (x = 0, S = m, $ = m * 2), n = r.createImageData(o, i);
          for (let E = 0; E < i * o; y += g, b += g, _ += g, T += g, E++) n.data[y] = (t.data[x++] - p[0]) * c[0], n.data[b] = (t.data[$++] - p[1]) * c[1], n.data[_] = (t.data[S++] - p[2]) * c[2], n.data[T] = I === -1 ? 255 : (t.data[I++] - p[3]) * c[3];
        } else throw new Error("Can not access image data");
        return n;
      };
    });
    qa = V(() => {
      "use strict";
      Sr();
      qn = (t, e) => {
        if (t === void 0) throw new Error("Image buffer must be defined");
        if (e.height === void 0 || e.width === void 0) throw new Error("Image height and width must be defined");
        if (e.tensorLayout === "NHWC") throw new Error("NHWC Tensor layout is not supported yet");
        let { height: r, width: n } = e, o = e.norm ?? { mean: 255, bias: 0 }, i, s;
        typeof o.mean == "number" ? i = [o.mean, o.mean, o.mean, o.mean] : i = [o.mean[0], o.mean[1], o.mean[2], o.mean[3] ?? 255], typeof o.bias == "number" ? s = [o.bias, o.bias, o.bias, o.bias] : s = [o.bias[0], o.bias[1], o.bias[2], o.bias[3] ?? 0];
        let u = e.format !== void 0 ? e.format : "RGBA", d = e.tensorFormat !== void 0 && e.tensorFormat !== void 0 ? e.tensorFormat : "RGB", c = r * n, p = d === "RGBA" ? new Float32Array(c * 4) : new Float32Array(c * 3), m = 4, g = 0, y = 1, b = 2, _ = 3, T = 0, x = c, $ = c * 2, S = -1;
        u === "RGB" && (m = 3, g = 0, y = 1, b = 2, _ = -1), d === "RGBA" ? S = c * 3 : d === "RBG" ? (T = 0, $ = c, x = c * 2) : d === "BGR" && ($ = 0, x = c, T = c * 2);
        for (let E = 0; E < c; E++, g += m, b += m, y += m, _ += m) p[T++] = (t[g] + s[0]) / i[0], p[x++] = (t[y] + s[1]) / i[1], p[$++] = (t[b] + s[2]) / i[2], S !== -1 && _ !== -1 && (p[S++] = (t[_] + s[3]) / i[3]);
        return d === "RGBA" ? new De("float32", p, [1, 4, r, n]) : new De("float32", p, [1, 3, r, n]);
      }, La = async (t, e) => {
        let r = typeof HTMLImageElement < "u" && t instanceof HTMLImageElement, n = typeof ImageData < "u" && t instanceof ImageData, o = typeof ImageBitmap < "u" && t instanceof ImageBitmap, i = typeof t == "string", s, u = e ?? {}, d = () => {
          if (typeof document < "u") return document.createElement("canvas");
          if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(1, 1);
          throw new Error("Canvas is not supported");
        }, c = (p) => typeof HTMLCanvasElement < "u" && p instanceof HTMLCanvasElement || p instanceof OffscreenCanvas ? p.getContext("2d") : null;
        if (r) {
          let p = d();
          p.width = t.width, p.height = t.height;
          let m = c(p);
          if (m != null) {
            let g = t.height, y = t.width;
            if (e !== void 0 && e.resizedHeight !== void 0 && e.resizedWidth !== void 0 && (g = e.resizedHeight, y = e.resizedWidth), e !== void 0) {
              if (u = e, e.tensorFormat !== void 0) throw new Error("Image input config format must be RGBA for HTMLImageElement");
              u.tensorFormat = "RGBA", u.height = g, u.width = y;
            } else u.tensorFormat = "RGBA", u.height = g, u.width = y;
            m.drawImage(t, 0, 0), s = m.getImageData(0, 0, y, g).data;
          } else throw new Error("Can not access image data");
        } else if (n) {
          let p, m;
          if (e !== void 0 && e.resizedWidth !== void 0 && e.resizedHeight !== void 0 ? (p = e.resizedHeight, m = e.resizedWidth) : (p = t.height, m = t.width), e !== void 0 && (u = e), u.format = "RGBA", u.height = p, u.width = m, e !== void 0) {
            let g = d();
            g.width = m, g.height = p;
            let y = c(g);
            if (y != null) y.putImageData(t, 0, 0), s = y.getImageData(0, 0, m, p).data;
            else throw new Error("Can not access image data");
          } else s = t.data;
        } else if (o) {
          if (e === void 0) throw new Error("Please provide image config with format for Imagebitmap");
          let p = d();
          p.width = t.width, p.height = t.height;
          let m = c(p);
          if (m != null) {
            let g = t.height, y = t.width;
            return m.drawImage(t, 0, 0, y, g), s = m.getImageData(0, 0, y, g).data, u.height = g, u.width = y, qn(s, u);
          } else throw new Error("Can not access image data");
        } else {
          if (i) return new Promise((p, m) => {
            let g = d(), y = c(g);
            if (!t || !y) return m();
            let b = new Image();
            b.crossOrigin = "Anonymous", b.src = t, b.onload = () => {
              g.width = b.width, g.height = b.height, y.drawImage(b, 0, 0, g.width, g.height);
              let _ = y.getImageData(0, 0, g.width, g.height);
              u.height = g.height, u.width = g.width, p(qn(_.data, u));
            };
          });
          throw new Error("Input data provided is not supported - aborted tensor creation");
        }
        if (s !== void 0) return qn(s, u);
        throw new Error("Input data provided is not supported - aborted tensor creation");
      }, Wa = (t, e) => {
        let { width: r, height: n, download: o, dispose: i } = e, s = [1, n, r, 4];
        return new De({ location: "texture", type: "float32", texture: t, dims: s, download: o, dispose: i });
      }, Ga = (t, e) => {
        let { dataType: r, dims: n, download: o, dispose: i } = e;
        return new De({ location: "gpu-buffer", type: r ?? "float32", gpuBuffer: t, dims: n, download: o, dispose: i });
      }, Ha = (t, e) => {
        let { dataType: r, dims: n, download: o, dispose: i } = e;
        return new De({ location: "ml-tensor", type: r ?? "float32", mlTensor: t, dims: n, download: o, dispose: i });
      }, Fa = (t, e, r) => new De({ location: "cpu-pinned", type: t, data: e, dims: r ?? [e.length] });
    });
    Za = V(() => {
      "use strict";
      Pt = /* @__PURE__ */ new Map([["float32", Float32Array], ["uint8", Uint8Array], ["int8", Int8Array], ["uint16", Uint16Array], ["int16", Int16Array], ["int32", Int32Array], ["bool", Uint8Array], ["float64", Float64Array], ["uint32", Uint32Array], ["int4", Uint8Array], ["uint4", Uint8Array]]), Jt = /* @__PURE__ */ new Map([[Float32Array, "float32"], [Uint8Array, "uint8"], [Int8Array, "int8"], [Uint16Array, "uint16"], [Int16Array, "int16"], [Int32Array, "int32"], [Float64Array, "float64"], [Uint32Array, "uint32"]]), Ka = false, ja = () => {
        if (!Ka) {
          Ka = true;
          let t = typeof BigInt64Array < "u" && BigInt64Array.from, e = typeof BigUint64Array < "u" && BigUint64Array.from, r = globalThis.Float16Array, n = typeof r < "u" && r.from;
          t && (Pt.set("int64", BigInt64Array), Jt.set(BigInt64Array, "int64")), e && (Pt.set("uint64", BigUint64Array), Jt.set(BigUint64Array, "uint64")), n ? (Pt.set("float16", r), Jt.set(r, "float16")) : Pt.set("float16", Uint16Array);
        }
      };
    });
    Xa = V(() => {
      "use strict";
      Sr();
      Qa = (t) => {
        let e = 1;
        for (let r = 0; r < t.length; r++) {
          let n = t[r];
          if (typeof n != "number" || !Number.isSafeInteger(n)) throw new TypeError(`dims[${r}] must be an integer, got: ${n}`);
          if (n < 0) throw new RangeError(`dims[${r}] must be a non-negative integer, got: ${n}`);
          e *= n;
        }
        return e;
      }, Ya = (t, e) => {
        switch (t.location) {
          case "cpu":
            return new De(t.type, t.data, e);
          case "cpu-pinned":
            return new De({ location: "cpu-pinned", data: t.data, type: t.type, dims: e });
          case "texture":
            return new De({ location: "texture", texture: t.texture, type: t.type, dims: e });
          case "gpu-buffer":
            return new De({ location: "gpu-buffer", gpuBuffer: t.gpuBuffer, type: t.type, dims: e });
          case "ml-tensor":
            return new De({ location: "ml-tensor", mlTensor: t.mlTensor, type: t.type, dims: e });
          default:
            throw new Error(`tensorReshape: tensor location ${t.location} is not supported`);
        }
      };
    });
    Sr = V(() => {
      "use strict";
      Va();
      qa();
      Za();
      Xa();
      De = class {
        constructor(e, r, n) {
          ja();
          let o, i;
          if (typeof e == "object" && "location" in e) switch (this.dataLocation = e.location, o = e.type, i = e.dims, e.location) {
            case "cpu-pinned": {
              let u = Pt.get(o);
              if (!u) throw new TypeError(`unsupported type "${o}" to create tensor from pinned buffer`);
              if (!(e.data instanceof u)) throw new TypeError(`buffer should be of type ${u.name}`);
              this.cpuData = e.data;
              break;
            }
            case "texture": {
              if (o !== "float32") throw new TypeError(`unsupported type "${o}" to create tensor from texture`);
              this.gpuTextureData = e.texture, this.downloader = e.download, this.disposer = e.dispose;
              break;
            }
            case "gpu-buffer": {
              if (o !== "float32" && o !== "float16" && o !== "int32" && o !== "int64" && o !== "uint32" && o !== "uint8" && o !== "bool" && o !== "uint4" && o !== "int4") throw new TypeError(`unsupported type "${o}" to create tensor from gpu buffer`);
              this.gpuBufferData = e.gpuBuffer, this.downloader = e.download, this.disposer = e.dispose;
              break;
            }
            case "ml-tensor": {
              if (o !== "float32" && o !== "float16" && o !== "int32" && o !== "int64" && o !== "uint32" && o !== "uint64" && o !== "int8" && o !== "uint8" && o !== "bool" && o !== "uint4" && o !== "int4") throw new TypeError(`unsupported type "${o}" to create tensor from MLTensor`);
              this.mlTensorData = e.mlTensor, this.downloader = e.download, this.disposer = e.dispose;
              break;
            }
            default:
              throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
          }
          else {
            let u, d;
            if (typeof e == "string") if (o = e, d = n, e === "string") {
              if (!Array.isArray(r)) throw new TypeError("A string tensor's data must be a string array.");
              u = r;
            } else {
              let c = Pt.get(e);
              if (c === void 0) throw new TypeError(`Unsupported tensor type: ${e}.`);
              if (Array.isArray(r)) {
                if (e === "float16" && c === Uint16Array || e === "uint4" || e === "int4") throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${c.name} as data.`);
                e === "uint64" || e === "int64" ? u = c.from(r, BigInt) : u = c.from(r);
              } else if (r instanceof c) u = r;
              else if (r instanceof Uint8ClampedArray) if (e === "uint8") u = Uint8Array.from(r);
              else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");
              else if (e === "float16" && r instanceof Uint16Array && c !== Uint16Array) u = new globalThis.Float16Array(r.buffer, r.byteOffset, r.length);
              else throw new TypeError(`A ${o} tensor's data must be type of ${c}`);
            }
            else if (d = r, Array.isArray(e)) {
              if (e.length === 0) throw new TypeError("Tensor type cannot be inferred from an empty array.");
              let c = typeof e[0];
              if (c === "string") o = "string", u = e;
              else if (c === "boolean") o = "bool", u = Uint8Array.from(e);
              else throw new TypeError(`Invalid element type of data array: ${c}.`);
            } else if (e instanceof Uint8ClampedArray) o = "uint8", u = Uint8Array.from(e);
            else {
              let c = Jt.get(e.constructor);
              if (c === void 0) throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);
              o = c, u = e;
            }
            if (d === void 0) d = [u.length];
            else if (!Array.isArray(d)) throw new TypeError("A tensor's dims must be a number array");
            i = d, this.cpuData = u, this.dataLocation = "cpu";
          }
          let s = Qa(i);
          if (this.cpuData && s !== this.cpuData.length && !((o === "uint4" || o === "int4") && Math.ceil(s / 2) === this.cpuData.length)) throw new Error(`Tensor's size(${s}) does not match data length(${this.cpuData.length}).`);
          this.type = o, this.dims = i, this.size = s;
        }
        static async fromImage(e, r) {
          return La(e, r);
        }
        static fromTexture(e, r) {
          return Wa(e, r);
        }
        static fromGpuBuffer(e, r) {
          return Ga(e, r);
        }
        static fromMLTensor(e, r) {
          return Ha(e, r);
        }
        static fromPinnedBuffer(e, r, n) {
          return Fa(e, r, n);
        }
        toDataURL(e) {
          return Ua(this, e);
        }
        toImageData(e) {
          return Na(this, e);
        }
        get data() {
          if (this.ensureValid(), !this.cpuData) throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
          return this.cpuData;
        }
        get location() {
          return this.dataLocation;
        }
        get texture() {
          if (this.ensureValid(), !this.gpuTextureData) throw new Error("The data is not stored as a WebGL texture.");
          return this.gpuTextureData;
        }
        get gpuBuffer() {
          if (this.ensureValid(), !this.gpuBufferData) throw new Error("The data is not stored as a WebGPU buffer.");
          return this.gpuBufferData;
        }
        get mlTensor() {
          if (this.ensureValid(), !this.mlTensorData) throw new Error("The data is not stored as a WebNN MLTensor.");
          return this.mlTensorData;
        }
        async getData(e) {
          switch (this.ensureValid(), this.dataLocation) {
            case "cpu":
            case "cpu-pinned":
              return this.data;
            case "texture":
            case "gpu-buffer":
            case "ml-tensor": {
              if (!this.downloader) throw new Error("The current tensor is not created with a specified data downloader.");
              if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
              try {
                this.isDownloading = true;
                let r = await this.downloader();
                return this.downloader = void 0, this.dataLocation = "cpu", this.cpuData = r, e && this.disposer && (this.disposer(), this.disposer = void 0), r;
              } finally {
                this.isDownloading = false;
              }
            }
            default:
              throw new Error(`cannot get data from location: ${this.dataLocation}`);
          }
        }
        dispose() {
          if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
          this.disposer && (this.disposer(), this.disposer = void 0), this.cpuData = void 0, this.gpuTextureData = void 0, this.gpuBufferData = void 0, this.mlTensorData = void 0, this.downloader = void 0, this.isDownloading = void 0, this.dataLocation = "none";
        }
        ensureValid() {
          if (this.dataLocation === "none") throw new Error("The tensor is disposed.");
        }
        reshape(e) {
          if (this.ensureValid(), this.downloader || this.disposer) throw new Error("Cannot reshape a tensor that owns GPU resource.");
          return Ya(this, e);
        }
      };
    });
    Kn = V(() => {
      "use strict";
      Sr();
      je = De;
    });
    jn = V(() => {
      "use strict";
      Fn();
      Tr = (t, e) => {
        (typeof Oe.trace > "u" ? !Oe.wasm.trace : !Oe.trace) || console.timeStamp(`${t}::ORT::${e}`);
      }, Ja = (t, e) => {
        let r = new Error().stack?.split(/\r\n|\r|\n/g) || [], n = false;
        for (let o = 0; o < r.length; o++) {
          if (n && !r[o].includes("TRACE_FUNC")) {
            let i = `FUNC_${t}::${r[o].trim().split(" ")[1]}`;
            e && (i += `::${e}`), Tr("CPU", i);
            return;
          }
          r[o].includes("TRACE_FUNC") && (n = true);
        }
      }, Ve = (t) => {
        (typeof Oe.trace > "u" ? !Oe.wasm.trace : !Oe.trace) || Ja("BEGIN", t);
      }, Re = (t) => {
        (typeof Oe.trace > "u" ? !Oe.wasm.trace : !Oe.trace) || Ja("END", t);
      }, _t = (t) => {
        (typeof Oe.trace > "u" ? !Oe.wasm.trace : !Oe.trace) || console.time(`ORT::${t}`);
      }, wt = (t) => {
        (typeof Oe.trace > "u" ? !Oe.wasm.trace : !Oe.trace) || console.timeEnd(`ORT::${t}`);
      };
    });
    es = V(() => {
      "use strict";
      Hn();
      Kn();
      jn();
      Ir = class t {
        constructor(e) {
          this.handler = e;
        }
        async run(e, r, n) {
          Ve(), _t("InferenceSession.run");
          let o = {}, i = {};
          if (typeof e != "object" || e === null || e instanceof je || Array.isArray(e)) throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");
          let s = true;
          if (typeof r == "object") {
            if (r === null) throw new TypeError("Unexpected argument[1]: cannot be null.");
            if (r instanceof je) throw new TypeError("'fetches' cannot be a Tensor");
            if (Array.isArray(r)) {
              if (r.length === 0) throw new TypeError("'fetches' cannot be an empty array.");
              s = false;
              for (let c of r) {
                if (typeof c != "string") throw new TypeError("'fetches' must be a string array or an object.");
                if (this.outputNames.indexOf(c) === -1) throw new RangeError(`'fetches' contains invalid output name: ${c}.`);
                o[c] = null;
              }
              if (typeof n == "object" && n !== null) i = n;
              else if (typeof n < "u") throw new TypeError("'options' must be an object.");
            } else {
              let c = false, p = Object.getOwnPropertyNames(r);
              for (let m of this.outputNames) if (p.indexOf(m) !== -1) {
                let g = r[m];
                (g === null || g instanceof je) && (c = true, s = false, o[m] = g);
              }
              if (c) {
                if (typeof n == "object" && n !== null) i = n;
                else if (typeof n < "u") throw new TypeError("'options' must be an object.");
              } else i = r;
            }
          } else if (typeof r < "u") throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");
          for (let c of this.inputNames) if (typeof e[c] > "u") throw new Error(`input '${c}' is missing in 'feeds'.`);
          if (s) for (let c of this.outputNames) o[c] = null;
          let u = await this.handler.run(e, o, i), d = {};
          for (let c in u) if (Object.hasOwnProperty.call(u, c)) {
            let p = u[c];
            p instanceof je ? d[c] = p : d[c] = new je(p.type, p.data, p.dims);
          }
          return wt("InferenceSession.run"), Re(), d;
        }
        async release() {
          return this.handler.dispose();
        }
        static async create(e, r, n, o) {
          Ve(), _t("InferenceSession.create");
          let i, s = {};
          if (typeof e == "string") {
            if (i = e, typeof r == "object" && r !== null) s = r;
            else if (typeof r < "u") throw new TypeError("'options' must be an object.");
          } else if (e instanceof Uint8Array) {
            if (i = e, typeof r == "object" && r !== null) s = r;
            else if (typeof r < "u") throw new TypeError("'options' must be an object.");
          } else if (e instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && e instanceof SharedArrayBuffer) {
            let p = e, m = 0, g = e.byteLength;
            if (typeof r == "object" && r !== null) s = r;
            else if (typeof r == "number") {
              if (m = r, !Number.isSafeInteger(m)) throw new RangeError("'byteOffset' must be an integer.");
              if (m < 0 || m >= p.byteLength) throw new RangeError(`'byteOffset' is out of range [0, ${p.byteLength}).`);
              if (g = e.byteLength - m, typeof n == "number") {
                if (g = n, !Number.isSafeInteger(g)) throw new RangeError("'byteLength' must be an integer.");
                if (g <= 0 || m + g > p.byteLength) throw new RangeError(`'byteLength' is out of range (0, ${p.byteLength - m}].`);
                if (typeof o == "object" && o !== null) s = o;
                else if (typeof o < "u") throw new TypeError("'options' must be an object.");
              } else if (typeof n < "u") throw new TypeError("'byteLength' must be a number.");
            } else if (typeof r < "u") throw new TypeError("'options' must be an object.");
            i = new Uint8Array(p, m, g);
          } else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");
          let [u, d] = await Oa(s), c = await u.createInferenceSessionHandler(i, d);
          return wt("InferenceSession.create"), Re(), new t(c);
        }
        startProfiling() {
          this.handler.startProfiling();
        }
        endProfiling() {
          this.handler.endProfiling();
        }
        get inputNames() {
          return this.handler.inputNames;
        }
        get outputNames() {
          return this.handler.outputNames;
        }
        get inputMetadata() {
          return this.handler.inputMetadata;
        }
        get outputMetadata() {
          return this.handler.outputMetadata;
        }
      };
    });
    ts = V(() => {
      "use strict";
      es();
      _f = Ir;
    });
    rs = V(() => {
      "use strict";
    });
    ns = V(() => {
      "use strict";
    });
    os = V(() => {
      "use strict";
    });
    is = V(() => {
      "use strict";
    });
    Zn = {};
    Vt(Zn, { InferenceSession: () => _f, TRACE: () => Tr, TRACE_EVENT_BEGIN: () => _t, TRACE_EVENT_END: () => wt, TRACE_FUNC_BEGIN: () => Ve, TRACE_FUNC_END: () => Re, Tensor: () => je, env: () => _e, registerBackend: () => kt });
    Le = V(() => {
      "use strict";
      za();
      Ra();
      ts();
      Kn();
      rs();
      ns();
      jn();
      os();
      is();
    });
    Cr = V(() => {
      "use strict";
    });
    ds = {};
    Vt(ds, { default: () => wf });
    ls = V(() => {
      "use strict";
      Qn();
      vt();
      Ar();
      ss = "ort-wasm-proxy-worker", us = globalThis.self?.name === ss;
      us && (self.onmessage = (t) => {
        let { type: e, in: r } = t.data;
        try {
          switch (e) {
            case "init-wasm":
              Er(r.wasm).then(() => {
                kr(r).then(() => {
                  postMessage({ type: e });
                }, (n) => {
                  postMessage({ type: e, err: n });
                });
              }, (n) => {
                postMessage({ type: e, err: n });
              });
              break;
            case "init-ep": {
              let { epName: n, env: o } = r;
              Pr(o, n).then(() => {
                postMessage({ type: e });
              }, (i) => {
                postMessage({ type: e, err: i });
              });
              break;
            }
            case "copy-from": {
              let { buffer: n } = r, o = er(n);
              postMessage({ type: e, out: o });
              break;
            }
            case "create": {
              let { model: n, options: o } = r;
              Or(n, o).then((i) => {
                postMessage({ type: e, out: i });
              }, (i) => {
                postMessage({ type: e, err: i });
              });
              break;
            }
            case "release":
              zr(r), postMessage({ type: e });
              break;
            case "run": {
              let { sessionId: n, inputIndices: o, inputs: i, outputIndices: s, options: u } = r;
              Br(n, o, i, s, new Array(s.length).fill(null), u).then((d) => {
                d.some((c) => c[3] !== "cpu") ? postMessage({ type: e, err: "Proxy does not support non-cpu tensor location." }) : postMessage({ type: e, out: d }, Mr([...i, ...d]));
              }, (d) => {
                postMessage({ type: e, err: d });
              });
              break;
            }
            case "end-profiling":
              Dr(r), postMessage({ type: e });
              break;
            default:
          }
        } catch (n) {
          postMessage({ type: e, err: n });
        }
      });
      wf = us ? null : (t) => new Worker(t ?? We, { type: "module", name: ss });
    });
    ps = {};
    Vt(ps, { default: () => vf });
    ms = V(() => {
      "use strict";
      vf = cs, $f = globalThis.self?.name?.startsWith("em-pthread");
      $f && cs();
    });
    Ar = V(() => {
      "use strict";
      Cr();
      gs = typeof location > "u" ? void 0 : location.origin, Xn = import.meta.url > "file:" && import.meta.url < "file;", xf = () => {
        if (true) {
          if (Xn) {
            let t = URL;
            return new URL(new t("ort.bundle.min.mjs", import.meta.url).href, gs).href;
          }
          return import.meta.url;
        }
      }, We = xf(), bs = () => {
        if (We && !We.startsWith("blob:")) return We.substring(0, We.lastIndexOf("/") + 1);
      }, Yn = (t, e) => {
        try {
          let r = e ?? We;
          return (r ? new URL(t, r) : new URL(t)).origin === gs;
        } catch {
          return false;
        }
      }, Sf = (t, e) => {
        let r = e ?? We;
        try {
          return (r ? new URL(t, r) : new URL(t)).href;
        } catch {
          return;
        }
      }, Tf = (t, e) => `${e ?? "./"}${t}`, ys = async (t) => {
        let r = await (await fetch(t, { credentials: "same-origin" })).blob();
        return URL.createObjectURL(r);
      }, If = async (t) => (await import(
        /*webpackIgnore:true*/
        /*@vite-ignore*/
        t
      )).default, fs = (ls(), Xt(ds)).default, _s = async () => {
        if (!We) throw new Error("Failed to load proxy worker: cannot determine the script source URL.");
        if (Yn(We)) return [void 0, fs()];
        let t = await ys(We);
        return [t, fs(t)];
      }, hs = (ms(), Xt(ps)).default, ws = async (t, e, r, n) => {
        let o = hs && !(t || e);
        if (o) if (We) o = Yn(We) || n && !r;
        else if (n && !r) o = true;
        else throw new Error("cannot determine the script source URL.");
        if (o) return [void 0, hs];
        {
          let i = "ort-wasm-simd-threaded.jsep.mjs", s = t ?? Sf(i, e), u = r && s && !Yn(s, e), d = u ? await ys(s) : s ?? Tf(i, e);
          return [u ? d : void 0, await If(d)];
        }
      };
    });
    vt = V(() => {
      "use strict";
      Ar();
      eo = false, Rr = false, vs = false, Cf = () => {
        if (typeof SharedArrayBuffer > "u") return false;
        try {
          return typeof MessageChannel < "u" && new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)), WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 4, 1, 3, 1, 1, 10, 11, 1, 9, 0, 65, 0, 254, 16, 2, 0, 26, 11]));
        } catch {
          return false;
        }
      }, Af = () => {
        try {
          return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 30, 1, 28, 0, 65, 0, 253, 15, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 253, 186, 1, 26, 11]));
        } catch {
          return false;
        }
      }, Ef = () => {
        try {
          return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 19, 1, 17, 0, 65, 1, 253, 15, 65, 2, 253, 15, 65, 3, 253, 15, 253, 147, 2, 11]));
        } catch {
          return false;
        }
      }, Er = async (t) => {
        if (eo) return Promise.resolve();
        if (Rr) throw new Error("multiple calls to 'initializeWebAssembly()' detected.");
        if (vs) throw new Error("previous call to 'initializeWebAssembly()' failed.");
        Rr = true;
        let e = t.initTimeout, r = t.numThreads;
        if (t.simd !== false) {
          if (t.simd === "relaxed") {
            if (!Ef()) throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.");
          } else if (!Af()) throw new Error("WebAssembly SIMD is not supported in the current environment.");
        }
        let n = Cf();
        r > 1 && !n && (typeof self < "u" && !self.crossOriginIsolated && console.warn("env.wasm.numThreads is set to " + r + ", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."), console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."), t.numThreads = r = 1);
        let o = t.wasmPaths, i = typeof o == "string" ? o : void 0, s = o?.mjs, u = s?.href ?? s, d = o?.wasm, c = d?.href ?? d, p = t.wasmBinary, [m, g] = await ws(u, i, r > 1, !!p || !!c), y = false, b = [];
        if (e > 0 && b.push(new Promise((_) => {
          setTimeout(() => {
            y = true, _();
          }, e);
        })), b.push(new Promise((_, T) => {
          let x = { numThreads: r };
          if (p) x.wasmBinary = p, x.locateFile = ($) => $;
          else if (c || i) x.locateFile = ($) => c ?? i + $;
          else if (u && u.indexOf("blob:") !== 0) x.locateFile = ($) => new URL($, u).href;
          else if (m) {
            let $ = bs();
            $ && (x.locateFile = (S) => $ + S);
          }
          g(x).then(($) => {
            Rr = false, eo = true, Jn = $, _(), m && URL.revokeObjectURL(m);
          }, ($) => {
            Rr = false, vs = true, T($);
          });
        })), await Promise.race(b), y) throw new Error(`WebAssembly backend initializing failed due to timeout: ${e}ms`);
      }, ye = () => {
        if (eo && Jn) return Jn;
        throw new Error("WebAssembly is not initialized yet.");
      };
    });
    Ur = V(() => {
      "use strict";
      vt();
      Ge = (t, e) => {
        let r = ye(), n = r.lengthBytesUTF8(t) + 1, o = r._malloc(n);
        return r.stringToUTF8(t, o, n), e.push(o), o;
      }, tr = (t, e, r, n) => {
        if (typeof t == "object" && t !== null) {
          if (r.has(t)) throw new Error("Circular reference in options");
          r.add(t);
        }
        Object.entries(t).forEach(([o, i]) => {
          let s = e ? e + o : o;
          if (typeof i == "object") tr(i, s + ".", r, n);
          else if (typeof i == "string" || typeof i == "number") n(s, i.toString());
          else if (typeof i == "boolean") n(s, i ? "1" : "0");
          else throw new Error(`Can't handle extra config type: ${typeof i}`);
        });
      }, me = (t) => {
        let e = ye(), r = e.stackSave();
        try {
          let n = e.PTR_SIZE, o = e.stackAlloc(2 * n);
          e._OrtGetLastError(o, o + n);
          let i = Number(e.getValue(o, n === 4 ? "i32" : "i64")), s = e.getValue(o + n, "*"), u = s ? e.UTF8ToString(s) : "";
          throw new Error(`${t} ERROR_CODE: ${i}, ERROR_MESSAGE: ${u}`);
        } finally {
          e.stackRestore(r);
        }
      };
    });
    xs = V(() => {
      "use strict";
      vt();
      Ur();
      $s = (t) => {
        let e = ye(), r = 0, n = [], o = t || {};
        try {
          if (t?.logSeverityLevel === void 0) o.logSeverityLevel = 2;
          else if (typeof t.logSeverityLevel != "number" || !Number.isInteger(t.logSeverityLevel) || t.logSeverityLevel < 0 || t.logSeverityLevel > 4) throw new Error(`log severity level is not valid: ${t.logSeverityLevel}`);
          if (t?.logVerbosityLevel === void 0) o.logVerbosityLevel = 0;
          else if (typeof t.logVerbosityLevel != "number" || !Number.isInteger(t.logVerbosityLevel)) throw new Error(`log verbosity level is not valid: ${t.logVerbosityLevel}`);
          t?.terminate === void 0 && (o.terminate = false);
          let i = 0;
          return t?.tag !== void 0 && (i = Ge(t.tag, n)), r = e._OrtCreateRunOptions(o.logSeverityLevel, o.logVerbosityLevel, !!o.terminate, i), r === 0 && me("Can't create run options."), t?.extra !== void 0 && tr(t.extra, "", /* @__PURE__ */ new WeakSet(), (s, u) => {
            let d = Ge(s, n), c = Ge(u, n);
            e._OrtAddRunConfigEntry(r, d, c) !== 0 && me(`Can't set a run config entry: ${s} - ${u}.`);
          }), [r, n];
        } catch (i) {
          throw r !== 0 && e._OrtReleaseRunOptions(r), n.forEach((s) => e._free(s)), i;
        }
      };
    });
    Ts = V(() => {
      "use strict";
      vt();
      Ur();
      kf = (t) => {
        switch (t) {
          case "disabled":
            return 0;
          case "basic":
            return 1;
          case "extended":
            return 2;
          case "layout":
            return 3;
          case "all":
            return 99;
          default:
            throw new Error(`unsupported graph optimization level: ${t}`);
        }
      }, Pf = (t) => {
        switch (t) {
          case "sequential":
            return 0;
          case "parallel":
            return 1;
          default:
            throw new Error(`unsupported execution mode: ${t}`);
        }
      }, Of = (t) => {
        t.extra || (t.extra = {}), t.extra.session || (t.extra.session = {});
        let e = t.extra.session;
        e.use_ort_model_bytes_directly || (e.use_ort_model_bytes_directly = "1"), t.executionProviders && t.executionProviders.some((r) => (typeof r == "string" ? r : r.name) === "webgpu") && (t.enableMemPattern = false);
      }, Lt = (t, e, r, n) => {
        let o = Ge(e, n), i = Ge(r, n);
        ye()._OrtAddSessionConfigEntry(t, o, i) !== 0 && me(`Can't set a session config entry: ${e} - ${r}.`);
      }, zf = async (t, e, r) => {
        let n = e.executionProviders;
        for (let o of n) {
          let i = typeof o == "string" ? o : o.name, s = [];
          switch (i) {
            case "webnn":
              if (i = "WEBNN", Lt(t, "session.disable_quant_qdq", "1", r), Lt(t, "session.disable_qdq_constant_folding", "1", r), typeof o != "string") {
                let g = o?.deviceType;
                g && Lt(t, "deviceType", g, r);
              }
              break;
            case "webgpu":
              if (i = "JS", typeof o != "string") {
                let m = o;
                if (m?.preferredLayout) {
                  if (m.preferredLayout !== "NCHW" && m.preferredLayout !== "NHWC") throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${m.preferredLayout}`);
                  Lt(t, "preferredLayout", m.preferredLayout, r);
                }
              }
              break;
            case "wasm":
            case "cpu":
              continue;
            default:
              throw new Error(`not supported execution provider: ${i}`);
          }
          let u = Ge(i, r), d = s.length, c = 0, p = 0;
          if (d > 0) {
            c = ye()._malloc(d * ye().PTR_SIZE), r.push(c), p = ye()._malloc(d * ye().PTR_SIZE), r.push(p);
            for (let m = 0; m < d; m++) ye().setValue(c + m * ye().PTR_SIZE, s[m][0], "*"), ye().setValue(p + m * ye().PTR_SIZE, s[m][1], "*");
          }
          await ye()._OrtAppendExecutionProvider(t, u, c, p, d) !== 0 && me(`Can't append execution provider: ${i}.`);
        }
      }, Ss = async (t) => {
        let e = ye(), r = 0, n = [], o = t || {};
        Of(o);
        try {
          let i = kf(o.graphOptimizationLevel ?? "all"), s = Pf(o.executionMode ?? "sequential"), u = typeof o.logId == "string" ? Ge(o.logId, n) : 0, d = o.logSeverityLevel ?? 2;
          if (!Number.isInteger(d) || d < 0 || d > 4) throw new Error(`log severity level is not valid: ${d}`);
          let c = o.logVerbosityLevel ?? 0;
          if (!Number.isInteger(c) || c < 0 || c > 4) throw new Error(`log verbosity level is not valid: ${c}`);
          let p = typeof o.optimizedModelFilePath == "string" ? Ge(o.optimizedModelFilePath, n) : 0;
          if (r = e._OrtCreateSessionOptions(i, !!o.enableCpuMemArena, !!o.enableMemPattern, s, !!o.enableProfiling, 0, u, d, c, p), r === 0 && me("Can't create session options."), o.executionProviders && await zf(r, o, n), o.enableGraphCapture !== void 0) {
            if (typeof o.enableGraphCapture != "boolean") throw new Error(`enableGraphCapture must be a boolean value: ${o.enableGraphCapture}`);
            Lt(r, "enableGraphCapture", o.enableGraphCapture.toString(), n);
          }
          if (o.freeDimensionOverrides) for (let [m, g] of Object.entries(o.freeDimensionOverrides)) {
            if (typeof m != "string") throw new Error(`free dimension override name must be a string: ${m}`);
            if (typeof g != "number" || !Number.isInteger(g) || g < 0) throw new Error(`free dimension override value must be a non-negative integer: ${g}`);
            let y = Ge(m, n);
            e._OrtAddFreeDimensionOverride(r, y, g) !== 0 && me(`Can't set a free dimension override: ${m} - ${g}.`);
          }
          return o.extra !== void 0 && tr(o.extra, "", /* @__PURE__ */ new WeakSet(), (m, g) => {
            Lt(r, m, g, n);
          }), [r, n];
        } catch (i) {
          throw r !== 0 && e._OrtReleaseSessionOptions(r) !== 0 && me("Can't release session options."), n.forEach((s) => e._free(s)), i;
        }
      };
    });
    J = V(() => {
      "use strict";
      $t = (t) => {
        switch (t) {
          case "int8":
            return 3;
          case "uint8":
            return 2;
          case "bool":
            return 9;
          case "int16":
            return 5;
          case "uint16":
            return 4;
          case "int32":
            return 6;
          case "uint32":
            return 12;
          case "float16":
            return 10;
          case "float32":
            return 1;
          case "float64":
            return 11;
          case "string":
            return 8;
          case "int64":
            return 7;
          case "uint64":
            return 13;
          case "int4":
            return 22;
          case "uint4":
            return 21;
          default:
            throw new Error(`unsupported data type: ${t}`);
        }
      }, rt = (t) => {
        switch (t) {
          case 3:
            return "int8";
          case 2:
            return "uint8";
          case 9:
            return "bool";
          case 5:
            return "int16";
          case 4:
            return "uint16";
          case 6:
            return "int32";
          case 12:
            return "uint32";
          case 10:
            return "float16";
          case 1:
            return "float32";
          case 11:
            return "float64";
          case 8:
            return "string";
          case 7:
            return "int64";
          case 13:
            return "uint64";
          case 22:
            return "int4";
          case 21:
            return "uint4";
          default:
            throw new Error(`unsupported data type: ${t}`);
        }
      }, xt = (t, e) => {
        let r = [-1, 4, 1, 1, 2, 2, 4, 8, -1, 1, 2, 8, 4, 8, -1, -1, -1, -1, -1, -1, -1, 0.5, 0.5][t], n = typeof e == "number" ? e : e.reduce((o, i) => o * i, 1);
        return r > 0 ? Math.ceil(n * r) : void 0;
      }, Wt = (t) => {
        switch (t) {
          case "float16":
            return typeof Float16Array < "u" ? Float16Array : Uint16Array;
          case "float32":
            return Float32Array;
          case "uint8":
            return Uint8Array;
          case "int8":
            return Int8Array;
          case "uint16":
            return Uint16Array;
          case "int16":
            return Int16Array;
          case "int32":
            return Int32Array;
          case "bool":
            return Uint8Array;
          case "float64":
            return Float64Array;
          case "uint32":
            return Uint32Array;
          case "int64":
            return BigInt64Array;
          case "uint64":
            return BigUint64Array;
          default:
            throw new Error(`unsupported type: ${t}`);
        }
      }, rr = (t) => {
        switch (t) {
          case "verbose":
            return 0;
          case "info":
            return 1;
          case "warning":
            return 2;
          case "error":
            return 3;
          case "fatal":
            return 4;
          default:
            throw new Error(`unsupported logging level: ${t}`);
        }
      }, Nr = (t) => t === "float32" || t === "float16" || t === "int32" || t === "int64" || t === "uint32" || t === "uint8" || t === "bool" || t === "uint4" || t === "int4", Vr = (t) => t === "float32" || t === "float16" || t === "int32" || t === "int64" || t === "uint32" || t === "uint64" || t === "int8" || t === "uint8" || t === "bool" || t === "uint4" || t === "int4", to = (t) => {
        switch (t) {
          case "none":
            return 0;
          case "cpu":
            return 1;
          case "cpu-pinned":
            return 2;
          case "texture":
            return 3;
          case "gpu-buffer":
            return 4;
          case "ml-tensor":
            return 5;
          default:
            throw new Error(`unsupported data location: ${t}`);
        }
      };
    });
    ro = V(() => {
      "use strict";
      Cr();
      nr = async (t) => {
        if (typeof t == "string") if (false) try {
          let { readFile: e } = Gn("node:fs/promises");
          return new Uint8Array(await e(t));
        } catch (e) {
          if (e.code === "ERR_FS_FILE_TOO_LARGE") {
            let { createReadStream: r } = Gn("node:fs"), n = r(t), o = [];
            for await (let i of n) o.push(i);
            return new Uint8Array(Buffer.concat(o));
          }
          throw e;
        }
        else {
          let e = await fetch(t);
          if (!e.ok) throw new Error(`failed to load external data file: ${t}`);
          let r = e.headers.get("Content-Length"), n = r ? parseInt(r, 10) : 0;
          if (n < 1073741824) return new Uint8Array(await e.arrayBuffer());
          {
            if (!e.body) throw new Error(`failed to load external data file: ${t}, no response body.`);
            let o = e.body.getReader(), i;
            try {
              i = new ArrayBuffer(n);
            } catch (u) {
              if (u instanceof RangeError) {
                let d = Math.ceil(n / 65536);
                i = new WebAssembly.Memory({ initial: d, maximum: d }).buffer;
              } else throw u;
            }
            let s = 0;
            for (; ; ) {
              let { done: u, value: d } = await o.read();
              if (u) break;
              let c = d.byteLength;
              new Uint8Array(i, s, c).set(d), s += c;
            }
            return new Uint8Array(i, 0, n);
          }
        }
        else return t instanceof Blob ? new Uint8Array(await t.arrayBuffer()) : t instanceof Uint8Array ? t : new Uint8Array(t);
      };
    });
    nt = V(() => {
      "use strict";
      J();
      Bf = ["V", "I", "W", "E", "F"], Df = (t, e) => {
        console.log(`[${Bf[t]},${(/* @__PURE__ */ new Date()).toISOString()}]${e}`);
      }, Lr = (t, e) => {
        Is = t, Cs = e;
      }, Mf = (t, e) => {
        let r = rr(t), n = rr(Is);
        r >= n && Df(r, typeof e == "function" ? e() : e);
      }, ie = (...t) => {
        Cs && Mf(...t);
      };
    });
    re = V(() => {
      "use strict";
      no = class {
        static calcMatMulShape(e, r) {
          return e[1] !== r[0] ? void 0 : [e[0], r[1]];
        }
      }, ot = class {
        static calcShape(e, r, n = false) {
          let o = e.length, i = r.length;
          if (o === 0) return r;
          if (i === 0) return e;
          let s = Math.max(e.length, r.length), u = new Array(s);
          if (n) {
            if (o < 2 || i < 2) return;
            let d = no.calcMatMulShape([e[o - 2], e[o - 1]], [r[i - 2], r[i - 1]]);
            if (d === void 0) return;
            [u[s - 2], u[s - 1]] = d;
          }
          for (let d = n ? 3 : 1; d <= s; d++) {
            let c = o - d < 0 ? 1 : e[o - d], p = i - d < 0 ? 1 : r[i - d];
            if (c !== p && c > 1 && p > 1) return;
            let m = Math.max(c, p);
            if (c && p) u[s - d] = Math.max(c, p);
            else {
              if (m > 1) return;
              u[s - d] = 0;
            }
          }
          return u;
        }
        static isValidBroadcast(e, r) {
          let n = e.length, o = r.length;
          if (n > o) return false;
          for (let i = 1; i <= n; i++) if (e[n - i] !== 1 && e[n - i] !== r[o - i]) return false;
          return true;
        }
      }, k = class t {
        static size(e) {
          return t.getSizeFromDimensionRange(e, 0, e.length);
        }
        static convertShape(e, r = 4) {
          let n = e.length;
          if (n === 0) return [];
          let o = new Array(n), i = n - 1;
          for (; i >= 0; ) {
            if (e[i] % r === 0) {
              o[i] = e[i] / r;
              break;
            }
            if (r % e[i] !== 0) throw new Error("cannot convert shape");
            o[i] = 1, r /= e[i], i--;
          }
          for (i--; i >= 0; i--) o[i] = e[i];
          return o;
        }
        static sizeFromDimension(e, r) {
          if (r < 0 || r > e.length) throw new Error(`invalid dimension of ${r} for sizeFromDimension as Tensor has ${e.length} dimensions.`);
          return t.getSizeFromDimensionRange(e, r, e.length);
        }
        static sizeToDimension(e, r) {
          if (r < 0 || r > e.length) throw new Error(`invalid dimension of ${r} for sizeToDimension as Tensor has ${e.length} dimensions.`);
          return t.getSizeFromDimensionRange(e, 0, r);
        }
        static getSizeFromDimensionRange(e, r, n) {
          let o = 1;
          for (let i = r; i < n; i++) {
            if (e[i] < 0) throw new Error("cannot get valid size from specified dimension range. Most likely the range contains negative values in them.");
            o *= Number(e[i]);
          }
          return o;
        }
        static computeStrides(e) {
          let r = e.length;
          if (r === 0) return [];
          if (r === 1) return [1];
          let n = new Array(r);
          n[r - 1] = 1, n[r - 2] = e[r - 1];
          for (let o = r - 3; o >= 0; --o) n[o] = n[o + 1] * e[o + 1];
          return n;
        }
        static normalizeAxis(e, r) {
          if (e < -r && e >= r) throw new Error("unsupported axis for this operation.");
          return e < 0 ? e + r : e;
        }
        static normalizeAxes(e, r) {
          return e.map((n) => this.normalizeAxis(n, r ?? e.length));
        }
        static sortBasedOnPerm(e, r) {
          return r ? r.map((n) => e[n]) : e.slice().reverse();
        }
        static padShape(e, r) {
          let n = e.length;
          return e.map((o, i) => o + r[i] + r[i + n]);
        }
        static areEqual(e, r) {
          return e.length !== r.length ? false : e.every((n, o) => n === r[o]);
        }
      }, zt = class t {
        static adjustPoolAttributes(e, r, n, o, i, s) {
          if (!e && n.length !== r.length - 2) throw new Error("length of specified kernel shapes should be 2 less than length of input dimensions");
          if (e) for (let u = 0; u < r.length - 2; u++) u >= n.length ? n.push(r[u + 2]) : n[u] = r[u + 2];
          for (let u = 0; u < n.length; u++) if (u < o.length) {
            if (o[u] < 0) throw new Error("strides should be greater than or equal to 1");
          } else o.push(1);
          for (let u = 0; u < n.length; u++) if (u < i.length) {
            if (i[u] < 0) throw new Error("dilations should be greater than or equal to 1");
          } else i.push(1);
          for (let u = 0; u < n.length * 2; u++) if (u < s.length) {
            if (s[u] < 0) throw new Error("pad should be greater than or equal to 1");
          } else s.push(0);
          for (let u = 0; u < n.length; u++) {
            if (n[u] <= 0) throw new Error("kernel shapes need to be greater than 0");
            if (s[u] >= n[u] || s[u + n.length] >= n[u]) throw new Error("pads should be smaller than kernel");
          }
        }
        static adjustPadsBasedOnAutoPad(e, r, n, o, i, s, u) {
          if (u) {
            if (i.length !== 2 * (e.length - 2)) throw new Error("length of pads should be twice the length of data dimensions");
            if (r.length !== e.length - 2) throw new Error("length of strides should be the length of data dimensions");
            if (o.length !== e.length - 2) throw new Error("length of kernel shapes should be the length of data dimensions");
            for (let d = 0; d < e.length - 2; d++) t.adjustPadAndReturnShape(e[d + (s ? 1 : 2)], r[d], n[d], o[d], i, d, d + e.length - 2, u);
          }
        }
        static computePoolOutputShape(e, r, n, o, i, s, u) {
          if (r.length <= 0) throw new Error("input shape must be of size greater than 0");
          let d = [r[0], r[1]];
          return t.computeShapeHelper(e, r, d, n, o, i, s, u), d;
        }
        static computeConvOutputShape(e, r, n, o, i, s, u) {
          if (e.length <= 0 || r.length <= 0) throw new Error("invalid input tensor dims or invalid filter tensor dims");
          let d = [e[0], r[0]];
          return t.computeShapeHelper(false, e, d, n, o, i, s, u), d;
        }
        static computeShapeHelper(e, r, n, o, i, s, u, d) {
          if (e) for (let c = 0; c < r.length - 2; c++) n.push(1);
          else for (let c = 0; c < r.length - 2; c++) n.push(t.adjustPadAndReturnShape(r[c + 2], o[c], i[c], s[c], u, c, c + r.length - 2, d));
        }
        static adjustPadAndReturnShape(e, r, n, o, i, s, u, d) {
          let c = n * (o - 1) + 1;
          if (d && d !== "NOTSET") switch (d) {
            case "VALID":
              return i[s] = 0, i[u] = 0, Math.floor((e - c) / r + 1);
            case "SAME_LOWER":
            case "SAME_UPPER":
              if (n !== 1) throw new Error("Dilation not supported for SAME_UPPER or SAME_LOWER");
              {
                let m = ((e + r - 1) / r - 1) * r + o - e;
                return i[s] = Math.floor(d === "SAME_LOWER" ? (m + 1) / 2 : m / 2), i[u] = m - i[s], Math.floor((e + m - o) / r + 1);
              }
            default:
              throw new Error("Unsupported AutoPad type");
          }
          else return Math.floor((e + i[s] + i[u] - c) / r + 1);
        }
      }, Wr = class {
        static getShapeOfGemmResult(e, r, n, o, i) {
          if (e.length !== 2 || n.length !== 2) throw new Error("shape need to be of size 2");
          let s, u, d;
          r ? (s = e[1], u = e[0]) : (s = e[0], u = e[1]);
          let c = -1;
          if (o ? (d = n[0], c = 1) : (d = n[1], c = 0), n[c] !== u) throw new Error("dimension mismatch");
          if (s <= 0 || d <= 0 || u <= 0) throw new Error("invalid shape specified");
          if (i && !ot.isValidBroadcast(i, [s, d])) throw new Error("gemm: invalid bias shape for broadcast");
          return [s, d, u];
        }
      }, As = -34028234663852886e22, Es = 34028234663852886e22;
    });
    oo = V(() => {
      "use strict";
      J();
      Gr = (t, e) => new (Wt(e))(t);
    });
    Ds = V(() => {
      "use strict";
      J();
      nt();
      Ps = /* @__PURE__ */ new Map([["float32", 32], ["float16", 16], ["int32", 32], ["uint32", 32], ["int64", 64], ["uint64", 64], ["int8", 8], ["uint8", 8], ["int4", 4], ["uint4", 4]]), ao = (t, e) => {
        if (e === "int32") return t;
        let r = Ps.get(e);
        if (!r) throw new Error(`WebNN backend does not support data type: ${e}`);
        let n = r / 8;
        if (t.byteLength % n !== 0) throw new Error(`Invalid Uint8Array length - must be a multiple of ${n}.`);
        let o = t.byteLength / n, i = new (Wt(e))(t.buffer, t.byteOffset, o);
        switch (e) {
          case "int64":
          case "uint64": {
            let s = new Int32Array(o);
            for (let u = 0; u < o; u++) {
              let d = i[u];
              if (d > 2147483647n || d < -2147483648n) throw new Error("Can not convert int64 data to int32 - value out of range.");
              s[u] = Number(d);
            }
            return new Uint8Array(s.buffer);
          }
          case "int8":
          case "uint8":
          case "uint32": {
            if (e === "uint32" && i.some((u) => u > 2147483647)) throw new Error("Can not convert uint32 data to int32 - value out of range.");
            let s = Int32Array.from(i, Number);
            return new Uint8Array(s.buffer);
          }
          default:
            throw new Error(`Unsupported data conversion from ${e} to 'int32'`);
        }
      }, Os = (t, e) => {
        if (e === "int32") return t;
        if (t.byteLength % 4 !== 0) throw new Error("Invalid Uint8Array length - must be a multiple of 4 (int32).");
        let r = t.byteLength / 4, n = new Int32Array(t.buffer, t.byteOffset, r);
        switch (e) {
          case "int64": {
            let o = BigInt64Array.from(n, BigInt);
            return new Uint8Array(o.buffer);
          }
          case "uint64": {
            if (n.some((i) => i < 0)) throw new Error("Can not convert int32 data to uin64 - negative value found.");
            let o = BigUint64Array.from(n, BigInt);
            return new Uint8Array(o.buffer);
          }
          case "int8": {
            if (n.some((i) => i < -128 || i > 127)) throw new Error("Can not convert int32 data to int8 - value out of range.");
            let o = Int8Array.from(n, Number);
            return new Uint8Array(o.buffer);
          }
          case "uint8": {
            if (n.some((o) => o < 0 || o > 255)) throw new Error("Can not convert int32 data to uint8 - value out of range.");
            return Uint8Array.from(n, Number);
          }
          case "uint32": {
            if (n.some((i) => i < 0)) throw new Error("Can not convert int32 data to uint32 - negative value found.");
            let o = Uint32Array.from(n, Number);
            return new Uint8Array(o.buffer);
          }
          default:
            throw new Error(`Unsupported data conversion from 'int32' to ${e}`);
        }
      }, Rf = 1, ks = () => Rf++, Uf = /* @__PURE__ */ new Map([["int8", "int32"], ["uint8", "int32"], ["uint32", "int32"], ["int64", "int32"]]), zs = (t, e) => {
        let r = Ps.get(t);
        if (!r) throw new Error(`WebNN backend does not support data type: ${t}`);
        return e.length > 0 ? Math.ceil(e.reduce((n, o) => n * o) * r / 8) : 0;
      }, Hr = class {
        constructor(e) {
          this.isDataConverted = false;
          let { sessionId: r, context: n, tensor: o, dataType: i, shape: s, fallbackDataType: u } = e;
          this.sessionId = r, this.mlContext = n, this.mlTensor = o, this.dataType = i, this.tensorShape = s, this.fallbackDataType = u;
        }
        get tensor() {
          return this.mlTensor;
        }
        get type() {
          return this.dataType;
        }
        get fallbackType() {
          return this.fallbackDataType;
        }
        get shape() {
          return this.tensorShape;
        }
        get byteLength() {
          return zs(this.dataType, this.tensorShape);
        }
        destroy() {
          ie("verbose", () => "[WebNN] TensorWrapper.destroy"), this.mlTensor.destroy();
        }
        write(e) {
          this.mlContext.writeTensor(this.mlTensor, e);
        }
        async read(e) {
          if (this.fallbackDataType) {
            let r = await this.mlContext.readTensor(this.mlTensor), n = Os(new Uint8Array(r), this.dataType);
            if (e) {
              (e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength)).set(n);
              return;
            } else return new Uint8Array(n).buffer;
          } else return e ? this.mlContext.readTensor(this.mlTensor, e) : this.mlContext.readTensor(this.mlTensor);
        }
        canReuseTensor(e, r, n) {
          return this.mlContext === e && this.dataType === r && this.tensorShape.length === n.length && this.tensorShape.every((o, i) => o === n[i]);
        }
        setIsDataConverted(e) {
          this.isDataConverted = e;
        }
      }, Fr = class {
        constructor(e, r) {
          this.tensorManager = e;
          this.wrapper = r;
        }
        get tensorWrapper() {
          return this.wrapper;
        }
        releaseTensor() {
          this.tensorWrapper && (this.tensorManager.releaseTensor(this.tensorWrapper), this.wrapper = void 0);
        }
        async ensureTensor(e, r, n, o) {
          let i = this.tensorManager.getMLContext(e), s = this.tensorManager.getMLOpSupportLimits(e), u;
          if (!s?.input.dataTypes.includes(r)) {
            if (u = Uf.get(r), !u || s?.input.dataTypes.includes(u)) throw new Error(`WebNN backend does not support data type: ${r}`);
            ie("verbose", () => `[WebNN] TensorIdTracker.ensureTensor: fallback dataType from ${r} to ${u}`);
          }
          if (this.wrapper) {
            if (this.wrapper.canReuseTensor(i, r, n)) return this.wrapper.tensor;
            if (o) {
              if (this.wrapper.byteLength !== zs(r, n)) throw new Error("Unable to copy data to tensor with different size.");
              this.activeUpload = new Uint8Array(await this.wrapper.read());
            }
            this.tensorManager.releaseTensor(this.wrapper);
          }
          let d = typeof MLTensorUsage > "u" ? void 0 : MLTensorUsage.READ | MLTensorUsage.WRITE;
          return this.wrapper = await this.tensorManager.getCachedTensor(e, r, n, d, true, true, u), o && this.activeUpload && (this.wrapper.write(this.activeUpload), this.activeUpload = void 0), this.wrapper.tensor;
        }
        upload(e) {
          let r = e;
          if (this.wrapper) {
            if (this.wrapper.fallbackType) if (this.wrapper.fallbackType === "int32") r = ao(e, this.wrapper.type), this.wrapper.setIsDataConverted(true);
            else throw new Error(`Unsupported fallback data type: ${this.wrapper.fallbackType}`);
            if (e.byteLength === this.wrapper.byteLength) {
              this.wrapper.write(r);
              return;
            } else ie("verbose", () => "Data size does not match tensor size. Releasing tensor."), this.releaseTensor();
          }
          this.activeUpload ? this.activeUpload.set(r) : this.activeUpload = new Uint8Array(r);
        }
        async download(e) {
          if (this.activeUpload) {
            let r = this.wrapper?.isDataConverted ? Os(this.activeUpload, this.wrapper?.type) : this.activeUpload;
            if (e) {
              e instanceof ArrayBuffer ? new Uint8Array(e).set(r) : new Uint8Array(e.buffer, e.byteOffset, e.byteLength).set(r);
              return;
            } else return r.buffer;
          }
          if (!this.wrapper) throw new Error("Tensor has not been created.");
          return e ? this.wrapper.read(e) : this.wrapper.read();
        }
      }, io = class {
        constructor(e) {
          this.backend = e;
          this.tensorTrackersById = /* @__PURE__ */ new Map();
          this.freeTensors = [];
          this.externalTensors = /* @__PURE__ */ new Set();
        }
        getMLContext(e) {
          let r = this.backend.getMLContext(e);
          if (!r) throw new Error("MLContext not found for session.");
          return r;
        }
        getMLOpSupportLimits(e) {
          return this.backend.getMLOpSupportLimits(e);
        }
        reserveTensorId() {
          let e = ks();
          return this.tensorTrackersById.set(e, new Fr(this)), e;
        }
        releaseTensorId(e) {
          let r = this.tensorTrackersById.get(e);
          r && (this.tensorTrackersById.delete(e), r.tensorWrapper && this.releaseTensor(r.tensorWrapper));
        }
        async ensureTensor(e, r, n, o, i) {
          ie("verbose", () => `[WebNN] TensorManager.ensureTensor {tensorId: ${r}, dataType: ${n}, shape: ${o}, copyOld: ${i}}`);
          let s = this.tensorTrackersById.get(r);
          if (!s) throw new Error("Tensor not found.");
          return s.ensureTensor(e, n, o, i);
        }
        upload(e, r) {
          let n = this.tensorTrackersById.get(e);
          if (!n) throw new Error("Tensor not found.");
          n.upload(r);
        }
        async download(e, r) {
          ie("verbose", () => `[WebNN] TensorManager.download {tensorId: ${e}, dstBuffer: ${r?.byteLength}}`);
          let n = this.tensorTrackersById.get(e);
          if (!n) throw new Error("Tensor not found.");
          return n.download(r);
        }
        releaseTensorsForSession(e) {
          for (let r of this.freeTensors) r.sessionId === e && r.destroy();
          this.freeTensors = this.freeTensors.filter((r) => r.sessionId !== e);
        }
        registerTensor(e, r, n, o) {
          let i = this.getMLContext(e), s = ks(), u = new Hr({ sessionId: e, context: i, tensor: r, dataType: n, shape: o });
          return this.tensorTrackersById.set(s, new Fr(this, u)), this.externalTensors.add(u), s;
        }
        async getCachedTensor(e, r, n, o, i, s, u) {
          let d = this.getMLContext(e);
          for (let [p, m] of this.freeTensors.entries()) if (m.canReuseTensor(d, r, n)) {
            ie("verbose", () => `[WebNN] Reusing tensor {dataType: ${r}, ${u ? `fallbackDataType: ${u},` : ""} shape: ${n}`);
            let g = this.freeTensors.splice(p, 1)[0];
            return g.sessionId = e, g;
          }
          ie("verbose", () => `[WebNN] MLContext.createTensor {dataType: ${r}, ${u ? `fallbackDataType: ${u},` : ""} shape: ${n}}`);
          let c = await d.createTensor({ dataType: u ?? r, shape: n, dimensions: n, usage: o, writable: i, readable: s });
          return new Hr({ sessionId: e, context: d, tensor: c, dataType: r, shape: n, fallbackDataType: u });
        }
        releaseTensor(e) {
          this.externalTensors.has(e) && this.externalTensors.delete(e), this.freeTensors.push(e);
        }
      }, Bs = (...t) => new io(...t);
    });
    Ms = V(() => {
      "use strict";
      J();
      vt();
      oo();
      Ds();
      nt();
      qr = /* @__PURE__ */ new Map([[1, "float32"], [10, "float16"], [6, "int32"], [12, "uint32"], [7, "int64"], [13, "uint64"], [22, "int4"], [21, "uint4"], [3, "int8"], [2, "uint8"], [9, "uint8"]]), Nf = (t, e) => {
        if (t === e) return true;
        if (t === void 0 || e === void 0) return false;
        let r = Object.keys(t).sort(), n = Object.keys(e).sort();
        return r.length === n.length && r.every((o, i) => o === n[i] && t[o] === e[o]);
      }, Kr = class {
        constructor(e) {
          this.tensorManager = Bs(this);
          this.mlContextBySessionId = /* @__PURE__ */ new Map();
          this.sessionIdsByMLContext = /* @__PURE__ */ new Map();
          this.mlContextCache = [];
          this.sessionGraphInputs = /* @__PURE__ */ new Map();
          this.sessionGraphOutputs = /* @__PURE__ */ new Map();
          this.temporaryGraphInputs = [];
          this.temporaryGraphOutputs = [];
          this.temporarySessionTensorIds = /* @__PURE__ */ new Map();
          this.mlOpSupportLimitsBySessionId = /* @__PURE__ */ new Map();
          Lr(e.logLevel, !!e.debug);
        }
        get currentSessionId() {
          if (this.activeSessionId === void 0) throw new Error("No active session");
          return this.activeSessionId;
        }
        onRunStart(e) {
          ie("verbose", () => `[WebNN] onRunStart {sessionId: ${e}}`), this.activeSessionId = e;
        }
        onRunEnd(e) {
          ie("verbose", () => `[WebNN] onRunEnd {sessionId: ${e}}`);
          let r = this.temporarySessionTensorIds.get(e);
          if (r) {
            for (let n of r) ie("verbose", () => `[WebNN] releasing temporary tensor {tensorId: ${n}}`), this.tensorManager.releaseTensorId(n);
            this.temporarySessionTensorIds.delete(e), this.activeSessionId = void 0;
          }
        }
        async createMLContext(e) {
          if (e instanceof GPUDevice) {
            let n = this.mlContextCache.findIndex((o) => o.gpuDevice === e);
            if (n !== -1) return this.mlContextCache[n].mlContext;
            {
              let o = await navigator.ml.createContext(e);
              return this.mlContextCache.push({ gpuDevice: e, mlContext: o }), o;
            }
          } else if (e === void 0) {
            let n = this.mlContextCache.findIndex((o) => o.options === void 0 && o.gpuDevice === void 0);
            if (n !== -1) return this.mlContextCache[n].mlContext;
            {
              let o = await navigator.ml.createContext();
              return this.mlContextCache.push({ mlContext: o }), o;
            }
          }
          let r = this.mlContextCache.findIndex((n) => Nf(n.options, e));
          if (r !== -1) return this.mlContextCache[r].mlContext;
          {
            let n = await navigator.ml.createContext(e);
            return this.mlContextCache.push({ options: e, mlContext: n }), n;
          }
        }
        registerMLContext(e, r) {
          this.mlContextBySessionId.set(e, r);
          let n = this.sessionIdsByMLContext.get(r);
          n || (n = /* @__PURE__ */ new Set(), this.sessionIdsByMLContext.set(r, n)), n.add(e), this.mlOpSupportLimitsBySessionId.has(e) || this.mlOpSupportLimitsBySessionId.set(e, r.opSupportLimits()), this.temporaryGraphInputs.length > 0 && (this.sessionGraphInputs.set(e, this.temporaryGraphInputs), this.temporaryGraphInputs = []), this.temporaryGraphOutputs.length > 0 && (this.sessionGraphOutputs.set(e, this.temporaryGraphOutputs), this.temporaryGraphOutputs = []);
        }
        onReleaseSession(e) {
          this.sessionGraphInputs.delete(e), this.sessionGraphOutputs.delete(e);
          let r = this.mlContextBySessionId.get(e);
          if (!r) return;
          this.tensorManager.releaseTensorsForSession(e), this.mlContextBySessionId.delete(e), this.mlOpSupportLimitsBySessionId.delete(e);
          let n = this.sessionIdsByMLContext.get(r);
          if (n.delete(e), n.size === 0) {
            this.sessionIdsByMLContext.delete(r);
            let o = this.mlContextCache.findIndex((i) => i.mlContext === r);
            o !== -1 && this.mlContextCache.splice(o, 1);
          }
        }
        getMLContext(e) {
          return this.mlContextBySessionId.get(e);
        }
        getMLOpSupportLimits(e) {
          return this.mlOpSupportLimitsBySessionId.get(e);
        }
        reserveTensorId() {
          return this.tensorManager.reserveTensorId();
        }
        releaseTensorId(e) {
          ie("verbose", () => `[WebNN] releaseTensorId {tensorId: ${e}}`), this.tensorManager.releaseTensorId(e);
        }
        async ensureTensor(e, r, n, o, i) {
          let s = qr.get(n);
          if (!s) throw new Error(`Unsupported ONNX data type: ${n}`);
          return this.tensorManager.ensureTensor(e ?? this.currentSessionId, r, s, o, i);
        }
        async createTemporaryTensor(e, r, n) {
          ie("verbose", () => `[WebNN] createTemporaryTensor {onnxDataType: ${r}, shape: ${n}}`);
          let o = qr.get(r);
          if (!o) throw new Error(`Unsupported ONNX data type: ${r}`);
          let i = this.tensorManager.reserveTensorId();
          await this.tensorManager.ensureTensor(e, i, o, n, false);
          let s = this.temporarySessionTensorIds.get(e);
          return s ? s.push(i) : this.temporarySessionTensorIds.set(e, [i]), i;
        }
        uploadTensor(e, r) {
          if (!ye().shouldTransferToMLTensor) throw new Error("Trying to upload to a MLTensor while shouldTransferToMLTensor is false");
          ie("verbose", () => `[WebNN] uploadTensor {tensorId: ${e}, data: ${r.byteLength}}`), this.tensorManager.upload(e, r);
        }
        async downloadTensor(e, r) {
          return this.tensorManager.download(e, r);
        }
        createMLTensorDownloader(e, r) {
          return async () => {
            let n = await this.tensorManager.download(e);
            return Gr(n, r);
          };
        }
        registerMLTensor(e, r, n, o) {
          let i = qr.get(n);
          if (!i) throw new Error(`Unsupported ONNX data type: ${n}`);
          let s = this.tensorManager.registerTensor(e, r, i, o);
          return ie("verbose", () => `[WebNN] registerMLTensor {tensor: ${r}, dataType: ${i}, dimensions: ${o}} -> {tensorId: ${s}}`), s;
        }
        registerMLConstant(e, r, n, o, i, s, u = false) {
          if (!s) throw new Error("External mounted files are not available.");
          let d = e;
          e.startsWith("./") && (d = e.substring(2));
          let c = s.get(d);
          if (!c) throw new Error(`File with name ${d} not found in preloaded files.`);
          if (r + n > c.byteLength) throw new Error("Out of bounds: data offset and length exceed the external file data size.");
          let p = c.slice(r, r + n).buffer, m;
          switch (i.dataType) {
            case "float32":
              m = new Float32Array(p);
              break;
            case "float16":
              m = typeof Float16Array < "u" ? new Float16Array(p) : new Uint16Array(p);
              break;
            case "int32":
              m = new Int32Array(p);
              break;
            case "uint32":
              m = new Uint32Array(p);
              break;
            case "int64":
              if (u) {
                let g = ao(new Uint8Array(p), "int64");
                m = new Int32Array(g.buffer), i.dataType = "int32";
              } else m = new BigInt64Array(p);
              break;
            case "uint64":
              m = new BigUint64Array(p);
              break;
            case "int8":
              m = new Int8Array(p);
              break;
            case "int4":
            case "uint4":
            case "uint8":
              m = new Uint8Array(p);
              break;
            default:
              throw new Error(`Unsupported data type: ${i.dataType} in creating WebNN Constant from external data.`);
          }
          return ie("verbose", () => `[WebNN] registerMLConstant {dataType: ${i.dataType}, shape: ${i.shape}}} ${u ? "(Note: it was int64 data type and registered to int32 as workaround)" : ""}`), o.constant(i, m);
        }
        registerGraphInput(e) {
          this.temporaryGraphInputs.push(e);
        }
        registerGraphOutput(e) {
          this.temporaryGraphOutputs.push(e);
        }
        isGraphInput(e, r) {
          let n = this.sessionGraphInputs.get(e);
          return n ? n.includes(r) : false;
        }
        isGraphOutput(e, r) {
          let n = this.sessionGraphOutputs.get(e);
          return n ? n.includes(r) : false;
        }
        isGraphInputOutputTypeSupported(e, r, n = true) {
          let o = qr.get($t(r)), i = this.mlOpSupportLimitsBySessionId.get(e);
          return typeof o > "u" ? false : n ? !!i?.input.dataTypes.includes(o) : !!i?.output.dataTypes.includes(o);
        }
        flush() {
        }
      };
    });
    jr = V(() => {
      "use strict";
    });
    Ls = V(() => {
      "use strict";
      nt();
      jr();
      Rs = /* @__PURE__ */ new Map([[64, 250], [128, 200], [256, 200], [512, 200], [2048, 230], [4096, 200], [8192, 50], [16384, 50], [32768, 50], [65536, 50], [131072, 50], [262144, 50], [524288, 50], [1048576, 50], [2097152, 30], [4194304, 20], [8388608, 10], [12582912, 10], [16777216, 10], [26214400, 15], [33554432, 22], [44236800, 2], [58982400, 6], [67108864, 6], [134217728, 6], [167772160, 6]]), so = [], uo = (t) => Math.ceil(Number(t) / 16) * 16, Vf = (t) => {
        for (let e = 0; e < so.length; e++) {
          let r = so[e];
          if (t <= r) return r;
        }
        return Math.ceil(t / 16) * 16;
      }, Lf = 1, Us = () => Lf++, co = async (t, e, r, n) => {
        let o = uo(r), i = t.device.createBuffer({ size: o, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        try {
          let s = t.getCommandEncoder();
          t.endComputePass(), s.copyBufferToBuffer(e, 0, i, 0, o), t.flush(), await i.mapAsync(GPUMapMode.READ);
          let u = i.getMappedRange();
          if (n) {
            let d = n();
            return d.set(new Uint8Array(u, 0, r)), d;
          } else return new Uint8Array(u.slice(0, r));
        } finally {
          i.destroy();
        }
      }, lo = class {
        constructor(e) {
          this.backend = e;
          this.storageCache = /* @__PURE__ */ new Map(), this.freeBuffers = /* @__PURE__ */ new Map(), this.freeUniformBuffers = /* @__PURE__ */ new Map(), this.buffersPending = [], this.capturedPendingBuffers = /* @__PURE__ */ new Map();
          for (let [r] of Rs) so.push(r), this.freeBuffers.set(r, []), this.freeUniformBuffers.set(r, []);
          this.sessionCount = 0;
        }
        upload(e, r) {
          let n = r.buffer, o = r.byteOffset, i = r.byteLength, s = uo(i), u = this.storageCache.get(e);
          if (!u) throw new Error("gpu data for uploading does not exist");
          if (Number(u.originalSize) !== i) throw new Error(`inconsistent data size. gpu data size=${u.originalSize}, data size=${i}`);
          let d = this.backend.device.createBuffer({ mappedAtCreation: true, size: s, usage: GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_SRC }), c = d.getMappedRange();
          new Uint8Array(c).set(new Uint8Array(n, o, i)), d.unmap();
          let p = this.backend.device.createCommandEncoder();
          p.copyBufferToBuffer(d, 0, u.gpuData.buffer, 0, s), this.backend.device.queue.submit([p.finish()]), d.destroy(), ie("verbose", () => `[WebGPU] GpuDataManager.upload(id=${e})`);
        }
        memcpy(e, r) {
          let n = this.storageCache.get(e);
          if (!n) throw new Error("source gpu data for memcpy does not exist");
          let o = this.storageCache.get(r);
          if (!o) throw new Error("destination gpu data for memcpy does not exist");
          if (n.originalSize !== o.originalSize) throw new Error("inconsistent source and destination gpu data size");
          let i = uo(n.originalSize), s = this.backend.getCommandEncoder();
          this.backend.endComputePass(), s.copyBufferToBuffer(n.gpuData.buffer, 0, o.gpuData.buffer, 0, i);
        }
        registerExternalBuffer(e, r, n) {
          let o;
          if (n) {
            if (o = n[0], e === n[1]) return ie("verbose", () => `[WebGPU] GpuDataManager.registerExternalBuffer(size=${r}) => id=${o}, buffer is the same, skip.`), o;
            if (this.backend.capturedCommandList.has(this.backend.currentSessionId)) throw new Error(`Registering a different external buffer under graph capture mode is not supported yet.
             Please use the previous external buffer!`);
          } else o = Us();
          return this.storageCache.set(o, { gpuData: { id: o, type: 0, buffer: e }, originalSize: r }), ie("verbose", () => `[WebGPU] GpuDataManager.registerExternalBuffer(size=${r}) => id=${o}, registered.`), o;
        }
        unregisterExternalBuffer(e) {
          e !== void 0 && (this.storageCache.delete(e), ie("verbose", () => `[WebGPU] GpuDataManager.unregisterExternalBuffer() => id=${e}`));
        }
        create(e, r = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST) {
          let n = Vf(e), o, i = (r & GPUBufferUsage.STORAGE) === GPUBufferUsage.STORAGE, s = (r & GPUBufferUsage.UNIFORM) === GPUBufferUsage.UNIFORM;
          if (i || s) {
            let c = (i ? this.freeBuffers : this.freeUniformBuffers).get(n);
            c ? c.length > 0 ? o = c.pop() : o = this.backend.device.createBuffer({ size: n, usage: r }) : o = this.backend.device.createBuffer({ size: n, usage: r });
          } else o = this.backend.device.createBuffer({ size: n, usage: r });
          let u = { id: Us(), type: 0, buffer: o };
          return this.storageCache.set(u.id, { gpuData: u, originalSize: Number(e) }), ie("verbose", () => `[WebGPU] GpuDataManager.create(size=${e}) => id=${u.id}`), u;
        }
        get(e) {
          return this.storageCache.get(e)?.gpuData;
        }
        release(e) {
          let r = typeof e == "bigint" ? Number(e) : e, n = this.storageCache.get(r);
          if (!n) {
            if (this.storageCache.size === 0) return 0;
            throw new Error("releasing data does not exist");
          }
          return ie("verbose", () => `[WebGPU] GpuDataManager.release(id=${r}), gpuDataId=${n.gpuData.id}`), this.storageCache.delete(r), this.buffersPending.push(n.gpuData.buffer), n.originalSize;
        }
        async download(e, r) {
          let n = this.storageCache.get(Number(e));
          if (!n) throw new Error("data does not exist");
          await co(this.backend, n.gpuData.buffer, n.originalSize, r);
        }
        refreshPendingBuffers() {
          if (this.buffersPending.length !== 0) if (this.backend.sessionStatus === "default") {
            for (let e of this.buffersPending) {
              let r = Rs.get(e.size);
              if ((e.usage & GPUBufferUsage.STORAGE) === GPUBufferUsage.STORAGE) {
                let n = this.freeBuffers.get(e.size) || [];
                r === void 0 || n.length >= r ? e.destroy() : n.push(e);
              } else if ((e.usage & GPUBufferUsage.UNIFORM) === GPUBufferUsage.UNIFORM) {
                let n = this.freeUniformBuffers.get(e.size) || [];
                r === void 0 || n.length >= r ? e.destroy() : n.push(e);
              } else e.destroy();
            }
            this.buffersPending = [];
          } else {
            let e = this.capturedPendingBuffers.get(this.backend.currentSessionId);
            e || (e = [], this.capturedPendingBuffers.set(this.backend.currentSessionId, e));
            for (let r of this.buffersPending) e.push(r);
            this.buffersPending = [];
          }
        }
        dispose() {
          this.freeBuffers.forEach((e) => {
            e.forEach((r) => {
              r.destroy();
            });
          }), this.freeUniformBuffers.forEach((e) => {
            e.forEach((r) => {
              r.destroy();
            });
          }), this.storageCache.forEach((e) => {
            e.gpuData.buffer.destroy();
          }), this.capturedPendingBuffers.forEach((e) => {
            e.forEach((r) => {
              r.destroy();
            });
          }), this.storageCache = /* @__PURE__ */ new Map(), this.freeBuffers = /* @__PURE__ */ new Map(), this.freeUniformBuffers = /* @__PURE__ */ new Map(), this.capturedPendingBuffers = /* @__PURE__ */ new Map();
        }
        onCreateSession() {
          this.sessionCount += 1;
        }
        onReleaseSession(e) {
          let r = this.capturedPendingBuffers.get(e);
          r && (r.forEach((n) => {
            n.destroy();
          }), this.capturedPendingBuffers.delete(e)), this.sessionCount -= 1, this.sessionCount === 0 && (ie("warning", () => "[WebGPU] Clearing webgpu buffer cache"), this.storageCache.forEach((n) => {
            n.gpuData.buffer.destroy();
          }), this.storageCache = /* @__PURE__ */ new Map());
        }
      }, Vs = (...t) => new lo(...t);
    });
    Ce = V(() => {
      "use strict";
      po = class {
        constructor(e) {
          Object.assign(this, e);
        }
        get cacheKey() {
          return this.key || (this.key = Object.getOwnPropertyNames(this).sort().map((e) => `${this[e]}`).join(";")), this.key;
        }
      }, ee = (t) => new po(t);
    });
    oe = V(() => {
      "use strict";
      J();
      re();
      Bt = 64, fo = (t, e) => {
        if (e === 3) throw new Error("vec3 has same alignment as vec4, use vec4 instead");
        switch (Number(t)) {
          case 10:
            return e > 1 ? `vec${e}<f16>` : "f16";
          case 1:
            return e > 1 ? `vec${e}<f32>` : "f32";
          case 6:
            return e > 1 ? `vec${e}<i32>` : "i32";
          case 12:
            return e > 1 ? `vec${e}<u32>` : "u32";
          case 7:
            if (e > 1) throw new Error("currently not supported vecX of uint64 yet");
            return ["vec2<u32>", "i32"];
          case 13:
            if (e > 1) throw new Error("currently not supported vecX of uint64 yet");
            return ["vec2<u32>", "u32"];
          case 9:
            if (e !== 4) throw new Error("bool must be vec4");
            return ["u32", "vec4<bool>"];
          case 22:
            return "i32";
          case 21:
            return "u32";
          default:
            throw new Error(`Unknown data type: ${t}`);
        }
      }, we = (t, e = 1) => {
        let r = fo(t, e);
        return typeof r == "string" ? r : r[0];
      }, ze = (t, e = 1) => {
        let r = fo(t, e);
        return typeof r == "string" ? r : r[1];
      }, W = (...t) => {
        let e = [];
        return t.forEach((r) => {
          r.length !== 0 && e.push({ type: 12, data: r }, { type: 12, data: k.computeStrides(r) });
        }), e;
      }, fe = (t) => t % 4 === 0 ? 4 : t % 2 === 0 ? 2 : 1, ho = (t = "f32", e, r = "0") => !e || e === 1 ? `${t}(${r})` : `vec${e}<${t}>(${r})`, Dt = (t, e, r) => t === "f32" ? r : e === 1 ? `f32(${r})` : `vec${e}<f32>(${r})`, Ze = (t, e) => e === 4 ? `(${t}.x + ${t}.y + ${t}.z + ${t}.w)` : e === 2 ? `(${t}.x + ${t}.y)` : e === 3 ? `(${t}.x + ${t}.y + ${t}.z)` : t, j = (t, e, r, n) => t.startsWith("uniforms.") && r > 4 ? typeof e == "string" ? n === "f16" ? `${t}[(${e}) / 8][(${e}) % 8 / 4][(${e}) % 8 % 4]` : `${t}[(${e}) / 4][(${e}) % 4]` : n === "f16" ? `${t}[${Math.floor(e / 8)}][${Math.floor(e % 8 / 4)}][${e % 8 % 4}]` : `${t}[${Math.floor(e / 4)}][${e % 4}]` : r > 1 ? `${t}[${e}]` : t, Zr = (t, e, r, n, o) => {
        let i = typeof r == "number", s = i ? r : r.length, u = [...new Array(s).keys()], d = s < 2 ? "u32" : s <= 4 ? `vec${s}<u32>` : `array<u32, ${s}>`, c = fo(e, o), p = typeof c == "string" ? c : c[1], m = typeof c == "string" ? c : c[0], g = { indices: d, value: p, storage: m, tensor: e }, y = (M) => typeof M == "string" ? M : `${M}u`, b = { offsetToIndices: false, indicesToOffset: false, broadcastedIndicesToOffset: false, set: false, setByIndices: false, get: false, getByIndices: false }, _ = i ? "uniforms." : "", T = `${_}${t}_shape`, x = `${_}${t}_strides`, $ = "";
        for (let M = 0; M < s - 1; M++) $ += `
    let dim${M} = current / ${j(x, M, s)};
    let rest${M} = current % ${j(x, M, s)};
    indices[${M}] = dim${M};
    current = rest${M};
    `;
        $ += `indices[${s - 1}] = current;`;
        let S = s < 2 ? "" : `
  fn o2i_${t}(offset: u32) -> ${g.indices} {
    var indices: ${g.indices};
    var current = offset;
    ${$}
    return indices;
  }`, I = (M) => (b.offsetToIndices = true, s < 2 ? M : `o2i_${t}(${M})`), E = [];
        if (s >= 2) for (let M = s - 1; M >= 0; M--) E.push(`${j(x, M, s)} * (indices[${M}])`);
        let A = s < 2 ? "" : `
  fn i2o_${t}(indices: ${g.indices}) -> u32 {
    return ${E.join("+")};
  }`, z = (M) => (b.indicesToOffset = true, s < 2 ? M : `i2o_${t}(${M})`), v = (...M) => s === 0 ? "0u" : `${g.indices}(${M.map(y).join(",")})`, R = (M, G) => s < 2 ? `${M}` : `${j(M, G, s)}`, N = (M, G, be) => s < 2 ? `${M}=${be};` : `${j(M, G, s)}=${be};`, F = {}, q = (M, G) => {
          b.broadcastedIndicesToOffset = true;
          let be = `${G.name}broadcastedIndicesTo${t}Offset`;
          if (be in F) return `${be}(${M})`;
          let Ee = [];
          for (let $e = s - 1; $e >= 0; $e--) {
            let Pe = G.indicesGet("outputIndices", $e + G.rank - s);
            Ee.push(`${R(x, $e)} * (${Pe} % ${R(T, $e)})`);
          }
          return F[be] = `fn ${be}(outputIndices: ${G.type.indices}) -> u32 {
             return ${Ee.length > 0 ? Ee.join("+") : "0u"};
           }`, `${be}(${M})`;
        }, X = (M, G) => (() => {
          if (g.storage === g.value) return `${t}[${M}]=${G};`;
          if (g.storage === "vec2<u32>" && g.value === "i32") return `${t}[${M}]=vec2<u32>(u32(${G}), select(0u, 0xFFFFFFFFu, ${G} < 0));`;
          if (g.storage === "vec2<u32>" && g.value === "u32") return `${t}[${M}]=vec2<u32>(u32(${G}), 0u);`;
          if (g.storage === "u32" && g.value === "vec4<bool>") return `${t}[${M}]=dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(${G}));`;
          throw new Error(`not supported combination of storage type ${g.storage} and value type ${g.value} yet`);
        })(), B = (M) => (() => {
          if (g.storage === g.value) return `${t}[${M}]`;
          if (g.storage === "vec2<u32>" && g.value === "i32") return `i32(${t}[${M}].x)`;
          if (g.storage === "vec2<u32>" && g.value === "u32") return `u32(${t}[${M}].x)`;
          if (g.storage === "u32" && g.value === "vec4<bool>") return `vec4<bool>(bool(${t}[${M}] & 0xFFu), bool(${t}[${M}] & 0xFF00u), bool(${t}[${M}] & 0xFF0000u), bool(${t}[${M}] & 0xFF000000u))`;
          throw new Error(`not supported combination of storage type ${g.storage} and value type ${g.value} yet`);
        })(), L = s < 2 ? "" : `
  fn get_${t}ByIndices(indices: ${g.indices}) -> ${p} {
    return ${B(`i2o_${t}(indices)`)};
  }`, Q = s < 2 ? "" : (() => {
          let M = u.map((be) => `d${be}: u32`).join(", "), G = u.map((be) => `d${be}`).join(", ");
          return `
  fn get_${t}(${M}) -> ${p} {
    return get_${t}ByIndices(${v(G)});
  }`;
        })(), Y = (...M) => {
          if (M.length !== s) throw new Error(`indices length must be ${s}`);
          let G = M.map(y).join(",");
          return s === 0 ? B("0u") : s === 1 ? B(G[0]) : (b.get = true, b.getByIndices = true, b.indicesToOffset = true, `get_${t}(${G})`);
        }, Z = (M) => s < 2 ? B(M) : (b.getByIndices = true, b.indicesToOffset = true, `get_${t}ByIndices(${M})`), te = s < 2 ? "" : `
  fn set_${t}ByIndices(indices: ${g.indices}, value: ${p}) {
    ${X(`i2o_${t}(indices)`, "value")}
  }`, ae = s < 2 ? "" : (() => {
          let M = u.map((be) => `d${be}: u32`).join(", "), G = u.map((be) => `d${be}`).join(", ");
          return `
  fn set_${t}(${M}, value: ${p}) {
    set_${t}ByIndices(${v(G)}, value);
  }`;
        })();
        return { impl: () => {
          let M = [], G = false;
          return b.offsetToIndices && (M.push(S), G = true), b.indicesToOffset && (M.push(A), G = true), b.broadcastedIndicesToOffset && (Object.values(F).forEach((be) => M.push(be)), G = true), b.set && (M.push(ae), G = true), b.setByIndices && (M.push(te), G = true), b.get && (M.push(Q), G = true), b.getByIndices && (M.push(L), G = true), !i && G && M.unshift(`const ${T} = ${g.indices}(${r.join(",")});`, `const ${x} = ${g.indices}(${k.computeStrides(r).join(",")});`), M.join(`
`);
        }, type: g, offsetToIndices: I, indicesToOffset: z, broadcastedIndicesToOffset: q, indices: v, indicesGet: R, indicesSet: N, set: (...M) => {
          if (M.length !== s + 1) throw new Error(`indices length must be ${s}`);
          let G = M[s];
          if (typeof G != "string") throw new Error("value must be string");
          let be = M.slice(0, s).map(y).join(",");
          return s === 0 ? X("0u", G) : s === 1 ? X(be[0], G) : (b.set = true, b.setByIndices = true, b.indicesToOffset = true, `set_${t}(${be}, ${G})`);
        }, setByOffset: X, setByIndices: (M, G) => s < 2 ? X(M, G) : (b.setByIndices = true, b.indicesToOffset = true, `set_${t}ByIndices(${M}, ${G});`), get: Y, getByOffset: B, getByIndices: Z, usage: n, name: t, strides: x, shape: T, rank: s };
      }, O = (t, e, r, n = 1) => Zr(t, e, r, "input", n), U = (t, e, r, n = 1) => Zr(t, e, r, "output", n), Ws = (t, e, r) => Zr(t, e, r, "atomicOutput", 1), Qr = (t, e, r, n = 1) => Zr(t, e, r, "internal", n), mo = class {
        constructor(e, r) {
          this.normalizedDispatchGroup = e;
          this.limits = r;
          this.internalVariables = [];
          this.variables = [];
          this.uniforms = [];
          this.variableIndex = 0;
        }
        guardAgainstOutOfBoundsWorkgroupSizes(e) {
          return `if (global_idx >= ${typeof e == "number" ? `${e}u` : e}) { return; }`;
        }
        mainStart(e = Bt) {
          let r = typeof e == "number" ? e : e[0], n = typeof e == "number" ? 1 : e[1], o = typeof e == "number" ? 1 : e[2];
          if (r > this.limits.maxComputeWorkgroupSizeX || n > this.limits.maxComputeWorkgroupSizeY || o > this.limits.maxComputeWorkgroupSizeZ) throw new Error(`workgroup size [${r}, ${n}, ${o}] exceeds the maximum workgroup size [${this.limits.maxComputeWorkgroupSizeX}, ${this.limits.maxComputeWorkgroupSizeY}, ${this.limits.maxComputeWorkgroupSizeZ}].`);
          if (r * n * o > this.limits.maxComputeInvocationsPerWorkgroup) throw new Error(`workgroup size [${r}, ${n}, ${o}] exceeds the maximum workgroup invocations ${this.limits.maxComputeInvocationsPerWorkgroup}.`);
          let i = this.normalizedDispatchGroup[1] === 1 && this.normalizedDispatchGroup[2] === 1, s = i ? `@builtin(global_invocation_id) global_id : vec3<u32>,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(local_invocation_id) local_id : vec3<u32>` : `@builtin(global_invocation_id) global_id : vec3<u32>,
                                             @builtin(local_invocation_id) local_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(num_workgroups) num_workgroups : vec3<u32>`, u = i ? `let global_idx = global_id.x;
         let workgroup_index = workgroup_id.x;` : `let workgroup_index = workgroup_id.z * num_workgroups[0] * num_workgroups[1] +
             workgroup_id.y * num_workgroups[0] + workgroup_id.x;
         let global_idx = workgroup_index * ${r * n * o}u + local_idx;`;
          return `@compute @workgroup_size(${r}, ${n}, ${o})
  fn main(${s}) {
    ${u}
  `;
        }
        appendVariableUniforms(e) {
          e.rank !== 0 && (e.shape.startsWith("uniforms.") && this.uniforms.push({ name: e.shape.replace("uniforms.", ""), type: "u32", length: e.rank }), e.strides.startsWith("uniforms.") && this.uniforms.push({ name: e.strides.replace("uniforms.", ""), type: "u32", length: e.rank }));
        }
        declareVariable(e, r) {
          if (e.usage === "internal") throw new Error("cannot use internal variable with declareVariable(). use registerInternalVariables() instead.");
          this.variables.push(e), this.appendVariableUniforms(e);
          let n = e.usage === "input" ? "read" : "read_write", o = e.usage === "atomicOutput" ? "atomic<i32>" : e.type.storage;
          return `@group(0) @binding(${r}) var<storage, ${n}> ${e.name}: array<${o}>;`;
        }
        declareVariables(...e) {
          return e.map((r) => this.declareVariable(r, this.variableIndex++)).join(`
`);
        }
        registerInternalVariable(e) {
          if (e.usage !== "internal") throw new Error("cannot use input or output variable with registerInternalVariable(). use declareVariables() instead.");
          this.internalVariables.push(e), this.appendVariableUniforms(e);
        }
        registerInternalVariables(...e) {
          return e.forEach((r) => this.registerInternalVariable(r)), this;
        }
        registerUniform(e, r, n = 1) {
          return this.uniforms.push({ name: e, type: r, length: n }), this;
        }
        registerUniforms(e) {
          return this.uniforms = this.uniforms.concat(e), this;
        }
        uniformDeclaration() {
          if (this.uniforms.length === 0) return "";
          let e = [];
          for (let { name: r, type: n, length: o } of this.uniforms) if (o && o > 4) n === "f16" ? e.push(`@align(16) ${r}:array<mat2x4<${n}>, ${Math.ceil(o / 8)}>`) : e.push(`${r}:array<vec4<${n}>, ${Math.ceil(o / 4)}>`);
          else {
            let i = o == null || o === 1 ? n : `vec${o}<${n}>`;
            e.push(`${r}:${i}`);
          }
          return `
      struct Uniforms { ${e.join(", ")} };
      @group(0) @binding(${this.variableIndex}) var<uniform> uniforms: Uniforms;`;
        }
        get additionalImplementations() {
          return this.uniformDeclaration() + this.variables.map((e) => e.impl()).join(`
`) + this.internalVariables.map((e) => e.impl()).join(`
`);
        }
        get variablesInfo() {
          if (this.uniforms.length === 0) return;
          let e = (r) => [12, 10, 1, 6][["u32", "f16", "f32", "i32"].indexOf(r)];
          return this.uniforms.map((r) => [e(r.type), r.length ?? 1]);
        }
      }, Gs = (t, e) => new mo(t, e);
    });
    pt = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Wf = (t, e) => {
        if (!t || t.length !== 1) throw new Error("Transpose requires 1 input.");
        if (e.length !== 0 && e.length !== t[0].dims.length) throw new Error(`perm size ${e.length} does not match input rank ${t[0].dims.length}`);
      }, Hs = (t, e) => e.length !== 0 ? e : [...new Array(t).keys()].reverse(), Gf = (t, e) => k.sortBasedOnPerm(t, Hs(t.length, e)), Hf = (t, e, r, n) => {
        let o = `fn perm(i: ${n.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`;
        for (let i = 0; i < e; ++i) o += `a[${t[i]}]=i[${i}];`;
        return o += "return a;}";
      }, Ff = (t, e) => {
        let r = [], n = [];
        for (let o = 0; o < t.length; ++o) t[o] !== 1 && r.push(t[o]), t[e[o]] !== 1 && n.push(e[o]);
        return { newShape: r, newPerm: n };
      }, qf = (t, e) => {
        let r = 0;
        for (let n = 0; n < t.length; ++n) if (e[t[n]] !== 1) {
          if (t[n] < r) return false;
          r = t[n];
        }
        return true;
      }, Be = (t, e) => {
        let r = t.dataType, n = t.dims.length, o = Hs(n, e), i = Gf(t.dims, o), s = t.dims, u = i, d = n < 2 || qf(o, t.dims), c;
        if (d) return c = (_) => {
          let T = O("input", r, s, 4), x = U("output", r, u, 4);
          return `
  ${_.registerUniform("output_size", "u32").declareVariables(T, x)}
  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    output[global_idx] = input[global_idx];
  }`;
        }, { name: "TransposeCopy", shaderCache: { inputDependencies: ["type"] }, getRunData: () => {
          let _ = k.size(i);
          return { outputs: [{ dims: i, dataType: t.dataType }], dispatchGroup: { x: Math.ceil(_ / 64 / 4) }, programUniforms: [{ type: 12, data: Math.ceil(_ / 4) }] };
        }, getShaderSource: c };
        let { newShape: p, newPerm: m } = Ff(t.dims, o), g = k.areEqual(m, [2, 3, 1]), y = k.areEqual(m, [3, 1, 2]);
        if (p.length === 2 || g || y) {
          s = g ? [p[0], p[1] * p[2]] : y ? [p[0] * p[1], p[2]] : p, u = [s[1], s[0]];
          let _ = 16;
          return c = (T) => {
            let x = O("a", r, s.length), $ = U("output", r, u.length);
            return `
  ${T.registerUniform("output_size", "u32").declareVariables(x, $)}
  var<workgroup> tile : array<array<${$.type.value}, ${_ + 1}>, ${_}>;
  ${T.mainStart([_, _, 1])}
    let stride = (uniforms.output_shape[1] - 1) / ${_} + 1;
    let workgroup_id_x = workgroup_index % stride;
    let workgroup_id_y = workgroup_index / stride;
    let input_col = workgroup_id_y * ${_}u + local_id.x;
    let input_row = workgroup_id_x * ${_}u + local_id.y;
    if (input_row < uniforms.a_shape[0] && input_col < uniforms.a_shape[1]) {
      tile[local_id.y][local_id.x] = ${x.getByIndices(`${x.type.indices}(input_row, input_col)`)};
    }
    workgroupBarrier();

    let output_col = workgroup_id_x * ${_}u + local_id.x;
    let output_row = workgroup_id_y * ${_}u + local_id.y;
    if (output_row < uniforms.output_shape[0] && output_col < uniforms.output_shape[1]) {
      ${$.setByIndices(`${$.type.indices}(output_row, output_col)`, "tile[local_id.x][local_id.y]")}
    }
  }`;
          }, { name: "TransposeShared", shaderCache: { inputDependencies: ["type"] }, getRunData: () => {
            let T = k.size(i);
            return { outputs: [{ dims: i, dataType: t.dataType }], dispatchGroup: { x: Math.ceil(u[1] / _), y: Math.ceil(u[0] / _) }, programUniforms: [{ type: 12, data: T }, ...W(s, u)] };
          }, getShaderSource: c };
        }
        return c = (_) => {
          let T = O("a", r, s.length), x = U("output", r, u.length);
          return `
  ${_.registerUniform("output_size", "u32").declareVariables(T, x)}

  ${Hf(o, n, T, x)}

  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${x.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${x.setByOffset("global_idx", T.getByIndices("aIndices"))}
  }`;
        }, { name: "Transpose", shaderCache: { hint: `${e}`, inputDependencies: ["rank"] }, getRunData: () => {
          let _ = k.size(i);
          return { outputs: [{ dims: i, dataType: t.dataType }], dispatchGroup: { x: Math.ceil(_ / 64) }, programUniforms: [{ type: 12, data: _ }, ...W(s, u)] };
        }, getShaderSource: c };
      }, Fs = (t, e) => {
        Wf(t.inputs, e.perm), t.compute(Be(t.inputs[0], e.perm));
      }, qs = (t) => ee({ perm: t.perm });
    });
    nu = V(() => {
      "use strict";
      J();
      re();
      oe();
      Yr();
      pt();
      Kf = { max: "select(bestValue, candidate, candidate > bestValue)", min: "select(bestValue, candidate, candidate < bestValue)", mean: "bestValue + candidate", sum: "bestValue + candidate", prod: "bestValue * candidate", sumSquare: "bestValue + candidate * candidate", logSumExp: "bestValue + exp(candidate)", l1: "bestValue + abs(candidate)", l2: "bestValue + candidate * candidate", logSum: "bestValue + candidate" }, jf = { max: "select(bestValue, candidate, candidate > bestValue)", min: "select(bestValue, candidate, candidate < bestValue)", mean: "bestValue + candidate", sum: "bestValue + candidate", prod: "bestValue * candidate", sumSquare: "bestValue + candidate", logSumExp: "bestValue + candidate", l1: "bestValue + candidate", l2: "bestValue + candidate", logSum: "bestValue + candidate" }, Zf = { max: "_A[offset]", min: "_A[offset]", mean: "0", sum: "0", prod: "1", sumSquare: "0", logSumExp: "0", l1: "0", l2: "0", logSum: "0" }, Qf = { max: "bestValue", min: "bestValue", sum: "bestValue", prod: "bestValue", sumSquare: "bestValue", logSumExp: "log(bestValue)", l1: "bestValue", l2: "sqrt(bestValue)", logSum: "log(bestValue)" }, Yf = (t, e) => {
        let r = [];
        for (let n = e - t; n < e; ++n) r.push(n);
        return r;
      }, Xf = (t, e) => {
        let r = [], n = t.length;
        for (let i = 0; i < n; i++) e.indexOf(i) === -1 && r.push(t[i]);
        let o = e.map((i) => t[i]);
        return [r, o];
      }, Jf = (t, e) => {
        let r = t.length + e.length, n = [], o = 0;
        for (let i = 0; i < r; i++) e.indexOf(i) === -1 ? n.push(t[o++]) : n.push(1);
        return n;
      }, eh = (t, e) => {
        for (let r = 0; r < t.length; ++r) if (t[t.length - r - 1] !== e - 1 - r) return false;
        return true;
      }, th = (t, e) => {
        let r = [];
        if (!eh(t, e)) {
          for (let n = 0; n < e; ++n) t.indexOf(n) === -1 && r.push(n);
          t.forEach((n) => r.push(n));
        }
        return r;
      }, rh = (t, e, r, n, o, i, s) => {
        let u = r[0].dims, d = k.size(i), c = k.size(s), p = O("_A", r[0].dataType, u), m = U("output", o, i), g = 64;
        d === 1 && (g = 256);
        let y = `
          var<workgroup> aBestValues : array<f32, ${g}>;
       `, b = (_) => `
        ${_.registerUniform("reduceSize", "u32").declareVariables(p, m)}
        ${y}
        fn DIV_CEIL(a : u32, b : u32) -> u32 {
          return ((a - 1u) / b + 1u);
         }
         ${_.mainStart(g)}

          let outputIndex = global_idx / ${g};
          let offset = outputIndex * uniforms.reduceSize;

          var bestValue = f32(${Zf[n]});
          let Length = uniforms.reduceSize;
          for (var k = local_idx; k < Length; k = k + ${g}) {
           let candidate = f32(${p.getByOffset("offset + k")});
           bestValue = ${Kf[n]};
          }
          aBestValues[local_idx] = bestValue;
          workgroupBarrier();

         var reduceSize = min(Length, ${g}u);
         for (var currentSize = reduceSize / 2u; reduceSize > 1u;
             currentSize = reduceSize / 2u) {
           let interval = DIV_CEIL(reduceSize, 2u);
           if (local_idx < currentSize) {
            let candidate = aBestValues[local_idx + interval];
            bestValue = ${jf[n]};
            aBestValues[local_idx] = bestValue;
           }
           reduceSize = interval;
           workgroupBarrier();
         }

         if (local_idx == 0u) {
          ${m.setByOffset("outputIndex", `${n === "mean" ? `${m.type.storage}(bestValue / f32(uniforms.reduceSize))` : `${m.type.storage}(${Qf[n]})`}`)};
         }
        }`;
        return { name: t, shaderCache: { hint: `${e};${g}`, inputDependencies: ["type"] }, getShaderSource: b, getRunData: () => ({ outputs: [{ dims: i, dataType: o }], dispatchGroup: { x: d }, programUniforms: [{ type: 12, data: c }] }) };
      }, it = (t, e, r, n) => {
        let o = t.inputs.length === 1 ? r : go(t.inputs, r), i = o.axes;
        i.length === 0 && !o.noopWithEmptyAxes && (i = t.inputs[0].dims.map((y, b) => b));
        let s = k.normalizeAxes(i, t.inputs[0].dims.length), u = s, d = t.inputs[0], c = th(u, t.inputs[0].dims.length);
        c.length > 0 && (d = t.compute(Be(t.inputs[0], c), { inputs: [0], outputs: [-1] })[0], u = Yf(u.length, d.dims.length));
        let [p, m] = Xf(d.dims, u), g = p;
        o.keepDims && (g = Jf(p, s)), t.compute(rh(e, o.cacheKey, [d], n, t.inputs[0].dataType, g, m), { inputs: [d] });
      }, Ks = (t, e) => {
        it(t, "ReduceMeanShared", e, "mean");
      }, js = (t, e) => {
        it(t, "ReduceL1Shared", e, "l1");
      }, Zs = (t, e) => {
        it(t, "ReduceL2Shared", e, "l2");
      }, Qs = (t, e) => {
        it(t, "ReduceLogSumExpShared", e, "logSumExp");
      }, Ys = (t, e) => {
        it(t, "ReduceMaxShared", e, "max");
      }, Xs = (t, e) => {
        it(t, "ReduceMinShared", e, "min");
      }, Js = (t, e) => {
        it(t, "ReduceProdShared", e, "prod");
      }, eu = (t, e) => {
        it(t, "ReduceSumShared", e, "sum");
      }, tu = (t, e) => {
        it(t, "ReduceSumSquareShared", e, "sumSquare");
      }, ru = (t, e) => {
        it(t, "ReduceLogSumShared", e, "logSum");
      };
    });
    Yr = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      nu();
      at = (t) => {
        if (!t || t.length === 0 || t.length > 2) throw new Error("Reduce op requires 1 or 2 inputs.");
        if (t.length === 2 && t[1].dims.length !== 1) throw new Error("Invalid axes input dims.");
      }, nh = (t) => ["", "", `var value = ${t.getByIndices("input_indices")};`, ""], Xr = (t, e, r, n, o, i, s = false, u = false) => {
        let d = [], c = r[0].dims, p = c.length, m = k.normalizeAxes(o, p), g = !u && m.length === 0;
        c.forEach((T, x) => {
          g || m.indexOf(x) >= 0 ? s && d.push(1) : d.push(T);
        });
        let y = d.length, b = k.size(d);
        return { name: t, shaderCache: e, getShaderSource: (T) => {
          let x = [], $ = O("_A", r[0].dataType, p), S = U("output", i, y), I = n($, S, m), E = I[2];
          for (let A = 0, z = 0; A < p; A++) g || m.indexOf(A) >= 0 ? (s && z++, E = `for(var j${A}: u32 = 0; j${A} < ${c[A]}; j${A}++) {
                  ${I[2].includes("last_index") ? `let last_index = j${A};` : ""}
                  ${$.indicesSet("input_indices", A, `j${A}`)}
                  ${E}
                }`) : (x.push(`${$.indicesSet("input_indices", A, S.indicesGet("output_indices", z))};`), z++);
          return `

        ${T.registerUniform("output_size", "u32").declareVariables($, S)}

        ${T.mainStart()}
          ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          var input_indices: ${$.type.indices};
          let output_indices = ${S.offsetToIndices("global_idx")};

          ${x.join(`
`)}
          ${I[0]}       // init ops for reduce max/min
          ${I[1]}
          ${E}
          ${I[3]}
          ${I.length === 4 ? S.setByOffset("global_idx", "value") : I.slice(4).join(`
`)}
        }`;
        }, getRunData: () => ({ outputs: [{ dims: d, dataType: i }], dispatchGroup: { x: Math.ceil(b / 64) }, programUniforms: [{ type: 12, data: b }, ...W(c, d)] }) };
      }, go = (t, e) => {
        let r = [];
        return t[1].dims[0] > 0 && t[1].getBigInt64Array().forEach((n) => r.push(Number(n))), ee({ axes: r, keepDims: e.keepDims, noopWithEmptyAxes: e.noopWithEmptyAxes });
      }, st = (t, e, r, n) => {
        let o = t.inputs, i = o.length === 1 ? r : go(o, r);
        t.compute(Xr(e, { hint: i.cacheKey, inputDependencies: ["rank"] }, [o[0]], i.noopWithEmptyAxes && i.axes.length === 0 ? nh : n, i.axes, o[0].dataType, i.keepDims, i.noopWithEmptyAxes), { inputs: [0] });
      }, oh = (t, e) => {
        at(t.inputs), st(t, "ReduceLogSum", e, (n, o) => [`var value = ${o.type.storage}(0);`, "", `value += ${n.getByIndices("input_indices")};`, "value = log(value);"]);
      }, ih = (t, e) => {
        at(t.inputs), st(t, "ReduceL1", e, (n, o) => [`var value = ${o.type.storage}(0);`, "", `value += abs(${n.getByIndices("input_indices")});`, ""]);
      }, ah = (t, e) => {
        at(t.inputs), st(t, "ReduceL2", e, (n, o) => [`var t = ${o.type.value}(0); var value = ${o.type.value}(0);`, "", `t = ${n.getByIndices("input_indices")}; value += (t * t);`, "value = sqrt(value);"]);
      }, sh = (t, e) => {
        at(t.inputs), st(t, "ReduceLogSumExp", e, (n, o) => [`var value = ${o.type.storage}(0);`, "", `value += exp(${n.getByIndices("input_indices")});`, "value = log(value);"]);
      }, uh = (t, e) => {
        at(t.inputs), st(t, "ReduceMax", e, (n, o, i) => {
          let s = [];
          for (let u = 0; u < n.rank; u++) (i.indexOf(u) >= 0 || i.length === 0) && s.push(n.indicesSet("input_indices", u, 0));
          return [`${s.join(`
`)}`, `var value = ${n.getByIndices("input_indices")};`, `value = max(value, ${n.getByIndices("input_indices")});`, ""];
        });
      }, dh = (t, e) => {
        at(t.inputs), st(t, "ReduceMean", e, (n, o, i) => {
          let s = 1;
          for (let u = 0; u < n.rank; u++) (i.indexOf(u) >= 0 || i.length === 0) && (s *= t.inputs[0].dims[u]);
          return ["var sum = f32(0);", "", `sum += f32(${n.getByIndices("input_indices")});`, `let value = ${o.type.value}(sum / ${s});`];
        });
      }, lh = (t, e) => {
        at(t.inputs), st(t, "ReduceMin", e, (n, o, i) => {
          let s = [];
          for (let u = 0; u < n.rank; u++) (i.indexOf(u) >= 0 || i.length === 0) && s.push(`input_indices[${u}] = 0;`);
          return [`${s.join(`
`)}`, `var value = ${n.getByIndices("input_indices")};`, `value = min(value, ${n.getByIndices("input_indices")});`, ""];
        });
      }, ch = (t, e) => {
        at(t.inputs), st(t, "ReduceProd", e, (n, o) => [`var value = ${o.type.storage}(1);`, "", `value *= ${n.getByIndices("input_indices")};`, ""]);
      }, ph = (t, e) => {
        at(t.inputs), st(t, "ReduceSum", e, (n, o) => [`var value = ${o.type.storage}(0);`, "", `value += ${n.getByIndices("input_indices")};`, ""]);
      }, mh = (t, e) => {
        at(t.inputs), st(t, "ReduceSumSquare", e, (n, o) => [`var t = ${o.type.value}(0); var value = ${o.type.value}(0);`, "", `t = ${n.getByIndices("input_indices")}; value += t * t;`, ""]);
      }, ut = (t, e, r) => {
        if (e.length === 0) return r;
        let n = 1, o = 1;
        for (let i = 0; i < e.length; i++) e.indexOf(i) === -1 ? n *= t[i] : o *= t[i];
        return o < 32 && n > 1024;
      }, ou = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? dh(t, e) : Ks(t, e);
      }, iu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? ih(t, e) : js(t, e);
      }, au = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? ah(t, e) : Zs(t, e);
      }, su = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? sh(t, e) : Qs(t, e);
      }, uu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? uh(t, e) : Ys(t, e);
      }, du = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? lh(t, e) : Xs(t, e);
      }, lu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? ch(t, e) : Js(t, e);
      }, cu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? ph(t, e) : eu(t, e);
      }, pu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? mh(t, e) : tu(t, e);
      }, mu = (t, e) => {
        ut(t.inputs[0].dims, e.axes, e.noopWithEmptyAxes) ? oh(t, e) : ru(t, e);
      };
    });
    bu = V(() => {
      "use strict";
      J();
      Ce();
      Yr();
      fu = (t) => {
        if (!t || t.length === 0 || t.length > 2) throw new Error("ArgMinMaxOp op requires 1 or 2 inputs.");
        if (t[0].dataType !== 1) throw new Error("Invalid input type.");
      }, hu = (t, e) => {
        fu(t.inputs);
        let r = (n, o, i) => {
          let s = [];
          for (let u = 0; u < n.rank; u++) (i.indexOf(u) >= 0 || i.length === 0) && s.push(`input_indices[${u}] = 0;`);
          return [`${s.join(`
`)}`, `var value = ${n.getByIndices("input_indices")};
var best_index : i32 = 0;`, `if (${n.getByIndices("input_indices")} ${e.selectLastIndex > 0 ? "<=" : "<"} value) {
         value = ${n.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`, "", o.setByOffset("global_idx", "best_index")];
        };
        t.compute(Xr("ArgMin", { hint: e.cacheKey, inputDependencies: ["rank"] }, [t.inputs[0]], r, [e.axis], 7, e.keepDims), { inputs: [0] });
      }, gu = (t, e) => {
        fu(t.inputs);
        let r = (n, o, i) => {
          let s = [];
          for (let u = 0; u < n.rank; u++) (i.indexOf(u) >= 0 || i.length === 0) && s.push(`input_indices[${u}] = 0;`);
          return [`${s.join(`
`)}`, `var value = ${n.getByIndices("input_indices")};
var best_index : i32 = 0;`, `if (${n.getByIndices("input_indices")} ${e.selectLastIndex > 0 ? ">=" : ">"} value) {
         value = ${n.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`, "", o.setByOffset("global_idx", "best_index")];
        };
        t.compute(Xr("argMax", { hint: e.cacheKey, inputDependencies: ["rank"] }, [t.inputs[0]], r, [e.axis], 7, e.keepDims), { inputs: [0] });
      }, bo = (t) => ee(t);
    });
    Jr = V(() => {
      "use strict";
      J();
      re();
      jr();
      oe();
      fh = (t, e) => {
        let r = t[0], n = t[1], o = t[2], i = t[3], s = t[4], u = t[5];
        if (s && u) throw new Error("Attention cannot have both past and attention_bias");
        if (r.dims.length !== 3) throw new Error('Input "input" must have 3 dimensions');
        let d = r.dims[0], c = r.dims[1], p = r.dims[2];
        if (o.dims.length !== 1) throw new Error('Input "bias" is expected to have 1 dimensions');
        if (n.dims.length !== 2) throw new Error('Input "weights" is expected to have 2 dimensions');
        if (n.dims[0] !== p) throw new Error("Input 1 dimension 0 should have same length as dimension 2 of input 0");
        if (o.dims[0] !== n.dims[1]) throw new Error('Input "bias" dimension 0 should have same length as dimension 1 of input "weights"');
        let m = o.dims[0] / 3, g = m, y = g;
        if (e.qkvHiddenSizes.length > 0) {
          if (e.qkvHiddenSizes.length !== 3) throw new Error("qkv_hidden_sizes attribute should have 3 elements");
          for (let S of e.qkvHiddenSizes) if (S % e.numHeads !== 0) throw new Error("qkv_hidden_sizes should be divisible by num_heads");
          m = e.qkvHiddenSizes[0], g = e.qkvHiddenSizes[1], y = e.qkvHiddenSizes[2];
        }
        let b = c;
        if (m !== g) throw new Error("qkv_hidden_sizes first element should be same as the second");
        if (o.dims[0] !== m + g + y) throw new Error('Input "bias" dimension 0 should have same length as sum of Q/K/V hidden sizes');
        let _ = 0;
        if (s) {
          if (g !== y) throw new Error('Input "past" expect k_hidden_size == v_hidden_size');
          if (s.dims.length !== 5) throw new Error('Input "past" must have 5 dimensions');
          if (s.dims[0] !== 2) throw new Error('Input "past" first dimension must be 2');
          if (s.dims[1] !== d) throw new Error('Input "past" second dimension must be batch_size');
          if (s.dims[2] !== e.numHeads) throw new Error('Input "past" third dimension must be num_heads');
          if (s.dims[4] !== g / e.numHeads) throw new Error('Input "past" fifth dimension must be k_hidden_size / num_heads');
          e.pastPresentShareBuffer || (_ = s.dims[3]);
        }
        let T = b + _, x = -1, $ = 0;
        if (i) throw new Error("Mask not supported");
        if (s) throw new Error("past is not supported");
        if (u) {
          if (u.dims.length !== 4) throw new Error('Input "attention_bias" must have 4 dimensions');
          if (u.dims[0] !== d || u.dims[1] !== e.numHeads || u.dims[2] !== c || u.dims[3] !== T) throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)');
        }
        return { batchSize: d, sequenceLength: c, pastSequenceLength: _, kvSequenceLength: b, totalSequenceLength: T, maxSequenceLength: x, inputHiddenSize: p, hiddenSize: m, vHiddenSize: y, headSize: Math.floor(m / e.numHeads), vHeadSize: Math.floor(y / e.numHeads), numHeads: e.numHeads, isUnidirectional: false, pastPresentShareBuffer: false, maskFilterValue: e.maskFilterValue, maskType: $, scale: e.scale, broadcastResPosBias: false, passPastInKv: false, qkvFormat: 1 };
      }, yo = (t, e, r) => e && t ? `
      let total_sequence_length_input = u32(${e.getByOffset("0")});
      let present_sequence_length = max(total_sequence_length_input, uniforms.past_sequence_length);
      let is_subsequent_prompt: bool = sequence_length > 1 && sequence_length != total_sequence_length_input;
      let is_first_prompt: bool = is_subsequent_prompt == false && sequence_length == total_sequence_length_input;
      total_sequence_length = u32(${t?.getByOffset("batchIdx")}) + 1;
      var past_sequence_length: u32 = 0;
      if (is_first_prompt == false) {
        past_sequence_length = total_sequence_length - sequence_length;
      }
       ` : `
    ${r ? "let past_sequence_length = uniforms.past_sequence_length" : ""};
    let present_sequence_length = total_sequence_length;
    `, hh = (t, e, r, n, o, i, s, u) => {
        let d = fe(s ? 1 : i), c = 64, p = i / d;
        p < c && (c = 32);
        let m = Math.ceil(i / d / c), g = [{ type: 12, data: e }, { type: 12, data: r }, { type: 12, data: n }, { type: 12, data: o }, { type: 12, data: p }, { type: 12, data: m }], y = we(t.dataType, d), b = ze(1, d), _ = ["type"];
        s && _.push("type"), u && _.push("type");
        let T = (x) => {
          let $ = U("x", t.dataType, t.dims, d), S = [$], I = s ? O("seq_lens", s.dataType, s.dims) : void 0;
          I && S.push(I);
          let E = u ? O("total_sequence_length_input", u.dataType, u.dims) : void 0;
          E && S.push(E);
          let A = ze(t.dataType), z = [{ name: "batch_size", type: "u32" }, { name: "num_heads", type: "u32" }, { name: "past_sequence_length", type: "u32" }, { name: "sequence_length", type: "u32" }, { name: "total_sequence_length", type: "u32" }, { name: "elements_per_thread", type: "u32" }];
          return `
  var<workgroup> thread_max: array<f32, ${c}>;
  var<workgroup> thread_sum: array<f32, ${c}>;
  ${x.registerUniforms(z).declareVariables(...S)}
  ${x.mainStart([c, 1, 1])}
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let sequence_length = uniforms.sequence_length;
    var total_sequence_length = uniforms.total_sequence_length;
    ${yo(I, E, false)}
    let local_offset = local_idx * uniforms.elements_per_thread;
    let offset = (global_idx / ${c}) * uniforms.total_sequence_length + local_offset;
    let seq_causal_length = ${s ? "u32(past_sequence_length + workgroup_id.y + 1)" : "total_sequence_length"};
    var thread_max_vector = ${b}(-3.4028234663852886e+38f);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      thread_max_vector = max(${b}(x[offset + i]), thread_max_vector);
    }
    thread_max[local_idx] = ${(() => {
            switch (d) {
              case 1:
                return "thread_max_vector";
              case 2:
                return "max(thread_max_vector.x, thread_max_vector.y)";
              case 4:
                return "max(max(thread_max_vector.x, thread_max_vector.y), max(thread_max_vector.z, thread_max_vector.w))";
              default:
                throw new Error(`Unsupported components: ${d}`);
            }
          })()};
    workgroupBarrier();

    var max_value =  f32(-3.4028234663852886e+38f);
    for (var i = 0u; i < ${c}; i++) {
      max_value = max(thread_max[i], max_value);
    }

    var sum_vector = ${b}(0);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      sum_vector += exp(${b}(x[offset + i]) - max_value);
    }
    thread_sum[local_idx] = ${(() => {
            switch (d) {
              case 1:
                return "sum_vector";
              case 2:
                return "sum_vector.x + sum_vector.y";
              case 4:
                return "sum_vector.x + sum_vector.y + sum_vector.z + sum_vector.w";
              default:
                throw new Error(`Unsupported components: ${d}`);
            }
          })()};
    workgroupBarrier();

    var sum: f32 = 0;
    for (var i = 0u; i < ${c}; i++) {
      sum += thread_sum[i];
    }

    if (sum == 0) {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        x[offset + i] = ${$.type.value}(${A}(1.0) / ${A}(seq_causal_length));
      }
    } else {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        var f32input = ${b}(x[offset + i]);
        x[offset + i] = ${$.type.value}(exp(f32input - max_value) / sum);
      }
    }
      ${s ? `
        for (var total_seq_id: u32 = seq_causal_length; total_seq_id + local_offset < uniforms.total_sequence_length; total_seq_id++) {
          x[offset + total_seq_id] = ${$.type.value}(${A}(0));
        }` : ""};
  }`;
        };
        return { name: "AttentionProbsSoftmax", shaderCache: { hint: `${c};${y};${d}`, inputDependencies: _ }, getShaderSource: T, getRunData: () => ({ outputs: [], dispatchGroup: { x: 1, y: o, z: e * r }, programUniforms: g }) };
      }, gh = (t, e, r, n, o, i, s, u, d) => {
        let c = s + i.kvSequenceLength, p = [i.batchSize, i.numHeads, i.sequenceLength, c], m = t > 1 && n, g = i.kvNumHeads ? i.kvNumHeads : i.numHeads, y = m ? [i.batchSize, g, c, i.headSize] : void 0, b = i.nReps ? i.nReps : 1, _ = i.scale === 0 ? 1 / Math.sqrt(i.headSize) : i.scale, T = fe(i.headSize), x = i.headSize / T, $ = 12, S = { x: Math.ceil(c / $), y: Math.ceil(i.sequenceLength / $), z: i.batchSize * i.numHeads }, I = [{ type: 12, data: i.sequenceLength }, { type: 12, data: x }, { type: 12, data: c }, { type: 12, data: i.numHeads }, { type: 12, data: i.headSize }, { type: 1, data: _ }, { type: 12, data: s }, { type: 12, data: i.kvSequenceLength }, { type: 12, data: b }], E = m && n && k.size(n.dims) > 0, A = ["type", "type"];
        E && A.push("type"), o && A.push("type"), u && A.push("type"), d && A.push("type");
        let z = [{ dims: p, dataType: e.dataType, gpuDataType: 0 }];
        m && z.push({ dims: y, dataType: e.dataType, gpuDataType: 0 });
        let v = (R) => {
          let N = O("q", e.dataType, e.dims, T), F = O("key", r.dataType, r.dims, T), q = [N, F];
          if (E) {
            let te = O("past_key", n.dataType, n.dims, T);
            q.push(te);
          }
          o && q.push(O("attention_bias", o.dataType, o.dims));
          let X = u ? O("seq_lens", u.dataType, u.dims) : void 0;
          X && q.push(X);
          let B = d ? O("total_sequence_length_input", d.dataType, d.dims) : void 0;
          B && q.push(B);
          let L = U("output", e.dataType, p), Q = [L];
          m && Q.push(U("present_key", e.dataType, y, T));
          let Y = ze(1, T), Z = [{ name: "M", type: "u32" }, { name: "K", type: "u32" }, { name: "N", type: "u32" }, { name: "num_heads", type: "u32" }, { name: "head_size", type: "u32" }, { name: "alpha", type: "f32" }, { name: "past_sequence_length", type: "u32" }, { name: "kv_sequence_length", type: "u32" }, { name: "n_reps", type: "u32" }];
          return `
  const TILE_SIZE = ${$}u;

  var<workgroup> tileQ: array<${N.type.storage}, ${$ * $}>;
  var<workgroup> tileK: array<${N.type.storage}, ${$ * $}>;
  ${R.registerUniforms(Z).declareVariables(...q, ...Q)}
  ${R.mainStart([$, $, 1])}
    // x holds the N and y holds the M
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let kvHeadIdx = ${b === 1 ? "headIdx" : "headIdx / uniforms.n_reps"};
    let kv_num_heads = ${b === 1 ? "uniforms.num_heads" : "uniforms.num_heads / uniforms.n_reps"};
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let m = workgroup_id.y * TILE_SIZE;
    let n = workgroup_id.x * TILE_SIZE;
    let sequence_length = uniforms.M;
    var total_sequence_length = uniforms.N;
    ${yo(X, B, true)}
    let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx;
    let qOffset = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
    ${E && m ? "let pastKeyOffset = absKvHeadIdx * uniforms.past_sequence_length * uniforms.K;" : ""};
    let kOffset = absKvHeadIdx * uniforms.kv_sequence_length * uniforms.K;
    ${m ? "let presentKeyOffset = absKvHeadIdx * uniforms.N * uniforms.K;" : ""}
    var value = ${Y}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (global_id.y < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = q[qOffset + local_id.y * uniforms.K + w + local_id.x];
      }
      if (n + local_id.y < uniforms.N && w + local_id.x < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
      ${E && m ? `
              if (n + local_id.y < past_sequence_length) {
                tileK[idx] = past_key[pastKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
              } else if (n + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
                tileK[idx] = key[kOffset + (n + local_id.y - past_sequence_length) * uniforms.K + w + local_id.x];
              }` : `
          if (n + local_id.y < uniforms.kv_sequence_length) {
            tileK[idx] = key[kOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
          }`}
      ${m ? `if (n + local_id.y < present_sequence_length) {
        present_key[presentKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x] = tileK[idx];
      }` : ""}
      }
      workgroupBarrier();

      for (var k: u32 = 0u; k < TILE_SIZE && w+k < uniforms.K; k++) {
          value += ${Y}(tileQ[TILE_SIZE * local_id.y + k] * tileK[TILE_SIZE * local_id.x + k]);
      }

      workgroupBarrier();
    }

    if (global_id.y < uniforms.M && global_id.x < total_sequence_length) {
      let headOffset = workgroup_id.z * uniforms.M * uniforms.N;
      let outputIdx = headOffset + global_id.y * uniforms.N + global_id.x;
      var sum: f32 = ${(() => {
            switch (T) {
              case 1:
                return "value";
              case 2:
                return "value.x + value.y";
              case 4:
                return "value.x + value.y + value.z + value.w";
              default:
                throw new Error(`Unsupported components: ${T}`);
            }
          })()};
        output[outputIdx] = ${L.type.value} (sum * uniforms.alpha) + ${o ? "attention_bias[outputIdx]" : "0.0"};
    }
  }`;
        };
        return { name: "AttentionProbs", shaderCache: { hint: `${T};${o !== void 0};${n !== void 0};${t}`, inputDependencies: A }, getRunData: () => ({ outputs: z, dispatchGroup: S, programUniforms: I }), getShaderSource: v };
      }, bh = (t, e, r, n, o, i, s = void 0, u = void 0) => {
        let d = i + o.kvSequenceLength, c = o.nReps ? o.nReps : 1, p = o.vHiddenSize * c, m = t > 1 && n, g = o.kvNumHeads ? o.kvNumHeads : o.numHeads, y = m ? [o.batchSize, g, d, o.headSize] : void 0, b = [o.batchSize, o.sequenceLength, p], _ = 12, T = { x: Math.ceil(o.vHeadSize / _), y: Math.ceil(o.sequenceLength / _), z: o.batchSize * o.numHeads }, x = [{ type: 12, data: o.sequenceLength }, { type: 12, data: d }, { type: 12, data: o.vHeadSize }, { type: 12, data: o.numHeads }, { type: 12, data: o.headSize }, { type: 12, data: p }, { type: 12, data: i }, { type: 12, data: o.kvSequenceLength }, { type: 12, data: c }], $ = m && n && k.size(n.dims) > 0, S = ["type", "type"];
        $ && S.push("type"), s && S.push("type"), u && S.push("type");
        let I = [{ dims: b, dataType: e.dataType, gpuDataType: 0 }];
        m && I.push({ dims: y, dataType: e.dataType, gpuDataType: 0 });
        let E = (A) => {
          let z = O("probs", e.dataType, e.dims), v = O("v", r.dataType, r.dims), R = [z, v];
          $ && R.push(O("past_value", n.dataType, n.dims));
          let N = s ? O("seq_lens", s.dataType, s.dims) : void 0;
          s && R.push(N);
          let F = u ? O("total_sequence_length_input", u.dataType, u.dims) : void 0;
          u && R.push(F);
          let X = [U("output", e.dataType, b)];
          m && X.push(U("present_value", e.dataType, y));
          let B = [{ name: "M", type: "u32" }, { name: "K", type: "u32" }, { name: "N", type: "u32" }, { name: "num_heads", type: "u32" }, { name: "head_size", type: "u32" }, { name: "v_hidden_size", type: "u32" }, { name: "past_sequence_length", type: "u32" }, { name: "kv_sequence_length", type: "u32" }, { name: "n_reps", type: "u32" }];
          return `
  const TILE_SIZE = ${_}u;
  var<workgroup> tileQ: array<${z.type.value}, ${_ * _}>;
  var<workgroup> tileV: array<${z.type.value}, ${_ * _}>;
  ${A.registerUniforms(B).declareVariables(...R, ...X)}
  ${A.mainStart([_, _, 1])}
   let headIdx = workgroup_id.z % uniforms.num_heads;
   let batchIdx = workgroup_id.z / uniforms.num_heads;
   let kvHeadIdx = ${c === 1 ? "headIdx" : "headIdx / uniforms.n_reps"};
   let kv_num_heads = ${c === 1 ? "uniforms.num_heads" : "uniforms.num_heads / uniforms.n_reps"};
   let m = global_id.y;
   let n = global_id.x;
   let sequence_length = uniforms.M;
   var total_sequence_length = uniforms.K;
   ${yo(N, F, true)}
   let offsetA = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
   let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx; // kvHeadIdx is relative to the batch
   ${$ && m ? "let pastValueOffset = absKvHeadIdx * uniforms.N * uniforms.past_sequence_length + n;" : ""};
   let vOffset = absKvHeadIdx * uniforms.N * uniforms.kv_sequence_length + n;
   ${m ? "let presentValueOffset = absKvHeadIdx * uniforms.N * uniforms.K + n;" : ""}
   var value = ${z.type.storage}(0);
   for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = probs[offsetA + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
        ${$ && m ? `
        if (w + local_id.y < past_sequence_length) {
          tileV[idx] = past_value[pastValueOffset + (w + local_id.y) * uniforms.N];
        } else if (w + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
          tileV[idx] = v[vOffset + (w + local_id.y - past_sequence_length) * uniforms.N];
        }
      ` : `
            if (w + local_id.y < uniforms.kv_sequence_length) {
              tileV[idx] = v[vOffset + (w + local_id.y) * uniforms.N];
            }`}
        ${m ? `
            if (w + local_id.y < present_sequence_length) {
          present_value[presentValueOffset + (w + local_id.y) * uniforms.N] = tileV[idx];
        }` : ""}
      }
     workgroupBarrier();
     for (var k: u32 = 0u; k < TILE_SIZE && w+k < total_sequence_length; k++) {
       value += tileQ[TILE_SIZE * local_id.y + k] * tileV[TILE_SIZE * k + local_id.x];
     }
     workgroupBarrier();
   }

   // we need to transpose output from BNSH_v to BSND_v
   if (m < uniforms.M && n < uniforms.N) {
     let outputIdx = batchIdx * uniforms.M * uniforms.v_hidden_size + m * uniforms.v_hidden_size
       + headIdx * uniforms.N + n;
     output[outputIdx] = value;
   }
  }`;
        };
        return { name: "AttentionScore", shaderCache: { hint: `${n !== void 0};${t}`, inputDependencies: S }, getRunData: () => ({ outputs: I, dispatchGroup: T, programUniforms: x }), getShaderSource: E };
      }, Gt = (t, e, r, n, o, i, s, u, d, c, p = void 0, m = void 0) => {
        let g = Math.min(t.outputCount, 1 + (s ? 1 : 0) + (u ? 1 : 0)), y = g > 1 ? s : void 0, b = g > 1 ? u : void 0, _ = g > 1 ? c.pastSequenceLength : 0, T = _ + c.kvSequenceLength, x = d && k.size(d.dims) > 0 ? d : void 0, $ = [e, r];
        y && k.size(y.dims) > 0 && $.push(y), x && $.push(x), p && $.push(p), m && $.push(m);
        let S = t.compute(gh(g, e, r, y, x, c, _, p, m), { inputs: $, outputs: g > 1 ? [-1, 1] : [-1] })[0];
        t.compute(hh(S, c.batchSize, c.numHeads, _, c.sequenceLength, T, p, m), { inputs: p && m ? [S, p, m] : [S], outputs: [] });
        let I = [S, n];
        b && k.size(b.dims) > 0 && I.push(b), p && I.push(p), m && I.push(m), t.compute(bh(g, S, n, b, c, _, p, m), { inputs: I, outputs: g > 1 ? [0, 2] : [0] });
      }, yh = (t, e) => {
        let r = [e.batchSize, e.numHeads, e.sequenceLength, e.headSize], n = e.sequenceLength, o = e.inputHiddenSize, i = e.headSize, s = 12, u = { x: Math.ceil(e.headSize / s), y: Math.ceil(e.sequenceLength / s), z: e.batchSize * e.numHeads }, d = [t.inputs[0], t.inputs[1], t.inputs[2]], c = [{ type: 12, data: n }, { type: 12, data: o }, { type: 12, data: i }, { type: 12, data: e.numHeads }, { type: 12, data: e.headSize }, { type: 12, data: e.hiddenSize }, { type: 12, data: e.hiddenSize + e.hiddenSize + e.vHiddenSize }], p = (m) => {
          let g = U("output_q", d[0].dataType, r), y = U("output_k", d[0].dataType, r), b = U("output_v", d[0].dataType, r), _ = O("input", d[0].dataType, d[0].dims), T = O("weight", d[1].dataType, d[1].dims), x = O("bias", d[2].dataType, d[2].dims), $ = _.type.storage, S = [{ name: "M", type: "u32" }, { name: "K", type: "u32" }, { name: "N", type: "u32" }, { name: "num_heads", type: "u32" }, { name: "head_size", type: "u32" }, { name: "hidden_size", type: "u32" }, { name: "ldb", type: "u32" }];
          return `
  const TILE_SIZE = ${s}u;
  var<workgroup> tileInput: array<${$}, ${s * s}>;
  var<workgroup> tileWeightQ: array<${$}, ${s * s}>;
  var<workgroup> tileWeightK: array<${$}, ${s * s}>;
  var<workgroup> tileWeightV: array<${$}, ${s * s}>;
  ${m.registerUniforms(S).declareVariables(_, T, x, g, y, b)}
  ${m.mainStart([s, s, 1])}
    let batchIndex = workgroup_id.z / uniforms.num_heads;
    let headNumber = workgroup_id.z % uniforms.num_heads;
    let m = global_id.y;
    let n = global_id.x;

    let inputOffset = batchIndex * (uniforms.M * uniforms.K) + m * uniforms.K;
    let biasOffsetQ = headNumber * uniforms.head_size;
    let biasOffsetK = uniforms.hidden_size + biasOffsetQ;
    let biasOffsetV = uniforms.hidden_size + biasOffsetK;

    var valueQ = ${$}(0);
    var valueK = ${$}(0);
    var valueV = ${$}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileInput[TILE_SIZE * local_id.y + local_id.x] = input[inputOffset + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        let offset = n + (w + local_id.y) * uniforms.ldb;
        tileWeightQ[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetQ + offset];
        tileWeightK[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetK + offset];
        tileWeightV[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetV + offset];
      }
      workgroupBarrier();
      for (var k: u32 = 0u; k<TILE_SIZE && w+k < uniforms.K; k++) {
        let inputTileOffset = TILE_SIZE * local_id.y + k;
        let weightTileOffset = TILE_SIZE * k + local_id.x;
        valueQ += tileInput[inputTileOffset] * tileWeightQ[weightTileOffset];
        valueK += tileInput[inputTileOffset] * tileWeightK[weightTileOffset];
        valueV += tileInput[inputTileOffset] * tileWeightV[weightTileOffset];
      }

      workgroupBarrier();
    }

    let headOffset = (m * uniforms.N + n) % uniforms.head_size;
    valueQ += bias[headOffset + biasOffsetQ];
    valueK += bias[headOffset + biasOffsetK];
    valueV += bias[headOffset + biasOffsetV];

    let offset = workgroup_id.z * uniforms.M * uniforms.N;
    if (m < uniforms.M && n < uniforms.N) {
      let outputIdx = offset + m * uniforms.N + n;
      output_q[outputIdx] = valueQ;
      output_k[outputIdx] = valueK;
      output_v[outputIdx] = valueV;
    }
  }`;
        };
        return t.compute({ name: "AttentionPrepare", shaderCache: { inputDependencies: ["type", "type", "type"] }, getRunData: () => ({ outputs: [{ dims: r, dataType: t.inputs[0].dataType, gpuDataType: 0 }, { dims: r, dataType: t.inputs[0].dataType, gpuDataType: 0 }, { dims: r, dataType: t.inputs[0].dataType, gpuDataType: 0 }], dispatchGroup: u, programUniforms: c }), getShaderSource: p }, { inputs: d, outputs: [-1, -1, -1] });
      }, yu = (t, e) => {
        let r = fh(t.inputs, e), [n, o, i] = yh(t, r);
        return Gt(t, n, o, i, t.inputs[4], void 0, void 0, void 0, t.inputs[5], r);
      };
    });
    wu = V(() => {
      "use strict";
      Le();
      J();
      re();
      Ce();
      oe();
      _h = (t, e) => {
        if (!t || t.length !== 5) throw new Error("BatchNormalization requires 5 inputs");
        let r = (n, o, i) => {
          let s = o.length;
          if (s !== n.length) throw new Error(`${i}: num dimensions != ${s}`);
          o.forEach((u, d) => {
            if (u !== n[d]) throw new Error(`${i}: dim[${d}] do not match`);
          });
        };
        if (t[0].dims.length > 1) {
          let n = e.format === "NHWC" ? e.spatial ? t[0].dims.slice(-1) : t[0].dims.slice(-1).concat(t[0].dims.slice(1, t[0].dims.length - 1)) : t[0].dims.slice(1, e.spatial ? 2 : void 0);
          r(t[1].dims, n, "Invalid input scale"), r(t[2].dims, n, "Invalid input B"), r(t[3].dims, n, "Invalid input mean"), r(t[4].dims, n, "Invalid input var");
        } else r(t[1].dims, [1], "Invalid input scale"), r(t[2].dims, [1], "Invalid input B"), r(t[3].dims, [1], "Invalid input mean"), r(t[4].dims, [1], "Invalid input var");
      }, wh = (t, e) => {
        let { epsilon: r, spatial: n, format: o } = e, i = t[0].dims, s = n ? fe(i[i.length - 1]) : 1, u = o === "NHWC" && i.length > 1 ? s : 1, d = k.size(i) / s, c = n, p = c ? i.length : i, m = O("x", t[0].dataType, t[0].dims, s), g = O("scale", t[1].dataType, t[1].dims, u), y = O("bias", t[2].dataType, t[2].dims, u), b = O("inputMean", t[3].dataType, t[3].dims, u), _ = O("inputVar", t[4].dataType, t[4].dims, u), T = U("y", t[0].dataType, p, s), x = () => {
          let S = "";
          if (n) S = `let cOffset = ${i.length === 1 ? "0u" : o === "NHWC" ? `outputIndices[${i.length - 1}] / ${s}` : "outputIndices[1]"};`;
          else if (o === "NCHW") S = `
            ${T.indicesSet("outputIndices", "0", "0")}
            let cOffset = ${T.indicesToOffset("outputIndices")};`;
          else {
            S = `var cIndices = ${g.type.indices}(0);
                       cIndices[0] = outputIndices[${i.length - 1}];`;
            for (let I = 1; I < g.rank; I++) S += `cIndices[${I}] = outputIndices[${I}];`;
            S += `let cOffset = ${g.indicesToOffset("cIndices")};`;
          }
          return S;
        }, $ = (S) => `
  const epsilon = ${r};
  ${S.registerUniform("outputSize", "u32").declareVariables(m, g, y, b, _, T)}
  ${S.mainStart()}
  ${S.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
    var outputIndices = ${T.offsetToIndices(`global_idx * ${s}`)};
    ${x()}
    let scale = ${g.getByOffset("cOffset")};
    let bias = ${y.getByOffset("cOffset")};
    let inputMean = ${b.getByOffset("cOffset")};
    let inputVar = ${_.getByOffset("cOffset")};
    let x = ${m.getByOffset("global_idx")};
    let value = (x - inputMean) * inverseSqrt(inputVar + epsilon) * scale + bias;
    ${T.setByOffset("global_idx", "value")}
  }`;
        return { name: "BatchNormalization", shaderCache: { hint: `${e.epsilon}_${e.format}_${n}_${s}`, inputDependencies: c ? ["rank", "type", "type", "type", "type"] : void 0 }, getShaderSource: $, getRunData: () => ({ outputs: [{ dims: t[0].dims, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(d / 64) }, programUniforms: c ? [{ type: 12, data: d }, ...W(i)] : [{ type: 12, data: d }] }) };
      }, vh = (t) => ee(t), _u = (t, e) => {
        let { inputs: r, outputCount: n } = t, o = vh({ ...e, outputCount: n });
        if (_e.webgpu.validateInputContent && _h(r, o), e.trainingMode) throw new Error("BatchNormalization trainingMode is not supported yet.");
        t.compute(wh(r, o));
      };
    });
    $u = V(() => {
      "use strict";
      re();
      oe();
      $h = (t) => {
        if (t[0].dims.length !== 3) throw new Error("input should have 3 dimensions");
        if (![320, 640, 1280].includes(t[0].dims[2])) throw new Error("number of channels should be 320, 640 or 1280");
        if (t[1].dims.length !== 1) throw new Error("bias is expected to have 1 dimensions");
        if (t[0].dims[2] !== t[1].dims[0]) throw new Error("last dimension of input and bias are not the same");
      }, xh = (t) => {
        let e = t[0].dims, r = t[0].dims[2], n = k.size(e) / 4, o = t[0].dataType, i = O("input", o, e, 4), s = O("bias", o, [r], 4), u = O("residual", o, e, 4), d = U("output", o, e, 4);
        return { name: "BiasAdd", getRunData: () => ({ outputs: [{ dims: e, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(n / 64) } }), getShaderSource: (p) => `
  const channels = ${r}u / 4;
  ${p.declareVariables(i, s, u, d)}

  ${p.mainStart()}
    ${p.guardAgainstOutOfBoundsWorkgroupSizes(n)}
    let value = ${i.getByOffset("global_idx")}
      + ${s.getByOffset("global_idx % channels")} + ${u.getByOffset("global_idx")};
    ${d.setByOffset("global_idx", "value")}
  }` };
      }, vu = (t) => {
        $h(t.inputs), t.compute(xh(t.inputs));
      };
    });
    tn = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Sh = (t, e, r, n, o, i, s) => {
        let u = Math.ceil(e / 4), d = "";
        typeof o == "string" ? d = `${o}(a)` : d = o("a");
        let c = O("inputData", r, [u], 4), p = U("outputData", n, [u], 4), m = [{ name: "vec_size", type: "u32" }];
        return s && m.push(...s), `
      ${t.registerUniforms(m).declareVariables(c, p)}

  ${i ?? ""}

  ${t.mainStart()}
    ${t.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}

    let a = ${c.getByOffset("global_idx")};
    ${p.setByOffset("global_idx", d)}
  }`;
      }, ge = (t, e, r, n, o, i = t.dataType, s, u) => {
        let d = [{ type: 12, data: Math.ceil(k.size(t.dims) / 4) }];
        return s && d.push(...s), { name: e, shaderCache: { hint: o, inputDependencies: ["type"] }, getShaderSource: (c) => Sh(c, k.size(t.dims), t.dataType, i, r, n, u), getRunData: (c) => ({ outputs: [{ dims: t.dims, dataType: i }], dispatchGroup: { x: Math.ceil(k.size(c[0].dims) / 64 / 4) }, programUniforms: d }) };
      }, xu = (t) => {
        t.compute(ge(t.inputs[0], "Abs", "abs"));
      }, Su = (t) => {
        t.compute(ge(t.inputs[0], "Acos", "acos"));
      }, Tu = (t) => {
        t.compute(ge(t.inputs[0], "Acosh", "acosh"));
      }, Iu = (t) => {
        t.compute(ge(t.inputs[0], "Asin", "asin"));
      }, Cu = (t) => {
        t.compute(ge(t.inputs[0], "Asinh", "asinh"));
      }, Au = (t) => {
        t.compute(ge(t.inputs[0], "Atan", "atan"));
      }, Eu = (t) => {
        t.compute(ge(t.inputs[0], "Atanh", "atanh"));
      }, ku = (t) => ee(t), Pu = (t, e) => {
        let r;
        switch (e.to) {
          case 10:
            r = "vec4<f16>";
            break;
          case 1:
            r = "vec4<f32>";
            break;
          case 12:
            r = "vec4<u32>";
            break;
          case 6:
            r = "vec4<i32>";
            break;
          case 9:
            r = "vec4<bool>";
            break;
          default:
            throw new RangeError(`not supported type (specified in attribute 'to' from 'Cast' operator): ${e.to}`);
        }
        t.compute(ge(t.inputs[0], "Cast", r, void 0, e.cacheKey, e.to));
      }, Th = (t) => {
        let e, r, n = t.length >= 2 && t[1].data !== 0, o = t.length >= 3 && t[2].data !== 0;
        switch (t[0].dataType) {
          case 1:
            e = n ? t[1].getFloat32Array()[0] : -34028234663852886e22, r = o ? t[2].getFloat32Array()[0] : 34028234663852886e22;
            break;
          case 10:
            e = n ? t[1].getUint16Array()[0] : 64511, r = o ? t[2].getUint16Array()[0] : 31743;
            break;
          default:
            throw new Error("Unsupport data type");
        }
        return ee({ min: e, max: r });
      }, Ou = (t, e) => {
        let r = e || Th(t.inputs), n = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "Clip", (o) => `clamp(${o}, vec4<${n}>(uniforms.min), vec4<${n}>(uniforms.max))`, void 0, r.cacheKey, void 0, [{ type: t.inputs[0].dataType, data: r.min }, { type: t.inputs[0].dataType, data: r.max }], [{ name: "min", type: n }, { name: "max", type: n }]), { inputs: [0] });
      }, zu = (t) => {
        t.compute(ge(t.inputs[0], "Ceil", "ceil"));
      }, Bu = (t) => {
        t.compute(ge(t.inputs[0], "Cos", "cos"));
      }, Du = (t) => {
        t.compute(ge(t.inputs[0], "Cosh", "cosh"));
      }, or = (t) => ee(t), Mu = (t, e) => {
        let r = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "Elu", (n) => `elu_vf32(${n})`, `
  const elu_alpha_ = ${r}(${e.alpha});

  fn elu_f32(a: ${r}) -> ${r} {
  return select((exp(a) - 1.0) * elu_alpha_, a, a >= 0.0);
  }

  fn elu_vf32(v: vec4<${r}>) -> vec4<${r}> {
  return vec4(elu_f32(v.x), elu_f32(v.y), elu_f32(v.z), elu_f32(v.w));
  }`, e.cacheKey));
      }, en = (t = "f32") => `
const r0: ${t} = 0.3275911;
const r1: ${t} = 0.254829592;
const r2: ${t} = -0.284496736;
const r3: ${t} = 1.421413741;
const r4: ${t} = -1.453152027;
const r5: ${t} = 1.061405429;

fn erf_vf32(v: vec4<${t}>) -> vec4<${t}> {
  let absv = abs(v);
  let x = 1.0 / (1.0 + r0 * absv);
  return sign(v) * (1.0 - ((((r5 * x + r4) * x + r3) * x + r2) * x + r1) * x * exp(-absv * absv));
}`, Ru = (t) => {
        let e = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "Erf", (r) => `erf_vf32(${r})`, en(e)));
      }, Uu = (t) => {
        t.compute(ge(t.inputs[0], "Exp", "exp"));
      }, Nu = (t) => {
        t.compute(ge(t.inputs[0], "Floor", "floor"));
      }, Vu = (t) => {
        let e = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "Gelu", (r) => `0.5 * ${r} * (1.0 + erf_vf32(${r} * 0.7071067811865475))`, en(e)));
      }, Lu = (t, e) => {
        let r = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "LeakyRelu", (n) => `select(leaky_relu_alpha_ * ${n}, ${n}, ${n} >= vec4<${r}>(0.0))`, `const leaky_relu_alpha_ = ${r}(${e.alpha});`, e.cacheKey));
      }, Wu = (t) => {
        t.compute(ge(t.inputs[0], "Not", (e) => `!${e}`));
      }, Gu = (t) => {
        t.compute(ge(t.inputs[0], "Neg", (e) => `-${e}`));
      }, Hu = (t) => {
        t.compute(ge(t.inputs[0], "Reciprocal", (e) => `1.0/${e}`));
      }, Fu = (t) => {
        let e = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "Relu", (r) => `select(vec4<${e}>(0.0), ${r}, ${r} > vec4<${e}>(0.0))`));
      }, qu = (t) => {
        t.compute(ge(t.inputs[0], "Sigmoid", (e) => `(1.0 / (1.0 + exp(-${e})))`));
      }, Ku = (t) => ee(t), ju = (t, e) => {
        let r = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "HardSigmoid", (n) => `max(vec4<${r}>(0.0), min(vec4<${r}>(1.0), ${e.alpha} * ${n} + vec4<${r}>(${e.beta})))`, void 0, e.cacheKey));
      }, Zu = (t) => {
        t.compute(ge(t.inputs[0], "Sin", "sin"));
      }, Qu = (t) => {
        t.compute(ge(t.inputs[0], "Sinh", "sinh"));
      }, Yu = (t) => {
        t.compute(ge(t.inputs[0], "Sqrt", "sqrt"));
      }, Xu = (t) => {
        t.compute(ge(t.inputs[0], "Tan", "tan"));
      }, Ju = (t) => `sign(${t}) * (1 - exp(-2 * abs(${t}))) / (1 + exp(-2 * abs(${t})))`, ed = (t) => {
        t.compute(ge(t.inputs[0], "Tanh", Ju));
      }, _o = (t = "f32") => `
const fast_gelu_a: ${t} = 0.5;
const fast_gelu_b: ${t} = 0.7978845608028654;
const fast_gelu_c: ${t} = 0.035677408136300125;

fn tanh_v(v: vec4<${t}>) -> vec4<${t}> {
  return ${Ju("v")};
}
`, wo = (t) => `(fast_gelu_a + fast_gelu_a * tanh_v(${t} * (fast_gelu_c * ${t} * ${t} + fast_gelu_b))) * ${t}`, td = (t) => {
        let e = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "FastGelu", wo, _o(e), void 0, t.inputs[0].dataType));
      }, rd = (t, e) => {
        let r = ze(t.inputs[0].dataType);
        return t.compute(ge(t.inputs[0], "ThresholdedRelu", (n) => `select(vec4<${r}>(0.0), ${n}, ${n} > thresholded_relu_alpha_)`, `const thresholded_relu_alpha_ = vec4<${r}>(${e.alpha});`, e.cacheKey)), 0;
      }, nd = (t) => {
        t.compute(ge(t.inputs[0], "Log", "log"));
      }, Ih = (t, e) => `
const alpha = vec4<${t}>(${e});
const one = ${t}(1.0);
const zero = ${t}(0.0);

fn quick_gelu_impl(x: vec4<${t}>) -> vec4<${t}> {
  let v = x *alpha;
  var x1 : vec4<${t}>;
  for (var i = 0; i < 4; i = i + 1) {
    if (v[i] >= zero) {
      x1[i] = one / (one + exp(-v[i]));
    } else {
      x1[i] = one - one / (one + exp(v[i]));
    }
  }
  return x * x1;
}
`, Ch = (t) => `quick_gelu_impl(${t})`, od = (t, e) => {
        let r = ze(t.inputs[0].dataType);
        t.compute(ge(t.inputs[0], "QuickGelu", Ch, Ih(r, e.alpha), e.cacheKey, t.inputs[0].dataType));
      };
    });
    sd = V(() => {
      "use strict";
      re();
      oe();
      tn();
      Ah = (t) => {
        if (t[0].dims.length !== 3) throw new Error("input should have 3 dimensions");
        if (![2560, 5120, 10240].includes(t[0].dims[2])) throw new Error("hidden state should be 2560, 5120 or 10240");
        if (t[1].dims.length !== 1) throw new Error("bias is expected to have 1 dimensions");
        if (t[0].dims[2] !== t[1].dims[0]) throw new Error("last dimension of input and bias are not the same");
      }, Eh = (t) => {
        let e = t[0].dims.slice();
        e[2] = e[2] / 2;
        let r = O("input", t[0].dataType, t[0].dims, 4), n = O("bias", t[0].dataType, [t[0].dims[2]], 4), o = U("output", t[0].dataType, e, 4), i = k.size(e) / 4, s = we(t[0].dataType);
        return { name: "BiasSplitGelu", getRunData: () => ({ outputs: [{ dims: e, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(i / 64) } }), getShaderSource: (d) => `
  const M_SQRT2 = sqrt(2.0);
  const halfChannels = ${t[0].dims[2] / 4 / 2}u;

  ${d.declareVariables(r, n, o)}

  ${en(s)}

  ${d.mainStart()}
    ${d.guardAgainstOutOfBoundsWorkgroupSizes(i)}
    let biasIdx = global_idx % halfChannels;
    let batchIndex = global_idx / halfChannels;
    let inputOffset = biasIdx + batchIndex * halfChannels * 2;
    let valueLeft = input[inputOffset] + bias[biasIdx];
    let valueRight = input[inputOffset + halfChannels] + bias[biasIdx + halfChannels];
    let geluRight = valueRight * 0.5 * (erf_vf32(valueRight / M_SQRT2) + 1);

    ${o.setByOffset("global_idx", "valueLeft * geluRight")}
  }` };
      }, ad = (t) => {
        Ah(t.inputs), t.compute(Eh(t.inputs));
      };
    });
    yd = V(() => {
      "use strict";
      J();
      re();
      oe();
      kh = (t, e, r, n, o, i, s, u, d, c, p, m) => {
        let g, y;
        typeof u == "string" ? g = y = ($, S) => `${u}((${$}),(${S}))` : typeof u == "function" ? g = y = u : (g = u.scalar, y = u.vector);
        let b = U("outputData", p, n.length, 4), _ = O("aData", d, e.length, 4), T = O("bData", c, r.length, 4), x;
        if (o) if (i) {
          let $ = k.size(e) === 1, S = k.size(r) === 1, I = e.length > 0 && e[e.length - 1] % 4 === 0, E = r.length > 0 && r[r.length - 1] % 4 === 0;
          $ || S ? x = b.setByOffset("global_idx", y($ ? `${_.type.value}(${_.getByOffset("0")}.x)` : _.getByOffset("global_idx"), S ? `${T.type.value}(${T.getByOffset("0")}.x)` : T.getByOffset("global_idx"))) : x = `
            let outputIndices = ${b.offsetToIndices("global_idx * 4u")};
            let offsetA = ${_.broadcastedIndicesToOffset("outputIndices", b)};
            let offsetB = ${T.broadcastedIndicesToOffset("outputIndices", b)};
            ${b.setByOffset("global_idx", y(s || I ? _.getByOffset("offsetA / 4u") : `${_.type.value}(${_.getByOffset("offsetA / 4u")}[offsetA % 4u])`, s || E ? T.getByOffset("offsetB / 4u") : `${T.type.value}(${T.getByOffset("offsetB / 4u")}[offsetB % 4u])`))}
          `;
        } else x = b.setByOffset("global_idx", y(_.getByOffset("global_idx"), T.getByOffset("global_idx")));
        else {
          if (!i) throw new Error("no necessary to use scalar implementation for element-wise binary op implementation.");
          let $ = (S, I, E = "") => {
            let A = `aData[indexA${I}][componentA${I}]`, z = `bData[indexB${I}][componentB${I}]`;
            return `
            let outputIndices${I} = ${b.offsetToIndices(`global_idx * 4u + ${I}u`)};
            let offsetA${I} = ${_.broadcastedIndicesToOffset(`outputIndices${I}`, b)};
            let offsetB${I} = ${T.broadcastedIndicesToOffset(`outputIndices${I}`, b)};
            let indexA${I} = offsetA${I} / 4u;
            let indexB${I} = offsetB${I} / 4u;
            let componentA${I} = offsetA${I} % 4u;
            let componentB${I} = offsetB${I} % 4u;
            ${S}[${I}] = ${E}(${g(A, z)});
          `;
          };
          p === 9 ? x = `
            var data = vec4<u32>(0);
            ${$("data", 0, "u32")}
            ${$("data", 1, "u32")}
            ${$("data", 2, "u32")}
            ${$("data", 3, "u32")}
            outputData[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));` : x = `
            ${$("outputData[global_idx]", 0)}
            ${$("outputData[global_idx]", 1)}
            ${$("outputData[global_idx]", 2)}
            ${$("outputData[global_idx]", 3)}
          `;
        }
        return `
        ${t.registerUniform("vec_size", "u32").declareVariables(_, T, b)}

        ${m ?? ""}

        ${t.mainStart()}
        ${t.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${x}
      }`;
      }, Ph = (t, e, r, n, o, i, s = r.dataType) => {
        let u = r.dims.map(Number), d = n.dims.map(Number), c = !k.areEqual(u, d), p = u, m = k.size(u), g = false, y = false, b = [c];
        if (c) {
          let _ = ot.calcShape(u, d, false);
          if (!_) throw new Error("Can't perform binary op on the given tensors");
          p = _.slice(), m = k.size(p);
          let T = k.size(u) === 1, x = k.size(d) === 1, $ = u.length > 0 && u[u.length - 1] % 4 === 0, S = d.length > 0 && d[d.length - 1] % 4 === 0;
          b.push(T), b.push(x), b.push($), b.push(S);
          let I = 1;
          for (let E = 1; E < p.length; E++) {
            let A = u[u.length - E], z = d[d.length - E];
            if (A === z) I *= A;
            else break;
          }
          I % 4 === 0 ? (y = true, g = true) : (T || x || $ || S) && (g = true);
        } else g = true;
        return b.push(g), { name: t, shaderCache: { hint: e + b.map((_) => _.toString()).join("_"), inputDependencies: ["rank", "rank"] }, getShaderSource: (_) => kh(_, u, d, p, g, c, y, o, r.dataType, n.dataType, s, i), getRunData: () => ({ outputs: [{ dims: p, dataType: s }], dispatchGroup: { x: Math.ceil(m / 64 / 4) }, programUniforms: [{ type: 12, data: Math.ceil(k.size(p) / 4) }, ...W(u, d, p)] }) };
      }, dt = (t, e, r, n, o, i) => {
        t.compute(Ph(e, o ?? "", t.inputs[0], t.inputs[1], r, n, i));
      }, ud = (t) => {
        dt(t, "Add", (e, r) => `${e}+${r}`);
      }, dd = (t) => {
        dt(t, "Div", (e, r) => `${e}/${r}`);
      }, ld = (t) => {
        dt(t, "Equal", { scalar: (e, r) => `u32(${e}==${r})`, vector: (e, r) => `vec4<u32>(${e}==${r})` }, void 0, void 0, 9);
      }, cd = (t) => {
        dt(t, "Mul", (e, r) => `${e}*${r}`);
      }, pd = (t) => {
        let e = O("input", t.inputs[0].dataType, t.inputs[0].dims).type.value;
        dt(t, "Pow", { scalar: (n, o) => `pow_custom(${n},${o})`, vector: (n, o) => `pow_vector_custom(${n},${o})` }, `
    fn pow_custom(a : ${e}, b : ${e}) -> ${e} {
      if (b == ${e}(0.0)) {
        return ${e}(1.0);
      } else if (a < ${e}(0.0) && f32(b) != floor(f32(b))) {
        return ${e}(pow(f32(a), f32(b))); // NaN
      }
      return select(sign(a), ${e}(1.0), round(f32(abs(b) % ${e}(2.0))) != 1.0) * ${e}(${e === "i32" ? "round" : ""}(pow(f32(abs(a)), f32(b))));
    }
    fn pow_vector_custom(a : vec4<${e}>, b : vec4<${e}>) -> vec4<${e}> {
      // TODO: implement vectorized pow
      return vec4<${e}>(pow_custom(a.x, b.x), pow_custom(a.y, b.y), pow_custom(a.z, b.z), pow_custom(a.w, b.w));
    }
      `);
      }, md = (t) => {
        dt(t, "Sub", (e, r) => `${e}-${r}`);
      }, fd = (t) => {
        dt(t, "Greater", { scalar: (e, r) => `u32(${e}>${r})`, vector: (e, r) => `vec4<u32>(${e}>${r})` }, void 0, void 0, 9);
      }, hd = (t) => {
        dt(t, "Less", { scalar: (e, r) => `u32(${e}<${r})`, vector: (e, r) => `vec4<u32>(${e}<${r})` }, void 0, void 0, 9);
      }, gd = (t) => {
        dt(t, "GreaterOrEqual", { scalar: (e, r) => `u32(${e}>=${r})`, vector: (e, r) => `vec4<u32>(${e}>=${r})` }, void 0, void 0, 9);
      }, bd = (t) => {
        dt(t, "LessOrEqual", { scalar: (e, r) => `u32(${e}<=${r})`, vector: (e, r) => `vec4<u32>(${e}<=${r})` }, void 0, void 0, 9);
      };
    });
    vd = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      zh = (t, e) => {
        if (!t || t.length < 1) throw new Error("too few inputs");
        let r = 0, n = t[r], o = n.dataType, i = n.dims.length;
        t.forEach((s, u) => {
          if (u !== r) {
            if (s.dataType !== o) throw new Error("input tensors should be one type");
            if (s.dims.length !== i) throw new Error("input tensors should have the same shape");
            s.dims.forEach((d, c) => {
              if (c !== e && d !== n.dims[c]) throw new Error("non concat dimensions must match");
            });
          }
        });
      }, Bh = (t, e) => `
  fn calculateInputIndex(index: u32) -> u32 {
    let sizeInConcatAxis = array<u32, ${t}u>(${e});
    for (var i: u32 = 0u; i < ${t}; i += 1u ) {
      if (index < sizeInConcatAxis[i]) {
        return i;
      }
    }
    return ${t}u;
  }`, Dh = (t, e) => {
        let r = t.length, n = [];
        for (let o = 0; o < r; ++o) {
          let i = e.setByOffset("global_idx", t[o].getByIndices("indices"));
          r === 1 ? n.push(i) : o === 0 ? n.push(`if (inputIndex == ${o}u) { ${i} }`) : o === r - 1 ? n.push(`else { ${i} }`) : n.push(`else if (inputIndex == ${o}) { ${i} }`);
        }
        return n.join(`
`);
      }, Mh = (t, e, r, n) => {
        let o = k.size(r), i = new Array(t.length), s = new Array(t.length), u = 0, d = [], c = [], p = [{ type: 12, data: o }];
        for (let _ = 0; _ < t.length; ++_) u += t[_].dims[e], i[_] = u, c.push(t[_].dims.length), s[_] = O(`input${_}`, n, c[_]), d.push("rank"), p.push({ type: 12, data: i[_] });
        for (let _ = 0; _ < t.length; ++_) p.push(...W(t[_].dims));
        p.push(...W(r));
        let m = U("output", n, r.length), g = m.indicesGet("indices", e), y = Array.from(Array(i.length).keys()).map((_) => `uniforms.sizeInConcatAxis${_}`).join(","), b = (_) => `

  ${(() => {
          _.registerUniform("outputSize", "u32");
          for (let T = 0; T < t.length; T++) _.registerUniform(`sizeInConcatAxis${T}`, "u32");
          return _.declareVariables(...s, m);
        })()}

  ${Bh(i.length, y)}

  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

    var indices = ${m.offsetToIndices("global_idx")};

    let inputIndex = calculateInputIndex(${g});
    if (inputIndex != 0u) {
      let sizeInConcatAxis = array<u32, ${i.length}u>(${y});
      ${g} -= sizeInConcatAxis[inputIndex - 1u];
    }

    ${Dh(s, m)}
  }`;
        return { name: "Concat", shaderCache: { hint: `${e}`, inputDependencies: d }, getRunData: () => ({ outputs: [{ dims: r, dataType: n }], dispatchGroup: { x: Math.ceil(o / 64) }, programUniforms: p }), getShaderSource: b };
      }, _d = (t, e) => {
        let r = t.inputs, n = r[0].dims, o = k.normalizeAxis(e.axis, n.length);
        zh(r, o);
        let i = n.slice();
        i[o] = r.reduce((u, d) => u + (d.dims.length > o ? d.dims[o] : 0), 0);
        let s = r.filter((u) => k.size(u.dims) > 0);
        t.compute(Mh(s, o, i, r[0].dataType), { inputs: s });
      }, wd = (t) => ee({ axis: t.axis });
    });
    St = V(() => {
      "use strict";
      J();
      re();
      Qe = (t, e, r = "f32") => {
        switch (t.activation) {
          case "Relu":
            return `value = max(value, ${e}(0.0));`;
          case "Sigmoid":
            return `value = (${e}(1.0) / (${e}(1.0) + exp(-value)));`;
          case "Clip":
            return `value = clamp(value, ${e}(${r}(uniforms.clip_min)), ${e}(${r}(uniforms.clip_max)));`;
          case "HardSigmoid":
            return `value = max(${e}(0.0), min(${e}(1.0), ${r}(uniforms.alpha) * value + ${r}(uniforms.beta)));`;
          case "LeakyRelu":
            return `value = select(${r}(uniforms.alpha) * value, value, value >= ${e}(0.0));`;
          case "Tanh":
            return `let e2x = exp(-2.0 * abs(value));
              value = sign(value) * (1.0 - e2x) / (1.0 + e2x);
        `;
          case "":
            return "";
          default:
            throw new Error(`Unsupported activation ${t.activation}`);
        }
      }, Ye = (t, e) => {
        t.activation === "Clip" ? e.push({ type: 1, data: t.clipMax }, { type: 1, data: t.clipMin }) : t.activation === "HardSigmoid" ? e.push({ type: 1, data: t.alpha }, { type: 1, data: t.beta }) : t.activation === "LeakyRelu" && e.push({ type: 1, data: t.alpha });
      }, Xe = (t, e) => {
        t.activation === "Clip" ? e.push({ name: "clip_max", type: "f32" }, { name: "clip_min", type: "f32" }) : t.activation === "HardSigmoid" ? e.push({ name: "alpha", type: "f32" }, { name: "beta", type: "f32" }) : t.activation === "LeakyRelu" && e.push({ name: "alpha", type: "f32" });
      }, rn = (t) => {
        let e = t?.activation || "";
        if (e === "HardSigmoid") {
          let [r, n] = t?.activation_params || [0.2, 0.5];
          return { activation: e, alpha: r, beta: n };
        } else if (e === "Clip") {
          let [r, n] = t?.activation_params || [As, Es];
          return { activation: e, clipMax: n, clipMin: r };
        } else if (e === "LeakyRelu") {
          let [r] = t?.activation_params || [0.01];
          return { activation: e, alpha: r };
        }
        return { activation: e };
      };
    });
    nn = V(() => {
      "use strict";
      ke = (t, e) => {
        switch (t) {
          case 1:
            return e;
          case 2:
            return `vec2<${e}>`;
          case 3:
            return `vec3<${e}>`;
          case 4:
            return `vec4<${e}>`;
          default:
            throw new Error(`${t}-component is not supported.`);
        }
      }, $d = (t) => `
      ${t ? "value = value + getBiasByOutputCoords(coords);" : ""}
      `;
    });
    Sd = V(() => {
      "use strict";
      xd = (t) => `
fn getIndexFromCoords4D(coords : vec4<i32>, shape : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
      shape.y * shape.z * shape.w, shape.z * shape.w, shape.w, 1));
}
fn getOutputIndexFromCoords(coords : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
    i32(${t}.x), i32(${t}.y), i32(${t}.z), 1));
}
`;
    });
    an = V(() => {
      "use strict";
      J();
      re();
      oe();
      St();
      ir = (t, e, r, n, o) => {
        let i = n - r;
        return `
      ${Array.from({ length: r }).map((s, u) => `
      if (${j(e.shape, u, e.rank)} != 1) {
        ${e.indicesSet(t, u, j(o, u + i, n))}
      } else {
        ${e.indicesSet(t, u, 0)}
      }`).join("")}
`;
      }, on = (t, e, r, n, o = false, i) => {
        let s = t[0].dims, u = t[1].dims, d = s[s.length - 2], c = u[u.length - 1], p = s[s.length - 1], m = fe(c), g = fe(p), y = fe(d), b = k.size(r) / m / y, _ = t.length > 2, T = n ? n.slice(0, -2) : r.slice(0, -2), $ = [k.size(T), d, c], S = [{ type: 12, data: b }, { type: 12, data: d }, { type: 12, data: c }, { type: 12, data: p }];
        Ye(e, S), S.push(...W(T, s, u)), _ && S.push(...W(t[2].dims)), S.push(...W($));
        let I = (E) => {
          let A = Qr("batch_dims", t[0].dataType, T.length), z = O("a", t[0].dataType, s.length, g), v = O("b", t[1].dataType, u.length, m), R = U("output", t[0].dataType, $.length, m), N = we(R.type.tensor), F = Qe(e, R.type.value, N), q = [z, v], X = "";
          if (_) {
            let Q = o ? m : 1;
            q.push(O("bias", t[2].dataType, t[2].dims.length, Q)), X = `${o ? `value += bias[col / ${Q}];` : `value += ${R.type.value}(bias[row + i]);`}`;
          }
          let B = [{ name: "output_size", type: "u32" }, { name: "M", type: "u32" }, { name: "N", type: "u32" }, { name: "K", type: "u32" }];
          Xe(e, B);
          let L = () => {
            let Q = `var a_data: ${z.type.value};`;
            for (let Y = 0; Y < g; Y++) Q += `
              let b_data${Y} = b[(b_offset + (k + ${Y}) * uniforms.N + col) / ${m}];`;
            for (let Y = 0; Y < y; Y++) {
              Q += `a_data = a[(a_offset + (row + ${Y}) * uniforms.K + k) / ${g}];`;
              for (let Z = 0; Z < g; Z++) Q += `
            values[${Y}] = fma(${v.type.value}(a_data${g === 1 ? "" : `[${Z}]`}), b_data${Z}, values[${Y}]);
`;
            }
            return Q;
          };
          return `
  ${E.registerUniforms(B).registerInternalVariables(A).declareVariables(...q, R)}
  ${E.mainStart()}
    ${E.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let col = (global_idx % (uniforms.N / ${m})) * ${m};
    var index1 = global_idx / (uniforms.N / ${m});
    let stride1 = uniforms.M / ${y};
    let row = (index1 % stride1) * ${y};
    let batch = index1 / stride1;

    ${r.length === 2 ? "" : `let batch_indices = ${A.offsetToIndices("batch")};`}

    var a_indices: ${z.type.indices};
    ${ir("a_indices", z, z.rank - 2, A.rank, "batch_indices")}
    ${z.indicesSet("a_indices", z.rank - 2, 0)}
    ${z.indicesSet("a_indices", z.rank - 1, 0)}
    let a_offset = ${z.indicesToOffset("a_indices")};

    var b_indices: ${v.type.indices};
    ${ir("b_indices", v, v.rank - 2, A.rank, "batch_indices")}
    ${v.indicesSet("b_indices", v.rank - 2, 0)}
    ${v.indicesSet("b_indices", v.rank - 1, 0)}
    let b_offset = ${v.indicesToOffset("b_indices")};
    var values: array<${R.type.value}, ${y}>;
    for (var k: u32 = 0u; k < uniforms.K; k = k + ${g}) {
      ${L()}
    }
    for (var i = 0u; i < ${y}u; i++) {
      var value = values[i];
      ${X}
      ${F}
      let cur_indices = ${R.type.indices}(batch, row + i, col);
      let offset = ${R.indicesToOffset("cur_indices")};
      ${R.setByOffset(`offset / ${m}`, "value")};
    }
  }
  `;
        };
        return { name: "MatMulNaive", shaderCache: { hint: `${e.activation};${m};${g};${y};${o}`, inputDependencies: _ ? ["rank", "rank", "rank"] : ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: i ? i(r) : r, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(b / 64) }, programUniforms: S }), getShaderSource: I };
      };
    });
    sn = V(() => {
      "use strict";
      J();
      re();
      oe();
      St();
      an();
      nn();
      Rh = (t, e) => t ? `
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          kStart + inputRow,
          globalRowStart / innerElementSize + inputCol${e ? ", batchIndices" : ""});
        ` : `
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          globalRow + innerRow,
          kStart / innerElementSize + inputCol${e ? ", batchIndices" : ""});
        `, Uh = (t, e) => t ? `
        let ACached0 = mm_Asub[k * innerElementSize][localRow];
        let ACached1 = mm_Asub[k * innerElementSize + 1][localRow];
        let ACached2 = mm_Asub[k * innerElementSize + 2][localRow];
        ${e === 3 ? "" : "let ACached3 = mm_Asub[k * innerElementSize + 3][localRow];"}
        for (var i = 0; i < rowPerThread; i = i + 1) {
          acc[i] = BCached0 * ACached0[i] + acc[i];
          acc[i] = BCached1 * ACached1[i] + acc[i];
          acc[i] = BCached2 * ACached2[i] + acc[i];
          ${e === 3 ? "" : "acc[i] = BCached3 * ACached3[i] + acc[i];"}
        }` : `
        for (var i = 0; i < rowPerThread; i = i + 1) {
          let ACached = mm_Asub[tileRow + i][k];
          acc[i] = BCached0 * ACached.x + acc[i];
          acc[i] = BCached1 * ACached.y + acc[i];
          acc[i] = BCached2 * ACached.z + acc[i];
          ${e === 3 ? "" : "acc[i] = BCached3 * ACached.w + acc[i];"}
        }`, vo = (t, e, r = "f32", n, o = false, i = 32, s = false, u = 32) => {
        let d = e[1] * t[1], c = e[0] * t[0], p = o ? d : i, m = o ? i : d, g = p / e[0], y = i / e[1];
        if (!((o && g === 4 && t[1] === 4 || !o && (g === 3 || g === 4)) && p % e[0] === 0 && i % e[1] === 0 && t[0] === 4)) throw new Error(`If transposeA ${o} is true, innerElementSize ${g} and workPerThread[1] ${t[1]} must be 4.
      Otherwise, innerElementSize ${g} must be 3 or 4.
  tileAWidth ${p} must be divisible by workgroupSize[0]${e[0]}. tileInner ${i} must be divisible by workgroupSize[1] ${e[1]}. colPerThread ${t[0]} must be 4.`);
        return `
var<workgroup> mm_Asub: array<array<vec${g}<${r}>, ${p / g}>, ${m}>;
var<workgroup> mm_Bsub: array<array<vec4<${r}>, ${c / t[0]}>, ${i}>;

const rowPerThread = ${t[1]};
const colPerThread = ${t[0]};
const innerElementSize = ${g};
const tileInner = ${i};

@compute @workgroup_size(${e[0]}, ${e[1]}, ${e[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
  let localRow = i32(localId.y);
  let tileRow = localRow * rowPerThread;
  let tileCol = i32(localId.x);

  let globalRow =i32(globalId.y) * rowPerThread;
  let globalCol = i32(globalId.x);
  let batch = ${s ? "0" : "i32(globalId.z)"};
  ${n ? `let batchIndices = ${n.offsetToIndices("u32(batch)")};` : ""}
  let globalRowStart = i32(workgroupId.y) * ${d};

  let num_tiles = ${s ? `${Math.ceil(u / i)}` : "(uniforms.dim_inner - 1) / tileInner + 1"};
  var kStart = ${s ? `i32(globalId.z) * ${u}` : "0"};

  var acc: array<vec4<${r}>, rowPerThread>;

  // Loop over shared dimension.
  let tileRowB = localRow * ${y};
  for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let inputRow = tileRow + innerRow;
          let inputCol = tileCol;
          ${Rh(o, n)}
      }

      // Load one tile of B into local memory.
      for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
          let inputRow = tileRowB + innerRow;
          let inputCol = tileCol;
          mm_Bsub[inputRow][inputCol] = mm_readB(batch, kStart + inputRow, globalCol${n ? ", batchIndices" : ""});
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      for (var k = 0; k < tileInner / innerElementSize; k = k + 1) {
          let BCached0 = mm_Bsub[k * innerElementSize][tileCol];
          let BCached1 = mm_Bsub[k * innerElementSize + 1][tileCol];
          let BCached2 = mm_Bsub[k * innerElementSize + 2][tileCol];
          ${g === 3 ? "" : "let BCached3 = mm_Bsub[k * innerElementSize + 3][tileCol];"}

          ${Uh(o, g)}
      }

      workgroupBarrier();
  }

  for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      mm_write(batch, globalRow + innerRow, globalCol, acc[innerRow]);
  }
}`;
      }, Td = (t, e) => t ? `
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              kStart + inputRow,
              globalRowStart + inputCol${e ? ", batchIndices" : ""});
            ` : `
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              globalRowStart + inputRow,
              kStart + inputCol${e ? ", batchIndices" : ""});
            `, Nh = (t) => t ? "let ACached = mm_Asub[k][tileRow + innerRow];" : "let ACached = mm_Asub[tileRow + innerRow][k];", $o = (t, e, r = "f32", n, o = false, i = 32, s = false, u = 32, d = false) => {
        let c = t[1] * e[1], p = t[0] * e[0], m = o ? c : i, g = o ? i : c;
        if (!(g % e[1] === 0 && m % e[0] === 0 && i % e[1] === 0)) throw new Error(`tileAHight ${g} must be divisible by workgroupSize[1]${e[1]}, tileAWidth ${m} must be divisible by workgroupSize[0]${e[0]}, tileInner ${i} must be divisible by workgroupSize[1]${e[1]}`);
        let y = g / e[1], b = m / e[0], _ = i / e[1], T = d ? `
    let localRow = i32(localId.y);
    let localCol = i32(localId.x);
    let globalRowStart = i32(workgroupId.y) * ${c};
    let globalColStart = i32(workgroupId.x) * ${p};

    // Loop over shared dimension.
    for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var inputRow = localRow; inputRow < ${g}; inputRow = inputRow + ${e[1]}) {
        for (var inputCol = localCol; inputCol < ${m}; inputCol = inputCol + ${e[0]}) {
          ${Td(o, n)}
        }
      }
      // Load one tile of B into local memory.
      for (var inputRow = localRow; inputRow < ${i}; inputRow = inputRow + ${e[1]}) {
            for (var inputCol = localCol; inputCol < ${p}; inputCol = inputCol + ${e[0]}) {
          mm_Bsub[inputRow][inputCol] = mm_readB(batch,
            kStart + inputRow,
            globalColStart + inputCol${n ? ", batchIndices" : ""});
        }
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      var BCached : array<${r}, colPerThread>;
      for (var k = 0; k < tileInner; k = k + 1) {
        for (var inner = 0; inner < colPerThread; inner = inner + 1) {
          BCached[inner] = mm_Bsub[k][localCol + inner * ${e[0]}];
        }
        for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let ACached = ${o ? `mm_Asub[k][localRow + innerRow * ${e[1]}];` : `mm_Asub[localRow + innerRow * ${e[1]}][k];`}
          for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
            acc[innerRow][innerCol] = acc[innerRow][innerCol] +
                ACached * BCached[innerCol];
          }
        }
      }
      workgroupBarrier();
    }
    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      let gRow = globalRowStart + localRow + innerRow * ${e[1]};
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        let gCol = globalColStart + localCol + innerCol * ${e[0]};
        mm_write(batch, gRow, gCol, acc[innerRow][innerCol]);
      }
    }
    ` : `
let tileRow = i32(localId.y) * rowPerThread;
let tileCol = i32(localId.x) * colPerThread;

let globalRow = i32(globalId.y) * rowPerThread;
let globalCol = i32(globalId.x) * colPerThread;
let globalRowStart = i32(workgroupId.y) * ${c};

let tileRowA = i32(localId.y) * ${y};
let tileColA = i32(localId.x) * ${b};
let tileRowB = i32(localId.y) * ${_};
// Loop over shared dimension.
for (var t = 0; t < num_tiles; t = t + 1) {
  // Load one tile of A into local memory.
  for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < ${b}; innerCol = innerCol + 1) {
      let inputRow = tileRowA + innerRow;
      let inputCol = tileColA + innerCol;
      ${Td(o, n)}
    }
  }

  // Load one tile of B into local memory.
  for (var innerRow = 0; innerRow < ${_}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
      let inputRow = tileRowB + innerRow;
      let inputCol = tileCol + innerCol;
      mm_Bsub[inputRow][inputCol] = mm_readB(batch,
        kStart + inputRow,
        globalCol + innerCol${n ? ", batchIndices" : ""});
    }
  }
  kStart = kStart + tileInner;
  workgroupBarrier();

  // Compute acc values for a single thread.
  var BCached : array<${r}, colPerThread>;
  for (var k = 0; k < tileInner; k = k + 1) {
    for (var inner = 0; inner < colPerThread; inner = inner + 1) {
      BCached[inner] = mm_Bsub[k][tileCol + inner];
    }

    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      ${Nh(o)}
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        acc[innerRow][innerCol] = acc[innerRow][innerCol] + ACached * BCached[innerCol];
      }
    }
  }

  workgroupBarrier();
}

for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
  for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
    mm_write(batch, globalRow + innerRow, globalCol + innerCol,
        acc[innerRow][innerCol]);
  }
}
`;
        return `
  var<workgroup> mm_Asub : array<array<${r}, ${m}>, ${g}>;
  var<workgroup> mm_Bsub : array<array<${r}, ${p}>, ${i}>;
  const rowPerThread = ${t[1]};
  const colPerThread = ${t[0]};
  const tileInner = ${i};

@compute @workgroup_size(${e[0]}, ${e[1]}, ${e[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
    let batch = ${s ? "0" : "i32(globalId.z)"};
    ${n ? `let batchIndices = ${n.offsetToIndices("u32(batch)")};` : ""}
    let num_tiles = ${s ? `${Math.ceil(u / i)}` : "(uniforms.dim_inner - 1) / tileInner + 1"};
    var kStart = ${s ? `i32(globalId.z) * ${u}` : "0"};

    var acc : array<array<${r}, colPerThread>, rowPerThread>;
    ${T}
  }
`;
      }, Vh = (t, e, r, n, o = false) => {
        let [i, s, u, d] = n, c = we(n[0].type.tensor);
        return `
    fn mm_readA(batch: i32, row: i32, colIn: i32, batchIndices: ${i.type.indices}) -> ${ke(t, c)} {
      var value = ${ke(t, c)}(0.0);
      let col = colIn * ${t};
      if(row < uniforms.dim_a_outer && col < uniforms.dim_inner)
      {
        var aIndices: ${s.type.indices};
        ${ir("aIndices", s, s.rank - 2, i.rank, "batchIndices")}
        ${s.indicesSet("aIndices", s.rank - 2, "u32(row)")}
        ${s.indicesSet("aIndices", s.rank - 1, "u32(colIn)")}
        value = ${s.getByIndices("aIndices")};
      }
      return value;
    }

    fn mm_readB(batch: i32, row: i32, colIn: i32, batchIndices: ${i.type.indices}) -> ${ke(t, c)} {
      var value = ${ke(t, c)}(0.0);
      let col = colIn * ${t};
      if(row < uniforms.dim_inner && col < uniforms.dim_b_outer)
      {
        var bIndices: ${u.type.indices};
        ${ir("bIndices", u, u.rank - 2, i.rank, "batchIndices")}
        ${u.indicesSet("bIndices", u.rank - 2, "u32(row)")}
        ${u.indicesSet("bIndices", u.rank - 1, "u32(colIn)")}
        value = ${u.getByIndices("bIndices")};
      }
      return value;
    }

    fn mm_write(batch: i32, row: i32, colIn: i32, valueIn: ${ke(t, c)}) {
      let col = colIn * ${t};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer) {
        var value = valueIn;
        let coords = vec3<i32>(batch, row, colIn);
        ${e ? `value = value + ${o ? "bias[colIn]" : `${ke(t, c)}(bias[row])`};` : ""}
        ${r}
        ${d.setByIndices("vec3<u32>(coords)", "value")}
      }
    }
    `;
      }, ar = (t, e, r, n, o = false, i) => {
        let s = t[0].dims, u = t[1].dims, d = s.slice(0, -2), c = u.slice(0, -2), p = n ? n.slice(0, -2) : r.slice(0, -2), m = k.size(p), g = s[s.length - 2], y = s[s.length - 1], b = u[u.length - 1], _ = y % 4 === 0 && b % 4 === 0, T = g <= 8 ? [4, 1, 1] : [4, 4, 1], x = [8, 8, 1], $ = [Math.ceil(b / x[0] / T[0]), Math.ceil(g / x[1] / T[1]), Math.ceil(m / x[2] / T[2])], S = _ ? 4 : 1, I = [...d, g, y / S], E = I.length, A = [...c, y, b / S], z = A.length, v = [m, g, b / S], R = [{ type: 6, data: g }, { type: 6, data: b }, { type: 6, data: y }];
        Ye(e, R), R.push(...W(p, I, A));
        let N = ["rank", "rank"], F = t.length > 2;
        F && (R.push(...W(t[2].dims)), N.push("rank")), R.push(...W(v));
        let q = (X) => {
          let B = p.length, L = Qr("batchDims", t[0].dataType, B, 1), Q = we(t[0].dataType), Y = O("a", t[0].dataType, E, S), Z = O("b", t[1].dataType, z, S), te = U("result", t[0].dataType, v.length, S), ae = [Y, Z];
          if (F) {
            let G = o ? S : 1;
            ae.push(O("bias", t[2].dataType, t[2].dims.length, G));
          }
          let le = [{ name: "dim_a_outer", type: "i32" }, { name: "dim_b_outer", type: "i32" }, { name: "dim_inner", type: "i32" }];
          Xe(e, le);
          let Me = we(te.type.tensor), ve = Qe(e, te.type.value, Me), M = Vh(S, F, ve, [L, Y, Z, te], o);
          return `
  ${X.registerUniforms(le).registerInternalVariables(L).declareVariables(...ae, te)}
  ${M}
  ${_ ? vo(T, x, Q, L) : $o(T, x, Q, L)}
                   `;
        };
        return { name: "MatMul", shaderCache: { hint: `${T};${e.activation};${_};${o}`, inputDependencies: N }, getRunData: () => ({ outputs: [{ dims: i ? i(r) : r, dataType: t[0].dataType }], dispatchGroup: { x: $[0], y: $[1], z: $[2] }, programUniforms: R }), getShaderSource: q };
      };
    });
    Cd = V(() => {
      "use strict";
      J();
      nt();
      oe();
      St();
      nn();
      Sd();
      sn();
      Lh = (t, e, r, n, o = false, i, s = 4, u = 4, d = 4, c = "f32") => {
        let p = (N) => {
          switch (N) {
            case 1:
              return "resData = x[xIndex];";
            case 3:
              return `resData = vec3<${c}>(x[xIndex], x[xIndex + 1], x[xIndex + 2]);`;
            case 4:
              return "resData = x[xIndex / 4];";
            default:
              throw new Error(`innerElementSize ${N} is not supported.`);
          }
        }, m = (N) => {
          switch (N) {
            case 1:
              return "return w[row * i32(uniforms.w_shape[3]) + colIn];";
            case 4:
              return "return w[row * i32(uniforms.w_shape[3]) / 4 + colIn];";
            default:
              throw new Error(`innerElementSize ${N} is not supported.`);
          }
        }, g = t ? `
    let coord = vec4<i32>(batch, xRow, xCol, xCh);
    ` : `
    let coord = vec4<i32>(batch, xCh, xRow, xCol);
    `, y = t ? `
    let coords = vec4<i32>(
      batch,
      row / outWidth,
      row % outWidth,
      col);
    ` : `
    let coords = vec4<i32>(
      batch,
      row,
      col / outWidth,
      col % outWidth);
    `, b = t ? "i32(uniforms.x_shape[1])" : "i32(uniforms.x_shape[2])", _ = t ? "i32(uniforms.x_shape[2])" : "i32(uniforms.x_shape[3])", T = t ? "row" : "col", x = t ? "col" : "row", $ = `
    let inChannels = i32(uniforms.w_shape[2]);
    let outWidth = ${t ? "i32(uniforms.result_shape[2])" : "i32(uniforms.result_shape[3])"};
    let outRow = ${T} / outWidth;
    let outCol = ${T} % outWidth;

    let WRow = ${x} / (i32(uniforms.w_shape[1]) * inChannels);
    let WCol = ${x} / inChannels % i32(uniforms.w_shape[1]);
    let xRow = outRow * uniforms.stride[0] + uniforms.dilation[0] * WRow - uniforms.pad[0];
    let xCol = outCol * uniforms.stride[1] + uniforms.dilation[1] * WCol - uniforms.pad[1];
    let xCh = ${x} % inChannels;
    var resData = ${ke(s, c)}(0.0);
    // The bounds checking is always needed since we use it to pad zero for
    // the 'same' padding type.
    if (xRow >= 0 && xRow < ${b} && xCol >= 0 && xCol < ${_}) {
      ${g}
      let xIndex = getIndexFromCoords4D(coord, vec4<i32>(uniforms.x_shape));
      ${p(s)}
    }
    return resData;`, S = t ? e && n ? `
    let col = colIn * ${s};
    ${$}` : `
    let col = colIn * ${s};
    if (row < uniforms.dim_a_outer && col < uniforms.dim_inner) {
      ${$}
    }
    return ${ke(s, c)}(0.0);` : n && r ? `
    let col = colIn * ${s};
    ${$}` : `
    let col = colIn * ${s};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${$}
    }
    return ${ke(s, c)}(0.0);`, I = t ? n && r ? m(u) : `
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${m(u)}
    }
    return ${ke(u, c)}(0.0);` : `
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_a_outer) {
      ${m(u)}
    }
    return ${ke(u, c)}(0.0);`, E = ke(d, c), A = t ? ke(s, c) : ke(u, c), z = t ? ke(u, c) : ke(s, c), v = Qe(i, E, c);
        return `
    fn mm_readA(batch: i32, row : i32, colIn : i32) -> ${A} {
      ${t ? S : I}
    }

    fn mm_readB(batch: i32, row : i32, colIn : i32) -> ${z} {
      ${t ? I : S}
    }

    fn mm_write(batch: i32, row : i32, colIn : i32, valueIn : ${E}) {
      let col = colIn * ${d};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer)
      {
      var value = valueIn;
      let outWidth = ${t ? "i32(uniforms.result_shape[2])" : "i32(uniforms.result_shape[3])"};
      ${y}
      ${$d(o)}
      ${v}
      setOutputAtCoords(coords[0], coords[1], coords[2], coords[3], value);
      }
    }`;
      }, Id = (t, e, r, n, o, i, s, u, d) => {
        let c = e.format === "NHWC", p = c ? t[0].dims[3] : t[0].dims[1], m = r[0], g = c ? r[2] : r[3], y = c ? r[1] : r[2], b = c ? r[3] : r[1], _ = c && (p % 4 === 0 || p % 3 === 0) && b % 4 === 0, T = c ? b : g * y, x = c ? g * y : b, $ = [8, 8, 1], S = n <= 8 ? [4, 1, 1] : [4, 4, 1], I = [Math.ceil(T / $[0] / S[0]), Math.ceil(x / $[1] / S[1]), Math.ceil(m / $[2] / S[2])];
        ie("verbose", () => `[conv2d_mm_webgpu] dispatch = ${I}`);
        let E = _ ? c && p % 4 !== 0 ? 3 : 4 : 1, A = $[1] * S[1], z = $[0] * S[0], v = Math.max($[0] * E, $[1]), R = n % A === 0, N = o % z === 0, F = i % v === 0, q = _ ? [E, 4, 4] : [1, 1, 1], X = [{ type: 6, data: n }, { type: 6, data: o }, { type: 6, data: i }, { type: 6, data: [e.pads[0], e.pads[1]] }, { type: 6, data: e.strides }, { type: 6, data: e.dilations }];
        Ye(e, X), X.push(...W(t[0].dims, t[1].dims));
        let B = ["rank", "rank"];
        s && (X.push(...W(t[2].dims)), B.push("rank")), X.push(...W(r));
        let L = (Q) => {
          let Y = [{ name: "dim_a_outer", type: "i32" }, { name: "dim_b_outer", type: "i32" }, { name: "dim_inner", type: "i32" }, { name: "pad", type: "i32", length: 2 }, { name: "stride", type: "i32", length: 2 }, { name: "dilation", type: "i32", length: 2 }];
          Xe(e, Y);
          let Z = _ ? 4 : 1, te = we(t[0].dataType), ae = `
      fn setOutputAtIndex(flatIndex : i32, value : ${_ ? `vec4<${te}>` : te}) {
        result[flatIndex] = ${_ ? `vec4<${te}>` : te}(value);
      }
      fn setOutputAtCoords(d0 : i32, d1 : i32, d2 : i32, d3 : i32, value : ${_ ? `vec4<${te}>` : te}) {
        let flatIndex = getOutputIndexFromCoords(vec4<i32>(d0, d1, d2, d3));
        setOutputAtIndex(flatIndex ${_ ? "/ 4" : ""}, value);
      }`, le = O("x", t[0].dataType, t[0].dims.length, E === 3 ? 1 : E), Me = O("w", t[1].dataType, t[1].dims.length, Z), ve = [le, Me], M = U("result", t[0].dataType, r.length, Z);
          if (s) {
            let G = O("bias", t[2].dataType, t[2].dims.length, Z);
            ve.push(G), ae += `
        fn getBiasByOutputCoords(coords : vec4<i32>) -> ${_ ? `vec4<${te}>` : te} {
          return bias[coords.${c ? "w" : "y"}${_ ? "/ 4" : ""}];
        }`;
          }
          return `
        ${xd("uniforms.result_strides")}
        //struct Uniforms { xShape : vec4<i32>, wShape : vec4<i32>, outShape : vec4<i32>,
        //  outShapeStrides: vec3<i32>, filterDims : vec2<i32>, pad : vec2<i32>, stride : vec2<i32>,
        //  dilation : vec2<i32>, dimAOuter : i32, dimBOuter : i32, dimInner : i32 };
        ${Q.registerUniforms(Y).declareVariables(...ve, M)}
        ${ae}
        ${Lh(c, R, N, F, s, e, q[0], q[1], q[2], te)}
        ${_ ? vo(S, $, te, void 0, !c, v) : $o(S, $, te, void 0, !c, v, false, void 0, u)}`;
        };
        return { name: "Conv2DMatMul", shaderCache: { hint: `${e.cacheKey};${E};${_};${R};${N};${F};${A};${z};${v}`, inputDependencies: B }, getRunData: () => ({ outputs: [{ dims: d ? d(r) : r, dataType: t[0].dataType }], dispatchGroup: { x: I[0], y: I[1], z: I[2] }, programUniforms: X }), getShaderSource: L };
      };
    });
    Od = V(() => {
      "use strict";
      J();
      nt();
      re();
      oe();
      St();
      nn();
      Wh = (t) => {
        let e = 1;
        for (let r = 0; r < t.length; r++) e *= t[r];
        return e;
      }, Ad = (t) => typeof t == "number" ? [t, t, t] : t, un = (t, e) => e <= 1 ? t : t + (t - 1) * (e - 1), Gh = (t, e, r, n = 1) => {
        let o = un(e, n);
        return Math.floor((t[0] * (r - 1) - r + o) / 2);
      }, Ed = (t, e, r, n, o) => {
        o == null && (o = Gh(t, e[0], n[0]));
        let i = [0, 0, 0, r];
        for (let s = 0; s < 3; s++) t[s] + 2 * o >= e[s] && (i[s] = Math.trunc((t[s] - e[s] + 2 * o) / n[s] + 1));
        return i;
      }, Hh = (t, e, r, n, o, i, s, u, d, c) => {
        let p, m, g, y;
        if (t === "VALID" && (t = 0), typeof t == "number") {
          p = { top: t, bottom: t, left: t, right: t, front: t, back: t };
          let b = Ed([e, r, n, 1], [u, d, c], 1, [o, i, s], t);
          m = b[0], g = b[1], y = b[2];
        } else if (Array.isArray(t)) {
          if (!t.every((_, T, x) => _ === x[0])) throw Error(`Unsupported padding parameter: ${t}`);
          p = { top: t[0], bottom: t[1], left: t[2], right: t[3], front: t[4], back: t[5] };
          let b = Ed([e, r, n, 1], [u, d, c], 1, [o, i, s], t[0]);
          m = b[0], g = b[1], y = b[2];
        } else if (t === "SAME_UPPER") {
          m = Math.ceil(e / o), g = Math.ceil(r / i), y = Math.ceil(n / s);
          let b = (m - 1) * o + u - e, _ = (g - 1) * i + d - r, T = (y - 1) * s + c - n, x = Math.floor(b / 2), $ = b - x, S = Math.floor(_ / 2), I = _ - S, E = Math.floor(T / 2), A = T - E;
          p = { top: S, bottom: I, left: E, right: A, front: x, back: $ };
        } else throw Error(`Unknown padding parameter: ${t}`);
        return { padInfo: p, outDepth: m, outHeight: g, outWidth: y };
      }, kd = (t, e, r, n, o, i = false, s = "channelsLast") => {
        let u, d, c, p, m;
        if (s === "channelsLast") [u, d, c, p, m] = t;
        else if (s === "channelsFirst") [u, m, d, c, p] = t;
        else throw new Error(`Unknown dataFormat ${s}`);
        let [g, , y, b, _] = e, [T, x, $] = Ad(r), [S, I, E] = Ad(n), A = un(y, S), z = un(b, I), v = un(_, E), { padInfo: R, outDepth: N, outHeight: F, outWidth: q } = Hh(o, d, c, p, T, x, $, A, z, v), X = i ? g * m : g, B = [0, 0, 0, 0, 0];
        return s === "channelsFirst" ? B = [u, X, N, F, q] : s === "channelsLast" && (B = [u, N, F, q, X]), { batchSize: u, dataFormat: s, inDepth: d, inHeight: c, inWidth: p, inChannels: m, outDepth: N, outHeight: F, outWidth: q, outChannels: X, padInfo: R, strideDepth: T, strideHeight: x, strideWidth: $, filterDepth: y, filterHeight: b, filterWidth: _, effectiveFilterDepth: A, effectiveFilterHeight: z, effectiveFilterWidth: v, dilationDepth: S, dilationHeight: I, dilationWidth: E, inShape: t, outShape: B, filterShape: e };
      }, Pd = (t, e, r, n, o, i) => {
        let s = i === "channelsLast", u = s ? t[0].dims[3] : t[0].dims[1], d = false, c = [64, 1, 1], p = { x: r.map(($, S) => S) }, m = [Math.ceil(Wh(p.x.map(($) => r[$])) / c[0]), 1, 1];
        ie("verbose", () => `[conv3d_naive_webgpu] dispatch = ${m}`);
        let g = d ? s && u % 4 !== 0 ? 3 : 4 : 1, y = k.size(r), b = [{ type: 12, data: y }, { type: 12, data: n }, { type: 12, data: o }, { type: 12, data: e.strides }, { type: 12, data: e.dilations }];
        Ye(e, b), b.push(...W(t[0].dims, t[1].dims));
        let _ = ["rank", "rank"], T = t.length === 3;
        T && (b.push(...W(t[2].dims)), _.push("rank")), b.push(...W(r));
        let x = ($) => {
          let S = [{ name: "output_size", type: "u32" }, { name: "filter_dims", type: "u32", length: n.length }, { name: "pads", type: "u32", length: o.length }, { name: "strides", type: "u32", length: e.strides.length }, { name: "dilations", type: "u32", length: e.dilations.length }];
          Xe(e, S);
          let I = d ? 4 : 1, E = we(t[0].dataType), A = O("x", t[0].dataType, t[0].dims.length, g === 3 ? 1 : g), z = O("W", t[1].dataType, t[1].dims.length, I), v = [A, z], R = U("result", t[0].dataType, r.length, I), N = "";
          if (T) {
            let X = O("bias", t[2].dataType, t[2].dims.length, I);
            v.push(X), N += `
        fn getBiasByOutputCoords(coords : array<u32, 5>) -> ${d ? `vec4<${E}>` : E} {
          return bias[${s ? j("coords", 4, 5) : j("coords", 1, 5)}${d ? "/ 4" : ""}];
        }`;
          }
          let F = ke(g, E), q = Qe(e, F, E);
          return `
            ${N}
            fn getX(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${A.getByIndices("aIndices")};
            }
            fn getW(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${z.getByIndices("aIndices")};
            }
          ${$.registerUniforms(S).declareVariables(...v, R)}
          ${$.mainStart()}
          ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
              let coords = ${R.offsetToIndices("global_idx")};
              let batch = ${j("coords", 0, A.rank)};
              let d2 = ${s ? j("coords", A.rank - 1, A.rank) : j("coords", 1, A.rank)};
              let xFRCCorner = vec3<u32>(${s ? j("coords", 1, A.rank) : j("coords", 2, A.rank)},
              ${s ? j("coords", 2, A.rank) : j("coords", 3, A.rank)},
              ${s ? j("coords", 3, A.rank) : j("coords", 4, A.rank)}) * uniforms.strides - uniforms.pads;
              let xFCorner = xFRCCorner.x;
              let xRCorner = xFRCCorner.y;
              let xCCorner = xFRCCorner.z;
              let xShapeY = ${s ? j("uniforms.x_shape", 1, A.rank) : j("uniforms.x_shape", 2, A.rank)};
              let xShapeZ = ${s ? j("uniforms.x_shape", 2, A.rank) : j("uniforms.x_shape", 3, A.rank)};
              let xShapeW = ${s ? j("uniforms.x_shape", 3, A.rank) : j("uniforms.x_shape", 4, A.rank)};
              let xShapeU = ${s ? j("uniforms.x_shape", 4, A.rank) : j("uniforms.x_shape", 1, A.rank)};
              let inputDepthNearestVec4 = (xShapeU / 4) * 4;
              let inputDepthVec4Remainder = xShapeU % 4;

              var value = 0.0;
              for (var wF = 0u; wF < uniforms.filter_dims[0]; wF++) {
                let xF = xFCorner + wF * uniforms.dilations[0];
                if (xF < 0 || xF >= xShapeY) {
                  continue;
                }

                for (var wR = 0u; wR < uniforms.filter_dims[1]; wR++) {
                  let xR = xRCorner + wR * uniforms.dilations[1];
                  if (xR < 0 || xR >= xShapeZ) {
                    continue;
                  }

                  for (var wC = 0u; wC < uniforms.filter_dims[2]; wC++) {
                    let xC = xCCorner + wC * uniforms.dilations[2];
                    if (xC < 0 || xC >= xShapeW) {
                      continue;
                    }

                    for (var d1 = 0u; d1 < inputDepthNearestVec4; d1 += 4) {
                      ${s ? `let xValues = vec4<f32>(
                               getX(batch, xF, xR, xC, d1),
                               getX(batch, xF, xR, xC, d1 + 1),
                               getX(batch, xF, xR, xC, d1 + 2),
                               getX(batch, xF, xR, xC, d1 + 3));
                            ` : `let xValues = vec4<f32>(
                               getX(batch, d1, xF, xR, xC),
                               getX(batch, d1 + 1, xF, xR, xC),
                               getX(batch, d1 + 2, xF, xR, xC),
                               getX(batch, d1 + 3, xF, xR, xC));
                            `}
                            let wValues = vec4<f32>(
                              getW(d2, d1, wF, wR, wC),
                              getW(d2, d1 + 1, wF, wR, wC),
                              getW(d2, d1 + 2, wF, wR, wC),
                              getW(d2, d1 + 3, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                    if (inputDepthVec4Remainder == 1) {
                        ${s ? `value += getX(batch, xF, xR, xC, inputDepthNearestVec4)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);` : `value += getX(batch, inputDepthNearestVec4, xF, xR, xC)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`}
                    } else if (inputDepthVec4Remainder == 2) {
                      ${s ? `let xValues = vec2<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1));
                      ` : `let xValues = vec2<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC));
                    `}
                    let wValues = vec2<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC));
                      value += dot(xValues, wValues);
                    } else if (inputDepthVec4Remainder == 3) {
                      ${s ? `let xValues = vec3<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 2));
                      ` : `let xValues = vec3<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 2, xF, xR, xC));
                    `}
                    let wValues = vec3<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 2, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                  }
                }
              }
              ${T ? "value = value + getBiasByOutputCoords(coords)" : ""};
              ${q}
              result[global_idx] = f32(value);
          }`;
        };
        return { name: "Conv3DNaive", shaderCache: { hint: `${e.cacheKey};${s};${g};${T}`, inputDependencies: _ }, getRunData: () => ({ outputs: [{ dims: r, dataType: t[0].dataType }], dispatchGroup: { x: m[0], y: m[1], z: m[2] }, programUniforms: b }), getShaderSource: x };
      };
    });
    Dd = V(() => {
      "use strict";
      J();
      re();
      oe();
      St();
      zd = (t, e, r, n) => {
        let o = t.length > 2, i = o ? "value += b[output_channel];" : "", s = t[0].dims, u = t[1].dims, d = e.format === "NHWC", c = d ? r[3] : r[1], p = c / e.group, m = d && p >= 4 ? fe(c) : 1, g = k.size(r) / m, y = [{ type: 12, data: g }, { type: 12, data: e.dilations }, { type: 12, data: [e.strides[0], e.strides[1]] }, { type: 12, data: [e.pads[0], e.pads[1]] }, { type: 12, data: p }];
        Ye(e, y), y.push(...W(s, [u[0], u[1], u[2], u[3] / m]));
        let b = o ? ["rank", "rank", "rank"] : ["rank", "rank"];
        y.push(...W([r[0], r[1], r[2], r[3] / m]));
        let _ = (T) => {
          let x = U("output", t[0].dataType, r.length, m), $ = we(x.type.tensor), S = Qe(e, x.type.value, $), I = O("x", t[0].dataType, s.length), E = O("w", t[1].dataType, u.length, m), A = [I, E];
          o && A.push(O("b", t[2].dataType, t[2].dims, m));
          let z = [{ name: "output_size", type: "u32" }, { name: "dilations", type: "u32", length: e.dilations.length }, { name: "strides", type: "u32", length: 2 }, { name: "pads", type: "u32", length: 2 }, { name: "output_channels_per_group", type: "u32" }];
          Xe(e, z);
          let v = d ? `
      for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[0]; wHeight++) {
        let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

        if (xHeight < 0u || xHeight >= uniforms.x_shape[1]) {
          continue;
        }

        for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[1]; wWidth++) {
          let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
          if (xWidth < 0u || xWidth >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[2]; wInChannel++) {
            let input_channel = in_channel_offset + wInChannel;
            let xVal = ${I.get("batch", "xHeight", "xWidth", "input_channel")};
            let wVal = ${E.get("wHeight", "wWidth", "wInChannel", "output_channel")};
            value += xVal * wVal;
          }
        }
      }
      ` : `
      for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[1]; wInChannel++) {
        let input_channel = in_channel_offset + wInChannel;
        for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[2]; wHeight++) {
          let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

          if (xHeight < 0u || xHeight >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[3]; wWidth++) {
            let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
            if (xWidth < 0u || xWidth >= uniforms.x_shape[3]) {
              continue;
            }

            let xVal = ${I.get("batch", "input_channel", "xHeight", "xWidth")};
            let wVal = ${E.get("output_channel", "wInChannel", "wHeight", "wWidth")};
            value += xVal * wVal;
          }
        }
      }
      `;
          return `
  ${T.registerUniforms(z).declareVariables(...A, x)}

  ${T.mainStart()}
    ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let outputIndices = ${x.offsetToIndices("global_idx")};
    let batch: u32 = outputIndices[0];
    let output_channel: u32 = outputIndices[${d ? 3 : 1}];
    let xRCCorner: vec2<u32> = vec2<u32>(outputIndices[${d ? 1 : 2}], outputIndices[${d ? 2 : 3}]) * uniforms.strides - uniforms.pads;
    let group_id: u32 = output_channel * ${m} / uniforms.output_channels_per_group;
    var in_channel_offset = group_id * uniforms.w_shape[${d ? 2 : 1}];

    var value: ${x.type.value} = ${x.type.value}(0);
    ${v}
    ${i}
    ${S}
    ${x.setByOffset("global_idx", "value")}
  }`;
        };
        return { name: "GroupedConv", shaderCache: { hint: `${e.cacheKey}_${m}`, inputDependencies: b }, getRunData: () => ({ outputs: [{ dims: n ? n(r) : r, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(g / 64) }, programUniforms: y }), getShaderSource: _ };
      }, Bd = (t, e, r, n) => {
        let o = t.length > 2, i = fe(r[3]), s = fe(r[2]), u = k.size(r) / i / s, d = [t[0].dims[0], t[0].dims[1], t[0].dims[2], t[0].dims[3] / i], c = [t[1].dims[0], t[1].dims[1], t[1].dims[2], t[1].dims[3] / i], p = [r[0], r[1], r[2], r[3] / i], m = [{ type: 12, data: u }, { type: 6, data: [e.strides[0], e.strides[1]] }, { type: 6, data: [e.pads[0], e.pads[1]] }];
        Ye(e, m), m.push(...W(d, c, p));
        let g = (s - 1) * e.strides[1] + c[1], y = (b) => {
          let _ = U("output", t[0].dataType, p.length, i), T = we(_.type.tensor), x = Qe(e, _.type.value, T), $ = O("x", t[0].dataType, d.length, i), S = O("w", t[1].dataType, c.length, i), I = [$, S];
          o && I.push(O("b", t[2].dataType, t[2].dims, i));
          let E = o ? "value += b[output_channel];" : "", A = [{ name: "output_size", type: "u32" }, { name: "strides", type: "i32", length: 2 }, { name: "pads", type: "i32", length: 2 }];
          return Xe(e, A), `
  ${b.registerUniforms(A).declareVariables(...I, _)}
  ${b.mainStart()}
    ${b.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let width0 = uniforms.output_shape[3];
    let output_channel = global_idx % width0;
    var index1 = global_idx / width0;
    let width1 = uniforms.output_shape[2] / ${s}u;
    let col = (index1 % width1) * ${s}u;
    index1 = index1 / width1;
    let row = index1 % uniforms.output_shape[1];
    let batch = index1 / uniforms.output_shape[1];

    let x_corner = vec2<i32>(i32(row), i32(col)) * uniforms.strides - uniforms.pads;

    var x_vals: array<${$.type.value}, ${g}>;
    var values: array<${_.type.value}, ${s}>;
    let input_channel = output_channel;
    // Use constant instead of uniform can give better performance for w's height/width.
    for (var w_height: u32 = 0u; w_height < ${c[0]}; w_height++) {
      let x_height = x_corner.x + i32(w_height);
      if (x_height >= 0 && u32(x_height) < uniforms.x_shape[1]) {
        for (var i = 0; i < ${g}; i++) {
          let x_width = x_corner.y + i;
          if (x_width >= 0 && u32(x_width) < uniforms.x_shape[2]) {
            x_vals[i] = ${$.get("batch", "u32(x_height)", "u32(x_width)", "input_channel")};
          } else {
            x_vals[i] = ${$.type.value}(0);
          }
        }
        for (var w_width: u32 = 0u; w_width < ${c[1]}; w_width++) {
          let w_val = ${S.get("w_height", "w_width", "0", "output_channel")};
          for (var i = 0u; i < ${s}u; i++) {
            values[i] = fma(x_vals[i * u32(uniforms.strides[1]) + w_width], w_val, values[i]);
          }
        }
      }
    }

    for (var i = 0u; i < ${s}u; i++) {
      var value = values[i];
      ${E}
      ${x}
      ${_.set("batch", "row", "col + i", "output_channel", "value")};
    }
  }`;
        };
        return { name: "GroupedConv-Vectorize", shaderCache: { hint: `${e.cacheKey};${i};${s};${g};${c[0]};${c[1]}`, inputDependencies: o ? ["rank", "rank", "type"] : ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: n ? n(r) : r, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(u / 64) }, programUniforms: m }), getShaderSource: y };
      };
    });
    Rd = V(() => {
      "use strict";
      re();
      Cd();
      Od();
      sn();
      Dd();
      St();
      an();
      pt();
      Fh = (t, e, r, n, o, i) => {
        let s = t[0], u = t.slice(i ? 1 : 2, i ? 3 : 4), d = u.length, c = e[0], m = e.slice(2).map((b, _) => b + (b - 1) * (r[_] - 1)), y = u.map((b, _) => b + n[_] + n[_ + d]).map((b, _) => Math.floor((b - m[_] + o[_]) / o[_]));
        return y.splice(0, 0, s), y.splice(i ? 3 : 1, 0, c), y;
      }, xo = [2, 3, 1, 0], qh = (t, e) => {
        if (!t || t.length !== 2 && t.length !== 3) throw new Error("Conv requires 2 or 3 inputs");
        if (t[0].dims.length > 5) throw new Error("greater than 5D is not supported");
        if (t[0].dims.length !== t[1].dims.length) throw new Error("filter does not have same dimension as input");
        let r = t[0].dims[e.format === "NHWC" ? t[0].dims.length - 1 : 1], n = t[1].dims[1] * e.group;
        if (r !== n) throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");
        if (t.length === 3 && (t[2].dims.length !== 1 || t[1].dims[0] !== t[2].dims[0])) throw new Error("invalid bias");
        let o = t[0].dims.length - 2;
        if (e.dilations.length !== o) throw new Error(`dilations should be ${o}D`);
        if (e.strides.length !== o) throw new Error(`strides should be ${o}D`);
        if (e.pads.length !== o * 2) throw new Error(`pads should be ${o * 2}D`);
        if (e.kernelShape.length !== 0 && e.kernelShape.length !== t[1].dims.length - 2) throw new Error("invalid kernel shape");
      }, So = (t, e) => {
        let r = t.kernelShape.slice();
        r.length < e[1].dims.length - 2 && r.push(...Array(e[1].dims.length - 2 - r.length).fill(0));
        for (let i = 2; i < e[1].dims.length; ++i) r[i - 2] === 0 && (r[i - 2] = e[1].dims[i]);
        let n = t.pads.slice();
        zt.adjustPadsBasedOnAutoPad(e[0].dims, t.strides, t.dilations, r, n, t.format === "NHWC", t.autoPad);
        let o = Object.assign({}, t);
        return Object.assign(o, { kernelShape: r, pads: n }), o;
      }, To = (t) => {
        let e = rn(t), r = t.format, n = ["NOTSET", "VALID", "SAME_UPPER", "SAME_LOWER"][t.auto_pad], o = t.dilations, i = t.group, s = t.kernel_shape, u = t.pads, d = t.strides, c = t.w_is_const();
        return { autoPad: n, format: r, dilations: o, group: i, kernelShape: s, pads: u, strides: d, wIsConst: c, ...e, cacheKey: `${t.format};${e.activation};` };
      }, Md = (t, e, r, n) => {
        let o = r.format === "NHWC", i = Fh(e[0].dims, e[1].dims, r.dilations, r.pads, r.strides, o);
        if (r.group !== 1) {
          let A = [e[0]];
          if (o) {
            let v = t.kernelCustomData.wT ?? t.compute(Be(e[1], xo), { inputs: [1], outputs: [r.wIsConst ? -2 : -1] })[0];
            r.wIsConst && !t.kernelCustomData.wT && (t.kernelCustomData.wT = v), A.push(v);
          } else A.push(e[1]);
          e.length === 3 && A.push(e[2]), !t.adapterInfo.isArchitecture("ampere") && o && e[1].dims[0] === r.group && e[1].dims[1] === 1 && r.dilations[0] === 1 && r.dilations[1] === 1 ? t.compute(Bd(A, r, i, n), { inputs: A }) : t.compute(zd(A, r, i, n), { inputs: A });
          return;
        }
        let s = e.length === 3, u = e[0].dims[o ? 1 : 2], d = e[0].dims[o ? 2 : 3], c = e[0].dims[o ? 3 : 1], p = e[1].dims[2], m = e[1].dims[3], g = i[o ? 1 : 2], y = i[o ? 2 : 3], b = i[o ? 3 : 1], _ = o && p === u && m === d && r.pads[0] === 0 && r.pads[1] === 0;
        if (_ || p === 1 && m === 1 && r.dilations[0] === 1 && r.dilations[1] === 1 && r.strides[0] === 1 && r.strides[1] === 1 && r.pads[0] === 0 && r.pads[1] === 0) {
          let A = i[0], z, v, R, N = [];
          if (o) {
            let X = t.kernelCustomData.wT ?? t.compute(Be(e[1], xo), { inputs: [1], outputs: [r.wIsConst ? -2 : -1] })[0];
            if (r.wIsConst && !t.kernelCustomData.wT && (t.kernelCustomData.wT = X), _) {
              let B = u * d * c;
              z = e[0].reshape([1, A, B]), v = X.reshape([1, B, b]), R = [1, A, b];
            } else z = e[0].reshape([A, u * d, c]), v = X.reshape([1, c, b]), R = [A, g * y, b];
            N.push(z), N.push(v);
          } else z = e[0].reshape([A, c, u * d]), v = e[1].reshape([1, b, c]), R = [A, b, g * y], N.push(v), N.push(z);
          s && N.push(e[2]);
          let F = R[2], q = N[0].dims[N[0].dims.length - 1];
          F < 8 && q < 8 ? t.compute(on(N, r, i, R, o, n), { inputs: N }) : t.compute(ar(N, r, i, R, o, n), { inputs: N });
          return;
        }
        let T = true, x = t.kernelCustomData.wT ?? t.compute(Be(e[1], xo), { inputs: [1], outputs: [r.wIsConst ? -2 : -1] })[0];
        r.wIsConst && !t.kernelCustomData.wT && (t.kernelCustomData.wT = x);
        let $ = [e[0], x];
        s && $.push(e[2]);
        let S = o ? g * y : b, I = o ? b : g * y, E = p * m * c;
        t.compute(Id($, r, i, S, I, E, s, T, n), { inputs: $ });
      }, Kh = (t, e) => {
        let r = e.format === "NHWC", n = [t.inputs[0].reshape(r ? [t.inputs[0].dims[0], 1, t.inputs[0].dims[1], t.inputs[0].dims[2]] : [t.inputs[0].dims[0], t.inputs[0].dims[1], 1, t.inputs[0].dims[2]]), t.inputs[1].reshape([t.inputs[1].dims[0], t.inputs[1].dims[1], 1, t.inputs[1].dims[2]])];
        t.inputs.length === 3 && n.push(t.inputs[2]);
        let o = [0, e.pads[0], 0, e.pads[1]], i = [1].concat(e.strides), s = [1].concat(e.dilations), u = [1].concat(e.kernelShape), d = So({ ...e, pads: o, strides: i, dilations: s, kernelShape: u }, n);
        Md(t, n, d, (c) => r ? [c[0], c[2], c[3]] : [c[0], c[1], c[3]]);
      }, jh = (t, e, r) => {
        let n = r.format === "NHWC" ? "channelsLast" : "channelsFirst", o = So(r, e), i = r.autoPad === "NOTSET" ? r.pads : r.autoPad, s = kd(e[0].dims, e[1].dims, r.strides, r.dilations, i, false, n);
        t.compute(Pd(e, o, s.outShape, [s.filterDepth, s.filterHeight, s.filterWidth], [s.padInfo.front, s.padInfo.top, s.padInfo.left], n));
      }, Io = (t, e) => {
        if (qh(t.inputs, e), t.inputs[0].dims.length === 3) Kh(t, e);
        else if (t.inputs[0].dims.length === 5) jh(t, t.inputs, e);
        else {
          let r = So(e, t.inputs);
          Md(t, t.inputs, r);
        }
      };
    });
    Nd = V(() => {
      "use strict";
      J();
      nt();
      re();
      oe();
      Ud = (t, e, r) => {
        let n = t.length > 2, o = e.outputShape, i = e.format === "NHWC", s = e.group, u = t[1].dims, d = u[2] / s, c = u[3], p = i ? fe(d) : 1, m = i && c === 1 && d >= 4, g = m ? Math.floor(d / 4) * 4 : Math.floor(d / p) * p, y = d - g, b = i ? fe(c) : 1, _ = i ? c === 1 ? p : b : 1, T = k.size(o) / b, x = [Math.ceil(T / 64), 1, 1];
        ie("verbose", () => `[conv2d_backprop_webgpu] dispatch = ${x}`);
        let $ = ["rank", "rank"], S = [e.strides[0], e.strides[1]], I = [e.kernelShape[i ? 1 : 2], e.kernelShape[i ? 2 : 3]], E = [e.dilations[0], e.dilations[1]], A = [I[0] + (e.dilations[0] <= 1 ? 0 : (e.kernelShape[i ? 1 : 2] - 1) * (e.dilations[0] - 1)), I[1] + (e.dilations[1] <= 1 ? 0 : (e.kernelShape[i ? 2 : 3] - 1) * (e.dilations[1] - 1))], z = [A[0] - 1 - Math.floor((e.pads[0] + e.pads[2]) / 2), A[1] - 1 - Math.floor((e.pads[1] + e.pads[3]) / 2)], v = [{ type: 12, data: T }, { type: 12, data: S }, { type: 12, data: I }, { type: 12, data: E }, { type: 12, data: A }, { type: 6, data: z }, { type: 12, data: g }, { type: 12, data: d }, { type: 12, data: c }, ...W(t[0].dims, t[1].dims)];
        n && (v.push(...W(t[2].dims)), $.push("rank")), v.push(...W(o));
        let R = (N) => {
          let F = [{ name: "output_size", type: "u32" }, { name: "strides", type: "u32", length: S.length }, { name: "filter_dims", type: "u32", length: I.length }, { name: "dilations", type: "u32", length: I.length }, { name: "effective_filter_dims", type: "u32", length: A.length }, { name: "pads", type: "i32", length: z.length }, { name: "input_channels_per_group_int", type: "u32" }, { name: "input_channels_per_group", type: "u32" }, { name: "output_channels_per_group", type: "u32" }], q = we(t[0].dataType), X = i ? 1 : 2, B = i ? 2 : 3, L = i ? 3 : 1, Q = O("W", t[1].dataType, t[1].dims.length, _), Y = O("Dy", t[0].dataType, t[0].dims.length, p), Z = [Y, Q];
          n && Z.push(O("bias", t[2].dataType, [o[L]].length, b));
          let te = U("result", t[0].dataType, o.length, b), ae = () => {
            let ve = "";
            if (m) p === 4 ? ve += `
        let xValue = ${Y.getByOffset("x_offset")};
        let wValue = ${Q.getByOffset("w_offset")};
        dotProd = dotProd + dot(xValue, wValue);
        x_offset += 1u;
        w_offset += 1u;` : p === 2 ? ve += `
          dotProd = dotProd + dot(vec4<${q}>(${Y.getByOffset("x_offset")}, ${Y.getByOffset("x_offset + 1u")}), vec4<${q}>(${Q.getByOffset("w_offset")}, ${Q.getByOffset("w_offset + 1u")}));
          x_offset += 2u;
          w_offset += 2u;` : p === 1 && (ve += `
          dotProd = dotProd + dot(vec4<${q}>(${Y.getByOffset("x_offset")}, ${Y.getByOffset("x_offset + 1u")}, ${Y.getByOffset("x_offset + 2u")}, ${Y.getByOffset("x_offset + 3u")}), vec4<${q}>(${Q.getByOffset("w_offset")}, ${Q.getByOffset("w_offset + 1u")}, ${Q.getByOffset("w_offset + 2u")}, ${Q.getByOffset("w_offset + 3u")}));
          x_offset += 4u;
          w_offset += 4u;`);
            else if (ve += `
                  let xValue = ${i ? Y.getByOffset(`${Y.indicesToOffset(`${Y.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${p}`) : Y.get("batch", "inputChannel", "idyR", "idyC")};
        `, p === 1) ve += `
          let w_offset = ${Q.indicesToOffset(`${Q.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel, wOutChannel)`)};
          let wValue = ${Q.getByOffset(`w_offset / ${_}`)};
          dotProd = dotProd + xValue * wValue;`;
            else for (let M = 0; M < p; M++) ve += `
            let wValue${M} = ${Q.getByOffset(`${Q.indicesToOffset(`${Q.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel + ${M}, wOutChannel)`)} / ${_}`)};
            dotProd = dotProd + xValue[${M}] * wValue${M};`;
            return ve;
          }, le = () => {
            if (y === 0) return "";
            if (!m) throw new Error(`packInputAs4 ${m} is not true.`);
            let ve = "";
            if (p === 1) {
              ve += "dotProd = dotProd";
              for (let M = 0; M < y; M++) ve += `
            + ${Y.getByOffset(`x_offset + ${M}`)} * ${Q.getByOffset(`w_offset + ${M}`)}`;
              ve += ";";
            } else if (p === 2) {
              if (y !== 2) throw new Error(`Invalid inputChannelsRemainder ${y}.`);
              ve += `
          let xValue = ${Y.getByOffset("x_offset")};
          let wValue = ${Q.getByOffset("w_offset")};
          dotProd = dotProd + dot(xValue, wValue);`;
            }
            return ve;
          }, Me = `
            let outputIndices = ${te.offsetToIndices(`global_idx * ${b}`)};
            let batch = ${te.indicesGet("outputIndices", 0)};
            let d1 = ${te.indicesGet("outputIndices", L)};
            let r = ${te.indicesGet("outputIndices", X)};
            let c = ${te.indicesGet("outputIndices", B)};
            let dyCorner = vec2<i32>(i32(r), i32(c)) - uniforms.pads;
            let dyRCorner = dyCorner.x;
            let dyCCorner = dyCorner.y;
            let groupId = d1 / uniforms.output_channels_per_group;
            let wOutChannel = d1 - groupId * uniforms.output_channels_per_group;
            // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
            // ? = to be determined. : = across all values in that axis.
            var dotProd = ${te.type.value}(0.0);
            var wR: u32 = 0;
            if (uniforms.dilations.x == 1) {
              // Minimum wR >= 0 that satisfies (dyRCorner + wR) % (uniforms.strides.x) == 0
              wR = u32(((dyRCorner + i32(uniforms.strides.x) - 1) / i32(uniforms.strides.x)) * i32(uniforms.strides.x) - dyRCorner);
            }
            for (; wR < uniforms.effective_filter_dims.x; wR = wR + 1) {
              if (wR % uniforms.dilations.x != 0) {
                continue;
              }
              let dyR = (${q}(dyRCorner) + ${q}(wR)) / ${q}(uniforms.strides[0]);
              let wRPerm = uniforms.filter_dims.x - 1 - wR / uniforms.dilations.x;
              if (dyR < 0.0 || dyR >= ${q}(uniforms.Dy_shape[${X}]) || fract(dyR) > 0.0 ||
                  wRPerm < 0) {
                continue;
              }
              let idyR: u32 = u32(dyR);
              var wC: u32 = 0;
              if (uniforms.dilations.y == 1) {
                // Minimum wC >= 0 that satisfies (dyCCorner + wC) % (uniforms.strides.y) == 0
                wC = u32(((dyCCorner + i32(uniforms.strides.y) - 1) / i32(uniforms.strides.y)) * i32(uniforms.strides.y) - dyCCorner);
              }
              for (; wC < uniforms.effective_filter_dims.y; wC = wC + 1) {
                if (wC % uniforms.dilations.y != 0) {
                  continue;
                }
                let dyC = (${q}(dyCCorner) + ${q}(wC)) / ${q}(uniforms.strides.y);
                let wCPerm = uniforms.filter_dims.y - 1 - wC / uniforms.dilations.y;
                if (dyC < 0.0 || dyC >= ${q}(uniforms.Dy_shape[${B}]) ||
                    fract(dyC) > 0.0 || wCPerm < 0) {
                  continue;
                }
                let idyC: u32 = u32(dyC);
                var inputChannel = groupId * uniforms.input_channels_per_group;
                ${m ? `
                var x_offset = ${Y.indicesToOffset(`${Y.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${p};
                var w_offset = ${Q.indicesToOffset(`${Q.type.indices}(wRPerm, wCPerm, inputChannel, wOutChannel)`)} / ${_};
                  ` : ""}
                for (var d2: u32 = 0; d2 < uniforms.input_channels_per_group_int; d2 = d2 + ${m ? 4 : p}) {
                  ${ae()}
                  inputChannel = inputChannel + ${m ? 4 : p};
                }
                ${le()}
                wC = wC + uniforms.strides.y - 1;
              }
              wR = wR + uniforms.strides[0] - 1;
            }
            let value = dotProd${n ? ` + bias[d1 / ${b}]` : ""};
            ${te.setByOffset("global_idx", "value")};
          `;
          return `
    ${N.registerUniforms(F).declareVariables(...Z, te)}
      ${N.mainStart()}
      ${N.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")};
    ${Me}}`;
        };
        return { name: "ConvTranspose2D", shaderCache: { hint: `${e.cacheKey};${p}${_}${b}${m}${y}`, inputDependencies: $ }, getRunData: () => ({ dispatchGroup: { x: x[0], y: x[1], z: x[2] }, outputs: [{ dims: r ? r(o) : o, dataType: t[0].dataType }], programUniforms: v }), getShaderSource: R };
      };
    });
    Hd = V(() => {
      "use strict";
      Nd();
      St();
      pt();
      Zh = (t, e, r, n, o, i) => (t - 1) * e + r + (n - 1) * o + 1 - i, Qh = (t, e, r, n, o) => {
        let i = Math.floor(t / 2);
        e === "SAME_UPPER" ? (r[n] = i, r[o] = t - i) : e === "SAME_LOWER" && (r[n] = t - i, r[o] = i);
      }, Yh = (t, e, r, n, o, i, s, u, d, c) => {
        let p = t.length - 2, m = c.length === 0;
        d.length < p && d.push(...Array(p - d.length).fill(0));
        let g = t[0], y = e[u ? 3 : 1] * o;
        for (let b = 0, _ = t.length - p - (u ? 1 : 0); b < p; ++b, ++_) {
          let T = t[_], x = m ? T * s[b] : c[b], $ = Zh(T, s[b], i[b], e[_], r[b], x);
          Qh($, n, i, b, b + p), m && c.push(s[b] * (T - 1) + d[b] + (e[_] - 1) * r[b] + 1 - i[b] - i[b + p]);
        }
        c.splice(0, 0, g), c.splice(u ? 3 : 1, 0, y);
      }, Vd = (t, e) => {
        let r = t.kernelShape.slice();
        if (t.kernelShape.length === 0 || t.kernelShape.reduce((m, g) => m * g, 1) === 0) {
          r.length = 0;
          for (let m = 2; m < e[1].dims.length; ++m) r.push(e[1].dims[m]);
        }
        let n = t.format === "NHWC";
        r.splice(0, 0, e[1].dims[0]), r.splice(n ? 3 : 1, 0, e[1].dims[1]);
        let o = t.pads.slice(), i = t.outputShape.slice(), s = t.outputPadding.slice(), u = e[0].dims, d = t.dilations.slice();
        if (d.reduce((m, g) => m + g, 0) === 0) {
          let m = e[0].dims.length - 2;
          d = new Array(m).fill(1);
        }
        let c = t.strides.slice();
        if (c.reduce((m, g) => m + g, 0) === 0) {
          let m = e[0].dims.length - 2;
          c = new Array(m).fill(1);
        }
        Yh(u, r, d, t.autoPad, t.group, o, c, n, s, i);
        let p = Object.assign({}, t);
        return Object.assign(p, { kernelShape: r, pads: o, outputPadding: s, outputShape: i, dilations: d, strides: c }), p;
      }, Ld = (t) => {
        let e = rn(t), r = t.format, n = ["NOTSET", "VALID", "SAME_UPPER", "SAME_LOWER"][typeof t.autoPad > "u" ? 0 : t.autoPad], o = t.dilations, i = t.group ?? 1, s = t.kernelShape, u = t.pads, d = t.strides, c = t.wIsConst(), p = t.outputPadding, m = t.outputShape;
        return { autoPad: n, format: r, dilations: o, group: i, kernelShape: s, outputPadding: p, outputShape: m, pads: u, strides: d, wIsConst: c, ...e, cacheKey: `${t.format};${e.activation};` };
      }, Xh = (t, e) => {
        if (!t || t.length !== 2 && t.length !== 3) throw new Error("Conv requires 2 or 3 inputs");
        if (t[0].dims.length !== 4 && t[0].dims.length !== 3) throw new Error("currently only support 2-dimensional conv");
        if (t[0].dims.length !== t[1].dims.length) throw new Error("filter does not have same dimension as input");
        let r = t[0].dims[e.format === "NHWC" ? t[0].dims.length - 1 : 1], n = t[1].dims[0];
        if (r !== n) throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");
        let o = t[1].dims[1] * e.group;
        if (t.length === 3 && (t[2].dims.length !== 1 || t[2].dims[0] !== o)) throw new Error("invalid bias");
        let i = t[0].dims.length - 2;
        if (e.dilations.reduce((p, m) => p + m, 0) > 0 && e.dilations.length !== i) throw new Error(`dilations should be ${i}D`);
        if (e.strides.reduce((p, m) => p + m, 0) > 0 && e.strides.length !== i) throw new Error(`strides should be ${i}D`);
        if (e.pads.reduce((p, m) => p + m, 0) > 0 && e.pads.length !== i * 2) throw new Error(`pads should be ${i * 2}D`);
        if (e.outputPadding.length !== i && e.outputPadding.length !== 0) throw new Error(`output_padding should be ${i}D`);
        if (e.kernelShape.reduce((p, m) => p + m, 0) > 0 && e.kernelShape.length !== 0 && e.kernelShape.length !== t[1].dims.length - 2) throw new Error("invalid kernel shape");
        if (e.outputShape.length !== 0 && e.outputShape.length !== t[0].dims.length - 2) throw new Error("invalid output shape");
      }, Wd = (t, e, r, n) => {
        let o = t.kernelCustomData.wT ?? t.compute(Be(e[1], [2, 3, 0, 1]), { inputs: [1], outputs: [r.wIsConst ? -2 : -1] })[0];
        r.wIsConst && !t.kernelCustomData.wT && (t.kernelCustomData.wT = o);
        let i = [e[0], o];
        e.length === 3 && i.push(e[2]), t.compute(Ud(i, r, n), { inputs: i });
      }, Jh = (t, e) => {
        let r = e.format === "NHWC", n = [t.inputs[0].reshape(r ? [t.inputs[0].dims[0], 1, t.inputs[0].dims[1], t.inputs[0].dims[2]] : [t.inputs[0].dims[0], t.inputs[0].dims[1], 1, t.inputs[0].dims[2]]), t.inputs[1].reshape([t.inputs[1].dims[0], t.inputs[1].dims[1], 1, t.inputs[1].dims[2]])];
        t.inputs.length === 3 && n.push(t.inputs[2]);
        let o = e.kernelShape;
        (o.length === 0 || o[0] === 0) && (o = [t.inputs[1].dims[2]]);
        let i = e.dilations;
        (i.length === 0 || i[0] === 0) && (i = [1]);
        let s = e.strides;
        (s.length === 0 || s[0] === 0) && (s = [1]);
        let u = e.pads;
        u.length === 0 && (u = [0, 0]), u = [0, u[0], 0, u[1]], s = [1].concat(s), i = [1].concat(i), o = [1].concat(o);
        let d = e.outputPadding;
        d = [0].concat(d);
        let c = Vd({ ...e, pads: u, strides: s, dilations: i, kernelShape: o, outputPadding: d }, n);
        Wd(t, n, c, (p) => r ? [p[0], p[2], p[3]] : [p[0], p[1], p[3]]);
      }, Gd = (t, e) => {
        if (Xh(t.inputs, e), t.inputs[0].dims.length === 3) Jh(t, e);
        else {
          let r = Vd(e, t.inputs);
          Wd(t, t.inputs, r);
        }
      };
    });
    Kd = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      eg = (t, e, r, n) => {
        let o = k.size(e), i = e.length, s = O("input", t, i), u = U("output", t, i), d = r.dataType === 6 ? r.getInt32Array()[0] : Number(r.getBigInt64Array()[0]), c = k.normalizeAxis(d, i), p = (m) => {
          let g = ` i32(${s.indicesGet("inputIndices", "uniforms.axis")}) `, y = j("uniforms.input_shape", "uniforms.axis", i), b = n.reverse ? g + (n.exclusive ? " + 1" : "") : "0", _ = n.reverse ? y : g + (n.exclusive ? "" : " + 1");
          return `
                ${m.registerUniform("outputSize", "u32").registerUniform("axis", "u32").declareVariables(s, u)}
                ${m.mainStart()}
                  ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
                  var inputIndices = ${u.offsetToIndices("global_idx")};
                  var sum = ${u.type.value}(0);
                  let first : i32 = ${b};
                  let last : i32 = ${_};
                  for (var i : i32 = first; i < last; i++) {
                    ${s.indicesSet("inputIndices", "uniforms.axis", "u32(i)")};
                    sum = sum + ${s.getByIndices("inputIndices")};
                  }
                  ${u.setByOffset("global_idx", "sum")};
                }`;
        };
        return { name: "CumSum", shaderCache: { hint: n.cacheKey, inputDependencies: ["rank"] }, getRunData: () => ({ outputs: [{ dims: e, dataType: t }], dispatchGroup: { x: Math.ceil(o / 64) }, programUniforms: [{ type: 12, data: o }, { type: 12, data: c }, ...W(e, e)] }), getShaderSource: p };
      }, Fd = (t, e) => {
        let r = t.inputs[0].dims, n = t.inputs[0].dataType, o = t.inputs[1];
        t.compute(eg(n, r, o, e), { inputs: [0] });
      }, qd = (t) => {
        let e = t.exclusive === 1, r = t.reverse === 1;
        return ee({ exclusive: e, reverse: r });
      };
    });
    Qd = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      tg = (t) => {
        if (!t || t.length !== 1) throw new Error("DepthToSpace requires 1 input.");
        if (t[0].dims.length !== 4) throw new Error("DepthToSpace requires 4D input.");
      }, rg = (t, e, r, n) => {
        let o = [];
        o.push(`fn perm(i: ${n.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`);
        for (let i = 0; i < e; ++i) o.push(r.indicesSet("a", t[i], `i[${i}]`));
        return o.push("return a;}"), o.join(`
`);
      }, ng = (t, e) => {
        let r, n, o, i, s, u, d = e.format === "NHWC", c = e.blocksize, p = e.mode === "DCR";
        d ? ([r, n, o, i] = t.dims, s = p ? [r, n, o, c, c, i / c ** 2] : [r, n, o, i / c ** 2, c, c], u = p ? [0, 1, 3, 2, 4, 5] : [0, 1, 4, 2, 5, 3]) : ([r, n, o, i] = [t.dims[0], t.dims[2], t.dims[3], t.dims[1]], s = p ? [r, c, c, i / c ** 2, n, o] : [r, i / c ** 2, c, c, n, o], u = p ? [0, 3, 4, 1, 5, 2] : [0, 1, 4, 2, 5, 3]);
        let m = t.reshape(s), g = m.dims.length, y = t.dataType, b = O("a", y, g), _ = U("output", y, g), T = (x) => `
  ${x.registerUniform("output_size", "u32").declareVariables(b, _)}

  ${rg(u, g, b, _)}

  ${x.mainStart()}
    ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${_.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${_.setByOffset("global_idx", b.getByIndices("aIndices"))}
  }`;
        return { name: "DepthToSpace", shaderCache: { hint: `${t.dims};${e.blocksize};${e.mode}`, inputDependencies: ["rank"] }, getRunData: (x) => {
          let $ = d ? [r, n * c, o * c, i / c ** 2] : [r, i / c ** 2, n * c, o * c], S = k.size($), I = m.dims, E = k.sortBasedOnPerm(I, u);
          return { outputs: [{ dims: $, dataType: x[0].dataType }], dispatchGroup: { x: Math.ceil(S / 64) }, programUniforms: [{ type: 12, data: S }, ...W(I, E)] };
        }, getShaderSource: T };
      }, jd = (t, e) => {
        tg(t.inputs), t.compute(ng(t.inputs[0], e));
      }, Zd = (t) => ee({ blocksize: t.blocksize, mode: t.mode, format: t.format });
    });
    tl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Co = "[a-zA-Z]|\\.\\.\\.", dn = "(" + Co + ")+", Yd = "^" + dn + "$", og = "(" + dn + ",)*" + dn, ig = "^" + og + "$", Ao = class {
        constructor(e = -1) {
          this.symbolToIndices = /* @__PURE__ */ new Map(), this.inputIndex = e;
        }
        addSymbol(e, r) {
          let n = this.symbolToIndices.get(e);
          n === void 0 ? n = [r] : n.push(r), this.symbolToIndices.set(e, n);
        }
      }, Eo = class {
        constructor(e, r) {
          this.equation = r;
          this.hasEllipsis = false, this.symbolToInfo = /* @__PURE__ */ new Map(), this.lhs = new Array(), this.outputDims = [];
          let [n, o] = r.includes("->") ? r.split("->", 2) : [r, ""];
          if (!n.match(RegExp(ig))) throw new Error("Invalid LHS term");
          if (n.split(",").forEach((u, d) => {
            let c = e[d].dims.slice();
            if (!u.match(RegExp(Yd))) throw new Error("Invalid LHS term");
            let p = this.processTerm(u, true, c, d);
            this.lhs.push(p);
          }), o === "") o += [...this.symbolToInfo.entries()].filter(([u, d]) => d.count === 1 || u === "...").map(([u]) => u).join("");
          else if (!o.match(RegExp(dn))) throw new Error("Invalid RHS");
          o.match(RegExp(Co, "g"))?.forEach((u) => {
            if (u === "...") this.outputDims = this.outputDims.concat(this.ellipsisDims);
            else {
              let d = this.symbolToInfo.get(u);
              if (d === void 0) throw new Error("Invalid RHS symbol");
              this.outputDims.push(d.dimValue);
            }
          }), this.rhs = this.processTerm(o, false, this.outputDims);
        }
        addSymbol(e, r, n) {
          let o = this.symbolToInfo.get(e);
          if (o !== void 0) {
            if (o.dimValue !== r && o.count !== 1) throw new Error("Dimension mismatch");
            o.count++, o.inputIndices.push(n);
          } else o = { count: 1, dimValue: r, inputIndices: [n] };
          this.symbolToInfo.set(e, o);
        }
        processTerm(e, r, n, o = -1) {
          let i = n.length, s = false, u = [], d = 0;
          if (!e.match(RegExp(Yd)) && !r && e !== "") throw new Error("Invalid LHS term");
          let c = e.match(RegExp(Co, "g")), p = new Ao(o);
          return c?.forEach((m, g) => {
            if (m === "...") {
              if (s) throw new Error("Only one ellipsis is allowed per input term");
              s = true;
              let y = i - c.length + 1;
              if (y < 0) throw new Error("Ellipsis out of bounds");
              if (u = n.slice(d, d + y), this.hasEllipsis) {
                if (this.ellipsisDims.length !== u.length || this.ellipsisDims.toString() !== u.toString()) throw new Error("Ellipsis dimensions mismatch");
              } else if (r) this.hasEllipsis = true, this.ellipsisDims = u;
              else throw new Error("Ellipsis must be specified in the LHS");
              for (let b = 0; b < u.length; b++) {
                let _ = String.fromCharCode(48 + b);
                p.addSymbol(_, g + b), this.addSymbol(_, n[d++], o);
              }
            } else p.addSymbol(m, g + (this.hasEllipsis ? this.ellipsisDims.length - 1 : 0)), this.addSymbol(m, n[d++], o);
          }), p;
        }
      }, Xd = (t) => t + "_max", ag = (t, e, r, n) => {
        let i = t.map((p) => p.length).map((p, m) => O(`input${m}`, e, p)), s = k.size(n), u = U("output", e, n.length), d = [...r.symbolToInfo.keys()].filter((p) => !r.rhs.symbolToIndices.has(p)), c = (p) => {
          let m = [], g = "var prod = 1.0;", y = "var sum = 0.0;", b = "sum += prod;", _ = [], T = [], x = [], $ = [], S = r.symbolToInfo.size === r.rhs.symbolToIndices.size;
          r.symbolToInfo.forEach((E, A) => {
            if (r.rhs.symbolToIndices.has(A)) {
              let z = r.rhs.symbolToIndices.get(A)?.[0];
              z !== void 0 && r.lhs.forEach((v, R) => {
                if (E.inputIndices.includes(R)) {
                  let N = v.symbolToIndices.get(A);
                  if (N === void 0) throw new Error("Invalid symbol error");
                  N.forEach((F) => {
                    m.push(`${i[R].indicesSet(`input${R}Indices`, F, u.indicesGet("outputIndices", z))}`);
                  });
                }
              });
            } else r.lhs.forEach((z, v) => {
              if (E.inputIndices.includes(v)) {
                let R = z.symbolToIndices.get(A);
                if (R === void 0) throw new Error("Invalid symbol error");
                R.forEach((N) => {
                  _.push(`${i[v].indicesSet(`input${v}Indices`, N, `${A}`)}`);
                }), $.push(`prod *= ${i[v].getByIndices(`input${v}Indices`)};`);
              }
            }), T.push(`for(var ${A}: u32 = 0; ${A} < uniforms.${Xd(A)}; ${A}++) {`), x.push("}");
          });
          let I = S ? [...m, `let sum = ${i.map((E, A) => E.getByIndices(`input${A}Indices`)).join(" * ")};`] : [...m, y, ...T, ..._, g, ...$, b, ...x];
          return `
            ${p.registerUniforms(d.map((E) => ({ name: `${Xd(E)}`, type: "u32" }))).registerUniform("outputSize", "u32").declareVariables(...i, u)}

            ${p.mainStart()}
            ${p.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
            var outputIndices = ${u.offsetToIndices("global_idx")};
            ${i.map((E, A) => `var input${A}Indices: ${i[A].type.indices};`).join(`
`)}
            ${I.join(`
`)};
            ${u.setByOffset("global_idx", "sum")};
          }`;
        };
        return { name: "Einsum", shaderCache: { hint: r.equation, inputDependencies: t.map(() => "rank") }, getRunData: () => {
          let p = d.filter((g) => r.symbolToInfo.has(g)).map((g) => ({ type: 12, data: r.symbolToInfo.get(g)?.dimValue || 0 }));
          p.push({ type: 12, data: s });
          let m = t.map((g, y) => [...W(g)]).reduce((g, y) => g.concat(y), p);
          return m.push(...W(n)), { outputs: [{ dims: n, dataType: e }], dispatchGroup: { x: Math.ceil(s / 64) }, programUniforms: m };
        }, getShaderSource: c };
      }, Jd = (t, e) => {
        let r = new Eo(t.inputs, e.equation), n = r.outputDims, o = t.inputs.map((i, s) => i.dims);
        t.compute(ag(o, t.inputs[0].dataType, r, n));
      }, el = (t) => {
        let e = t.equation.replace(/\s+/g, "");
        return ee({ equation: e });
      };
    });
    ol = V(() => {
      "use strict";
      J();
      re();
      oe();
      sg = (t) => {
        if (!t || t.length !== 2) throw new Error("Expand requires 2 input.");
        let e = t[0].dims, r = Array.from(t[1].getBigInt64Array(), Number), n = r.length < e.length ? 0 : r.length - e.length, o = e.length < r.length ? 0 : e.length - r.length;
        for (; n < r.length && o < e.length; ++n, ++o) if (r[n] !== e[o] && r[n] !== 1 && e[o] !== 1) throw new Error("Expand requires shape to be broadcastable to input");
      }, rl = (t, e) => {
        let r = t.length - e.length, n = [];
        for (let o = 0; o < r; ++o) n.push(t[o]);
        for (let o = 0; o < e.length; ++o) n.push(e[o] === 1 ? t[o + r] : e[o]);
        return n;
      }, ug = (t, e) => t.length > e.length ? rl(t, e) : rl(e, t), dg = (t) => {
        let e = t[0].dims, r = Array.from(t[1].getBigInt64Array(), Number), n = ug(e, r), o = t[0].dataType, i = o === 9 || k.size(e) === 1, s = o === 9 || e.length > 0 && e[e.length - 1] % 4 === 0 ? 4 : 1, u = i || n.length > 0 && n[n.length - 1] % 4 === 0 ? 4 : 1, d = Math.ceil(k.size(n) / u), c = (m) => {
          let g = O("input", o, e.length, s), y = U("output", o, n.length, u), b;
          if (o === 9) {
            let _ = (T, x, $ = "") => `
          let outputIndices${x} = ${y.offsetToIndices(`outputOffset + ${x}u`)};
          let offset${x} = ${g.broadcastedIndicesToOffset(`outputIndices${x}`, y)};
          let index${x} = offset${x} / 4u;
          let component${x} = offset${x} % 4u;
          ${T}[${x}] = ${$}(${g.getByOffset(`index${x}`)}[component${x}]);
        `;
            b = `
        let outputOffset = global_idx * ${u};
        var data = vec4<u32>(0);
        ${_("data", 0, "u32")}
        ${_("data", 1, "u32")}
        ${_("data", 2, "u32")}
        ${_("data", 3, "u32")}
        ${y.setByOffset("global_idx", "data")}
      }`;
          } else b = `
        let outputIndices = ${y.offsetToIndices(`global_idx * ${u}`)};
        let inputOffset = ${g.broadcastedIndicesToOffset("outputIndices", y)};
        let data = ${y.type.value}(${g.getByOffset(`inputOffset / ${s}`)});
        ${y.setByOffset("global_idx", "data")}
      }`;
          return `
    ${m.registerUniform("vec_size", "u32").declareVariables(g, y)}
    ${m.mainStart()}
    ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
    ${b}`;
        }, p = [{ type: 12, data: d }, ...W(e, n)];
        return { name: "Expand", shaderCache: { hint: `${n.length};${s}${u}`, inputDependencies: ["rank"] }, getShaderSource: c, getRunData: () => ({ outputs: [{ dims: n, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(d / 64) }, programUniforms: p }) };
      }, nl = (t) => {
        sg(t.inputs), t.compute(dg(t.inputs), { inputs: [0] });
      };
    });
    al = V(() => {
      "use strict";
      J();
      re();
      oe();
      tn();
      lg = (t) => {
        let e = t[0].dataType, r = k.size(t[0].dims), n = k.size(t[1].dims), o = n % 4 === 0, i = (s) => {
          let u = O("x", e, [1], 4), d = O("bias", e, [1], 4), c = U("y", e, [1], 4), p = [{ name: "output_vec_size", type: "u32" }, { name: "bias_size", type: "u32" }], m = (y) => `
      let bias${y}_offset: u32 = (global_idx * 4 + ${y}) % uniforms.bias_size;
      let bias${y} = ${d.getByOffset(`bias${y}_offset / 4`)}[bias${y}_offset % 4];`, g = o ? `
      let bias = ${d.getByOffset("global_idx % (uniforms.bias_size / 4)")};` : `${m(0)}${m(1)}${m(2)}${m(3)}
      let bias = ${u.type.value}(bias0, bias1, bias2, bias3);`;
          return `${s.registerUniforms(p).declareVariables(u, d, c)}

    ${_o(ze(e))}

    ${s.mainStart(Bt)}
      ${s.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_vec_size")}

      let x = ${u.getByOffset("global_idx")};
      ${g}
      let x_in = x + bias;
      ${c.setByOffset("global_idx", wo("x_in"))}
    }`;
        };
        return { name: "FastGeluWithBias", shaderCache: { hint: `${o}`, inputDependencies: ["type", "type"] }, getShaderSource: i, getRunData: (s) => ({ outputs: [{ dims: s[0].dims, dataType: s[0].dataType }], programUniforms: [{ type: 12, data: Math.ceil(r / 4) }, { type: 12, data: n }], dispatchGroup: { x: Math.ceil(r / Bt / 4) } }) };
      }, il = (t) => {
        t.inputs.length < 2 || k.size(t.inputs[1].dims) === 0 ? td(t) : t.compute(lg(t.inputs));
      };
    });
    dl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      cg = (t) => {
        if (!t || t.length !== 2) throw new Error("Gather requires 2 inputs.");
      }, pg = (t, e) => {
        let r = t[0].dims, n = t[1].dims, o = r.length, i = k.normalizeAxis(e.axis, o), s = r.slice(0);
        s.splice(i, 1, ...n);
        let u = r[i], d = t[0].dataType === 9 ? 4 : 1, c = Math.ceil(k.size(s) / d), p = [{ type: 12, data: c }, { type: 6, data: u }, { type: 12, data: i }, ...W(t[0].dims, t[1].dims, s)], m = (g) => {
          let y = O("data", t[0].dataType, t[0].dims.length, d), b = O("inputIndices", t[1].dataType, t[1].dims.length), _ = U("output", t[0].dataType, s.length, d), T = ($) => {
            let S = n.length, I = `var indicesIndices${$}  = ${b.type.indices}(0);`;
            for (let E = 0; E < S; E++) I += `${S > 1 ? `indicesIndices${$}[${E}]` : `indicesIndices${$}`} = ${s.length > 1 ? `outputIndices${$}[uniforms.axis + ${E}]` : `outputIndices${$}`};`;
            I += `
          var idx${$} = ${b.getByIndices(`indicesIndices${$}`)};
          if (idx${$} < 0) {
            idx${$} = idx${$} + uniforms.axisDimLimit;
          }
          var dataIndices${$} : ${y.type.indices};
        `;
            for (let E = 0, A = 0; E < o; E++) E === i ? (I += `${o > 1 ? `dataIndices${$}[${E}]` : `dataIndices${$}`} = u32(idx${$});`, A += S) : (I += `${o > 1 ? `dataIndices${$}[${E}]` : `dataIndices${$}`} = ${s.length > 1 ? `outputIndices${$}[${A}]` : `outputIndices${$}`};`, A++);
            return I;
          }, x;
          if (t[0].dataType === 9) {
            let $ = (S, I, E = "") => `
          let outputIndices${I} = ${_.offsetToIndices(`outputOffset + ${I}u`)};
          ${T(I)};
          let offset${I} = ${y.indicesToOffset(`dataIndices${I}`)};
          let index${I} = offset${I} / 4u;
          let component${I} = offset${I} % 4u;
          ${S}[${I}] = ${E}(${y.getByOffset(`index${I}`)}[component${I}]);
        `;
            x = `
        let outputOffset = global_idx * ${d};
        var value = vec4<u32>(0);
        ${$("value", 0, "u32")}
        ${$("value", 1, "u32")}
        ${$("value", 2, "u32")}
        ${$("value", 3, "u32")}
        ${_.setByOffset("global_idx", "value")}
      `;
          } else x = `
      let outputIndices = ${_.offsetToIndices("global_idx")};
      ${T("")};
      let value = ${y.getByIndices("dataIndices")};
      ${_.setByOffset("global_idx", "value")};
      `;
          return `
      ${g.registerUniform("outputSize", "u32").registerUniform("axisDimLimit", "i32").registerUniform("axis", "u32").declareVariables(y, b, _)}
      ${g.mainStart()}
        ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        ${x}
      }`;
        };
        return { name: "Gather", shaderCache: { hint: e.cacheKey, inputDependencies: ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: s, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(c / 64) }, programUniforms: p }), getShaderSource: m };
      }, sl = (t) => ee({ axis: t.axis }), ul = (t, e) => {
        let r = t.inputs;
        cg(r), t.compute(pg(t.inputs, e));
      };
    });
    pl = V(() => {
      "use strict";
      J();
      re();
      oe();
      mg = (t, e, r, n, o, i, s, u, d) => {
        let c = [{ type: 12, data: i }, { type: 12, data: n }, { type: 12, data: o }, { type: 12, data: r }, { type: 12, data: s }, { type: 12, data: u }, { type: 12, data: d }], p = [i];
        c.push(...W(e.dims, p));
        let m = (g) => {
          let y = O("indices_data", e.dataType, e.dims.length), b = U("input_slice_offsets_data", 12, 1, 1), _ = [y, b], T = [{ name: "output_size", type: "u32" }, { name: "batch_dims", type: "u32" }, { name: "input_dims", type: "u32", length: o.length }, { name: "sizes_from_slice_dims_data", type: "u32", length: r.length }, { name: "num_slices_per_batch", type: "u32" }, { name: "input_batch_stride", type: "u32" }, { name: "num_slice_dims", type: "u32" }];
          return `
  ${g.registerUniforms(T).declareVariables(..._)}
  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let batch_idx = global_idx / uniforms.num_slices_per_batch;
    let base_offset = batch_idx * uniforms.input_batch_stride;

    let slice_indices_base_offset = global_idx * uniforms.num_slice_dims;
    var relative_slice_offset = 0;
    for (var dim_idx = 0u; dim_idx < uniforms.num_slice_dims; dim_idx ++) {
      var index = i32(indices_data[dim_idx + slice_indices_base_offset].x);
      let input_dim_idx = uniforms.batch_dims + dim_idx;
      if (index < 0) {
        ${o.length === 1 ? "index += i32(uniforms.input_dims);" : "index += i32(uniforms.input_dims[input_dim_idx]);"}
      }
      ${r.length === 1 ? "relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data);" : "relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data[dim_idx]);"}
    }

    input_slice_offsets_data[global_idx] =  base_offset + u32(relative_slice_offset);
  }`;
        };
        return t.compute({ name: "computeSliceOffsets", shaderCache: { hint: `${o.length}_${r.length}`, inputDependencies: ["rank"] }, getRunData: () => ({ outputs: [{ dims: p, dataType: t.inputs[1].dataType }], dispatchGroup: { x: Math.ceil(i / 64) }, programUniforms: c }), getShaderSource: m }, { inputs: [e], outputs: [-1] })[0];
      }, ll = (t, e) => {
        let r = t.inputs, n = r[0].dims, o = r[0].dataType, i = r[1].dims, s = i[i.length - 1], u = k.sizeToDimension(i, i.length - 1), d = k.sizeFromDimension(n, e.batchDims + s), c = k.sizeToDimension(n, e.batchDims), p = k.sizeFromDimension(n, e.batchDims), m = u / c, g = new Array(s), y = d;
        for (let I = 0; I < s; ++I) g[s - 1 - I] = y, y *= n[e.batchDims + s - 1 - I];
        let b = mg(t, r[1], g, e.batchDims, n, u, m, p, s), _ = e.batchDims + s;
        if (_ > n.length) throw new Error("last dimension of indices must not be larger than rank of input tensor");
        let T = i.slice(0, -1).concat(n.slice(_)), x = k.size(T), $ = [{ type: 12, data: x }, { type: 12, data: d }, ...W(r[0].dims, b.dims, T)], S = (I) => {
          let E = O("data", r[0].dataType, r[0].dims.length), A = O("slice_offsets", 12, b.dims.length), z = U("output", r[0].dataType, T.length);
          return `
          ${I.registerUniform("output_size", "u32").registerUniform("slice_size", "u32").declareVariables(E, A, z)}
            ${I.mainStart()}
            ${I.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let slice_offset = slice_offsets[global_idx / uniforms.slice_size];
          output[global_idx] = data[u32(slice_offset) + global_idx % uniforms.slice_size];
        }`;
        };
        t.compute({ name: "GatherND", shaderCache: { hint: e.cacheKey, inputDependencies: ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: T, dataType: o }], dispatchGroup: { x: Math.ceil(x / 64) }, programUniforms: $ }), getShaderSource: S }, { inputs: [r[0], b] });
      }, cl = (t) => ({ batchDims: t.batch_dims, cacheKey: "" });
    });
    hl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      fg = (t, e) => {
        if (t.length < 3 || t.length > 4) throw new Error("GatherBlockQuantized requires 3 or 4 inputs.");
        let r = k.normalizeAxis(e.quantizeAxis, t[0].dims.length), n = e.blockSize, o = t[0], i = t[2], s = t.length === 4 ? t[3] : void 0;
        if (i.dims.length !== o.dims.length || !o.dims.map((u, d) => d === r ? Math.ceil(u / n) === i.dims[d] : u === i.dims[d]).reduce((u, d) => u && d, true)) throw new Error("Scales must have the same rank as the input tensor and the dims should match except on gatherAxis.");
        if (s) {
          if (s.dataType !== o.dataType) throw new Error("Zero point must have the same data type as the input tensor.");
          if (s.dims.length !== i.dims.length || !s.dims.map((u, d) => u === i.dims[d]).reduce((u, d) => u && d, true)) throw new Error("Zero point must have the same rank as the input tensor and the dims should match except on quantizeAxis.");
        }
      }, hg = (t, e) => {
        let r = t[0].dims, n = t[1].dims, o = r.length, i = k.normalizeAxis(e.gatherAxis, o), s = k.normalizeAxis(e.quantizeAxis, o), u = r.slice(0);
        u.splice(i, 1, ...n);
        let d = k.size(u), c = t[2].dataType, m = t[0].dataType === 22, g = [{ type: 12, data: d }, { type: 12, data: s }, { type: 12, data: i }, { type: 12, data: e.blockSize }, ...W(...t.map((b, _) => b.dims), u)], y = (b) => {
          let _ = O("data", t[0].dataType, t[0].dims.length), T = O("inputIndices", t[1].dataType, t[1].dims.length), x = O("scales", t[2].dataType, t[2].dims.length), $ = t.length > 3 ? O("zeroPoint", t[3].dataType, t[3].dims.length) : void 0, S = U("output", c, u.length), I = [_, T, x];
          $ && I.push($);
          let E = [{ name: "output_size", type: "u32" }, { name: "quantize_axis", type: "u32" }, { name: "gather_axis", type: "u32" }, { name: "block_size", type: "u32" }];
          return `
        ${b.registerUniforms(E).declareVariables(...I, S)}
        ${b.mainStart()}
        let output_indices = ${S.offsetToIndices("global_idx")};
        var indices_indices = ${T.type.indices}(0);
        ${n.length > 1 ? `
          for (var i: u32 = 0; i < ${n.length}; i++) {
            let index = ${S.indicesGet("output_indices", "uniforms.gather_axis + i")};
            ${T.indicesSet("indices_indices", "i", "index")};
          }` : `indices_indices = ${S.indicesGet("output_indices", "uniforms.gather_axis")};`};
        var data_indices = ${_.type.indices}(0);
        for (var i: u32 = 0; i < uniforms.gather_axis; i++) {
          let index = ${S.indicesGet("output_indices", "i")};
          ${_.indicesSet("data_indices", "i", "index")};
        }
        var index_from_indices = ${T.getByIndices("indices_indices")};
        if (index_from_indices < 0) {
          index_from_indices += ${r[i]};
        }
        ${_.indicesSet("data_indices", "uniforms.gather_axis", "u32(index_from_indices)")};
        for (var i = uniforms.gather_axis + 1; i < ${u.length}; i++) {
          let index = ${S.indicesGet("output_indices", `i + ${n.length} - 1`)};
          ${_.indicesSet("data_indices", "i", "index")};
        }
        let data_offset = ${_.indicesToOffset("data_indices")};
        let data_index = data_offset % 8;
        // Convert 4-bit packed data to 8-bit packed data.
        let packed_4bit_quantized_data = ${_.getByOffset("data_offset / 8")};
        let packed_8bit_quantized_data = (packed_4bit_quantized_data >> (4 * (data_index % 2))) & 0x0f0f0f0f;
        let quantized_data_vec = ${m ? "unpack4xI8" : "unpack4xU8"}(u32(packed_8bit_quantized_data));
        let quantized_data = quantized_data_vec[data_index / 2];
        var scale_indices = data_indices;
        let quantize_axis_index = ${x.indicesGet("data_indices", "uniforms.quantize_axis")} / uniforms.block_size;
        ${x.indicesSet("scale_indices", "uniforms.quantize_axis", "quantize_axis_index")};
        var scale = ${x.getByIndices("scale_indices")};
        ${$ ? `
              let zero_point_indices = scale_indices;
              let zero_point_offset = ${$.indicesToOffset("zero_point_indices")};
              let zero_point_index = zero_point_offset % 8;
              let packed_4bit_zero_points = ${$.getByOffset("zero_point_offset / 8")};
              let packed_8bit_zero_points = (packed_4bit_zero_points >> (4 * (zero_point_index % 2))) & 0x0f0f0f0f;
              let zero_point_vec = ${m ? "unpack4xI8" : "unpack4xU8"}(u32(packed_8bit_zero_points));
              let zero_point = zero_point_vec[zero_point_index / 2];` : "var zero_point = 0"};
        let dequantized_data = ${ze(c)}(quantized_data - zero_point) * scale;
        ${S.setByOffset("global_idx", "dequantized_data")};
    }`;
        };
        return { name: "GatherBlockQuantized", shaderCache: { hint: `${e.cacheKey};${t.filter((b, _) => _ !== 1).map((b) => b.dims.join("_")).join(";")}`, inputDependencies: Array.from({ length: t.length }, (b, _) => "rank") }, getRunData: () => ({ outputs: [{ dims: u, dataType: c }], dispatchGroup: { x: Math.ceil(d / 64) }, programUniforms: g }), getShaderSource: y };
      }, ml = (t, e) => {
        let r = t.inputs;
        fg(r, e), t.compute(hg(t.inputs, e));
      }, fl = (t) => ee({ blockSize: t.blockSize, gatherAxis: t.gatherAxis, quantizeAxis: t.quantizeAxis });
    });
    yl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      gg = (t) => {
        if (!t || t.length !== 2) throw new Error("GatherElements requires 2 inputs.");
        if (t[0].dims.length < 1) throw new Error("GatherElements requires that the data input be rank >= 1.");
        if (t[0].dims.length !== t[1].dims.length) throw new Error(`GatherElements requires that the data input and
                     indices input tensors be of same rank.`);
      }, bg = (t, e) => {
        let r = t[0].dims, n = t[0].dataType, o = r.length, i = t[1].dims, s = t[1].dataType, u = k.normalizeAxis(e.axis, o), d = r[u], c = i.slice(0), p = k.size(c), m = O("input", n, o), g = O("indicesInput", s, i.length), y = U("output", n, c.length), b = [{ type: 12, data: p }, { type: 6, data: d }, { type: 12, data: u }];
        return b.push(...W(r, i, c)), { name: "GatherElements", shaderCache: { inputDependencies: ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: c, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(p / 64) }, programUniforms: b }), getShaderSource: (x) => `
      ${x.registerUniform("outputSize", "u32").registerUniform("axisDimLimit", "i32").registerUniform("axis", "u32").declareVariables(m, g, y)}
      ${x.mainStart()}
      ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

      let outputIndices = ${y.offsetToIndices("global_idx")};

      var idx = ${g.getByOffset("global_idx")};
      if (idx < 0) {
        idx = idx + uniforms.axisDimLimit;
      }
      var inputIndices = ${m.type.indices}(outputIndices);
      ${m.indicesSet("inputIndices", "uniforms.axis", "u32(idx)")};
      let value = ${m.getByIndices("inputIndices")};

      ${y.setByOffset("global_idx", "value")};
  }` };
      }, gl = (t) => ee({ axis: t.axis }), bl = (t, e) => {
        let r = t.inputs;
        gg(r), t.compute(bg(t.inputs, e));
      };
    });
    vl = V(() => {
      "use strict";
      J();
      re();
      oe();
      yg = (t) => {
        if (!t) throw new Error("Input is missing");
        if (t.length < 2 || t.length > 3) throw new Error("Invaid input number.");
        if (t.length === 3 && t[2].dims.length > 2) throw new Error("Invalid input shape of C");
        if (t[0].dataType !== t[1].dataType || t.length === 3 && t[0].dataType !== t[2].dataType) throw new Error("Input types are mismatched");
      }, _g = (t, e) => {
        let r = t[0].dims.slice(), n = t[1].dims.slice(), [o, i, s] = Wr.getShapeOfGemmResult(r, e.transA, n, e.transB, t.length === 3 ? t[2].dims : void 0), u = [o, i];
        if (!u) throw new Error("Can't use gemm on the given tensors");
        let d = 16, c = Math.ceil(i / d), p = Math.ceil(o / d), m = true, g = k.size(u), y = [{ type: 12, data: m ? c : g }, { type: 12, data: o }, { type: 12, data: i }, { type: 12, data: s }, { type: 1, data: e.alpha }, { type: 1, data: e.beta }], b = ["type", "type"];
        t.length === 3 && (y.push(...W(t[2].dims)), b.push("rank")), y.push(...W(u));
        let _ = (x) => {
          let $ = "";
          e.transA && e.transB ? $ = "value += a[k * uniforms.M + m] * b[n * uniforms.K + k];" : e.transA && !e.transB ? $ = "value += a[k * uniforms.M + m] * b[k * uniforms.N + n];" : !e.transA && e.transB ? $ = "value += a[m * uniforms.K + k] * b[n * uniforms.K + k];" : !e.transA && !e.transB && ($ = "value += a[m * uniforms.K + k] * b[k * uniforms.N + n];");
          let S = e.alpha === 1 ? "" : "value *= uniforms.alpha;", I = O("a", t[0].dataType, t[0].dims), E = O("b", t[1].dataType, t[1].dims), A = I.type.value, z = null, v = [I, E];
          t.length === 3 && (z = O("c", t[2].dataType, t[2].dims.length), v.push(z));
          let R = U("output", t[0].dataType, u.length);
          v.push(R);
          let N = [{ name: "output_size", type: "u32" }, { name: "M", type: "u32" }, { name: "N", type: "u32" }, { name: "K", type: "u32" }, { name: "alpha", type: "f32" }, { name: "beta", type: "f32" }];
          return `
  ${x.registerUniforms(N).declareVariables(...v)}

  ${x.mainStart()}
    ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let m = global_idx / uniforms.N;
    let n = global_idx % uniforms.N;

    var value = ${A}(0);
    for (var k: u32 = 0u; k < uniforms.K; k++) {
      ${$}
    }

    ${S}
    ${z != null ? `let cOffset = ${z.broadcastedIndicesToOffset("vec2(m, n)", R)}; value += ${A}(uniforms.beta) * ${z.getByOffset("cOffset")};` : ""}
    output[global_idx] = value;
  }`;
        }, T = (x) => {
          let $ = O("a", t[0].dataType, t[0].dims), S = O("b", t[1].dataType, t[1].dims), I = null, E = [$, S];
          t.length === 3 && (I = O("c", t[2].dataType, t[2].dims.length), E.push(I));
          let A = U("output", t[0].dataType, u.length);
          E.push(A);
          let z = [{ name: "num_tile_n", type: "u32" }, { name: "M", type: "u32" }, { name: "N", type: "u32" }, { name: "K", type: "u32" }, { name: "alpha", type: "f32" }, { name: "beta", type: "f32" }], v = "", R = "";
          e.transA && e.transB ? (R = `
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${$.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${S.type.value}(0);
      }
      `, v = "value += tile_a[k][local_id.y] * tile_b[local_id.x][k];") : e.transA && !e.transB ? (R = `
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${$.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${S.type.value}(0);
      }
      `, v = "value += tile_a[k][local_id.y] * tile_b[k][local_id.x];") : !e.transA && e.transB ? (R = `
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${$.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${S.type.value}(0);
      }
      `, v = "value += tile_a[local_id.y][k] * tile_b[local_id.x][k];") : !e.transA && !e.transB && (R = `
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${$.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${S.type.value}(0);
      }
      `, v = "value += tile_a[local_id.y][k] * tile_b[k][local_id.x];");
          let N = e.alpha === 1 ? "" : "value *= uniforms.alpha;";
          return `
  ${x.registerUniforms(z).declareVariables(...E)}
  var<workgroup> tile_a: array<array<${$.type.storage}, ${d}>, ${d}>;
  var<workgroup> tile_b: array<array<${S.type.storage}, ${d}>, ${d}>;
  ${x.mainStart([d, d, 1])}
    let tile_col_start = (workgroup_index % uniforms.num_tile_n) * ${d};
    let tile_row_start = (workgroup_index / uniforms.num_tile_n) * ${d};
    let num_tiles = (uniforms.K - 1) / ${d} + 1;
    var k_start = 0u;
    var value = ${A.type.value}(0);
    for (var t: u32 = 0u; t < num_tiles; t++) {
      ${R}
      k_start = k_start + ${d};
      workgroupBarrier();

      for (var k: u32 = 0u; k < ${d}; k++) {
        ${v}
      }
      workgroupBarrier();
    }

    ${N}
    let m = tile_row_start + local_id.y;
    let n = tile_col_start + local_id.x;
    ${I != null ? `let cOffset = ${I.broadcastedIndicesToOffset("vec2(m, n)", A)}; value += ${A.type.value}(uniforms.beta) * ${I.getByOffset("cOffset")};` : ""}
    if (m < uniforms.M && n < uniforms.N) {
      output[m * uniforms.N + n] = value;
    }
  }`;
        };
        return m ? { name: "GemmShared", shaderCache: { hint: `${e.cacheKey}`, inputDependencies: b }, getRunData: () => ({ outputs: [{ dims: u, dataType: t[0].dataType }], dispatchGroup: { x: c * p }, programUniforms: y }), getShaderSource: T } : { name: "Gemm", shaderCache: { hint: `${e.cacheKey}`, inputDependencies: b }, getRunData: () => ({ outputs: [{ dims: u, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(g / 64) }, programUniforms: y }), getShaderSource: _ };
      }, _l = (t) => {
        let e = t.transA, r = t.transB, n = t.alpha, o = t.beta;
        return { transA: e, transB: r, alpha: n, beta: o, cacheKey: `${t.transA};${t.transB};${t.alpha === 1}` };
      }, wl = (t, e) => {
        yg(t.inputs), t.compute(_g(t.inputs, e));
      };
    });
    Sl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      [mt, Tt, Ht, Ft] = [0, 1, 2, 3], wg = (t) => {
        if (t[0].dims.length !== 4) throw new Error("only 4-D tensor is supported.");
        if (t[0].dims.length !== t[1].dims.length) throw new Error("input dimensions must be equal to grid dimensions");
        if (t[0].dims.length - 2 !== t[1].dims[t[1].dims.length - 1]) throw new Error(`last dimension of grid must be equal to ${t[0].dims.length - 2}`);
        if (t[0].dims[0] !== t[1].dims[0]) throw new Error("grid batch size must match input batch size");
      }, vg = `
  fn gs_get_cubic_coeffs(x: f32) -> vec4<f32> {
    let cubic_alpha = -0.75f;
    let x_abs = abs(x);
    var coeffs: vec4<f32>;
    coeffs[0] = (((cubic_alpha * (x_abs + 1) - 5 * cubic_alpha) * (x_abs + 1) + 8 * cubic_alpha) * (x_abs + 1) - 4 * cubic_alpha);
    coeffs[1] = (((cubic_alpha + 2) * x_abs - (cubic_alpha + 3)) * x_abs * x_abs + 1);
    coeffs[2] = (((cubic_alpha + 2) * (1 - x_abs) - (cubic_alpha + 3)) * (1 - x_abs) * (1 - x_abs) + 1);
    coeffs[3] = (((cubic_alpha * (2 - x_abs) - 5 * cubic_alpha) * (2 - x_abs) + 8 * cubic_alpha) * (2 - x_abs) - 4 * cubic_alpha);
    return coeffs;
  }
`, $g = (t) => `
  fn gs_bicubic_interpolate(p: mat4x4<${t}>, x: f32, y: f32) -> ${t} {
    var v: vec4<f32>;
    var coeffs = gs_get_cubic_coeffs(x);
    for (var i = 0; i < 4; i++) {
      v[i] = coeffs[0] * p[i][0] + coeffs[1] * p[i][1] + coeffs[2] * p[i][2] + coeffs[3] * p[i][3];
    }
    coeffs = gs_get_cubic_coeffs(y);
    let pixel = ${t}(coeffs[0] * v[0] + coeffs[1] * v[1] + coeffs[2] * v[2] + coeffs[3] * v[3]);
    return pixel;
  }
`, xg = (t) => `
  fn gs_denormalize(n: f32, length: i32) -> f32 {
    ${t.alignCorners === 0 ? `
    // alignCorners: false => [-1, 1] to [-0.5, length - 0.5]
    return ((n + 1.0) * f32(length) - 1.0) / 2.0;
    ` : `
    // alignCorners: true => [-1, 1] to [0, length - 1]
    return (n + 1.0) / 2.0 * (f32(length - 1));
    `}
  }
`, Sg = (t) => `
  ${t.paddingMode === "reflection" ? `
      fn gs_reflect(x: i32, x_min: f32, x_max: f32) -> u32 {
        var dx = 0.0;
        var fx = f32(x);
        let range = x_max - x_min;
        if (fx < x_min) {
          dx = x_min - fx;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_min + r;
          } else {
            fx = x_max - r;
          }
        } else if (fx > x_max) {
          dx = fx - x_max;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_max - r;
          } else {
            fx = x_min + r;
          }
        }
        return u32(fx);
      }` : ""}
`, Tg = (t, e, r) => `
  fn pixel_at_grid(r: i32, c: i32, H: i32, W: i32, batch: u32, channel: u32, border: vec4<f32>) -> ${e} {
     var pixel = ${e}(0);
     var indices = vec4<u32>(0);
     indices[${mt}] = batch;
     indices[${Tt}] = channel;` + (() => {
        switch (r.paddingMode) {
          case "zeros":
            return `
          if (r >= 0 && r < H && c >=0 && c < W) {
            indices[${Ht}] = u32(r);
            indices[${Ft}] = u32(c);
          } else {
            return ${e}(0);
          }
        `;
          case "border":
            return `
          indices[${Ht}] = u32(clamp(r, 0, H - 1));
          indices[${Ft}] = u32(clamp(c, 0, W - 1));
        `;
          case "reflection":
            return `
          indices[${Ht}] = gs_reflect(r, border[1], border[3]);
          indices[${Ft}] = gs_reflect(c, border[0], border[2]);
        `;
          default:
            throw new Error(`padding mode ${r.paddingMode} is not supported`);
        }
      })() + `
    return ${t.getByIndices("indices")};
  }
`, Ig = (t, e, r) => (() => {
        switch (r.mode) {
          case "nearest":
            return `
          let result = pixel_at_grid(i32(round(y)), i32(round(x)), H_in, W_in, indices[${mt}], indices[${Tt}], border);
        `;
          case "bilinear":
            return `
          let x1 = i32(floor(x));
          let y1 = i32(floor(y));
          let x2 = x1 + 1;
          let y2 = y1 + 1;

          let p11 = pixel_at_grid(y1, x1, H_in, W_in, indices[${mt}], indices[${Tt}], border);
          let p12 = pixel_at_grid(y1, x2, H_in, W_in, indices[${mt}], indices[${Tt}], border);
          let p21 = pixel_at_grid(y2, x1, H_in, W_in, indices[${mt}], indices[${Tt}], border);
          let p22 = pixel_at_grid(y2, x2, H_in, W_in, indices[${mt}], indices[${Tt}], border);

          let dx2 = ${e}(f32(x2) - x);
          let dx1 = ${e}(x - f32(x1));
          let dy2 = ${e}(f32(y2) - y);
          let dy1 = ${e}(y - f32(y1));
          let result = dy2 * (dx2 * p11 + dx1 * p12) + dy1 * (dx2 * p21 + dx1 * p22);
        `;
          case "bicubic":
            return `
          let x0 = i32(floor(x)) - 1;
          let y0 = i32(floor(y)) - 1;
          var p: mat4x4<${e}>;
          for (var h = 0; h < 4; h++) {
            for (var w = 0; w < 4; w++) {
              p[h][w] = pixel_at_grid(h + y0, w + x0, H_in, W_in, indices[${mt}], indices[${Tt}], border);
            }
          }

          let dx = x - f32(x0 + 1);
          let dy = y - f32(y0 + 1);
          let result = gs_bicubic_interpolate(p, dx, dy);
        `;
          default:
            throw new Error(`mode ${r.mode} is not supported`);
        }
      })() + `${t.setByOffset("global_idx", "result")}`, Cg = (t, e) => {
        let r = O("x", t[0].dataType, t[0].dims.length), n = [t[1].dims[0], t[1].dims[1], t[1].dims[2]], o = O("grid", t[1].dataType, n.length, 2), i = [t[0].dims[0], t[0].dims[1], t[1].dims[1], t[1].dims[2]];
        e.format === "NHWC" && (i = [t[0].dims[0], t[1].dims[1], t[1].dims[2], t[0].dims[3]], [mt, Tt, Ht, Ft] = [0, 3, 1, 2]);
        let s = U("output", t[0].dataType, i.length), u = r.type.value, d = k.size(i), c = [{ type: 12, data: d }, ...W(t[0].dims, n, i)], p = (m) => `
  ${m.registerUniform("output_size", "u32").declareVariables(r, o, s)}
  ${vg}
  ${$g(u)}
  ${xg(e)}
  ${Sg(e)}
  ${Tg(r, u, e)}

  ${m.mainStart()}
    ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let H_in = i32(uniforms.x_shape[${Ht}]);
      let W_in = i32(uniforms.x_shape[${Ft}]);

      ${e.alignCorners === 0 ? `
      let x_min = -0.5;
      let x_max = f32(W_in) - 0.5;
      let y_min = -0.5;
      let y_max = f32(H_in) - 0.5;
      ` : `
      let x_min = 0.0;
      let x_max = f32(W_in) - 1.0;
      let y_min = 0.0;
      let y_max = f32(H_in) - 1.0;
      `};
      let border = vec4<f32>(x_min, y_min, x_max, y_max);

      let indices = ${s.offsetToIndices("global_idx")};
      var grid_indices = vec3<u32>(indices[${mt}], indices[${Ht}], indices[${Ft}]);
      let nxy = ${o.getByIndices("grid_indices")};
      var x = gs_denormalize(f32(nxy[0]), W_in);
      var y = gs_denormalize(f32(nxy[1]), H_in);

      ${Ig(s, u, e)}
  }`;
        return { name: "GridSample", shaderCache: { hint: `${e.cacheKey}`, inputDependencies: ["type", "type"] }, getRunData: (m) => {
          let g = k.size(i);
          return { outputs: [{ dims: i, dataType: m[0].dataType }], dispatchGroup: { x: Math.ceil(g / 64) }, programUniforms: c };
        }, getShaderSource: p };
      }, $l = (t, e) => {
        wg(t.inputs), t.compute(Cg(t.inputs, e));
      }, xl = (t) => ee({ alignCorners: t.align_corners, mode: t.mode, paddingMode: t.padding_mode, format: t.format });
    });
    ko = V(() => {
      "use strict";
      J();
      re();
      Ce();
      jr();
      Jr();
      oe();
      pt();
      Ue = (t, e) => t.length > e && t[e].dims.length > 0 ? t[e] : void 0, kg = (t, e) => {
        let r = t[0], n = Ue(t, 1), o = Ue(t, 2), i = Ue(t, 3), s = Ue(t, 4), u = Ue(t, 5), d = Ue(t, 6), c = Ue(t, 7);
        if (r.dims.length !== 3 && r.dims.length !== 5) throw new Error("Input query is expected to have 3 or 5 dimensions");
        let p = r.dims[0], m = r.dims[1], g = r.dims.length === 3 ? r.dims[2] : e.numHeads * r.dims[4], y = m, b = 0, _ = 0, T = Math.floor(g / e.numHeads);
        if (d && c && k.size(d.dims) && k.size(c.dims)) {
          if (d.dims.length !== 4) throw new Error('Input "past_key" is expected to have 4 dimensions');
          if (d.dims[0] !== p || d.dims[1] !== e.numHeads || d.dims[3] !== T) throw new Error('Input "past_key" shape (batch_size, num_heads, past_sequence_length, head_size)');
          if (c.dims[0] !== p || c.dims[1] !== e.numHeads || c.dims[3] !== T) throw new Error('Input "past_value" shape (batch_size, num_heads, past_sequence_length, head_size)');
          if (d.dims[2] !== c.dims[2]) throw new Error('Input "past_key" and "past_value" shall have same dim 2 (past_sequence_length)');
          if (c.dims.length !== 4) throw new Error('Input "past_value" is expected to have 4 dimensions');
          b = d.dims[2], _ = d.dims[2];
        } else if (d && k.size(d.dims) || c && k.size(c.dims)) throw new Error('Input "past_key" and "past_value" shall be both present or both absent');
        let x;
        if (n && k.size(n.dims) > 0) {
          if (r.dims.length !== 3) throw new Error('Input "query" is expected to have 3 dimensions when key is given');
          if (n.dims.length < 3 || n.dims.length > 5) throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');
          if (r.dims[0] !== n.dims[0]) throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');
          if (n.dims.length === 3) {
            if (n.dims[2] !== r.dims[2]) throw new Error('Input "query" and "key" shall have same dim 2 (hidden_size)');
            x = 2, y = n.dims[1];
          } else if (n.dims.length === 5) {
            if (n.dims[2] !== e.numHeads || n.dims[3] !== 2 || n.dims[4] !== T) throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');
            if (o) throw new Error('Expect "value" be none when "key" has packed kv format.');
            x = 5, y = n.dims[1];
          } else {
            if (n.dims[1] !== e.numHeads || n.dims[3] !== T) throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');
            x = 0, y = n.dims[2];
          }
        } else {
          if (r.dims.length !== 5) throw new Error('Input "query" is expected to have 5 dimensions when key is empty');
          if (r.dims[2] !== e.numHeads || r.dims[3] !== 3) throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');
          x = 3;
        }
        if (i && k.size(i.dims) > 0) {
          if (i.dims.length !== 1) throw new Error('Input "bias" is expected to have 1 dimension');
          if (n && n.dims.length === 5 && n.dims[3] === 2) throw new Error("bias is not allowed for packed kv.");
        }
        let $ = b + y, S = 0;
        if (s && k.size(s.dims) > 0) {
          S = 8;
          let z = s.dims;
          throw z.length === 1 ? z[0] === p ? S = 1 : z[0] === 3 * p + 2 && (S = 3) : z.length === 2 && z[0] === p && z[1] === $ && (S = 5), S === 8 ? new Error('Input "key_padding_mask" shape shall be (batch_size) or (batch_size, total_sequence_length)') : new Error("Mask not supported");
        }
        let I = false, E = g;
        if (o && k.size(o.dims) > 0) {
          if (o.dims.length !== 3 && o.dims.length !== 4) throw new Error('Input "value" is expected to have 3 or 4 dimensions');
          if (r.dims[0] !== o.dims[0]) throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');
          if (o.dims.length === 3) {
            if (y !== o.dims[1]) throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');
            E = o.dims[2];
          } else {
            if (y !== o.dims[2]) throw new Error('Input "key" and "value" shall have the same dim 2 (kv_sequence_length)');
            E = o.dims[1] * o.dims[3], I = true;
          }
        }
        let A = false;
        if (s && k.size(s.dims) > 0) throw new Error("Key padding mask is not supported");
        if (u && k.size(u.dims) > 0) {
          if (u.dims.length !== 4) throw new Error('Input "attention_bias" is expected to have 4 dimensions');
          if (u.dims[0] !== p || u.dims[1] !== e.numHeads || u.dims[2] !== m || u.dims[3] !== $) throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)');
        }
        return { batchSize: p, sequenceLength: m, pastSequenceLength: b, kvSequenceLength: y, totalSequenceLength: $, maxSequenceLength: _, inputHiddenSize: 0, hiddenSize: g, vHiddenSize: E, headSize: T, vHeadSize: Math.floor(E / e.numHeads), numHeads: e.numHeads, isUnidirectional: false, pastPresentShareBuffer: false, maskFilterValue: e.maskFilterValue, maskType: S, scale: e.scale, broadcastResPosBias: A, passPastInKv: I, qkvFormat: x };
      }, Il = (t) => ee({ ...t }), Tl = ee({ perm: [0, 2, 1, 3] }), Pg = (t, e, r, n, o, i, s) => {
        let u = [n, o, i], d = k.size(u), c = [{ type: 12, data: d }, { type: 12, data: s }, { type: 12, data: i }], p = (m) => {
          let g = U("qkv_with_bias", e.dataType, u), y = O("qkv", e.dataType, u), b = O("bias", r.dataType, u), _ = [{ name: "output_size", type: "u32" }, { name: "bias_offset", type: "u32" }, { name: "hidden_size", type: "u32" }];
          return `
  ${m.registerUniforms(_).declareVariables(y, b, g)}
  ${m.mainStart()}
    ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let bias_offset_idx = (global_idx % uniforms.hidden_size) + uniforms.bias_offset;

    qkv_with_bias[global_idx] = qkv[global_idx] + bias[bias_offset_idx];
  }`;
        };
        return t.compute({ name: "MultiHeadAttentionAddBias", shaderCache: { inputDependencies: ["type", "type"] }, getRunData: () => ({ outputs: [{ dims: u, dataType: e.dataType, gpuDataType: 0 }], dispatchGroup: { x: Math.ceil(d / 64) }, programUniforms: c }), getShaderSource: p }, { inputs: [e, r], outputs: [-1] })[0];
      }, sr = (t, e, r, n, o, i, s, u) => {
        let d = i;
        if (s && k.size(s.dims) > 0) {
          if (n === 1) throw new Error("AddBiasReshape is not implemented. Please export your model with packed QKV or KV");
          return d = Pg(t, i, s, e, n, r * o, u), d = d.reshape([e, n, r, o]), r === 1 || n === 1 ? d : t.compute(Be(d, Tl.perm), { inputs: [d], outputs: [-1] })[0];
        } else return i.dims.length === 3 && (d = i.reshape([e, n, r, o])), r === 1 || n === 1 ? d : t.compute(Be(d, Tl.perm), { inputs: [d], outputs: [-1] })[0];
      }, Cl = (t, e) => {
        let r = kg(t.inputs, e), n = t.inputs[0], o = Ue(t.inputs, 1), i = Ue(t.inputs, 2), s = Ue(t.inputs, 3), u = Ue(t.inputs, 4), d = Ue(t.inputs, 5), c = Ue(t.inputs, 6), p = Ue(t.inputs, 7);
        if (n.dims.length === 5) throw new Error("Packed QKV is not implemented");
        if (o?.dims.length === 5) throw new Error("Packed KV is not implemented");
        let m = o && i && o.dims.length === 4 && i.dims.length === 4, g = sr(t, r.batchSize, r.numHeads, r.sequenceLength, r.headSize, n, s, 0);
        if (m) return Gt(t, g, o, i, u, void 0, c, p, d, r);
        if (!o || !i) throw new Error("key and value must be provided");
        let y = sr(t, r.batchSize, r.numHeads, r.kvSequenceLength, r.headSize, o, s, r.hiddenSize), b = sr(t, r.batchSize, r.numHeads, r.kvSequenceLength, r.vHeadSize, i, s, 2 * r.hiddenSize);
        Gt(t, g, y, b, u, void 0, c, p, d, r);
      };
    });
    Oo = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Og = (t) => {
        if (!t || t.length < 1) throw new Error("too few inputs");
      }, zg = (t, e) => {
        let r = [], n = e.numOutputs;
        return t[1].dims[0] > 0 && (t[1].getBigInt64Array().forEach((o) => r.push(Number(o))), n = r.length), ee({ numOutputs: n, axis: e.axis, splitSizes: r });
      }, Bg = (t) => `
fn calculateOutputIndex(index: u32) -> u32 {
    for (var i: u32 = 0u; i < ${t}u; i += 1u ) {
    if (index < ${j("uniforms.size_in_split_axis", "i", t)}) {
        return i;
    }
    }
    return ${t}u;
}`, Dg = (t) => {
        let e = t.length, r = [];
        for (let n = 0; n < e; ++n) {
          let o = t[n].setByIndices("indices", "input[global_idx]");
          e === 1 ? r.push(o) : n === 0 ? r.push(`if (output_number == ${n}u) { ${o} }`) : n === e - 1 ? r.push(`else { ${o} }`) : r.push(`else if (output_number == ${n}) { ${o} }`);
        }
        return `
      fn writeBufferData(output_number: u32, indices: ${t[0].type.indices}, global_idx: u32) {
        ${r.join(`
`)}
      }`;
      }, Po = (t, e) => {
        let r = t[0].dims, n = k.size(r), o = t[0].dataType, i = k.normalizeAxis(e.axis, r.length), s = new Array(e.numOutputs), u = O("input", o, r.length), d = new Array(e.numOutputs), c = [], p = [], m = 0, g = [{ type: 12, data: n }];
        for (let b = 0; b < e.numOutputs; b++) {
          m += e.splitSizes[b], d[b] = m;
          let _ = r.slice();
          _[i] = e.splitSizes[b], p.push(_), s[b] = U(`output${b}`, o, _.length), c.push({ dims: p[b], dataType: t[0].dataType });
        }
        g.push({ type: 12, data: d }, ...W(r, ...p));
        let y = (b) => `
  ${b.registerUniform("input_size", "u32").registerUniform("size_in_split_axis", "u32", d.length).declareVariables(u, ...s)}
  ${Bg(d.length)}
  ${Dg(s)}

  ${b.mainStart()}
    ${b.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.input_size")}

    var indices = ${u.offsetToIndices("global_idx")};
    var index = ${u.indicesGet("indices", i)};
    let output_number = calculateOutputIndex(index);
    if (output_number != 0) {
      index -= ${j("uniforms.size_in_split_axis", "output_number - 1u", d.length)};
      ${u.indicesSet("indices", i, "index")};
    }
    writeBufferData(output_number, indices, global_idx);
  }`;
        return { name: "Split", shaderCache: { hint: e.cacheKey, inputDependencies: ["rank"] }, getShaderSource: y, getRunData: () => ({ outputs: c, dispatchGroup: { x: Math.ceil(n / 64) }, programUniforms: g }) };
      }, Al = (t, e) => {
        Og(t.inputs);
        let r = t.inputs.length === 1 ? e : zg(t.inputs, e);
        t.compute(Po(t.inputs, r), { inputs: [0] });
      }, El = (t) => {
        let e = t.axis, r = t.splitSizes, n = t.numOutputs < 0 ? r.length : t.numOutputs;
        if (n !== r.length) throw new Error("numOutputs and splitSizes length must be equal");
        return ee({ axis: e, numOutputs: n, splitSizes: r });
      };
    });
    zo = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Mg = (t, e) => {
        let [r, n, o, i] = t, { numHeads: s, rotaryEmbeddingDim: u } = e;
        if (r.dims.length !== 3 && r.dims.length !== 4) throw new Error(`Input 'x' is expected to have 3 or 4 dimensions, got ${r.dims.length}`);
        if (!k.areEqual(n.dims, []) && !k.areEqual(n.dims, [1]) && n.dims.length !== 2) throw new Error(`Input 'position_ids' is expected to have 0, 1, or 2 dimensions, got ${n.dims.length}`);
        if (o.dims.length !== 2) throw new Error(`Input 'cos_cache' is expected to have 2 dimensions, got ${o.dims.length}`);
        if (i.dims.length !== 2) throw new Error(`Input 'sin_cache' is expected to have 2 dimensions, got ${i.dims.length}`);
        if (!k.areEqual(o.dims, i.dims)) throw new Error("Inputs 'cos_cache' and 'sin_cache' are expected to have the same shape");
        if (u > 0 && s === 0) throw new Error("num_heads must be provided if rotary_embedding_dim is specified");
        let d = r.dims[0], c = r.dims[r.dims.length - 2], p = o.dims[0], m = k.sizeFromDimension(r.dims, 1) / c, g = u === 0 ? o.dims[1] * 2 : m / s;
        if (u > g) throw new Error("rotary_embedding_dim must be less than or equal to head_size");
        if (n.dims.length === 2) {
          if (d !== n.dims[0]) throw new Error(`Input 'position_ids' dimension 0 should be of size batch_size, got ${n.dims[0]}`);
          if (c !== n.dims[1]) throw new Error(`Input 'position_ids' dimension 1 should be of size sequence_length, got ${n.dims[1]}`);
        }
        if (c > p) throw new Error("Updating cos_cache and sin_cache in RotaryEmbedding is not currently supported");
        if (g / 2 !== o.dims[1] && u / 2 !== o.dims[1]) throw new Error(`Input 'cos_cache' dimension 1 should be same as head_size / 2 or rotary_embedding_dim / 2, got ${o.dims[1]}`);
      }, ln = (t, e) => {
        let { interleaved: r, numHeads: n, rotaryEmbeddingDim: o, scale: i } = e, s = t[0].dims[0], u = k.sizeFromDimension(t[0].dims, 1), d = t[0].dims[t[0].dims.length - 2], c = u / d, p = t[2].dims[1], m = o === 0 ? p * 2 : c / n, g = new Array(s, d, c / m, m - p), y = k.computeStrides(g), b = [{ type: 1, data: i }, { type: 12, data: g }, { type: 12, data: y }, ...t[0].dims.length === 3 ? new Array({ type: 12, data: [u, c, m, 1] }) : [], ...t[0].dims.length === 4 ? new Array({ type: 12, data: [u, m, d * m, 1] }) : [], ...W(t[0].dims, t[1].dims, t[2].dims, t[3].dims, t[0].dims)], _ = (T) => {
          let x = O("input", t[0].dataType, t[0].dims.length), $ = O("position_ids", t[1].dataType, t[1].dims.length), S = O("cos_cache", t[2].dataType, t[2].dims.length), I = O("sin_cache", t[3].dataType, t[3].dims.length), E = U("output", t[0].dataType, t[0].dims.length);
          return T.registerUniforms([{ name: "scale", type: "f32" }, { name: "global_shape", type: "u32", length: g.length }, { name: "global_strides", type: "u32", length: y.length }, { name: "input_output_strides", type: "u32", length: y.length }]), `
        ${T.declareVariables(x, $, S, I, E)}

        ${T.mainStart(Bt)}
          let half_rotary_emb_dim = uniforms.${S.name}_shape[1];
          let bsnh = global_idx / uniforms.global_strides % uniforms.global_shape;
          let size = uniforms.global_shape[0] * uniforms.global_strides[0];
          ${T.guardAgainstOutOfBoundsWorkgroupSizes("size")}

          if (bsnh[3] < half_rotary_emb_dim) {
            let position_ids_idx =
                ${$.broadcastedIndicesToOffset("bsnh.xy", U("", $.type.tensor, 2))};
            let position_id =
                u32(${$.getByOffset("position_ids_idx")}) + select(0, bsnh[1], position_ids_idx == 0);
            let i = dot(bsnh, uniforms.input_output_strides) + select(0, bsnh[3], ${r});
            let j = i + select(half_rotary_emb_dim, 1, ${r});
            let re = ${x.getByOffset("i")} * ${S.get("position_id", "bsnh[3]")} -
                ${x.getByOffset("j")} * ${I.get("position_id", "bsnh[3]")};
            ${E.setByOffset("i", "re")}
            let im = ${x.getByOffset("i")} * ${I.get("position_id", "bsnh[3]")} +
                ${x.getByOffset("j")} * ${S.get("position_id", "bsnh[3]")};
            ${E.setByOffset("j", "im")}
          } else {
            let k = dot(bsnh, uniforms.input_output_strides) + half_rotary_emb_dim;
            ${E.setByOffset("k", x.getByOffset("k"))}
          }
        }`;
        };
        return { name: "RotaryEmbedding", shaderCache: { hint: ee({ interleaved: r }).cacheKey, inputDependencies: ["rank", "rank", "rank", "rank"] }, getShaderSource: _, getRunData: () => ({ outputs: [{ dims: t[0].dims, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(k.size(g) / Bt) }, programUniforms: b }) };
      }, kl = (t, e) => {
        Mg(t.inputs, e), t.compute(ln(t.inputs, e));
      };
    });
    zl = V(() => {
      "use strict";
      Ce();
      J();
      Jr();
      ko();
      Oo();
      pt();
      zo();
      oe();
      Rg = (t, e) => {
        if (e.doRotary && t.length <= 7) throw new Error("cos_cache and sin_cache inputs are required if do_rotary is specified");
        let r = t[0], n = t[1], o = t[2], i = t[3], s = t[4];
        if (e.doRotary !== 0 && t.length <= 7) throw new Error("cos_cast and sin_cache are expected if do_rotary attribute is non-zero");
        if (e.localWindowSize !== -1) throw new Error("Local attention is not supported");
        if (e.softcap !== 0) throw new Error("Softcap is not supported");
        if (e.rotaryInterleaved !== 0) throw new Error("Rotary interleaved is not supported");
        if (e.smoothSoftmax) throw new Error("Smooth softmax is not supported");
        if (r.dims.length !== 3 && r.dims.length !== 5) throw new Error("Input query is expected to have 3 or 5 dimensions");
        let u = false, d = r.dims[0], c = r.dims[1], p = r.dims.length === 3 ? u ? r.dims[2] / 3 : r.dims[2] : e.numHeads * r.dims[4], m = c, g = 0, y = !n || n.dims.length === 0, b = Math.floor(y ? p / (e.numHeads + 2 * e.kvNumHeads) : p / e.numHeads);
        y && (p = b * e.numHeads);
        let _ = i && i.dims.length !== 0, T = s && s.dims.length !== 0;
        if (_ && i.dims.length === 4 && i.dims[0] === d && i.dims[1] !== e.kvNumHeads && i.dims[2] === e.kvNumHeads && i.dims[3] === b) throw new Error("BSNH pastKey/pastValue is not supported");
        if (_ && T) {
          if (i.dims.length !== 4) throw new Error('Input "past_key" is expected to have 4 dimensions');
          if (s.dims.length !== 4) throw new Error('Input "past_value" is expected to have 4 dimensions');
          g = i.dims[2];
        } else if (_ || T) throw new Error('Input "past_key" and "past_value" shall be both present or both absent');
        let $ = 1;
        if (n && n.dims.length > 0) {
          if (r.dims.length !== 3) throw new Error('Input "query" is expected to have 3 dimensions when key is given');
          if (n.dims.length < 3 || n.dims.length > 5) throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');
          if (r.dims[0] !== n.dims[0]) throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');
          if (n.dims.length === 3) {
            if (r.dims[2] % n.dims[2] !== 0) throw new Error('Dimension 2 of "query" should be a multiple of "key"');
            m = n.dims[1];
          } else if (n.dims.length === 5) {
            if (n.dims[2] !== e.numHeads || n.dims[3] !== 2 || n.dims[4] !== b) throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');
            if (o) throw new Error('Expect "value" be none when "key" has packed kv format.');
            m = n.dims[1];
          } else {
            if (n.dims[1] !== e.numHeads || n.dims[3] !== b) throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');
            m = n.dims[2];
          }
        } else {
          if (r.dims.length !== 3 && r.dims.length !== 5) throw new Error('Input "query" is expected to have 3 or 5 dimensions when key is empty');
          if (r.dims.length === 5 && (r.dims[2] !== e.numHeads || r.dims[3] !== 3)) throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');
          $ = 3;
        }
        let S = 0, I = false, E = e.kvNumHeads ? b * e.kvNumHeads : p;
        if (o && o.dims.length > 0) {
          if (o.dims.length !== 3 && o.dims.length !== 4) throw new Error('Input "value" is expected to have 3 or 4 dimensions');
          if (r.dims[0] !== o.dims[0]) throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');
          if (o.dims.length === 3) {
            if (m !== o.dims[1]) throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');
            E = o.dims[2];
          } else {
            if (m !== o.dims[2]) throw new Error('Input "past_key" and "past_value" shall have the same dim 2 (kv_sequence_length)');
            E = o.dims[1] * o.dims[3], I = true;
          }
        }
        let A = t.length > 4 ? t[5] : void 0;
        if (A) {
          if (A.dims.length === 0) throw new Error("seqlens_k must be at least 1D, got scalar.");
          let N = A.dims.reduce((F, q) => F * q, 1);
          if (N !== d) throw new Error(`seqlens_k must have batch_size (${d}) elements, got ${N}.`);
          for (let F = 0; F < A.dims.length; F++) if (A.dims[F] !== 1 && A.dims[F] !== d) throw new Error(`seqlens_k has unexpected shape. Each dimension must be 1 or batch_size (${d}), got dims[${F}] = ${A.dims[F]}.`);
        }
        return { batchSize: d, sequenceLength: c, pastSequenceLength: g, kvSequenceLength: m, totalSequenceLength: -1, maxSequenceLength: -1, inputHiddenSize: 0, hiddenSize: p, vHiddenSize: E, headSize: b, vHeadSize: Math.floor(E / e.kvNumHeads), numHeads: e.numHeads, kvNumHeads: e.kvNumHeads, nReps: e.numHeads / e.kvNumHeads, pastPresentShareBuffer: false, maskType: S, scale: e.scale, broadcastResPosBias: false, passPastInKv: I, qkvFormat: $ };
      }, Ug = ee({ perm: [0, 2, 1, 3] }), Pl = (t, e, r) => {
        let n = e, o = r.kvNumHeads;
        return e.dims.length === 3 && r.kvSequenceLength !== 0 && (n = e.reshape([r.batchSize, r.kvSequenceLength, o, r.headSize]), n = t.compute(Be(n, Ug.perm), { inputs: [n], outputs: [-1] })[0]), n;
      }, Ng = (t, e, r, n) => {
        let o = 7, i = ["type", "type"], s = [t * e], u = t * e, d = [{ type: 12, data: u }, { type: 12, data: e }, { type: 12, data: t }], c = (p) => {
          let m = O("seq_lens", r.dataType, r.dims), g = O("total_seq_lens", n.dataType, n.dims), y = U("pos_ids", o, s), b = [{ name: "output_size", type: "u32" }, { name: "sequence_length", type: "u32" }, { name: "batch_size", type: "u32" }];
          return `
  ${p.registerUniforms(b).declareVariables(m, g, y)}
  ${p.mainStart()}
    ${p.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let total_sequence_length = u32(${g.getByOffset("0")});
    let is_subsequent_prompt = uniforms.sequence_length > 1 && uniforms.sequence_length != total_sequence_length;
    let is_first_prompt = !is_subsequent_prompt && uniforms.sequence_length == total_sequence_length;
    let batch_idx = global_idx / uniforms.sequence_length;
    let sequence_idx = i32(global_idx % uniforms.sequence_length);
    var pos_id: i32 = 0;
    let seqlen = ${m.getByOffset("batch_idx")};
    let total_seqlen = seqlen + 1;
    if (is_first_prompt) {
      if (sequence_idx < total_seqlen) {
        pos_id = sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx", "pos_id")}
    } else if (is_subsequent_prompt) {
      let past_seqlen = total_seqlen - i32(uniforms.sequence_length);
      if (past_seqlen + sequence_idx < total_seqlen) {
        pos_id = past_seqlen + sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx", "pos_id")}
    } else if (global_idx < uniforms.batch_size) {
      ${y.setByOffset("global_idx", "seqlen")}
    };
  }
  `;
        };
        return { name: "GeneratePositionIds", shaderCache: { hint: `${t};${e}`, inputDependencies: i }, getRunData: () => ({ outputs: [{ dims: s, dataType: o }], dispatchGroup: { x: Math.ceil(u / 64) }, programUniforms: d }), getShaderSource: c };
      }, Ol = (t, e) => {
        let r = Rg(t.inputs, e);
        if (t.inputs[0].dims.length === 5) throw new Error("Packed QKV is not implemented");
        if (t.inputs[1]?.dims.length === 5) throw new Error("Packed KV is not implemented");
        let n = t.inputs[0], o = t.inputs[1] && t.inputs[1].dims.length > 0 ? t.inputs[1] : void 0, i = t.inputs[2] && t.inputs[2].dims.length > 0 ? t.inputs[2] : void 0, s = t.inputs[3] && t.inputs[3].dims.length !== 0 ? t.inputs[3] : void 0, u = t.inputs[4] && t.inputs[4].dims.length !== 0 ? t.inputs[4] : void 0, d = t.inputs.length > 4 ? t.inputs[5] : void 0, c = t.inputs.length > 5 ? t.inputs[6] : void 0, p = r.kvNumHeads ? r.kvNumHeads : r.numHeads, m = ee({ axis: 2, numOutputs: 3, splitSizes: [r.numHeads * r.headSize, p * r.headSize, p * r.headSize] }), [g, y, b] = !o && !i ? t.compute(Po([n], m), { inputs: [n], outputs: [-1, -1, -1] }) : [n, o, i], _, T;
        if (e.doRotary) {
          let I = t.compute(Ng(r.batchSize, r.sequenceLength, d, c), { inputs: [d, c], outputs: [-1] })[0], E = t.inputs[7], A = t.inputs[8], z = ee({ interleaved: e.rotaryInterleaved !== 0, numHeads: r.numHeads, rotaryEmbeddingDim: 0, scale: e.scale }), v = [g, I, E, A], R = [-1];
          _ = t.compute(ln(v, z), { inputs: v, outputs: R })[0], v.splice(0, 1, y);
          let N = ee({ interleaved: e.rotaryInterleaved !== 0, numHeads: r.kvNumHeads, rotaryEmbeddingDim: 0, scale: e.scale });
          T = t.compute(ln(v, N), { inputs: v, outputs: R })[0];
        }
        let x = sr(t, r.batchSize, r.numHeads, r.sequenceLength, r.headSize, e.doRotary ? _ : g, void 0, 0), $ = Pl(t, e.doRotary ? T : y, r), S = Pl(t, b, r);
        Gt(t, x, $, S, void 0, void 0, s, u, void 0, r, d, c);
      };
    });
    Ml = V(() => {
      "use strict";
      J();
      re();
      pt();
      oe();
      Bl = (t, e, r, n, o, i, s, u) => {
        let d = fe(i), c = d === 1 ? "f32" : `vec${d}f`, p = d === 1 ? "vec2f" : `mat2x${d}f`, m = o * s, g = 64;
        m === 1 && (g = 256);
        let y = [o, s, i / d], b = [o, s, 2], _ = ["rank", "type", "type"], T = [];
        T.push(...W(y, b));
        let x = ($) => {
          let S = O("x", e.dataType, 3, d), I = O("scale", r.dataType, r.dims), E = O("bias", n.dataType, n.dims), A = U("output", 1, 3, 2), z = [S, I, E, A];
          return `
  var<workgroup> workgroup_shared : array<${p}, ${g}>;
  const workgroup_size = ${g}u;
  ${$.declareVariables(...z)}
  ${$.mainStart(g)}
    let batch = workgroup_index / uniforms.x_shape[1];
    let channel = workgroup_index % uniforms.x_shape[1];
    let hight = uniforms.x_shape[2];
    // initialize workgroup memory
    var sum = ${c}(0);
    var squared_sum = ${c}(0);
    for (var h = local_idx; h < hight; h += workgroup_size) {
      let value = ${c}(${S.get("batch", "channel", "h")});
      sum += value;
      squared_sum += value * value;
    }
    workgroup_shared[local_idx] = ${p}(sum, squared_sum);
    workgroupBarrier();

    for (var currSize = workgroup_size >> 1;  currSize > 0; currSize = currSize >> 1) {
      if (local_idx < currSize) {
        workgroup_shared[local_idx] = workgroup_shared[local_idx] + workgroup_shared[local_idx + currSize];
      }
      workgroupBarrier();
    }
    if (local_idx == 0) {
      let sum_final = ${Ze("workgroup_shared[0][0]", d)} / f32(hight * ${d});
      let squared_sum_final = ${Ze("workgroup_shared[0][1]", d)} / f32(hight * ${d});

      let inv_std_dev = inverseSqrt(squared_sum_final - sum_final * sum_final + f32(${u}));
      let channel_scale = inv_std_dev * f32(scale[channel]);
      let channel_shift = f32(bias[channel]) - sum_final * channel_scale;
      output[workgroup_index] = vec2f(channel_scale, channel_shift);
    }
  }`;
        };
        return t.compute({ name: "InstanceNormComputeChannelScaleShift", shaderCache: { hint: `${d};${u};${g}`, inputDependencies: _ }, getRunData: () => ({ outputs: [{ dims: b, dataType: 1 }], dispatchGroup: { x: m }, programUniforms: T }), getShaderSource: x }, { inputs: [e, r, n], outputs: [-1] })[0];
      }, Vg = (t, e, r) => {
        let n = e[0].dims, o = n, i = 2, s = n[0], u = n[1], d = k.sizeFromDimension(n, i), c = fe(d), p = k.size(o) / c, m = Bl(t, e[0], e[1], e[2], s, d, u, r.epsilon), g = [s, u, d / c], y = [s, u], b = ["type", "none"], _ = (T) => {
          let x = O("x", e[0].dataType, g.length, c), $ = O("scale_shift", 1, y.length, 2), S = U("output", e[0].dataType, g.length, c), I = [x, $, S];
          return `
  ${T.registerUniform("output_size", "u32").declareVariables(...I)}
  ${T.mainStart()}
  ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let outputIndices = ${S.offsetToIndices("global_idx")};
      let batch = outputIndices[0];
      let channel = outputIndices[1];
      let scale_shift = ${$.getByIndices("vec2<u32>(batch, channel)")};
      let value = ${x.getByOffset("global_idx")} * ${S.type.value}(scale_shift.x) + ${S.type.value}(scale_shift.y);
      ${S.setByOffset("global_idx", "value")};
  }`;
        };
        t.compute({ name: "InstanceNormalization", shaderCache: { hint: `${c}`, inputDependencies: b }, getRunData: () => ({ outputs: [{ dims: o, dataType: e[0].dataType }], dispatchGroup: { x: Math.ceil(p / 64) }, programUniforms: [{ type: 12, data: p }, ...W(g, y, g)] }), getShaderSource: _ }, { inputs: [e[0], m] });
      }, Lg = (t, e, r) => {
        let n = e[0].dims, o = n, i = n[0], s = n[n.length - 1], u = k.sizeFromDimension(n, 1) / s, d = fe(s), c = k.size(o) / d, p = [{ type: 12, data: u }, { type: 12, data: Math.floor(s / d) }], m = ["type", "type"], g = false, y = [0, n.length - 1];
        for (let x = 0; x < n.length - 2; x++) g = g || n[x + 1] !== 1, y.push(x + 1);
        g = g && n[n.length - 1] !== 1;
        let b = g ? t.compute(Be(t.inputs[0], y), { inputs: [t.inputs[0]], outputs: [-1] })[0] : t.inputs[0].reshape(Array.from({ length: n.length }, (x, $) => n[y[$]])), _ = Bl(t, b, e[1], e[2], i, u, s, r.epsilon), T = (x) => {
          let $ = we(e[0].dataType), S = d === 1 ? "vec2f" : `mat${d}x2f`, I = (z) => {
            let v = z === 0 ? "x" : "y", R = d === 1 ? "f32" : `vec${d}f`;
            switch (d) {
              case 1:
                return `${$}(${R}(scale.${v}))`;
              case 2:
                return `vec2<${$}>(${R}(scale[0].${v}, scale[1].${v}))`;
              case 4:
                return `vec4<${$}>(${R}(scale[0].${v}, scale[1].${v}, scale[2].${v}, scale[3].${v}))`;
              default:
                throw new Error(`Not supported compoents ${d}`);
            }
          }, E = O("input", e[0].dataType, e[0].dims, d), A = U("output", e[0].dataType, o, d);
          return `
  @group(0) @binding(0) var<storage, read> input : array<${E.type.storage}>;
  @group(0) @binding(1) var<storage, read> scale_input : array<${S}>;
  @group(0) @binding(2) var<storage, read_write> output : array<${A.type.storage}>;
  struct Uniforms {H: u32, C : u32};
  @group(0) @binding(3) var<uniform> uniforms: Uniforms;

  ${x.mainStart()}
    let current_image_number = global_idx / (uniforms.C * uniforms.H);
    let current_channel_number = global_idx % uniforms.C;

    let scale_offset = current_image_number * uniforms.C + current_channel_number;
    let scale = scale_input[scale_offset];
    output[global_idx] = fma(input[global_idx], ${I(0)}, ${I(1)});
  }`;
        };
        t.compute({ name: "InstanceNormalizationNHWC", shaderCache: { hint: `${d}`, inputDependencies: m }, getRunData: () => ({ outputs: [{ dims: o, dataType: e[0].dataType }], dispatchGroup: { x: Math.ceil(c / 64) }, programUniforms: p }), getShaderSource: T }, { inputs: [e[0], _] });
      }, Dl = (t, e) => {
        e.format === "NHWC" ? Lg(t, t.inputs, e) : Vg(t, t.inputs, e);
      };
    });
    Ul = V(() => {
      "use strict";
      J();
      re();
      oe();
      Wg = (t) => {
        if (!t || t.length < 2) throw new Error("layerNorm requires at least 2 inputs.");
      }, Gg = (t, e, r) => {
        let n = e.simplified, o = t[0].dims, i = t[1], s = !n && t[2], u = o, d = k.normalizeAxis(e.axis, o.length), c = k.sizeToDimension(o, d), p = k.sizeFromDimension(o, d), m = k.size(i.dims), g = s ? k.size(s.dims) : 0;
        if (m !== p || s && g !== p) throw new Error(`Size of X.shape()[axis:] == ${p}.
       Size of scale and bias (if provided) must match this.
       Got scale size of ${m} and bias size of ${g}`);
        let y = [];
        for (let E = 0; E < o.length; ++E) E < d ? y.push(o[E]) : y.push(1);
        let b = fe(p), _ = ["type", "type"], T = [{ type: 12, data: c }, { type: 1, data: p }, { type: 12, data: Math.floor(p / b) }, { type: 1, data: e.epsilon }];
        s && _.push("type");
        let x = r > 1, $ = r > 2, S = (E) => {
          let A = we(t[0].dataType), z = [O("x", t[0].dataType, t[0].dims, b), O("scale", i.dataType, i.dims, b)];
          s && z.push(O("bias", s.dataType, s.dims, b)), z.push(U("output", t[0].dataType, u, b)), x && z.push(U("mean_data_output", 1, y)), $ && z.push(U("inv_std_output", 1, y));
          let v = [{ name: "norm_count", type: "u32" }, { name: "norm_size", type: "f32" }, { name: "norm_size_vectorized", type: "u32" }, { name: "epsilon", type: "f32" }];
          return `
  ${E.registerUniforms(v).declareVariables(...z)}
  ${E.mainStart()}
    ${E.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.norm_count")}
    let offset = global_idx * uniforms.norm_size_vectorized;
    var mean_vector = ${ho("f32", b)};
    var mean_square_vector = ${ho("f32", b)};

    for (var h: u32 = 0u; h < uniforms.norm_size_vectorized; h++) {
      let value = ${Dt(A, b, "x[h + offset]")};
      mean_vector += value;
      mean_square_vector += value * value;
    }
    let mean = ${Ze("mean_vector", b)} / uniforms.norm_size;
    let inv_std_dev = inverseSqrt(${Ze("mean_square_vector", b)} / uniforms.norm_size ${n ? "" : "- mean * mean"} + uniforms.epsilon);

    for (var j: u32 = 0; j < uniforms.norm_size_vectorized; j++) {
      let f32input = ${Dt(A, b, "x[j + offset]")};
      let f32scale = ${Dt(A, b, "scale[j]")};
      output[j + offset] = ${z[0].type.value}((f32input ${n ? "" : "- mean"}) * inv_std_dev * f32scale
        ${s ? `+ ${Dt(A, b, "bias[j]")}` : ""}
      );
    }

    ${x ? "mean_data_output[global_idx] = mean" : ""};
    ${$ ? "inv_std_output[global_idx] = inv_std_dev" : ""};
  }`;
        }, I = [{ dims: u, dataType: t[0].dataType }];
        return x && I.push({ dims: y, dataType: 1 }), $ && I.push({ dims: y, dataType: 1 }), { name: "LayerNormalization", shaderCache: { hint: `${b};${r};${n}`, inputDependencies: _ }, getRunData: () => ({ outputs: I, dispatchGroup: { x: Math.ceil(c / 64) }, programUniforms: T }), getShaderSource: S };
      }, Rl = (t, e) => {
        Wg(t.inputs), t.compute(Gg(t.inputs, e, t.outputCount));
      };
    });
    Vl = V(() => {
      "use strict";
      re();
      an();
      sn();
      Hg = (t) => {
        if (!t || t.length !== 2) throw new Error("MatMul requires 2 inputs.");
        if (t[0].dims[t[0].dims.length - 1] !== t[1].dims[t[1].dims.length - 2]) throw new Error("shared dimension does not match.");
      }, Nl = (t) => {
        Hg(t.inputs);
        let e = ot.calcShape(t.inputs[0].dims, t.inputs[1].dims, true);
        if (!e) throw new Error("Can't use matmul on the given tensors");
        let r = e[e.length - 1], n = t.inputs[0].dims[t.inputs[0].dims.length - 1];
        if (r < 8 && n < 8) t.compute(on(t.inputs, { activation: "" }, e));
        else {
          let o = e[e.length - 2], i = k.size(t.inputs[0].dims.slice(0, -2)), s = k.size(t.inputs[1].dims.slice(0, -2));
          if (i !== 1 && o === 1 && s === 1) {
            let u = t.inputs[0].reshape([1, i, n]), d = t.inputs[1].reshape([1, n, r]), c = [1, i, r], p = [u, d];
            t.compute(ar(p, { activation: "" }, e, c), { inputs: p });
          } else t.compute(ar(t.inputs, { activation: "" }, e));
        }
      };
    });
    Gl = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Fg = (t, e) => {
        if (t.length < 3 || t.length > 4) throw new Error("MatMulNBits requires 3 or 4 inputs");
        let r = t[0], n = r.dims.length;
        if (r.dims[n - 1] !== e.k) throw new Error("The last dim of input shape does not match the k value");
        let o = Math.floor((e.k + e.blockSize - 1) / e.blockSize), i = e.blockSize / 8 * e.bits, s = t[1];
        if (!k.areEqual(s.dims, [e.n, o, i])) throw new Error("The second inputs must be 3D tensor with shape N X nBlocksPerCol X blobSize");
        let d = t[2].dims;
        if (k.size(d) !== e.n * o) throw new Error("scales input size error.");
        if (t.length === 4) {
          let p = t[3].dims, m = e.n * (e.bits === 8 ? o : Math.floor((o * e.bits + 7) / 8));
          if (k.size(p) !== m) throw new Error("zeroPoints input size error.");
        }
      }, qg = (t, e) => {
        let r = t[0].dims, n = r.length, o = r[n - 2], i = e.k, s = e.n, u = r.slice(0, n - 2), d = k.size(u), p = t[1].dims[2] / 4, m = t[0].dataType, g = fe(e.k), y = fe(p), b = fe(s), _ = u.concat([o, s]), T = o > 1 && s / b % 2 === 0 ? 2 : 1, x = k.size(_) / b / T, $ = 64, S = [], I = [d, o, i / g], E = k.convertShape(t[1].dims).slice();
        E.splice(-1, 1, p / y), S.push(...W(I)), S.push(...W(E)), S.push(...W(t[2].dims)), t.length === 4 && S.push(...W(k.convertShape(t[3].dims)));
        let A = [d, o, s / b];
        S.push(...W(A));
        let z = (v) => {
          let R = I.length, N = O("a", t[0].dataType, R, g), F = O("b", 12, E.length, y), q = O("scales", t[2].dataType, t[2].dims.length), X = [N, F, q], B = t.length === 4 ? O("zero_points", 12, t[3].dims.length) : void 0;
          B && X.push(B);
          let L = A.length, Q = U("output", t[0].dataType, L, b), Y = we(t[0].dataType), Z = (() => {
            switch (g) {
              case 1:
                return `array<${Y}, 8>`;
              case 2:
                return `mat4x2<${Y}>`;
              case 4:
                return `mat2x4<${Y}>`;
              default:
                throw new Error(`${g}-component is not supported.`);
            }
          })(), te = Math.floor(32 / e.bits), ae = Math.floor(te / 8), le = () => {
            let M = "";
            for (let G = 0; G < ae; G++) {
              let be = G * e.bits * 4, Ee = be + e.bits;
              M += `
          // reuse a data (pass ${G})
            var input_offset${G > 0 ? G : ""} = ${G === 0 ? N.indicesToOffset(`${N.type.indices}(batch, row, word_offset)`) : "input_offset"};
            var a_data${G > 0 ? G : ""}: ${Z};
            for (var j${G > 0 ? G : ""}: u32 = 0; j${G > 0 ? G : ""} < ${8 / g}; j${G > 0 ? G : ""}++) {
              a_data${G > 0 ? G : ""}[j${G > 0 ? G : ""}] = ${N.getByOffset(`input_offset${G > 0 ? G : ""}`)};
              input_offset${G > 0 ? G : ""}++;
            }
          `;
              for (let $e = 0; $e < b * T; $e++) M += `
            b_value = ${y === 1 ? `b${$e}_data` : `b${$e}_data[i]`};
            ${e.bits === 2 ? `{
              let half_word = b_value >> ${G * 16}u;
              let byte_lo = half_word & 0xFFu;
              let byte_hi = (half_word >> 8u) & 0xFFu;
              let spread_word = (byte_lo & 0xFu) | ((byte_lo >> 4u) << 8u) | ((byte_hi & 0xFu) << 16u) | ((byte_hi >> 4u) << 24u);
              b_value_lower = unpack4xU8(spread_word & b_mask);
              b_value_upper = unpack4xU8((spread_word >> 2u) & b_mask);
            }` : `b_value_lower = unpack4xU8((b_value >> ${be}u) & b_mask);
            b_value_upper = unpack4xU8((b_value >> ${Ee}u) & b_mask);`}
            b_quantized_values = ${Z}(${Array.from({ length: 4 }, (Pe, he) => `${Y}(b_value_lower[${he}]), ${Y}(b_value_upper[${he}])`).join(", ")});
            b_dequantized_values = ${g === 1 ? `${Z}(${Array.from({ length: 8 }, (Pe, he) => `(b_quantized_values[${he}] - ${B ? `zero_point${$e}` : "zero_point"}) * scale${$e}`).join(", ")});` : `(b_quantized_values - ${Z}(${Array(8).fill(`${B ? `zero_point${$e}` : "zero_point"}`).join(",")})) * scale${$e};`};
            workgroup_shared[local_id.x * ${T} + ${Math.floor($e / b)}]${b > 1 ? `[${$e % b}]` : ""} += ${Array.from({ length: 8 / g }, (Pe, he) => `${g === 1 ? `a_data${G > 0 ? G : ""}[${he}] * b_dequantized_values[${he}]` : `dot(a_data${G > 0 ? G : ""}[${he}], b_dequantized_values[${he}])`}`).join(" + ")};
          `;
            }
            return M;
          }, Me = () => {
            let M = `
            var col_index = col * ${b};
            ${B ? `
            let zero_point_values_per_byte: u32 = ${Math.floor(8 / e.bits)}u;
            let zero_point_bytes_per_col = (nBlocksPerCol + zero_point_values_per_byte - 1u) / zero_point_values_per_byte;
            var zero_point_byte_count: u32;
            var zero_point_word_index: u32;
            var zero_point_byte_offset: u32;
            let zero_point_sub_offset: u32 = block % zero_point_values_per_byte;
            var zero_point_bits_offset: u32;
            var zero_point_word: u32;` : `
            // The default zero point is ${Math.pow(2, e.bits - 1)} for unsigned ${e.bits}-bit quantization.
            let zero_point = ${Y}(${Math.pow(2, e.bits - 1).toFixed(1)});`}
            `;
            for (let G = 0; G < b * T; G++) M += `
            let scale${G} = ${q.getByOffset("col_index * nBlocksPerCol + block")};
            ${B ? `
            zero_point_byte_count = col_index * zero_point_bytes_per_col + (block / zero_point_values_per_byte);
            zero_point_word_index = zero_point_byte_count >> 0x2u;
            zero_point_byte_offset = zero_point_byte_count & 0x3u;
            zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_sub_offset * ${e.bits}u);
            zero_point_word = ${B.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point${G} = ${Y}((zero_point_word) & ${e.bits === 2 ? "0x3u" : "0xFu"});` : ""}
            col_index += 1;`;
            return M;
          }, ve = () => {
            let M = `col_index = col * ${b};`;
            for (let G = 0; G < b * T; G++) M += `
            let b${G}_data = ${F.getByIndices(`${F.type.indices}(col_index, block, word)`)};
            col_index += 1;`;
            return M += `
            var b_value: u32;
            let b_mask: u32 = ${e.bits === 2 ? "0x03030303u" : "0x0F0F0F0Fu"};
            var b_value_lower: vec4<u32>;
            var b_value_upper: vec4<u32>;
            var b_quantized_values: ${Z};
            var b_dequantized_values: ${Z};`, M;
          };
          return `
        var<workgroup> workgroup_shared: array<${Q.type.value}, ${T * $}>;
        ${v.declareVariables(...X, Q)}
        ${v.mainStart([$, 1, 1])}
          let output_indices = ${Q.offsetToIndices(`(global_idx / ${$}) * ${T}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let nBlocksPerCol = uniforms.b_shape[1];

          for (var block = local_id.x; block < nBlocksPerCol; block += ${$}) {
            //process one block
            var word_offset: u32 = block * ${e.blockSize / g};
            ${Me()}
            for (var word: u32 = 0; word < ${p}; word += ${y}) {
              ${ve()}
              for (var i: u32 = 0; i < ${y}; i++) {
                ${le()}
                word_offset += ${te / g};
              }
            }
          }
          workgroupBarrier();

          if (local_id.x < ${T}) {
            var output_value: ${Q.type.value} = ${Q.type.value}(0);
            var workgroup_shared_offset: u32 = local_id.x;
            for (var b: u32 = 0u; b < ${$}u; b++) {
              output_value += workgroup_shared[workgroup_shared_offset];
              workgroup_shared_offset += ${T};
            }
            ${Q.setByIndices(`${Q.type.indices}(batch, row, col + local_id.x)`, "output_value")};
          }
        }`;
        };
        return { name: "MatMulNBits", shaderCache: { hint: `${e.blockSize};${e.bits};${g};${y};${b};${T};${$}`, inputDependencies: Array(t.length).fill("rank") }, getRunData: () => ({ outputs: [{ dims: _, dataType: m }], dispatchGroup: { x }, programUniforms: S }), getShaderSource: z };
      }, Kg = (t, e) => {
        let r = t[0].dims, n = r.length, o = r[n - 2], i = e.k, s = e.n, u = r.slice(0, n - 2), d = k.size(u), p = t[1].dims[2] / 4, m = t[0].dataType, g = fe(e.k), y = fe(p), b = u.concat([o, s]), _ = 128, T = s % 8 === 0 ? 8 : s % 4 === 0 ? 4 : 1, x = _ / T, $ = Math.floor(32 / e.bits), S = x * y * $, I = S / g, E = S / e.blockSize, A = k.size(b) / T, z = [], v = [d, o, i / g], R = k.convertShape(t[1].dims).slice();
        R.splice(-1, 1, p / y), z.push(...W(v)), z.push(...W(R)), z.push(...W(t[2].dims)), t.length === 4 && z.push(...W(k.convertShape(t[3].dims)));
        let N = [d, o, s];
        z.push(...W(N));
        let F = (q) => {
          let X = v.length, B = O("a", t[0].dataType, X, g), L = O("b", 12, R.length, y), Q = O("scales", t[2].dataType, t[2].dims.length), Y = [B, L, Q], Z = t.length === 4 ? O("zero_points", 12, t[3].dims.length) : void 0;
          Z && Y.push(Z);
          let te = N.length, ae = U("output", t[0].dataType, te), le = we(t[0].dataType), Me = () => {
            switch (g) {
              case 1:
                return `
          let a_data0 = vec4<${le}>(sub_a[word_offset], sub_a[word_offset + 1], sub_a[word_offset + 2], sub_a[word_offset + 3]);
          let a_data1 = vec4<${le}>(sub_a[word_offset + 4], sub_a[word_offset + 5], sub_a[word_offset + 6], sub_a[word_offset + 7]);`;
              case 2:
                return `
          let a_data0 = vec4<${le}>(sub_a[word_offset], sub_a[word_offset + 1]);
          let a_data1 = vec4<${le}>(sub_a[word_offset + 2], sub_a[word_offset + 3]);`;
              case 4:
                return `
          let a_data0 = sub_a[word_offset];
          let a_data1 = sub_a[word_offset + 1];`;
              default:
                throw new Error(`${g}-component is not supported.`);
            }
          };
          return `
        var<workgroup> sub_a: array<${B.type.value}, ${I}>;
        var<workgroup> inter_results: array<array<${ae.type.value}, ${x}>, ${T}>;
        ${q.declareVariables(...Y, ae)}
        ${q.mainStart([x, T, 1])}
          let output_indices = ${ae.offsetToIndices(`workgroup_index * ${T}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let n_blocks_per_col = uniforms.b_shape[1];
          let num_tiles =  (n_blocks_per_col - 1) / ${E} + 1;

          // Loop over shared dimension.
          for (var tile: u32 = 0; tile < num_tiles; tile += 1) {
            let a_col_start = tile * ${I};
            // load one tile A data into shared memory.
            for (var a_offset = local_idx; a_offset < ${I}; a_offset += ${_})
            {
              let a_col = a_col_start + a_offset;
              if (a_col < uniforms.a_shape[2])
              {
                sub_a[a_offset] = ${B.getByIndices(`${B.type.indices}(batch, row, a_col)`)};
              } else {
                sub_a[a_offset] = ${B.type.value}(0);
              }
            }
            workgroupBarrier();

            // each thread process one block
            let b_row = col + local_id.y;
            let block = tile * ${E} + local_id.x;
            ${Z ? `
            let zero_point_values_per_byte: u32 = ${Math.floor(8 / e.bits)}u;
            let zero_point_bytes_per_col = (n_blocks_per_col + zero_point_values_per_byte - 1u) / zero_point_values_per_byte;
            let zero_point_byte_count = b_row * zero_point_bytes_per_col + (block / zero_point_values_per_byte);
            let zero_point_word_index = zero_point_byte_count >> 0x2u;
            let zero_point_byte_offset = zero_point_byte_count & 0x3u;
            let zero_point_sub_offset: u32 = block % zero_point_values_per_byte;
            let zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_sub_offset * ${e.bits}u);
            let zero_point_word = ${Z.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point = ${le}((zero_point_word) & ${e.bits === 2 ? "0x3u" : "0xFu"});` : `
            // The default zero point is ${Math.pow(2, e.bits - 1)} for unsigned ${e.bits}-bit quantization.
            let zero_point = ${le}(${Math.pow(2, e.bits - 1).toFixed(1)});`}
            let scale = ${Q.getByOffset("b_row * n_blocks_per_col + block")};
            let b_data = ${L.getByIndices(`${L.type.indices}(b_row, block, 0)`)};
            var word_offset = local_id.x * ${e.blockSize / g};
            for (var i: u32 = 0; i < ${y}; i++) {
              let b_value = ${y === 1 ? "b_data" : "b_data[i]"};
              ${(() => {
            let ve = Math.floor($ / 8), M = "";
            for (let G = 0; G < ve; G++) {
              let be = G * e.bits * 4, Ee = be + e.bits;
              M += `
              ${Me()}
              {${e.bits === 2 ? `
                let half_word = b_value >> ${G * 16}u;
                let byte_lo = half_word & 0xFFu;
                let byte_hi = (half_word >> 8u) & 0xFFu;
                let spread_word = (byte_lo & 0xFu) | ((byte_lo >> 4u) << 8u) | ((byte_hi & 0xFu) << 16u) | ((byte_hi >> 4u) << 24u);
                let b_value_lower = unpack4xU8(spread_word & 0x03030303u);
                let b_value_upper = unpack4xU8((spread_word >> 2u) & 0x03030303u);` : `
                let b_value_lower = unpack4xU8((b_value >> ${be}u) & 0x0F0F0F0Fu);
                let b_value_upper = unpack4xU8((b_value >> ${Ee}u) & 0x0F0F0F0Fu);`}
                let b_quantized_values = mat2x4<${le}>(${Array.from({ length: 4 }, ($e, Pe) => `${le}(b_value_lower[${Pe}]), ${le}(b_value_upper[${Pe}])`).join(", ")});
                let b_dequantized_values = (b_quantized_values - mat2x4<${le}>(${Array(8).fill("zero_point").join(",")})) * scale;
                inter_results[local_id.y][local_id.x] += ${Array.from({ length: 2 }, ($e, Pe) => `${`dot(a_data${Pe}, b_dequantized_values[${Pe}])`}`).join(" + ")};
              }
              word_offset += ${8 / g};`;
            }
            return M;
          })()}
            }
            workgroupBarrier();
          }

          if (local_idx < ${T}) {
            var output_value: ${ae.type.value} = ${ae.type.value}(0);
            for (var b = 0u; b < ${x}; b++) {
              output_value += inter_results[local_idx][b];
            }
            if (col + local_idx < uniforms.output_shape[2])
            {
              ${ae.setByIndices(`${ae.type.indices}(batch, row, col + local_idx)`, "output_value")}
            }
          }
        }`;
        };
        return { name: "BlockwiseMatMulNBits32", shaderCache: { hint: `${e.blockSize};${g};${y};${x};${T}`, inputDependencies: Array(t.length).fill("rank") }, getRunData: () => ({ outputs: [{ dims: b, dataType: m }], dispatchGroup: { x: A }, programUniforms: z }), getShaderSource: F };
      }, Ll = (t, e) => {
        Fg(t.inputs, e), e.blockSize === 32 && t.adapterInfo.isVendor("intel") && t.adapterInfo.isArchitecture("gen-12lp") ? t.compute(Kg(t.inputs, e)) : t.compute(qg(t.inputs, e));
      }, Wl = (t) => ee(t);
    });
    Fl = V(() => {
      "use strict";
      J();
      re();
      oe();
      jg = (t) => {
        if (!t || t.length < 1) throw new Error("Too few inputs");
        if (t[0].dataType !== 1 && t[0].dataType !== 10) throw new Error("Input type must be float or float16.");
        if (t.length >= 2) {
          let e = t[0].dims.length * 2 === t[1].dims[0];
          if (t.length === 4 && (e = t[3].dims[0] * 2 === t[1].dims[0]), !e) throw new Error("The pads should be a 1D tensor of shape [2 * input_rank] or [2 * num_axes].");
        }
      }, Zg = (t, e, r) => {
        let n = "";
        for (let o = e - 1; o >= 0; --o) n += `
            k = i32(${t.indicesGet("indices", o)}) - ${j("uniforms.pads", o, r)};
            if (k < 0) {
              break;
            }
            if (k >= i32(${j("uniforms.x_shape", o, e)})) {
              break;
            }
            offset += k * i32(${j("uniforms.x_strides", o, e)});
        `;
        return `
          value = ${t.type.value}(uniforms.constant_value);
          for (var i = 0; i < 1; i++) {
            var offset = 0;
            var k = 0;
            ${n}
            value = x[offset];
          }
      `;
      }, Qg = (t, e, r) => {
        let n = "";
        for (let o = e - 1; o >= 0; --o) n += `
                k = i32(${t.indicesGet("indices", o)}) - ${j("uniforms.pads", o, r)};
                if (k < 0) {
                  k = -k;
                }
                {
                  let _2n_1 = 2 * (i32(${j("uniforms.x_shape", o, e)}) - 1);
                  k = k % _2n_1;
                  if(k >= i32(${j("uniforms.x_shape", o, e)})) {
                    k = _2n_1 - k;
                  }
                }
                offset += k * i32(${j("uniforms.x_strides", o, e)});
            `;
        return `
              var offset = 0;
              var k = 0;
              ${n}
              value = x[offset];
          `;
      }, Yg = (t, e, r) => {
        let n = "";
        for (let o = e - 1; o >= 0; --o) n += `
                k = i32(${t.indicesGet("indices", o)}) - ${j("uniforms.pads", o, r)};
                if (k < 0) {
                  k = 0;
                }
                if (k >= i32(${j("uniforms.x_shape", o, e)})) {
                  k = i32(${j("uniforms.x_shape", o, e)}) - 1;
                }
                offset += k * i32(${j("uniforms.x_strides", o, e)});
            `;
        return `
              var offset = 0;
              var k = 0;
              ${n}
              value = x[offset];
          `;
      }, Xg = (t, e, r) => {
        let n = "";
        for (let o = e - 1; o >= 0; --o) n += `
                k = i32(${t.indicesGet("indices", o)}) - ${j("uniforms.pads", o, r)};
                if (k < 0)  {
                  k += i32(${j("uniforms.x_shape", o, e)}]);
                }
                if (k >= i32(${j("uniforms.x_shape", o, e)})) {
                  k -= i32(${j("uniforms.x_shape", o, e)});
                }
                offset += k * i32(${j("uniforms.x_strides", o, e)});
            `;
        return `
              var offset = 0;
              var k = 0;
              ${n}
              value = x[offset];
          `;
      }, Jg = (t, e, r) => {
        switch (r.mode) {
          case 0:
            return Zg(t, e, r.pads.length);
          case 1:
            return Qg(t, e, r.pads.length);
          case 2:
            return Yg(t, e, r.pads.length);
          case 3:
            return Xg(t, e, r.pads.length);
          default:
            throw new Error("Invalid mode");
        }
      }, eb = (t, e) => {
        let r = k.padShape(t[0].dims.slice(), e.pads), n = t[0].dims, o = k.size(r), i = [{ type: 12, data: o }, { type: 6, data: e.pads }], s = t.length >= 3 && t[2].data;
        e.mode === 0 && i.push({ type: s ? t[2].dataType : 1, data: e.value }), i.push(...W(t[0].dims, r));
        let u = ["rank"], d = (c) => {
          let p = U("output", t[0].dataType, r.length), m = O("x", t[0].dataType, n.length), g = m.type.value, y = Jg(p, n.length, e), b = [{ name: "output_size", type: "u32" }, { name: "pads", type: "i32", length: e.pads.length }];
          return e.mode === 0 && b.push({ name: "constant_value", type: s ? g : "f32" }), `
            ${c.registerUniforms(b).declareVariables(m, p)}
            ${c.mainStart()}
            ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

            let indices = ${p.offsetToIndices("global_idx")};

            var value = ${g}(0);
            ${y}
            output[global_idx] = value;
        }`;
        };
        return { name: "Pad", shaderCache: { hint: `${e.mode}${s}`, inputDependencies: u }, getRunData: () => ({ outputs: [{ dims: r, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(k.size(r) / 64) }, programUniforms: i }), getShaderSource: d };
      }, tb = (t, e) => {
        if (t.length > 1) {
          let r = t[1].getBigInt64Array(), n = t.length >= 3 && t[2].data ? t[2].dataType === 10 ? t[2].getUint16Array()[0] : t[2].getFloat32Array()[0] : 0, o = t[0].dims.length, i = new Int32Array(2 * o).fill(0);
          if (t.length >= 4) {
            let u = t[3].getBigInt64Array();
            for (let d = 0; d < u.length; d++) i[Number(u[d])] = Number(r[d]), i[Number(u[d]) + o] = Number(r[d + u.length]);
          } else r.forEach((u, d) => i[Number(d)] = Number(u));
          let s = [];
          return i.forEach((u) => s.push(u)), { mode: e.mode, value: n, pads: s };
        } else return e;
      }, Hl = (t, e) => {
        jg(t.inputs);
        let r = tb(t.inputs, e);
        t.compute(eb(t.inputs, r), { inputs: [0] });
      };
    });
    uc = V(() => {
      "use strict";
      Le();
      J();
      re();
      oe();
      cn = (t) => {
        if (_e.webgpu.validateInputContent && (!t || t.length !== 1)) throw new Error("Pool ops requires 1 input.");
      }, ql = (t, e, r) => {
        let n = e.format === "NHWC", o = t.dims.slice();
        n && o.splice(1, 0, o.pop());
        let i = Object.hasOwnProperty.call(e, "dilations"), s = e.kernelShape.slice(), u = e.strides.slice(), d = i ? e.dilations.slice() : [], c = e.pads.slice();
        zt.adjustPoolAttributes(r, o, s, u, d, c);
        let p = zt.computePoolOutputShape(r, o, u, d, s, c, e.autoPad), m = Object.assign({}, e);
        i ? Object.assign(m, { kernelShape: s, strides: u, pads: c, dilations: d, cacheKey: e.cacheKey }) : Object.assign(m, { kernelShape: s, strides: u, pads: c, cacheKey: e.cacheKey });
        let g = p.slice();
        return g.push(g.splice(1, 1)[0]), [m, n ? g : p];
      }, Kl = (t, e) => {
        let r = e.format === "NHWC", n = k.size(t), o = k.size(e.kernelShape), i = [{ type: 12, data: n }, { type: 12, data: o }], s = [{ name: "outputSize", type: "u32" }, { name: "kernelSize", type: "u32" }];
        if (e.kernelShape.length <= 2) {
          let u = e.kernelShape[e.kernelShape.length - 1], d = e.strides[e.strides.length - 1], c = e.pads[e.pads.length / 2 - 1], p = e.pads[e.pads.length - 1], m = !!(c + p);
          i.push({ type: 12, data: u }, { type: 12, data: d }, { type: 12, data: c }, { type: 12, data: p }), s.push({ name: "kw", type: "u32" }, { name: "sw", type: "u32" }, { name: "pwStart", type: "u32" }, { name: "pwEnd", type: "u32" });
          let g = false;
          if (e.kernelShape.length === 2) {
            let y = e.kernelShape[e.kernelShape.length - 2], b = e.strides[e.strides.length - 2], _ = e.pads[e.pads.length / 2 - 2], T = e.pads[e.pads.length - 2];
            g = !!(_ + T), i.push({ type: 12, data: y }, { type: 12, data: b }, { type: 12, data: _ }, { type: 12, data: T }), s.push({ name: "kh", type: "u32" }, { name: "sh", type: "u32" }, { name: "phStart", type: "u32" }, { name: "phEnd", type: "u32" });
          }
          return [i, s, true, m, g];
        } else {
          if (r) throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");
          let u = k.computeStrides(e.kernelShape);
          i.push({ type: 12, data: u }, { type: 12, data: e.pads }, { type: 12, data: e.strides }), s.push({ name: "kernelStrides", type: "u32", length: u.length }, { name: "pads", type: "u32", length: e.pads.length }, { name: "strides", type: "u32", length: e.strides.length });
          let d = e.pads.reduce((c, p) => c + p);
          return [i, s, !!d, false, false];
        }
      }, jl = (t, e, r, n, o, i, s, u, d, c, p, m) => {
        let g = o.format === "NHWC", y = e.type.value, b = U("output", e.type.tensor, n);
        if (o.kernelShape.length <= 2) {
          let _ = "", T = "", x = "", $ = r - (g ? 2 : 1);
          if (p ? _ = `
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${$}] = indices[${$}] * uniforms.sw - uniforms.pwStart + i;
                  if (xIndices[${$}] < 0 || xIndices[${$}]
                      >= uniforms.x_shape[${$}]) {
                    pad++;
                    continue;
                  }
                  let x_val = x[${e.indicesToOffset("xIndices")}];
                  ${i}
                }` : _ = `
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${$}] = indices[${$}] * uniforms.sw - uniforms.pwStart + i;
                  let x_val = x[${e.indicesToOffset("xIndices")}];
                  ${i}
                }`, o.kernelShape.length === 2) {
            let I = r - (g ? 3 : 2);
            m ? T = `
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${I}] = indices[${I}] * uniforms.sh - uniforms.phStart + j;
                  if (xIndices[${I}] < 0 || xIndices[${I}] >= uniforms.x_shape[${I}]) {
                    pad += i32(uniforms.kw);
                    continue;
                  }
              ` : T = `
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${I}] = indices[${I}] * uniforms.sh - uniforms.phStart + j;
                `, x = `
              }
            `;
          }
          return `
            ${t.registerUniforms(d).declareVariables(e, b)}

            ${t.mainStart()}
              ${t.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

              let indices = ${b.offsetToIndices("global_idx")};
              var xIndices = ${b.offsetToIndices("global_idx")};

              var value = ${y}(${u});
              var pad = 0;
              ${T}
              ${_}
              ${x}
              ${s}

              output[global_idx] = value;
            }`;
        } else {
          if (g) throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");
          let _ = o.kernelShape.length, T = o.pads.length, x = "";
          return c ? x = `
                if (xIndices[j] >= uniforms.x_shape[j]) {
                  pad++;
                  isPad = true;
                  break;
                }
              }
              if (!isPad) {
                let x_val = x[${e.indicesToOffset("xIndices")}];
                ${i}
              }` : x = `
              }
              let x_val = x[${e.indicesToOffset("xIndices")}];
              ${i}
            `, `
            ${t.registerUniforms(d).declareVariables(e, b)}

            ${t.mainStart()}
              ${t.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
              let indices = ${b.offsetToIndices("global_idx")};
              var xIndices = ${b.offsetToIndices("global_idx")};

              var offsets: array<u32, ${_}>;

              var value = ${y}(${u});
              var pad = 0;
              var isPad = false;

              for (var i: u32 = 0u; i < uniforms.kernelSize; i++) {
                var offset = i;
                for (var j = 0u; j < ${_ - 1}u; j++) {
                  offsets[j] = offset / ${j("uniforms.kernelStrides", "j", _)};
                  offset -= offsets[j] * ${j("uniforms.kernelStrides", "j", _)};
                }
                offsets[${_ - 1}] = offset;

                isPad = false;
                for (var j = ${r - _}u; j < ${r}u; j++) {
                  xIndices[j] = indices[j] * ${j("uniforms.strides", `j - ${r - _}u`, _)}
                    + offsets[j - ${r - _}u] - ${j("uniforms.pads", "j - 2u", T)};
                  ${x}
              }
              ${s}

              output[global_idx] = value;
            }`;
        }
      }, Zl = (t) => `${t.format};${t.ceilMode};${t.autoPad};${t.kernelShape.length}`, rb = (t) => `${Zl(t)};${t.countIncludePad}`, nb = (t) => `${Zl(t)};${t.storageOrder};${t.dilations}`, Ql = (t) => ({ format: t.format, autoPad: ["NOTSET", "VALID", "SAME_UPPER", "SAME_LOWER"][t.auto_pad], ceilMode: t.ceil_mode, kernelShape: t.kernel_shape, strides: t.strides, pads: t.pads }), Yl = (t, e, r, n) => {
        let [o, i] = ql(e, n, r), s = O("x", e.dataType, e.dims.length), u = s.type.value, d = "value += x_val;", c = "";
        o.countIncludePad ? c += `value /= ${u}(uniforms.kernelSize);` : c += `value /= ${u}(i32(uniforms.kernelSize) - pad);`;
        let [p, m, g, y, b] = Kl(i, o);
        p.push(...W(e.dims, i));
        let _ = ["rank"];
        return { name: t, shaderCache: { hint: `${n.cacheKey};${g};${y};${b}`, inputDependencies: _ }, getRunData: () => ({ outputs: [{ dims: i, dataType: e.dataType }], dispatchGroup: { x: Math.ceil(k.size(i) / 64) }, programUniforms: p }), getShaderSource: (T) => jl(T, s, e.dims.length, i.length, o, d, c, 0, m, g, y, b) };
      }, Xl = (t) => {
        let e = t.count_include_pad !== 0, r = Ql(t);
        if (r.ceilMode !== 0) throw new Error("using ceil() in shape computation is not yet supported for AveragePool");
        let n = { countIncludePad: e, ...r, cacheKey: "" };
        return { ...n, cacheKey: rb(n) };
      }, Jl = (t, e) => {
        cn(t.inputs), t.compute(Yl("AveragePool", t.inputs[0], false, e));
      }, ec = { autoPad: "", ceilMode: 0, countIncludePad: false, kernelShape: [], strides: [], pads: [], storageOrder: 0, dilations: [] }, tc = (t) => {
        let e = t.format;
        return { format: e, ...ec, cacheKey: e };
      }, rc = (t, e) => {
        cn(t.inputs), t.compute(Yl("GlobalAveragePool", t.inputs[0], true, e));
      }, nc = (t, e, r, n) => {
        let [o, i] = ql(e, n, r), s = `
      value = max(x_val, value);
    `, u = "", d = O("x", e.dataType, e.dims.length), c = ["rank"], [p, m, g, y, b] = Kl(i, o);
        return p.push(...W(e.dims, i)), { name: t, shaderCache: { hint: `${n.cacheKey};${g};${y};${b}`, inputDependencies: c }, getRunData: () => ({ outputs: [{ dims: i, dataType: e.dataType }], dispatchGroup: { x: Math.ceil(k.size(i) / 64) }, programUniforms: p }), getShaderSource: (_) => jl(_, d, e.dims.length, i.length, o, s, u, e.dataType === 10 ? -65504 : -1e5, m, g, y, b) };
      }, oc = (t, e) => {
        cn(t.inputs), t.compute(nc("MaxPool", t.inputs[0], false, e));
      }, ic = (t) => {
        let e = t.storage_order, r = t.dilations, n = Ql(t);
        if (e !== 0) throw new Error("column major storage order is not yet supported for MaxPool");
        if (n.ceilMode !== 0) throw new Error("using ceil() in shape computation is not yet supported for MaxPool");
        let o = { storageOrder: e, dilations: r, ...n, cacheKey: "" };
        return { ...o, cacheKey: nb(o) };
      }, ac = (t) => {
        let e = t.format;
        return { format: e, ...ec, cacheKey: e };
      }, sc = (t, e) => {
        cn(t.inputs), t.compute(nc("GlobalMaxPool", t.inputs[0], true, e));
      };
    });
    cc = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      ib = (t, e) => {
        if (t.length < 2 || t.length > 3) throw new Error("DequantizeLinear requires 2 or 3 inputs.");
        if (t.length === 3 && t[1].dims === t[2].dims) throw new Error("x-scale and x-zero-point must have the same shape.");
        if (t.length === 3 && t[0].dataType !== t[2].dataType) throw new Error("x and x-zero-point must have the same data type.");
        if (t[1].dims.length !== 0 && t[1].dims.length !== 1 && t[1].dims.length !== t[0].dims.length) throw new Error("scale input must be a scalar, a 1D tensor, or have the same rank as the input tensor.");
        if (t.length > 2) {
          if (t[0].dataType !== t[2].dataType) throw new Error("x and x-zero-point must have the same data type.");
          if (t[1].dims.length !== t[2].dims.length) throw new Error("scale and zero-point inputs must have the same rank.");
          if (!t[1].dims.map((r, n) => r === t[2].dims[n]).reduce((r, n) => r && n, true)) throw new Error("scale and zero-point inputs must have the same shape.");
        }
        if (e.blockSize > 0) {
          if (t[1].dims.length === 0 || t[1].dims.length === 1 && t[1].dims[0] === 1) throw new Error("blockSize must be set only for block quantization.");
          if (!t[1].dims.map((o, i) => i === e.axis || o === t[0].dims[i]).reduce((o, i) => o && i, true)) throw new Error("For block qunatization, scale input shape to match the input shape except for the axis");
          if (t[1].dims.length !== t[0].dims.length) throw new Error("For block qunatization the scale input rank must be the same as the x rank.");
          let r = t[0].dims[e.axis], n = t[1].dims[e.axis];
          if (e.blockSize < Math.ceil(r / n) || e.blockSize > Math.ceil(r / (n - 1) - 1)) throw new Error("blockSize must be with in the range [ceil(dI / Si), ceil(dI / (Si - 1) - 1)].");
        }
      }, ab = (t, e) => {
        let r = k.normalizeAxis(e.axis, t[0].dims.length), n = t[0].dataType, o = n === 3, i = t[0].dims, s = t[1].dataType, u = k.size(i), d = n === 3 || n === 2, c = d ? [Math.ceil(k.size(t[0].dims) / 4)] : t[0].dims, p = t[1].dims, m = t.length > 2 ? t[2] : void 0, g = m ? d ? [Math.ceil(k.size(m.dims) / 4)] : m.dims : void 0, y = p.length === 0 || p.length === 1 && p[0] === 1, b = y === false && p.length === 1, _ = fe(u), T = y && (!d || _ === 4), x = T ? _ : 1, $ = T && !d ? _ : 1, S = O("input", d ? 12 : n, c.length, $), I = O("scale", s, p.length), E = m ? O("zero_point", d ? 12 : n, g.length) : void 0, A = U("output", s, i.length, x), z = [S, I];
        E && z.push(E);
        let v = [c, p];
        m && v.push(g);
        let R = [{ type: 12, data: u / x }, { type: 12, data: r }, { type: 12, data: e.blockSize }, ...W(...v, i)], N = (F) => {
          let q = [{ name: "output_size", type: "u32" }, { name: "axis", type: "u32" }, { name: "block_size", type: "u32" }];
          return `
      ${F.registerUniforms(q).declareVariables(...z, A)}
      ${F.mainStart()}
          ${F.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let output_indices = ${A.offsetToIndices("global_idx")};

          // Set input x
          ${d ? `
            let input = ${S.getByOffset("global_idx / 4")};
            let x_vec = ${o ? "unpack4xI8(input)" : "unpack4xU8(input)"};
            let x_value = ${x === 1 ? "x_vec[global_idx % 4]" : "x_vec"};` : `let x_value = ${S.getByOffset("global_idx")};`};

          // Set scale input
          ${y ? `let scale_value= ${I.getByOffset("0")}` : b ? `
            let scale_index = ${A.indicesGet("output_indices", "uniforms.axis")};
            let scale_value= ${I.getByOffset("scale_index")};` : `
            var scale_indices: ${I.type.indices} = output_indices;
            let index = ${I.indicesGet("scale_indices", "uniforms.axis")} / uniforms.block_size;
            ${I.indicesSet("scale_indices", "uniforms.axis", "index")};
            let scale_value= ${I.getByIndices("scale_indices")};`};

          // Set zero-point input
          ${E ? y ? d ? `
                let zero_point_input = ${E.getByOffset("0")};
                let zero_point_vec =  ${o ? "unpack4xI8(zero_point_input)" : "unpack4xU8(zero_point_input)"};
                let zero_point_value= zero_point_vec[0]` : `let zero_point_value = ${E.getByOffset("0")}` : b ? d ? `
                let zero_point_index = ${A.indicesGet("output_indices", "uniforms.axis")};
                let zero_point_input = ${E.getByOffset("zero_point_index / 4")};
                let zero_point_vec =  ${o ? "unpack4xI8(zero_point_input)" : "unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_index % 4]` : `
                let zero_point_index = ${A.indicesGet("output_indices", "uniforms.axis")};
                let zero_point_value = ${E.getByOffset("zero_point_index")};` : d ? `
                let zero_point_offset = ${I.indicesToOffset("scale_indices")};
                let zero_point_input = ${E.getByOffset("zero_point_offset / 4")};
                let zero_point_vec = ${o ? "unpack4xI8(zero_point_input)" : "unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_offset % 4];` : `let zero_point_value = ${E.getByIndices("scale_indices")};` : `let zero_point_value = ${d ? o ? "i32" : "u32" : S.type.value}(0);`};
      // Compute and write output
      ${A.setByOffset("global_idx", `${A.type.value}(x_value - zero_point_value) * scale_value`)};
      }`;
        };
        return { name: "DequantizeLinear", shaderCache: { hint: e.cacheKey, inputDependencies: E ? ["rank", "rank", "rank"] : ["rank", "rank"] }, getShaderSource: N, getRunData: () => ({ outputs: [{ dims: i, dataType: s }], dispatchGroup: { x: Math.ceil(u / x / 64), y: 1, z: 1 }, programUniforms: R }) };
      }, dc = (t, e) => {
        ib(t.inputs, e), t.compute(ab(t.inputs, e));
      }, lc = (t) => ee({ axis: t.axis, blockSize: t.blockSize });
    });
    mc = V(() => {
      "use strict";
      Le();
      J();
      oe();
      sb = (t, e, r) => {
        let n = t === e, o = t < e && r < 0, i = t > e && r > 0;
        if (n || o || i) throw new Error("Range these inputs' contents are invalid.");
      }, ub = (t, e, r, n) => {
        let o = Math.abs(Math.ceil((e - t) / r)), i = [o], s = o, u = [{ type: 12, data: s }, { type: n, data: t }, { type: n, data: r }, ...W(i)], d = (c) => {
          let p = U("output", n, i.length), m = p.type.value, g = [{ name: "outputSize", type: "u32" }, { name: "start", type: m }, { name: "delta", type: m }];
          return `
        ${c.registerUniforms(g).declareVariables(p)}
        ${c.mainStart()}
        ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        output[global_idx] = uniforms.start + ${m}(global_idx) * uniforms.delta;
      }`;
        };
        return { name: "Range", shaderCache: { hint: `${n}` }, getShaderSource: d, getRunData: () => ({ outputs: [{ dims: i, dataType: n }], dispatchGroup: { x: Math.ceil(s / 64) }, programUniforms: u }) };
      }, pc = (t) => {
        let e = 0, r = 0, n = 0;
        t.inputs[0].dataType === 6 ? (e = t.inputs[0].getInt32Array()[0], r = t.inputs[1].getInt32Array()[0], n = t.inputs[2].getInt32Array()[0]) : t.inputs[0].dataType === 1 && (e = t.inputs[0].getFloat32Array()[0], r = t.inputs[1].getFloat32Array()[0], n = t.inputs[2].getFloat32Array()[0]), _e.webgpu.validateInputContent && sb(e, r, n), t.compute(ub(e, r, n, t.inputs[0].dataType), { inputs: [] });
      };
    });
    gc = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      db = (t, e, r, n) => {
        if (t !== "none" && n !== "i32" && n !== "u32" && n !== "f32") throw new Error(`Input ${n} is not supported with reduction ${t}.`);
        let o = `{
                var oldValue = 0;
                loop {
                  let newValueF32 =`, i = `;
                  let newValue = bitcast<i32>(newValueF32);
                  let res = atomicCompareExchangeWeak(&${e}, oldValue, newValue);
                  if res.exchanged {
                    break;
                  }
                  oldValue = res.old_value;
                }
              }`;
        switch (t) {
          case "none":
            return `${e}=${r};`;
          case "add":
            return n === "i32" || n === "u32" ? `atomicAdd(&${e}, bitcast<${n}>(${r}));` : `
              ${o}bitcast<${n}>(oldValue) + (${r})${i}`;
          case "max":
            return n === "i32" || n === "u32" ? `atomicMax(&${e}, bitcast<${n}>(${r}));` : `
                ${o}max(bitcast<f32>(oldValue), (${r}))${i}`;
          case "min":
            return n === "i32" || n === "u32" ? `atomicMin(&${e}, bitcast<${n}>(${r}));` : `${o}min(bitcast<${n}>(oldValue), (${r}))${i}`;
          case "mul":
            return `${o}(bitcast<${n}>(oldValue) * (${r}))${i}`;
          default:
            throw new Error(`Reduction ${t} is not supported.`);
        }
      }, lb = (t, e) => {
        let r = t[0].dims, n = t[1].dims, o = r, i = 1, s = Math.ceil(k.sizeToDimension(n, n.length - 1) / i), u = n[n.length - 1], d = k.sizeFromDimension(r, u), c = [{ type: 12, data: s }, { type: 12, data: u }, { type: 12, data: d }, ...W(t[1].dims, t[2].dims, o)], p = (m) => {
          let g = O("indices", t[1].dataType, t[1].dims.length), y = O("updates", t[2].dataType, t[2].dims.length, i), b = e.reduction !== "none" && e.reduction !== "" ? Ws("output", t[0].dataType, o.length) : U("output", t[0].dataType, o.length, i);
          return `
      ${m.registerUniform("output_size", "u32").registerUniform("last_index_dimension", "u32").registerUniform("num_updates_elements", "u32").declareVariables(g, y, b)}
      ${m.mainStart()}
        ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
  var data_offset = 0u;
  let indices_start = uniforms.last_index_dimension * global_idx;
  let indices_end = indices_start + uniforms.last_index_dimension;
  for (var i = indices_start; i < indices_end; i++) {
    var index = i32(indices[i].x);
    ${t[0].dims.length === 1 ? `
    let element_count_dim = uniforms.output_strides;
    let dim_value = uniforms.output_shape;` : `
    let element_count_dim = uniforms.output_strides[i - indices_start];
    let dim_value = uniforms.output_shape[i - indices_start];`}
    if (index >= 0) {
      if (index >= i32(dim_value)) {
        index = i32(dim_value - 1);
      }
    } else {
      if (index < -i32(dim_value)) {
        index = 0;
      } else {
        index += i32(dim_value);
      }
    }
    data_offset += u32((u32(index) * element_count_dim));
  }

  for (var i = 0u; i < uniforms.num_updates_elements; i++) {
    let value = updates[uniforms.num_updates_elements * global_idx + i];
    ${db(e.reduction, "output[data_offset + i]", "value", b.type.value)}
  }

      }`;
        };
        return { name: "ScatterND", shaderCache: { hint: `${e.cacheKey}_${e.reduction}`, inputDependencies: ["rank", "rank"] }, getRunData: () => ({ outputs: [{ dims: o, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(s / 64) }, programUniforms: c }), getShaderSource: p };
      }, fc = (t) => ee({ reduction: t.reduction }), hc = (t, e) => {
        t.compute(lb(t.inputs, e), { inputs: [t.inputs[1], t.inputs[2]], outputs: [] });
      };
    });
    vc = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      cb = (t, e) => {
        if (t.every((r) => r > 0 || (() => {
          throw new Error("Resize requires scales input values to be positive");
        })), t.length > 0) {
          if (e.mode === "linear") {
            if (!(t.length === 2 || t.length === 3 || t.length === 4 && t[0] === 1 && t[1] === 1 || t.length === 4 && t[0] === 1 && t[3] === 1 || t.length === 5 && t[0] === 1 && t[1] === 1)) throw new Error(`For linear mode, Resize requires scales to be 2D, 3D, 4D with either two outermost or one innermost and
            one outermost scale values equal to 1, or 5D with two outermost scale values equal to 1`);
          } else if (e.mode === "cubic" && !(t.length === 2 || t.length === 4 && t[0] === 1 && t[1] === 1 || t.length === 4 && t[0] === 1 && t[3] === 1)) throw new Error("Resize requires scales input size to be 2 or 4 for cubic mode");
        }
      }, pb = (t, e, r) => {
        e.every((o) => o >= 0 && o < r || (() => {
          throw new Error("Resize requires axes input values to be positive and less than rank");
        }));
        let n = new Array(r).fill(1);
        return e.forEach((o, i) => n[o] = t[i]), n;
      }, mb = (t, e, r, n, o, i) => {
        let [s, u, d] = r > 10 ? [1, 2, 3] : [-1, t.length > 1 ? 1 : -1, -1], c = t[0].dims.length;
        if (s > 0 && t.length > s && t[s].dims.length > 0) t[s].getFloat32Array().forEach((p) => i.push(p));
        else if (e.coordinateTransformMode === "tf_crop_and_resize") throw new Error("Resize requires RoI input to be specified when coordinateTransformMode is tfCropAndResize");
        if (u > 0 && t.length > u && t[u].dims.length === 1 && t[u].dims[0] > 0) {
          if (t[u].getFloat32Array().forEach((p) => n.push(p)), n.length !== 0 && n.length !== c && r >= 18 && n.length !== e.axes.length) throw new Error("Resize requires scales input size to be same as input rank or axes size for opset 18 and up");
          cb(n, e), e.axes.length > 0 && pb(n, e.axes, c).forEach((p, m) => n[m] = p);
        }
        if (d > 0 && t.length > d && t[d].dims.length === 1 && t[d].dims[0] > 0 && (t[d].getBigInt64Array().forEach((p) => o.push(Number(p))), o.length !== 0 && o.length !== c && r >= 18 && o.length !== e.axes.length)) throw new Error("Resize requires sizes input size to be same as input rank or axes size for opset 18 and up");
        if (e.axes.length > 0) {
          if (n.length !== 0 && n.length !== e.axes.length) throw new Error('Resize requires "scales" input size to be of axes rank when axes attributes is specified');
          if (o.length !== 0 && o.length !== e.axes.length) throw new Error('Resize requires "sizes" input size to be of rank axes rank when axes attributes is specified');
        }
        if (typeof n < "u" && typeof o < "u" && n.length > 0 && o.length > c) throw new Error("Resize requires only of scales or sizes to be specified");
      }, bc = (t, e, r, n) => `
  // The whole part and the fractional part are calculated separately due to inaccuracy of floating
  // point division. As an example, f32(21) / f32(7) may evaluate to 2.99... instead of 3, causing an
  // offset-by-one error later in floor().
  let big = (${t}) * (${e});
  let whole = ${n}(big / (${r}));
  let fract = ${n}(big % (${r})) / ${n}(${r});
  return whole + fract;
`, fb = (t, e) => `fn getOriginalCoordinateFromResizedCoordinate(xResized: u32, xScale: f32, lengthResized: u32,
     lengthOriginal: u32, roiStart: f32, roiEnd: f32) -> ${e} { ` + (() => {
        switch (t) {
          case "asymmetric":
            return `
          if (xScale < 1.0 || floor(xScale) != xScale) {
            return ${e}(xResized) / ${e}(xScale);
          } else {
            ${bc("xResized", "lengthOriginal", "lengthResized", e)}
          }
        `;
          case "pytorch_half_pixel":
            return `if (lengthResized > 1) {
                    return (${e}(xResized) + 0.5) / ${e}(xScale) - 0.5;
                  } else {
                    return 0.0;
                  }`;
          case "tf_half_pixel_for_nn":
            return `return (${e}(xResized) + 0.5) / ${e}(xScale);`;
          case "align_corners":
            return `if (lengthResized == 1) {
                    return 0.0;
                  } else {
                    ${bc("xResized", "lengthOriginal - 1", "lengthResized - 1", e)}
                  }`;
          case "tf_crop_and_resize":
            return `if (lengthResized > 1) {
                    return ${e}(roiStart) * ${e}(lengthOriginal - 1) +
                        (${e}(xResized) * ${e}(roiEnd - roiStart) * ${e}(lengthOriginal - 1)) /
                        ${e}(lengthResized - 1);
                  } else {
                    return 0.5 * ${e}(roiStart + roiEnd) * ${e}(lengthOriginal - 1);
                  }`;
          case "half_pixel_symmetric":
            return `const outputWidth = ${e}xScale * ${e}(lengthResized);
                  const adjustment = ${e}(lengthResized) / outputWidth;
                  const center = ${e}(lengthOriginal) / 2;
                  const offset = center * (1 - adjustment);
                  return offset + ((${e}(xResized) + 0.5) / ${e}(xScale)) - 0.5;`;
          case "half_pixel":
            return `return ((${e}(xResized) + 0.5) / ${e}(xScale)) - 0.5;`;
          default:
            throw new Error(`Coordinate transform mode ${t} is not supported`);
        }
      })() + "}", hb = (t, e, r) => `fn getNearestPixelFromOriginal(xOriginal: ${r}, isDownSample: bool) -> ${r} {` + (() => {
        switch (t) {
          case "round_prefer_ceil":
            return "if (fract(xOriginal) == 0.5) {             return ceil(xOriginal);           } else {             return round(xOriginal);           }";
          case "floor":
            return "return floor(xOriginal);";
          case "ceil":
            return "return ceil(xOriginal);";
          case "round_prefer_floor":
            return "if (fract(xOriginal) == 0.5) {                     return floor(xOriginal);                   } else {                     return round(xOriginal);                   }";
          case "simple":
          default:
            if (e < 11) return "if (isDownSample)                     {                       return ceil(xOriginal);                     } else {                       return xOriginal;                     }";
            throw new Error(`Nearest mode ${t} is not supported`);
        }
      })() + "}", gb = (t, e, r) => {
        let n = new Array(r).fill(0).concat(new Array(r).fill(1)), o = t.length === 0 ? n : t.slice();
        return e.length > 0 ? (e.forEach((i, s) => {
          n[i] = o[s], n[s + r] = o[e.length + s];
        }), n) : o;
      }, bb = (t, e, r, n) => {
        let o = [];
        if (r.length > 0) if (n.length > 0) {
          if (t.forEach((i) => o.push(i)), Math.max(...n) > t.length) throw new Error("axes is out of bound");
          n.forEach((i, s) => o[i] = r[s]);
        } else r.forEach((i) => o.push(i));
        else {
          if (e.length === 0) throw new Error("Resize requires either scales or sizes.");
          o = t.map((i, s) => Math.round(i * e[s]));
        }
        return o;
      }, yb = (t, e, r) => {
        let n = (() => {
          switch (r.keepAspectRatioPolicy) {
            case "not_larger":
              return r.axes.length > 0 ? Math.min(...r.axes.map((i) => e[i]), Number.MAX_VALUE) : Math.min(...e, Number.MAX_VALUE);
            case "not_smaller":
              return r.axes.length > 0 ? Math.max(...r.axes.map((i) => e[i]), Number.MIN_VALUE) : Math.max(...e, Number.MIN_VALUE);
            default:
              throw new Error(`Keep aspect ratio policy ${r.keepAspectRatioPolicy} is not supported`);
          }
        })();
        e.fill(1, 0, e.length);
        let o = t.slice();
        return r.axes.length > 0 ? (r.axes.forEach((i) => e[i] = n), r.axes.forEach((i) => o[i] = Math.round(t[i] * e[i]))) : (e.fill(n, 0, e.length), o.forEach((i, s) => o[s] = Math.round(i * e[s]))), o;
      }, _b = (t, e, r, n, o) => `
    fn calculateOriginalIndicesFromOutputIndices(output_indices: ${t.type.indices}) -> array<${t.type.value}, ${r.length}> {
      var original_indices: array<${t.type.value}, ${r.length}>;
      for (var i:u32 = 0; i < ${r.length}; i++) {
        var output_index = ${t.indicesGet("output_indices", "i")};
        var scale = ${j("uniforms.scales", "i", n)};
        var roi_low = ${j("uniforms.roi", "i", o)};
        var roi_hi = ${j("uniforms.roi", `i + ${e.length}`, o)};
        if (scale == 1.0) {
          original_indices[i] = ${t.type.value}(output_index);
        } else {
          var input_shape_i = ${j("uniforms.input_shape", "i", e.length)};
          var output_shape_i = ${j("uniforms.output_shape", "i", r.length)};
          original_indices[i] = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                           input_shape_i, roi_low, roi_hi);
        }
      }
      return original_indices;
    }`, wb = (t, e, r, n, o, i, s) => `
    fn calculateInputIndicesFromOutputIndices(output_indices: ${e.type.indices}) -> ${t.type.indices} {
      var input_indices: ${t.type.indices};
      for (var i:u32 = 0; i < ${n.length}; i++) {
        var output_index = ${e.indicesGet("output_indices", "i")};
        var input_index: u32;
        var scale = ${j("uniforms.scales", "i", o)};
        if (scale == 1.0) {
          input_index = output_index;
        } else {
          var roi_low = ${j("uniforms.roi", "i", i)};
          var roi_hi = ${j("uniforms.roi", `i + ${r.length}`, i)};
          var input_shape_i = ${j("uniforms.input_shape", "i", r.length)};
          var output_shape_i = ${j("uniforms.output_shape", "i", n.length)};
          var original_idx = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                        input_shape_i, roi_low, roi_hi);
          if (!${s} || (original_idx >= 0 && original_idx < ${e.type.value}(input_shape_i))) {
            if (original_idx < 0) {
              input_index = 0;
            } else if (original_idx > ${e.type.value}(input_shape_i - 1)) {
              input_index = input_shape_i - 1;
            } else {
              input_index = u32(getNearestPixelFromOriginal(original_idx, scale < 1));
            }
          } else {
            input_index = u32(original_idx);
          }
        }
        ${t.indicesSet("input_indices", "i", "input_index")}
      }
      return input_indices;
    }`, vb = (t, e) => `
    fn checkInputIndices(input_indices: ${t.type.indices}) -> bool {
      for (var i:u32 = 0; i < ${e.length}; i++) {
        var input_index = ${t.indicesGet("input_indices", "i")};
        if (input_index < 0 || input_index >= ${j("uniforms.input_shape", "i", e.length)}) {
          return false;
        }
      }
      return true;
    }`, yc = (t, e, r, n) => t.rank > n ? `
    ${t.indicesSet("input_indices", e, "channel")};
    ${t.indicesSet("input_indices", r, "batch")};
` : "", $b = (t, e, r, n, o) => {
        let [s, u, d, c] = r.length === 2 ? [-1, 0, 1, -1] : [0, 2, 3, 1], p = t.type.value;
        return `
    fn getInputValue(batch: u32, channel: u32, row: u32, col: u32) -> ${p} {
      var input_indices: ${t.type.indices};
      ${t.indicesSet("input_indices", u, `max(0, min(row, ${r[u]} - 1))`)};
      ${t.indicesSet("input_indices", d, `max(0, min(col, ${r[d]} - 1))`)};
      ${yc(t, c, s, 2)}
      return ${t.getByIndices("input_indices")};
    }

    fn bilinearInterpolation(output_indices: ${e.type.indices}) -> ${p} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var row:${p} = originalIndices[${u}];
      var col:${p} = originalIndices[${d}];
      ${n ? `if (row < 0 || row > (${r[u]} - 1) || col < 0 || col > (${r[d]} - 1)) {
        return ${o};
      }` : ""};
      row = max(0, min(row, ${r[u]} - 1));
      col = max(0, min(col, ${r[d]} - 1));
      var row1: u32 = u32(row);
      var col1: u32 = u32(col);
      var row2: u32 = u32(row + 1);
      var col2: u32 = u32(col + 1);
      var channel: u32 = ${r.length > 2 ? `u32(originalIndices[${c}])` : "0"};
      var batch: u32 =  ${r.length > 2 ? `u32(originalIndices[${s}])` : "0"};
      var x11: ${p} = getInputValue(batch, channel, row1, col1);
      var x12: ${p} = getInputValue(batch, channel, row1, col2);
      var x21: ${p} = getInputValue(batch, channel, row2, col1);
      var x22: ${p} = getInputValue(batch, channel, row2, col2);
      var dx1: ${p} = abs(row - ${p}(row1));
      var dx2: ${p} = abs(${p}(row2) - row);
      var dy1: ${p} = abs(col - ${p}(col1));
      var dy2: ${p} = abs(${p}(col2) - col);
      if (row1 == row2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (col1 == col2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      return (x11 * dx2 * dy2 + x12 * dx2 * dy1 + x21 * dx1 * dy2 + x22 * dx1 * dy1);
    }`;
      }, xb = (t, e, r, n, o, i, s, u, d, c) => {
        let p = r.length === 2, m = true, [g, y] = p ? [0, 1] : m ? [2, 3] : [1, 2], b = t.type.value, _ = (T) => {
          let x = T === g ? "row" : "col";
          return `
      fn ${x}CubicInterpolation(input_indices: ${t.type.indices}, output_indices: ${e.type.indices}) -> ${b} {
        var output_index = ${e.indicesGet("output_indices", T)};
        var originalIdx: ${b} = getOriginalCoordinateFromResizedCoordinate(output_index, ${o[T]},
        ${n[T]}, ${r[T]}, ${i[T]}, ${i[T]} + ${r.length});
        var fractOriginalIdx: ${b} = originalIdx - floor(originalIdx);
        var coefs = getCubicInterpolationCoefs(fractOriginalIdx);

        if (${u} && (originalIdx < 0 || originalIdx > (${r[T]} - 1))) {
          return ${d};
        }
        var data: array<${b}, 4> = array<${b}, 4>(0.0, 0.0, 0.0, 0.0);
        for (var i: i32 = -1; i < 3; i++) {
          var ${x}: ${b} = originalIdx + ${b}(i);
          if (${x} < 0 || ${x} >= ${r[T]}) {
            ${c ? `coefs[i + 1] = 0.0;
                        continue;` : u ? `return ${d};` : `${x} = max(0, min(${x}, ${r[T]} - 1));`};
          }
        var input_indices_copy: ${t.type.indices} = input_indices;
          ${t.indicesSet("input_indices_copy", T, `u32(${x})`)};
          data[i + 1] = ${T === g ? t.getByIndices("input_indices_copy") : "rowCubicInterpolation(input_indices_copy, output_indices)"};
        }
        return cubicInterpolation1D(data, coefs);
      }`;
        };
        return `
    ${_(g)};
    ${_(y)};
  fn getCubicInterpolationCoefs(s: ${b}) -> array<${b}, 4> {
    var absS = abs(s);
    var coeffs: array<${b}, 4> = array<${b}, 4>(0.0, 0.0, 0.0, 0.0);
    var oneMinusAbsS: ${b} = 1.0 - absS;
    var twoMinusAbsS: ${b} = 2.0 - absS;
    var onePlusAbsS: ${b} = 1.0 + absS;
    coeffs[0] = ((${s} * onePlusAbsS - 5 * ${s}) * onePlusAbsS + 8 * ${s}) * onePlusAbsS - 4 * ${s};
    coeffs[1] = ((${s} + 2) * absS - (${s} + 3)) * absS * absS + 1;
    coeffs[2] = ((${s} + 2) * oneMinusAbsS - (${s} + 3)) * oneMinusAbsS * oneMinusAbsS + 1;
    coeffs[3] = ((${s} * twoMinusAbsS - 5 * ${s}) * twoMinusAbsS + 8 * ${s}) * twoMinusAbsS - 4 * ${s};
    return coeffs;
  }

  fn cubicInterpolation1D(x: array<${b}, 4>, coefs: array<${b}, 4>) -> ${b} {
    var coefsSum: ${b} = coefs[0] + coefs[1] + coefs[2] + coefs[3];
    return (x[0] * coefs[0] + x[1] * coefs[1]+ x[2] * coefs[2]+ x[3] * coefs[3]) / coefsSum;
  }

  fn bicubicInterpolation(output_indices: ${e.type.indices}) -> ${b} {
    var input_indices: ${t.type.indices} = output_indices;
    return colCubicInterpolation(input_indices, output_indices);
  }
    `;
      }, Sb = (t, e, r, n, o) => {
        let [s, u, d, c, p] = r.length === 3 ? [-1, 0, 1, 2, -1] : [0, 2, 3, 4, 1], m = t.type.value;
        return `
    fn getInputValue(batch: u32, channel: u32, depth:u32, height: u32, width: u32) -> ${m} {
      var input_indices: ${t.type.indices};
      ${t.indicesSet("input_indices", u, `max(0, min(depth, ${r[u]} - 1))`)};
      ${t.indicesSet("input_indices", d, `max(0, min(height, ${r[d]} - 1))`)};
      ${t.indicesSet("input_indices", c, `max(0, min(width, ${r[c]} - 1))`)};
      ${yc(t, p, s, 3)}
      return ${t.getByIndices("input_indices")};
    }

    fn trilinearInterpolation(output_indices: ${e.type.indices}) -> ${m} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var depth:${m} = originalIndices[${u}];
      var height:${m} = originalIndices[${d}];
      var width:${m} = originalIndices[${c}];
      ${n ? `if (depth < 0 || depth > (${r[u]} - 1) || height < 0 || height > (${r[d]} - 1) || width < 0 || (width > ${r[c]} - 1)) {
      return ${o};
        }` : ""};

    depth = max(0, min(depth, ${r[u]} - 1));
      height = max(0, min(height, ${r[d]} - 1));
      width = max(0, min(width, ${r[c]} - 1));
      var depth1: u32 = u32(depth);
      var height1: u32 = u32(height);
      var width1: u32 = u32(width);
      var depth2: u32 = u32(depth + 1);
      var height2: u32 = u32(height + 1);
      var width2: u32 = u32(width + 1);
      var channel: u32 = ${r.length > 3 ? `u32(originalIndices[${p}])` : "0"};
      var batch: u32 =  ${r.length > 3 ? `u32(originalIndices[${s}])` : "0"};

      var x111: ${m} = getInputValue(batch, channel, depth1, height1, width1);
      var x112: ${m} = getInputValue(batch, channel, depth1, height1, width2);
      var x121: ${m} = getInputValue(batch, channel, depth1, height2, width1);
      var x122: ${m} = getInputValue(batch, channel, depth1, height2, width2);
      var x211: ${m} = getInputValue(batch, channel, depth2, height1, width1);
      var x212: ${m} = getInputValue(batch, channel, depth2, height1, width2);
      var x221: ${m} = getInputValue(batch, channel, depth2, height2, width1);
      var x222: ${m} = getInputValue(batch, channel, depth2, height2, width2);
      var dx1: ${m} = abs(depth - ${m}(depth1));
      var dx2: ${m} = abs(${m}(depth2) - depth);
      var dy1: ${m} = abs(height - ${m}(height1));
      var dy2: ${m} = abs(${m}(height2) - height);
      var dz1: ${m} = abs(width - ${m}(width1));
      var dz2: ${m} = abs(${m}(width2) - width);
      if (depth1 == depth2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (height1 == height2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      if (width1 == width2) {
        dz1 = 0.5;
        dz2 = 0.5;
      }
      return (x111 * dx2 * dy2 * dz2 + x112 * dx2 * dy2 * dz1 + x121 * dx2 * dy1 *dz2 + x122 * dx2 * dy1 * dz1 +
              x211 * dx1 * dy2 * dz2 + x212 * dx1 * dy2 * dz1 + x221 * dx1 * dy1 *dz2 + x222 * dx1 * dy1 * dz1);
    }`;
      }, Tb = (t, e, r, n, o, i) => {
        let s = t.dims, u = gb(i, e.axes, s.length), d = bb(s, n, o, e.axes), c = n.slice();
        n.length === 0 && (c = s.map(($, S) => $ === 0 ? 1 : d[S] / $), e.keepAspectRatioPolicy !== "stretch" && (d = yb(s, c, e)));
        let p = U("output", t.dataType, d.length), m = O("input", t.dataType, s.length), g = k.size(d), y = s.length === d.length && s.every(($, S) => $ === d[S]), b = e.coordinateTransformMode === "tf_crop_and_resize", _ = e.extrapolationValue, T = m.type.value, x = ($) => `
      ${y ? "" : `
      ${fb(e.coordinateTransformMode, T)};
      ${(() => {
          switch (e.mode) {
            case "nearest":
              return `
              ${vb(m, s)};
              ${hb(e.nearestMode, r, T)};
              ${wb(m, p, s, d, c.length, u.length, b)};
              `;
            case "linear":
              return `
              ${_b(p, s, d, c.length, u.length)};
              ${(() => {
                if (s.length === 2 || s.length === 4) return `${$b(m, p, s, b, _)}`;
                if (s.length === 3 || s.length === 5) return `${Sb(m, p, s, b, _)}`;
                throw Error("Linear mode only supports input dims 2, 3, 4 and 5 are supported in linear mode.");
              })()};
            `;
            case "cubic":
              return `
            ${(() => {
                if (s.length === 2 || s.length === 4) return `${xb(m, p, s, d, c, u, e.cubicCoeffA, b, e.extrapolationValue, e.excludeOutside)}`;
                throw Error("Cubic mode only supports input dims 2 and 4 are supported in linear mode.");
              })()};
            `;
            default:
              throw Error("Invalid resize mode");
          }
        })()};
      `}
      ${$.registerUniform("output_size", "u32").registerUniform("scales", "f32", c.length).registerUniform("roi", "f32", u.length).declareVariables(m, p)}
      ${$.mainStart()}
        ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
        ${y ? "output[global_idx] = input[global_idx];" : `
        let output_indices = ${p.offsetToIndices("global_idx")};
        var input_indices: ${m.type.indices};
        ${(() => {
          switch (e.mode) {
            case "nearest":
              return `input_indices = calculateInputIndicesFromOutputIndices(output_indices);
                if (checkInputIndices(input_indices)) {
                  output[global_idx] = ${m.getByIndices("input_indices")};
                } else {
                  output[global_idx] = ${e.extrapolationValue};
                }`;
            case "linear":
              return `output[global_idx] = ${s.length === 2 || s.length === 4 ? "bilinearInterpolation" : "trilinearInterpolation"}(output_indices);`;
            case "cubic":
              return "output[global_idx] = bicubicInterpolation(output_indices);";
            default:
              throw Error(`Unsupported resize mode: ${e.mode}`);
          }
        })()};
`}
      }`;
        return { name: "Resize", shaderCache: { hint: `${e.cacheKey}|${r}|${c.length > 0 ? e.mode === "cubic" ? c : c.length : ""}|${o.length > 0 ? o : ""}|${u.length > 0 ? u : ""}|${y}|${e.mode === "nearest" ? s.length : s}`, inputDependencies: ["rank"] }, getShaderSource: x, getRunData: () => ({ outputs: [{ dims: d, dataType: t.dataType }], dispatchGroup: { x: Math.ceil(g / 64) }, programUniforms: [{ type: 12, data: g }, { type: 1, data: c }, { type: 1, data: u }, ...W(s, d)] }) };
      }, Ib = (t) => {
        let e = t.customDataBuffer;
        return new Uint32Array(e.buffer, e.byteOffset, 1)[0];
      }, _c = (t, e) => {
        let r = [], n = [], o = [], i = Ib(t);
        if (e.antialias !== 0) throw Error("Only default value (0) for Antialias attribute is supported");
        mb(t.inputs, e, i, r, n, o), t.compute(Tb(t.inputs[0], e, i, r, n, o), { inputs: [0] });
      }, wc = (t) => {
        let e = t.antialias, r = t.axes, n = t.coordinateTransformMode, o = t.cubicCoeffA, i = t.excludeOutside !== 0, s = t.extrapolationValue, u = t.keepAspectRatioPolicy, d = t.mode, c = t.nearestMode === "" ? "simple" : t.nearestMode;
        return ee({ antialias: e, axes: r, coordinateTransformMode: n, cubicCoeffA: o, excludeOutside: i, extrapolationValue: s, keepAspectRatioPolicy: u, mode: d, nearestMode: c });
      };
    });
    xc = V(() => {
      "use strict";
      J();
      re();
      oe();
      Cb = (t) => {
        if (!t || t.length < 3) throw new Error("layerNorm requires at least 3 inputs.");
        let e = t[0], r = t[1], n = t[2];
        if (e.dataType !== r.dataType || e.dataType !== n.dataType) throw new Error("All inputs must have the same data type");
        if (e.dims.length !== 3 && e.dims.length !== 2) throw new Error("Input must be 2D or 3D");
        if (r.dims.length !== 3 && r.dims.length !== 2) throw new Error("Skip must be 2D or 3D");
        let o = e.dims[e.dims.length - 1], i = e.dims[e.dims.length - 2];
        if (r.dims[r.dims.length - 1] !== o) throw new Error("Skip must have the same hidden size as input");
        if (r.dims[r.dims.length - 2] !== i) throw new Error("Skip must have the same sequence length as input");
        if (n.dims.length !== 1) throw new Error("Gamma must be 1D");
        if (n.dims[n.dims.length - 1] !== o) throw new Error("Gamma must have the same hidden size as input");
        if (t.length > 3) {
          let s = t[3];
          if (s.dims.length !== 1) throw new Error("Beta must be 1D");
          if (s.dims[s.dims.length - 1] !== o) throw new Error("Beta must have the same hidden size as input");
        }
        if (t.length > 4) {
          let s = t[4];
          if (s.dims.length !== 1) throw new Error("Bias must be 1D");
          if (s.dims[s.dims.length - 1] !== o) throw new Error("Bias must have the same hidden size as input");
        }
      }, Ab = (t, e, r, n) => {
        let o = e.simplified, i = t[0].dims, s = k.size(i), u = i, d = s, c = i.slice(-1)[0], p = n ? i.slice(0, -1).concat(1) : [], m = !o && t.length > 3, g = t.length > 4, y = n && r > 1, b = n && r > 2, _ = r > 3, T = 64, x = fe(c), $ = [{ type: 12, data: d }, { type: 12, data: x }, { type: 12, data: c }, { type: 1, data: e.epsilon }], S = (E) => {
          let A = [{ name: "output_size", type: "u32" }, { name: "components", type: "u32" }, { name: "hidden_size", type: "u32" }, { name: "epsilon", type: "f32" }], z = [O("x", t[0].dataType, t[0].dims, x), O("skip", t[1].dataType, t[1].dims, x), O("gamma", t[2].dataType, t[2].dims, x)];
          m && z.push(O("beta", t[3].dataType, t[3].dims, x)), g && z.push(O("bias", t[4].dataType, t[4].dims, x)), z.push(U("output", t[0].dataType, u, x)), y && z.push(U("mean_output", 1, p)), b && z.push(U("inv_std_output", 1, p)), _ && z.push(U("input_skip_bias_sum", t[0].dataType, u, x));
          let v = we(t[0].dataType), R = we(1, x);
          return `

      ${E.registerUniforms(A).declareVariables(...z)}
      var<workgroup> sum_shared : array<${R}, ${T}>;
      var<workgroup> sum_squared_shared : array<${R}, ${T}>;

      ${E.mainStart([T, 1, 1])}
        let ix = local_id.x;
        let iy = global_id.x / ${T};

        let hidden_size_vectorized: u32 = uniforms.hidden_size / uniforms.components;
        var stride = hidden_size_vectorized / ${T};
        let offset = ix * stride + iy * hidden_size_vectorized;
        let offset1d = stride * ix;
        if (ix == ${T - 1}) {
          stride = hidden_size_vectorized - stride * ix;
        }
        for (var i: u32 = 0; i < stride; i++) {
          let skip_value = skip[offset + i];
          let bias_value = ${g ? "bias[offset1d + i]" : v + "(0.0)"};
          let input_value = x[offset + i];
          let value = input_value + skip_value + bias_value;
          ${_ ? "input_skip_bias_sum[offset + i] = value;" : ""}
          output[offset + i] = value;
          let f32_value = ${Dt(v, x, "value")};
          sum_shared[ix] += f32_value;
          sum_squared_shared[ix] += f32_value * f32_value;
        }
        workgroupBarrier();

        var reduce_size : u32 = ${T};
        for (var curr_size = reduce_size >> 1;  curr_size > 0; curr_size = reduce_size >> 1) {
          reduce_size = curr_size + (reduce_size & 1);
          if (ix < curr_size) {
            sum_shared[ix] += sum_shared[ix + reduce_size];
            sum_squared_shared[ix] += sum_squared_shared[ix + reduce_size];
          }
          workgroupBarrier();
        }

        let sum = sum_shared[0];
        let square_sum = sum_squared_shared[0];
        let mean = ${Ze("sum", x)} / f32(uniforms.hidden_size);
        let inv_std_dev = inverseSqrt(${Ze("square_sum", x)} / f32(uniforms.hidden_size) ${o ? "" : "- mean * mean"} + uniforms.epsilon);
        ${y ? "mean_output[global_idx] = mean;" : ""}
        ${b ? "inv_std_output[global_idx] = inv_std_dev;" : ""}

        for (var i: u32 = 0; i < stride; i++) {
          output[offset + i] = (output[offset + i] ${o ? "" : `- ${v}(mean)`}) *
            ${v}(inv_std_dev) * gamma[offset1d + i]
            ${m ? "+ beta[offset1d + i]" : ""};
        }
      }`;
        }, I = [{ dims: u, dataType: t[0].dataType }];
        return r > 1 && I.push({ dims: p, dataType: 1 }), r > 2 && I.push({ dims: p, dataType: 1 }), r > 3 && I.push({ dims: i, dataType: t[0].dataType }), { name: "SkipLayerNormalization", shaderCache: { hint: `${x};${y};${b};${_}`, inputDependencies: t.map((E, A) => "type") }, getShaderSource: S, getRunData: () => ({ outputs: I, dispatchGroup: { x: Math.ceil(d / c) }, programUniforms: $ }) };
      }, $c = (t, e) => {
        Cb(t.inputs);
        let n = [0];
        t.outputCount > 1 && n.push(-3), t.outputCount > 2 && n.push(-3), t.outputCount > 3 && n.push(3), t.compute(Ab(t.inputs, e, t.outputCount, false), { outputs: n });
      };
    });
    Cc = V(() => {
      "use strict";
      J();
      re();
      Ce();
      oe();
      Eb = (t, e) => {
        if (!t || t.length < 1) throw new Error("too few inputs");
        if (e.axes.length !== 0) {
          if (e.axes.length !== e.starts.length || e.axes.length !== e.ends.length) throw new Error("axes, starts and ends must have the same length");
        } else if (e.starts.length !== e.ends.length) throw new Error("starts and ends must have the same length");
        t.slice(1).forEach((r, n) => {
          if (t[n + 1].dataType !== 6 && t[n + 1].dataType !== 7) throw new Error(`Input ${n} must be an array of int32 or int64`);
        });
      }, pn = (t, e) => {
        let r = [];
        if (t.length > e) if (t[e].dataType === 7) t[e].getBigInt64Array().forEach((n) => r.push(Number(n)));
        else if (t[e].dataType === 6) t[e].getInt32Array().forEach((n) => r.push(Number(n)));
        else throw new Error(`Input ${e} must be an array of int32 or int64`);
        return r;
      }, kb = (t, e) => {
        if (t.length > 1) {
          let r = pn(t, 1), n = pn(t, 2), o = pn(t, 3);
          return o.length === 0 && (o = [...Array(t[0].dims.length).keys()]), ee({ starts: r, ends: n, axes: o });
        } else return e;
      }, Sc = (t, e, r, n, o) => {
        let i = t;
        return t < 0 && (i += r[n[e]]), o[e] < 0 ? Math.max(0, Math.min(i, r[n[e]] - 1)) : Math.max(0, Math.min(i, r[n[e]]));
      }, Pb = (t, e, r) => `fn calculateInputIndices(output_indices: ${e.type.indices}) -> ${t.type.indices} {
          var input_indices: ${t.type.indices};
          var carry = 0u;
          for (var i = ${r.length - 1}; i >= 0; i--) {
            let input_shape_i = ${j("uniforms.input_shape", "i", r.length)};
            let steps_i = ${j("uniforms.steps", "i", r.length)};
            let signs_i = ${j("uniforms.signs", "i", r.length)};
            let starts_i = ${j("uniforms.starts", "i", r.length)};
            var output_index = ${e.indicesGet("output_indices", "i")};
            var input_index = output_index * steps_i + starts_i + carry;
            carry = input_index / input_shape_i;
            input_index = input_index % input_shape_i;
            if (signs_i < 0) {
              input_index = input_shape_i - input_index - 1u + starts_i;
            }
            ${t.indicesSet("input_indices", "i", "input_index")};
          }
          return input_indices;
      }`, Ob = (t, e) => {
        let r = t[0].dims, n = k.size(r), o = e.axes.length > 0 ? k.normalizeAxes(e.axes, r.length) : [...Array(r.length).keys()], i = pn(t, 4);
        i.forEach((x) => x !== 0 || (() => {
          throw new Error("step cannot be 0");
        })), i.length === 0 && (i = Array(o.length).fill(1));
        let s = e.starts.map((x, $) => Sc(x, $, r, o, i)), u = e.ends.map((x, $) => Sc(x, $, r, o, i));
        if (o.length !== s.length || o.length !== u.length) throw new Error("start, ends and axes should have the same number of elements");
        if (o.length !== r.length) for (let x = 0; x < r.length; ++x) o.includes(x) || (s.splice(x, 0, 0), u.splice(x, 0, r[x]), i.splice(x, 0, 1));
        let d = i.map((x) => Math.sign(x));
        i.forEach((x, $, S) => {
          if (x < 0) {
            let I = (u[$] - s[$]) / x, E = s[$], A = E + I * i[$];
            s[$] = A, u[$] = E, S[$] = -x;
          }
        });
        let c = r.slice(0);
        o.forEach((x, $) => {
          c[x] = Math.ceil((u[x] - s[x]) / i[x]);
        });
        let p = { dims: c, dataType: t[0].dataType }, m = U("output", t[0].dataType, c.length), g = O("input", t[0].dataType, t[0].dims.length), y = k.size(c), b = [{ name: "outputSize", type: "u32" }, { name: "starts", type: "u32", length: s.length }, { name: "signs", type: "i32", length: d.length }, { name: "steps", type: "u32", length: i.length }], _ = [{ type: 12, data: y }, { type: 12, data: s }, { type: 6, data: d }, { type: 12, data: i }, ...W(t[0].dims, c)], T = (x) => `
      ${x.registerUniforms(b).declareVariables(g, m)}
        ${Pb(g, m, r)}
        ${x.mainStart()}
          ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
          let output_indices = ${m.offsetToIndices("global_idx")};
          let input_indices = calculateInputIndices(output_indices);
          ${m.setByOffset("global_idx", g.getByIndices("input_indices"))}
      }`;
        return { name: "Slice", shaderCache: { hint: `${d.length}_${s.length}_${i.length}`, inputDependencies: ["rank"] }, getShaderSource: T, getRunData: () => ({ outputs: [p], dispatchGroup: { x: Math.ceil(n / 64) }, programUniforms: _ }) };
      }, Tc = (t, e) => {
        Eb(t.inputs, e);
        let r = kb(t.inputs, e);
        t.compute(Ob(t.inputs, r), { inputs: [0] });
      }, Ic = (t) => {
        let e = t.starts, r = t.ends, n = t.axes;
        return ee({ starts: e, ends: r, axes: n });
      };
    });
    kc = V(() => {
      "use strict";
      J();
      re();
      Ce();
      pt();
      oe();
      zb = (t) => {
        if (!t || t.length !== 1) throw new Error("Softmax op requires 1 input.");
      }, Bb = (t, e) => {
        let r = t.inputs[0], n = r.dims, o = k.size(n), i = n.length, s = k.normalizeAxis(e.axis, i), u = s < n.length - 1, d, c = [];
        u ? (c = Array.from({ length: i }, (z, v) => v), c[s] = i - 1, c[i - 1] = s, d = t.compute(Be(r, c), { inputs: [r], outputs: [-1] })[0]) : d = r;
        let p = d.dims, m = p[i - 1], g = o / m, y = fe(m), b = m / y, _ = 64;
        g === 1 && (_ = 256);
        let T = (z, v) => v === 4 ? `max(max(${z}.x, ${z}.y), max(${z}.z, ${z}.w))` : v === 2 ? `max(${z}.x, ${z}.y)` : v === 3 ? `max(max(${z}.x, ${z}.y), ${z}.z)` : z, x = O("x", d.dataType, d.dims, y), $ = U("result", d.dataType, d.dims, y), S = x.type.value, I = we(d.dataType) === "f32" ? `var threadMax = ${S}(-3.4028234663852886e+38f);` : `var threadMax = ${S}(-65504.0h);`, E = (z) => `
      var<workgroup> rowMaxShared : ${S};
      var<workgroup> rowSumShared : ${S};
      var<workgroup> threadShared : array<${S}, ${_}>;

      fn getValue(row: i32, col: i32, row_stride: i32) -> ${S} {
        let index = row * row_stride + col;
        return x[index];
      }

      fn setValue(row: i32, col: i32, row_stride: i32, value: ${S}) {
        let index = row * row_stride + col;
        result[index] = value;
      }
      ${z.registerUniform("packedCols", "i32").declareVariables(x, $)}
      ${z.mainStart(_)}
        let gindex = i32(global_idx);
        let lindex = i32(local_idx);
        const wg = ${_};
        let row = gindex / wg;
        let cols = uniforms.packedCols;
        let row_stride : i32 = uniforms.packedCols;

        // find the rows max
        ${I}
        for (var col = lindex; col < cols; col += wg) {
          let value = getValue(row, col, row_stride);
          threadMax = max(threadMax, value);
        }
        if (lindex < cols) {
          threadShared[lindex] = threadMax;
        }
        workgroupBarrier();

        var reduceSize = min(cols, wg);
        for (var currSize = reduceSize >> 1;  currSize > 0; currSize = reduceSize >> 1) {
          reduceSize = currSize + (reduceSize & 1);
          if (lindex < currSize) {
            threadShared[lindex] = max(threadShared[lindex], threadShared[lindex + reduceSize]);
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowMaxShared = ${S}(${T("threadShared[0]", y)});
        }
        workgroupBarrier();

        // find the rows sum
        var threadSum = ${S}(0.0);
        for (var col = lindex; col < cols; col += wg) {
          let subExp = exp(getValue(row, col, row_stride) - rowMaxShared);
          threadSum += subExp;
        }
        threadShared[lindex] = threadSum;
        workgroupBarrier();

        for (var currSize = wg >> 1;  currSize > 0; currSize = currSize >> 1) {
          if (lindex < currSize) {
            threadShared[lindex] = threadShared[lindex] + threadShared[lindex + currSize];
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowSumShared = ${S}(${Ze("threadShared[0]", y)});
        }
        workgroupBarrier();

        // calculate final value for each element in the row
        for (var col = lindex; col < cols; col += wg) {
          var value = exp(getValue(row, col, row_stride) - rowMaxShared) / rowSumShared;
          // max operation protects against NaN since all values should be >=0
          value = max(value, ${S}(0.0));
          setValue(row, col, row_stride, value);
        }
      }`, A = t.compute({ name: "Softmax", shaderCache: { hint: `${y};${_}`, inputDependencies: ["type"] }, getRunData: () => ({ outputs: [{ dims: p, dataType: d.dataType }], dispatchGroup: { x: g }, programUniforms: [{ type: 6, data: b }] }), getShaderSource: E }, { inputs: [d], outputs: [u ? -1 : 0] })[0];
        u && t.compute(Be(A, c), { inputs: [A] });
      }, Ac = (t, e) => {
        zb(t.inputs), Bb(t, e);
      }, Ec = (t) => ee({ axis: t.axis });
    });
    zc = V(() => {
      "use strict";
      J();
      re();
      oe();
      Pc = (t) => Array.from(t.getBigInt64Array(), Number), Db = (t) => {
        if (!t || t.length !== 2) throw new Error("Tile requires 2 inputs.");
        if (t[0].dataType !== 1 && t[0].dataType !== 10 && t[0].dataType !== 6 && t[0].dataType !== 12) throw new Error("Tile only support float, float16, int32, and uint32 data types");
        if (t[1].dataType !== 7) throw new Error("Tile `repeats` input should be of int64 data type");
        if (t[1].dims.length !== 1) throw new Error("Tile `repeats` input should be 1-D");
        if (Pc(t[1]).length !== t[0].dims.length) throw new Error("Tile `repeats` input should have same number of elements as rank of input data tensor");
      }, Mb = (t, e) => {
        let r = [];
        for (let n = 0; n < t.length; ++n) r.push(t[n] * e[n]);
        return r;
      }, Rb = (t, e) => {
        let r = t[0].dims, n = e ?? Pc(t[1]), o = Mb(r, n), i = k.size(o), s = t[0].dataType, u = O("input", s, r.length), d = U("output", s, o.length), c = (p) => `
      const inputShape = ${u.indices(...r)};
      ${p.registerUniform("output_size", "u32").declareVariables(u, d)}
      ${p.mainStart()}
      ${p.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let output_indices = ${d.offsetToIndices("global_idx")};
      var input_indices: ${u.type.indices};
      for (var i = 0; i < ${r.length}; i++) {
        let input_dim_i = ${u.indicesGet("uniforms.input_shape", "i")};
        let input_dim_value = ${d.indicesGet("output_indices", "i")}  % input_dim_i;

        ${u.indicesSet("input_indices", "i", "input_dim_value")}
      }
      ${d.setByOffset("global_idx", u.getByIndices("input_indices"))}
    }`;
        return { name: "Tile", shaderCache: { hint: `${n}`, inputDependencies: ["rank"] }, getRunData: () => ({ outputs: [{ dims: o, dataType: t[0].dataType }], dispatchGroup: { x: Math.ceil(i / 64) }, programUniforms: [{ type: 12, data: i }, ...W(t[0].dims, o)] }), getShaderSource: c };
      }, Oc = (t) => {
        Db(t.inputs), t.compute(Rb(t.inputs), { inputs: [0] });
      };
    });
    Dc = V(() => {
      "use strict";
      J();
      re();
      oe();
      Ub = (t, e, r, n, o) => {
        let i = U("output_data", o, r.length, 4), s = O("a_data", e[1].dataType, e[1].dims.length, 4), u = O("b_data", e[2].dataType, e[2].dims.length, 4), d = O("c_data", e[0].dataType, e[0].dims.length, 4), c, p = (m, g, y) => `select(${g}, ${m}, ${y})`;
        if (!n) c = i.setByOffset("global_idx", p(s.getByOffset("global_idx"), u.getByOffset("global_idx"), d.getByOffset("global_idx")));
        else {
          let m = (g, y, b = "") => {
            let _ = `a_data[index_a${y}][component_a${y}]`, T = `b_data[index_b${y}][component_b${y}]`, x = `bool(c_data[index_c${y}] & (0xffu << (component_c${y} * 8)))`;
            return `
            let output_indices${y} = ${i.offsetToIndices(`global_idx * 4u + ${y}u`)};
            let offset_a${y} = ${s.broadcastedIndicesToOffset(`output_indices${y}`, i)};
            let offset_b${y} = ${u.broadcastedIndicesToOffset(`output_indices${y}`, i)};
            let offset_c${y} = ${d.broadcastedIndicesToOffset(`output_indices${y}`, i)};
            let index_a${y} = offset_a${y} / 4u;
            let index_b${y} = offset_b${y} / 4u;
            let index_c${y} = offset_c${y} / 4u;
            let component_a${y} = offset_a${y} % 4u;
            let component_b${y} = offset_b${y} % 4u;
            let component_c${y} = offset_c${y} % 4u;
            ${g}[${y}] = ${b}(${p(_, T, x)});
          `;
          };
          o === 9 ? c = `
            var data = vec4<u32>(0);
            ${m("data", 0, "u32")}
            ${m("data", 1, "u32")}
            ${m("data", 2, "u32")}
            ${m("data", 3, "u32")}
            output_data[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));` : c = `
            ${m("output_data[global_idx]", 0)}
            ${m("output_data[global_idx]", 1)}
            ${m("output_data[global_idx]", 2)}
            ${m("output_data[global_idx]", 3)}
          `;
        }
        return `
        ${t.registerUniform("vec_size", "u32").declareVariables(d, s, u, i)}
        ${t.mainStart()}
        ${t.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${c}
      }`;
      }, Nb = (t) => {
        let e = t[1].dims, r = t[2].dims, n = t[0].dims, o = t[1].dataType, i = !(k.areEqual(e, r) && k.areEqual(r, n)), s = e, u = k.size(e);
        if (i) {
          let c = ot.calcShape(ot.calcShape(e, r, false), n, false);
          if (!c) throw new Error("Can't perform where op on the given tensors");
          s = c, u = k.size(s);
        }
        let d = Math.ceil(u / 4);
        return { name: "Where", shaderCache: { inputDependencies: ["rank", "rank", "rank"] }, getShaderSource: (c) => Ub(c, t, s, i, o), getRunData: () => ({ outputs: [{ dims: s, dataType: o }], dispatchGroup: { x: Math.ceil(u / 64 / 4) }, programUniforms: [{ type: 12, data: d }, ...W(n, e, r, s)] }) };
      }, Bc = (t) => {
        t.compute(Nb(t.inputs));
      };
    });
    Rc = V(() => {
      "use strict";
      bu();
      Jr();
      wu();
      $u();
      sd();
      yd();
      vd();
      Rd();
      Hd();
      Kd();
      Qd();
      tl();
      ol();
      al();
      dl();
      pl();
      hl();
      yl();
      vl();
      Sl();
      zl();
      Ml();
      Ul();
      Vl();
      Gl();
      ko();
      Fl();
      uc();
      cc();
      mc();
      gc();
      Yr();
      vc();
      zo();
      xc();
      Cc();
      kc();
      Oo();
      zc();
      pt();
      tn();
      Dc();
      Mc = /* @__PURE__ */ new Map([["Abs", [xu]], ["Acos", [Su]], ["Acosh", [Tu]], ["Add", [ud]], ["ArgMax", [gu, bo]], ["ArgMin", [hu, bo]], ["Asin", [Iu]], ["Asinh", [Cu]], ["Atan", [Au]], ["Atanh", [Eu]], ["Attention", [yu]], ["AveragePool", [Jl, Xl]], ["BatchNormalization", [_u]], ["BiasAdd", [vu]], ["BiasSplitGelu", [ad]], ["Cast", [Pu, ku]], ["Ceil", [zu]], ["Clip", [Ou]], ["Concat", [_d, wd]], ["Conv", [Io, To]], ["ConvTranspose", [Gd, Ld]], ["Cos", [Bu]], ["Cosh", [Du]], ["CumSum", [Fd, qd]], ["DepthToSpace", [jd, Zd]], ["DequantizeLinear", [dc, lc]], ["Div", [dd]], ["Einsum", [Jd, el]], ["Elu", [Mu, or]], ["Equal", [ld]], ["Erf", [Ru]], ["Exp", [Uu]], ["Expand", [nl]], ["FastGelu", [il]], ["Floor", [Nu]], ["FusedConv", [Io, To]], ["Gather", [ul, sl]], ["GatherElements", [bl, gl]], ["GatherBlockQuantized", [ml, fl]], ["GatherND", [ll, cl]], ["Gelu", [Vu]], ["Gemm", [wl, _l]], ["GlobalAveragePool", [rc, tc]], ["GlobalMaxPool", [sc, ac]], ["Greater", [fd]], ["GreaterOrEqual", [gd]], ["GridSample", [$l, xl]], ["GroupQueryAttention", [Ol]], ["HardSigmoid", [ju, Ku]], ["InstanceNormalization", [Dl]], ["LayerNormalization", [Rl]], ["LeakyRelu", [Lu, or]], ["Less", [hd]], ["LessOrEqual", [bd]], ["Log", [nd]], ["MatMul", [Nl]], ["MatMulNBits", [Ll, Wl]], ["MaxPool", [oc, ic]], ["Mul", [cd]], ["MultiHeadAttention", [Cl, Il]], ["Neg", [Gu]], ["Not", [Wu]], ["Pad", [Hl]], ["Pow", [pd]], ["QuickGelu", [od, or]], ["Range", [pc]], ["Reciprocal", [Hu]], ["ReduceMin", [du]], ["ReduceMean", [ou]], ["ReduceMax", [uu]], ["ReduceSum", [cu]], ["ReduceProd", [lu]], ["ReduceL1", [iu]], ["ReduceL2", [au]], ["ReduceLogSum", [mu]], ["ReduceLogSumExp", [su]], ["ReduceSumSquare", [pu]], ["Relu", [Fu]], ["Resize", [_c, wc]], ["RotaryEmbedding", [kl]], ["ScatterND", [hc, fc]], ["Sigmoid", [qu]], ["Sin", [Zu]], ["Sinh", [Qu]], ["Slice", [Tc, Ic]], ["SkipLayerNormalization", [$c]], ["Split", [Al, El]], ["Sqrt", [Yu]], ["Softmax", [Ac, Ec]], ["Sub", [md]], ["Tan", [Xu]], ["Tanh", [ed]], ["ThresholdedRelu", [rd, or]], ["Tile", [Oc]], ["Transpose", [Fs, qs]], ["Where", [Bc]]]);
    });
    Uc = V(() => {
      "use strict";
      Le();
      nt();
      oe();
      mn = class {
        constructor(e) {
          this.backend = e;
          this.repo = /* @__PURE__ */ new Map(), this.attributesBound = false;
        }
        getArtifact(e) {
          return this.repo.get(e);
        }
        setArtifact(e, r) {
          this.repo.set(e, r);
        }
        run(e, r, n, o, i) {
          Ve(e.programInfo.name);
          let s = this.backend.device, u = this.backend.getComputePassEncoder();
          this.backend.writeTimestamp(this.backend.pendingDispatchNumber * 2);
          let d = [];
          for (let p of r) d.push({ binding: d.length, resource: { buffer: p.buffer } });
          for (let p of n) d.push({ binding: d.length, resource: { buffer: p.buffer } });
          i && d.push({ binding: d.length, resource: i });
          let c = s.createBindGroup({ layout: e.computePipeline.getBindGroupLayout(0), entries: d, label: e.programInfo.name });
          if (this.backend.sessionStatus === "capturing") {
            let p = { kernelId: this.backend.currentKernelId, computePipeline: e.computePipeline, bindGroup: c, dispatchGroup: o };
            this.backend.capturedCommandList.get(this.backend.currentSessionId).push(p);
          }
          u.setPipeline(e.computePipeline), u.setBindGroup(0, c), u.dispatchWorkgroups(...o), this.backend.writeTimestamp(this.backend.pendingDispatchNumber * 2 + 1), this.backend.pendingDispatchNumber++, (this.backend.pendingDispatchNumber >= this.backend.maxDispatchNumber || this.backend.queryType === "at-passes") && this.backend.endComputePass(), this.backend.pendingDispatchNumber >= this.backend.maxDispatchNumber && this.backend.flush(), Re(e.programInfo.name);
        }
        dispose() {
        }
        build(e, r) {
          Ve(e.name);
          let n = this.backend.device, o = [];
          [{ feature: "shader-f16", extension: "f16" }, { feature: "subgroups", extension: "subgroups" }].forEach((m) => {
            n.features.has(m.feature) && o.push(`enable ${m.extension};`);
          });
          let s = Gs(r, this.backend.device.limits), u = e.getShaderSource(s), d = `${o.join(`
`)}
${s.additionalImplementations}
${u}`, c = n.createShaderModule({ code: d, label: e.name });
          ie("verbose", () => `[WebGPU] ${e.name} shader code: ${d}`);
          let p = n.createComputePipeline({ compute: { module: c, entryPoint: "main" }, layout: "auto", label: e.name });
          return Re(e.name), { programInfo: e, computePipeline: p, uniformVariablesInfo: s.variablesInfo };
        }
        normalizeDispatchGroupSize(e) {
          let r = typeof e == "number" ? e : e.x, n = typeof e == "number" ? 1 : e.y || 1, o = typeof e == "number" ? 1 : e.z || 1, i = this.backend.device.limits.maxComputeWorkgroupsPerDimension;
          if (r <= i && n <= i && o <= i) return [r, n, o];
          let s = r * n * o, u = Math.ceil(Math.sqrt(s));
          if (u > i) {
            if (u = Math.ceil(Math.cbrt(s)), u > i) throw new Error("Total dispatch size exceeds WebGPU maximum.");
            return [u, u, u];
          } else return [u, u, 1];
        }
      };
    });
    Nc = {};
    Vt(Nc, { WebGpuBackend: () => Do });
    Vc = V(() => {
      "use strict";
      Le();
      J();
      nt();
      oo();
      Ls();
      Rc();
      Uc();
      Vb = (t, e) => {
        if (e.length !== t.length) throw new Error(`inputDependencies length ${e.length} is not equal to inputTensors length ${t.length}.`);
        let r = [];
        for (let n = 0; n < t.length; ++n) {
          let o = t[n].dataType;
          switch (e[n]) {
            case "none": {
              r.push("");
              break;
            }
            case "type": {
              r.push(`${o}`);
              break;
            }
            case "rank": {
              let i = t[n].dims.length;
              r.push(`${o};${i}`);
              break;
            }
            case "dims": {
              let i = t[n].dims.join(",");
              r.push(`${o};${i}`);
              break;
            }
            default:
              throw new Error(`unsupported input dependency: ${e[n]}`);
          }
        }
        return r.join("|");
      }, Lb = (t, e, r) => {
        let n = t.name;
        return t.shaderCache?.hint && (n += "[" + t.shaderCache.hint + "]"), n += ":" + r + `:${Vb(e, t.shaderCache?.inputDependencies ?? new Array(e.length).fill("dims"))}`, n;
      }, Bo = class {
        constructor(e) {
          e && (this.architecture = e.architecture, this.vendor = e.vendor);
        }
        isArchitecture(e) {
          return this.architecture === e;
        }
        isVendor(e) {
          return this.vendor === e;
        }
      }, Do = class {
        constructor() {
          this.currentSessionId = null;
          this.currentKernelId = null;
          this.commandEncoder = null;
          this.computePassEncoder = null;
          this.maxDispatchNumber = 16;
          this.pendingDispatchNumber = 0;
          this.pendingKernels = [];
          this.pendingQueries = /* @__PURE__ */ new Map();
          this.sessionStatus = "default";
          this.capturedCommandList = /* @__PURE__ */ new Map();
          this.capturedPendingKernels = /* @__PURE__ */ new Map();
          this.sessionExternalDataMapping = /* @__PURE__ */ new Map();
        }
        get currentKernelCustomData() {
          if (this.currentKernelId === null) throw new Error("currentKernelCustomData(): currentKernelId is null. (should not happen)");
          let e = this.kernelCustomData.get(this.currentKernelId);
          return e || (e = {}, this.kernelCustomData.set(this.currentKernelId, e)), e;
        }
        async initialize(e, r) {
          this.env = e;
          let n = [], o = { requiredLimits: { maxComputeWorkgroupStorageSize: r.limits.maxComputeWorkgroupStorageSize, maxComputeWorkgroupsPerDimension: r.limits.maxComputeWorkgroupsPerDimension, maxStorageBufferBindingSize: r.limits.maxStorageBufferBindingSize, maxBufferSize: r.limits.maxBufferSize, maxComputeInvocationsPerWorkgroup: r.limits.maxComputeInvocationsPerWorkgroup, maxComputeWorkgroupSizeX: r.limits.maxComputeWorkgroupSizeX, maxComputeWorkgroupSizeY: r.limits.maxComputeWorkgroupSizeY, maxComputeWorkgroupSizeZ: r.limits.maxComputeWorkgroupSizeZ }, requiredFeatures: n }, i = (d) => r.features.has(d) && n.push(d) && true;
          i("chromium-experimental-timestamp-query-inside-passes") || i("timestamp-query"), i("shader-f16"), i("subgroups"), this.device = await r.requestDevice(o);
          let s = r, u = r.info ?? (typeof s.requestAdapterInfo == "function" ? await s.requestAdapterInfo() : void 0);
          this.adapterInfo = new Bo(u), this.gpuDataManager = Vs(this), this.programManager = new mn(this), this.kernels = /* @__PURE__ */ new Map(), this.kernelPersistentData = /* @__PURE__ */ new Map(), this.kernelCustomData = /* @__PURE__ */ new Map(), Lr(e.logLevel, !!e.debug), this.device.onuncapturederror = (d) => {
            d.error instanceof GPUValidationError && console.error(`An uncaught WebGPU validation error was raised: ${d.error.message}`);
          }, Object.defineProperty(this.env.webgpu, "device", { value: this.device, writable: false, enumerable: true, configurable: true }), Object.defineProperty(this.env.webgpu, "adapter", { value: r, writable: false, enumerable: true, configurable: false }), this.setQueryType();
        }
        dispose() {
          typeof this.querySet < "u" && this.querySet.destroy(), this.gpuDataManager.dispose(), this.device && this.env?.webgpu && this.device.lost.then(() => {
            delete this.env.webgpu.device;
          });
        }
        getCommandEncoder() {
          return this.commandEncoder || (this.commandEncoder = this.device.createCommandEncoder()), this.commandEncoder;
        }
        getComputePassEncoder() {
          if (!this.computePassEncoder) {
            let e = this.getCommandEncoder(), r = {};
            this.queryType === "at-passes" && (r.timestampWrites = { querySet: this.querySet, beginningOfPassWriteIndex: this.pendingDispatchNumber * 2, endOfPassWriteIndex: this.pendingDispatchNumber * 2 + 1 }), this.computePassEncoder = e.beginComputePass(r);
          }
          return this.computePassEncoder;
        }
        endComputePass() {
          this.computePassEncoder && (this.computePassEncoder.end(), this.computePassEncoder = null);
        }
        flush() {
          if (!this.commandEncoder) return;
          Ve(), this.endComputePass();
          let e;
          this.queryType !== "none" && (this.commandEncoder.resolveQuerySet(this.querySet, 0, this.pendingDispatchNumber * 2, this.queryResolveBuffer, 0), e = this.device.createBuffer({ size: this.pendingDispatchNumber * 2 * 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }), this.pendingQueries.set(e, this.pendingKernels), this.pendingKernels = [], this.commandEncoder.copyBufferToBuffer(this.queryResolveBuffer, 0, e, 0, this.pendingDispatchNumber * 2 * 8)), this.device.queue.submit([this.commandEncoder.finish()]), this.gpuDataManager.refreshPendingBuffers(), this.commandEncoder = null, this.pendingDispatchNumber = 0, this.queryType !== "none" && e.mapAsync(GPUMapMode.READ).then(() => {
            let r = new BigUint64Array(e.getMappedRange()), n = this.pendingQueries.get(e);
            for (let o = 0; o < r.length / 2; o++) {
              let i = n[o], s = i.kernelId, u = this.kernels.get(s), d = u.kernelType, c = u.kernelName, p = i.programName, m = i.inputTensorViews, g = i.outputTensorViews, y = r[o * 2], b = r[o * 2 + 1];
              typeof this.queryTimeBase > "u" && (this.queryTimeBase = y);
              let _ = Number(y - this.queryTimeBase), T = Number(b - this.queryTimeBase);
              if (!Number.isSafeInteger(_) || !Number.isSafeInteger(T)) throw new RangeError("incorrect timestamp range");
              if (this.env.webgpu.profiling?.ondata) this.env.webgpu.profiling.ondata({ version: 1, inputsMetadata: m.map((x) => ({ dims: x.dims, dataType: rt(x.dataType) })), outputsMetadata: g.map((x) => ({ dims: x.dims, dataType: rt(x.dataType) })), kernelId: s, kernelType: d, kernelName: c, programName: p, startTime: _, endTime: T });
              else {
                let x = "";
                m.forEach((S, I) => {
                  x += `input[${I}]: [${S.dims}] | ${rt(S.dataType)}, `;
                });
                let $ = "";
                g.forEach((S, I) => {
                  $ += `output[${I}]: [${S.dims}] | ${rt(S.dataType)}, `;
                }), console.log(`[profiling] kernel "${s}|${d}|${c}|${p}" ${x}${$}start time: ${_} ns, execution time: ${T - _} ns`);
              }
              Tr("GPU", `${p}::${y}::${b}`);
            }
            e.unmap(), this.pendingQueries.delete(e);
          }), Re();
        }
        run(e, r, n, o, i, s) {
          Ve(e.name);
          let u = [];
          for (let S = 0; S < r.length; ++S) {
            let I = r[S].data;
            if (I === 0) continue;
            let E = this.gpuDataManager.get(I);
            if (!E) throw new Error(`no GPU data for input: ${I}`);
            u.push(E);
          }
          let { outputs: d, dispatchGroup: c, programUniforms: p } = e.getRunData(r), m = n.length === 0 ? d.map((S, I) => I) : n;
          if (m.length !== d.length) throw new Error(`Output size ${m.length} must be equal to ${d.length}.`);
          let g = [], y = [];
          for (let S = 0; S < d.length; ++S) {
            if (!Number.isInteger(m[S]) || m[S] < -3 || m[S] >= s) throw new Error(`Invalid output index: ${m[S]}`);
            if (m[S] === -3) continue;
            let I = m[S] === -1, E = m[S] === -2, A = I || E ? i(d[S].dataType, d[S].dims) : o(m[S], d[S].dataType, d[S].dims);
            if (g.push(A), A.data === 0) continue;
            let z = this.gpuDataManager.get(A.data);
            if (!z) throw new Error(`no GPU data for output: ${A.data}`);
            if (I && this.temporaryData.push(z), E) {
              let v = this.kernelPersistentData.get(this.currentKernelId);
              v || (v = [], this.kernelPersistentData.set(this.currentKernelId, v)), v.push(z);
            }
            y.push(z);
          }
          if (u.length !== r.length || y.length !== g.length) {
            if (y.length === 0) return Re(e.name), g;
            throw new Error(`Program ${e.name} has zero-sized tensor(s) in inputs or outputs. This is not supported now.`);
          }
          let b;
          if (p) {
            let S = 0, I = [];
            p.forEach((v) => {
              let R = typeof v.data == "number" ? [v.data] : v.data;
              if (R.length === 0) return;
              let N = v.type === 10 ? 2 : 4, F, q;
              v.type === 10 ? (q = R.length > 4 ? 16 : R.length > 2 ? 8 : R.length * N, F = R.length > 4 ? 16 : N * R.length) : (q = R.length <= 2 ? R.length * N : 16, F = 16), S = Math.ceil(S / q) * q, I.push(S);
              let X = v.type === 10 ? 8 : 4;
              S += R.length > 4 ? Math.ceil(R.length / X) * F : R.length * N;
            });
            let E = 16;
            S = Math.ceil(S / E) * E;
            let A = new ArrayBuffer(S);
            p.forEach((v, R) => {
              let N = I[R], F = typeof v.data == "number" ? [v.data] : v.data;
              if (v.type === 6) new Int32Array(A, N, F.length).set(F);
              else if (v.type === 12) new Uint32Array(A, N, F.length).set(F);
              else if (v.type === 10) new Uint16Array(A, N, F.length).set(F);
              else if (v.type === 1) new Float32Array(A, N, F.length).set(F);
              else throw new Error(`Unsupported uniform type: ${rt(v.type)}`);
            });
            let z = this.gpuDataManager.create(S, GPUBufferUsage.COPY_DST | GPUBufferUsage.UNIFORM);
            this.device.queue.writeBuffer(z.buffer, 0, A, 0, S), this.gpuDataManager.release(z.id), b = { offset: 0, size: S, buffer: z.buffer };
          }
          let _ = this.programManager.normalizeDispatchGroupSize(c), T = _[1] === 1 && _[2] === 1, x = Lb(e, r, T), $ = this.programManager.getArtifact(x);
          if ($ || ($ = this.programManager.build(e, _), this.programManager.setArtifact(x, $), ie("info", () => `[artifact] key: ${x}, programName: ${e.name}`)), p && $.uniformVariablesInfo) {
            if (p.length !== $.uniformVariablesInfo.length) throw new Error(`Uniform variables count mismatch: expect ${$.uniformVariablesInfo.length}, got ${p.length} in program "${$.programInfo.name}".`);
            for (let S = 0; S < p.length; S++) {
              let I = p[S], E = I.type, A = typeof I.data == "number" ? 1 : I.data.length, [z, v] = $.uniformVariablesInfo[S];
              if (E !== z || A !== v) throw new Error(`Uniform variable ${S} mismatch: expect type ${z} with size ${v}, got type ${E} with size ${A} in program "${$.programInfo.name}".`);
            }
          }
          if (ie("info", () => `[ProgramManager] run "${e.name}" (key=${x}) with ${_[0]}x${_[1]}x${_[2]}`), this.queryType !== "none" || this.sessionStatus === "capturing") {
            let S = { kernelId: this.currentKernelId, programName: $.programInfo.name, inputTensorViews: r, outputTensorViews: g };
            this.pendingKernels.push(S), this.sessionStatus === "capturing" && this.capturedPendingKernels.get(this.currentSessionId).push(S);
          }
          return this.programManager.run($, u, y, _, b), Re(e.name), g;
        }
        upload(e, r) {
          this.gpuDataManager.upload(e, r);
        }
        memcpy(e, r) {
          this.gpuDataManager.memcpy(e, r);
        }
        async download(e, r) {
          await this.gpuDataManager.download(e, r);
        }
        alloc(e) {
          return this.gpuDataManager.create(e).id;
        }
        free(e) {
          return this.gpuDataManager.release(e);
        }
        createKernel(e, r, n, o) {
          let i = Mc.get(e);
          if (!i) throw new Error(`kernel not implemented: ${e}`);
          let s = { kernelType: e, kernelName: o, kernelEntry: i[0], attributes: [i[1], n] };
          this.kernels.set(r, s);
        }
        releaseKernel(e) {
          let r = this.kernelPersistentData.get(e);
          if (r) {
            for (let n of r) this.gpuDataManager.release(n.id);
            this.kernelPersistentData.delete(e);
          }
          this.kernelCustomData.delete(e), this.kernels.delete(e);
        }
        computeKernel(e, r, n) {
          let o = this.kernels.get(e);
          if (!o) throw new Error(`kernel not created: ${e}`);
          let i = o.kernelType, s = o.kernelName, u = o.kernelEntry, d = o.attributes;
          if (this.currentKernelId !== null) throw new Error(`kernel "[${i}] ${s}" is not allowed to be called recursively`);
          this.currentKernelId = e, d[0] && (d[1] = d[0](d[1]), d[0] = void 0), ie("info", () => `[WebGPU] Start to run kernel "[${i}] ${s}"...`);
          let c = this.env.debug;
          this.temporaryData = [];
          try {
            return c && this.device.pushErrorScope("validation"), u(r, d[1]), 0;
          } catch (p) {
            return n.push(Promise.resolve(`[WebGPU] Kernel "[${i}] ${s}" failed. ${p}`)), 1;
          } finally {
            c && n.push(this.device.popErrorScope().then((p) => p ? `GPU validation error for kernel "[${i}] ${s}": ${p.message}` : null));
            for (let p of this.temporaryData) this.gpuDataManager.release(p.id);
            this.temporaryData = [], this.currentKernelId = null;
          }
        }
        registerBuffer(e, r, n, o) {
          let i = this.sessionExternalDataMapping.get(e);
          i || (i = /* @__PURE__ */ new Map(), this.sessionExternalDataMapping.set(e, i));
          let s = i.get(r), u = this.gpuDataManager.registerExternalBuffer(n, o, s);
          return i.set(r, [u, n]), u;
        }
        unregisterBuffers(e) {
          let r = this.sessionExternalDataMapping.get(e);
          r && (r.forEach((n) => this.gpuDataManager.unregisterExternalBuffer(n[0])), this.sessionExternalDataMapping.delete(e));
        }
        getBuffer(e) {
          let r = this.gpuDataManager.get(e);
          if (!r) throw new Error(`no GPU data for buffer: ${e}`);
          return r.buffer;
        }
        createDownloader(e, r, n) {
          return async () => {
            let o = await co(this, e, r);
            return Gr(o.buffer, n);
          };
        }
        writeTimestamp(e) {
          this.queryType === "inside-passes" && this.computePassEncoder.writeTimestamp(this.querySet, e);
        }
        setQueryType() {
          this.queryType = "none", (this.env.webgpu.profiling?.mode === "default" || (typeof this.env.trace > "u" ? this.env.wasm.trace : this.env.trace)) && (this.device.features.has("chromium-experimental-timestamp-query-inside-passes") ? this.queryType = "inside-passes" : this.device.features.has("timestamp-query") && (this.queryType = "at-passes"), this.queryType !== "none" && typeof this.querySet > "u" && (this.querySet = this.device.createQuerySet({ type: "timestamp", count: this.maxDispatchNumber * 2 }), this.queryResolveBuffer = this.device.createBuffer({ size: this.maxDispatchNumber * 2 * 8, usage: GPUBufferUsage.COPY_SRC | GPUBufferUsage.QUERY_RESOLVE })));
        }
        captureBegin() {
          ie("info", "captureBegin"), this.capturedCommandList.get(this.currentSessionId) || this.capturedCommandList.set(this.currentSessionId, []), this.capturedPendingKernels.get(this.currentSessionId) || this.capturedPendingKernels.set(this.currentSessionId, []), this.flush(), this.sessionStatus = "capturing";
        }
        captureEnd() {
          ie("info", "captureEnd"), this.flush(), this.sessionStatus = "default";
        }
        replay() {
          ie("info", "replay"), this.sessionStatus = "replaying";
          let e = this.capturedCommandList.get(this.currentSessionId), r = this.capturedPendingKernels.get(this.currentSessionId), n = e.length;
          this.pendingKernels = [];
          for (let o = 0; o < n; o++) {
            let i = this.getComputePassEncoder(), s = e[o];
            this.writeTimestamp(this.pendingDispatchNumber * 2), i.setPipeline(s.computePipeline), i.setBindGroup(0, s.bindGroup), i.dispatchWorkgroups(...s.dispatchGroup), this.writeTimestamp(this.pendingDispatchNumber * 2 + 1), this.pendingDispatchNumber++, this.queryType !== "none" && this.pendingKernels.push(r[o]), (this.pendingDispatchNumber >= this.maxDispatchNumber || this.queryType === "at-passes") && this.endComputePass(), this.pendingDispatchNumber >= this.maxDispatchNumber && this.flush();
          }
          this.flush(), this.sessionStatus = "default";
        }
        onCreateSession() {
          this.gpuDataManager.onCreateSession();
        }
        onReleaseSession(e) {
          this.unregisterBuffers(e), this.capturedCommandList.has(e) && this.capturedCommandList.delete(e), this.capturedPendingKernels.has(e) && this.capturedPendingKernels.delete(e), this.gpuDataManager.onReleaseSession(e);
        }
        onRunStart(e) {
          this.currentSessionId = e, this.setQueryType();
        }
      };
    });
    Lc = {};
    Vt(Lc, { init: () => Wb });
    Wc = V(() => {
      "use strict";
      J();
      nt();
      re();
      Ms();
      ur = class t {
        constructor(e, r, n, o) {
          this.module = e;
          this.dataType = r;
          this.data = n;
          this.dims = o;
        }
        getFloat32Array() {
          if (this.dataType !== 1) throw new Error("Invalid data type");
          let e = k.size(this.dims);
          return e === 0 ? new Float32Array() : new Float32Array(this.module.HEAP8.buffer, this.data, e);
        }
        getBigInt64Array() {
          if (this.dataType !== 7) throw new Error("Invalid data type");
          let e = k.size(this.dims);
          return e === 0 ? new BigInt64Array() : new BigInt64Array(this.module.HEAP8.buffer, this.data, e);
        }
        getInt32Array() {
          if (this.dataType !== 6) throw new Error("Invalid data type");
          let e = k.size(this.dims);
          return e === 0 ? new Int32Array() : new Int32Array(this.module.HEAP8.buffer, this.data, e);
        }
        getUint16Array() {
          if (this.dataType !== 10 && this.dataType !== 4) throw new Error("Invalid data type");
          let e = k.size(this.dims);
          return e === 0 ? new Uint16Array() : new Uint16Array(this.module.HEAP8.buffer, this.data, e);
        }
        reshape(e) {
          if (k.size(e) !== k.size(this.dims)) throw new Error("Invalid new shape");
          return new t(this.module, this.dataType, this.data, e);
        }
      }, Mo = class {
        constructor(e, r, n) {
          this.module = e;
          this.backend = r;
          this.customDataOffset = 0;
          this.customDataSize = 0;
          this.adapterInfo = r.adapterInfo;
          let o = e.PTR_SIZE, i = n / e.PTR_SIZE, s = o === 4 ? "i32" : "i64";
          this.opKernelContext = Number(e.getValue(o * i++, s));
          let u = Number(e.getValue(o * i++, s));
          this.outputCount = Number(e.getValue(o * i++, s)), this.customDataOffset = Number(e.getValue(o * i++, "*")), this.customDataSize = Number(e.getValue(o * i++, s));
          let d = [];
          for (let c = 0; c < u; c++) {
            let p = Number(e.getValue(o * i++, s)), m = Number(e.getValue(o * i++, "*")), g = Number(e.getValue(o * i++, s)), y = [];
            for (let b = 0; b < g; b++) y.push(Number(e.getValue(o * i++, s)));
            d.push(new ur(e, p, m, y));
          }
          this.inputs = d;
        }
        get kernelCustomData() {
          return this.backend.currentKernelCustomData;
        }
        get customDataBuffer() {
          return this.module.HEAPU8.subarray(this.customDataOffset, this.customDataOffset + this.customDataSize);
        }
        compute(e, r) {
          let n = r?.inputs?.map((u) => typeof u == "number" ? this.inputs[u] : u) ?? this.inputs, o = r?.outputs ?? [], i = (u, d, c) => new ur(this.module, d, this.output(u, c), c), s = (u, d) => {
            let c = xt(u, d);
            if (!c) throw new Error(`Unsupported data type: ${u}`);
            let p = c > 0 ? this.backend.gpuDataManager.create(c).id : 0;
            return new ur(this.module, u, p, d);
          };
          return this.backend.run(e, n, o, i, s, this.outputCount);
        }
        output(e, r) {
          let n = this.module.stackSave();
          try {
            let o = this.module.PTR_SIZE, i = o === 4 ? "i32" : "i64", s = this.module.stackAlloc((1 + r.length) * o);
            this.module.setValue(s, r.length, i);
            for (let u = 0; u < r.length; u++) this.module.setValue(s + o * (u + 1), r[u], i);
            return this.module._JsepOutput(this.opKernelContext, e, s);
          } catch (o) {
            throw new Error(`Failed to generate kernel's output[${e}] with dims [${r}]. If you are running with pre-allocated output, please make sure the output type/dims are correct. Error: ${o}`);
          } finally {
            this.module.stackRestore(n);
          }
        }
      }, Wb = async (t, e, r, n) => {
        let o = e.jsepInit;
        if (!o) throw new Error("Failed to initialize JSEP. The WebAssembly module is not built with JSEP support.");
        if (t === "webgpu") {
          let i = (Vc(), Xt(Nc)).WebGpuBackend, s = new i();
          await s.initialize(r, n), o("webgpu", [s, (u) => s.alloc(Number(u)), (u) => s.free(u), (u, d, c, p = false) => {
            if (p) ie("verbose", () => `[WebGPU] jsepCopyGpuToGpu: src=${Number(u)}, dst=${Number(d)}, size=${Number(c)}`), s.memcpy(Number(u), Number(d));
            else {
              ie("verbose", () => `[WebGPU] jsepCopyCpuToGpu: dataOffset=${Number(u)}, gpuDataId=${Number(d)}, size=${Number(c)}`);
              let m = e.HEAPU8.subarray(Number(u >>> 0), Number(u >>> 0) + Number(c));
              s.upload(Number(d), m);
            }
          }, async (u, d, c) => {
            ie("verbose", () => `[WebGPU] jsepCopyGpuToCpu: gpuDataId=${u}, dataOffset=${d}, size=${c}`), await s.download(Number(u), () => e.HEAPU8.subarray(Number(d) >>> 0, Number(d + c) >>> 0));
          }, (u, d, c) => s.createKernel(u, Number(d), c, e.UTF8ToString(e._JsepGetNodeName(Number(d)))), (u) => s.releaseKernel(u), (u, d, c, p) => {
            ie("verbose", () => `[WebGPU] jsepRun: sessionHandle=${c}, kernel=${u}, contextDataOffset=${d}`);
            let m = new Mo(e, s, Number(d));
            return s.computeKernel(Number(u), m, p);
          }, () => s.captureBegin(), () => s.captureEnd(), () => s.replay()]);
        } else {
          let i = new Kr(r);
          o("webnn", [i, () => i.reserveTensorId(), (s) => i.releaseTensorId(s), async (s, u, d, c, p) => i.ensureTensor(s, u, d, c, p), (s, u) => {
            i.uploadTensor(s, u);
          }, async (s, u) => i.downloadTensor(s, u), (s, u) => i.registerMLContext(s, u), !!r.trace]);
        }
      };
    });
    Qn = V(() => {
      "use strict";
      Le();
      xs();
      Ts();
      J();
      vt();
      Ur();
      ro();
      Gb = (t, e) => {
        ye()._OrtInit(t, e) !== 0 && me("Can't initialize onnxruntime.");
      }, kr = async (t) => {
        Gb(t.wasm.numThreads, rr(t.logLevel));
      }, Pr = async (t, e) => {
        ye().asyncInit?.();
        let r = t.webgpu.adapter;
        if (e === "webgpu") {
          if (typeof navigator > "u" || !navigator.gpu) throw new Error("WebGPU is not supported in current environment");
          if (r) {
            if (typeof r.limits != "object" || typeof r.features != "object" || typeof r.requestDevice != "function") throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.");
          } else {
            let n = t.webgpu.powerPreference;
            if (n !== void 0 && n !== "low-power" && n !== "high-performance") throw new Error(`Invalid powerPreference setting: "${n}"`);
            let o = t.webgpu.forceFallbackAdapter;
            if (o !== void 0 && typeof o != "boolean") throw new Error(`Invalid forceFallbackAdapter setting: "${o}"`);
            if (r = await navigator.gpu.requestAdapter({ powerPreference: n, forceFallbackAdapter: o }), !r) throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.');
          }
        }
        if (e === "webnn" && (typeof navigator > "u" || !navigator.ml)) throw new Error("WebNN is not supported in current environment");
        {
          let n = (Wc(), Xt(Lc)).init;
          e === "webgpu" && await n("webgpu", ye(), t, r), e === "webnn" && await n("webnn", ye(), t);
        }
      }, Mt = /* @__PURE__ */ new Map(), Hb = (t) => {
        let e = ye(), r = e.stackSave();
        try {
          let n = e.PTR_SIZE, o = e.stackAlloc(2 * n);
          e._OrtGetInputOutputCount(t, o, o + n) !== 0 && me("Can't get session input/output count.");
          let s = n === 4 ? "i32" : "i64";
          return [Number(e.getValue(o, s)), Number(e.getValue(o + n, s))];
        } finally {
          e.stackRestore(r);
        }
      }, Gc = (t, e) => {
        let r = ye(), n = r.stackSave(), o = 0;
        try {
          let i = r.PTR_SIZE, s = r.stackAlloc(2 * i);
          r._OrtGetInputOutputMetadata(t, e, s, s + i) !== 0 && me("Can't get session input/output metadata.");
          let d = Number(r.getValue(s, "*"));
          o = Number(r.getValue(s + i, "*"));
          let c = r.HEAP32[o / 4];
          if (c === 0) return [d, 0];
          let p = r.HEAPU32[o / 4 + 1], m = [];
          for (let g = 0; g < p; g++) {
            let y = Number(r.getValue(o + 8 + g * i, "*"));
            m.push(y !== 0 ? r.UTF8ToString(y) : Number(r.getValue(o + 8 + (g + p) * i, "*")));
          }
          return [d, c, m];
        } finally {
          r.stackRestore(n), o !== 0 && r._OrtFree(o);
        }
      }, er = (t) => {
        let e = ye(), r = e._malloc(t.byteLength);
        if (r === 0) throw new Error(`Can't create a session. failed to allocate a buffer of size ${t.byteLength}.`);
        return e.HEAPU8.set(t, r), [r, t.byteLength];
      }, Or = async (t, e) => {
        let r, n, o = ye();
        Array.isArray(t) ? [r, n] = t : t.buffer === o.HEAPU8.buffer ? [r, n] = [t.byteOffset, t.byteLength] : [r, n] = er(t);
        let i = 0, s = 0, u = 0, d = [], c = [], p = [];
        try {
          if ([s, d] = await Ss(e), e?.externalData && o.mountExternalData) {
            let I = [];
            for (let E of e.externalData) {
              let A = typeof E == "string" ? E : E.path;
              I.push(nr(typeof E == "string" ? E : E.data).then((z) => {
                o.mountExternalData(A, z);
              }));
            }
            await Promise.all(I);
          }
          for (let I of e?.executionProviders ?? []) if ((typeof I == "string" ? I : I.name) === "webnn") {
            if (o.shouldTransferToMLTensor = false, typeof I != "string") {
              let A = I, z = A?.context, v = A?.gpuDevice, R = A?.deviceType, N = A?.powerPreference;
              z ? o.currentContext = z : v ? o.currentContext = await o.webnnCreateMLContext(v) : o.currentContext = await o.webnnCreateMLContext({ deviceType: R, powerPreference: N });
            } else o.currentContext = await o.webnnCreateMLContext();
            break;
          }
          i = await o._OrtCreateSession(r, n, s), o.webgpuOnCreateSession?.(i), i === 0 && me("Can't create a session."), o.jsepOnCreateSession?.(), o.currentContext && (o.webnnRegisterMLContext(i, o.currentContext), o.currentContext = void 0, o.shouldTransferToMLTensor = true);
          let [m, g] = Hb(i), y = !!e?.enableGraphCapture, b = [], _ = [], T = [], x = [], $ = [];
          for (let I = 0; I < m; I++) {
            let [E, A, z] = Gc(i, I);
            E === 0 && me("Can't get an input name."), c.push(E);
            let v = o.UTF8ToString(E);
            b.push(v), T.push(A === 0 ? { name: v, isTensor: false } : { name: v, isTensor: true, type: rt(A), shape: z });
          }
          for (let I = 0; I < g; I++) {
            let [E, A, z] = Gc(i, I + m);
            E === 0 && me("Can't get an output name."), p.push(E);
            let v = o.UTF8ToString(E);
            _.push(v), x.push(A === 0 ? { name: v, isTensor: false } : { name: v, isTensor: true, type: rt(A), shape: z });
            {
              if (y && e?.preferredOutputLocation === void 0) {
                $.push("gpu-buffer");
                continue;
              }
              let R = typeof e?.preferredOutputLocation == "string" ? e.preferredOutputLocation : e?.preferredOutputLocation?.[v] ?? "cpu", N = o.webnnIsGraphOutput;
              if (R === "cpu" && N && N(i, v)) {
                $.push("ml-tensor-cpu-output");
                continue;
              }
              if (R !== "cpu" && R !== "cpu-pinned" && R !== "gpu-buffer" && R !== "ml-tensor") throw new Error(`Not supported preferred output location: ${R}.`);
              if (y && R !== "gpu-buffer") throw new Error(`Not supported preferred output location: ${R}. Only 'gpu-buffer' location is supported when enableGraphCapture is true.`);
              $.push(R);
            }
          }
          let S = null;
          return $.some((I) => I === "gpu-buffer" || I === "ml-tensor" || I === "ml-tensor-cpu-output") && (u = o._OrtCreateBinding(i), u === 0 && me("Can't create IO binding."), S = { handle: u, outputPreferredLocations: $, outputPreferredLocationsEncoded: $.map((I) => I === "ml-tensor-cpu-output" ? "ml-tensor" : I).map((I) => to(I)) }), Mt.set(i, [i, c, p, S, y, false]), [i, b, _, T, x];
        } catch (m) {
          throw c.forEach((g) => o._OrtFree(g)), p.forEach((g) => o._OrtFree(g)), u !== 0 && o._OrtReleaseBinding(u) !== 0 && me("Can't release IO binding."), i !== 0 && o._OrtReleaseSession(i) !== 0 && me("Can't release session."), m;
        } finally {
          o._free(r), s !== 0 && o._OrtReleaseSessionOptions(s) !== 0 && me("Can't release session options."), d.forEach((m) => o._free(m)), o.unmountExternalData?.();
        }
      }, zr = (t) => {
        let e = ye(), r = Mt.get(t);
        if (!r) throw new Error(`cannot release session. invalid session id: ${t}`);
        let [n, o, i, s, u] = r;
        s && (u && e._OrtClearBoundOutputs(s.handle) !== 0 && me("Can't clear bound outputs."), e._OrtReleaseBinding(s.handle) !== 0 && me("Can't release IO binding.")), e.jsepOnReleaseSession?.(t), e.webnnOnReleaseSession?.(t), e.webgpuOnReleaseSession?.(t), o.forEach((d) => e._OrtFree(d)), i.forEach((d) => e._OrtFree(d)), e._OrtReleaseSession(n) !== 0 && me("Can't release session."), Mt.delete(t);
      }, Hc = async (t, e, r, n, o, i, s = false) => {
        if (!t) {
          e.push(0);
          return;
        }
        let u = ye(), d = u.PTR_SIZE, c = t[0], p = t[1], m = t[3], g = m, y, b;
        if (c === "string" && (m === "gpu-buffer" || m === "ml-tensor")) throw new Error("String tensor is not supported on GPU.");
        if (s && m !== "gpu-buffer") throw new Error(`External buffer must be provided for input/output index ${i} when enableGraphCapture is true.`);
        if (m === "gpu-buffer") {
          let x = t[2].gpuBuffer;
          b = xt($t(c), p);
          {
            let $ = u.jsepRegisterBuffer;
            if (!$) throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');
            y = $(n, i, x, b);
          }
        } else if (m === "ml-tensor") {
          let x = t[2].mlTensor;
          b = xt($t(c), p);
          let $ = u.webnnRegisterMLTensor;
          if (!$) throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');
          y = $(n, x, $t(c), p);
        } else {
          let x = t[2];
          if (Array.isArray(x)) {
            b = d * x.length, y = u._malloc(b), r.push(y);
            for (let $ = 0; $ < x.length; $++) {
              if (typeof x[$] != "string") throw new TypeError(`tensor data at index ${$} is not a string`);
              u.setValue(y + $ * d, Ge(x[$], r), "*");
            }
          } else {
            let $ = u.webnnIsGraphInput, S = u.webnnIsGraphOutput;
            if (c !== "string" && $ && S) {
              let I = u.UTF8ToString(o);
              if ($(n, I) || S(n, I)) {
                let E = $t(c);
                b = xt(E, p), g = "ml-tensor";
                let A = u.webnnCreateTemporaryTensor, z = u.webnnUploadTensor;
                if (!A || !z) throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');
                let v = await A(n, E, p);
                z(v, new Uint8Array(x.buffer, x.byteOffset, x.byteLength)), y = v;
              } else b = x.byteLength, y = u._malloc(b), r.push(y), u.HEAPU8.set(new Uint8Array(x.buffer, x.byteOffset, b), y);
            } else b = x.byteLength, y = u._malloc(b), r.push(y), u.HEAPU8.set(new Uint8Array(x.buffer, x.byteOffset, b), y);
          }
        }
        let _ = u.stackSave(), T = u.stackAlloc(4 * p.length);
        try {
          p.forEach(($, S) => u.setValue(T + S * d, $, d === 4 ? "i32" : "i64"));
          let x = u._OrtCreateTensor($t(c), y, b, T, p.length, to(g));
          x === 0 && me(`Can't create tensor for input/output. session=${n}, index=${i}.`), e.push(x);
        } finally {
          u.stackRestore(_);
        }
      }, Br = async (t, e, r, n, o, i) => {
        let s = ye(), u = s.PTR_SIZE, d = Mt.get(t);
        if (!d) throw new Error(`cannot run inference. invalid session id: ${t}`);
        let c = d[0], p = d[1], m = d[2], g = d[3], y = d[4], b = d[5], _ = e.length, T = n.length, x = 0, $ = [], S = [], I = [], E = [], A = [], z = s.stackSave(), v = s.stackAlloc(_ * u), R = s.stackAlloc(_ * u), N = s.stackAlloc(T * u), F = s.stackAlloc(T * u);
        try {
          [x, $] = $s(i), _t("wasm prepareInputOutputTensor");
          for (let L = 0; L < _; L++) await Hc(r[L], S, E, t, p[e[L]], e[L], y);
          for (let L = 0; L < T; L++) await Hc(o[L], I, E, t, m[n[L]], _ + n[L], y);
          wt("wasm prepareInputOutputTensor");
          for (let L = 0; L < _; L++) s.setValue(v + L * u, S[L], "*"), s.setValue(R + L * u, p[e[L]], "*");
          for (let L = 0; L < T; L++) s.setValue(N + L * u, I[L], "*"), s.setValue(F + L * u, m[n[L]], "*");
          if (g && !b) {
            let { handle: L, outputPreferredLocations: Q, outputPreferredLocationsEncoded: Y } = g;
            if (p.length !== _) throw new Error(`input count from feeds (${_}) is expected to be always equal to model's input count (${p.length}).`);
            _t("wasm bindInputsOutputs");
            for (let Z = 0; Z < _; Z++) {
              let te = e[Z];
              await s._OrtBindInput(L, p[te], S[Z]) !== 0 && me(`Can't bind input[${Z}] for session=${t}.`);
            }
            for (let Z = 0; Z < T; Z++) {
              let te = n[Z];
              o[Z]?.[3] ? (A.push(I[Z]), s._OrtBindOutput(L, m[te], I[Z], 0) !== 0 && me(`Can't bind pre-allocated output[${Z}] for session=${t}.`)) : s._OrtBindOutput(L, m[te], 0, Y[te]) !== 0 && me(`Can't bind output[${Z}] to ${Q[Z]} for session=${t}.`);
            }
            wt("wasm bindInputsOutputs"), Mt.set(t, [c, p, m, g, y, true]);
          }
          s.jsepOnRunStart?.(c), s.webnnOnRunStart?.(c);
          let q;
          g ? q = await s._OrtRunWithBinding(c, g.handle, T, N, x) : q = await s._OrtRun(c, R, v, _, F, T, N, x), q !== 0 && me("failed to call OrtRun().");
          let X = [], B = [];
          _t("wasm ProcessOutputTensor");
          for (let L = 0; L < T; L++) {
            let Q = Number(s.getValue(N + L * u, "*"));
            if (Q === I[L] || A.includes(I[L])) {
              X.push(o[L]), Q !== I[L] && s._OrtReleaseTensor(Q) !== 0 && me("Can't release tensor.");
              continue;
            }
            let Y = s.stackSave(), Z = s.stackAlloc(4 * u), te = false, ae, le = 0;
            try {
              s._OrtGetTensorData(Q, Z, Z + u, Z + 2 * u, Z + 3 * u) !== 0 && me(`Can't access output tensor data on index ${L}.`);
              let ve = u === 4 ? "i32" : "i64", M = Number(s.getValue(Z, ve));
              le = s.getValue(Z + u, "*");
              let G = s.getValue(Z + u * 2, "*"), be = Number(s.getValue(Z + u * 3, ve)), Ee = [];
              for (let he = 0; he < be; he++) Ee.push(Number(s.getValue(G + he * u, ve)));
              s._OrtFree(G) !== 0 && me("Can't free memory for tensor dims.");
              let $e = Ee.reduce((he, Te) => he * Te, 1);
              ae = rt(M);
              let Pe = g?.outputPreferredLocations[n[L]];
              if (ae === "string") {
                if (Pe === "gpu-buffer" || Pe === "ml-tensor") throw new Error("String tensor is not supported on GPU.");
                let he = [];
                for (let Te = 0; Te < $e; Te++) {
                  let qe = s.getValue(le + Te * u, "*"), Ne = s.getValue(le + (Te + 1) * u, "*"), Se = Te === $e - 1 ? void 0 : Ne - qe;
                  he.push(s.UTF8ToString(qe, Se));
                }
                X.push([ae, Ee, he, "cpu"]);
              } else if (Pe === "gpu-buffer" && $e > 0) {
                let he = s.jsepGetBuffer;
                if (!he) throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');
                let Te = he(le), qe = xt(M, $e);
                if (qe === void 0 || !Nr(ae)) throw new Error(`Unsupported data type: ${ae}`);
                te = true, X.push([ae, Ee, { gpuBuffer: Te, download: s.jsepCreateDownloader(Te, qe, ae), dispose: () => {
                  s._OrtReleaseTensor(Q) !== 0 && me("Can't release tensor.");
                } }, "gpu-buffer"]);
              } else if (Pe === "ml-tensor" && $e > 0) {
                let he = s.webnnEnsureTensor, Te = s.webnnIsGraphInputOutputTypeSupported;
                if (!he || !Te) throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');
                if (xt(M, $e) === void 0 || !Vr(ae)) throw new Error(`Unsupported data type: ${ae}`);
                if (!Te(t, ae, false)) throw new Error(`preferredLocation "ml-tensor" for ${ae} output is not supported by current WebNN Context.`);
                let Ne = await he(t, le, M, Ee, false);
                te = true, X.push([ae, Ee, { mlTensor: Ne, download: s.webnnCreateMLTensorDownloader(le, ae), dispose: () => {
                  s.webnnReleaseTensorId(le), s._OrtReleaseTensor(Q);
                } }, "ml-tensor"]);
              } else if (Pe === "ml-tensor-cpu-output" && $e > 0) {
                let he = s.webnnCreateMLTensorDownloader(le, ae)(), Te = X.length;
                te = true, B.push((async () => {
                  let qe = [Te, await he];
                  return s.webnnReleaseTensorId(le), s._OrtReleaseTensor(Q), qe;
                })()), X.push([ae, Ee, [], "cpu"]);
              } else {
                let he = Wt(ae), Te = new he($e);
                new Uint8Array(Te.buffer, Te.byteOffset, Te.byteLength).set(s.HEAPU8.subarray(le, le + Te.byteLength)), X.push([ae, Ee, Te, "cpu"]);
              }
            } finally {
              s.stackRestore(Y), ae === "string" && le && s._free(le), te || s._OrtReleaseTensor(Q);
            }
          }
          g && !y && (s._OrtClearBoundOutputs(g.handle) !== 0 && me("Can't clear bound outputs."), Mt.set(t, [c, p, m, g, y, false]));
          for (let [L, Q] of await Promise.all(B)) X[L][2] = Q;
          return wt("wasm ProcessOutputTensor"), X;
        } finally {
          s.webnnOnRunEnd?.(c), s.stackRestore(z), S.forEach((q) => s._OrtReleaseTensor(q)), I.forEach((q) => s._OrtReleaseTensor(q)), E.forEach((q) => s._free(q)), x !== 0 && s._OrtReleaseRunOptions(x), $.forEach((q) => s._free(q));
        }
      }, Dr = (t) => {
        let e = ye(), r = Mt.get(t);
        if (!r) throw new Error("invalid session id");
        let n = r[0], o = e._OrtEndProfiling(n);
        o === 0 && me("Can't get an profile file name."), e._OrtFree(o);
      }, Mr = (t) => {
        let e = [];
        for (let r of t) {
          let n = r[2];
          !Array.isArray(n) && "buffer" in n && e.push(n.buffer);
        }
        return e;
      };
    });
    No = V(() => {
      "use strict";
      Le();
      Qn();
      vt();
      Ar();
      Rt = () => !!_e.wasm.proxy && typeof document < "u", dr = false, hn = false, gn = false, Uo = /* @__PURE__ */ new Map(), qt = (t, e) => {
        let r = Uo.get(t);
        r ? r.push(e) : Uo.set(t, [e]);
      }, Kt = () => {
        if (dr || !hn || gn || !Fe) throw new Error("worker not ready");
      }, qb = (t) => {
        switch (t.data.type) {
          case "init-wasm":
            dr = false, t.data.err ? (gn = true, Ro[1](t.data.err)) : (hn = true, Ro[0]()), fn && (URL.revokeObjectURL(fn), fn = void 0);
            break;
          case "init-ep":
          case "copy-from":
          case "create":
          case "release":
          case "run":
          case "end-profiling": {
            let e = Uo.get(t.data.type);
            t.data.err ? e.shift()[1](t.data.err) : e.shift()[0](t.data.out);
            break;
          }
          default:
        }
      }, Fc = async () => {
        if (!hn) {
          if (dr) throw new Error("multiple calls to 'initWasm()' detected.");
          if (gn) throw new Error("previous call to 'initWasm()' failed.");
          if (dr = true, Rt()) return new Promise((t, e) => {
            Fe?.terminate(), _s().then(([r, n]) => {
              try {
                Fe = n, Fe.onerror = (i) => e(i), Fe.onmessage = qb, Ro = [t, e];
                let o = { type: "init-wasm", in: _e };
                !o.in.wasm.wasmPaths && (r || Xn) && (o.in.wasm.wasmPaths = { wasm: new URL("ort-wasm-simd-threaded.jsep.wasm", import.meta.url).href }), Fe.postMessage(o), fn = r;
              } catch (o) {
                e(o);
              }
            }, e);
          });
          try {
            await Er(_e.wasm), await kr(_e), hn = true;
          } catch (t) {
            throw gn = true, t;
          } finally {
            dr = false;
          }
        }
      }, qc = async (t) => {
        if (Rt()) return Kt(), new Promise((e, r) => {
          qt("init-ep", [e, r]);
          let n = { type: "init-ep", in: { epName: t, env: _e } };
          Fe.postMessage(n);
        });
        await Pr(_e, t);
      }, Kc = async (t) => Rt() ? (Kt(), new Promise((e, r) => {
        qt("copy-from", [e, r]);
        let n = { type: "copy-from", in: { buffer: t } };
        Fe.postMessage(n, [t.buffer]);
      })) : er(t), jc = async (t, e) => {
        if (Rt()) {
          if (e?.preferredOutputLocation) throw new Error('session option "preferredOutputLocation" is not supported for proxy.');
          return Kt(), new Promise((r, n) => {
            qt("create", [r, n]);
            let o = { type: "create", in: { model: t, options: { ...e } } }, i = [];
            t instanceof Uint8Array && i.push(t.buffer), Fe.postMessage(o, i);
          });
        } else return Or(t, e);
      }, Zc = async (t) => {
        if (Rt()) return Kt(), new Promise((e, r) => {
          qt("release", [e, r]);
          let n = { type: "release", in: t };
          Fe.postMessage(n);
        });
        zr(t);
      }, Qc = async (t, e, r, n, o, i) => {
        if (Rt()) {
          if (r.some((s) => s[3] !== "cpu")) throw new Error("input tensor on GPU is not supported for proxy.");
          if (o.some((s) => s)) throw new Error("pre-allocated output tensor is not supported for proxy.");
          return Kt(), new Promise((s, u) => {
            qt("run", [s, u]);
            let d = r, c = { type: "run", in: { sessionId: t, inputIndices: e, inputs: d, outputIndices: n, options: i } };
            Fe.postMessage(c, Mr(d));
          });
        } else return Br(t, e, r, n, o, i);
      }, Yc = async (t) => {
        if (Rt()) return Kt(), new Promise((e, r) => {
          qt("end-profiling", [e, r]);
          let n = { type: "end-profiling", in: t };
          Fe.postMessage(n);
        });
        Dr(t);
      };
    });
    Jc = V(() => {
      "use strict";
      Le();
      No();
      J();
      Cr();
      ro();
      Xc = (t, e) => {
        switch (t.location) {
          case "cpu":
            return [t.type, t.dims, t.data, "cpu"];
          case "gpu-buffer":
            return [t.type, t.dims, { gpuBuffer: t.gpuBuffer }, "gpu-buffer"];
          case "ml-tensor":
            return [t.type, t.dims, { mlTensor: t.mlTensor }, "ml-tensor"];
          default:
            throw new Error(`invalid data location: ${t.location} for ${e()}`);
        }
      }, Kb = (t) => {
        switch (t[3]) {
          case "cpu":
            return new je(t[0], t[2], t[1]);
          case "gpu-buffer": {
            let e = t[0];
            if (!Nr(e)) throw new Error(`not supported data type: ${e} for deserializing GPU tensor`);
            let { gpuBuffer: r, download: n, dispose: o } = t[2];
            return je.fromGpuBuffer(r, { dataType: e, dims: t[1], download: n, dispose: o });
          }
          case "ml-tensor": {
            let e = t[0];
            if (!Vr(e)) throw new Error(`not supported data type: ${e} for deserializing MLTensor tensor`);
            let { mlTensor: r, download: n, dispose: o } = t[2];
            return je.fromMLTensor(r, { dataType: e, dims: t[1], download: n, dispose: o });
          }
          default:
            throw new Error(`invalid data location: ${t[3]}`);
        }
      }, bn = class {
        async fetchModelAndCopyToWasmMemory(e) {
          return Kc(await nr(e));
        }
        async loadModel(e, r) {
          Ve();
          let n;
          typeof e == "string" ? n = await this.fetchModelAndCopyToWasmMemory(e) : n = e, [this.sessionId, this.inputNames, this.outputNames, this.inputMetadata, this.outputMetadata] = await jc(n, r), Re();
        }
        async dispose() {
          return Zc(this.sessionId);
        }
        async run(e, r, n) {
          Ve();
          let o = [], i = [];
          Object.entries(e).forEach((g) => {
            let y = g[0], b = g[1], _ = this.inputNames.indexOf(y);
            if (_ === -1) throw new Error(`invalid input '${y}'`);
            o.push(b), i.push(_);
          });
          let s = [], u = [];
          Object.entries(r).forEach((g) => {
            let y = g[0], b = g[1], _ = this.outputNames.indexOf(y);
            if (_ === -1) throw new Error(`invalid output '${y}'`);
            s.push(b), u.push(_);
          });
          let d = o.map((g, y) => Xc(g, () => `input "${this.inputNames[i[y]]}"`)), c = s.map((g, y) => g ? Xc(g, () => `output "${this.outputNames[u[y]]}"`) : null), p = await Qc(this.sessionId, i, d, u, c, n), m = {};
          for (let g = 0; g < p.length; g++) m[this.outputNames[u[g]]] = s[g] ?? Kb(p[g]);
          return Re(), m;
        }
        startProfiling() {
        }
        endProfiling() {
          Yc(this.sessionId);
        }
      };
    });
    tp = {};
    Vt(tp, { OnnxruntimeWebAssemblyBackend: () => yn, initializeFlags: () => ep, wasmBackend: () => jb });
    rp = V(() => {
      "use strict";
      Le();
      No();
      Jc();
      ep = () => {
        (typeof _e.wasm.initTimeout != "number" || _e.wasm.initTimeout < 0) && (_e.wasm.initTimeout = 0);
        let t = _e.wasm.simd;
        if (typeof t != "boolean" && t !== void 0 && t !== "fixed" && t !== "relaxed" && (console.warn(`Property "env.wasm.simd" is set to unknown value "${t}". Reset it to \`false\` and ignore SIMD feature checking.`), _e.wasm.simd = false), typeof _e.wasm.proxy != "boolean" && (_e.wasm.proxy = false), typeof _e.wasm.trace != "boolean" && (_e.wasm.trace = false), typeof _e.wasm.numThreads != "number" || !Number.isInteger(_e.wasm.numThreads) || _e.wasm.numThreads <= 0) if (typeof self < "u" && !self.crossOriginIsolated) _e.wasm.numThreads = 1;
        else {
          let e = typeof navigator > "u" ? Gn("node:os").cpus().length : navigator.hardwareConcurrency;
          _e.wasm.numThreads = Math.min(4, Math.ceil((e || 1) / 2));
        }
      }, yn = class {
        async init(e) {
          ep(), await Fc(), await qc(e);
        }
        async createInferenceSessionHandler(e, r) {
          let n = new bn();
          return await n.loadModel(e, r), n;
        }
      }, jb = new yn();
    });
    Le();
    Le();
    Le();
    as = "1.27.0";
    oT = Zn;
    {
      let t = (rp(), Xt(tp)).wasmBackend;
      kt("webgpu", t, 5), kt("webnn", t, 5), kt("cpu", t, 10), kt("wasm", t, 10);
    }
    Object.defineProperty(_e.versions, "web", { value: as, enumerable: true });
  }
});

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/js-yaml/dist/js-yaml.mjs
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var jsYaml = {};
var loader = {};
var common = {};
var hasRequiredCommon;
function requireCommon() {
  if (hasRequiredCommon) return common;
  hasRequiredCommon = 1;
  function isNothing(subject) {
    return typeof subject === "undefined" || subject === null;
  }
  function isObject2(subject) {
    return typeof subject === "object" && subject !== null;
  }
  function toArray(sequence) {
    if (Array.isArray(sequence)) return sequence;
    else if (isNothing(sequence)) return [];
    return [sequence];
  }
  function extend(target, source) {
    if (source) {
      const sourceKeys = Object.keys(source);
      for (let index = 0, length = sourceKeys.length; index < length; index += 1) {
        const key = sourceKeys[index];
        target[key] = source[key];
      }
    }
    return target;
  }
  function repeat(string, count) {
    let result = "";
    for (let cycle = 0; cycle < count; cycle += 1) {
      result += string;
    }
    return result;
  }
  function isNegativeZero(number) {
    return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
  }
  common.isNothing = isNothing;
  common.isObject = isObject2;
  common.toArray = toArray;
  common.repeat = repeat;
  common.isNegativeZero = isNegativeZero;
  common.extend = extend;
  return common;
}
var exception;
var hasRequiredException;
function requireException() {
  if (hasRequiredException) return exception;
  hasRequiredException = 1;
  function formatError(exception2, compact) {
    let where = "";
    const message = exception2.reason || "(unknown reason)";
    if (!exception2.mark) return message;
    if (exception2.mark.name) {
      where += 'in "' + exception2.mark.name + '" ';
    }
    where += "(" + (exception2.mark.line + 1) + ":" + (exception2.mark.column + 1) + ")";
    if (!compact && exception2.mark.snippet) {
      where += "\n\n" + exception2.mark.snippet;
    }
    return message + " " + where;
  }
  function YAMLException2(reason, mark) {
    Error.call(this);
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error().stack || "";
    }
  }
  YAMLException2.prototype = Object.create(Error.prototype);
  YAMLException2.prototype.constructor = YAMLException2;
  YAMLException2.prototype.toString = function toString(compact) {
    return this.name + ": " + formatError(this, compact);
  };
  exception = YAMLException2;
  return exception;
}
var snippet;
var hasRequiredSnippet;
function requireSnippet() {
  if (hasRequiredSnippet) return snippet;
  hasRequiredSnippet = 1;
  const common2 = requireCommon();
  function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
    let head = "";
    let tail = "";
    const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
    if (position - lineStart > maxHalfLength) {
      head = " ... ";
      lineStart = position - maxHalfLength + head.length;
    }
    if (lineEnd - position > maxHalfLength) {
      tail = " ...";
      lineEnd = position + maxHalfLength - tail.length;
    }
    return {
      str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
      pos: position - lineStart + head.length
      // relative position
    };
  }
  function padStart(string, max) {
    return common2.repeat(" ", max - string.length) + string;
  }
  function makeSnippet(mark, options) {
    options = Object.create(options || null);
    if (!mark.buffer) return null;
    if (!options.maxLength) options.maxLength = 79;
    if (typeof options.indent !== "number") options.indent = 1;
    if (typeof options.linesBefore !== "number") options.linesBefore = 3;
    if (typeof options.linesAfter !== "number") options.linesAfter = 2;
    const re2 = /\r?\n|\r|\0/g;
    const lineStarts = [0];
    const lineEnds = [];
    let match;
    let foundLineNo = -1;
    while (match = re2.exec(mark.buffer)) {
      lineEnds.push(match.index);
      lineStarts.push(match.index + match[0].length);
      if (mark.position <= match.index && foundLineNo < 0) {
        foundLineNo = lineStarts.length - 2;
      }
    }
    if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
    let result = "";
    const lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
    const maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
    for (let i = 1; i <= options.linesBefore; i++) {
      if (foundLineNo - i < 0) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo - i],
        lineEnds[foundLineNo - i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]),
        maxLineLength
      );
      result = common2.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line2.str + "\n" + result;
    }
    const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
    result += common2.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + "\n";
    result += common2.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^\n";
    for (let i = 1; i <= options.linesAfter; i++) {
      if (foundLineNo + i >= lineEnds.length) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo + i],
        lineEnds[foundLineNo + i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]),
        maxLineLength
      );
      result += common2.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line2.str + "\n";
    }
    return result.replace(/\n$/, "");
  }
  snippet = makeSnippet;
  return snippet;
}
var type;
var hasRequiredType;
function requireType() {
  if (hasRequiredType) return type;
  hasRequiredType = 1;
  const YAMLException2 = requireException();
  const TYPE_CONSTRUCTOR_OPTIONS = [
    "kind",
    "multi",
    "resolve",
    "construct",
    "instanceOf",
    "predicate",
    "represent",
    "representName",
    "defaultStyle",
    "styleAliases"
  ];
  const YAML_NODE_KINDS = [
    "scalar",
    "sequence",
    "mapping"
  ];
  function compileStyleAliases(map2) {
    const result = {};
    if (map2 !== null) {
      Object.keys(map2).forEach(function(style) {
        map2[style].forEach(function(alias) {
          result[String(alias)] = style;
        });
      });
    }
    return result;
  }
  function Type2(tag, options) {
    options = options || {};
    Object.keys(options).forEach(function(name) {
      if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name) === -1) {
        throw new YAMLException2('Unknown option "' + name + '" is met in definition of "' + tag + '" YAML type.');
      }
    });
    this.options = options;
    this.tag = tag;
    this.kind = options["kind"] || null;
    this.resolve = options["resolve"] || function() {
      return true;
    };
    this.construct = options["construct"] || function(data) {
      return data;
    };
    this.instanceOf = options["instanceOf"] || null;
    this.predicate = options["predicate"] || null;
    this.represent = options["represent"] || null;
    this.representName = options["representName"] || null;
    this.defaultStyle = options["defaultStyle"] || null;
    this.multi = options["multi"] || false;
    this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
    if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
      throw new YAMLException2('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
    }
  }
  type = Type2;
  return type;
}
var schema;
var hasRequiredSchema;
function requireSchema() {
  if (hasRequiredSchema) return schema;
  hasRequiredSchema = 1;
  const YAMLException2 = requireException();
  const Type2 = requireType();
  function compileList(schema2, name) {
    const result = [];
    schema2[name].forEach(function(currentType) {
      let newIndex = result.length;
      result.forEach(function(previousType, previousIndex) {
        if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
          newIndex = previousIndex;
        }
      });
      result[newIndex] = currentType;
    });
    return result;
  }
  function compileMap() {
    const result = {
      scalar: {},
      sequence: {},
      mapping: {},
      fallback: {},
      multi: {
        scalar: [],
        sequence: [],
        mapping: [],
        fallback: []
      }
    };
    function collectType(type2) {
      if (type2.multi) {
        result.multi[type2.kind].push(type2);
        result.multi["fallback"].push(type2);
      } else {
        result[type2.kind][type2.tag] = result["fallback"][type2.tag] = type2;
      }
    }
    for (let index = 0, length = arguments.length; index < length; index += 1) {
      arguments[index].forEach(collectType);
    }
    return result;
  }
  function Schema2(definition) {
    return this.extend(definition);
  }
  Schema2.prototype.extend = function extend(definition) {
    let implicit = [];
    let explicit = [];
    if (definition instanceof Type2) {
      explicit.push(definition);
    } else if (Array.isArray(definition)) {
      explicit = explicit.concat(definition);
    } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
      if (definition.implicit) implicit = implicit.concat(definition.implicit);
      if (definition.explicit) explicit = explicit.concat(definition.explicit);
    } else {
      throw new YAMLException2("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
    }
    implicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
      if (type2.loadKind && type2.loadKind !== "scalar") {
        throw new YAMLException2("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
      }
      if (type2.multi) {
        throw new YAMLException2("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
      }
    });
    explicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
    });
    const result = Object.create(Schema2.prototype);
    result.implicit = (this.implicit || []).concat(implicit);
    result.explicit = (this.explicit || []).concat(explicit);
    result.compiledImplicit = compileList(result, "implicit");
    result.compiledExplicit = compileList(result, "explicit");
    result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
    return result;
  };
  schema = Schema2;
  return schema;
}
var str;
var hasRequiredStr;
function requireStr() {
  if (hasRequiredStr) return str;
  hasRequiredStr = 1;
  const Type2 = requireType();
  str = new Type2("tag:yaml.org,2002:str", {
    kind: "scalar",
    construct: function(data) {
      return data !== null ? data : "";
    }
  });
  return str;
}
var seq;
var hasRequiredSeq;
function requireSeq() {
  if (hasRequiredSeq) return seq;
  hasRequiredSeq = 1;
  const Type2 = requireType();
  seq = new Type2("tag:yaml.org,2002:seq", {
    kind: "sequence",
    construct: function(data) {
      return data !== null ? data : [];
    }
  });
  return seq;
}
var map;
var hasRequiredMap;
function requireMap() {
  if (hasRequiredMap) return map;
  hasRequiredMap = 1;
  const Type2 = requireType();
  map = new Type2("tag:yaml.org,2002:map", {
    kind: "mapping",
    construct: function(data) {
      return data !== null ? data : {};
    }
  });
  return map;
}
var failsafe;
var hasRequiredFailsafe;
function requireFailsafe() {
  if (hasRequiredFailsafe) return failsafe;
  hasRequiredFailsafe = 1;
  const Schema2 = requireSchema();
  failsafe = new Schema2({
    explicit: [
      requireStr(),
      requireSeq(),
      requireMap()
    ]
  });
  return failsafe;
}
var _null;
var hasRequired_null;
function require_null() {
  if (hasRequired_null) return _null;
  hasRequired_null = 1;
  const Type2 = requireType();
  function resolveYamlNull(data) {
    if (data === null) return true;
    const max = data.length;
    return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
  }
  function constructYamlNull() {
    return null;
  }
  function isNull(object) {
    return object === null;
  }
  _null = new Type2("tag:yaml.org,2002:null", {
    kind: "scalar",
    resolve: resolveYamlNull,
    construct: constructYamlNull,
    predicate: isNull,
    represent: {
      canonical: function() {
        return "~";
      },
      lowercase: function() {
        return "null";
      },
      uppercase: function() {
        return "NULL";
      },
      camelcase: function() {
        return "Null";
      },
      empty: function() {
        return "";
      }
    },
    defaultStyle: "lowercase"
  });
  return _null;
}
var bool;
var hasRequiredBool;
function requireBool() {
  if (hasRequiredBool) return bool;
  hasRequiredBool = 1;
  const Type2 = requireType();
  function resolveYamlBoolean(data) {
    if (data === null) return false;
    const max = data.length;
    return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
  }
  function constructYamlBoolean(data) {
    return data === "true" || data === "True" || data === "TRUE";
  }
  function isBoolean(object) {
    return Object.prototype.toString.call(object) === "[object Boolean]";
  }
  bool = new Type2("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: resolveYamlBoolean,
    construct: constructYamlBoolean,
    predicate: isBoolean,
    represent: {
      lowercase: function(object) {
        return object ? "true" : "false";
      },
      uppercase: function(object) {
        return object ? "TRUE" : "FALSE";
      },
      camelcase: function(object) {
        return object ? "True" : "False";
      }
    },
    defaultStyle: "lowercase"
  });
  return bool;
}
var int;
var hasRequiredInt;
function requireInt() {
  if (hasRequiredInt) return int;
  hasRequiredInt = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  function isHexCode(c) {
    return c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102;
  }
  function isOctCode(c) {
    return c >= 48 && c <= 55;
  }
  function isDecCode(c) {
    return c >= 48 && c <= 57;
  }
  function resolveYamlInteger(data) {
    if (data === null) return false;
    const max = data.length;
    let index = 0;
    let hasDigits = false;
    if (!max) return false;
    let ch2 = data[index];
    if (ch2 === "-" || ch2 === "+") {
      ch2 = data[++index];
    }
    if (ch2 === "0") {
      if (index + 1 === max) return true;
      ch2 = data[++index];
      if (ch2 === "b") {
        index++;
        for (; index < max; index++) {
          ch2 = data[index];
          if (ch2 !== "0" && ch2 !== "1") return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch2 === "x") {
        index++;
        for (; index < max; index++) {
          if (!isHexCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch2 === "o") {
        index++;
        for (; index < max; index++) {
          if (!isOctCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
    }
    for (; index < max; index++) {
      if (!isDecCode(data.charCodeAt(index))) {
        return false;
      }
      hasDigits = true;
    }
    if (!hasDigits) return false;
    return isFinite(parseYamlInteger(data));
  }
  function parseYamlInteger(data) {
    let value = data;
    let sign = 1;
    let ch2 = value[0];
    if (ch2 === "-" || ch2 === "+") {
      if (ch2 === "-") sign = -1;
      value = value.slice(1);
      ch2 = value[0];
    }
    if (value === "0") return 0;
    if (ch2 === "0") {
      if (value[1] === "b") return sign * parseInt(value.slice(2), 2);
      if (value[1] === "x") return sign * parseInt(value.slice(2), 16);
      if (value[1] === "o") return sign * parseInt(value.slice(2), 8);
    }
    return sign * parseInt(value, 10);
  }
  function constructYamlInteger(data) {
    return parseYamlInteger(data);
  }
  function isInteger(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common2.isNegativeZero(object));
  }
  int = new Type2("tag:yaml.org,2002:int", {
    kind: "scalar",
    resolve: resolveYamlInteger,
    construct: constructYamlInteger,
    predicate: isInteger,
    represent: {
      binary: function(obj) {
        return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
      },
      octal: function(obj) {
        return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
      },
      decimal: function(obj) {
        return obj.toString(10);
      },
      hexadecimal: function(obj) {
        return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
      }
    },
    defaultStyle: "decimal",
    styleAliases: {
      binary: [2, "bin"],
      octal: [8, "oct"],
      decimal: [10, "dec"],
      hexadecimal: [16, "hex"]
    }
  });
  return int;
}
var float;
var hasRequiredFloat;
function requireFloat() {
  if (hasRequiredFloat) return float;
  hasRequiredFloat = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  const YAML_FLOAT_PATTERN = new RegExp(
    // 2.5e4, 2.5 and integers
    "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  const YAML_FLOAT_SPECIAL_PATTERN = new RegExp(
    "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  function resolveYamlFloat(data) {
    if (data === null) return false;
    if (!YAML_FLOAT_PATTERN.test(data)) {
      return false;
    }
    if (isFinite(parseFloat(data, 10))) {
      return true;
    }
    return YAML_FLOAT_SPECIAL_PATTERN.test(data);
  }
  function constructYamlFloat(data) {
    let value = data.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".indexOf(value[0]) >= 0) {
      value = value.slice(1);
    }
    if (value === ".inf") {
      return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    } else if (value === ".nan") {
      return NaN;
    }
    return sign * parseFloat(value, 10);
  }
  const SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
  function representYamlFloat(object, style) {
    if (isNaN(object)) {
      switch (style) {
        case "lowercase":
          return ".nan";
        case "uppercase":
          return ".NAN";
        case "camelcase":
          return ".NaN";
      }
    } else if (Number.POSITIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return ".inf";
        case "uppercase":
          return ".INF";
        case "camelcase":
          return ".Inf";
      }
    } else if (Number.NEGATIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return "-.inf";
        case "uppercase":
          return "-.INF";
        case "camelcase":
          return "-.Inf";
      }
    } else if (common2.isNegativeZero(object)) {
      return "-0.0";
    }
    const res = object.toString(10);
    return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
  }
  function isFloat(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common2.isNegativeZero(object));
  }
  float = new Type2("tag:yaml.org,2002:float", {
    kind: "scalar",
    resolve: resolveYamlFloat,
    construct: constructYamlFloat,
    predicate: isFloat,
    represent: representYamlFloat,
    defaultStyle: "lowercase"
  });
  return float;
}
var json;
var hasRequiredJson;
function requireJson() {
  if (hasRequiredJson) return json;
  hasRequiredJson = 1;
  json = requireFailsafe().extend({
    implicit: [
      require_null(),
      requireBool(),
      requireInt(),
      requireFloat()
    ]
  });
  return json;
}
var core;
var hasRequiredCore;
function requireCore() {
  if (hasRequiredCore) return core;
  hasRequiredCore = 1;
  core = requireJson();
  return core;
}
var timestamp;
var hasRequiredTimestamp;
function requireTimestamp() {
  if (hasRequiredTimestamp) return timestamp;
  hasRequiredTimestamp = 1;
  const Type2 = requireType();
  const YAML_DATE_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
  );
  const YAML_TIMESTAMP_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
  );
  function resolveYamlTimestamp(data) {
    if (data === null) return false;
    if (YAML_DATE_REGEXP.exec(data) !== null) return true;
    if (YAML_TIMESTAMP_REGEXP.exec(data) !== null) return true;
    return false;
  }
  function constructYamlTimestamp(data) {
    let fraction = 0;
    let delta = null;
    let match = YAML_DATE_REGEXP.exec(data);
    if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(data);
    if (match === null) throw new Error("Date resolve error");
    const year = +match[1];
    const month = +match[2] - 1;
    const day = +match[3];
    if (!match[4]) {
      return new Date(Date.UTC(year, month, day));
    }
    const hour = +match[4];
    const minute = +match[5];
    const second = +match[6];
    if (match[7]) {
      fraction = match[7].slice(0, 3);
      while (fraction.length < 3) {
        fraction += "0";
      }
      fraction = +fraction;
    }
    if (match[9]) {
      const tzHour = +match[10];
      const tzMinute = +(match[11] || 0);
      delta = (tzHour * 60 + tzMinute) * 6e4;
      if (match[9] === "-") delta = -delta;
    }
    const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
    if (delta) date.setTime(date.getTime() - delta);
    return date;
  }
  function representYamlTimestamp(object) {
    return object.toISOString();
  }
  timestamp = new Type2("tag:yaml.org,2002:timestamp", {
    kind: "scalar",
    resolve: resolveYamlTimestamp,
    construct: constructYamlTimestamp,
    instanceOf: Date,
    represent: representYamlTimestamp
  });
  return timestamp;
}
var merge;
var hasRequiredMerge;
function requireMerge() {
  if (hasRequiredMerge) return merge;
  hasRequiredMerge = 1;
  const Type2 = requireType();
  function resolveYamlMerge(data) {
    return data === "<<" || data === null;
  }
  merge = new Type2("tag:yaml.org,2002:merge", {
    kind: "scalar",
    resolve: resolveYamlMerge
  });
  return merge;
}
var binary;
var hasRequiredBinary;
function requireBinary() {
  if (hasRequiredBinary) return binary;
  hasRequiredBinary = 1;
  const Type2 = requireType();
  const BASE64_MAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";
  function resolveYamlBinary(data) {
    if (data === null) return false;
    let bitlen = 0;
    const max = data.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      const code = map2.indexOf(data.charAt(idx));
      if (code > 64) continue;
      if (code < 0) return false;
      bitlen += 6;
    }
    return bitlen % 8 === 0;
  }
  function constructYamlBinary(data) {
    const input = data.replace(/[\r\n=]/g, "");
    const max = input.length;
    const map2 = BASE64_MAP;
    let bits = 0;
    const result = [];
    for (let idx = 0; idx < max; idx++) {
      if (idx % 4 === 0 && idx) {
        result.push(bits >> 16 & 255);
        result.push(bits >> 8 & 255);
        result.push(bits & 255);
      }
      bits = bits << 6 | map2.indexOf(input.charAt(idx));
    }
    const tailbits = max % 4 * 6;
    if (tailbits === 0) {
      result.push(bits >> 16 & 255);
      result.push(bits >> 8 & 255);
      result.push(bits & 255);
    } else if (tailbits === 18) {
      result.push(bits >> 10 & 255);
      result.push(bits >> 2 & 255);
    } else if (tailbits === 12) {
      result.push(bits >> 4 & 255);
    }
    return new Uint8Array(result);
  }
  function representYamlBinary(object) {
    let result = "";
    let bits = 0;
    const max = object.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      if (idx % 3 === 0 && idx) {
        result += map2[bits >> 18 & 63];
        result += map2[bits >> 12 & 63];
        result += map2[bits >> 6 & 63];
        result += map2[bits & 63];
      }
      bits = (bits << 8) + object[idx];
    }
    const tail = max % 3;
    if (tail === 0) {
      result += map2[bits >> 18 & 63];
      result += map2[bits >> 12 & 63];
      result += map2[bits >> 6 & 63];
      result += map2[bits & 63];
    } else if (tail === 2) {
      result += map2[bits >> 10 & 63];
      result += map2[bits >> 4 & 63];
      result += map2[bits << 2 & 63];
      result += map2[64];
    } else if (tail === 1) {
      result += map2[bits >> 2 & 63];
      result += map2[bits << 4 & 63];
      result += map2[64];
      result += map2[64];
    }
    return result;
  }
  function isBinary(obj) {
    return Object.prototype.toString.call(obj) === "[object Uint8Array]";
  }
  binary = new Type2("tag:yaml.org,2002:binary", {
    kind: "scalar",
    resolve: resolveYamlBinary,
    construct: constructYamlBinary,
    predicate: isBinary,
    represent: representYamlBinary
  });
  return binary;
}
var omap;
var hasRequiredOmap;
function requireOmap() {
  if (hasRequiredOmap) return omap;
  hasRequiredOmap = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const _toString = Object.prototype.toString;
  function resolveYamlOmap(data) {
    if (data === null) return true;
    const objectKeys = {};
    const object = data;
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      let pairHasKey = false;
      if (_toString.call(pair) !== "[object Object]") return false;
      let pairKey;
      for (pairKey in pair) {
        if (_hasOwnProperty.call(pair, pairKey)) {
          if (!pairHasKey) pairHasKey = true;
          else return false;
        }
      }
      if (!pairHasKey) return false;
      if (_hasOwnProperty.call(objectKeys, pairKey)) return false;
      Object.defineProperty(objectKeys, pairKey, { value: true });
    }
    return true;
  }
  function constructYamlOmap(data) {
    return data !== null ? data : [];
  }
  omap = new Type2("tag:yaml.org,2002:omap", {
    kind: "sequence",
    resolve: resolveYamlOmap,
    construct: constructYamlOmap
  });
  return omap;
}
var pairs;
var hasRequiredPairs;
function requirePairs() {
  if (hasRequiredPairs) return pairs;
  hasRequiredPairs = 1;
  const Type2 = requireType();
  const _toString = Object.prototype.toString;
  function resolveYamlPairs(data) {
    if (data === null) return true;
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      if (_toString.call(pair) !== "[object Object]") return false;
      const keys = Object.keys(pair);
      if (keys.length !== 1) return false;
      result[index] = [keys[0], pair[keys[0]]];
    }
    return true;
  }
  function constructYamlPairs(data) {
    if (data === null) return [];
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      const keys = Object.keys(pair);
      result[index] = [keys[0], pair[keys[0]]];
    }
    return result;
  }
  pairs = new Type2("tag:yaml.org,2002:pairs", {
    kind: "sequence",
    resolve: resolveYamlPairs,
    construct: constructYamlPairs
  });
  return pairs;
}
var set;
var hasRequiredSet;
function requireSet() {
  if (hasRequiredSet) return set;
  hasRequiredSet = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  function resolveYamlSet(data) {
    if (data === null) return true;
    const object = data;
    for (const key in object) {
      if (_hasOwnProperty.call(object, key)) {
        if (object[key] !== null) return false;
      }
    }
    return true;
  }
  function constructYamlSet(data) {
    return data !== null ? data : {};
  }
  set = new Type2("tag:yaml.org,2002:set", {
    kind: "mapping",
    resolve: resolveYamlSet,
    construct: constructYamlSet
  });
  return set;
}
var _default;
var hasRequired_default;
function require_default() {
  if (hasRequired_default) return _default;
  hasRequired_default = 1;
  _default = requireCore().extend({
    implicit: [
      requireTimestamp(),
      requireMerge()
    ],
    explicit: [
      requireBinary(),
      requireOmap(),
      requirePairs(),
      requireSet()
    ]
  });
  return _default;
}
var hasRequiredLoader;
function requireLoader() {
  if (hasRequiredLoader) return loader;
  hasRequiredLoader = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const makeSnippet = requireSnippet();
  const DEFAULT_SCHEMA2 = require_default();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CONTEXT_FLOW_IN = 1;
  const CONTEXT_FLOW_OUT = 2;
  const CONTEXT_BLOCK_IN = 3;
  const CONTEXT_BLOCK_OUT = 4;
  const CHOMPING_CLIP = 1;
  const CHOMPING_STRIP = 2;
  const CHOMPING_KEEP = 3;
  const PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
  const PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
  const PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
  const PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
  const PATTERN_TAG_URI = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
  function _class(obj) {
    return Object.prototype.toString.call(obj);
  }
  function isEol(c) {
    return c === 10 || c === 13;
  }
  function isWhiteSpace(c) {
    return c === 9 || c === 32;
  }
  function isWsOrEol(c) {
    return c === 9 || c === 32 || c === 10 || c === 13;
  }
  function isFlowIndicator(c) {
    return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
  }
  function fromHexCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    const lc2 = c | 32;
    if (lc2 >= 97 && lc2 <= 102) {
      return lc2 - 97 + 10;
    }
    return -1;
  }
  function escapedHexLen(c) {
    if (c === 120) {
      return 2;
    }
    if (c === 117) {
      return 4;
    }
    if (c === 85) {
      return 8;
    }
    return 0;
  }
  function fromDecimalCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    return -1;
  }
  function simpleEscapeSequence(c) {
    switch (c) {
      case 48:
        return "\0";
      case 97:
        return "\x07";
      case 98:
        return "\b";
      case 116:
        return "	";
      case 9:
        return "	";
      case 110:
        return "\n";
      case 118:
        return "\v";
      case 102:
        return "\f";
      case 114:
        return "\r";
      case 101:
        return "\x1B";
      case 32:
        return " ";
      case 34:
        return '"';
      case 47:
        return "/";
      case 92:
        return "\\";
      case 78:
        return "\x85";
      case 95:
        return "\xA0";
      case 76:
        return "\u2028";
      case 80:
        return "\u2029";
      default:
        return "";
    }
  }
  function charFromCodepoint(c) {
    if (c <= 65535) {
      return String.fromCharCode(c);
    }
    return String.fromCharCode(
      (c - 65536 >> 10) + 55296,
      (c - 65536 & 1023) + 56320
    );
  }
  function setProperty(object, key, value) {
    if (key === "__proto__") {
      Object.defineProperty(object, key, {
        configurable: true,
        enumerable: true,
        writable: true,
        value
      });
    } else {
      object[key] = value;
    }
  }
  const simpleEscapeCheck = new Array(256);
  const simpleEscapeMap = new Array(256);
  for (let i = 0; i < 256; i++) {
    simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
    simpleEscapeMap[i] = simpleEscapeSequence(i);
  }
  function State(input, options) {
    this.input = input;
    this.filename = options["filename"] || null;
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.onWarning = options["onWarning"] || null;
    this.legacy = options["legacy"] || false;
    this.json = options["json"] || false;
    this.listener = options["listener"] || null;
    this.maxDepth = typeof options["maxDepth"] === "number" ? options["maxDepth"] : 100;
    this.maxTotalMergeKeys = typeof options["maxTotalMergeKeys"] === "number" ? options["maxTotalMergeKeys"] : 1e4;
    this.implicitTypes = this.schema.compiledImplicit;
    this.typeMap = this.schema.compiledTypeMap;
    this.length = input.length;
    this.position = 0;
    this.line = 0;
    this.lineStart = 0;
    this.lineIndent = 0;
    this.depth = 0;
    this.totalMergeKeys = 0;
    this.firstTabInLine = -1;
    this.documents = [];
    this.anchorMapTransactions = [];
  }
  function generateError(state, message) {
    const mark = {
      name: state.filename,
      buffer: state.input.slice(0, -1),
      // omit trailing \0
      position: state.position,
      line: state.line,
      column: state.position - state.lineStart
    };
    mark.snippet = makeSnippet(mark);
    return new YAMLException2(message, mark);
  }
  function throwError(state, message) {
    throw generateError(state, message);
  }
  function throwWarning(state, message) {
    if (state.onWarning) {
      state.onWarning.call(null, generateError(state, message));
    }
  }
  function storeAnchor(state, name, value) {
    const transactions = state.anchorMapTransactions;
    if (transactions.length !== 0) {
      const transaction = transactions[transactions.length - 1];
      if (!_hasOwnProperty.call(transaction, name)) {
        transaction[name] = {
          existed: _hasOwnProperty.call(state.anchorMap, name),
          value: state.anchorMap[name]
        };
      }
    }
    state.anchorMap[name] = value;
  }
  function beginAnchorTransaction(state) {
    state.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
  }
  function commitAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const transactions = state.anchorMapTransactions;
    if (transactions.length === 0) return;
    const parent = transactions[transactions.length - 1];
    const names = Object.keys(transaction);
    for (let index = 0, length = names.length; index < length; index += 1) {
      const name = names[index];
      if (!_hasOwnProperty.call(parent, name)) {
        parent[name] = transaction[name];
      }
    }
  }
  function rollbackAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const names = Object.keys(transaction);
    for (let index = names.length - 1; index >= 0; index -= 1) {
      const entry = transaction[names[index]];
      if (entry.existed) {
        state.anchorMap[names[index]] = entry.value;
      } else {
        delete state.anchorMap[names[index]];
      }
    }
  }
  function snapshotState(state) {
    return {
      position: state.position,
      line: state.line,
      lineStart: state.lineStart,
      lineIndent: state.lineIndent,
      firstTabInLine: state.firstTabInLine,
      tag: state.tag,
      anchor: state.anchor,
      kind: state.kind,
      result: state.result
    };
  }
  function restoreState(state, snapshot) {
    state.position = snapshot.position;
    state.line = snapshot.line;
    state.lineStart = snapshot.lineStart;
    state.lineIndent = snapshot.lineIndent;
    state.firstTabInLine = snapshot.firstTabInLine;
    state.tag = snapshot.tag;
    state.anchor = snapshot.anchor;
    state.kind = snapshot.kind;
    state.result = snapshot.result;
  }
  const directiveHandlers = {
    YAML: function handleYamlDirective(state, name, args) {
      if (state.version !== null) {
        throwError(state, "duplication of %YAML directive");
      }
      if (args.length !== 1) {
        throwError(state, "YAML directive accepts exactly one argument");
      }
      const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
      if (match === null) {
        throwError(state, "ill-formed argument of the YAML directive");
      }
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      if (major !== 1) {
        throwError(state, "unacceptable YAML version of the document");
      }
      state.version = args[0];
      state.checkLineBreaks = minor < 2;
      if (minor !== 1 && minor !== 2) {
        throwWarning(state, "unsupported YAML version of the document");
      }
    },
    TAG: function handleTagDirective(state, name, args) {
      let prefix;
      if (args.length !== 2) {
        throwError(state, "TAG directive accepts exactly two arguments");
      }
      const handle = args[0];
      prefix = args[1];
      if (!PATTERN_TAG_HANDLE.test(handle)) {
        throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
      }
      if (_hasOwnProperty.call(state.tagMap, handle)) {
        throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
      }
      if (!PATTERN_TAG_URI.test(prefix)) {
        throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
      }
      try {
        prefix = decodeURIComponent(prefix);
      } catch (err) {
        throwError(state, "tag prefix is malformed: " + prefix);
      }
      state.tagMap[handle] = prefix;
    }
  };
  function captureSegment(state, start, end, checkJson) {
    if (start < end) {
      const _result = state.input.slice(start, end);
      if (checkJson) {
        for (let _position = 0, _length = _result.length; _position < _length; _position += 1) {
          const _character = _result.charCodeAt(_position);
          if (!(_character === 9 || _character >= 32 && _character <= 1114111)) {
            throwError(state, "expected valid JSON character");
          }
        }
      } else if (PATTERN_NON_PRINTABLE.test(_result)) {
        throwError(state, "the stream contains non-printable characters");
      }
      state.result += _result;
    }
  }
  function mergeMappings(state, destination, source, overridableKeys) {
    if (!common2.isObject(source)) {
      throwError(state, "cannot merge mappings; the provided source object is unacceptable");
    }
    const sourceKeys = Object.keys(source);
    for (let index = 0, quantity = sourceKeys.length; index < quantity; index += 1) {
      const key = sourceKeys[index];
      if (state.maxTotalMergeKeys !== -1 && ++state.totalMergeKeys > state.maxTotalMergeKeys) {
        throwError(state, "merge keys exceeded maxTotalMergeKeys (" + state.maxTotalMergeKeys + ")");
      }
      if (!_hasOwnProperty.call(destination, key)) {
        setProperty(destination, key, source[key]);
        overridableKeys[key] = true;
      }
    }
  }
  function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
    if (Array.isArray(keyNode)) {
      keyNode = Array.prototype.slice.call(keyNode);
      for (let index = 0, quantity = keyNode.length; index < quantity; index += 1) {
        if (Array.isArray(keyNode[index])) {
          throwError(state, "nested arrays are not supported inside keys");
        }
        if (typeof keyNode === "object" && _class(keyNode[index]) === "[object Object]") {
          keyNode[index] = "[object Object]";
        }
      }
    }
    if (typeof keyNode === "object" && _class(keyNode) === "[object Object]") {
      keyNode = "[object Object]";
    }
    keyNode = String(keyNode);
    if (_result === null) {
      _result = {};
    }
    if (keyTag === "tag:yaml.org,2002:merge") {
      if (Array.isArray(valueNode)) {
        for (let index = 0, quantity = valueNode.length; index < quantity; index += 1) {
          mergeMappings(state, _result, valueNode[index], overridableKeys);
        }
      } else {
        mergeMappings(state, _result, valueNode, overridableKeys);
      }
    } else {
      if (!state.json && !_hasOwnProperty.call(overridableKeys, keyNode) && _hasOwnProperty.call(_result, keyNode)) {
        state.line = startLine || state.line;
        state.lineStart = startLineStart || state.lineStart;
        state.position = startPos || state.position;
        throwError(state, "duplicated mapping key");
      }
      setProperty(_result, keyNode, valueNode);
      delete overridableKeys[keyNode];
    }
    return _result;
  }
  function readLineBreak(state) {
    const ch2 = state.input.charCodeAt(state.position);
    if (ch2 === 10) {
      state.position++;
    } else if (ch2 === 13) {
      state.position++;
      if (state.input.charCodeAt(state.position) === 10) {
        state.position++;
      }
    } else {
      throwError(state, "a line break is expected");
    }
    state.line += 1;
    state.lineStart = state.position;
    state.firstTabInLine = -1;
  }
  function skipSeparationSpace(state, allowComments, checkIndent) {
    let lineBreaks = 0;
    let ch2 = state.input.charCodeAt(state.position);
    while (ch2 !== 0) {
      while (isWhiteSpace(ch2)) {
        if (ch2 === 9 && state.firstTabInLine === -1) {
          state.firstTabInLine = state.position;
        }
        ch2 = state.input.charCodeAt(++state.position);
      }
      if (allowComments && ch2 === 35) {
        do {
          ch2 = state.input.charCodeAt(++state.position);
        } while (ch2 !== 10 && ch2 !== 13 && ch2 !== 0);
      }
      if (isEol(ch2)) {
        readLineBreak(state);
        ch2 = state.input.charCodeAt(state.position);
        lineBreaks++;
        state.lineIndent = 0;
        while (ch2 === 32) {
          state.lineIndent++;
          ch2 = state.input.charCodeAt(++state.position);
        }
      } else {
        break;
      }
    }
    if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
      throwWarning(state, "deficient indentation");
    }
    return lineBreaks;
  }
  function testDocumentSeparator(state) {
    let _position = state.position;
    let ch2 = state.input.charCodeAt(_position);
    if ((ch2 === 45 || ch2 === 46) && ch2 === state.input.charCodeAt(_position + 1) && ch2 === state.input.charCodeAt(_position + 2)) {
      _position += 3;
      ch2 = state.input.charCodeAt(_position);
      if (ch2 === 0 || isWsOrEol(ch2)) {
        return true;
      }
    }
    return false;
  }
  function writeFoldedLines(state, count) {
    if (count === 1) {
      state.result += " ";
    } else if (count > 1) {
      state.result += common2.repeat("\n", count - 1);
    }
  }
  function readPlainScalar(state, nodeIndent, withinFlowCollection) {
    let captureStart;
    let captureEnd;
    let hasPendingContent;
    let _line;
    let _lineStart;
    let _lineIndent;
    const _kind = state.kind;
    const _result = state.result;
    let ch2 = state.input.charCodeAt(state.position);
    if (isWsOrEol(ch2) || isFlowIndicator(ch2) || ch2 === 35 || ch2 === 38 || ch2 === 42 || ch2 === 33 || ch2 === 124 || ch2 === 62 || ch2 === 39 || ch2 === 34 || ch2 === 37 || ch2 === 64 || ch2 === 96) {
      return false;
    }
    if (ch2 === 63 || ch2 === 45) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
        return false;
      }
    }
    state.kind = "scalar";
    state.result = "";
    captureStart = captureEnd = state.position;
    hasPendingContent = false;
    while (ch2 !== 0) {
      if (ch2 === 58) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
          break;
        }
      } else if (ch2 === 35) {
        const preceding = state.input.charCodeAt(state.position - 1);
        if (isWsOrEol(preceding)) {
          break;
        }
      } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && isFlowIndicator(ch2)) {
        break;
      } else if (isEol(ch2)) {
        _line = state.line;
        _lineStart = state.lineStart;
        _lineIndent = state.lineIndent;
        skipSeparationSpace(state, false, -1);
        if (state.lineIndent >= nodeIndent) {
          hasPendingContent = true;
          ch2 = state.input.charCodeAt(state.position);
          continue;
        } else {
          state.position = captureEnd;
          state.line = _line;
          state.lineStart = _lineStart;
          state.lineIndent = _lineIndent;
          break;
        }
      }
      if (hasPendingContent) {
        captureSegment(state, captureStart, captureEnd, false);
        writeFoldedLines(state, state.line - _line);
        captureStart = captureEnd = state.position;
        hasPendingContent = false;
      }
      if (!isWhiteSpace(ch2)) {
        captureEnd = state.position + 1;
      }
      ch2 = state.input.charCodeAt(++state.position);
    }
    captureSegment(state, captureStart, captureEnd, false);
    if (state.result) {
      return true;
    }
    state.kind = _kind;
    state.result = _result;
    return false;
  }
  function readSingleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 !== 39) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch2 = state.input.charCodeAt(state.position)) !== 0) {
      if (ch2 === 39) {
        captureSegment(state, captureStart, state.position, true);
        ch2 = state.input.charCodeAt(++state.position);
        if (ch2 === 39) {
          captureStart = state.position;
          state.position++;
          captureEnd = state.position;
        } else {
          return true;
        }
      } else if (isEol(ch2)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a single quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch2)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a single quoted scalar");
  }
  function readDoubleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let tmp;
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 !== 34) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch2 = state.input.charCodeAt(state.position)) !== 0) {
      if (ch2 === 34) {
        captureSegment(state, captureStart, state.position, true);
        state.position++;
        return true;
      } else if (ch2 === 92) {
        captureSegment(state, captureStart, state.position, true);
        ch2 = state.input.charCodeAt(++state.position);
        if (isEol(ch2)) {
          skipSeparationSpace(state, false, nodeIndent);
        } else if (ch2 < 256 && simpleEscapeCheck[ch2]) {
          state.result += simpleEscapeMap[ch2];
          state.position++;
        } else if ((tmp = escapedHexLen(ch2)) > 0) {
          let hexLength = tmp;
          let hexResult = 0;
          for (; hexLength > 0; hexLength--) {
            ch2 = state.input.charCodeAt(++state.position);
            if ((tmp = fromHexCode(ch2)) >= 0) {
              hexResult = (hexResult << 4) + tmp;
            } else {
              throwError(state, "expected hexadecimal character");
            }
          }
          state.result += charFromCodepoint(hexResult);
          state.position++;
        } else {
          throwError(state, "unknown escape sequence");
        }
        captureStart = captureEnd = state.position;
      } else if (isEol(ch2)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a double quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch2)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a double quoted scalar");
  }
  function readFlowCollection(state, nodeIndent) {
    let readNext = true;
    let _line;
    let _lineStart;
    let _pos;
    const _tag = state.tag;
    let _result;
    const _anchor = state.anchor;
    let terminator;
    let isPair;
    let isExplicitPair;
    let isMapping;
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyNode;
    let keyTag;
    let valueNode;
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 === 91) {
      terminator = 93;
      isMapping = false;
      _result = [];
    } else if (ch2 === 123) {
      terminator = 125;
      isMapping = true;
      _result = {};
    } else {
      return false;
    }
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    ch2 = state.input.charCodeAt(++state.position);
    while (ch2 !== 0) {
      skipSeparationSpace(state, true, nodeIndent);
      ch2 = state.input.charCodeAt(state.position);
      if (ch2 === terminator) {
        state.position++;
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = isMapping ? "mapping" : "sequence";
        state.result = _result;
        return true;
      } else if (!readNext) {
        throwError(state, "missed comma between flow collection entries");
      } else if (ch2 === 44) {
        throwError(state, "expected the node content, but found ','");
      }
      keyTag = keyNode = valueNode = null;
      isPair = isExplicitPair = false;
      if (ch2 === 63) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following)) {
          isPair = isExplicitPair = true;
          state.position++;
          skipSeparationSpace(state, true, nodeIndent);
        }
      }
      _line = state.line;
      _lineStart = state.lineStart;
      _pos = state.position;
      composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
      keyTag = state.tag;
      keyNode = state.result;
      skipSeparationSpace(state, true, nodeIndent);
      ch2 = state.input.charCodeAt(state.position);
      if ((isExplicitPair || state.line === _line) && ch2 === 58) {
        isPair = true;
        ch2 = state.input.charCodeAt(++state.position);
        skipSeparationSpace(state, true, nodeIndent);
        composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
        valueNode = state.result;
      }
      if (isMapping) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
      } else if (isPair) {
        _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
      } else {
        _result.push(keyNode);
      }
      skipSeparationSpace(state, true, nodeIndent);
      ch2 = state.input.charCodeAt(state.position);
      if (ch2 === 44) {
        readNext = true;
        ch2 = state.input.charCodeAt(++state.position);
      } else {
        readNext = false;
      }
    }
    throwError(state, "unexpected end of the stream within a flow collection");
  }
  function readBlockScalar(state, nodeIndent) {
    let folding;
    let chomping = CHOMPING_CLIP;
    let didReadContent = false;
    let detectedIndent = false;
    let textIndent = nodeIndent;
    let emptyLines = 0;
    let atMoreIndented = false;
    let tmp;
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 === 124) {
      folding = false;
    } else if (ch2 === 62) {
      folding = true;
    } else {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    while (ch2 !== 0) {
      ch2 = state.input.charCodeAt(++state.position);
      if (ch2 === 43 || ch2 === 45) {
        if (CHOMPING_CLIP === chomping) {
          chomping = ch2 === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
        } else {
          throwError(state, "repeat of a chomping mode identifier");
        }
      } else if ((tmp = fromDecimalCode(ch2)) >= 0) {
        if (tmp === 0) {
          throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
        } else if (!detectedIndent) {
          textIndent = nodeIndent + tmp - 1;
          detectedIndent = true;
        } else {
          throwError(state, "repeat of an indentation width identifier");
        }
      } else {
        break;
      }
    }
    if (isWhiteSpace(ch2)) {
      do {
        ch2 = state.input.charCodeAt(++state.position);
      } while (isWhiteSpace(ch2));
      if (ch2 === 35) {
        do {
          ch2 = state.input.charCodeAt(++state.position);
        } while (!isEol(ch2) && ch2 !== 0);
      }
    }
    while (ch2 !== 0) {
      readLineBreak(state);
      state.lineIndent = 0;
      ch2 = state.input.charCodeAt(state.position);
      while ((!detectedIndent || state.lineIndent < textIndent) && ch2 === 32) {
        state.lineIndent++;
        ch2 = state.input.charCodeAt(++state.position);
      }
      if (!detectedIndent && state.lineIndent > textIndent) {
        textIndent = state.lineIndent;
      }
      if (isEol(ch2)) {
        emptyLines++;
        continue;
      }
      if (!detectedIndent && textIndent === 0) {
        throwError(state, "missing indentation for block scalar");
      }
      if (state.lineIndent < textIndent) {
        if (chomping === CHOMPING_KEEP) {
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (chomping === CHOMPING_CLIP) {
          if (didReadContent) {
            state.result += "\n";
          }
        }
        break;
      }
      if (folding) {
        if (isWhiteSpace(ch2)) {
          atMoreIndented = true;
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (atMoreIndented) {
          atMoreIndented = false;
          state.result += common2.repeat("\n", emptyLines + 1);
        } else if (emptyLines === 0) {
          if (didReadContent) {
            state.result += " ";
          }
        } else {
          state.result += common2.repeat("\n", emptyLines);
        }
      } else {
        state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
      }
      didReadContent = true;
      detectedIndent = true;
      emptyLines = 0;
      const captureStart = state.position;
      while (!isEol(ch2) && ch2 !== 0) {
        ch2 = state.input.charCodeAt(++state.position);
      }
      captureSegment(state, captureStart, state.position, false);
    }
    return true;
  }
  function readBlockSequence(state, nodeIndent) {
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = [];
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch2 = state.input.charCodeAt(state.position);
    while (ch2 !== 0) {
      if (state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (ch2 !== 45) {
        break;
      }
      const following = state.input.charCodeAt(state.position + 1);
      if (!isWsOrEol(following)) {
        break;
      }
      detected = true;
      state.position++;
      if (skipSeparationSpace(state, true, -1)) {
        if (state.lineIndent <= nodeIndent) {
          _result.push(null);
          ch2 = state.input.charCodeAt(state.position);
          continue;
        }
      }
      const _line = state.line;
      composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
      _result.push(state.result);
      skipSeparationSpace(state, true, -1);
      ch2 = state.input.charCodeAt(state.position);
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch2 !== 0) {
        throwError(state, "bad indentation of a sequence entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "sequence";
      state.result = _result;
      return true;
    }
    return false;
  }
  function readBlockMapping(state, nodeIndent, flowIndent) {
    let allowCompact;
    let _keyLine;
    let _keyLineStart;
    let _keyPos;
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = {};
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyTag = null;
    let keyNode = null;
    let valueNode = null;
    let atExplicitKey = false;
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch2 = state.input.charCodeAt(state.position);
    while (ch2 !== 0) {
      if (!atExplicitKey && state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      const following = state.input.charCodeAt(state.position + 1);
      const _line = state.line;
      if ((ch2 === 63 || ch2 === 58) && isWsOrEol(following)) {
        if (ch2 === 63) {
          if (atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          detected = true;
          atExplicitKey = true;
          allowCompact = true;
        } else if (atExplicitKey) {
          atExplicitKey = false;
          allowCompact = true;
        } else {
          throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
        }
        state.position += 1;
        ch2 = following;
      } else {
        _keyLine = state.line;
        _keyLineStart = state.lineStart;
        _keyPos = state.position;
        if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
          break;
        }
        if (state.line === _line) {
          ch2 = state.input.charCodeAt(state.position);
          while (isWhiteSpace(ch2)) {
            ch2 = state.input.charCodeAt(++state.position);
          }
          if (ch2 === 58) {
            ch2 = state.input.charCodeAt(++state.position);
            if (!isWsOrEol(ch2)) {
              throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
            }
            if (atExplicitKey) {
              storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
              keyTag = keyNode = valueNode = null;
            }
            detected = true;
            atExplicitKey = false;
            allowCompact = false;
            keyTag = state.tag;
            keyNode = state.result;
          } else if (detected) {
            throwError(state, "can not read an implicit mapping pair; a colon is missed");
          } else {
            state.tag = _tag;
            state.anchor = _anchor;
            return true;
          }
        } else if (detected) {
          throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
        } else {
          state.tag = _tag;
          state.anchor = _anchor;
          return true;
        }
      }
      if (state.line === _line || state.lineIndent > nodeIndent) {
        if (atExplicitKey) {
          _keyLine = state.line;
          _keyLineStart = state.lineStart;
          _keyPos = state.position;
        }
        if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
          if (atExplicitKey) {
            keyNode = state.result;
          } else {
            valueNode = state.result;
          }
        }
        if (!atExplicitKey) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
          keyTag = keyNode = valueNode = null;
        }
        skipSeparationSpace(state, true, -1);
        ch2 = state.input.charCodeAt(state.position);
      }
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch2 !== 0) {
        throwError(state, "bad indentation of a mapping entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (atExplicitKey) {
      storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "mapping";
      state.result = _result;
    }
    return detected;
  }
  function readTagProperty(state) {
    let isVerbatim = false;
    let isNamed = false;
    let tagHandle;
    let tagName;
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 !== 33) return false;
    if (state.tag !== null) {
      throwError(state, "duplication of a tag property");
    }
    ch2 = state.input.charCodeAt(++state.position);
    if (ch2 === 60) {
      isVerbatim = true;
      ch2 = state.input.charCodeAt(++state.position);
    } else if (ch2 === 33) {
      isNamed = true;
      tagHandle = "!!";
      ch2 = state.input.charCodeAt(++state.position);
    } else {
      tagHandle = "!";
    }
    let _position = state.position;
    if (isVerbatim) {
      do {
        ch2 = state.input.charCodeAt(++state.position);
      } while (ch2 !== 0 && ch2 !== 62);
      if (state.position < state.length) {
        tagName = state.input.slice(_position, state.position);
        ch2 = state.input.charCodeAt(++state.position);
      } else {
        throwError(state, "unexpected end of the stream within a verbatim tag");
      }
    } else {
      while (ch2 !== 0 && !isWsOrEol(ch2)) {
        if (ch2 === 33) {
          if (!isNamed) {
            tagHandle = state.input.slice(_position - 1, state.position + 1);
            if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
              throwError(state, "named tag handle cannot contain such characters");
            }
            isNamed = true;
            _position = state.position + 1;
          } else {
            throwError(state, "tag suffix cannot contain exclamation marks");
          }
        }
        ch2 = state.input.charCodeAt(++state.position);
      }
      tagName = state.input.slice(_position, state.position);
      if (PATTERN_FLOW_INDICATORS.test(tagName)) {
        throwError(state, "tag suffix cannot contain flow indicator characters");
      }
    }
    if (tagName && !PATTERN_TAG_URI.test(tagName)) {
      throwError(state, "tag name cannot contain such characters: " + tagName);
    }
    try {
      tagName = decodeURIComponent(tagName);
    } catch (err) {
      throwError(state, "tag name is malformed: " + tagName);
    }
    if (isVerbatim) {
      state.tag = tagName;
    } else if (_hasOwnProperty.call(state.tagMap, tagHandle)) {
      state.tag = state.tagMap[tagHandle] + tagName;
    } else if (tagHandle === "!") {
      state.tag = "!" + tagName;
    } else if (tagHandle === "!!") {
      state.tag = "tag:yaml.org,2002:" + tagName;
    } else {
      throwError(state, 'undeclared tag handle "' + tagHandle + '"');
    }
    return true;
  }
  function readAnchorProperty(state) {
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 !== 38) return false;
    if (state.anchor !== null) {
      throwError(state, "duplication of an anchor property");
    }
    ch2 = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch2 !== 0 && !isWsOrEol(ch2) && !isFlowIndicator(ch2)) {
      ch2 = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an anchor node must contain at least one character");
    }
    state.anchor = state.input.slice(_position, state.position);
    return true;
  }
  function readAlias(state) {
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 !== 42) return false;
    ch2 = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch2 !== 0 && !isWsOrEol(ch2) && !isFlowIndicator(ch2)) {
      ch2 = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an alias node must contain at least one character");
    }
    const alias = state.input.slice(_position, state.position);
    if (!_hasOwnProperty.call(state.anchorMap, alias)) {
      throwError(state, 'unidentified alias "' + alias + '"');
    }
    state.result = state.anchorMap[alias];
    skipSeparationSpace(state, true, -1);
    return true;
  }
  function tryReadBlockMappingFromProperty(state, propertyStart, nodeIndent, flowIndent) {
    const fallbackState = snapshotState(state);
    beginAnchorTransaction(state);
    restoreState(state, propertyStart);
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    if (readBlockMapping(state, nodeIndent, flowIndent) && state.kind === "mapping") {
      commitAnchorTransaction(state);
      return true;
    }
    rollbackAnchorTransaction(state);
    restoreState(state, fallbackState);
    return false;
  }
  function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
    let allowBlockScalars;
    let allowBlockCollections;
    let indentStatus = 1;
    let atNewLine = false;
    let hasContent = false;
    let propertyStart = null;
    let type2;
    let flowIndent;
    let blockIndent;
    if (state.depth >= state.maxDepth) {
      throwError(state, "nesting exceeded maxDepth (" + state.maxDepth + ")");
    }
    state.depth += 1;
    if (state.listener !== null) {
      state.listener("open", state);
    }
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    const allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
    if (allowToSeek) {
      if (skipSeparationSpace(state, true, -1)) {
        atNewLine = true;
        if (state.lineIndent > parentIndent) {
          indentStatus = 1;
        } else if (state.lineIndent === parentIndent) {
          indentStatus = 0;
        } else if (state.lineIndent < parentIndent) {
          indentStatus = -1;
        }
      }
    }
    if (indentStatus === 1) {
      while (true) {
        const ch2 = state.input.charCodeAt(state.position);
        const propertyState = snapshotState(state);
        if (atNewLine && (ch2 === 33 && state.tag !== null || ch2 === 38 && state.anchor !== null)) {
          break;
        }
        if (!readTagProperty(state) && !readAnchorProperty(state)) {
          break;
        }
        if (propertyStart === null) {
          propertyStart = propertyState;
        }
        if (skipSeparationSpace(state, true, -1)) {
          atNewLine = true;
          allowBlockCollections = allowBlockStyles;
          if (state.lineIndent > parentIndent) {
            indentStatus = 1;
          } else if (state.lineIndent === parentIndent) {
            indentStatus = 0;
          } else if (state.lineIndent < parentIndent) {
            indentStatus = -1;
          }
        } else {
          allowBlockCollections = false;
        }
      }
    }
    if (allowBlockCollections) {
      allowBlockCollections = atNewLine || allowCompact;
    }
    if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
      if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
        flowIndent = parentIndent;
      } else {
        flowIndent = parentIndent + 1;
      }
      blockIndent = state.position - state.lineStart;
      if (indentStatus === 1) {
        if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
          hasContent = true;
        } else {
          const ch2 = state.input.charCodeAt(state.position);
          if (propertyStart !== null && allowBlockStyles && !allowBlockCollections && ch2 !== 124 && ch2 !== 62 && tryReadBlockMappingFromProperty(
            state,
            propertyStart,
            propertyStart.position - propertyStart.lineStart,
            flowIndent
          )) {
            hasContent = true;
          } else if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
            hasContent = true;
          } else if (readAlias(state)) {
            hasContent = true;
            if (state.tag !== null || state.anchor !== null) {
              throwError(state, "alias node should not have any properties");
            }
          } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
            hasContent = true;
            if (state.tag === null) {
              state.tag = "?";
            }
          }
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
        }
      } else if (indentStatus === 0) {
        hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
      }
    }
    if (state.tag === null) {
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, state.result);
      }
    } else if (state.tag === "?") {
      if (state.result !== null && state.kind !== "scalar") {
        throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
      }
      for (let typeIndex = 0, typeQuantity = state.implicitTypes.length; typeIndex < typeQuantity; typeIndex += 1) {
        type2 = state.implicitTypes[typeIndex];
        if (type2.resolve(state.result)) {
          state.result = type2.construct(state.result);
          state.tag = type2.tag;
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
          break;
        }
      }
    } else if (state.tag !== "!") {
      if (_hasOwnProperty.call(state.typeMap[state.kind || "fallback"], state.tag)) {
        type2 = state.typeMap[state.kind || "fallback"][state.tag];
      } else {
        type2 = null;
        const typeList = state.typeMap.multi[state.kind || "fallback"];
        for (let typeIndex = 0, typeQuantity = typeList.length; typeIndex < typeQuantity; typeIndex += 1) {
          if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
            type2 = typeList[typeIndex];
            break;
          }
        }
      }
      if (!type2) {
        throwError(state, "unknown tag !<" + state.tag + ">");
      }
      if (state.result !== null && type2.kind !== state.kind) {
        throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type2.kind + '", not "' + state.kind + '"');
      }
      if (!type2.resolve(state.result, state.tag)) {
        throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
      } else {
        state.result = type2.construct(state.result, state.tag);
        if (state.anchor !== null) {
          storeAnchor(state, state.anchor, state.result);
        }
      }
    }
    if (state.listener !== null) {
      state.listener("close", state);
    }
    state.depth -= 1;
    return state.tag !== null || state.anchor !== null || hasContent;
  }
  function readDocument(state) {
    const documentStart = state.position;
    let hasDirectives = false;
    let ch2;
    state.version = null;
    state.checkLineBreaks = state.legacy;
    state.tagMap = /* @__PURE__ */ Object.create(null);
    state.anchorMap = /* @__PURE__ */ Object.create(null);
    while ((ch2 = state.input.charCodeAt(state.position)) !== 0) {
      skipSeparationSpace(state, true, -1);
      ch2 = state.input.charCodeAt(state.position);
      if (state.lineIndent > 0 || ch2 !== 37) {
        break;
      }
      hasDirectives = true;
      ch2 = state.input.charCodeAt(++state.position);
      let _position = state.position;
      while (ch2 !== 0 && !isWsOrEol(ch2)) {
        ch2 = state.input.charCodeAt(++state.position);
      }
      const directiveName = state.input.slice(_position, state.position);
      const directiveArgs = [];
      if (directiveName.length < 1) {
        throwError(state, "directive name must not be less than one character in length");
      }
      while (ch2 !== 0) {
        while (isWhiteSpace(ch2)) {
          ch2 = state.input.charCodeAt(++state.position);
        }
        if (ch2 === 35) {
          do {
            ch2 = state.input.charCodeAt(++state.position);
          } while (ch2 !== 0 && !isEol(ch2));
          break;
        }
        if (isEol(ch2)) break;
        _position = state.position;
        while (ch2 !== 0 && !isWsOrEol(ch2)) {
          ch2 = state.input.charCodeAt(++state.position);
        }
        directiveArgs.push(state.input.slice(_position, state.position));
      }
      if (ch2 !== 0) readLineBreak(state);
      if (_hasOwnProperty.call(directiveHandlers, directiveName)) {
        directiveHandlers[directiveName](state, directiveName, directiveArgs);
      } else {
        throwWarning(state, 'unknown document directive "' + directiveName + '"');
      }
    }
    skipSeparationSpace(state, true, -1);
    if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
      state.position += 3;
      skipSeparationSpace(state, true, -1);
    } else if (hasDirectives) {
      throwError(state, "directives end mark is expected");
    }
    composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
    skipSeparationSpace(state, true, -1);
    if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
      throwWarning(state, "non-ASCII line breaks are interpreted as content");
    }
    state.documents.push(state.result);
    if (state.position === state.lineStart && testDocumentSeparator(state)) {
      if (state.input.charCodeAt(state.position) === 46) {
        state.position += 3;
        skipSeparationSpace(state, true, -1);
      }
      return;
    }
    if (state.position < state.length - 1) {
      throwError(state, "end of the stream or a document separator is expected");
    }
  }
  function loadDocuments(input, options) {
    input = String(input);
    options = options || {};
    if (input.length !== 0) {
      if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
        input += "\n";
      }
      if (input.charCodeAt(0) === 65279) {
        input = input.slice(1);
      }
    }
    const state = new State(input, options);
    const nullpos = input.indexOf("\0");
    if (nullpos !== -1) {
      state.position = nullpos;
      throwError(state, "null byte is not allowed in input");
    }
    state.input += "\0";
    while (state.input.charCodeAt(state.position) === 32) {
      state.lineIndent += 1;
      state.position += 1;
    }
    while (state.position < state.length - 1) {
      readDocument(state);
    }
    return state.documents;
  }
  function loadAll2(input, iterator, options) {
    if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
      options = iterator;
      iterator = null;
    }
    const documents = loadDocuments(input, options);
    if (typeof iterator !== "function") {
      return documents;
    }
    for (let index = 0, length = documents.length; index < length; index += 1) {
      iterator(documents[index]);
    }
  }
  function load2(input, options) {
    const documents = loadDocuments(input, options);
    if (documents.length === 0) {
      return void 0;
    } else if (documents.length === 1) {
      return documents[0];
    }
    throw new YAMLException2("expected a single document in the stream, but found more");
  }
  loader.loadAll = loadAll2;
  loader.load = load2;
  return loader;
}
var dumper = {};
var hasRequiredDumper;
function requireDumper() {
  if (hasRequiredDumper) return dumper;
  hasRequiredDumper = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const DEFAULT_SCHEMA2 = require_default();
  const _toString = Object.prototype.toString;
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CHAR_BOM = 65279;
  const CHAR_TAB = 9;
  const CHAR_LINE_FEED = 10;
  const CHAR_CARRIAGE_RETURN = 13;
  const CHAR_SPACE = 32;
  const CHAR_EXCLAMATION = 33;
  const CHAR_DOUBLE_QUOTE = 34;
  const CHAR_SHARP = 35;
  const CHAR_PERCENT = 37;
  const CHAR_AMPERSAND = 38;
  const CHAR_SINGLE_QUOTE = 39;
  const CHAR_ASTERISK = 42;
  const CHAR_COMMA = 44;
  const CHAR_MINUS = 45;
  const CHAR_COLON = 58;
  const CHAR_EQUALS = 61;
  const CHAR_GREATER_THAN = 62;
  const CHAR_QUESTION = 63;
  const CHAR_COMMERCIAL_AT = 64;
  const CHAR_LEFT_SQUARE_BRACKET = 91;
  const CHAR_RIGHT_SQUARE_BRACKET = 93;
  const CHAR_GRAVE_ACCENT = 96;
  const CHAR_LEFT_CURLY_BRACKET = 123;
  const CHAR_VERTICAL_LINE = 124;
  const CHAR_RIGHT_CURLY_BRACKET = 125;
  const ESCAPE_SEQUENCES = {};
  ESCAPE_SEQUENCES[0] = "\\0";
  ESCAPE_SEQUENCES[7] = "\\a";
  ESCAPE_SEQUENCES[8] = "\\b";
  ESCAPE_SEQUENCES[9] = "\\t";
  ESCAPE_SEQUENCES[10] = "\\n";
  ESCAPE_SEQUENCES[11] = "\\v";
  ESCAPE_SEQUENCES[12] = "\\f";
  ESCAPE_SEQUENCES[13] = "\\r";
  ESCAPE_SEQUENCES[27] = "\\e";
  ESCAPE_SEQUENCES[34] = '\\"';
  ESCAPE_SEQUENCES[92] = "\\\\";
  ESCAPE_SEQUENCES[133] = "\\N";
  ESCAPE_SEQUENCES[160] = "\\_";
  ESCAPE_SEQUENCES[8232] = "\\L";
  ESCAPE_SEQUENCES[8233] = "\\P";
  const DEPRECATED_BOOLEANS_SYNTAX = [
    "y",
    "Y",
    "yes",
    "Yes",
    "YES",
    "on",
    "On",
    "ON",
    "n",
    "N",
    "no",
    "No",
    "NO",
    "off",
    "Off",
    "OFF"
  ];
  const DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
  function compileStyleMap(schema2, map2) {
    if (map2 === null) return {};
    const result = {};
    const keys = Object.keys(map2);
    for (let index = 0, length = keys.length; index < length; index += 1) {
      let tag = keys[index];
      let style = String(map2[tag]);
      if (tag.slice(0, 2) === "!!") {
        tag = "tag:yaml.org,2002:" + tag.slice(2);
      }
      const type2 = schema2.compiledTypeMap["fallback"][tag];
      if (type2 && _hasOwnProperty.call(type2.styleAliases, style)) {
        style = type2.styleAliases[style];
      }
      result[tag] = style;
    }
    return result;
  }
  function encodeHex(character) {
    let handle;
    let length;
    const string = character.toString(16).toUpperCase();
    if (character <= 255) {
      handle = "x";
      length = 2;
    } else if (character <= 65535) {
      handle = "u";
      length = 4;
    } else if (character <= 4294967295) {
      handle = "U";
      length = 8;
    } else {
      throw new YAMLException2("code point within a string may not be greater than 0xFFFFFFFF");
    }
    return "\\" + handle + common2.repeat("0", length - string.length) + string;
  }
  const QUOTING_TYPE_SINGLE = 1;
  const QUOTING_TYPE_DOUBLE = 2;
  function State(options) {
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.indent = Math.max(1, options["indent"] || 2);
    this.noArrayIndent = options["noArrayIndent"] || false;
    this.skipInvalid = options["skipInvalid"] || false;
    this.flowLevel = common2.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
    this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
    this.sortKeys = options["sortKeys"] || false;
    this.lineWidth = options["lineWidth"] || 80;
    this.noRefs = options["noRefs"] || false;
    this.noCompatMode = options["noCompatMode"] || false;
    this.condenseFlow = options["condenseFlow"] || false;
    this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
    this.forceQuotes = options["forceQuotes"] || false;
    this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
    this.implicitTypes = this.schema.compiledImplicit;
    this.explicitTypes = this.schema.compiledExplicit;
    this.tag = null;
    this.result = "";
    this.duplicates = [];
    this.usedDuplicates = null;
  }
  function indentString(string, spaces) {
    const ind = common2.repeat(" ", spaces);
    let position = 0;
    let result = "";
    const length = string.length;
    while (position < length) {
      let line;
      const next = string.indexOf("\n", position);
      if (next === -1) {
        line = string.slice(position);
        position = length;
      } else {
        line = string.slice(position, next + 1);
        position = next + 1;
      }
      if (line.length && line !== "\n") result += ind;
      result += line;
    }
    return result;
  }
  function generateNextLine(state, level) {
    return "\n" + common2.repeat(" ", state.indent * level);
  }
  function testImplicitResolving(state, str2) {
    for (let index = 0, length = state.implicitTypes.length; index < length; index += 1) {
      const type2 = state.implicitTypes[index];
      if (type2.resolve(str2)) {
        return true;
      }
    }
    return false;
  }
  function isWhitespace(c) {
    return c === CHAR_SPACE || c === CHAR_TAB;
  }
  function isPrintable(c) {
    return c >= 32 && c <= 126 || c >= 161 && c <= 55295 && c !== 8232 && c !== 8233 || c >= 57344 && c <= 65533 && c !== CHAR_BOM || c >= 65536 && c <= 1114111;
  }
  function isNsCharOrWhitespace(c) {
    return isPrintable(c) && c !== CHAR_BOM && // - b-char
    c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
  }
  function isPlainSafe(c, prev, inblock) {
    const cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
    const cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
    return (
      // ns-plain-safe
      (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && // - c-flow-indicator
      c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && // ns-plain-char
      c !== CHAR_SHARP && // false on '#'
      !(prev === CHAR_COLON && !cIsNsChar) || // false on ': '
      isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || // change to true on '[^ ]#'
      prev === CHAR_COLON && cIsNsChar
    );
  }
  function isPlainSafeFirst(c) {
    return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && // - s-white
    // - (c-indicator ::=
    // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
    c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
    c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && // | “%” | “@” | “`”)
    c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
  }
  function isPlainSafeLast(c) {
    return !isWhitespace(c) && c !== CHAR_COLON;
  }
  function codePointAt(string, pos) {
    const first = string.charCodeAt(pos);
    let second;
    if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
      second = string.charCodeAt(pos + 1);
      if (second >= 56320 && second <= 57343) {
        return (first - 55296) * 1024 + second - 56320 + 65536;
      }
    }
    return first;
  }
  function needIndentIndicator(string) {
    const leadingSpaceRe = /^\n* /;
    return leadingSpaceRe.test(string);
  }
  const STYLE_PLAIN = 1;
  const STYLE_SINGLE = 2;
  const STYLE_LITERAL = 3;
  const STYLE_FOLDED = 4;
  const STYLE_DOUBLE = 5;
  function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
    let i;
    let char = 0;
    let prevChar = null;
    let hasLineBreak = false;
    let hasFoldableLine = false;
    const shouldTrackWidth = lineWidth !== -1;
    let previousLineBreak = -1;
    let plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
    if (singleLineOnly || forceQuotes) {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
    } else {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (char === CHAR_LINE_FEED) {
          hasLineBreak = true;
          if (shouldTrackWidth) {
            hasFoldableLine = hasFoldableLine || // Foldable line = too long, and not more-indented.
            i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
            previousLineBreak = i;
          }
        } else if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
      hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
    }
    if (!hasLineBreak && !hasFoldableLine) {
      if (plain && !forceQuotes && !testAmbiguousType(string)) {
        return STYLE_PLAIN;
      }
      return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
    }
    if (indentPerLevel > 9 && needIndentIndicator(string)) {
      return STYLE_DOUBLE;
    }
    if (!forceQuotes) {
      return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
    }
    return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
  }
  function writeScalar(state, string, level, iskey, inblock) {
    state.dump = (function() {
      if (string.length === 0) {
        return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
      }
      if (!state.noCompatMode) {
        if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
          return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
        }
      }
      const indent = state.indent * Math.max(1, level);
      const lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
      const singleLineOnly = iskey || // No block styles in flow mode.
      state.flowLevel > -1 && level >= state.flowLevel;
      function testAmbiguity(string2) {
        return testImplicitResolving(state, string2);
      }
      switch (chooseScalarStyle(
        string,
        singleLineOnly,
        state.indent,
        lineWidth,
        testAmbiguity,
        state.quotingType,
        state.forceQuotes && !iskey,
        inblock
      )) {
        case STYLE_PLAIN:
          return string;
        case STYLE_SINGLE:
          return "'" + string.replace(/'/g, "''") + "'";
        case STYLE_LITERAL:
          return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
        case STYLE_FOLDED:
          return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
        case STYLE_DOUBLE:
          return '"' + escapeString(string) + '"';
        default:
          throw new YAMLException2("impossible error: invalid scalar style");
      }
    })();
  }
  function blockHeader(string, indentPerLevel) {
    const indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
    const clip = string[string.length - 1] === "\n";
    const keep = clip && (string[string.length - 2] === "\n" || string === "\n");
    const chomp = keep ? "+" : clip ? "" : "-";
    return indentIndicator + chomp + "\n";
  }
  function dropEndingNewline(string) {
    return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
  }
  function foldString(string, width) {
    const lineRe = /(\n+)([^\n]*)/g;
    let result = (function() {
      let nextLF = string.indexOf("\n");
      nextLF = nextLF !== -1 ? nextLF : string.length;
      lineRe.lastIndex = nextLF;
      return foldLine(string.slice(0, nextLF), width);
    })();
    let prevMoreIndented = string[0] === "\n" || string[0] === " ";
    let moreIndented;
    let match;
    while (match = lineRe.exec(string)) {
      const prefix = match[1];
      const line = match[2];
      moreIndented = line[0] === " ";
      result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
      prevMoreIndented = moreIndented;
    }
    return result;
  }
  function foldLine(line, width) {
    if (line === "" || line[0] === " ") return line;
    const breakRe = / [^ ]/g;
    let match;
    let start = 0;
    let end;
    let curr = 0;
    let next = 0;
    let result = "";
    while (match = breakRe.exec(line)) {
      next = match.index;
      if (next - start > width) {
        end = curr > start ? curr : next;
        result += "\n" + line.slice(start, end);
        start = end + 1;
      }
      curr = next;
    }
    result += "\n";
    if (line.length - start > width && curr > start) {
      result += line.slice(start, curr) + "\n" + line.slice(curr + 1);
    } else {
      result += line.slice(start);
    }
    return result.slice(1);
  }
  function escapeString(string) {
    let result = "";
    let char = 0;
    for (let i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
      char = codePointAt(string, i);
      const escapeSeq = ESCAPE_SEQUENCES[char];
      if (!escapeSeq && isPrintable(char)) {
        result += string[i];
        if (char >= 65536) result += string[i + 1];
      } else {
        result += escapeSeq || encodeHex(char);
      }
    }
    return result;
  }
  function writeFlowSequence(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
        if (_result !== "") _result += "," + (!state.condenseFlow ? " " : "");
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = "[" + _result + "]";
  }
  function writeBlockSequence(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
        if (!compact || _result !== "") {
          _result += generateNextLine(state, level);
        }
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          _result += "-";
        } else {
          _result += "- ";
        }
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = _result || "[]";
  }
  function writeFlowMapping(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (_result !== "") pairBuffer += ", ";
      if (state.condenseFlow) pairBuffer += '"';
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level, objectKey, false, false)) {
        continue;
      }
      if (state.dump.length > 1024) pairBuffer += "? ";
      pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
      if (!writeNode(state, level, objectValue, false, false)) {
        continue;
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = "{" + _result + "}";
  }
  function writeBlockMapping(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    if (state.sortKeys === true) {
      objectKeyList.sort();
    } else if (typeof state.sortKeys === "function") {
      objectKeyList.sort(state.sortKeys);
    } else if (state.sortKeys) {
      throw new YAMLException2("sortKeys must be a boolean or a function");
    }
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (!compact || _result !== "") {
        pairBuffer += generateNextLine(state, level);
      }
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level + 1, objectKey, true, true, true)) {
        continue;
      }
      const explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
      if (explicitPair) {
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          pairBuffer += "?";
        } else {
          pairBuffer += "? ";
        }
      }
      pairBuffer += state.dump;
      if (explicitPair) {
        pairBuffer += generateNextLine(state, level);
      }
      if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
        continue;
      }
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        pairBuffer += ":";
      } else {
        pairBuffer += ": ";
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = _result || "{}";
  }
  function detectType(state, object, explicit) {
    const typeList = explicit ? state.explicitTypes : state.implicitTypes;
    for (let index = 0, length = typeList.length; index < length; index += 1) {
      const type2 = typeList[index];
      if ((type2.instanceOf || type2.predicate) && (!type2.instanceOf || typeof object === "object" && object instanceof type2.instanceOf) && (!type2.predicate || type2.predicate(object))) {
        if (explicit) {
          if (type2.multi && type2.representName) {
            state.tag = type2.representName(object);
          } else {
            state.tag = type2.tag;
          }
        } else {
          state.tag = "?";
        }
        if (type2.represent) {
          const style = state.styleMap[type2.tag] || type2.defaultStyle;
          let _result;
          if (_toString.call(type2.represent) === "[object Function]") {
            _result = type2.represent(object, style);
          } else if (_hasOwnProperty.call(type2.represent, style)) {
            _result = type2.represent[style](object, style);
          } else {
            throw new YAMLException2("!<" + type2.tag + '> tag resolver accepts not "' + style + '" style');
          }
          state.dump = _result;
        }
        return true;
      }
    }
    return false;
  }
  function writeNode(state, level, object, block, compact, iskey, isblockseq) {
    state.tag = null;
    state.dump = object;
    if (!detectType(state, object, false)) {
      detectType(state, object, true);
    }
    const type2 = _toString.call(state.dump);
    const inblock = block;
    if (block) {
      block = state.flowLevel < 0 || state.flowLevel > level;
    }
    const objectOrArray = type2 === "[object Object]" || type2 === "[object Array]";
    let duplicateIndex;
    let duplicate;
    if (objectOrArray) {
      duplicateIndex = state.duplicates.indexOf(object);
      duplicate = duplicateIndex !== -1;
    }
    if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
      compact = false;
    }
    if (duplicate && state.usedDuplicates[duplicateIndex]) {
      state.dump = "*ref_" + duplicateIndex;
    } else {
      if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
        state.usedDuplicates[duplicateIndex] = true;
      }
      if (type2 === "[object Object]") {
        if (block && Object.keys(state.dump).length !== 0) {
          writeBlockMapping(state, level, state.dump, compact);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowMapping(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object Array]") {
        if (block && state.dump.length !== 0) {
          if (state.noArrayIndent && !isblockseq && level > 0) {
            writeBlockSequence(state, level - 1, state.dump, compact);
          } else {
            writeBlockSequence(state, level, state.dump, compact);
          }
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowSequence(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object String]") {
        if (state.tag !== "?") {
          writeScalar(state, state.dump, level, iskey, inblock);
        }
      } else if (type2 === "[object Undefined]") {
        return false;
      } else {
        if (state.skipInvalid) return false;
        throw new YAMLException2("unacceptable kind of an object to dump " + type2);
      }
      if (state.tag !== null && state.tag !== "?") {
        let tagStr = encodeURI(
          state.tag[0] === "!" ? state.tag.slice(1) : state.tag
        ).replace(/!/g, "%21");
        if (state.tag[0] === "!") {
          tagStr = "!" + tagStr;
        } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
          tagStr = "!!" + tagStr.slice(18);
        } else {
          tagStr = "!<" + tagStr + ">";
        }
        state.dump = tagStr + " " + state.dump;
      }
    }
    return true;
  }
  function getDuplicateReferences(object, state) {
    const objects = [];
    const duplicatesIndexes = [];
    inspectNode(object, objects, duplicatesIndexes);
    const length = duplicatesIndexes.length;
    for (let index = 0; index < length; index += 1) {
      state.duplicates.push(objects[duplicatesIndexes[index]]);
    }
    state.usedDuplicates = new Array(length);
  }
  function inspectNode(object, objects, duplicatesIndexes) {
    if (object !== null && typeof object === "object") {
      const index = objects.indexOf(object);
      if (index !== -1) {
        if (duplicatesIndexes.indexOf(index) === -1) {
          duplicatesIndexes.push(index);
        }
      } else {
        objects.push(object);
        if (Array.isArray(object)) {
          for (let i = 0, length = object.length; i < length; i += 1) {
            inspectNode(object[i], objects, duplicatesIndexes);
          }
        } else {
          const objectKeyList = Object.keys(object);
          for (let i = 0, length = objectKeyList.length; i < length; i += 1) {
            inspectNode(object[objectKeyList[i]], objects, duplicatesIndexes);
          }
        }
      }
    }
  }
  function dump2(input, options) {
    options = options || {};
    const state = new State(options);
    if (!state.noRefs) getDuplicateReferences(input, state);
    let value = input;
    if (state.replacer) {
      value = state.replacer.call({ "": value }, "", value);
    }
    if (writeNode(state, 0, value, true, true)) return state.dump + "\n";
    return "";
  }
  dumper.dump = dump2;
  return dumper;
}
var hasRequiredJsYaml;
function requireJsYaml() {
  if (hasRequiredJsYaml) return jsYaml;
  hasRequiredJsYaml = 1;
  const loader2 = requireLoader();
  const dumper2 = requireDumper();
  function renamed(from, to2) {
    return function() {
      throw new Error("Function yaml." + from + " is removed in js-yaml 4. Use yaml." + to2 + " instead, which is now safe by default.");
    };
  }
  jsYaml.Type = requireType();
  jsYaml.Schema = requireSchema();
  jsYaml.FAILSAFE_SCHEMA = requireFailsafe();
  jsYaml.JSON_SCHEMA = requireJson();
  jsYaml.CORE_SCHEMA = requireCore();
  jsYaml.DEFAULT_SCHEMA = require_default();
  jsYaml.load = loader2.load;
  jsYaml.loadAll = loader2.loadAll;
  jsYaml.dump = dumper2.dump;
  jsYaml.YAMLException = requireException();
  jsYaml.types = {
    binary: requireBinary(),
    float: requireFloat(),
    map: requireMap(),
    null: require_null(),
    pairs: requirePairs(),
    set: requireSet(),
    timestamp: requireTimestamp(),
    bool: requireBool(),
    int: requireInt(),
    merge: requireMerge(),
    omap: requireOmap(),
    seq: requireSeq(),
    str: requireStr()
  };
  jsYaml.safeLoad = renamed("safeLoad", "load");
  jsYaml.safeLoadAll = renamed("safeLoadAll", "loadAll");
  jsYaml.safeDump = renamed("safeDump", "dump");
  return jsYaml;
}
var jsYamlExports = requireJsYaml();
var yaml = /* @__PURE__ */ getDefaultExportFromCjs(jsYamlExports);
var {
  Type,
  Schema,
  FAILSAFE_SCHEMA,
  JSON_SCHEMA,
  CORE_SCHEMA,
  DEFAULT_SCHEMA,
  load,
  loadAll,
  dump,
  YAMLException,
  types,
  safeLoad,
  safeLoadAll,
  safeDump
} = yaml;

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/@paddleocr/paddleocr-js/dist/index.mjs
var import_clipper_lib = __toESM(require_clipper(), 1);

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/shims/opencv-shim.mjs
// worker 补丁：Worker 里没有 window（ocr-worker.js 会先垫 self.window = self 并 importScripts opencv）
var opencv_shim_default = typeof window !== "undefined" ? window.cv : globalThis.cv;

// Users/houjia/Documents/GitHub/ChronoSync/ocr/paddleocr/node_modules/@paddleocr/paddleocr-js/dist/index.mjs
var __defProp2 = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp2(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
function readString(bytes, start, length) {
  let output = "";
  for (let index = start; index < start + length; index += 1) {
    const value = bytes[index];
    if (value === 0) break;
    output += String.fromCharCode(value);
  }
  return output.replace(/\0.*$/, "").trim();
}
function readOctal(bytes, start, length) {
  const raw = readString(bytes, start, length).replace(/\0/g, "").trim();
  return raw ? Number.parseInt(raw, 8) : 0;
}
function isEmptyBlock(bytes, offset) {
  for (let index = offset; index < offset + 512; index += 1) {
    if (bytes[index] !== 0) return false;
  }
  return true;
}
function normalizeEntryName(name) {
  return name.replace(/^\.?\//, "");
}
function isMetadataEntry(name) {
  const segments = normalizeEntryName(name).split("/");
  const baseName = segments[segments.length - 1] || "";
  return baseName.startsWith("._") || segments.includes("PaxHeader") || segments.includes("__MACOSX");
}
function extractTarEntries(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const entries = /* @__PURE__ */ new Map();
  let offset = 0;
  while (offset + 512 <= bytes.length) {
    if (isEmptyBlock(bytes, offset)) {
      break;
    }
    const name = normalizeEntryName(readString(bytes, offset, 100));
    const size = readOctal(bytes, offset + 124, 12);
    const type2 = bytes[offset + 156];
    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (type2 !== 53 && type2 !== 120 && name && !isMetadataEntry(name)) {
      entries.set(name, bytes.slice(dataStart, dataEnd));
    }
    offset = dataStart + Math.ceil(size / 512) * 512;
  }
  return entries;
}
function pickTarEntry(entries, targetName) {
  const normalizedTarget = normalizeEntryName(targetName);
  const entry = entries.get(normalizedTarget);
  if (entry) {
    return entry;
  }
  for (const [name, value] of entries) {
    if (name.endsWith(`/${normalizedTarget}`) || name === normalizedTarget) {
      return value;
    }
  }
  throw new Error(`Entry "${targetName}" was not found in the tar archive.`);
}
var DEFAULT_MODEL_ASSETS = {
  "PP-OCRv5_mobile_det": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv5_mobile_det_onnx_infer.tar"
  },
  "PP-OCRv5_mobile_rec": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv5_mobile_rec_onnx_infer.tar"
  },
  "PP-OCRv6_small_det": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv6_small_det_onnx_infer.tar"
  },
  "PP-OCRv6_small_rec": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv6_small_rec_onnx_infer.tar"
  },
  "PP-OCRv6_tiny_det": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv6_tiny_det_onnx_infer.tar"
  },
  "PP-OCRv6_tiny_rec": {
    url: "https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/PP-OCRv6_tiny_rec_onnx_infer.tar"
  }
};
var MODEL_ENTRY_PATHS = Object.freeze({
  model: "inference.onnx",
  config: "inference.yml"
});
function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}
function isObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
function normalizeModelAsset(assetName, asset) {
  if (isNonEmptyString(asset)) {
    const resolvedAsset = DEFAULT_MODEL_ASSETS[asset];
    if (!resolvedAsset) {
      throw new Error(`Asset "${assetName}" references unknown model asset "${asset}".`);
    }
    return { url: resolvedAsset.url };
  }
  if (!isObject(asset)) {
    throw new Error(`Asset "${assetName}" must be an object.`);
  }
  if (!isNonEmptyString(asset.url)) {
    throw new Error(`Asset "${assetName}" must define url.`);
  }
  return {
    url: asset.url
  };
}
function assertModelResourceSlot(kind, slot, value) {
  if (slot === "model") {
    if (!(value instanceof Uint8Array) || value.byteLength === 0) {
      throw new Error(`${kind} model requires a non-empty ${MODEL_ENTRY_PATHS.model} resource.`);
    }
    return;
  }
  if (slot === "config") {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error(`${kind} model requires a non-empty ${MODEL_ENTRY_PATHS.config} resource.`);
    }
    return;
  }
  throw new Error(`Unsupported model resource slot "${slot}".`);
}
function assertModelResources(kind, resources) {
  for (const [slot, value] of Object.entries(resources)) {
    assertModelResourceSlot(kind, slot, value);
  }
}
async function loadModelAsset(asset, fetchImpl = fetch) {
  const response = await fetchImpl(asset.url);
  if (!response.ok) {
    throw new Error(`Failed to download ${asset.url}: HTTP ${String(response.status)}`);
  }
  const buffer = await response.arrayBuffer();
  const entries = extractTarEntries(buffer);
  const modelBytes = pickTarEntry(entries, MODEL_ENTRY_PATHS.model);
  const configBytes = pickTarEntry(entries, MODEL_ENTRY_PATHS.config);
  return {
    modelBytes,
    configText: new TextDecoder().decode(configBytes),
    download: {
      url: asset.url,
      bytes: buffer.byteLength
    }
  };
}
var SUPPORTED_PIPELINE_NAME = "OCR";
function isPlainObject$1(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function toFiniteNumber(value) {
  if (value === null || value === void 0 || value === "") {
    return void 0;
  }
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : void 0;
}
function batchSizeOrOne(value) {
  const n = toFiniteNumber(value);
  return n !== void 0 && n >= 1 ? n : 1;
}
function applyGeneralPipelineRuntimeDefaults(textType, runtimeDefaults) {
  if (textType !== "general") {
    return runtimeDefaults;
  }
  return {
    text_det_limit_side_len: runtimeDefaults.text_det_limit_side_len ?? 960,
    text_det_limit_type: runtimeDefaults.text_det_limit_type ?? "max",
    text_det_max_side_limit: runtimeDefaults.text_det_max_side_limit ?? 4e3,
    text_det_thresh: runtimeDefaults.text_det_thresh ?? 0.3,
    text_det_box_thresh: runtimeDefaults.text_det_box_thresh ?? 0.6,
    text_det_unclip_ratio: runtimeDefaults.text_det_unclip_ratio ?? 2,
    text_rec_score_thresh: runtimeDefaults.text_rec_score_thresh ?? 0
  };
}
function parsePipelineConfigInput(input) {
  if (typeof input === "string") {
    const parsed = yaml.load(input);
    if (!isPlainObject$1(parsed)) {
      throw new Error("OCR pipeline config text must decode to an object.");
    }
    return parsed;
  }
  if (!isPlainObject$1(input)) {
    throw new Error("OCR pipeline config must be an object or YAML text.");
  }
  return input;
}
function addFeatureWarning(warnings, featureName, reason) {
  warnings.push(
    `${featureName} is not yet supported in PaddleOCR.js${`: ${reason}`}.`
  );
}
function getModuleModelName(moduleConfig) {
  return typeof (moduleConfig == null ? void 0 : moduleConfig.model_name) === "string" ? moduleConfig.model_name : null;
}
function validateModuleAsset(modulePath, modelName) {
  if (!modelName) {
    throw new Error(
      `${modulePath}.model_name must be provided when ${modulePath}.model_dir is set.`
    );
  }
}
function getModuleAsset(assetName, modulePath, moduleConfig) {
  if ((moduleConfig == null ? void 0 : moduleConfig.model_dir) == null) {
    return null;
  }
  if (isPlainObject$1(moduleConfig.model_dir)) {
    const asset = normalizeModelAsset(assetName, moduleConfig.model_dir);
    validateModuleAsset(modulePath, getModuleModelName(moduleConfig));
    return asset;
  }
  throw new Error(
    `${modulePath}.model_dir must be null or an asset descriptor object in browser usage.`
  );
}
function parseOcrPipelineConfigText(text) {
  return parsePipelineConfigInput(text);
}
function normalizeOcrPipelineConfig(input) {
  const config = parsePipelineConfigInput(input);
  const pipelineName = config.pipeline_name ?? SUPPORTED_PIPELINE_NAME;
  if (pipelineName !== SUPPORTED_PIPELINE_NAME) {
    throw new Error(
      `Unsupported pipeline_name "${pipelineName}". PaddleOCR.js currently supports only "${SUPPORTED_PIPELINE_NAME}".`
    );
  }
  const warnings = [];
  const subModules = isPlainObject$1(config.SubModules) ? config.SubModules : {};
  const textDetection = isPlainObject$1(subModules.TextDetection) ? subModules.TextDetection : null;
  const textRecognition = isPlainObject$1(subModules.TextRecognition) ? subModules.TextRecognition : null;
  if (!textDetection || !textRecognition) {
    throw new Error(
      'OCR pipeline config must define both "SubModules.TextDetection" and "SubModules.TextRecognition".'
    );
  }
  const useDocPreprocessor = Boolean(config.use_doc_preprocessor);
  const useTextlineOrientation = Boolean(config.use_textline_orientation);
  const subPipelines = config.SubPipelines;
  const docPreprocessor = isPlainObject$1(subPipelines == null ? void 0 : subPipelines.DocPreprocessor) ? subPipelines.DocPreprocessor : null;
  const textLineOrientation = isPlainObject$1(subModules.TextLineOrientation) ? subModules.TextLineOrientation : null;
  if (useDocPreprocessor || docPreprocessor) {
    addFeatureWarning(warnings, "DocPreprocessor", "config will be ignored for now");
  }
  if (useTextlineOrientation || textLineOrientation) {
    addFeatureWarning(warnings, "TextLineOrientation", "config will be ignored for now");
  }
  const textType = typeof config.text_type === "string" && config.text_type.length > 0 ? config.text_type : "general";
  if (config.text_type && config.text_type !== "general") {
    warnings.push(`text_type ${JSON.stringify(config.text_type)} is not used by PaddleOCR.js yet.`);
  }
  const detAsset = getModuleAsset("det", "SubModules.TextDetection", textDetection);
  const recAsset = getModuleAsset("rec", "SubModules.TextRecognition", textRecognition);
  const pipelineBatchSize = batchSizeOrOne(config.batch_size);
  const textDetectionBatchSize = batchSizeOrOne(textDetection.batch_size);
  const textRecognitionBatchSizeFromModule = batchSizeOrOne(textRecognition.batch_size);
  return {
    pipelineName,
    raw: config,
    warnings,
    unsupportedFeatures: [
      ...useDocPreprocessor || docPreprocessor ? ["DocPreprocessor"] : [],
      ...useTextlineOrientation || textLineOrientation ? ["TextLineOrientation"] : []
    ],
    modelSelection: {
      textDetectionModelName: getModuleModelName(textDetection),
      textRecognitionModelName: getModuleModelName(textRecognition)
    },
    assets: {
      ...detAsset ? { det: detAsset } : {},
      ...recAsset ? { rec: recAsset } : {}
    },
    runtimeDefaults: applyGeneralPipelineRuntimeDefaults(textType, {
      text_det_limit_side_len: toFiniteNumber(textDetection.limit_side_len),
      text_det_limit_type: textDetection.limit_type || void 0,
      text_det_max_side_limit: toFiniteNumber(textDetection.max_side_limit),
      text_det_thresh: toFiniteNumber(textDetection.thresh),
      text_det_box_thresh: toFiniteNumber(textDetection.box_thresh),
      text_det_unclip_ratio: toFiniteNumber(textDetection.unclip_ratio),
      text_rec_score_thresh: toFiniteNumber(textRecognition.score_thresh)
    }),
    pipelineBatchSize,
    textDetectionBatchSize,
    textRecognitionBatchSize: textRecognitionBatchSizeFromModule
  };
}
function ensureServedFromHttp() {
  if (globalThis.location.protocol === "file:") {
    throw new Error("PaddleOCR.js requires an HTTP(S) origin so model assets can be fetched.");
  }
}
function hasDomConstructor(name) {
  return typeof globalThis[name] !== "undefined";
}
async function sourceToImageBitmap(source) {
  if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) return source;
  if (source instanceof Blob) return createImageBitmap(source);
  if (hasDomConstructor("HTMLCanvasElement") && source instanceof HTMLCanvasElement) {
    return createImageBitmap(source);
  }
  if (source instanceof ImageData) {
    // worker 补丁：Worker 无 document，回退 OffscreenCanvas
    const canvas = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(source.width, source.height);
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Failed to create a 2D canvas context.");
    ctx.putImageData(source, 0, 0);
    return createImageBitmap(canvas);
  }
  if (hasDomConstructor("HTMLImageElement") && source instanceof HTMLImageElement) {
    return createImageBitmap(source);
  }
  throw new Error("Unsupported image source. Use a Blob, ImageBitmap, ImageData, canvas, or img.");
}
async function sourceToClonedImageBitmap(source) {
  if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
    return createImageBitmap(source);
  }
  return sourceToImageBitmap(source);
}
function bitmapToSourceMat(cv, imageBitmap) {
  // worker 补丁：Worker 无 document，回退 OffscreenCanvas（predict 的每张图都走这里）
  const canvas = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
  canvas.width = imageBitmap.width;
  canvas.height = imageBitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Failed to create a 2D canvas context.");
  ctx.drawImage(imageBitmap, 0, 0);
  return {
    canvas,
    mat: cv.imread(canvas)
  };
}
async function sourceToMat(cv, source) {
  if (typeof cv.Mat === "function" && source instanceof cv.Mat) {
    const cloned = source.clone();
    return {
      width: source.cols,
      height: source.rows,
      mat: cloned,
      dispose() {
        cloned.delete();
      }
    };
  }
  const imageBitmap = await sourceToImageBitmap(source);
  const sourceImage = bitmapToSourceMat(cv, imageBitmap);
  return {
    width: imageBitmap.width,
    height: imageBitmap.height,
    mat: sourceImage.mat,
    dispose() {
      sourceImage.mat.delete();
      imageBitmap.close();
    }
  };
}
async function sourceToWorkerPayload(source) {
  if (typeof ImageBitmap === "undefined" || typeof createImageBitmap !== "function") {
    throw new Error("Worker mode requires ImageBitmap support in this browser.");
  }
  const imageBitmap = await sourceToClonedImageBitmap(source);
  return {
    payload: {
      kind: "imageBitmap",
      imageBitmap
    },
    transferables: [imageBitmap]
  };
}
var ortModulePromise = null;
async function loadOrtModule() {
  if (ortModulePromise) {
    return ortModulePromise;
  }
  ortModulePromise = Promise.resolve().then(() => (init_ort_bundle_min(), ort_bundle_min_exports));
  return ortModulePromise;
}
async function detectWebGpuAvailability() {
  var _a;
  const gpu = (_a = globalThis.navigator) == null ? void 0 : _a.gpu;
  if (!(gpu == null ? void 0 : gpu.requestAdapter)) {
    return {
      available: false,
      reason: "navigator.gpu is unavailable in this browser."
    };
  }
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      return {
        available: false,
        reason: "The browser did not return a WebGPU adapter."
      };
    }
    return {
      available: true,
      reason: ""
    };
  } catch (err) {
    return {
      available: false,
      reason: err instanceof Error ? err.message : "Failed to request a WebGPU adapter."
    };
  }
}
function getProviderCandidates(backend, webgpuState) {
  if (backend === "webgpu") {
    if (!webgpuState.available) {
      throw new Error(`WebGPU is unavailable: ${webgpuState.reason}`);
    }
    return [["webgpu"]];
  }
  if (backend === "wasm") {
    return [["wasm"]];
  }
  return webgpuState.available ? [["webgpu"], ["wasm"]] : [["wasm"]];
}
function applyOrtEnvironmentOptions(ort, ortOptions) {
  const wasmOptions = ort.env.wasm;
  if (ortOptions.wasmPaths !== void 0) {
    wasmOptions.wasmPaths = ortOptions.wasmPaths;
  }
  if (ortOptions.numThreads !== void 0) {
    wasmOptions.numThreads = ortOptions.numThreads;
  }
  if (ortOptions.simd !== void 0) {
    wasmOptions.simd = ortOptions.simd;
  }
  if (ortOptions.proxy !== void 0) {
    wasmOptions.proxy = ortOptions.proxy;
  }
  if (ortOptions.disableWasmProxy) {
    wasmOptions.proxy = false;
  }
}
async function initOrtRuntime(ortOptions = {}) {
  const backend = typeof ortOptions === "string" ? ortOptions : ortOptions.backend === "webgpu" || ortOptions.backend === "wasm" ? ortOptions.backend : "auto";
  const webgpuState = await detectWebGpuAvailability();
  const ort = await loadOrtModule();
  if (typeof ortOptions !== "string") {
    applyOrtEnvironmentOptions(ort, ortOptions);
  }
  return {
    ort,
    webgpuState,
    backend
  };
}
async function createSession(ort, modelBytes, providerCandidates) {
  let lastErr = null;
  for (const executionProviders of providerCandidates) {
    try {
      const session = await ort.InferenceSession.create(modelBytes, {
        executionProviders,
        graphOptimizationLevel: "all"
      });
      return { session, provider: executionProviders[0] };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Failed to create ONNX session.");
}
async function releaseSessions(...sessions) {
  await Promise.all(
    sessions.map(async (session) => {
      if (!(session == null ? void 0 : session.release)) return;
      await session.release();
    })
  );
}
function nowMs() {
  return performance.now();
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function distance2(p0, p1) {
  const dx = p0[0] - p1[0];
  const dy = p0[1] - p1[1];
  return Math.sqrt(dx * dx + dy * dy);
}
function withTimeout(promise, ms2, label) {
  let settled = false;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`${label} timed out after ${String(ms2 / 1e3)}s`));
    }, ms2);
    promise.then((result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    }).catch((err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
  });
}
function resolveRuntimeBatchSize(override, defaultBatchSize) {
  const rawBatch = override ?? defaultBatchSize;
  const coercedBatch = typeof rawBatch === "number" ? rawBatch : typeof rawBatch === "string" ? Number.parseInt(rawBatch, 10) : Number.NaN;
  return Math.max(1, Number.isFinite(coercedBatch) ? coercedBatch : 1);
}
function chunkArray(items, size) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
function deepClone(value) {
  // structuredClone 在旧版 Android WebView（Chrome < 98）不存在；
  // 这里只克隆纯配置对象（字符串/数字/布尔/数组/嵌套对象），JSON 往返足够且兼容性最好。
  return JSON.parse(JSON.stringify(value));
}
async function runInference(session, inputTensor) {
  const inputName = session.inputNames[0];
  const outputMap = await session.run({ [inputName]: inputTensor });
  return outputMap[session.outputNames[0]];
}
function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function parseInferenceConfigText(text) {
  const parsed = yaml.load(text);
  return isPlainObject(parsed) ? parsed : {};
}
function parseScaleValue(rawScale, fallback) {
  if (typeof rawScale === "number") return rawScale;
  if (typeof rawScale !== "string") return fallback;
  const normalized = rawScale.replace(/\s/g, "");
  const direct = Number(normalized);
  if (!Number.isNaN(direct)) return direct;
  const divParts = normalized.split("/");
  if (divParts.length === 2) {
    const numerator = Number(divParts[0].replace(/\.+$/, ""));
    const denominator = Number(divParts[1].replace(/\.+$/, ""));
    if (!Number.isNaN(numerator) && !Number.isNaN(denominator) && denominator !== 0) {
      return numerator / denominator;
    }
  }
  return fallback;
}
function getTransformOp(transformOps, opName) {
  for (const op of transformOps || []) {
    if (Object.prototype.hasOwnProperty.call(op, opName)) {
      return op[opName];
    }
  }
  return null;
}
function findModelNameInYamlNode(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const match = findModelNameInYamlNode(item);
      if (match) return match;
    }
    return null;
  }
  if (!isPlainObject(value)) {
    return null;
  }
  for (const [key, childValue] of Object.entries(value)) {
    if (key === "model_name" && typeof childValue === "string" && childValue.trim()) {
      return childValue;
    }
    const match = findModelNameInYamlNode(childValue);
    if (match) return match;
  }
  return null;
}
function extractInferenceModelName(configText) {
  var _a;
  const parsed = parseInferenceConfigText(configText);
  const preferredCandidates = [
    (_a = parsed.Global) == null ? void 0 : _a.model_name,
    parsed.model_name
  ];
  for (const candidate of preferredCandidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate;
    }
  }
  return findModelNameInYamlNode(parsed);
}
function toBgrFloatCHWFromBgr(bgr, width, height, normalizeConfig) {
  const data = new Float32Array(3 * width * height);
  const hw = width * height;
  const mean = normalizeConfig.mean;
  const std = normalizeConfig.std;
  const scale = normalizeConfig.scale;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      const p = idx * 3;
      const b = bgr[p];
      const g = bgr[p + 1];
      const r = bgr[p + 2];
      data[idx] = (b * scale - mean[0]) / std[0];
      data[idx + hw] = (g * scale - mean[1]) / std[1];
      data[idx + 2 * hw] = (r * scale - mean[2]) / std[2];
    }
  }
  return data;
}
function orderQuad(pts) {
  const points = pts.slice().sort((a, b) => a[0] - b[0]);
  let indexA;
  let indexB;
  let indexC;
  let indexD;
  if (points[1][1] > points[0][1]) {
    indexA = 0;
    indexD = 1;
  } else {
    indexA = 1;
    indexD = 0;
  }
  if (points[3][1] > points[2][1]) {
    indexB = 2;
    indexC = 3;
  } else {
    indexB = 3;
    indexC = 2;
  }
  return [points[indexA], points[indexB], points[indexC], points[indexD]];
}
function polygonArea(poly) {
  let area = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const j2 = (i + 1) % poly.length;
    area += poly[i][0] * poly[j2][1] - poly[j2][0] * poly[i][1];
  }
  return Math.abs(area) * 0.5;
}
function polygonPerimeter(poly) {
  let peri = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const j2 = (i + 1) % poly.length;
    peri += distance2(poly[i], poly[j2]);
  }
  return peri;
}
function chooseMaxAreaPath(paths) {
  let best = null;
  let bestArea = 0;
  for (const path of paths) {
    if (path.length < 4) continue;
    const poly = path.map((pt2) => [pt2.X, pt2.Y]);
    const area = polygonArea(poly);
    if (area > bestArea) {
      bestArea = area;
      best = path;
    }
  }
  return best;
}
function unclip(poly, unclipRatio) {
  const area = polygonArea(poly);
  const perimeter = polygonPerimeter(poly);
  if (perimeter <= 0) return null;
  const distance = area * unclipRatio / perimeter;
  const path = poly.map((p) => ({ X: Math.trunc(p[0]), Y: Math.trunc(p[1]) }));
  const offset = new import_clipper_lib.default.ClipperOffset();
  offset.AddPath(path, import_clipper_lib.default.JoinType.jtRound, import_clipper_lib.default.EndType.etClosedPolygon);
  const expanded = new import_clipper_lib.default.Paths();
  offset.Execute(expanded, distance);
  const best = chooseMaxAreaPath(expanded);
  if (!best) return null;
  return best.map((pt2) => [pt2.X, pt2.Y]);
}
function getMiniBoxFromPoints(cv, points) {
  const flat = [];
  for (const p of points) flat.push(p[0], p[1]);
  const contour = cv.matFromArray(points.length, 1, cv.CV_32FC2, flat);
  const rect = cv.minAreaRect(contour);
  const vertices = cv.RotatedRect.points(rect);
  const box = [];
  for (let i = 0; i < 4; i += 1) box.push([vertices[i].x, vertices[i].y]);
  contour.delete();
  const ordered = orderQuad(box);
  const side = Math.min(distance2(ordered[0], ordered[1]), distance2(ordered[1], ordered[2]));
  return { box: ordered, side };
}
function boxScoreFast(cv, predMat, box) {
  const h = predMat.rows;
  const w = predMat.cols;
  let minX = w - 1;
  let maxX = 0;
  let minY = h - 1;
  let maxY = 0;
  for (const p of box) {
    minX = Math.min(minX, p[0]);
    maxX = Math.max(maxX, p[0]);
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  }
  minX = clamp(Math.floor(minX), 0, w - 1);
  maxX = clamp(Math.ceil(maxX), 0, w - 1);
  minY = clamp(Math.floor(minY), 0, h - 1);
  maxY = clamp(Math.ceil(maxY), 0, h - 1);
  const rw = Math.max(1, maxX - minX + 1);
  const rh2 = Math.max(1, maxY - minY + 1);
  const roi = predMat.roi(new cv.Rect(minX, minY, rw, rh2));
  const mask = cv.Mat.zeros(rh2, rw, cv.CV_8UC1);
  const shifted = box.map((p) => [Math.trunc(p[0] - minX), Math.trunc(p[1] - minY)]);
  const flat = [];
  for (const p of shifted) flat.push(p[0], p[1]);
  const pts = cv.matFromArray(shifted.length, 1, cv.CV_32SC2, flat);
  const ptsVec = new cv.MatVector();
  ptsVec.push_back(pts);
  cv.fillPoly(mask, ptsVec, new cv.Scalar(1));
  const mean = cv.mean(roi, mask)[0];
  roi.delete();
  mask.delete();
  pts.delete();
  ptsVec.delete();
  return mean;
}
var DET_BOX_MIN_SIZE = 3;
var DEFAULT_DET_MODEL_PARSE_FALLBACKS = Object.freeze({
  resizeLong: 960,
  limitType: "max",
  maxSideLimit: 4e3,
  normalize: {
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    scale: 1 / 255
  },
  postprocess: {
    thresh: 0.3,
    boxThresh: 0.6,
    maxCandidates: 1e3,
    unclipRatio: 2
  }
});
var DEFAULT_DET_MODEL_CONFIG = Object.freeze({
  ...DEFAULT_DET_MODEL_PARSE_FALLBACKS
});
function parseDetLimitType(raw) {
  const v = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (v === "min" || v === "max") {
    return v;
  }
  return DEFAULT_DET_MODEL_PARSE_FALLBACKS.limitType;
}
function parseDetModelConfigText(text) {
  const parsed = parseInferenceConfigText(text);
  const preProcess = parsed.PreProcess;
  const transformOps = preProcess == null ? void 0 : preProcess.transform_ops;
  const resize = getTransformOp(transformOps, "DetResizeForTest");
  const normalize = getTransformOp(transformOps, "NormalizeImage");
  const postprocess2 = parsed.PostProcess || {};
  const maxSideRaw = resize == null ? void 0 : resize.max_side_limit;
  const maxSideLimit = Number(maxSideRaw);
  const maxSide = Number.isFinite(maxSideLimit) && maxSideLimit > 0 ? maxSideLimit : DEFAULT_DET_MODEL_PARSE_FALLBACKS.maxSideLimit;
  return {
    resizeLong: Number((resize == null ? void 0 : resize.resize_long) ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.resizeLong),
    limitType: parseDetLimitType(resize == null ? void 0 : resize.limit_type),
    maxSideLimit: maxSide,
    normalize: {
      mean: (normalize == null ? void 0 : normalize.mean) ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.normalize.mean,
      std: (normalize == null ? void 0 : normalize.std) ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.normalize.std,
      scale: parseScaleValue(normalize == null ? void 0 : normalize.scale, DEFAULT_DET_MODEL_PARSE_FALLBACKS.normalize.scale)
    },
    postprocess: {
      thresh: Number(postprocess2.thresh ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.postprocess.thresh),
      boxThresh: Number(
        postprocess2.box_thresh ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.postprocess.boxThresh
      ),
      maxCandidates: Number(
        postprocess2.max_candidates ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.postprocess.maxCandidates
      ),
      unclipRatio: Number(
        postprocess2.unclip_ratio ?? DEFAULT_DET_MODEL_PARSE_FALLBACKS.postprocess.unclipRatio
      )
    }
  };
}
function resolveDetParams(defaults, overrides) {
  return {
    limitSideLen: (overrides == null ? void 0 : overrides.limitSideLen) ?? defaults.limitSideLen,
    limitType: (overrides == null ? void 0 : overrides.limitType) ?? defaults.limitType,
    maxSideLimit: (overrides == null ? void 0 : overrides.maxSideLimit) ?? defaults.maxSideLimit,
    thresh: (overrides == null ? void 0 : overrides.thresh) ?? defaults.thresh,
    boxThresh: (overrides == null ? void 0 : overrides.boxThresh) ?? defaults.boxThresh,
    unclipRatio: (overrides == null ? void 0 : overrides.unclipRatio) ?? defaults.unclipRatio
  };
}
async function createDetModel({
  ort,
  modelBytes,
  configText,
  backend,
  webgpuState,
  batchSize: batchSizeArg
}) {
  assertModelResources("Detection", {
    model: modelBytes,
    config: configText
  });
  const config = parseDetModelConfigText(configText);
  const defaultBatchSize = Math.max(1, batchSizeArg ?? 1);
  const defaultParams = {
    limitSideLen: config.resizeLong,
    limitType: config.limitType,
    maxSideLimit: config.maxSideLimit,
    thresh: config.postprocess.thresh,
    boxThresh: config.postprocess.boxThresh,
    unclipRatio: config.postprocess.unclipRatio
  };
  let sessionState = await createDetModelSession(
    ort,
    modelBytes,
    backend,
    webgpuState
  );
  return {
    kind: "det",
    config,
    get provider() {
      return (sessionState == null ? void 0 : sessionState.provider) || "";
    },
    async predict(cv, mats, overrides) {
      if (!(sessionState == null ? void 0 : sessionState.session)) {
        throw new Error("Detection model session is not initialized.");
      }
      const params = resolveDetParams(defaultParams, overrides);
      const batchSize = resolveRuntimeBatchSize(overrides == null ? void 0 : overrides.batchSize, defaultBatchSize);
      const results = [];
      const runCtx = {
        cv,
        ort,
        config,
        session: sessionState.session
      };
      for (const chunk of chunkArray(mats, batchSize)) {
        const preps = preprocess$1({ cv, ort, config }, chunk, params);
        const inputTensor = packDetBatchTensor(ort, preps);
        const fullOutput = await runInference(sessionState.session, inputTensor);
        const internals = postprocess$1(runCtx, fullOutput, preps, params);
        for (const internal of internals) {
          results.push({
            boxes: internal.boxes,
            srcW: internal.prep.srcW,
            srcH: internal.prep.srcH
          });
        }
      }
      return results;
    },
    async dispose() {
      await releaseSessions(sessionState == null ? void 0 : sessionState.session);
      sessionState = null;
    }
  };
}
async function createDetModelSession(ort, modelBytes, backend, webgpuState) {
  const providerCandidates = getProviderCandidates(backend, webgpuState);
  return withTimeout(createSession(ort, modelBytes, providerCandidates), 6e4, "Detection model");
}
function preprocess$1(context, mats, params) {
  return mats.map((mat) => preprocessSample$1(context, mat, params));
}
function preprocessSample$1(context, sourceMat, params) {
  const { cv, ort, config } = context;
  const srcW = sourceMat.cols;
  const srcH = sourceMat.rows;
  const limitSideLen = Math.max(32, params.limitSideLen);
  const limitType = params.limitType;
  const maxSideLimit = Math.max(32, params.maxSideLimit);
  let scale = 1;
  if (limitType === "max") {
    const maxSide = Math.max(srcW, srcH);
    if (maxSide > limitSideLen) {
      scale = limitSideLen / Math.max(1, maxSide);
    }
  } else {
    const minSide = Math.min(srcW, srcH);
    if (minSide < limitSideLen) {
      scale = limitSideLen / Math.max(1, minSide);
    }
  }
  let dstW = Math.max(32, Math.round(srcW * scale / 32) * 32);
  let dstH = Math.max(32, Math.round(srcH * scale / 32) * 32);
  if (Math.max(dstW, dstH) > maxSideLimit) {
    const limitScale = maxSideLimit / Math.max(dstW, dstH);
    dstW = Math.max(32, Math.floor(dstW * limitScale));
    dstH = Math.max(32, Math.floor(dstH * limitScale));
  }
  dstW = clamp(dstW, 32, maxSideLimit);
  dstH = clamp(dstH, 32, maxSideLimit);
  dstW = Math.max(32, Math.round(dstW / 32) * 32);
  dstH = Math.max(32, Math.round(dstH / 32) * 32);
  const resized = new cv.Mat();
  const bgr = new cv.Mat();
  cv.resize(sourceMat, resized, new cv.Size(dstW, dstH), 0, 0, cv.INTER_LINEAR);
  if (resized.channels() === 4) {
    cv.cvtColor(resized, bgr, cv.COLOR_RGBA2BGR);
  } else if (resized.channels() === 1) {
    cv.cvtColor(resized, bgr, cv.COLOR_GRAY2BGR);
  } else {
    resized.copyTo(bgr);
  }
  const chw = toBgrFloatCHWFromBgr(bgr.data, dstW, dstH, config.normalize);
  resized.delete();
  bgr.delete();
  return {
    tensor: new ort.Tensor("float32", chw, [1, 3, dstH, dstW]),
    srcW,
    srcH,
    dstW,
    dstH
  };
}
function getDetMap(outputTensor) {
  const dims = outputTensor.dims;
  const data = outputTensor.data;
  if (dims.length === 4) return { data, h: dims[2], w: dims[3] };
  if (dims.length === 3) return { data, h: dims[1], w: dims[2] };
  throw new Error(`Unexpected det output dims: [${dims.join(", ")}]`);
}
function createBatchDetTensor(ort, preps, maxH, maxW) {
  const batch = preps.length;
  const plane = 3 * maxH * maxW;
  const out = new Float32Array(batch * plane);
  for (let i = 0; i < batch; i += 1) {
    const prep = preps[i];
    const chw = prep.tensor.data;
    const { dstH, dstW } = prep;
    const base = i * plane;
    for (let c = 0; c < 3; c += 1) {
      const srcChannelBase = c * dstH * dstW;
      const dstChannelBase = base + c * maxH * maxW;
      for (let y = 0; y < dstH; y += 1) {
        const srcRow = srcChannelBase + y * dstW;
        const dstRow = dstChannelBase + y * maxW;
        out.set(chw.subarray(srcRow, srcRow + dstW), dstRow);
      }
    }
  }
  return new ort.Tensor("float32", out, [batch, 3, maxH, maxW]);
}
function packDetBatchTensor(ort, preps) {
  const maxH = Math.max(...preps.map((p) => p.dstH));
  const maxW = Math.max(...preps.map((p) => p.dstW));
  return createBatchDetTensor(ort, preps, maxH, maxW);
}
function batchDetOutputPlaneOffset(dims, batchIndex) {
  const tail = dims.slice(1).reduce((a, b) => a * b, 1);
  return batchIndex * tail;
}
function detFeatureCropDims(dstH, dstW, maxH, maxW, ohFull, owFull) {
  const cropOh = Math.max(1, Math.min(ohFull, Math.round(ohFull * dstH / maxH)));
  const cropOw = Math.max(1, Math.min(owFull, Math.round(owFull * dstW / maxW)));
  return { cropOh, cropOw };
}
function sliceBatchedDetOutputPlane(ort, fullOutput, batchIndex, cropOh, cropOw, ohFull, owFull) {
  const data = fullOutput.data;
  const dims = fullOutput.dims;
  const base = batchDetOutputPlaneOffset(dims, batchIndex);
  const out = new Float32Array(cropOh * cropOw);
  for (let r = 0; r < cropOh; r += 1) {
    const rowStart = base + r * owFull;
    out.set(data.subarray(rowStart, rowStart + cropOw), r * cropOw);
  }
  return new ort.Tensor("float32", out, [1, 1, cropOh, cropOw]);
}
function postprocess$1(context, fullOutput, preps, params) {
  const { cv, ort, config } = context;
  const od2 = fullOutput.dims;
  if (od2.length !== 3 && od2.length !== 4) {
    throw new Error(`Unexpected det output dims: [${od2.join(", ")}]`);
  }
  const ohFull = od2.length === 4 ? od2[2] : od2[1];
  const owFull = od2.length === 4 ? od2[3] : od2[2];
  const nOut = od2.length === 4 ? od2[0] : preps.length === 1 ? 1 : od2[0];
  if (nOut !== preps.length) {
    throw new Error(
      `Detection batch output N=${String(nOut)} does not match input batch ${String(preps.length)}`
    );
  }
  const maxH = Math.max(...preps.map((p) => p.dstH));
  const maxW = Math.max(...preps.map((p) => p.dstW));
  const items = [];
  for (let i = 0; i < preps.length; i += 1) {
    const prep = preps[i];
    const { cropOh, cropOw } = detFeatureCropDims(prep.dstH, prep.dstW, maxH, maxW, ohFull, owFull);
    const planeTensor = sliceBatchedDetOutputPlane(
      ort,
      fullOutput,
      i,
      cropOh,
      cropOw,
      ohFull,
      owFull
    );
    const boxes = decodeDetOutput(
      { cv, config },
      planeTensor,
      prep,
      params.thresh,
      params.boxThresh,
      params.unclipRatio
    );
    items.push({ prep, boxes });
  }
  return items;
}
function decodeDetOutput(context, detOutput, meta, detThresh, boxThresh, unclipRatio) {
  const { cv, config } = context;
  const { data, h, w } = getDetMap(detOutput);
  const pred = cv.matFromArray(h, w, cv.CV_32FC1, data);
  const maskData = new Uint8Array(h * w);
  for (let i = 0; i < data.length; i += 1) {
    maskData[i] = data[i] > detThresh ? 255 : 0;
  }
  const bitmap = cv.matFromArray(h, w, cv.CV_8UC1, maskData);
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();
  cv.findContours(bitmap, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);
  const boxes = [];
  const candidateCount = Math.min(config.postprocess.maxCandidates, contours.size());
  for (let i = 0; i < candidateCount; i += 1) {
    const contour = contours.get(i);
    if (contour.rows < 4) {
      contour.delete();
      continue;
    }
    const points = [];
    for (let row = 0; row < contour.rows; row += 1) {
      points.push([contour.data32S[row * 2], contour.data32S[row * 2 + 1]]);
    }
    const mini = getMiniBoxFromPoints(cv, points);
    if (mini.side < DET_BOX_MIN_SIZE) {
      contour.delete();
      continue;
    }
    const score = boxScoreFast(cv, pred, mini.box);
    if (score < boxThresh) {
      contour.delete();
      continue;
    }
    const expanded = unclip(mini.box, unclipRatio);
    if (!expanded || expanded.length < 4) {
      contour.delete();
      continue;
    }
    const miniUnclip = getMiniBoxFromPoints(cv, expanded);
    if (miniUnclip.side < DET_BOX_MIN_SIZE + 2) {
      contour.delete();
      continue;
    }
    const poly = miniUnclip.box.map((point) => [
      clamp(Math.round(point[0] * meta.srcW / Math.max(1, w)), 0, meta.srcW),
      clamp(Math.round(point[1] * meta.srcH / Math.max(1, h)), 0, meta.srcH)
    ]);
    boxes.push({ poly, score });
    contour.delete();
  }
  pred.delete();
  bitmap.delete();
  contours.delete();
  hierarchy.delete();
  boxes.sort((a, b) => a.poly[0][1] - b.poly[0][1] || a.poly[0][0] - b.poly[0][0]);
  for (let i = 0; i < boxes.length - 1; i += 1) {
    for (let j2 = i; j2 >= 0; j2 -= 1) {
      if (Math.abs(boxes[j2 + 1].poly[0][1] - boxes[j2].poly[0][1]) < 10 && boxes[j2 + 1].poly[0][0] < boxes[j2].poly[0][0]) {
        const tmp = boxes[j2];
        boxes[j2] = boxes[j2 + 1];
        boxes[j2 + 1] = tmp;
      } else {
        break;
      }
    }
  }
  return boxes;
}
var DEFAULT_REC_ALPHANUMERIC_DICT = "0123456789abcdefghijklmnopqrstuvwxyz".split("");
var REC_NORMALIZE = Object.freeze({
  mean: [0.5, 0.5, 0.5],
  std: [0.5, 0.5, 0.5],
  scale: 1 / 255
});
var DEFAULT_REC_MODEL_PARSE_FALLBACKS = Object.freeze({
  imageShape: [3, 48, 320],
  charDict: []
});
var MAX_REC_WIDTH = 3200;
var DEFAULT_REC_MODEL_CONFIG = Object.freeze({
  ...DEFAULT_REC_MODEL_PARSE_FALLBACKS
});
function parseRecModelConfigText(text) {
  const parsed = parseInferenceConfigText(text);
  const preProcess = parsed.PreProcess;
  const transformOps = preProcess == null ? void 0 : preProcess.transform_ops;
  const resize = getTransformOp(transformOps, "RecResizeImg");
  const postprocess2 = parsed.PostProcess || {};
  const baseCharDict = postprocess2.character_dict;
  const imageShape = resize == null ? void 0 : resize.image_shape;
  if (!imageShape || !Array.isArray(imageShape) || imageShape.length < 3) {
    throw new Error("RecResizeImg.image_shape is required in rec inference.yml");
  }
  const charDict = Array.isArray(baseCharDict) && baseCharDict.length > 0 ? [...baseCharDict, " "] : [...DEFAULT_REC_ALPHANUMERIC_DICT, " "];
  return {
    imageShape,
    charDict
  };
}
async function createRecModel({
  ort,
  modelBytes,
  configText,
  backend,
  webgpuState,
  batchSize: batchSizeArg
}) {
  assertModelResources("Recognition", {
    model: modelBytes,
    config: configText
  });
  const config = parseRecModelConfigText(configText);
  const defaultBatchSize = Math.max(1, batchSizeArg ?? 1);
  let sessionState = await createRecModelSession(
    ort,
    modelBytes,
    backend,
    webgpuState
  );
  return {
    kind: "rec",
    config,
    get provider() {
      return (sessionState == null ? void 0 : sessionState.provider) || "";
    },
    async predict(cv, mats, overrides) {
      if (!(sessionState == null ? void 0 : sessionState.session)) {
        throw new Error("Recognition model session is not initialized.");
      }
      const batchSize = resolveRuntimeBatchSize(overrides == null ? void 0 : overrides.batchSize, defaultBatchSize);
      const ctx = { cv, config };
      const samples = preprocess(ctx, mats);
      const charDict = config.charDict;
      const ordered = samples.slice().sort((a, b) => a.width - b.width);
      const decoded = [];
      const targetH = config.imageShape[1];
      for (const batch of chunkArray(ordered, batchSize)) {
        const inputTensor = packRecBatchTensor(ort, batch, targetH);
        const output = await runInference(sessionState.session, inputTensor);
        const batchResults = postprocess(output, charDict);
        for (let index = 0; index < batchResults.length; index += 1) {
          decoded.push({
            inputIndex: batch[index].inputIndex,
            ...batchResults[index]
          });
        }
      }
      decoded.sort((a, b) => a.inputIndex - b.inputIndex);
      return decoded.map(({ text, score }) => ({ text, score }));
    },
    async dispose() {
      await releaseSessions(sessionState == null ? void 0 : sessionState.session);
      sessionState = null;
    }
  };
}
async function createRecModelSession(ort, modelBytes, backend, webgpuState) {
  const providerCandidates = getProviderCandidates(backend, webgpuState);
  return withTimeout(
    createSession(ort, modelBytes, providerCandidates),
    6e4,
    "Recognition model"
  );
}
function preprocess(context, mats) {
  const samples = [];
  for (let i = 0; i < mats.length; i += 1) {
    samples.push(preprocessSample(context, mats[i], i));
  }
  return samples;
}
function preprocessSample(context, cropMat, inputIndex) {
  const { cv, config } = context;
  const [channels, targetH, baseW] = config.imageShape;
  const srcW = cropMat.cols;
  const srcH = cropMat.rows;
  if (channels !== 3) {
    throw new Error(`Unexpected recognition channels: ${String(channels)}`);
  }
  const ratio = srcW / Math.max(1, srcH);
  const maxWhRatio = Math.max(baseW / Math.max(1, targetH), ratio);
  const recW = clamp(Math.trunc(targetH * maxWhRatio), 1, MAX_REC_WIDTH);
  const resizedW = Math.min(recW, Math.ceil(targetH * ratio));
  const resized = new cv.Mat();
  const bgr = new cv.Mat();
  cv.resize(cropMat, resized, new cv.Size(resizedW, targetH), 0, 0, cv.INTER_LINEAR);
  if (resized.channels() === 4) {
    cv.cvtColor(resized, bgr, cv.COLOR_RGBA2BGR);
  } else if (resized.channels() === 1) {
    cv.cvtColor(resized, bgr, cv.COLOR_GRAY2BGR);
  } else {
    resized.copyTo(bgr);
  }
  const resizedChw = toBgrFloatCHWFromBgr(bgr.data, resizedW, targetH, REC_NORMALIZE);
  const chw = new Float32Array(3 * targetH * recW);
  const dstPerChannel = targetH * recW;
  const srcPerChannel = targetH * resizedW;
  for (let channel = 0; channel < 3; channel += 1) {
    for (let row = 0; row < targetH; row += 1) {
      const srcStart = channel * srcPerChannel + row * resizedW;
      const dstStart = channel * dstPerChannel + row * recW;
      chw.set(resizedChw.subarray(srcStart, srcStart + resizedW), dstStart);
    }
  }
  bgr.delete();
  resized.delete();
  return { inputIndex, width: recW, chw };
}
function createBatchTensor(ort, samples, maxW, targetH) {
  const batch = samples.length;
  const out = new Float32Array(batch * 3 * targetH * maxW);
  const dstPerChannel = targetH * maxW;
  for (let index = 0; index < batch; index += 1) {
    const sample = samples[index];
    const srcW = sample.width;
    const srcPerChannel = targetH * srcW;
    for (let channel = 0; channel < 3; channel += 1) {
      const srcBase = channel * srcPerChannel;
      const dstBase = index * (3 * dstPerChannel) + channel * dstPerChannel;
      for (let row = 0; row < targetH; row += 1) {
        const srcStart = srcBase + row * srcW;
        const dstStart = dstBase + row * maxW;
        out.set(sample.chw.subarray(srcStart, srcStart + srcW), dstStart);
      }
    }
  }
  return new ort.Tensor("float32", out, [batch, 3, targetH, maxW]);
}
function packRecBatchTensor(ort, samples, targetH) {
  const maxW = samples.reduce((acc, sample) => Math.max(acc, sample.width), 1);
  return createBatchTensor(ort, samples, maxW, targetH);
}
function decodeCTCSample(data, offset, timeSteps, classes, charDict) {
  let prevIdx = -1;
  let text = "";
  const probs = [];
  for (let step = 0; step < timeSteps; step += 1) {
    let maxIdx = 0;
    let maxVal = -Infinity;
    const stepOffset = offset + step * classes;
    for (let cls = 0; cls < classes; cls += 1) {
      const value = data[stepOffset + cls];
      if (value > maxVal) {
        maxVal = value;
        maxIdx = cls;
      }
    }
    if (maxIdx > 0 && maxIdx !== prevIdx) {
      const dictIdx = maxIdx - 1;
      if (dictIdx >= 0 && dictIdx < charDict.length) {
        text += charDict[dictIdx];
        probs.push(maxVal);
      }
    }
    prevIdx = maxIdx;
  }
  const score = probs.length ? probs.reduce((a, b) => a + b, 0) / probs.length : 0;
  return { text, score };
}
function postprocess(output, charDict) {
  const dims = output.dims;
  if (dims.length !== 3) {
    throw new Error(`Unexpected rec output dims: [${dims.join(", ")}]`);
  }
  const sampleCount = dims[0];
  const timeSteps = dims[1];
  const classes = dims[2];
  const data = output.data;
  const stride = timeSteps * classes;
  const results = [];
  for (let index = 0; index < sampleCount; index += 1) {
    results.push(decodeCTCSample(data, index * stride, timeSteps, classes, charDict));
  }
  return results;
}
function cropByPoly(cv, srcMat, poly) {
  const ordered = getMiniBoxFromPoints(cv, poly).box;
  const widthTop = Math.hypot(ordered[1][0] - ordered[0][0], ordered[1][1] - ordered[0][1]);
  const widthBottom = Math.hypot(ordered[2][0] - ordered[3][0], ordered[2][1] - ordered[3][1]);
  const heightLeft = Math.hypot(ordered[3][0] - ordered[0][0], ordered[3][1] - ordered[0][1]);
  const heightRight = Math.hypot(ordered[2][0] - ordered[1][0], ordered[2][1] - ordered[1][1]);
  const cropW = Math.max(1, Math.floor(Math.max(widthTop, widthBottom)));
  const cropH = Math.max(1, Math.floor(Math.max(heightLeft, heightRight)));
  const srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
    ordered[0][0],
    ordered[0][1],
    ordered[1][0],
    ordered[1][1],
    ordered[2][0],
    ordered[2][1],
    ordered[3][0],
    ordered[3][1]
  ]);
  const dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, cropW, 0, cropW, cropH, 0, cropH]);
  const transform = cv.getPerspectiveTransform(srcTri, dstTri);
  const warped = new cv.Mat();
  cv.warpPerspective(
    srcMat,
    warped,
    transform,
    new cv.Size(cropW, cropH),
    cv.INTER_CUBIC,
    cv.BORDER_REPLICATE,
    new cv.Scalar()
  );
  srcTri.delete();
  dstTri.delete();
  transform.delete();
  if (warped.rows / Math.max(1, warped.cols) >= 1.5) {
    const rotated = new cv.Mat();
    cv.rotate(warped, rotated, cv.ROTATE_90_COUNTERCLOCKWISE);
    warped.delete();
    return rotated;
  }
  return warped;
}
var cachedCvPromise = null;
async function getOpenCv() {
  let cv;
  if (opencv_shim_default instanceof Promise) {
    cv = await opencv_shim_default;
  } else {
    const mod = opencv_shim_default;
    if (mod.Mat) {
      cv = opencv_shim_default;
    } else {
      await new Promise((resolve) => {
        mod.onRuntimeInitialized = () => {
          resolve();
        };
      });
      cv = opencv_shim_default;
    }
  }
  return { cv };
}
async function initOpenCvRuntime() {
  if (!cachedCvPromise) {
    cachedCvPromise = getOpenCv().catch((error) => {
      cachedCvPromise = null;
      throw error;
    });
  }
  return cachedCvPromise;
}
function firstDefined(...values) {
  for (const value of values) {
    if (value !== void 0 && value !== null) {
      return value;
    }
  }
  return void 0;
}
function toNumberOrUndefined(value) {
  if (value === void 0 || value === null) return void 0;
  const num = Number(value);
  return Number.isFinite(num) ? num : void 0;
}
function getOcrRuntimeParams(config, defaults = {}, params = {}) {
  return {
    det: {
      limitSideLen: toNumberOrUndefined(
        firstDefined(
          params.text_det_limit_side_len,
          params.textDetLimitSideLen,
          defaults.text_det_limit_side_len,
          defaults.textDetLimitSideLen,
          config.det.resizeLong
        )
      ),
      limitType: firstDefined(
        params.text_det_limit_type,
        params.textDetLimitType,
        defaults.text_det_limit_type,
        defaults.textDetLimitType,
        config.det.limitType
      ),
      maxSideLimit: toNumberOrUndefined(
        firstDefined(
          params.text_det_max_side_limit,
          params.textDetMaxSideLimit,
          defaults.text_det_max_side_limit,
          defaults.textDetMaxSideLimit,
          config.det.maxSideLimit
        )
      ),
      thresh: toNumberOrUndefined(
        firstDefined(
          params.text_det_thresh,
          params.textDetThresh,
          defaults.text_det_thresh,
          defaults.textDetThresh,
          config.det.postprocess.thresh
        )
      ),
      boxThresh: toNumberOrUndefined(
        firstDefined(
          params.text_det_box_thresh,
          params.textDetBoxThresh,
          defaults.text_det_box_thresh,
          defaults.textDetBoxThresh,
          config.det.postprocess.boxThresh
        )
      ),
      unclipRatio: toNumberOrUndefined(
        firstDefined(
          params.text_det_unclip_ratio,
          params.textDetUnclipRatio,
          defaults.text_det_unclip_ratio,
          defaults.textDetUnclipRatio,
          config.det.postprocess.unclipRatio
        )
      )
    },
    pipeline: {
      scoreThresh: Number(
        firstDefined(
          params.text_rec_score_thresh,
          params.textRecScoreThresh,
          defaults.text_rec_score_thresh,
          defaults.textRecScoreThresh,
          0
        )
      )
    }
  };
}
var DEFAULT_OCR_PIPELINE_CONFIG_TEXT = `
pipeline_name: OCR

text_type: general

use_doc_preprocessor: False
use_textline_orientation: False

SubPipelines:
  DocPreprocessor:
    pipeline_name: doc_preprocessor
    use_doc_orientation_classify: False
    use_doc_unwarping: False
    SubModules:
      DocOrientationClassify:
        module_name: doc_text_orientation
        model_name: PP-LCNet_x1_0_doc_ori
        model_dir: null
      DocUnwarping:
        module_name: image_unwarping
        model_name: UVDoc
        model_dir: null

SubModules:
  TextDetection:
    module_name: text_detection
    model_name: PP-OCRv5_mobile_det
    model_dir: null
    limit_side_len: 64
    limit_type: min
    max_side_limit: 4000
    thresh: 0.3
    box_thresh: 0.6
    unclip_ratio: 1.5
  TextLineOrientation:
    module_name: textline_orientation
    model_name: PP-LCNet_x1_0_textline_ori
    model_dir: null
    batch_size: 6
  TextRecognition:
    module_name: text_recognition
    model_name: PP-OCRv5_mobile_rec
    model_dir: null
    batch_size: 6
    score_thresh: 0.0
`.trimStart();
var DEFAULT_OCR_CONFIG = {
  det: DEFAULT_DET_MODEL_CONFIG,
  rec: DEFAULT_REC_MODEL_CONFIG
};
var DEFAULT_NORMALIZED_PIPELINE_CONFIG = normalizeOcrPipelineConfig(
  DEFAULT_OCR_PIPELINE_CONFIG_TEXT
);
var DEFAULT_MODEL_SELECTION = Object.freeze({
  ...DEFAULT_NORMALIZED_PIPELINE_CONFIG.modelSelection
});
var DEFAULT_LANG_VERSION_MODEL_SELECTION = Object.freeze({
  ...DEFAULT_MODEL_SELECTION
});
var PP_OCRV6_LANG_VERSION_MODEL_SELECTION = Object.freeze({
  textDetectionModelName: "PP-OCRv6_small_det",
  textRecognitionModelName: "PP-OCRv6_small_rec"
});
var _LATIN_LANGS = /* @__PURE__ */ new Set([
  "af",
  "az",
  "bs",
  "cs",
  "cy",
  "da",
  "de",
  "es",
  "et",
  "fr",
  "ga",
  "hr",
  "hu",
  "id",
  "is",
  "it",
  "ku",
  "la",
  "lt",
  "lv",
  "mi",
  "ms",
  "mt",
  "nl",
  "no",
  "oc",
  "pi",
  "pl",
  "pt",
  "ro",
  "rs_latin",
  "sk",
  "sl",
  "sq",
  "sv",
  "sw",
  "tl",
  "tr",
  "uz",
  "vi",
  "french",
  "german",
  "fi",
  "eu",
  "gl",
  "lb",
  "rm",
  "ca",
  "qu"
]);
var _PPOCRV6_UNSUPPORTED_LATIN_LANGS = /* @__PURE__ */ new Set(["pi"]);
var _PPOCRV6_LANGS = /* @__PURE__ */ new Set([
  "ch",
  "chinese_cht",
  "en",
  "japan",
  ...[..._LATIN_LANGS].filter((lang) => !_PPOCRV6_UNSUPPORTED_LATIN_LANGS.has(lang))
]);
function isPpOcrV6Lang(lang) {
  return _PPOCRV6_LANGS.has(lang);
}
var OCR_MODEL_ROLES = Object.freeze([
  {
    assetKey: "det",
    modelRole: "TextDetection",
    selectionKey: "textDetectionModelName",
    nameAliases: ["text_detection_model_name", "textDetectionModelName"],
    assetAliases: ["textDetectionModelAsset", "text_detection_model_dir", "textDetectionModelDir"],
    nameLabel: "text detection model name",
    assetLabel: "text detection model asset",
    assetRequirementError: "text_detection_model_dir requires text_detection_model_name."
  },
  {
    assetKey: "rec",
    modelRole: "TextRecognition",
    selectionKey: "textRecognitionModelName",
    nameAliases: ["text_recognition_model_name", "textRecognitionModelName"],
    assetAliases: [
      "textRecognitionModelAsset",
      "text_recognition_model_dir",
      "textRecognitionModelDir"
    ],
    nameLabel: "text recognition model name",
    assetLabel: "text recognition model asset",
    assetRequirementError: "text_recognition_model_dir requires text_recognition_model_name."
  }
]);
var SUPPORTED_LANG_VERSION_MODELS = /* @__PURE__ */ new Map([
  ["ch::PP-OCRv5", DEFAULT_LANG_VERSION_MODEL_SELECTION],
  ["chinese_cht::PP-OCRv5", DEFAULT_LANG_VERSION_MODEL_SELECTION],
  ["en::PP-OCRv5", DEFAULT_LANG_VERSION_MODEL_SELECTION],
  ["japan::PP-OCRv5", DEFAULT_LANG_VERSION_MODEL_SELECTION]
]);
function readAliasedOption(options, aliases, label) {
  let resolved;
  let hasResolvedValue = false;
  for (const alias of aliases) {
    if (!(alias in options)) continue;
    const value = options[alias];
    if (!hasResolvedValue) {
      resolved = value;
      hasResolvedValue = true;
      continue;
    }
    if (value !== resolved) {
      throw new Error(`Conflicting values provided for ${label}: ${aliases.join(", ")}.`);
    }
  }
  return hasResolvedValue ? resolved : void 0;
}
function isLimitType(value) {
  return value === "min" || value === "max";
}
function overlayPipelineRuntimeDefaults(base, explicit) {
  const next = { ...base };
  for (const key of Object.keys(explicit)) {
    const value = explicit[key];
    if (value === void 0) continue;
    next[key] = value;
  }
  return next;
}
function readExplicitPipelineRuntimeDefaults(options) {
  const out = {};
  const limitSide = readAliasedOption(
    options,
    ["text_det_limit_side_len", "textDetLimitSideLen"],
    "text_det_limit_side_len"
  );
  if (limitSide !== void 0) {
    const n = toFiniteNumber(limitSide);
    if (n !== void 0) out.text_det_limit_side_len = n;
  }
  const limitType = readAliasedOption(
    options,
    ["text_det_limit_type", "textDetLimitType"],
    "text_det_limit_type"
  );
  if (limitType !== void 0 && isLimitType(limitType)) {
    out.text_det_limit_type = limitType;
  }
  const maxSide = readAliasedOption(
    options,
    ["text_det_max_side_limit", "textDetMaxSideLimit"],
    "text_det_max_side_limit"
  );
  if (maxSide !== void 0) {
    const n = toFiniteNumber(maxSide);
    if (n !== void 0) out.text_det_max_side_limit = n;
  }
  const detThresh = readAliasedOption(
    options,
    ["text_det_thresh", "textDetThresh"],
    "text_det_thresh"
  );
  if (detThresh !== void 0) {
    const n = toFiniteNumber(detThresh);
    if (n !== void 0) out.text_det_thresh = n;
  }
  const boxThresh = readAliasedOption(
    options,
    ["text_det_box_thresh", "textDetBoxThresh"],
    "text_det_box_thresh"
  );
  if (boxThresh !== void 0) {
    const n = toFiniteNumber(boxThresh);
    if (n !== void 0) out.text_det_box_thresh = n;
  }
  const unclip2 = readAliasedOption(
    options,
    ["text_det_unclip_ratio", "textDetUnclipRatio"],
    "text_det_unclip_ratio"
  );
  if (unclip2 !== void 0) {
    const n = toFiniteNumber(unclip2);
    if (n !== void 0) out.text_det_unclip_ratio = n;
  }
  const recScore = readAliasedOption(
    options,
    ["text_rec_score_thresh", "textRecScoreThresh"],
    "text_rec_score_thresh"
  );
  if (recScore !== void 0) {
    const n = toFiniteNumber(recScore);
    if (n !== void 0) out.text_rec_score_thresh = n;
  }
  return out;
}
function toBatchSizeOption(value) {
  const n = toFiniteNumber(value);
  return n !== void 0 && n >= 1 ? Math.floor(n) : void 0;
}
function readExplicitBatchSizes(options) {
  return {
    det: toBatchSizeOption(
      readAliasedOption(
        options,
        ["textDetectionBatchSize", "text_detection_batch_size"],
        "textDetectionBatchSize"
      )
    ),
    rec: toBatchSizeOption(
      readAliasedOption(
        options,
        ["textRecognitionBatchSize", "text_recognition_batch_size"],
        "textRecognitionBatchSize"
      )
    ),
    pipeline: toBatchSizeOption(
      readAliasedOption(
        options,
        ["pipelineBatchSize", "pipeline_batch_size", "batch_size"],
        "pipelineBatchSize"
      )
    )
  };
}
function mergeNormalizedPipelineConfigWithExplicit(normalized, options) {
  const explicitRuntime = readExplicitPipelineRuntimeDefaults(options);
  const explicitBatch = readExplicitBatchSizes(options);
  const merged = deepClone(normalized);
  merged.runtimeDefaults = overlayPipelineRuntimeDefaults(merged.runtimeDefaults, explicitRuntime);
  if (explicitBatch.det !== void 0) {
    merged.textDetectionBatchSize = explicitBatch.det;
  }
  if (explicitBatch.rec !== void 0) {
    merged.textRecognitionBatchSize = explicitBatch.rec;
  }
  if (explicitBatch.pipeline !== void 0) {
    merged.pipelineBatchSize = explicitBatch.pipeline;
  }
  return merged;
}
function resolveWarningBehavior(value) {
  if (value === "ignore" || value === "error") return value;
  return "warn";
}
function emitPipelineWarnings(warnings, behavior) {
  if (!warnings.length || behavior === "ignore") return;
  if (behavior === "error") {
    throw new Error(warnings.join(" "));
  }
  for (const warning of warnings) {
    console.warn(`[PaddleOCR.js] ${warning}`);
  }
}
function resolveModelAssetByName(_modelRole, modelName) {
  const asset = DEFAULT_MODEL_ASSETS[modelName];
  if (!asset) {
    throw new Error(`Unknown model asset "${modelName}".`);
  }
  return { url: asset.url };
}
function getSelectedModelName(baseSelection, configSelection, explicitSelection, selectionKey) {
  return (explicitSelection == null ? void 0 : explicitSelection[selectionKey]) ?? (configSelection == null ? void 0 : configSelection[selectionKey]) ?? (baseSelection == null ? void 0 : baseSelection[selectionKey]) ?? null;
}
function createResolvedModelSelection(baseSelection, configSelection, explicitSelection) {
  return Object.fromEntries(
    OCR_MODEL_ROLES.map((role) => [
      role.selectionKey,
      getSelectedModelName(baseSelection, configSelection, explicitSelection, role.selectionKey)
    ])
  );
}
function validateLoadedModelName(modelRole, expectedModelName, configText) {
  if (!expectedModelName) {
    throw new Error(`${modelRole} model selection must define model_name.`);
  }
  const declaredModelName = extractInferenceModelName(configText);
  if (!declaredModelName) {
    throw new Error(`${modelRole} in inference.yml must define model_name.`);
  }
  if (declaredModelName !== expectedModelName) {
    throw new Error(
      `${modelRole} in inference.yml declares model_name "${declaredModelName}" but requested model_name is "${expectedModelName}".`
    );
  }
}
function resolveSelectedAsset(assetRole, modelRole, selectionKey, baseSelection, configSelection, explicitSelection, configAssets, explicitAssets) {
  const explicitAsset = explicitAssets == null ? void 0 : explicitAssets[assetRole];
  if (explicitAsset) {
    return explicitAsset;
  }
  const explicitModelName = explicitSelection == null ? void 0 : explicitSelection[selectionKey];
  if (explicitModelName) {
    return resolveModelAssetByName(modelRole, explicitModelName);
  }
  const configAsset = configAssets == null ? void 0 : configAssets[assetRole];
  if (configAsset) {
    return configAsset;
  }
  const configModelName = configSelection == null ? void 0 : configSelection[selectionKey];
  if (configModelName) {
    return resolveModelAssetByName(modelRole, configModelName);
  }
  const baseModelName = baseSelection == null ? void 0 : baseSelection[selectionKey];
  if (baseModelName) {
    return resolveModelAssetByName(modelRole, baseModelName);
  }
  return null;
}
function createOcrAssets(baseSelection, configSelection, explicitSelection, configAssets, explicitAssets) {
  const assets = Object.fromEntries(
    OCR_MODEL_ROLES.map((role) => [
      role.assetKey,
      resolveSelectedAsset(
        role.assetKey,
        role.modelRole,
        role.selectionKey,
        baseSelection,
        configSelection,
        explicitSelection,
        configAssets,
        explicitAssets
      )
    ])
  );
  if (Object.values(assets).some((asset) => !asset)) {
    throw new Error("OCR model selection must define both detection and recognition models.");
  }
  return assets;
}
function getExplicitModelSelection(options) {
  const modelSelection = {};
  const assets = {};
  let hasAnyOption = false;
  for (const role of OCR_MODEL_ROLES) {
    const modelName = readAliasedOption(options, role.nameAliases, role.nameLabel);
    const asset = readAliasedOption(options, role.assetAliases, role.assetLabel);
    if (modelName !== void 0) {
      modelSelection[role.selectionKey] = modelName;
      hasAnyOption = true;
    }
    if (asset !== void 0) {
      if (modelName === void 0) {
        throw new Error(role.assetRequirementError);
      }
      assets[role.assetKey] = asset;
      hasAnyOption = true;
    }
  }
  if (!hasAnyOption) {
    return null;
  }
  return {
    modelSelection,
    assets
  };
}
function resolveBaseModelSelection(options, includeDefaultBase = false) {
  const ocrVersion = readAliasedOption(options, ["ocrVersion", "ocr_version"], "ocrVersion");
  if (!options.lang && !ocrVersion) {
    return includeDefaultBase ? DEFAULT_MODEL_SELECTION : null;
  }
  const lang = options.lang || "ch";
  const resolvedOcrVersion = ocrVersion || "PP-OCRv5";
  if (resolvedOcrVersion === "PP-OCRv6") {
    if (!isPpOcrV6Lang(lang)) {
      throw new Error(
        `Unsupported lang/ocrVersion combination: lang="${lang}", ocrVersion="${resolvedOcrVersion}".`
      );
    }
    return PP_OCRV6_LANG_VERSION_MODEL_SELECTION;
  }
  const modelSelection = SUPPORTED_LANG_VERSION_MODELS.get(`${lang}::${resolvedOcrVersion}`);
  if (!modelSelection) {
    throw new Error(
      `Unsupported lang/ocrVersion combination: lang="${lang}", ocrVersion="${resolvedOcrVersion}".`
    );
  }
  return modelSelection;
}
function resolveConstructionOptions(options = {}) {
  const pipelineInput = options.pipelineConfig;
  const userPipelineConfig = pipelineInput != null ? normalizeOcrPipelineConfig(pipelineInput) : null;
  const warningBehavior = resolveWarningBehavior(options.unsupportedBehavior);
  const warnings = (userPipelineConfig == null ? void 0 : userPipelineConfig.warnings) || [];
  const baseSelection = resolveBaseModelSelection(options, !userPipelineConfig);
  const configSelection = (userPipelineConfig == null ? void 0 : userPipelineConfig.modelSelection) || null;
  const configAssets = (userPipelineConfig == null ? void 0 : userPipelineConfig.assets) || null;
  const explicitOptions = getExplicitModelSelection(options);
  const explicitSelection = (explicitOptions == null ? void 0 : explicitOptions.modelSelection) || null;
  const explicitAssets = (explicitOptions == null ? void 0 : explicitOptions.assets) || null;
  const resolvedModelSelection = createResolvedModelSelection(
    baseSelection,
    configSelection,
    explicitSelection
  );
  const assets = createOcrAssets(
    baseSelection,
    configSelection,
    explicitSelection,
    configAssets,
    explicitAssets
  );
  const baseNormalized = userPipelineConfig ?? DEFAULT_NORMALIZED_PIPELINE_CONFIG;
  if (userPipelineConfig) {
    emitPipelineWarnings(warnings, warningBehavior);
  }
  const merged = mergeNormalizedPipelineConfigWithExplicit(baseNormalized, options);
  merged.modelSelection = resolvedModelSelection;
  merged.assets = { ...assets };
  return merged;
}
function resolveBackend(raw) {
  if (raw === "webgpu" || raw === "wasm") return raw;
  return "auto";
}
function normalizeOrtOptions(ortOptions = {}) {
  const backend = resolveBackend(ortOptions.backend);
  return {
    backend,
    ...ortOptions.wasmPaths !== void 0 ? { wasmPaths: ortOptions.wasmPaths } : {},
    ...ortOptions.numThreads !== void 0 ? { numThreads: ortOptions.numThreads } : {},
    ...ortOptions.simd !== void 0 ? { simd: ortOptions.simd } : {},
    ...ortOptions.proxy !== void 0 ? { proxy: ortOptions.proxy } : {}
  };
}
function resolveWorkerOptions(workerOption) {
  if (!workerOption) {
    return {
      enabled: false,
      createWorker: null
    };
  }
  if (workerOption === true) {
    return {
      enabled: true,
      createWorker: null
    };
  }
  if (typeof workerOption === "object") {
    const opts = workerOption;
    return {
      enabled: true,
      createWorker: typeof opts.createWorker === "function" ? opts.createWorker : null
    };
  }
  throw new Error("worker must be a boolean or an options object.");
}
function resolvePaddleOCROptions(options = {}) {
  return {
    pipelineConfig: resolveConstructionOptions(options),
    ortOptions: normalizeOrtOptions(options.ortOptions || {})
  };
}
function cloneDefaultOcrConfig() {
  return deepClone(DEFAULT_OCR_CONFIG);
}
function noopEnsureServedFromHttp() {
}
function getResolvedAssets(assets) {
  const det = assets == null ? void 0 : assets.det;
  const rec = assets == null ? void 0 : assets.rec;
  if (!det || typeof det !== "object" || !rec || typeof rec !== "object") {
    throw new Error(
      "PaddleOCRCore requires pre-resolved detection and recognition asset descriptors."
    );
  }
  return { det, rec };
}
var OcrPipelineRunner = class {
  constructor(options) {
    __publicField(this, "options");
    __publicField(this, "modelConfig");
    __publicField(this, "runtimeDefaults");
    __publicField(this, "cv");
    __publicField(this, "ort");
    __publicField(this, "detModel");
    __publicField(this, "recModel");
    __publicField(this, "webgpuState");
    __publicField(this, "pipelineConfig");
    __publicField(this, "lastInitializationSummary");
    __publicField(this, "ensureServedFromHttp");
    __publicField(this, "sourceToMat");
    this.options = options;
    this.modelConfig = cloneDefaultOcrConfig();
    this.pipelineConfig = options.pipelineConfig;
    this.runtimeDefaults = { ...options.pipelineConfig.runtimeDefaults };
    this.cv = null;
    this.ort = null;
    this.detModel = null;
    this.recModel = null;
    this.webgpuState = { available: false, reason: "" };
    this.lastInitializationSummary = null;
    this.ensureServedFromHttp = options.ensureServedFromHttp || noopEnsureServedFromHttp;
    this.sourceToMat = options.sourceToMat;
  }
  async initialize() {
    this.ensureServedFromHttp();
    const start = nowMs();
    const { cv } = await initOpenCvRuntime();
    this.cv = cv;
    const { ort, webgpuState, backend } = await initOrtRuntime(this.options.ortOptions || {});
    this.ort = ort;
    this.webgpuState = webgpuState;
    const assets = getResolvedAssets(this.pipelineConfig.assets);
    const fetchImpl = this.options.fetch || fetch;
    const loadedAssets = await Promise.all([
      loadModelAsset(assets.det, fetchImpl),
      loadModelAsset(assets.rec, fetchImpl)
    ]);
    validateLoadedModelName(
      "TextDetection",
      this.pipelineConfig.modelSelection.textDetectionModelName,
      loadedAssets[0].configText
    );
    validateLoadedModelName(
      "TextRecognition",
      this.pipelineConfig.modelSelection.textRecognitionModelName,
      loadedAssets[1].configText
    );
    await this.disposeModelsOnly();
    const detBatchSize = this.pipelineConfig.textDetectionBatchSize;
    const recBatchSize = this.pipelineConfig.textRecognitionBatchSize;
    const [detModel, recModel] = await Promise.all([
      createDetModel({
        ort: this.ort,
        modelBytes: loadedAssets[0].modelBytes,
        configText: loadedAssets[0].configText,
        backend,
        webgpuState,
        batchSize: detBatchSize
      }),
      createRecModel({
        ort: this.ort,
        modelBytes: loadedAssets[1].modelBytes,
        configText: loadedAssets[1].configText,
        backend,
        webgpuState,
        batchSize: recBatchSize
      })
    ]);
    this.detModel = detModel;
    this.recModel = recModel;
    this.modelConfig = {
      det: this.detModel.config,
      rec: this.recModel.config
    };
    const elapsed = nowMs() - start;
    this.lastInitializationSummary = {
      backend,
      webgpuAvailable: webgpuState.available,
      detProvider: this.detModel.provider,
      recProvider: this.recModel.provider,
      assets: loadedAssets.map((asset) => asset.download),
      elapsedMs: elapsed,
      pipelineConfigWarnings: this.pipelineConfig.warnings
    };
    return this.lastInitializationSummary;
  }
  getInitializationSummary() {
    return this.lastInitializationSummary;
  }
  getModelConfig() {
    return this.modelConfig;
  }
  async predict(input, params = {}) {
    var _a, _b2, _c2;
    if (!this.sourceToMat) {
      throw new Error("PaddleOCR source adapter is not configured.");
    }
    if (!this.detModel || !this.recModel || !this.cv || !this.ort) {
      await this.initialize();
    }
    const cv = this.cv;
    const detModel = this.detModel;
    const recModel = this.recModel;
    if (!cv || !detModel || !recModel) {
      throw new Error("Initialization did not complete. Call initialize() first.");
    }
    const sources = Array.isArray(input) ? input : [input];
    const sourceToMat2 = this.sourceToMat;
    const pipelineBatchSize = Math.max(1, Math.floor(this.pipelineConfig.pipelineBatchSize) || 1);
    const sourceBatches = chunkArray(sources, pipelineBatchSize);
    const totalStart = nowMs();
    const resolved = getOcrRuntimeParams(this.modelConfig, this.runtimeDefaults, params);
    let sumDetMs = 0;
    let sumRecMs = 0;
    const partials = [];
    for (const batchSources of sourceBatches) {
      const sourceImages = await Promise.all(
        batchSources.map((source) => Promise.resolve(sourceToMat2(cv, source)))
      );
      try {
        const detStart = nowMs();
        const detResults = await detModel.predict(
          cv,
          sourceImages.map((s) => s.mat),
          resolved.det
        );
        sumDetMs += nowMs() - detStart;
        const recStart = nowMs();
        const perImageItems = [];
        for (let imgIdx = 0; imgIdx < detResults.length; imgIdx += 1) {
          const detBoxes = ((_a = detResults[imgIdx]) == null ? void 0 : _a.boxes) ?? [];
          const cropMats = [];
          for (let boxIdx = 0; boxIdx < detBoxes.length; boxIdx += 1) {
            cropMats.push(cropByPoly(cv, sourceImages[imgIdx].mat, detBoxes[boxIdx].poly));
          }
          try {
            const recResults = cropMats.length ? await recModel.predict(cv, cropMats) : [];
            const items = [];
            for (let boxIdx = 0; boxIdx < recResults.length; boxIdx += 1) {
              const rec = recResults[boxIdx];
              if (rec.text && rec.score >= resolved.pipeline.scoreThresh) {
                items.push({
                  poly: detBoxes[boxIdx].poly,
                  text: rec.text,
                  score: rec.score
                });
              }
            }
            perImageItems.push(items);
          } finally {
            for (const mat of cropMats) {
              mat.delete();
            }
          }
        }
        sumRecMs += nowMs() - recStart;
        for (let i = 0; i < sourceImages.length; i += 1) {
          const sourceImage = sourceImages[i];
          const detBoxes = ((_b2 = detResults[i]) == null ? void 0 : _b2.boxes) ?? [];
          const items = perImageItems[i] ?? [];
          partials.push({
            image: {
              width: sourceImage.width,
              height: sourceImage.height
            },
            items,
            detectedBoxes: detBoxes.length,
            recognizedCount: items.length
          });
        }
      } finally {
        for (const sourceImage of sourceImages) {
          sourceImage.dispose();
        }
      }
    }
    const totalElapsed = nowMs() - totalStart;
    const requestedBackend = ((_c2 = this.options.ortOptions) == null ? void 0 : _c2.backend) ?? "auto";
    return partials.map(
      (p) => ({
        image: p.image,
        items: p.items,
        metrics: {
          detMs: sumDetMs,
          recMs: sumRecMs,
          totalMs: totalElapsed,
          detectedBoxes: p.detectedBoxes,
          recognizedCount: p.recognizedCount
        },
        runtime: {
          requestedBackend,
          detProvider: detModel.provider,
          recProvider: recModel.provider,
          webgpuAvailable: this.webgpuState.available
        }
      })
    );
  }
  async disposeModelsOnly() {
    var _a, _b2;
    await Promise.all([(_a = this.detModel) == null ? void 0 : _a.dispose(), (_b2 = this.recModel) == null ? void 0 : _b2.dispose()]);
    this.detModel = null;
    this.recModel = null;
  }
  async dispose() {
    await this.disposeModelsOnly();
  }
};
var REQUEST_KIND = "worker-transport-request";
var RESPONSE_KIND = "worker-transport-response";
function createTransportRequest(type2, payload, requestId) {
  return {
    kind: REQUEST_KIND,
    type: type2,
    payload,
    requestId
  };
}
function isTransportResponse(message) {
  return typeof message === "object" && message !== null && "kind" in message && message.kind === RESPONSE_KIND;
}
function deserializeError(error) {
  const normalized = error || {};
  const instance = new Error(normalized.message || "Unknown worker error.");
  instance.name = normalized.name || "Error";
  if (normalized.stack) {
    instance.stack = normalized.stack;
  }
  return instance;
}
var WorkerTransportClient = class {
  constructor(workerOptions = {}) {
    __publicField(this, "workerOptions");
    __publicField(this, "worker");
    __publicField(this, "pending");
    __publicField(this, "nextRequestId");
    __publicField(this, "disposed");
    this.workerOptions = workerOptions;
    this.worker = null;
    this.pending = /* @__PURE__ */ new Map();
    this.nextRequestId = 1;
    this.disposed = false;
  }
  ensureActive() {
    if (this.disposed) {
      throw new Error("Worker transport client has been disposed.");
    }
  }
  ensureWorker() {
    this.ensureActive();
    if (this.worker) {
      return this.worker;
    }
    const workerFactory = this.workerOptions.createWorker;
    if (typeof workerFactory !== "function") {
      throw new Error("Worker transport client requires a createWorker() factory.");
    }
    const worker = workerFactory();
    worker.onmessage = (event) => {
      const message = event.data;
      if (!isTransportResponse(message)) return;
      const pending = this.pending.get(message.requestId);
      if (!pending) return;
      this.pending.delete(message.requestId);
      if (message.status === "success") {
        pending.resolve(message.payload);
      } else {
        pending.reject(deserializeError(message.error));
      }
    };
    worker.onerror = (event) => {
      const error = new Error(event.message || "OCR worker failed.");
      for (const pending of this.pending.values()) {
        pending.reject(error);
      }
      this.pending.clear();
    };
    this.worker = worker;
    return worker;
  }
  request(type2, payload, transferables = []) {
    const worker = this.ensureWorker();
    const requestId = this.nextRequestId;
    this.nextRequestId += 1;
    return new Promise((resolve, reject) => {
      this.pending.set(requestId, { resolve, reject });
      worker.postMessage(createTransportRequest(type2, payload, requestId), transferables);
    });
  }
  disposeWorker() {
    if (!this.worker) {
      return;
    }
    this.worker.terminate();
    this.worker = null;
  }
  dispose() {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    for (const pending of this.pending.values()) {
      pending.reject(new Error("Worker transport client has been disposed."));
    }
    this.pending.clear();
    this.disposeWorker();
  }
};
function createWorkerTransportClient(workerOptions) {
  return new WorkerTransportClient(workerOptions);
}
function createDefaultWorker() {
  if (typeof Worker !== "function") {
    throw new Error("worker mode requires Web Worker support in this environment.");
  }
  return (() => {
    const _w = new URL("./assets/worker-entry-C9UNuyOJ.js", import.meta.url);
    return new Worker(_w, {
      type: "module"
    });
  })();
}
var WorkerBackedPaddleOCR = class {
  constructor(options, transportClient) {
    __publicField(this, "options");
    __publicField(this, "lastInitializationSummary");
    __publicField(this, "modelConfig");
    __publicField(this, "transportClient");
    __publicField(this, "initPromise");
    __publicField(this, "disposed");
    this.options = options;
    this.lastInitializationSummary = null;
    this.modelConfig = cloneDefaultOcrConfig();
    this.transportClient = transportClient;
    this.initPromise = null;
    this.disposed = false;
  }
  ensureActive() {
    if (this.disposed) {
      throw new Error("PaddleOCR worker instance has been disposed.");
    }
  }
  async initialize() {
    this.ensureActive();
    if (this.lastInitializationSummary) {
      return this.lastInitializationSummary;
    }
    if (!this.initPromise) {
      const ortOpts = this.options.ortOptions || {};
      if (ortOpts["wasmPaths"] === void 0 && true) {
        console.warn(
          '[PaddleOCR.js] Worker mode: ortOptions.wasmPaths is not set \u2014 falling back to CDN (%s). For version consistency between main thread and worker, set ortOptions.wasmPaths to the path where your bundler outputs the onnxruntime-web WASM files (e.g. ortOptions: { wasmPaths: "/assets/" }).',
          "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/"
        );
      }
      const wasmCdnFallback = ortOpts["wasmPaths"] === void 0 && true ? { wasmPaths: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/" } : {};
      this.initPromise = this.transportClient.request("init", {
        options: {
          ...this.options,
          ortOptions: {
            ...ortOpts,
            ...wasmCdnFallback,
            disableWasmProxy: true
          }
        }
      }).then((rawPayload) => {
        const payload = rawPayload;
        this.lastInitializationSummary = payload.summary;
        this.modelConfig = payload.modelConfig;
        return this.lastInitializationSummary;
      }).catch((error) => {
        this.initPromise = null;
        this.transportClient.dispose();
        throw error;
      });
    }
    return this.initPromise;
  }
  getInitializationSummary() {
    return this.lastInitializationSummary;
  }
  getModelConfig() {
    return this.modelConfig;
  }
  async predict(input, params = {}) {
    this.ensureActive();
    await this.initialize();
    const sources = Array.isArray(input) ? input : [input];
    const payloads = await Promise.all(
      sources.map(
        (source) => sourceToWorkerPayload(source)
      )
    );
    const combinedPayloads = payloads.map((p) => p.payload);
    const combinedTransferables = payloads.flatMap((p) => p.transferables);
    return this.transportClient.request(
      "predict",
      {
        sources: combinedPayloads,
        params
      },
      combinedTransferables
    );
  }
  async dispose() {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    try {
      await this.transportClient.request("dispose", {});
    } catch {
    }
    this.transportClient.dispose();
  }
};
function createWorkerBackedPaddleOCR(options, workerOptions = {}) {
  const transportClient = createWorkerTransportClient({
    ...workerOptions,
    createWorker: workerOptions.createWorker || createDefaultWorker
  });
  return new WorkerBackedPaddleOCR(options, transportClient);
}
var PaddleOCR = class _PaddleOCR extends OcrPipelineRunner {
  constructor(options) {
    super({
      ...options,
      ensureServedFromHttp,
      sourceToMat
    });
  }
  static async create(options = {}) {
    const workerOptions = resolveWorkerOptions(options.worker);
    if (workerOptions.enabled && options.fetch) {
      throw new Error("worker mode does not support a custom fetch implementation.");
    }
    const resolvedOptions = resolvePaddleOCROptions(options);
    const instance = workerOptions.enabled ? createWorkerBackedPaddleOCR(resolvedOptions, {
      createWorker: workerOptions.createWorker ?? void 0
    }) : new _PaddleOCR({
      ...resolvedOptions,
      fetch: options.fetch
    });
    if (options.initialize !== false) {
      await instance.initialize();
    }
    return instance;
  }
};
export {
  PaddleOCR,
  normalizeOcrPipelineConfig,
  parseOcrPipelineConfigText
};
/*! Bundled license information:

onnxruntime-web/dist/ort.bundle.min.mjs:
  (*!
   * ONNX Runtime Web v1.27.0
   * Copyright (c) Microsoft Corporation. All rights reserved.
   * Licensed under the MIT License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
  (**
   * @license
   * Copyright 2020 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
  (**
   * @license
   * Copyright 2019 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
*/
