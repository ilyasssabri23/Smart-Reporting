// ===== Rédiger le rapport écrit (Word + PDF) avec graphiques natifs =====
// Les chiffres viennent du nœud précédent (calculés par n8n). Gemini n'a fourni que le texte.
const prev = $('Générer le rapport Power BI').first();
const F = prev.json.facts;
const C = F.contexte || {};
const TH = C.theme || {};
const hx = (c, d) => String(c || d).replace('#', '').toUpperCase();
const NAVY = hx(TH.principale, '1F3864'), SKY = hx(TH.secondaire, '2E75B6'), LIGHT = hx(TH.fond, 'DEEBF7'), ACC = hx(TH.accent, '5B9BD5');
const FONT = TH.police || 'Calibri', COVER = (TH.couverture === 'creatif' ? 'bandeau' : TH.couverture) || 'bandeau', COVER_PDF = TH.couverture || 'bandeau', HSTYLE = TH.titres || 'souligne', ENT = TH.entreprise || '';
const ZEB = (() => { const c = LIGHT; return [0, 2, 4].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) + (255 - parseInt(c.slice(i, i + 2), 16)) * 0.55).toString(16).padStart(2, '0')).join('').toUpperCase(); })();
const LOGO = TH.logo && TH.logo.data ? Buffer.from(TH.logo.data, 'base64') : null;
const CARDS = TH.cartes !== false, NUMS = TH.numeros !== 'simples', TOC = TH.sommaire !== false, MENTION = TH.mention || '';
let CROP = { x0: 0, y0: 0, x1: 1, y1: 1 };
try { if (LOGO) CROP = logoCrop(LOGO, TH.logo_zone); } catch (e) { }
const PALETTE = (TH.palette && TH.palette.length ? TH.palette : ['#1F3864', '#5B9BD5', '#2E75B6', '#9DC3E6', '#203864', '#BDD7EE', '#4472C4', '#8EA9DB', '#002060', '#A5C8E8']).map(c => hx(c));

// --- 1. Texte rédigé par Gemini (avec repli si absent) ---
const parts = ($input.first().json.candidates?.[0]?.content?.parts) || [];
let txt = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
let N = {};
try { N = JSON.parse(txt); } catch (e) { N = {}; }
const PA = F.premiere_analyse || {};
const arr = x => Array.isArray(x) ? x.filter(Boolean).map(String) : (x ? [String(x)] : []);
const titre = N.titre || F.titre || 'Rapport d\'analyse';
const sousTitre = N.sous_titre || F.type_donnees || '';
const dateFr = (C.date || new Date().toISOString().slice(0, 10)).split('-').reverse().join('/');

// --- 2. Modèle du document (commun au Word et au PDF) ---
const B = [];
B.push({ t: 'cover', title: titre, subtitle: sousTitre, lines: [
  ...(ENT ? [['Entreprise', ENT]] : []), ['Fichier analysé', C.fichier || ''], ['Destinataire', C.destinataire || ''], ['Objectif', C.objectif || ''],
  ...(C.question ? [['Question posée', C.question]] : []), ['Date', dateFr], ['Production', 'Analyse automatisée (n8n + Gemini), chiffres calculés automatiquement'], ...(MENTION ? [['Avertissement', MENTION]] : [])] });
if (TOC) B.push({ t: 'toc' });
B.push({ t: 'h1', text: '1. Synthèse exécutive', brk: true });
if (CARDS && F.indicateurs.length) B.push({ t: 'kpis', items: F.indicateurs.slice(0, 4) });
arr(N.synthese).length ? arr(N.synthese).forEach(p => B.push({ t: 'p', text: p })) : B.push({ t: 'p', text: PA.resume || '' });
if (F.indicateurs.length) {
  B.push({ t: 'h2', text: 'Chiffres clés' });
  B.push({ t: 'table', head: ['Indicateur', 'Valeur', 'Définition'], widths: [30, 18, 52], rows: F.indicateurs.map(k => [k.nom, k.texte, k.description || '']), boldCol: 1 });
  if (N.chiffres_cles_commentaire) B.push({ t: 'p', text: N.chiffres_cles_commentaire });
}
const pk = arr(N.points_cles).length ? arr(N.points_cles) : arr(PA.points_cles);
if (pk.length) { B.push({ t: 'h2', text: 'Points clés' }); pk.forEach(p => B.push({ t: 'li', text: p })); }

