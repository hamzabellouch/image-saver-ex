"use strict";
// Image Saver - pure JavaScript encoders for less common image formats.
// Each encoder takes an ImageData-like object { width, height, data: RGBA bytes }
// and returns a Uint8Array containing the finished file.

// ---------------------------------------------------------------- BMP (32-bit, with alpha)
function encodeBMP(img) {
  const w = img.width, h = img.height, d = img.data;
  const headerLen = 14 + 108; // file header + BITMAPV4HEADER
  const imgSize = w * h * 4;
  const out = new Uint8Array(headerLen + imgSize);
  const dv = new DataView(out.buffer);
  out[0] = 0x42; out[1] = 0x4d;
  dv.setUint32(2, out.length, true);
  dv.setUint32(10, headerLen, true);
  dv.setUint32(14, 108, true);
  dv.setInt32(18, w, true);
  dv.setInt32(22, h, true);            // positive height = bottom-up rows
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 32, true);
  dv.setUint32(30, 3, true);           // BI_BITFIELDS
  dv.setUint32(34, imgSize, true);
  dv.setInt32(38, 2835, true);
  dv.setInt32(42, 2835, true);
  dv.setUint32(54, 0x00ff0000, true);  // red mask
  dv.setUint32(58, 0x0000ff00, true);  // green mask
  dv.setUint32(62, 0x000000ff, true);  // blue mask
  dv.setUint32(66, 0xff000000, true);  // alpha mask
  dv.setUint32(70, 0x73524742, true);  // sRGB
  let p = headerLen;
  for (let y = h - 1; y >= 0; y--) {
    let s = y * w * 4;
    for (let x = 0; x < w; x++, s += 4) {
      out[p++] = d[s + 2]; out[p++] = d[s + 1]; out[p++] = d[s]; out[p++] = d[s + 3];
    }
  }
  return out;
}

// ---------------------------------------------------------------- TIFF (uncompressed RGBA)
function encodeTIFF(img) {
  const w = img.width, h = img.height;
  const ENTRIES = 13;
  const ifdOff = 8;
  const bpsOff = ifdOff + 2 + ENTRIES * 12 + 4;
  const resOff = bpsOff + 8;
  const dataOff = resOff + 16;
  const dataLen = w * h * 4;
  const out = new Uint8Array(dataOff + dataLen);
  const dv = new DataView(out.buffer);
  out[0] = 0x49; out[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, ifdOff, true);
  dv.setUint16(ifdOff, ENTRIES, true);
  let e = ifdOff + 2;
  const SHORT = 3, LONG = 4, RATIONAL = 5;
  const entry = (tag, type, count, value) => {
    dv.setUint16(e, tag, true); dv.setUint16(e + 2, type, true); dv.setUint32(e + 4, count, true);
    if (type === SHORT && count === 1) dv.setUint16(e + 8, value, true);
    else dv.setUint32(e + 8, value, true);
    e += 12;
  };
  entry(256, LONG, 1, w);
  entry(257, LONG, 1, h);
  entry(258, SHORT, 4, bpsOff);
  entry(259, SHORT, 1, 1);          // no compression
  entry(262, SHORT, 1, 2);          // RGB
  entry(273, LONG, 1, dataOff);
  entry(277, SHORT, 1, 4);          // 4 samples per pixel
  entry(278, LONG, 1, h);
  entry(279, LONG, 1, dataLen);
  entry(282, RATIONAL, 1, resOff);
  entry(283, RATIONAL, 1, resOff + 8);
  entry(296, SHORT, 1, 2);          // inches
  entry(338, SHORT, 1, 2);          // unassociated alpha
  dv.setUint32(e, 0, true);
  for (let i = 0; i < 4; i++) dv.setUint16(bpsOff + i * 2, 8, true);
  dv.setUint32(resOff, 96, true); dv.setUint32(resOff + 4, 1, true);
  dv.setUint32(resOff + 8, 96, true); dv.setUint32(resOff + 12, 1, true);
  out.set(img.data, dataOff);
  return out;
}

// ---------------------------------------------------------------- ICO (multi-size, PNG inside)
// images: [{ size: 16..256, png: Uint8Array }]
function encodeICO(images) {
  const n = images.length;
  let total = 6 + 16 * n;
  for (const im of images) total += im.png.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, n, true);
  let off = 6 + 16 * n;
  images.forEach((im, i) => {
    const p = 6 + i * 16;
    out[p] = im.size >= 256 ? 0 : im.size;
    out[p + 1] = im.size >= 256 ? 0 : im.size;
    dv.setUint16(p + 4, 1, true);
    dv.setUint16(p + 6, 32, true);
    dv.setUint32(p + 8, im.png.length, true);
    dv.setUint32(p + 12, off, true);
    out.set(im.png, off);
    off += im.png.length;
  });
  return out;
}

