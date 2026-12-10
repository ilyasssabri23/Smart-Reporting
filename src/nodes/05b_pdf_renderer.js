// --- 6. Rendu PDF (écrit directement, polices standard, graphiques vectoriels) ---
function buildPdf() {
  const WID = __WIDTHS__;
  const PW = 595.28, PH = 841.89, ML = 56.7, MR = 56.7, MT = 62, MB = 64, CW = PW - ML - MR;
  const WIN = { '€': 128, '‚': 130, '„': 132, '…': 133, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159, '→': 0 };
  const enc = s => { let o = ''; for (const ch of String(s ?? '')) { const c = ch.codePointAt(0); if (ch === '→') o += '->'; else if (WIN[ch]) o += String.fromCharCode(WIN[ch]); else if (c === 0x202F || c === 0x2009) o += ' '; else if (c >= 32 && c < 256) o += ch; else if (c === 9) o += ' '; else if (c >= 0x2010 && c <= 0x2015) o += '-'; else o += '?'; } return o; };
  const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const fontKey = { r: 'F1', b: 'F2', i: 'F3', m: 'F4' };
  const SERIF = /Georgia|Garamond|Times|Cambria/i.test(FONT);
  const width = (s, f, size) => { if (f === 'm') return s.length * 0.6 * size; const w = WID[SERIF ? (f === 'b' ? 'Times-Bold' : 'Times-Roman') : (f === 'b' ? 'Helvetica-Bold' : 'Helvetica')]; let t = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); t += c >= 32 && c < 256 ? w[c - 32] : 556; } return t * size / 1000; };
  const rgb = h => [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  let LIMG = null; try { LIMG = LOGO ? pdfImage(LOGO) : null; } catch (e) { LIMG = null; }
  const pages = []; let cur = null, y = 0;
  // Logo recadré (sans marges) : on découpe la zone utile avec un masque
  function drawLogo(x, yTop, maxW, maxH, right) {
    if (!LIMG) return 0;
    const cw = LIMG.w * (CROP.x1 - CROP.x0), chh = LIMG.h * (CROP.y1 - CROP.y0), k = Math.min(maxW / cw, maxH / chh), dw = cw * k, dh = chh * k;
    if (right) x = x - dw;
    const W = LIMG.w * k, Hh = LIMG.h * k, ix = x - CROP.x0 * W, iy = yTop - dh - (1 - CROP.y1) * Hh;
    op(`q ${x.toFixed(2)} ${(yTop - dh).toFixed(2)} ${dw.toFixed(2)} ${dh.toFixed(2)} re W n ${W.toFixed(2)} 0 0 ${Hh.toFixed(2)} ${ix.toFixed(2)} ${iy.toFixed(2)} cm /Im1 Do Q`);
    return dh;
  }
  const tocEntries = []; let tocPage = null;
  const newPage = () => { cur = []; pages.push(cur); y = PH - MT; };
  const op = s => cur.push(s);
  const fill = (h) => op(`${rgb(h)} rg`), stroke = h => op(`${rgb(h)} RG`);
  const rect = (x, yy, w, h, f) => { fill(f); op(`${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); };
  const line = (x1, y1, x2, y2, h, w = 0.5) => { stroke(h); op(`${w} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`); };
  const text = (x, yy, s, f = 'r', size = 10, color = '262626', tw = 0) => { fill(color); op(`BT /${fontKey[f]} ${size} Tf ${tw ? tw.toFixed(3) + ' Tw ' : ''}${x.toFixed(2)} ${yy.toFixed(2)} Td (${esc(s)}) Tj${tw ? ' 0 Tw' : ''} ET`); };
  const ensure = h => { if (y - h < MB) newPage(); };

  // Retour à la ligne avec segments gras
  function wrapRuns(str, size, maxW, baseFont = 'r') {
    const words = [];
    runs(String(str).replace(/ ([?!:;»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')).forEach(r => enc(r.text).split(/( +)/).forEach(w => { if (w === '') return; words.push({ w, f: r.b ? 'b' : baseFont }); }));
    const lines = []; let curL = [], cw = 0;
    for (const wd of words) {
      const isSp = /^ +$/.test(wd.w), ww = width(wd.w, wd.f, size);
      if (!isSp && cw + ww > maxW && curL.length) { while (curL.length && /^ +$/.test(curL[curL.length - 1].w)) curL.pop(); lines.push(curL); curL = []; cw = 0; }
      if (isSp && !curL.length) continue;
      if (!isSp && ww > maxW) { let s = wd.w; while (width(s, wd.f, size) > maxW && s.length > 1) s = s.slice(0, -1); curL.push({ w: s, f: wd.f }); cw += width(s, wd.f, size); continue; }
      curL.push(wd); cw += ww;
    }
    while (curL.length && /^ +$/.test(curL[curL.length - 1].w)) curL.pop();
    if (curL.length) lines.push(curL);
    return lines;
  }
  function drawLines(lines, x, size, maxW, color, justify, lh) {
    lines.forEach((ln, li) => {
      ensure(lh);
      const base = y - size;
      const nat = ln.reduce((s, w) => s + width(w.w, w.f, size), 0);
      const spaces = ln.filter(w => /^ +$/.test(w.w)).reduce((s, w) => s + w.w.length, 0);
      const tw = justify && li < lines.length - 1 && spaces ? (maxW - nat) / spaces : 0;
      let cx = x;
      // regrouper les mots consécutifs de même police
      const groups = []; ln.forEach(w => { const g = groups[groups.length - 1]; if (g && g.f === w.f) g.s += w.w; else groups.push({ f: w.f, s: w.w }); });
      groups.forEach(g => { text(cx, base, g.s, g.f, size, color, tw); const sp = (g.s.match(/ /g) || []).length; cx += width(g.s, g.f, size) + sp * tw; });
      y -= lh;
    });
  }
  const paraP = (s, o = {}) => { const size = o.size || 10, lh = size * 1.45, x = ML + (o.indent || 0), mw = CW - (o.indent || 0) - (o.right || 0); drawLines(wrapRuns(s, size, mw, o.font), x, size, mw, o.color || '262626', o.justify !== false, lh); y -= o.after ?? 7; };

  // Tableau
  function tableP(t) {
    const size = 8.6, pad = 4, lh = size * 1.35, ws = t.widths.map(w => CW * w / 100);
    const cellLines = (row, head) => row.map((c, i) => wrapRuns(String(c ?? ''), size, ws[i] - 2 * pad, head ? 'b' : (t.mono === i ? 'm' : (t.boldCol === i ? 'b' : 'r'))));
    const drawRow = (row, head, k) => {
      const cl = cellLines(row, head), h = Math.max(...cl.map(l => l.length)) * lh + 2 * pad;
      if (y - h < MB) { newPage(); if (!head) drawRow(t.head, true, 0); }
      rect(ML, y - h, CW, h, head ? NAVY : (k % 2 ? ZEB : 'FFFFFF'));
      let x = ML;
      cl.forEach((lines, i) => { const sy = y; y -= pad; lines.forEach(ln => { let cx = x + pad; const groups = []; ln.forEach(w => { const g = groups[groups.length - 1]; if (g && g.f === w.f) g.s += w.w; else groups.push({ f: w.f, s: w.w }); }); groups.forEach(g => { text(cx, y - size, g.s, g.f, size, head ? 'FFFFFF' : '262626'); cx += width(g.s, g.f, size); }); y -= lh; }); y = sy; x += ws[i]; });
      y -= h; line(ML, y, ML + CW, y, 'D9D9D9', 0.4);
    };
    drawRow(t.head, true, 0); t.rows.forEach((r, k) => drawRow(r, false, k)); y -= 10;
  }

  // Graphiques
  const short = (s, f, size, maxW) => { s = enc(s); if (width(s, f, size) <= maxW) return s; while (s.length > 1 && width(s + '...', f, size) > maxW) s = s.slice(0, -1); return s + '...'; };
  const nice = (mn, mx) => { if (mx === mn) mx = mn + 1; const span = mx - mn, step0 = span / 5, mag = Math.pow(10, Math.floor(Math.log10(step0))), st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0); const lo = Math.floor(mn / st) * st, hi = Math.ceil(mx / st) * st; const t = []; for (let v = lo; v <= hi + st / 2; v += st) t.push(Math.round(v / st) * st); return t; };
  const chartH = g => { const nS = g.series.length, lg = nS > 1 ? 16 * Math.ceil(nS / 4) : 0; return g.type === 'bar' ? Math.min(330, 50 + g.categories.length * 22) + lg : (g.type === 'donut' ? 210 : 235 + lg); };
  function chartP(g) {
    const vals = g.series.flatMap(s => s.valeurs.filter(v => v !== null));
    if (!vals.length) return;
    const mx = Math.max(0, ...vals), mn = Math.min(0, ...vals), ax = fmtAxis(g.format, Math.max(Math.abs(mx), Math.abs(mn)));
    const cats = g.categories.map(String), nS = g.series.length;
    const legendH = nS > 1 ? 16 * Math.ceil(nS / 4) : 0;
    const H = g.type === 'bar' ? Math.min(330, 50 + cats.length * 22) + legendH : (g.type === 'donut' ? 210 : 235 + legendH);
    ensure(H + 10);
    const top = y, x0 = ML, bottom = y - H;
    const col = i => PALETTE[i % PALETTE.length];
    if (g.type === 'donut') {
      const s = g.series[0], tot = s.valeurs.reduce((a, b) => a + (b > 0 ? b : 0), 0) || 1, cx = x0 + 130, cy = bottom + H / 2, R = 90, r0 = 52;
      let a0 = Math.PI / 2;
      s.valeurs.forEach((v, i) => {
        if (!(v > 0)) return; const a1 = a0 - v / tot * 2 * Math.PI;
        const seg = (ra, rb) => { const pts = []; const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2)) * 4); for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + ra * Math.cos(a), cy + ra * Math.sin(a)]); } const back = []; for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; back.push([cx + rb * Math.cos(a), cy + rb * Math.sin(a)]); } return [...pts, ...back]; };
        const poly = seg(R, r0); fill(col(i)); stroke('FFFFFF'); op(`1 w ${poly.map((p, k) => `${p[0].toFixed(2)} ${p[1].toFixed(2)} ${k ? 'l' : 'm'}`).join(' ')} h B`);
        a0 = a1;
      });
      let ly = cy + Math.min(s.valeurs.length, 10) * 9;
      s.valeurs.forEach((v, i) => { if (i >= 10) return; rect(x0 + 250, ly - 7, 9, 9, col(i)); text(x0 + 264, ly - 6, short(`${cats[i]} : ${lbl(v, g.format, ax)} (${((v || 0) / tot * 100).toFixed(1).replace('.', ',')} %)`, 'r', 9, CW - 270), 'r', 9); ly -= 18; });
      y = bottom - 4; return;
    }
    const ticks = nice(mn, mx), tmin = ticks[0], tmax = ticks[ticks.length - 1];
    if (g.type === 'bar') {
      const labW = Math.min(150, Math.max(...cats.map(c => width(enc(c), 'r', 8))) + 8), px = x0 + labW, pw = CW - labW - 40, pTop = top - 6, pBot = bottom + 18 + legendH;
      const sx = v => px + (v - tmin) / (tmax - tmin) * pw, bh = (pTop - pBot) / cats.length;
      ticks.forEach(t => { line(sx(t), pBot, sx(t), pTop, 'E7E6E6', 0.4); const s = enc(lbl(t, g.format, ax)); text(sx(t) - width(s, 'r', 7) / 2, pBot - 10, s, 'r', 7, '7F7F7F'); });
      cats.forEach((c, i) => {
        const cy0 = pTop - (i + 1) * bh, inner = bh * 0.7 / nS;
        text(x0, cy0 + bh / 2 - 3, short(c, 'r', 8, labW - 6), 'r', 8, '404040');
        g.series.forEach((s, k) => { const v = s.valeurs[i]; if (v === null) return; const yb = cy0 + bh * 0.15 + (nS - 1 - k) * inner; const a = sx(Math.max(0, tmin)), b = sx(v); rect(Math.min(a, b), yb, Math.abs(b - a), inner, col(k)); if (nS === 1) text(Math.max(a, b) + 3, yb + inner / 2 - 3, enc(lbl(v, g.format, ax)), 'r', 7.5, '404040'); });
      });
      line(sx(Math.max(0, tmin)), pBot, sx(Math.max(0, tmin)), pTop, 'BFBFBF', 0.6);
    } else {
      const s0 = ticks.map(t => enc(lbl(t, g.format, ax))), labW = Math.max(...s0.map(s => width(s, 'r', 7))) + 6;
      const px = x0 + labW, pw = CW - labW, pTop = top - 8, pBot = bottom + 30 + legendH;
      const sy = v => pBot + (v - tmin) / (tmax - tmin) * (pTop - pBot);
      ticks.forEach((t, i) => { line(px, sy(t), px + pw, sy(t), 'E7E6E6', 0.4); text(x0 + labW - 4 - width(s0[i], 'r', 7), sy(t) - 2.5, s0[i], 'r', 7, '7F7F7F'); });
      const step = pw / cats.length, every = Math.ceil(cats.length / (g.type === 'line' ? 12 : 14));
      cats.forEach((c, i) => { if (i % every) return; const s = short(c, 'r', 7, step * every - 2); text(px + step * i + step / 2 - width(s, 'r', 7) / 2, pBot - 11, s, 'r', 7, '404040'); });
      if (g.type === 'line') {
        g.series.forEach((s, k) => { const pts = s.valeurs.map((v, i) => v === null ? null : [px + step * i + step / 2, sy(v)]); stroke(col(k)); let d = '', started = false; pts.forEach(p => { if (!p) { started = false; return; } d += `${p[0].toFixed(2)} ${p[1].toFixed(2)} ${started ? 'l' : 'm'} `; started = true; }); op(`1.8 w 1 J 1 j ${d}S`); });
      } else {
        const inner = step * 0.72 / nS;
        g.series.forEach((s, k) => s.valeurs.forEach((v, i) => { if (v === null) return; const xb = px + step * i + step * 0.14 + k * inner, a = sy(Math.max(0, tmin)), b = sy(v); rect(xb, Math.min(a, b), inner, Math.abs(b - a), col(k)); if (nS === 1 && cats.length <= 12) { const t = enc(lbl(v, g.format, ax)); text(xb + inner / 2 - width(t, 'r', 7) / 2, Math.max(a, b) + 3, t, 'r', 7, '404040'); } }));
      }
      line(px, sy(Math.max(0, tmin)), px + pw, sy(Math.max(0, tmin)), 'BFBFBF', 0.6);
    }
    if (nS > 1) { let lx = x0, ly = bottom + 6; g.series.forEach((s, k) => { const t = short(s.nom, 'r', 8, 100); if (lx + 20 + width(t, 'r', 8) > ML + CW) { lx = x0; ly -= 14; } rect(lx, ly, 9, 9, col(k)); text(lx + 13, ly + 1, t, 'r', 8); lx += 30 + width(t, 'r', 8); }); }
    y = bottom - 4;
  }

  // Parcours du modèle
  for (const b of B) {
    if (b.t === 'cover') {
      newPage();
      const lg = (x, yTop, maxW, maxH) => drawLogo(x, yTop, maxW, maxH);
      if (COVER_PDF === 'creatif') {
        const K = 0.5523;
        const circ = (cx, cy, r, mode, colF, colS, wd) => { if (colF) fill(colF); if (colS) stroke(colS); op(`${wd || 1} w ${(cx + r).toFixed(2)} ${cy.toFixed(2)} m ${(cx + r).toFixed(2)} ${(cy + r * K).toFixed(2)} ${(cx + r * K).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c ${(cx - r * K).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + r * K).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c ${(cx - r).toFixed(2)} ${(cy - r * K).toFixed(2)} ${(cx - r * K).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c ${(cx + r * K).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - r * K).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c ${mode}`); };
        const poly = (pts, col) => { fill(col); op(pts.map((q, i) => `${q[0].toFixed(2)} ${q[1].toFixed(2)} ${i ? 'l' : 'm'}`).join(' ') + ' h f'); };
        const yL = PH * 0.36, yR = PH * 0.50;               // bord inférieur en diagonale
        poly([[0, PH], [PW, PH], [PW, yR], [0, yL]], NAVY);
        poly([[PW * 0.55, PH], [PW, PH], [PW, PH * 0.70]], SKY);   // facette secondaire
        poly([[0, yL - 7], [PW, yR - 7], [PW, yR - 1], [0, yL - 1]], ACC); // filet d'accent
        // motif « molécules » : atomes reliés (évoque les gaz), discret, en haut à droite
        const at = [[PW - 150, PH - 205, 26], [PW - 82, PH - 150, 15], [PW - 70, PH - 262, 19], [PW - 205, PH - 120, 11], [PW - 128, PH - 312, 9], [PW - 215, PH - 268, 13]];
        stroke('FFFFFF'); [[0, 1], [0, 2], [0, 3], [2, 4], [0, 5]].forEach(([i, j]) => op(`0.8 w ${at[i][0]} ${at[i][1]} m ${at[j][0]} ${at[j][1]} l S`));
        at.forEach(([x, yy, r], i) => circ(x, yy, r, i === 0 ? 'f' : (i % 2 ? 'S' : 'B'), i === 0 ? ACC : NAVY, 'FFFFFF', 1.2));
        circ(PW - 150, PH - 205, 40, 'S', null, 'FFFFFF', 0.6);
        // pastille blanche pour le logo
        if (LIMG) { const lw = Math.min(230, 40 * LIMG.w * (CROP.x1 - CROP.x0) / (LIMG.h * (CROP.y1 - CROP.y0))), rr = 10, bx = ML - 14, by = PH - 96, bw = lw + 28, bh = 62; fill('FFFFFF'); op(`${(bx + rr)} ${by} m ${bx + bw - rr} ${by} l ${bx + bw} ${by} ${bx + bw} ${by} ${bx + bw} ${by + rr} c ${bx + bw} ${by + bh - rr} l ${bx + bw} ${by + bh} ${bx + bw} ${by + bh} ${bx + bw - rr} ${by + bh} c ${bx + rr} ${by + bh} l ${bx} ${by + bh} ${bx} ${by + bh} ${bx} ${by + bh - rr} c ${bx} ${by + rr} l ${bx} ${by} ${bx} ${by} ${bx + rr} ${by} c f`); drawLogo(ML, PH - 45, lw, 40); }
        // titre
        y = PH - 240; text(ML, y + 30, enc((TH.secteur ? 'RAPPORT D’ANALYSE  •  ' : 'RAPPORT D’ANALYSE  •  ') + dateFr), 'b', 8.5, 'BDD7EE');
        line(ML, y + 22, ML + 40, y + 22, ACC, 2.5);
        drawLines(wrapRuns(b.title, 30, CW - 170, 'b'), ML, 30, CW - 170, 'FFFFFF', false, 36);
        if (b.subtitle) { y -= 8; drawLines(wrapRuns(b.subtitle, 12.5, CW - 190), ML, 12.5, CW - 190, 'D6E0F0', false, 17); }
        const qq = b.lines.find(l => /Question/.test(l[0]));
        if (qq) { y -= 16; rect(ML, y - 4, 2.5, -(wrapRuns(qq[1], 10, CW - 200).length * 14 + 14), ACC); text(ML + 12, y - 8, 'QUESTION POSÉE', 'b', 7, 'BDD7EE'); y -= 14; wrapRuns('« ' + qq[1] + ' »', 10, CW - 200, 'i').forEach(ln => { text(ML + 12, y - 10, ln.map(w => w.w).join(''), 'i', 10, 'FFFFFF'); y -= 14; }); }
        // chiffres clés en couverture
        const ks = F.indicateurs.slice(0, 4); y = Math.min(yL, yR) - 50;
        if (ks.length) {
          text(ML, y, 'CHIFFRES CLÉS'.split('').join(''), 'b', 9, ACC); y -= 14;
          const gap = 10, cw = (CW - gap * (ks.length - 1)) / ks.length, h = 60;
          ks.forEach((k, i) => { const x = ML + i * (cw + gap); rect(x, y - h, cw, h, LIGHT); rect(x, y - h, 3, h, i % 2 ? SKY : NAVY); let sz = 17; const t = enc(k.texte); while (width(t, 'b', sz) > cw - 18 && sz > 9) sz -= 0.5; text(x + 12, y - 30, t, 'b', sz, NAVY); wrapRuns(k.nom, 8.5, cw - 20).slice(0, 2).forEach((ln, j) => text(x + 12, y - 46 - j * 10, ln.map(w => w.w).join(''), 'r', 8.5, '595959')); });
          y -= h + 24;
        }
        // informations en deux colonnes, sobres
        const info = b.lines.filter(l => !/Production|Avertissement|Question|Date/.test(l[0]));
        const colW = CW / 2; info.forEach((l, i) => { const x = ML + (i % 2) * colW, yy = y - Math.floor(i / 2) * 30; text(x, yy, enc(l[0].toUpperCase()), 'b', 7, '7F7F7F'); text(x, yy - 13, short(l[1], 'r', 10, colW - 14), 'r', 10, '262626'); });
        y -= Math.ceil(info.length / 2) * 30;
        const av = b.lines.find(l => /Avertissement/.test(l[0])), pr = b.lines.find(l => /Production/.test(l[0]));
        line(ML, 50, ML + CW, 50, 'D9D9D9', 0.6);
        if (pr) text(ML, 37, enc(pr[1]), 'r', 7.5, '7F7F7F');
        if (av) text(ML, 26, enc(av[1]), 'i', 7.5, ACC);
        continue;
      }
      if (COVER === 'bandeau') {
        lg(ML, PH - 38, 230, 56);
        rect(0, PH - 390, PW, 270, NAVY); rect(0, PH - 396, PW, 6, ACC);
        y = PH - 190; drawLines(wrapRuns(b.title, 26, CW, 'b'), ML, 26, CW, 'FFFFFF', false, 32);
        if (b.subtitle) { y -= 6; drawLines(wrapRuns(b.subtitle, 14, CW), ML, 14, CW, LIGHT, false, 19); }
        y = PH - 440;
      } else if (COVER === 'lateral') {
        rect(0, 0, 26, PH, NAVY); rect(26, 0, 5, PH, ACC);
        lg(ML + 10, PH - 60, 230, 60);
        y = PH - 250; drawLines(wrapRuns(b.title, 28, CW - 20, 'b'), ML + 10, 28, CW - 20, NAVY, false, 34);
        if (b.subtitle) { y -= 6; drawLines(wrapRuns(b.subtitle, 14, CW - 20), ML + 10, 14, CW - 20, SKY, false, 19); }
        y -= 60;
      } else {
        lg(ML, PH - 60, 230, 60);
        y = PH - 260; drawLines(wrapRuns(b.title, 30, CW, 'r'), ML, 30, CW, NAVY, false, 36);
        y -= 6; if (b.subtitle) drawLines(wrapRuns(b.subtitle, 14, CW), ML, 14, CW, SKY, false, 19);
        line(ML, y - 8, ML + 120, y - 8, ACC, 2.5); y -= 70;
      }
      tableP({ head: ['Informations', ''], widths: [30, 70], rows: b.lines, boldCol: 0 });
      continue;
    }
    if (!cur) newPage();
    if (b.t === 'toc') { newPage(); tocPage = cur; continue; }
    if (b.t === 'kpis') {
      const n = b.items.length, gap = 10, cw = (CW - gap * (n - 1)) / n, h = 64; ensure(h + 14);
      b.items.forEach((k, i) => {
        const x = ML + i * (cw + gap); rect(x, y - h, cw, h, LIGHT); rect(x, y - 4, cw, 4, NAVY);
        let sz = n > 3 ? 15 : 18; const t = enc(k.texte); while (width(t, 'b', sz) > cw - 16 && sz > 9) sz -= 0.5;
        text(x + 9, y - 30, t, 'b', sz, NAVY);
        const lines = wrapRuns(k.nom, 8, cw - 16); lines.slice(0, 2).forEach((ln, j) => text(x + 9, y - 44 - j * 10, ln.map(w => w.w).join(''), 'r', 8, '595959'));
      });
      y -= h + 14; continue;
    }
    if (b.t === 'h1') { if (b.brk) newPage(); else ensure(70); tocEntries.push({ text: b.text, page: pages.length }); y -= 6;
      const mm = NUMS && HSTYLE !== 'bandeau' && b.text.match(/^(\d+)\.\s*(.*)$/);
      if (mm) { const num = mm[1].padStart(2, '0'); text(ML, y - 26, num, 'b', 30, ACC); const nw = width(num, 'b', 30) + 12; drawLines(wrapRuns(mm[2], 17, CW - nw, 'b'), ML + nw, 17, CW - nw, NAVY, false, 22); y -= 4; line(ML, y, ML + CW, y, ACC, 1.2); y -= 14; continue; }
      if (HSTYLE === 'bandeau') { const ls = wrapRuns(b.text, 15, CW - 20, 'b'); const h = ls.length * 20 + 14; rect(ML, y - h, CW, h, NAVY); y -= 7; drawLines(ls, ML + 10, 15, CW - 20, 'FFFFFF', false, 20); y -= 19; } else { drawLines(wrapRuns(b.text, 17, CW, 'b'), ML, 17, CW, NAVY, false, 22); line(ML, y + 2, ML + CW, y + 2, ACC, 1.2); y -= 12; } continue; }
    if (b.t === 'h2') { const nx = B[B.indexOf(b) + 1]; ensure(nx && nx.t === 'chart' ? chartH(nx.g) + 70 : 60); y -= 6; drawLines(wrapRuns(b.text, 12.5, CW, 'b'), ML, 12.5, CW, SKY, false, 17); y -= 4; continue; }
    if (b.t === 'p') { paraP(b.text); continue; }
    if (b.t === 'li') { ensure(16); fill(SKY); text(ML + 6, y - 10, enc('•'), 'b', 10, SKY); paraP(b.text, { indent: 18, after: 4 }); continue; }
    if (b.t === 'caption') { const s = enc(b.text); ensure(14); text(ML + CW / 2 - width(s, 'i', 8.5) / 2, y - 8.5, s, 'i', 8.5, '7F7F7F'); y -= 20; continue; }
    if (b.t === 'callout') {
      const lines = wrapRuns(b.text, 10, CW - 24); const h = lines.length * 14.5 + 14; ensure(h + 6);
      rect(ML, y - h, CW, h, LIGHT); rect(ML, y - h, 3, h, SKY); y -= 7; drawLines(lines, ML + 14, 10, CW - 24, '262626', false, 14.5); y -= 14; continue;
    }
    if (b.t === 'table') { tableP(b); continue; }
    if (b.t === 'chart') { chartP(b.g); continue; }
  }
  // Sommaire (avec numéros de page)
  if (tocPage) {
    cur = tocPage; y = PH - MT - 40;
    text(ML, y, 'Sommaire', 'b', 24, NAVY); y -= 40; line(ML, y + 16, ML + 60, y + 16, ACC, 2.5);
    tocEntries.forEach(e => {
      const m = e.text.match(/^(\d+)\.\s*(.*)$/), num = m ? m[1].padStart(2, '0') : '—', lab = enc(m ? m[2] : e.text), pg = String(e.page);
      text(ML, y - 16, num, 'b', 16, ACC); text(ML + 44, y - 15, short(lab, 'r', 12, CW - 110), 'r', 12, '262626');
      text(ML + CW - width(pg, 'r', 12), y - 15, pg, 'r', 12, '7F7F7F');
      line(ML, y - 26, ML + CW, y - 26, 'D9D9D9', 0.5); y -= 38;
    });
  }
  // Pieds de page
  const total = pages.length;
  pages.forEach((p, i) => { if (i === 0) return; cur = p; if (ENT) text(ML, PH - 34, short(ENT, 'r', 7.5, CW - 120), 'r', 7.5, '7F7F7F'); drawLogo(ML + CW, PH - 24, 90, 20, true); line(ML, MB - 22, ML + CW, MB - 22, 'BFBFBF', 0.5); text(ML, MB - 34, short(`${(MENTION ? MENTION + ' - ' : '') + (ENT ? ENT + ' - ' : '') + titre} - ${dateFr}`, 'r', 7.5, CW - 80), 'r', 7.5, '7F7F7F'); const s = `Page ${i + 1} / ${total}`; text(ML + CW - width(s, 'r', 7.5), MB - 34, s, 'r', 7.5, '7F7F7F'); });

  // Assemblage du fichier PDF (objets texte ou binaires)
  const objs = [];
  const add = o => { objs.push(o); return objs.length; };
  const FN = SERIF ? ['Times-Roman', 'Times-Bold', 'Times-Italic', 'Courier'] : ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Courier'];
  const fonts = FN.map(n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
  const stream = (dict, data) => [Buffer.from(`<< ${dict} /Length ${data.length} >>\nstream\n`, 'latin1'), data, Buffer.from('\nendstream', 'latin1')];
  let imgRef = '';
  if (LIMG) {
    let sm = '';
    if (LIMG.smask) { const sid = add(stream(LIMG.smask.dict, LIMG.smask.data)); sm = ` /SMask ${sid} 0 R`; }
    const iid = add(stream(LIMG.dict + sm, Buffer.from(LIMG.data)));
    imgRef = ` /XObject << /Im1 ${iid} 0 R >>`;
  }
  const contentIds = pages.map(pg => add(stream('', Buffer.from(pg.join('\n'), 'latin1'))));
  const pagesObj = objs.length + pages.length + 1;
  const pageIds = pages.map((pg, i) => add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R /F4 ${fonts[3]} 0 R >>${imgRef} >> /Contents ${contentIds[i]} 0 R >>`));
  add(`<< /Type /Pages /Kids [${pageIds.map(i => i + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`);
  const catalog = add(`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`);
  const info = add(`<< /Title (${esc(enc(titre))}) /Author (${esc(enc(ENT || 'Analyse automatisée'))}) /Producer (n8n + Gemini) >>`);
  const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')]; let len = chunks[0].length; const offs = [];
  objs.forEach((o, i) => {
    offs.push(len);
    const parts = [Buffer.from(`${i + 1} 0 obj\n`, 'latin1'), ...(Array.isArray(o) ? o : [Buffer.from(o, 'latin1')]), Buffer.from('\nendobj\n', 'latin1')];
    parts.forEach(b => { chunks.push(b); len += b.length; });
  });
  const xref = len;
  chunks.push(Buffer.from(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`, 'latin1'));
  return Buffer.concat(chunks);
}