B.push({ t: 'h1', text: '2. Contexte, données et méthode', brk: true });
arr(N.contexte).forEach(p => B.push({ t: 'p', text: p }));
B.push({ t: 'h2', text: 'Données analysées' });
B.push({ t: 'table', head: ['Feuille', 'Table', 'Lignes', 'Colonnes'], widths: [35, 35, 15, 15], rows: F.tables.map(t => [C.confidentiel ? '(masqué)' : t.feuille, t.nom, String(t.lignes), String(t.colonnes)]) });
if (F.relations.length) { B.push({ t: 'p', text: 'Liens détectés automatiquement entre les feuilles :' }); F.relations.forEach(r => B.push({ t: 'li', text: `${r.from}[${r.fromCol}] → ${r.to}[${r.toCol}]` })); }
B.push({ t: 'h2', text: 'Méthode' });
B.push({ t: 'p', text: 'Les données ont été lues et contrôlées automatiquement. **Tous les chiffres de ce rapport sont calculés directement à partir du fichier source** ; l\'intelligence artificielle (Gemini) a choisi les indicateurs et les graphiques pertinents, puis rédigé l\'interprétation à partir de ces chiffres, sans en produire elle-même. Un rapport Power BI interactif accompagne ce document.' });
B.push({ t: 'p', text: C.confidentiel ? '**Confidentialité :** les données ont été anonymisées avant l\'envoi à l\'intelligence artificielle (ni lignes d\'exemple, ni noms de feuilles, ni identifiants ; seulement des statistiques et des catégories). Les calculs ont été réalisés sur les données complètes.' : '**Confidentialité :** l\'anonymisation n\'était pas activée ; des statistiques et quelques lignes d\'exemple ont été transmises à l\'intelligence artificielle pour l\'analyse.' });

B.push({ t: 'h1', text: '3. Qualité des données', brk: true });
arr(N.qualite).forEach(p => B.push({ t: 'p', text: p }));
if (F.qualite.length) {
  B.push({ t: 'h2', text: 'Anomalies détectées' });
  B.push({ t: 'table', head: ['Contrôle', 'Où', 'Nombre', 'Gravité', 'Ce que cela signifie'], widths: [19, 19, 11, 11, 40], rows: F.qualite.map(q => [q.controle, `${q.table} – ${q.colonne}`, String(q.nombre) + (q.part_pct !== null ? ` (${String(q.part_pct).replace('.', ',')} %)` : ''), q.gravite, q.signification || q.detail]) });
  const imp = F.impact_qualite || [];
  if (imp.length) {
    const nb = Object.values(F.lignes_suspectes || {}).reduce((a, b) => a + b, 0);
    B.push({ t: 'h2', text: 'Impact des anomalies sur les résultats' });
    B.push({ t: 'p', text: `Pour mesurer la sensibilité des conclusions, les indicateurs ont été recalculés **en excluant les ${nb} ligne(s) suspecte(s)** (doublons, valeurs aberrantes, montants négatifs, références orphelines). Les valeurs manquantes ne sont pas exclues : elles sont déjà ignorées dans les calculs.` });
    B.push({ t: 'table', head: ['Indicateur', 'Toutes les lignes', 'Sans les lignes suspectes', 'Écart'], widths: [34, 22, 26, 18], rows: imp.map(x => [x.indicateur, x.avec, x.sans, x.ecart]), boldCol: 3 });
    const fort = imp.filter(x => Math.abs(parseFloat(String(x.ecart).replace(',', '.'))) >= 5);
    B.push({ t: 'callout', text: fort.length ? `**Attention :** les anomalies modifient sensiblement ${fort.map(x => x.indicateur).join(', ')} (écart supérieur à 5 %). Elles doivent être corrigées avant toute décision.` : '**Bonne nouvelle :** les anomalies détectées modifient peu les indicateurs (écart inférieur à 5 %) ; les conclusions restent valables.' });
  }
}
else B.push({ t: 'callout', text: 'Aucune anomalie n\'a été détectée par les contrôles automatiques (doublons, valeurs manquantes, valeurs aberrantes, dates incohérentes, références orphelines).' });