// ---------------------------------------------------------------- TGA (32-bit uncompressed)
function encodeTGA(img) {
  const w = img.width, h = img.height, d = img.data;
  if (w > 65535 || h > 65535) throw new Error("Image too large for TGA");
  const out = new Uint8Array(18 + w * h * 4);
  const dv = new DataView(out.buffer);
  out[2] = 2;
  dv.setUint16(12, w, true);
  dv.setUint16(14, h, true);
  out[16] = 32;
  out[17] = 0x28; // 8 alpha bits, top-left origin
  let p = 18;
  for (let s = 0; s < d.length; s += 4) {
    out[p++] = d[s + 2]; out[p++] = d[s + 1]; out[p++] = d[s]; out[p++] = d[s + 3];
  }
  return out;
}

// ---------------------------------------------------------------- PPM (Netpbm P6, RGB)
function encodePPM(img) {
  const w = img.width, h = img.height, d = img.data;
  const head = new TextEncoder().encode("P6\n" + w + " " + h + "\n255\n");
  const out = new Uint8Array(head.length + w * h * 3);
  out.set(head, 0);
  let p = head.length;
  for (let s = 0; s < d.length; s += 4) {
    const a = d[s + 3];
    if (a === 255) { out[p++] = d[s]; out[p++] = d[s + 1]; out[p++] = d[s + 2]; }
    else { // flatten onto white
      out[p++] = Math.round((d[s] * a + 255 * (255 - a)) / 255);
      out[p++] = Math.round((d[s + 1] * a + 255 * (255 - a)) / 255);
      out[p++] = Math.round((d[s + 2] * a + 255 * (255 - a)) / 255);
    }
  }
  return out;
}

// ---------------------------------------------------------------- QOI (lossless, RGBA)
function encodeQOI(img) {
  const w = img.width, h = img.height, d = img.data;
  const out = new Uint8Array(14 + w * h * 5 + 8);
  const dv = new DataView(out.buffer);
  out[0] = 0x71; out[1] = 0x6f; out[2] = 0x69; out[3] = 0x66; // "qoif"
  dv.setUint32(4, w, false);
  dv.setUint32(8, h, false);
  out[12] = 4; out[13] = 0;
  let p = 14, run = 0;
  let pr = 0, pg = 0, pb = 0, pa = 255;
  const idx = new Uint8Array(256);
  for (let s = 0; s < d.length; s += 4) {
    const r = d[s], g = d[s + 1], b = d[s + 2], a = d[s + 3];
    if (r === pr && g === pg && b === pb && a === pa) {
      if (++run === 62) { out[p++] = 0xc0 | 61; run = 0; }
    } else {
      if (run > 0) { out[p++] = 0xc0 | (run - 1); run = 0; }
      const h4 = ((r * 3 + g * 5 + b * 7 + a * 11) % 64) * 4;
      if (idx[h4] === r && idx[h4 + 1] === g && idx[h4 + 2] === b && idx[h4 + 3] === a) {
        out[p++] = h4 >> 2;
      } else {
        idx[h4] = r; idx[h4 + 1] = g; idx[h4 + 2] = b; idx[h4 + 3] = a;
        if (a === pa) {
          const vr = ((r - pr) << 24) >> 24, vg = ((g - pg) << 24) >> 24, vb = ((b - pb) << 24) >> 24;
          const vgr = vr - vg, vgb = vb - vg;
          if (vr > -3 && vr < 2 && vg > -3 && vg < 2 && vb > -3 && vb < 2) {
            out[p++] = 0x40 | ((vr + 2) << 4) | ((vg + 2) << 2) | (vb + 2);
          } else if (vg > -33 && vg < 32 && vgr > -9 && vgr < 8 && vgb > -9 && vgb < 8) {
            out[p++] = 0x80 | (vg + 32);
            out[p++] = ((vgr + 8) << 4) | (vgb + 8);
          } else {
            out[p++] = 0xfe; out[p++] = r; out[p++] = g; out[p++] = b;
          }
        } else {
          out[p++] = 0xff; out[p++] = r; out[p++] = g; out[p++] = b; out[p++] = a;
        }
      }
    }
    pr = r; pg = g; pb = b; pa = a;
  }
  if (run > 0) out[p++] = 0xc0 | (run - 1);
  for (let i = 0; i < 7; i++) out[p++] = 0;
  out[p++] = 1;
  return out.subarray(0, p);
}

