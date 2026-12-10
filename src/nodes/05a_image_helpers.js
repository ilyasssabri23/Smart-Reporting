// --- Images (logo) : dimensions, décodage PNG et préparation pour le PDF ---
function inflate(src, start) {
  let pos = start, bitbuf = 0, bitcnt = 0; const out = [];
  const bits = n => { while (bitcnt < n) { if (pos >= src.length) throw new Error('fin de données'); bitbuf |= src[pos++] << bitcnt; bitcnt += 8; } const v = bitbuf & ((1 << n) - 1); bitbuf >>>= n; bitcnt -= n; return v; };
  const build = lens => { const count = new Uint16Array(16), offs = new Uint16Array(16); for (const l of lens) count[l]++; count[0] = 0; for (let i = 1; i < 15; i++) offs[i + 1] = offs[i] + count[i]; const symbol = new Uint16Array(lens.length); lens.forEach((l, s) => { if (l) symbol[offs[l]++] = s; }); return { count, symbol }; };
  const decode = h => { let code = 0, first = 0, index = 0; for (let len = 1; len < 16; len++) { code |= bits(1); const c = h.count[len]; if (code - c < first) return h.symbol[index + (code - first)]; index += c; first += c; first <<= 1; code <<= 1; } throw new Error('code invalide'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let fixedL, fixedD;
  for (;;) {
    const last = bits(1), type = bits(2);
    if (type === 0) {
      bitbuf = 0; bitcnt = 0; const len = src[pos] | (src[pos + 1] << 8); pos += 4;
      for (let i = 0; i < len; i++) out.push(src[pos++]);
    } else {
      let L, D;
      if (type === 1) {
        if (!fixedL) { const l = []; for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); fixedL = build(l); fixedD = build(new Array(30).fill(5)); }
        L = fixedL; D = fixedD;
      } else if (type === 2) {
        const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4, ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const cl = new Array(19).fill(0); for (let i = 0; i < hclen; i++) cl[ord[i]] = bits(3);
        const ch = build(cl), lens = [];
        while (lens.length < hlit + hdist) {
          const s = decode(ch);
          if (s < 16) lens.push(s);
          else if (s === 16) { const p = lens[lens.length - 1]; for (let r = 3 + bits(2); r > 0; r--) lens.push(p); }
          else if (s === 17) { for (let r = 3 + bits(3); r > 0; r--) lens.push(0); }
          else { for (let r = 11 + bits(7); r > 0; r--) lens.push(0); }
        }
        L = build(lens.slice(0, hlit)); D = build(lens.slice(hlit));
      } else throw new Error('bloc invalide');
      for (;;) {
        const s = decode(L);
        if (s < 256) out.push(s);
        else if (s === 256) break;
        else { const i = s - 257, len = LB[i] + bits(LE[i]), d = decode(D), dist = DB[d] + bits(DE[d]); const st = out.length - dist; for (let k = 0; k < len; k++) out.push(out[st + k]); }
      }
    }
    if (last) break;
  }
  return Uint8Array.from(out);
}
function imageInfo(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { type: 'png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] === 0xFF && buf[1] === 0xD8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xFF) { i++; continue; }
      const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { type: 'jpg', h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), comps: buf[i + 9] };
      i += 2 + len;
    }
  }
  return null;
}
function decodePng(buf) {
  if (!(buf[0] === 0x89 && buf[1] === 0x50)) return null;
  let p = 8, ihdr, plte = null, trns = null; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') ihdr = { w: d.readUInt32BE(0), h: d.readUInt32BE(4), depth: d[8], ct: d[9], il: d[12] };
    else if (type === 'PLTE') plte = d; else if (type === 'tRNS') trns = d; else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (!ihdr || ihdr.depth !== 8 || ihdr.il !== 0 || ihdr.w * ihdr.h > 2500000) return null;
  const { w, h, ct } = ihdr, ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct]; if (!ch) return null;
  const raw = inflate(Buffer.concat(idat), 2), stride = w * ch, img = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? img[o + x - ch] : 0, b = y ? img[o - stride + x] : 0, c = y && x >= ch ? img[o - stride + x - ch] : 0;
      let v = row[x];
      if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      img[o + x] = v & 255;
    }
  }
  return { w, h, ct, img, plte, trns };
}
// Zone utile du logo (sans les marges blanches ou transparentes), en fractions 0..1
function logoCrop(buf, zone) {
  const pad = 0.02;
  const fit = (x0, y0, x1, y1) => ({ x0: Math.max(0, x0 - pad), y0: Math.max(0, y0 - pad), x1: Math.min(1, x1 + pad), y1: Math.min(1, y1 + pad) });
  try {
    const d = decodePng(buf);
    if (d) {
      const { w, h, ct, img, plte, trns } = d, ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct];
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; let r, g, b, a = 255;
        if (ct === 6) { r = img[i * 4]; g = img[i * 4 + 1]; b = img[i * 4 + 2]; a = img[i * 4 + 3]; }
        else if (ct === 4) { r = g = b = img[i * 2]; a = img[i * 2 + 1]; }
        else if (ct === 3) { const k = img[i]; r = plte[k * 3]; g = plte[k * 3 + 1]; b = plte[k * 3 + 2]; if (trns && k < trns.length) a = trns[k]; }
        else if (ct === 2) { r = img[i * 3]; g = img[i * 3 + 1]; b = img[i * 3 + 2]; }
        else { r = g = b = img[i]; }
        if (a > 20 && Math.min(r, g, b) < 235) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 > x0 && y1 > y0) return fit(x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h);
    }
  } catch (e) { }
  if (zone) return fit(zone[1] / 1000, zone[0] / 1000, zone[3] / 1000, zone[2] / 1000);
  return { x0: 0, y0: 0, x1: 1, y1: 1 };
}
// Prépare le logo pour le PDF : { w, h, dict, data, smask? }
function pdfImage(buf) {
  const info = imageInfo(buf); if (!info) return null;
  if (info.type === 'jpg') {
    if (info.comps !== 1 && info.comps !== 3) return null;
    return { w: info.w, h: info.h, dict: `/Type /XObject /Subtype /Image /Width ${info.w} /Height ${info.h} /ColorSpace /${info.comps === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode`, data: buf };
  }
  const d = decodePng(buf); if (!d) return null;
  const { w, h, ct, img, plte, trns } = d, ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct];
  const rgb = Buffer.alloc(w * h * 3), alpha = Buffer.alloc(w * h); let hasA = false;
  for (let i = 0; i < w * h; i++) {
    let r, g, bl, al = 255;
    if (ct === 6) { r = img[i * 4]; g = img[i * 4 + 1]; bl = img[i * 4 + 2]; al = img[i * 4 + 3]; }
    else if (ct === 4) { r = g = bl = img[i * 2]; al = img[i * 2 + 1]; }
    else if (ct === 3) { const k = img[i]; r = plte[k * 3]; g = plte[k * 3 + 1]; bl = plte[k * 3 + 2]; if (trns && k < trns.length) al = trns[k]; }
    else if (ct === 2) { r = img[i * 3]; g = img[i * 3 + 1]; bl = img[i * 3 + 2]; if (trns && trns.length >= 6 && r === trns.readUInt16BE(0) && g === trns.readUInt16BE(2) && bl === trns.readUInt16BE(4)) al = 0; }
    else { r = g = bl = img[i]; if (trns && trns.length >= 2 && r === trns.readUInt16BE(0)) al = 0; }
    rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = bl; alpha[i] = al; if (al < 255) hasA = true;
  }
  const res = { w, h, dict: `/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8`, data: rgb };
  if (hasA) res.smask = { dict: `/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceGray /BitsPerComponent 8`, data: alpha };
  return res;
}