B.push({ t: 'h1', text: '4. Analyse détaillée', brk: true });
const nAnal = Object.fromEntries((N.analyses || []).map(a => [a.id, a]));
// Interprétation automatique si Gemini n'a pas commenté un graphique (à partir des chiffres calculés)
const fmtV = (v, f) => { if (v === null || v === undefined || isNaN(v)) return 'n.d.'; const fr = (x, d) => x.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' '); if (f === '0.0%') return fr(v * 100, 1) + ' %'; if (f === '#,0 €') return fr(v, 0) + ' €'; return fr(v, Math.abs(v) >= 100 ? 0 : 2); };
function autoInterp(g) {
  const s = g.series[0], pairs = g.categories.map((c, i) => [String(c), s.valeurs[i]]).filter(p => p[1] !== null);
  if (!pairs.length) return [];
  const additive = g.format !== '0.0%';
  const tot = pairs.reduce((a, p) => a + p[1], 0);
  const out = [];
  if (g.type === 'line') {
    const first = pairs[0], last = pairs[pairs.length - 1], mx = pairs.reduce((a, p) => p[1] > a[1] ? p : a), mn = pairs.reduce((a, p) => p[1] < a[1] ? p : a);
    const ev = first[1] ? (last[1] - first[1]) / Math.abs(first[1]) * 100 : null;
    out.push(`Sur la période observée, la valeur passe de **${fmtV(first[1], g.format)}** (${first[0]}) à **${fmtV(last[1], g.format)}** (${last[0]})${ev !== null ? `, soit une évolution de **${ev >= 0 ? '+' : ''}${ev.toFixed(1).replace('.', ',')} %**` : ''}. Le point le plus haut est atteint en ${mx[0]} (**${fmtV(mx[1], g.format)}**) et le plus bas en ${mn[0]} (${fmtV(mn[1], g.format)}).`);
  } else {
    const sorted = [...pairs].sort((a, b) => b[1] - a[1]), top = sorted[0], low = sorted[sorted.length - 1];
    let p1 = `**${top[0]}** arrive en tête avec **${fmtV(top[1], g.format)}**`;
    if (additive && tot > 0) p1 += `, soit **${(top[1] / tot * 100).toFixed(1).replace('.', ',')} %** du total`;
    p1 += `, tandis que ${low[0]} est le plus faible (${fmtV(low[1], g.format)}).`;
    if (additive && tot > 0 && sorted.length >= 3) { const top3 = sorted.slice(0, 3).reduce((a, p) => a + p[1], 0); p1 += ` Les trois premières catégories (${sorted.slice(0, 3).map(p => p[0]).join(', ')}) concentrent **${(top3 / tot * 100).toFixed(1).replace('.', ',')} %** du total.`; }
    if (!additive && low[1]) p1 += ` L'écart entre le plus haut et le plus bas atteint **${fmtV(top[1] - low[1], g.format)}**.`;
    out.push(p1);
  }
  if (g.pourquoi) out.push(g.pourquoi);
  return out;
}
F.graphiques.forEach((g, i) => {
  const a = nAnal[g.id] || {};
  B.push({ t: 'h2', text: `4.${i + 1} ${a.titre || g.titre}` });
  B.push({ t: 'chart', g, n: i + 1 });
  B.push({ t: 'caption', text: `Figure ${i + 1} – ${g.titre}${g.regroupe ? ' (' + g.regroupe + ')' : ''}` });
  (arr(a.interpretation).length ? arr(a.interpretation) : autoInterp(g)).forEach(p => B.push({ t: 'p', text: p }));
  if (a.a_retenir) B.push({ t: 'callout', text: '**À retenir :** ' + a.a_retenir });
});

B.push({ t: 'h1', text: '5. Points d\'attention et risques', brk: true });
(arr(N.alertes).length ? arr(N.alertes) : arr(PA.risques)).forEach(p => B.push({ t: 'li', text: p }));
B.push({ t: 'h1', text: '6. Conclusions' });
(arr(N.conclusions).length ? arr(N.conclusions) : [PA.resume || '']).forEach(p => B.push({ t: 'p', text: p }));
B.push({ t: 'h1', text: '7. Recommandations' });
const recos = Array.isArray(N.recommandations) && N.recommandations.length ? N.recommandations : arr(PA.recommandations).map(a => ({ action: a }));
B.push({ t: 'table', head: ['Action recommandée', 'Priorité', 'Horizon'], widths: [64, 16, 20], rows: recos.map(r => typeof r === 'string' ? [r, '', ''] : [String(r.action || ''), String(r.priorite || ''), String(r.horizon || '')]) });