// ---------------------------------------------------------------- GIF (static, 256 colors, dithered)
function encodeGIF(img) {
  const w = img.width, h = img.height, data = img.data;
  if (w > 65535 || h > 65535) throw new Error("Image too large for GIF");
  const total = w * h;
  const cnt = new Uint32Array(32768);
  const sR = new Float64Array(32768), sG = new Float64Array(32768), sB = new Float64Array(32768);
  let hasTrans = false;
  for (let i = 0, p = 0; i < total; i++, p += 4) {
    if (data[p + 3] < 128) { hasTrans = true; continue; }
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    cnt[k]++; sR[k] += r; sG[k] += g; sB[k] += b;
  }
  const maxColors = hasTrans ? 255 : 256;
  // Images with few colors (logos, screenshots) keep their exact colors
  const exact = new Map();
  let useExact = true;
  for (let i = 0, p = 0; i < total; i++, p += 4) {
    if (data[p + 3] < 128) continue;
    const c = (data[p] << 16) | (data[p + 1] << 8) | data[p + 2];
    if (!exact.has(c)) {
      if (exact.size >= maxColors) { useExact = false; break; }
      exact.set(c, exact.size);
    }
  }
  const bins = [];
  for (let k = 0; k < 32768; k++) if (cnt[k]) bins.push(k);

  // Median-cut palette
  let boxes = [];
  if (useExact) {
    boxes = [];
  } else if (bins.length <= maxColors) {
    boxes = bins.map((k) => [k]);
  } else {
    let pop = 0; for (const k of bins) pop += cnt[k];
    const list = [{ bins, pop }];
    while (list.length < maxColors) {
      let bi = -1, best = -1;
      for (let i = 0; i < list.length; i++) {
        if (list[i].bins.length > 1 && list[i].pop > best) { best = list[i].pop; bi = i; }
      }
      if (bi < 0) break;
      const box = list[bi], b = box.bins;
      let rmin = 31, rmax = 0, gmin = 31, gmax = 0, bmin = 31, bmax = 0;
      for (const k of b) {
        const r = k >> 10, g = (k >> 5) & 31, bl = k & 31;
        if (r < rmin) rmin = r; if (r > rmax) rmax = r;
        if (g < gmin) gmin = g; if (g > gmax) gmax = g;
        if (bl < bmin) bmin = bl; if (bl > bmax) bmax = bl;
      }
      const rr = rmax - rmin, gr = gmax - gmin, br = bmax - bmin;
      const shift = (gr >= rr && gr >= br) ? 5 : (rr >= br ? 10 : 0);
      b.sort((x, y) => ((x >> shift) & 31) - ((y >> shift) & 31));
      let split = b.length - 1, acc = 0;
      for (let i = 0; i < b.length - 1; i++) {
        acc += cnt[b[i]];
        if (acc * 2 >= box.pop) { split = i + 1; break; }
      }
      const left = b.slice(0, split), right = b.slice(split);
      let lp = 0; for (const k of left) lp += cnt[k];
      list[bi] = { bins: left, pop: lp };
      list.push({ bins: right, pop: box.pop - lp });
    }
    boxes = list.map((x) => x.bins);
  }

  const offset = hasTrans ? 1 : 0;
  const palR = [], palG = [], palB = [];
  if (useExact) {
    for (const c of exact.keys()) { palR.push((c >> 16) & 255); palG.push((c >> 8) & 255); palB.push(c & 255); }
  }
  for (const b of boxes) {
    let c = 0, r = 0, g = 0, bl = 0;
    for (const k of b) { c += cnt[k]; r += sR[k]; g += sG[k]; bl += sB[k]; }
    palR.push(Math.round(r / c)); palG.push(Math.round(g / c)); palB.push(Math.round(bl / c));
  }
  if (palR.length === 0) { palR.push(0); palG.push(0); palB.push(0); }
  const palCount = palR.length;

  const cache = new Int16Array(32768).fill(-1);
  const nearest = (key) => {
    let r, g, b;
    if (cnt[key]) { r = sR[key] / cnt[key]; g = sG[key] / cnt[key]; b = sB[key] / cnt[key]; }
    else { r = ((key >> 10) << 3) + 4; g = (((key >> 5) & 31) << 3) + 4; b = ((key & 31) << 3) + 4; }
    let bestI = 0, bestD = Infinity;
    for (let i = 0; i < palCount; i++) {
      const dr = palR[i] - r, dg = palG[i] - g, db = palB[i] - b;
      const dd = dr * dr * 2 + dg * dg * 4 + db * db * 3;
      if (dd < bestD) { bestD = dd; bestI = i; }
    }
    return bestI;
  };

  // Map pixels with Floyd-Steinberg dithering
  const indices = new Uint8Array(total);
  let cur = new Float32Array((w + 2) * 3), nxt = new Float32Array((w + 2) * 3);
  if (useExact) {
    for (let i = 0, p = 0; i < total; i++, p += 4) {
      indices[i] = data[p + 3] < 128 ? 0 : exact.get((data[p] << 16) | (data[p + 1] << 8) | data[p + 2]) + offset;
    }
  }
  for (let y = 0; y < h && !useExact; y++) {
    nxt.fill(0);
    for (let x = 0; x < w; x++) {
      const s = (y * w + x) * 4;
      if (data[s + 3] < 128) { indices[y * w + x] = 0; continue; }
      const k3 = (x + 1) * 3;
      let r = data[s] + cur[k3], g = data[s + 1] + cur[k3 + 1], b = data[s + 2] + cur[k3 + 2];
      r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
      const key = (((r | 0) >> 3) << 10) | (((g | 0) >> 3) << 5) | ((b | 0) >> 3);
      let pi = cache[key];
      if (pi < 0) { pi = nearest(key); cache[key] = pi; }
      indices[y * w + x] = pi + offset;
      const er = r - palR[pi], eg = g - palG[pi], eb = b - palB[pi];
      cur[k3 + 3] += er * 7 / 16; cur[k3 + 4] += eg * 7 / 16; cur[k3 + 5] += eb * 7 / 16;
      nxt[k3 - 3] += er * 3 / 16; nxt[k3 - 2] += eg * 3 / 16; nxt[k3 - 1] += eb * 3 / 16;
      nxt[k3] += er * 5 / 16; nxt[k3 + 1] += eg * 5 / 16; nxt[k3 + 2] += eb * 5 / 16;
      nxt[k3 + 3] += er / 16; nxt[k3 + 4] += eg / 16; nxt[k3 + 5] += eb / 16;
    }
    const t = cur; cur = nxt; nxt = t;
  }

  const entries = palCount + offset;
  let bits = 2;
  while ((1 << bits) < entries) bits++;
  const lzw = gifLZW(indices, bits);

  const parts = [];
  const head = new Uint8Array(13);
  const hdv = new DataView(head.buffer);
  head.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0); // GIF89a
  hdv.setUint16(6, w, true); hdv.setUint16(8, h, true);
  head[10] = 0xf0 | (bits - 1);
  parts.push(head);
  const gct = new Uint8Array((1 << bits) * 3);
  for (let i = 0; i < palCount; i++) {
    gct[(i + offset) * 3] = palR[i]; gct[(i + offset) * 3 + 1] = palG[i]; gct[(i + offset) * 3 + 2] = palB[i];
  }
  parts.push(gct);
  if (hasTrans) parts.push(new Uint8Array([0x21, 0xf9, 0x04, 0x05, 0, 0, 0, 0]));
  const desc = new Uint8Array(10);
  const ddv = new DataView(desc.buffer);
  desc[0] = 0x2c; ddv.setUint16(5, w, true); ddv.setUint16(7, h, true);
  parts.push(desc);
  parts.push(new Uint8Array([bits]));
  const blocks = new Uint8Array(lzw.length + Math.ceil(lzw.length / 255) + 2);
  let bp = 0;
  for (let i = 0; i < lzw.length; i += 255) {
    const n = Math.min(255, lzw.length - i);
    blocks[bp++] = n; blocks.set(lzw.subarray(i, i + n), bp); bp += n;
  }
  blocks[bp++] = 0; blocks[bp++] = 0x3b;
  parts.push(blocks.subarray(0, bp));

  let len = 0; for (const p of parts) len += p.length;
  const out = new Uint8Array(len);
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function gifLZW(indices, minCode) {
  const clear = 1 << minCode, eoi = clear + 1;
  let out = new Uint8Array(Math.max(1024, (indices.length >> 1) + 1024));
  let op = 0, bitBuf = 0, bitCnt = 0;
  const put = (code, size) => {
    bitBuf |= code << bitCnt; bitCnt += size;
    while (bitCnt >= 8) {
      if (op >= out.length) { const n = new Uint8Array(out.length * 2); n.set(out); out = n; }
      out[op++] = bitBuf & 255; bitBuf >>>= 8; bitCnt -= 8;
    }
  };
  const table = new Int32Array(4096 * 256);
  const stamp = new Uint32Array(4096 * 256);
  let cur = 1;
  let codeSize = minCode + 1, next = eoi + 1;
  put(clear, codeSize);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = prefix * 256 + k;
    if (stamp[key] === cur) {
      prefix = table[key];
    } else {
      put(prefix, codeSize);
      if (next < 4096) {
        if (next === (1 << codeSize)) codeSize++;
        table[key] = next; stamp[key] = cur; next++;
      } else {
        put(clear, codeSize);
        cur++; codeSize = minCode + 1; next = eoi + 1;
      }
      prefix = k;
    }
  }
  put(prefix, codeSize);
  put(eoi, codeSize);
  if (bitCnt > 0) put(0, 8 - bitCnt);
  return out.subarray(0, op);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { encodeBMP, encodeTIFF, encodeICO, encodeTGA, encodePPM, encodeQOI, encodeGIF };
}