B.push({ t: 'h1', text: 'Annexe – Indicateurs, limites et contrôles', brk: true });
if (F.indicateurs.some(k => k.dax)) B.push({ t: 'table', head: ['Indicateur', 'Formule DAX (Power BI)'], widths: [28, 72], rows: F.indicateurs.filter(k => k.dax).map(k => [k.nom, k.dax]), mono: 1 });
const lim = arr(N.limites);
if (lim.length) { B.push({ t: 'h2', text: 'Limites de l\'analyse' }); lim.forEach(p => B.push({ t: 'li', text: p })); }
if ((F.controles || []).length) { B.push({ t: 'h2', text: 'Contrôles automatiques du générateur' }); F.controles.forEach(p => B.push({ t: 'li', text: p })); }

// --- 3. Outils communs ---
const runs = s => { const out = []; String(s).split(/(\*\*[^*]+\*\*)/).forEach(seg => { if (!seg) return; const b = /^\*\*[^*]+\*\*$/.test(seg); out.push({ text: b ? seg.slice(2, -2) : seg, b }); }); return out; };
const fmtAxis = (fmt, max) => {
  if (fmt === '0.0%') return { code: '0.0%', div: 1, unit: '' };
  const eur = fmt === '#,0 €';
  if (max >= 1e6) return { code: '#,##0.0,,', div: 1e6, unit: eur ? ' M€' : ' M' };
  if (max >= 1e4) return { code: '#,##0,', div: 1e3, unit: eur ? ' k€' : ' k' };
  return { code: '#,##0.##', div: 1, unit: eur ? ' €' : '' };
};
const lbl = (v, fmt, ax) => {
  if (v === null || v === undefined) return '';
  if (fmt === '0.0%') return (v * 100).toFixed(1).replace('.', ',') + ' %';
  const x = v / ax.div; const d = ax.div > 1 ? 1 : (Math.abs(x) < 100 ? 2 : 0);
  return x.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace(/,0+$/, '').replace(/(,\d*?)0+$/, '$1') + ax.unit;
};
// Ventilation des dates trop nombreuses (trimestre puis année) pour des graphiques lisibles
F.graphiques.forEach(g => {
  if (g.type !== 'line' || g.categories.length <= 36) return;
  const isRatio = g.format === '0.0%';
  const regroup = keyFn => {
    const keys = [...new Set(g.categories.map(keyFn))];
    g.series.forEach(s => { s.valeurs = keys.map(k => { const v = g.categories.map((c, i) => keyFn(c) === k ? s.valeurs[i] : null).filter(x => x !== null); return v.length ? (isRatio ? v.reduce((a, b) => a + b, 0) / v.length : v.reduce((a, b) => a + b, 0)) : null; }); });
    g.categories = keys;
  };
  const q = c => String(c).slice(0, 4) + '-T' + Math.ceil(Number(String(c).slice(5, 7) || 1) / 3);
  regroup(q); g.regroupe = 'regroupé par trimestre';
  if (g.categories.length > 36) { regroup(c => String(c).slice(0, 4)); g.regroupe = 'regroupé par année'; }
});

// --- 4. ZIP (méthode "stockée", suffisant pour un .docx) ---
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = buf => { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const locals = [], centrals = []; let off = 0;
  for (const [name, content] of files) {
    const data = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8'), nm = Buffer.from(name, 'utf8'), crc = crc32(data);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(0, 8); lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0x21, 12); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nm.length, 26); lh.writeUInt16LE(0, 28);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(0, 10); ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0x21, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(off, 42);
    locals.push(lh, nm, data); centrals.push(ch, nm); off += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

// --- 5. Rendu Word (.docx) ---
const X = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wr = (r, extra = '') => `<w:r><w:rPr>${r.b ? '<w:b/>' : ''}${extra}</w:rPr><w:t xml:space="preserve">${X(r.text)}</w:t></w:r>`;
const para = (text, style, ppr = '', rpr = '') => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ppr}</w:pPr>${runs(text).map(r => wr(r, rpr)).join('')}</w:p>`;
function wTable(t) {
  const tw = 9638, cols = t.widths.map(w => Math.round(tw * w / 100));
  const cell = (txt, i, head) => `<w:tc><w:tcPr><w:tcW w:w="${cols[i]}" w:type="dxa"/>${head ? `<w:shd w:val="clear" w:color="auto" w:fill="${NAVY}"/>` : ''}</w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr>${runs(txt).map(r => wr({ ...r, b: r.b || head || (t.boldCol === i) }, `${head ? '<w:color w:val="FFFFFF"/>' : ''}<w:sz w:val="${t.mono === i ? 16 : 19}"/>${t.mono === i ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>' : ''}`)).join('')}</w:p></w:tc>`;
  const row = (r, head, k) => `<w:tr><w:trPr><w:cantSplit/>${head ? '<w:tblHeader/>' : ''}</w:trPr>${r.map((c, i) => cell(c, i, head)).join('').replace(/<w:tcPr>/g, !head && k % 2 ? `<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="${ZEB}"/>` : '<w:tcPr>').replace(/(<w:shd[^>]*\/>)(<w:tcW[^>]*\/>)/g, '$2$1')}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="${tw}" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="BFBFBF"/><w:bottom w:val="single" w:sz="4" w:color="BFBFBF"/><w:insideH w:val="single" w:sz="4" w:color="D9D9D9"/></w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cols.map(c => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${row(t.head, true, 0)}${t.rows.map((r, k) => row(r, false, k)).join('')}</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>`;
}
function chartXml(g) {
  const max = Math.max(0, ...g.series.flatMap(s => s.valeurs.filter(v => v !== null).map(Math.abs)));
  const ax = fmtAxis(g.format, max);
  const cats = g.categories.map(String);
  const lit = vals => `<c:numLit><c:formatCode>General</c:formatCode><c:ptCount val="${vals.length}"/>${vals.map((v, i) => v === null ? '' : `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numLit>`;
  const catLit = `<c:strLit><c:ptCount val="${cats.length}"/>${cats.map((c, i) => `<c:pt idx="${i}"><c:v>${X(c)}</c:v></c:pt>`).join('')}</c:strLit>`;
  const numFmt = X(ax.code + (ax.unit ? `"${ax.unit}"` : ''));
  const single = g.series.length === 1, showLbl = cats.length <= 12 && g.type !== 'line';
  const dl = show => show ? `<c:dLbls><c:numFmt formatCode="${g.type === 'donut' ? '0.0%' : numFmt}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="fr-FR"/></a:p></c:txPr>${g.type === 'donut' ? '<c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/>' : '<c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/>'}<c:showBubbleSize val="0"/></c:dLbls>` : '';
  const ser = (s, i) => {
    const col = PALETTE[i % PALETTE.length];
    const sp = g.type === 'line' ? `<c:spPr><a:ln w="28575" cap="rnd"><a:solidFill><a:srgbClr val="${col}"/></a:solidFill></a:ln></c:spPr><c:marker><c:symbol val="none"/></c:marker>` : `<c:spPr><a:solidFill><a:srgbClr val="${col}"/></a:solidFill></c:spPr>`;
    const dpts = g.type === 'donut' ? cats.map((c, k) => `<c:dPt><c:idx val="${k}"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${PALETTE[k % PALETTE.length]}"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>`).join('') : '';
    return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:v>${X(s.nom)}</c:v></c:tx>${g.type === 'donut' ? '' : sp}${g.type === 'bar' || g.type === 'column' ? '<c:invertIfNegative val="0"/>' : ''}${dpts}${dl(g.type === 'donut' || (showLbl && single))}<c:cat>${catLit}</c:cat><c:val>${lit(s.valeurs)}</c:val>${g.type === 'line' ? '<c:smooth val="0"/>' : ''}</c:ser>`;
  };
  const axes = (horiz) => `<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="${horiz ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="BFBFBF"/></a:solidFill></a:ln></c:spPr><c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'b' : 'l'}"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E7E6E6"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${numFmt}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr><c:crossAx val="111"/><c:crosses val="${horiz ? 'max' : 'autoZero'}"/><c:crossBetween val="between"/></c:valAx>`;
  let plot;
  if (g.type === 'donut') plot = `<c:doughnutChart><c:varyColors val="1"/>${ser(g.series[0], 0)}<c:firstSliceAng val="0"/><c:holeSize val="55"/></c:doughnutChart>`;
  else if (g.type === 'line') plot = `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${g.series.map(ser).join('')}<c:marker val="1"/><c:axId val="111"/><c:axId val="222"/></c:lineChart>${axes(false)}`;
  else plot = `<c:barChart><c:barDir val="${g.type === 'bar' ? 'bar' : 'col'}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${g.series.map(ser).join('')}<c:gapWidth val="60"/><c:axId val="111"/><c:axId val="222"/></c:barChart>${axes(g.type === 'bar')}`;
  const legend = g.type === 'donut' || !single ? `<c:legend><c:legendPos val="${g.type === 'donut' ? 'r' : 'b'}"/><c:overlay val="0"/></c:legend>` : '';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:lang val="fr-FR"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>${plot}<c:spPr><a:noFill/></c:spPr></c:plotArea>${legend}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"><a:solidFill><a:srgbClr val="404040"/></a:solidFill><a:latin typeface="${X(FONT)}"/></a:defRPr></a:pPr><a:endParaRPr lang="fr-FR"/></a:p></c:txPr></c:chartSpace>`;
}
function buildDocx() {
  const charts = []; let body = '';
  const LI = LOGO ? imageInfo(LOGO) : null;
  const logoExt = LI ? (LI.type === 'png' ? 'png' : 'jpeg') : null;
  const cw = LI ? LI.w * (CROP.x1 - CROP.x0) : 1, chh = LI ? LI.h * (CROP.y1 - CROP.y0) : 1;
  const src = `<a:srcRect l="${Math.round(CROP.x0 * 100000)}" t="${Math.round(CROP.y0 * 100000)}" r="${Math.round((1 - CROP.x1) * 100000)}" b="${Math.round((1 - CROP.y1) * 100000)}"/>`;
  const pic = (id, maxW, maxH) => { const k = Math.min(maxW / cw, maxH / chh), cx = Math.round(cw * k), cy = Math.round(chh * k); return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Logo ${id}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="logo.${logoExt}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/>${src}<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
  for (const b of B) {
    if (b.t === 'cover') {
      body += LI ? `<w:p><w:pPr><w:spacing w:before="200" w:after="${COVER === 'bandeau' ? 600 : 1800}"/></w:pPr>${pic(901, 2000000, 900000)}</w:p>` : `<w:p><w:pPr><w:spacing w:before="${COVER === 'bandeau' ? 1400 : 2400}" w:after="0"/></w:pPr></w:p>`;
      if (COVER === 'bandeau') {
        const cell = (inner) => `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:sz="36" w:color="${ACC}"/></w:tblBorders><w:tblCellMar><w:top w:w="500" w:type="dxa"/><w:left w:w="400" w:type="dxa"/><w:bottom w:w="500" w:type="dxa"/><w:right w:w="400" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="9638"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="9638" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${NAVY}"/></w:tcPr>${inner}</w:tc></w:tr></w:tbl><w:p><w:pPr><w:spacing w:after="500"/></w:pPr></w:p>`;
        body += cell(`<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="56"/></w:rPr><w:t xml:space="preserve">${X(b.title)}</w:t></w:r></w:p>` + (b.subtitle ? `<w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr><w:color w:val="${LIGHT}"/><w:sz w:val="28"/></w:rPr><w:t xml:space="preserve">${X(b.subtitle)}</w:t></w:r></w:p>` : ''));
      } else if (COVER === 'lateral') {
        body += `<w:p><w:pPr><w:pBdr><w:left w:val="single" w:sz="96" w:space="14" w:color="${NAVY}"/></w:pBdr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="${NAVY}"/><w:sz w:val="60"/></w:rPr><w:t xml:space="preserve">${X(b.title)}</w:t></w:r></w:p>`;
        if (b.subtitle) body += `<w:p><w:pPr><w:pBdr><w:left w:val="single" w:sz="96" w:space="14" w:color="${NAVY}"/></w:pBdr><w:spacing w:after="700"/></w:pPr><w:r><w:rPr><w:color w:val="${SKY}"/><w:sz w:val="30"/></w:rPr><w:t xml:space="preserve">${X(b.subtitle)}</w:t></w:r></w:p>`;
      } else {
        body += `<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:color w:val="${NAVY}"/><w:sz w:val="64"/></w:rPr><w:t xml:space="preserve">${X(b.title)}</w:t></w:r></w:p>`;
        body += `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="18" w:space="10" w:color="${ACC}"/></w:pBdr><w:spacing w:after="700"/></w:pPr><w:r><w:rPr><w:color w:val="${SKY}"/><w:sz w:val="28"/></w:rPr><w:t xml:space="preserve">${X(b.subtitle || '')}</w:t></w:r></w:p>`;
      }
      body += wTable({ head: ['Informations', ''], widths: [30, 70], rows: b.lines, boldCol: 0 });
      continue;
    }
    if (b.t === 'toc') {
      body += `<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="600" w:after="400"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="${NAVY}"/><w:sz w:val="44"/></w:rPr><w:t>Sommaire</w:t></w:r></w:p>`;
      B.filter(x => x.t === 'h1').forEach(h => { const m = h.text.match(/^(\d+)\.\s*(.*)$/); body += `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="6" w:color="D9D9D9"/></w:pBdr><w:spacing w:before="120" w:after="120"/></w:pPr>${m ? `<w:r><w:rPr><w:b/><w:color w:val="${ACC}"/><w:sz w:val="32"/></w:rPr><w:t xml:space="preserve">${m[1].padStart(2, '0')}   </w:t></w:r>` : `<w:r><w:rPr><w:color w:val="${ACC}"/><w:sz w:val="32"/></w:rPr><w:t xml:space="preserve">—   </w:t></w:r>`}<w:r><w:rPr><w:color w:val="262626"/><w:sz w:val="26"/></w:rPr><w:t xml:space="preserve">${X(m ? m[2] : h.text)}</w:t></w:r></w:p>`; });
      continue;
    }
    if (b.t === 'kpis') {
      const n = b.items.length, cw2 = Math.floor(9638 / n);
      body += `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblCellSpacing w:w="80" w:type="dxa"/><w:tblCellMar><w:top w:w="160" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${b.items.map(() => `<w:gridCol w:w="${cw2}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${b.items.map(k => `<w:tc><w:tcPr><w:tcW w:w="${cw2}" w:type="dxa"/><w:tcBorders><w:top w:val="single" w:sz="36" w:color="${NAVY}"/></w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="${LIGHT}"/></w:tcPr><w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="${NAVY}"/><w:sz w:val="${n > 3 ? 30 : 36}"/></w:rPr><w:t xml:space="preserve">${X(k.texte)}</w:t></w:r></w:p><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr><w:color w:val="595959"/><w:sz w:val="17"/></w:rPr><w:t xml:space="preserve">${X(k.nom)}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr></w:tbl><w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>`;
      continue;
    }
    if (b.t === 'h1') { const m = NUMS && HSTYLE !== 'bandeau' && b.text.match(/^(\d+)\.\s*(.*)$/); body += `<w:p><w:pPr><w:pStyle w:val="Heading1"/>${b.brk ? '<w:pageBreakBefore/>' : ''}</w:pPr>${m ? `<w:r><w:rPr><w:color w:val="${ACC}"/><w:sz w:val="52"/></w:rPr><w:t xml:space="preserve">${m[1].padStart(2, '0')}  </w:t></w:r><w:r><w:t xml:space="preserve">${X(m[2])}</w:t></w:r>` : `<w:r><w:t xml:space="preserve">${X(b.text)}</w:t></w:r>`}</w:p>`; continue; }
    if (b.t === 'h2') { body += para(b.text, 'Heading2'); continue; }
    if (b.t === 'p') { body += para(b.text, null, '<w:jc w:val="both"/>'); continue; }
    if (b.t === 'li') { body += `<w:p><w:pPr><w:ind w:left="567" w:hanging="283"/><w:spacing w:after="80"/></w:pPr><w:r><w:rPr><w:color w:val="${SKY}"/></w:rPr><w:t xml:space="preserve">•\t</w:t></w:r>${runs(b.text).map(r => wr(r)).join('')}</w:p>`; continue; }
    if (b.t === 'callout') { body += para(b.text, null, `<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${SKY}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${LIGHT}"/><w:ind w:left="170" w:right="170"/><w:spacing w:before="120" w:after="200"/>`); continue; }
    if (b.t === 'caption') { body += para(b.text, null, '<w:jc w:val="center"/><w:spacing w:after="200"/>', '<w:i/><w:color w:val="7F7F7F"/><w:sz w:val="18"/>'); continue; }
    if (b.t === 'table') { body += wTable(b); continue; }
    if (b.t === 'chart') {
      const k = charts.length + 1; charts.push(chartXml(b.g));
      const cy = b.g.type === 'bar' ? Math.min(4200000, 1400000 + b.g.categories.length * 230000) : 3150000;
      body += `<w:p><w:pPr><w:jc w:val="center"/><w:keepNext/><w:spacing w:before="120" w:after="0"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="5900000" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${k}" name="Graphique ${k}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rIdC${k}"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    }
  }
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr>${LI || ENT ? '<w:headerReference w:type="default" r:id="rIdH1"/>' : ''}<w:footerReference w:type="default" r:id="rIdF1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${X(FONT)}" w:hAnsi="${X(FONT)}" w:eastAsia="${X(FONT)}" w:cs="${X(FONT)}"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:color w:val="262626"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>${HSTYLE === 'bandeau' ? `<w:pPr><w:keepNext/><w:shd w:val="clear" w:color="auto" w:fill="${NAVY}"/><w:ind w:left="0"/><w:spacing w:before="360" w:after="240"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="32"/></w:rPr>` : `<w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${ACC}"/></w:pBdr><w:spacing w:before="360" w:after="200"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="${NAVY}"/><w:sz w:val="34"/></w:rPr>`}</w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="260" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="${SKY}"/><w:sz w:val="26"/></w:rPr></w:style></w:styles>`;
  const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="BFBFBF"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs></w:pPr><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:t xml:space="preserve">${X((MENTION ? MENTION + ' – ' : '') + (ENT ? ENT + ' – ' : '') + titre)} – ${X(dateFr)}</w:t></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:tab/><w:t xml:space="preserve">Page </w:t></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
  const header = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs><w:spacing w:after="0"/></w:pPr><w:r><w:rPr><w:color w:val="7F7F7F"/><w:sz w:val="16"/></w:rPr><w:t xml:space="preserve">${X(ENT)}</w:t></w:r><w:r><w:tab/></w:r>${LI ? pic(902, 1100000, 330000) : ''}</w:p></w:hdr>`;
  const hrels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${LI ? `<Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.${logoExt}"/>` : ''}</Relationships>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/><Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>${LI ? `<Relationship Id="rIdLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.${logoExt}"/>` : ''}${charts.map((c, i) => `<Relationship Id="rIdC${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="charts/chart${i + 1}.xml"/>`).join('')}</Relationships>`;
  const ct = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${charts.map((c, i) => `<Override PartName="/word/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`).join('')}</Types>`;
  const root = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(titre)}</dc:title><dc:creator>Analyse automatisée n8n + Gemini</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`;
  return zip([['[Content_Types].xml', ct], ['_rels/.rels', root], ['docProps/core.xml', core], ['word/document.xml', doc], ['word/styles.xml', styles], ['word/footer1.xml', footer], ['word/header1.xml', header], ['word/_rels/header1.xml.rels', hrels], ['word/_rels/document.xml.rels', rels], ...(LI ? [[`word/media/logo.${logoExt}`, LOGO]] : []), ...charts.map((c, i) => [`word/charts/chart${i + 1}.xml`, c])]);
}

__IMG__

__PDF__

// --- 7. Sortie : le projet Power BI + le rapport Word + le rapport PDF ---
const docx = buildDocx(), pdf = buildPdf();
const binary = { ...prev.binary };
const nb = Object.keys(binary).length;
binary['f' + nb] = { data: docx.toString('base64'), mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', fileName: 'Rapport_ecrit.docx', fileExtension: 'docx' };
binary['f' + (nb + 1)] = { data: pdf.toString('base64'), mimeType: 'application/pdf', fileName: 'Rapport_ecrit.pdf', fileExtension: 'pdf' };
return [{ json: { ...prev.json, facts: undefined, promptRedaction: undefined, rapport: { titre, pages_estimees: 'voir le PDF', graphiques: F.graphiques.length }, fichiers: Object.keys(binary).join(',') }, binary }];
