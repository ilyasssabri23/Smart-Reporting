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
if (N.reponse_question) B.push({ t: 'callout', text: (C.question ? '**Réponse à votre question :** ' : '**L\'essentiel :** ') + N.reponse_question });
arr(N.synthese).length ? arr(N.synthese).forEach(p => B.push({ t: 'p', text: p })) : B.push({ t: 'p', text: PA.resume || '' });
if (F.indicateurs.length) {
  B.push({ t: 'h2', text: 'Chiffres clés' });
  const hasEvo = F.indicateurs.some(k => k.evolution);
  B.push(hasEvo ? { t: 'table', head: ['Indicateur', 'Valeur', 'Évolution annuelle', 'Définition'], widths: [24, 16, 30, 30], rows: F.indicateurs.map(k => [k.nom, k.texte, k.evolution || '–', k.description || '']), boldCol: 1 } : { t: 'table', head: ['Indicateur', 'Valeur', 'Définition'], widths: [30, 18, 52], rows: F.indicateurs.map(k => [k.nom, k.texte, k.description || '']), boldCol: 1 });
  if (N.chiffres_cles_commentaire) B.push({ t: 'p', text: N.chiffres_cles_commentaire });
}
const pk = arr(N.points_cles).length ? arr(N.points_cles) : arr(PA.points_cles);
if (pk.length) { B.push({ t: 'h2', text: 'Points clés' }); pk.forEach(p => B.push({ t: 'li', text: p })); }

B.push({ t: 'h1', text: '2. Contexte, données et méthode', brk: false });
arr(N.contexte).forEach(p => B.push({ t: 'p', text: p }));
B.push({ t: 'h2', text: 'Données analysées' });
B.push({ t: 'table', head: ['Feuille', 'Table', 'Lignes', 'Colonnes'], widths: [35, 35, 15, 15], rows: F.tables.map(t => [C.confidentiel ? '(masqué)' : t.feuille, t.nom, String(t.lignes), String(t.colonnes)]) });
if (F.relations.length) { B.push({ t: 'p', text: 'Liens détectés automatiquement entre les feuilles (ils permettent de croiser les données, par exemple les ventes par entité) :' }); F.relations.forEach(r => B.push({ t: 'li', text: `Chaque ligne de « ${r.from} » est rattachée à « ${r.to} » par la colonne « ${String(r.fromCol).replace(/_/g, ' ')} ».` })); }
B.push({ t: 'h2', text: 'Méthode' });
B.push({ t: 'p', text: 'Les données ont été lues et contrôlées automatiquement. **Tous les chiffres de ce rapport sont calculés directement à partir du fichier source** ; l\'intelligence artificielle (Gemini) a choisi les indicateurs et les graphiques pertinents, puis rédigé l\'interprétation à partir de ces chiffres, sans en produire elle-même. Un rapport Power BI interactif accompagne ce document.' });
B.push({ t: 'p', text: C.confidentiel ? '**Confidentialité :** les données ont été anonymisées avant l\'envoi à l\'intelligence artificielle (ni lignes d\'exemple, ni noms de feuilles, ni identifiants ; seulement des statistiques et des catégories). Les calculs ont été réalisés sur les données complètes.' : '**Confidentialité :** l\'anonymisation n\'était pas activée ; des statistiques et quelques lignes d\'exemple ont été transmises à l\'intelligence artificielle pour l\'analyse.' });

B.push({ t: 'h1', text: '3. Qualité des données', brk: false });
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

B.push({ t: 'h1', text: '4. Analyse détaillée', brk: false });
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

B.push({ t: 'h1', text: '5. Points d\'attention et risques', brk: false });
(arr(N.alertes).length ? arr(N.alertes) : arr(PA.risques)).forEach(p => B.push({ t: 'li', text: p }));
B.push({ t: 'h1', text: '6. Conclusions' });
(arr(N.conclusions).length ? arr(N.conclusions) : [PA.resume || '']).forEach(p => B.push({ t: 'p', text: p }));
B.push({ t: 'h1', text: '7. Recommandations' });
const recos = Array.isArray(N.recommandations) && N.recommandations.length ? N.recommandations : arr(PA.recommandations).map(a => ({ action: a }));
const withOwner = recos.some(r => r && typeof r === 'object' && (r.responsable || r.indicateur_suivi));
B.push(withOwner
  ? { t: 'table', head: ['Action recommandée', 'Responsable', 'Indicateur de suivi', 'Priorité', 'Horizon'], widths: [38, 15, 23, 11, 13], rows: recos.map(r => typeof r === 'string' ? [r, '', '', '', ''] : [String(r.action || ''), String(r.responsable || ''), String(r.indicateur_suivi || ''), String(r.priorite || ''), String(r.horizon || '')]) }
  : { t: 'table', head: ['Action recommandée', 'Priorité', 'Horizon'], widths: [64, 16, 20], rows: recos.map(r => typeof r === 'string' ? [r, '', ''] : [String(r.action || ''), String(r.priorite || ''), String(r.horizon || '')]) });

B.push({ t: 'h1', text: 'Annexe – Indicateurs, limites et contrôles', brk: true });
if (F.indicateurs.some(k => k.dax)) B.push({ t: 'table', head: ['Indicateur', 'Formule DAX (Power BI)'], widths: [28, 72], rows: F.indicateurs.filter(k => k.dax).map(k => [k.nom, k.dax]), mono: 1 });
const lim = arr(N.limites);
if (lim.length) { B.push({ t: 'h2', text: 'Limites de l\'analyse' }); lim.forEach(p => B.push({ t: 'li', text: p })); }
const CTRL = [...(F.controles || []), ...(TH.logo_note ? [TH.logo_note] : [])];
if (CTRL.length) { B.push({ t: 'h2', text: 'Contrôles automatiques du générateur' }); CTRL.forEach(p => B.push({ t: 'li', text: p })); }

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
  const axes = (horiz) => `<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="${horiz ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="BFBFBF"/></a:solidFill></a:ln></c:spPr><c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/>${g.series.every(se => se.valeurs.every(v => v === null || v >= 0)) ? '<c:min val="0"/>' : ''}</c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'b' : 'l'}"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E7E6E6"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${numFmt}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr><c:crossAx val="111"/><c:crosses val="${horiz ? 'max' : 'autoZero'}"/><c:crossBetween val="between"/></c:valAx>`;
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


// --- 6. Rendu PDF (écrit directement, polices standard, graphiques vectoriels) ---
function buildPdf() {
  const WID = {"Helvetica": [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 556, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 556, 611, 556, 556, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 556, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500], "Helvetica-Bold": [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 556, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 556, 611, 556, 556, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 556, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556], "Times-Roman": [250, 333, 408, 500, 500, 833, 778, 180, 333, 333, 500, 564, 250, 333, 250, 278, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 278, 278, 564, 564, 564, 444, 921, 722, 667, 667, 722, 611, 556, 722, 722, 333, 389, 722, 611, 889, 722, 722, 556, 722, 667, 556, 611, 722, 722, 944, 722, 722, 611, 333, 278, 333, 469, 500, 333, 444, 500, 444, 500, 444, 333, 500, 500, 278, 278, 500, 278, 778, 500, 500, 500, 500, 333, 389, 278, 500, 500, 722, 500, 500, 444, 480, 200, 480, 541, 761, 500, 500, 333, 500, 444, 1000, 500, 500, 333, 1000, 556, 333, 889, 500, 611, 500, 500, 333, 333, 444, 444, 350, 500, 1000, 333, 980, 389, 333, 722, 500, 444, 722, 250, 333, 500, 500, 500, 500, 200, 500, 333, 760, 276, 500, 564, 333, 760, 333, 400, 564, 300, 300, 333, 500, 453, 250, 333, 300, 310, 500, 750, 750, 750, 444, 722, 722, 722, 722, 722, 722, 889, 667, 611, 611, 611, 611, 333, 333, 333, 333, 722, 722, 722, 722, 722, 722, 722, 564, 722, 722, 722, 722, 722, 722, 556, 500, 444, 444, 444, 444, 444, 444, 667, 444, 444, 444, 444, 444, 278, 278, 278, 278, 500, 500, 500, 500, 500, 500, 500, 564, 500, 500, 500, 500, 500, 500, 500, 500], "Times-Bold": [250, 333, 555, 500, 500, 1000, 833, 278, 333, 333, 500, 570, 250, 333, 250, 278, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 333, 333, 570, 570, 570, 500, 930, 722, 667, 722, 722, 667, 611, 778, 778, 389, 500, 778, 667, 944, 722, 778, 611, 778, 722, 556, 667, 722, 722, 1000, 722, 722, 667, 333, 278, 333, 581, 500, 333, 500, 556, 444, 556, 444, 333, 500, 556, 278, 333, 556, 278, 833, 556, 500, 556, 556, 444, 389, 333, 556, 500, 722, 500, 500, 444, 394, 220, 394, 520, 761, 500, 500, 333, 500, 500, 1000, 500, 500, 333, 1000, 556, 333, 1000, 500, 667, 500, 500, 333, 333, 500, 500, 350, 500, 1000, 333, 1000, 389, 333, 722, 500, 444, 722, 250, 333, 500, 500, 500, 500, 220, 500, 333, 747, 300, 500, 570, 333, 747, 333, 400, 570, 300, 300, 333, 556, 540, 250, 333, 300, 330, 500, 750, 750, 750, 500, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 389, 389, 389, 389, 722, 722, 778, 778, 778, 778, 778, 570, 778, 722, 722, 722, 722, 722, 611, 556, 500, 500, 500, 500, 500, 500, 722, 444, 444, 444, 444, 444, 278, 278, 278, 278, 500, 556, 500, 500, 500, 500, 500, 570, 500, 556, 556, 556, 556, 500, 556, 500]};
  const PW = 595.28, PH = 841.89, ML = 56.7, MR = 56.7, MT = 62, MB = 64, CW = PW - ML - MR;
  const WIN = { '€': 128, '‚': 130, '„': 132, '…': 133, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159, '→': 0 };
  const enc = s => { let o = ''; for (const ch of String(s ?? '')) { const c = ch.codePointAt(0); if (ch === '→') o += '->'; else if (WIN[ch]) o += String.fromCharCode(WIN[ch]); else if (c === 0x202F || c === 0x2009) o += ' '; else if (c >= 32 && c < 256) o += ch; else if (c === 9) o += ' '; else if ((c >= 0x2010 && c <= 0x2015) || c === 0x2212) o += c === 0x2014 ? String.fromCharCode(151) : '-'; else if (c === 0x2264) o += '<='; else if (c === 0x2265) o += '>='; else if (c === 0x2248) o += '~'; else if (c === 0x2192) o += '->'; else o += '?'; } return o; };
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
  const chartH = g => { const nS = g.series.length, lg = nS > 1 ? 16 * Math.ceil(nS / 4) : 0; return g.type === 'bar' ? Math.min(250, 44 + g.categories.length * 19) + lg : (g.type === 'donut' ? 180 : 195 + lg); };
  function chartP(g) {
    const vals = g.series.flatMap(s => s.valeurs.filter(v => v !== null));
    if (!vals.length) return;
    const mx = Math.max(0, ...vals), mn = Math.min(0, ...vals), ax = fmtAxis(g.format, Math.max(Math.abs(mx), Math.abs(mn)));
    const cats = g.categories.map(String), nS = g.series.length;
    const legendH = nS > 1 ? 16 * Math.ceil(nS / 4) : 0;
    const H = g.type === 'bar' ? Math.min(250, 44 + cats.length * 19) + legendH : (g.type === 'donut' ? 180 : 195 + legendH);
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
    if (b.t === 'h1') { if (b.brk) newPage(); else ensure(150); tocEntries.push({ text: b.text, page: pages.length }); y -= 6;
      const mm = NUMS && HSTYLE !== 'bandeau' && b.text.match(/^(\d+)\.\s*(.*)$/);
      if (mm) { const num = mm[1].padStart(2, '0'); text(ML, y - 26, num, 'b', 30, ACC); const nw = width(num, 'b', 30) + 12; drawLines(wrapRuns(mm[2], 17, CW - nw, 'b'), ML + nw, 17, CW - nw, NAVY, false, 22); y -= 4; line(ML, y, ML + CW, y, ACC, 1.2); y -= 14; continue; }
      if (HSTYLE === 'bandeau') { const ls = wrapRuns(b.text, 15, CW - 20, 'b'); const h = ls.length * 20 + 14; rect(ML, y - h, CW, h, NAVY); y -= 7; drawLines(ls, ML + 10, 15, CW - 20, 'FFFFFF', false, 20); y -= 19; } else { drawLines(wrapRuns(b.text, 17, CW, 'b'), ML, 17, CW, NAVY, false, 22); line(ML, y + 2, ML + CW, y + 2, ACC, 1.2); y -= 12; } continue; }
    if (b.t === 'h2') { const nx = B[B.indexOf(b) + 1]; ensure(nx && nx.t === 'chart' ? chartH(nx.g) + 45 : 60); y -= 6; drawLines(wrapRuns(b.text, 12.5, CW, 'b'), ML, 12.5, CW, SKY, false, 17); y -= 4; continue; }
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


// --- 6b. Présentation PowerPoint (.pptx) pour la direction : 1 message par diapositive ---
function buildPptx() {
  const EMU = 12700, SW = 12192000, SH = 6858000, M = 457200;
  const pt = v => Math.round(v * EMU);
  let nid = 10; const id = () => nid++;
  const clean = s => String(s ?? '').replace(/\*\*/g, '');
  const rPr = (o = {}) => `<a:rPr lang="fr-FR" sz="${Math.round((o.sz || 14) * 100)}"${o.b ? ' b="1"' : ''}${o.i ? ' i="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${o.c || '262626'}"/></a:solidFill><a:latin typeface="${X(FONT)}"/><a:cs typeface="${X(FONT)}"/></a:rPr>`;
  const para = (text, o = {}) => `<a:p><a:pPr algn="${o.al || 'l'}"${o.bul ? ` marL="228600" indent="-228600"` : ''}>${o.sp ? `<a:spcBef><a:spcPts val="${o.sp * 100}"/></a:spcBef>` : ''}${o.bul ? `<a:buClr><a:srgbClr val="${ACC}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>` : '<a:buNone/>'}</a:pPr>${(o.rich ? runs(text) : [{ text: clean(text) }]).map(r => `<a:r>${rPr({ ...o, b: o.b || r.b })}<a:t>${X(r.text)}</a:t></a:r>`).join('')}<a:endParaRPr lang="fr-FR" sz="${Math.round((o.sz || 14) * 100)}"/></a:p>`;
  const box = (x, y, w, h, body, o = {}) => `<p:sp><p:nvSpPr><p:cNvPr id="${id()}" name="Forme ${nid}"/><p:cNvSpPr${o.txt === false ? '' : ' txBox="1"'}/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="${o.geom || 'rect'}"><a:avLst/></a:prstGeom>${o.fill ? `<a:solidFill><a:srgbClr val="${o.fill}"/></a:solidFill>` : '<a:noFill/>'}${o.line ? `<a:ln w="9525"><a:solidFill><a:srgbClr val="${o.line}"/></a:solidFill></a:ln>` : '<a:ln><a:noFill/></a:ln>'}</p:spPr><p:txBody><a:bodyPr wrap="square" lIns="${o.ins ?? 91440}" rIns="${o.ins ?? 91440}" tIns="${o.tins ?? 45720}" bIns="${o.tins ?? 45720}" anchor="${o.anchor || 't'}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${body || '<a:p><a:endParaRPr lang="fr-FR"/></a:p>'}</p:txBody></p:sp>`;
  const rect = (x, y, w, h, fill) => box(x, y, w, h, '', { fill, txt: false });
  const LI = LOGO ? imageInfo(LOGO) : null;
  const logoExt = LI ? (LI.type === 'png' ? 'png' : 'jpeg') : null;
  const pic = (x, y, maxW, maxH) => {
    if (!LI) return '';
    const cw = LI.w * (CROP.x1 - CROP.x0), chh = LI.h * (CROP.y1 - CROP.y0), k = Math.min(maxW / cw, maxH / chh), w = Math.round(cw * k), h = Math.round(chh * k);
    return `<p:pic><p:nvPicPr><p:cNvPr id="${id()}" name="Logo"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdLogo"/><a:srcRect l="${Math.round(CROP.x0 * 100000)}" t="${Math.round(CROP.y0 * 100000)}" r="${Math.round((1 - CROP.x1) * 100000)}" b="${Math.round((1 - CROP.y1) * 100000)}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${x + maxW - w}" y="${y + Math.round((maxH - h) / 2)}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
  };
  const table = (x, y, w, head, rows, widths, fsz = 11) => {
    const cols = widths.map(p => Math.round(w * p / 100)), rh = pt(fsz * 2.3);
    const cell = (t, hd, k, i) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>${para(t, { sz: fsz, b: hd, c: hd ? 'FFFFFF' : '262626', rich: !hd })}</a:txBody><a:tcPr marL="72000" marR="72000" marT="36000" marB="36000" anchor="ctr">${['L', 'R', 'T', 'B'].map(s => `<a:ln${s}><a:noFill/></a:ln${s}>`).join('').replace('<a:lnB><a:noFill/></a:lnB>', `<a:lnB w="6350"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:lnB>`)}<a:solidFill><a:srgbClr val="${hd ? NAVY : (k % 2 ? ZEB : 'FFFFFF')}"/></a:solidFill></a:tcPr></a:tc>`;
    return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id()}" name="Tableau"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${rh * (rows.length + 1)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${cols.map(c => `<a:gridCol w="${c}"/>`).join('')}</a:tblGrid>${[head, ...rows].map((r, k) => `<a:tr h="${rh}">${r.map((c, i) => cell(c, k === 0, k, i)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
  };
  const chartFrame = (x, y, w, h, rid) => `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id()}" name="Graphique"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="${rid}"/></a:graphicData></a:graphic></p:graphicFrame>`;
  // Cadre commun : titre-message, filet, logo, pied de page
  const slides = [];
  const frame = (title, kicker, inner, rels = []) => {
    const n = slides.length + 1;
    const sp = rect(0, 0, SW, pt(6), NAVY)
      + (kicker ? box(M, pt(22), SW - 2 * M - pt(140), pt(20), para(kicker.toUpperCase(), { sz: 11, b: true, c: ACC }), { ins: 0, tins: 0 }) : '')
      + box(M, pt(40), SW - 2 * M - pt(140), pt(62), para(title, { sz: 24, b: true, c: NAVY }), { ins: 0, tins: 0, anchor: 'ctr' })
      + rect(M, pt(106), pt(60), pt(3), ACC)
      + pic(SW - M - pt(120), pt(28), pt(120), pt(44))
      + inner
      + box(M, SH - pt(30), SW - 2 * M - pt(60), pt(18), para(`${ENT ? ENT + ' – ' : ''}${titre}`, { sz: 9, c: '8C8C8C' }), { ins: 0, tins: 0 })
      + box(SW - M - pt(60), SH - pt(30), pt(60), pt(18), para(String(n + 1), { sz: 9, c: '8C8C8C', al: 'r' }), { ins: 0, tins: 0 });
    slides.push({ sp, rels });
  };
  const TOP = pt(124), BOTTOM = SH - pt(40), W = SW - 2 * M;
  // 1. Couverture
  {
    const lines = [C.destinataire && `Destinataire : ${C.destinataire}`, C.question && `Question : ${C.question}`, dateFr].filter(Boolean);
    const sp = rect(0, 0, Math.round(SW * 0.62), SH, NAVY) + rect(Math.round(SW * 0.62), 0, pt(8), SH, ACC)
      + box(M + pt(10), pt(150), Math.round(SW * 0.62) - 2 * M, pt(170), para(titre, { sz: 34, b: true, c: 'FFFFFF' }), { ins: 0, anchor: 'b' })
      + box(M + pt(10), pt(330), Math.round(SW * 0.62) - 2 * M, pt(50), para(sousTitre, { sz: 16, c: LIGHT }), { ins: 0 })
      + box(M + pt(10), SH - pt(120), Math.round(SW * 0.62) - 2 * M, pt(90), lines.map((l, i) => para(l, { sz: 12, c: 'FFFFFF', sp: i ? 4 : 0 })).join(''), { ins: 0, anchor: 'b' })
      + pic(Math.round(SW * 0.62) + pt(50), pt(200), SW - Math.round(SW * 0.62) - pt(100), pt(120))
      + (ENT && !LI ? box(Math.round(SW * 0.62) + pt(40), pt(230), SW - Math.round(SW * 0.62) - pt(80), pt(60), para(ENT, { sz: 26, b: true, c: NAVY, al: 'ctr' }), { anchor: 'ctr' }) : '');
    slides.push({ sp, rels: [] });
  }
  // 2. L'essentiel : réponse + indicateurs clés
  {
    const k = F.indicateurs.slice(0, 4), cw = Math.round((W - pt(18) * (k.length - 1)) / Math.max(1, k.length)), ch = pt(118);
    let inner = '';
    k.forEach((x, i) => {
      const cx = M + i * (cw + pt(18));
      inner += rect(cx, TOP, cw, ch, LIGHT) + rect(cx, TOP, pt(5), ch, NAVY)
        + box(cx + pt(14), TOP + pt(10), cw - pt(20), pt(40), para(x.texte, { sz: 24, b: true, c: NAVY }), { ins: 0, tins: 0 })
        + box(cx + pt(14), TOP + pt(52), cw - pt(20), pt(22), para(x.nom, { sz: 12, c: '404040' }), { ins: 0, tins: 0 })
        + (x.evolution ? box(cx + pt(14), TOP + pt(76), cw - pt(20), pt(36), para(String(x.evolution).split(';').pop().trim(), { sz: 10, c: '6B6B6B', i: true }), { ins: 0, tins: 0 }) : '');
    });
    const msg = N.reponse_question || arr(N.synthese)[0] || PA.resume || '';
    inner += box(M, TOP + ch + pt(24), W, BOTTOM - TOP - ch - pt(30), para(C.question ? 'Réponse à votre question' : "L'essentiel", { sz: 14, b: true, c: ACC }) + para(msg, { sz: 17, rich: true, sp: 6 }), { fill: 'F7F7F7', ins: pt(16), tins: pt(12) });
    frame("L'essentiel en une page", 'Synthèse', inner);
  }
  // 3. Points clés et points d'attention
  {
    const pk = (arr(N.points_cles).length ? arr(N.points_cles) : arr(PA.points_cles)).slice(0, 5), al = (arr(N.alertes).length ? arr(N.alertes) : arr(PA.risques)).slice(0, 4);
    const hw = Math.round((W - pt(24)) / 2), h = BOTTOM - TOP;
    const inner = box(M, TOP, hw, h, para('Ce qu\'il faut retenir', { sz: 15, b: true, c: NAVY }) + pk.map(p => para(p, { sz: 14, bul: true, rich: true, sp: 8 })).join(''), { fill: 'F7F7F7', ins: pt(14), tins: pt(12) })
      + box(M + hw + pt(24), TOP, hw, h, para('Points d\'attention', { sz: 15, b: true, c: 'C0392B' }) + al.map(p => para(p, { sz: 14, bul: true, rich: true, sp: 8 })).join(''), { fill: 'FDF3F2', ins: pt(14), tins: pt(12) });
    frame('Points clés et points d\'attention', 'Synthèse', inner);
  }
  // 4. Une diapositive par graphique : titre = message, graphique + lecture
  const charts = [];
  const nAnal = Object.fromEntries((N.analyses || []).map(a => [a.id, a]));
  F.graphiques.slice(0, 10).forEach(g => {
    const a = nAnal[g.id] || {}, cn = charts.length + 1;
    charts.push(chartXml(g));
    const cwid = Math.round(W * 0.62), side = W - cwid - pt(20), h = BOTTOM - TOP;
    const interp = arr(a.interpretation)[0] || '';
    const cr = g.croissance && g.croissance.valeurs ? g.croissance.valeurs.slice(0, 3) : [];
    const sideTxt = para('À retenir', { sz: 14, b: true, c: ACC }) + para(a.a_retenir || interp.split(/(?<=\.)\s/)[0] || g.titre, { sz: 15, b: true, c: NAVY, sp: 4, rich: true })
      + (interp ? para(interp.length > 330 ? interp.slice(0, 330).replace(/\s+\S*$/, '') + '…' : interp, { sz: 12, sp: 10, rich: true }) : '')
      + (cr.length ? para(`Évolution ${g.croissance.periode}`, { sz: 12, b: true, c: ACC, sp: 12 }) + cr.map(t => para(t, { sz: 11, bul: true, sp: 3 })).join('') : '');
    const inner = chartFrame(M, TOP, cwid, h, 'rIdC') + box(M + cwid + pt(20), TOP, side, h, sideTxt, { fill: 'F7F7F7', ins: pt(14), tins: pt(12) });
    frame(a.titre || g.titre, 'Analyse', inner, [{ id: 'rIdC', type: 'chart', target: `../charts/chart${cn}.xml` }]);
  });
  // 5. Recommandations
  {
    const recos = (Array.isArray(N.recommandations) && N.recommandations.length ? N.recommandations : arr(PA.recommandations).map(a => ({ action: a }))).slice(0, 6);
    const rows = recos.map(r => typeof r === 'string' ? [r, '', '', ''] : [String(r.action || ''), String(r.responsable || ''), String(r.priorite || ''), String(r.horizon || '')]);
    if (rows.length) frame('Plan d\'action recommandé', 'Recommandations', table(M, TOP, W, ['Action', 'Responsable', 'Priorité', 'Horizon'], rows, [56, 18, 12, 14], 12));
  }
  // 6. Fiabilité des données
  {
    const q = F.qualite || [];
    const inner = q.length
      ? table(M, TOP, W, ['Contrôle', 'Où', 'Nombre', 'Gravité'], q.slice(0, 8).map(x => [x.controle, `${x.table} – ${x.colonne}`, String(x.nombre), x.gravite]), [34, 36, 14, 16], 12)
      : box(M, TOP, W, pt(80), para('Aucune anomalie détectée par les contrôles automatiques (doublons, valeurs manquantes, valeurs aberrantes, dates incohérentes, références orphelines).', { sz: 16 }), { fill: 'EEF7EE', ins: pt(16), tins: pt(14), anchor: 'ctr' });
    const meth = box(M, BOTTOM - pt(70), W, pt(64), para('Méthode : chiffres calculés automatiquement à partir du fichier source ; l\'IA a choisi les indicateurs et rédigé l\'interprétation sans produire de chiffres. Détail complet dans le rapport PDF et le rapport Power BI.', { sz: 11, c: '6B6B6B', i: true }), { ins: 0 });
    frame('Fiabilité des données et méthode', 'Annexe', inner + meth);
  }
  // --- Assemblage ---
  const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const rels = list => `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(r => `<Relationship Id="${r.id}" Type="${RELS}/${r.type}" Target="${r.target}"/>`).join('')}</Relationships>`;
  const files = [];
  const theme = `${H}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Rapport"><a:themeElements><a:clrScheme name="Rapport"><a:dk1><a:srgbClr val="262626"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="${NAVY}"/></a:dk2><a:lt2><a:srgbClr val="${LIGHT}"/></a:lt2>${PALETTE.concat(PALETTE).slice(0, 6).map((c, i) => `<a:accent${i + 1}><a:srgbClr val="${c}"/></a:accent${i + 1}>`).join('')}<a:hlink><a:srgbClr val="${SKY}"/></a:hlink><a:folHlink><a:srgbClr val="${SKY}"/></a:folHlink></a:clrScheme><a:fontScheme name="Rapport"><a:majorFont><a:latin typeface="${X(FONT)}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${X(FONT)}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Rapport"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
  const emptyTree = `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>`;
  files.push(['ppt/theme/theme1.xml', theme]);
  files.push(['ppt/slideMasters/slideMaster1.xml', `${H}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>${emptyTree}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="2400"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="1400"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1400"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`]);
  files.push(['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([{ id: 'rId1', type: 'slideLayout', target: '../slideLayouts/slideLayout1.xml' }, { id: 'rId2', type: 'theme', target: '../theme/theme1.xml' }])]);
  files.push(['ppt/slideLayouts/slideLayout1.xml', `${H}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Vide">${emptyTree}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`]);
  files.push(['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([{ id: 'rId1', type: 'slideMaster', target: '../slideMasters/slideMaster1.xml' }])]);
  slides.forEach((s, i) => {
    files.push([`ppt/slides/slide${i + 1}.xml`, `${H}<p:sld ${NS}><p:cSld>${emptyTree}${s.sp}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`]);
    const rl = [{ id: 'rId1', type: 'slideLayout', target: '../slideLayouts/slideLayout1.xml' }, ...s.rels];
    if (LI && /rIdLogo/.test(s.sp)) rl.push({ id: 'rIdLogo', type: 'image', target: `../media/logo.${logoExt}` });
    files.push([`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels(rl)]);
  });
  charts.forEach((c, i) => files.push([`ppt/charts/chart${i + 1}.xml`, c]));
  if (LI) files.push([`ppt/media/logo.${logoExt}`, LOGO]);
  files.push(['ppt/presentation.xml', `${H}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((s, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 10}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SW}" cy="${SH}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:lvl1pPr><a:defRPr sz="1400"/></a:lvl1pPr></p:defaultTextStyle></p:presentation>`]);
  files.push(['ppt/_rels/presentation.xml.rels', rels([{ id: 'rId1', type: 'slideMaster', target: 'slideMasters/slideMaster1.xml' }, { id: 'rId2', type: 'theme', target: 'theme/theme1.xml' }, { id: 'rId3', type: 'presProps', target: 'presProps.xml' }, { id: 'rId4', type: 'viewProps', target: 'viewProps.xml' }, { id: 'rId5', type: 'tableStyles', target: 'tableStyles.xml' }, ...slides.map((s, i) => ({ id: `rId${i + 10}`, type: 'slide', target: `slides/slide${i + 1}.xml` }))])]);
  files.push(['ppt/presProps.xml', `${H}<p:presentationPr ${NS}/>`]);
  files.push(['ppt/viewProps.xml', `${H}<p:viewPr ${NS}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`]);
  files.push(['ppt/tableStyles.xml', `${H}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`]);
  files.push(['docProps/core.xml', `${H}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(titre)}</dc:title><dc:creator>${X(ENT || 'Smart Reporting')}</dc:creator></cp:coreProperties>`]);
  files.push(['docProps/app.xml', `${H}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office PowerPoint</Application><Slides>${slides.length}</Slides></Properties>`]);
  files.push(['_rels/.rels', rels([{ id: 'rId1', type: 'officeDocument', target: 'ppt/presentation.xml' }]).replace('</Relationships>', `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${RELS}/extended-properties" Target="docProps/app.xml"/></Relationships>`)]);
  const ct = `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>`
    + `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/><Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/><Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>`
    + slides.map((s, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')
    + charts.map((c, i) => `<Override PartName="/ppt/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`).join('') + '</Types>';
  return zip([['[Content_Types].xml', ct], ...files]);
}

// --- 6c. Tableau de bord HTML interactif (autonome : s'ouvre dans un navigateur, sans logiciel ni connexion) ---
function buildDashboard() {
  const LI = LOGO ? imageInfo(LOGO) : null;
  const logoUri = LI ? `data:image/${LI.type === 'png' ? 'png' : 'jpeg'};base64,${LOGO.toString('base64')}` : '';
  const nAnal = Object.fromEntries((N.analyses || []).map(a => [a.id, a]));
  const D = {
    titre, sousTitre, entreprise: ENT || '', date: dateFr, question: C.question || '', destinataire: C.destinataire || '',
    reponse: N.reponse_question || arr(N.synthese)[0] || PA.resume || '',
    points: (arr(N.points_cles).length ? arr(N.points_cles) : arr(PA.points_cles)).slice(0, 5),
    alertes: (arr(N.alertes).length ? arr(N.alertes) : arr(PA.risques)).slice(0, 4),
    recos: (Array.isArray(N.recommandations) ? N.recommandations : []).slice(0, 6).map(r => typeof r === 'string' ? { action: r } : r),
    kpis: F.indicateurs.slice(0, 6).map(k => ({ nom: k.nom, texte: k.texte, evolution: k.evolution || '', def: k.description || '' })),
    charts: F.graphiques.slice(0, 12).map(g => { const a = nAnal[g.id] || {}; return { id: g.id, titre: a.titre || g.titre, type: g.type, format: g.format, categories: g.categories.map(String), series: g.series.map(s => ({ nom: s.nom, valeurs: s.valeurs })), retenir: a.a_retenir || '', interp: arr(a.interpretation)[0] || '', croissance: g.croissance || null }; }),
    qualite: (F.qualite || []).map(q => ({ controle: q.controle, ou: `${q.table} – ${q.colonne}`, nombre: q.nombre, gravite: q.gravite, sens: q.signification || '' })),
    couleurs: { navy: '#' + NAVY, acc: '#' + ACC, light: '#' + LIGHT, palette: PALETTE.map(c => '#' + c) },
    logo: logoUri
  };
  const json = JSON.stringify(D).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${X(titre)} – Tableau de bord</title>
<style>
:root{--navy:#${NAVY};--acc:#${ACC};--light:#${LIGHT};--ink:#1F2933;--mut:#6B7785;--line:#E3E8EE;--bg:#F5F7FA;--ok:#1E8449;--ko:#C0392B}
*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",system-ui,Arial,sans-serif;background:var(--bg);color:var(--ink)}
header{background:var(--navy);color:#fff;padding:18px 32px;display:flex;align-items:center;gap:18px}
header img{height:44px;background:#fff;border-radius:8px;padding:5px 8px}
header h1{margin:0;font-size:20px;line-height:1.25}header p{margin:3px 0 0;font-size:12.5px;opacity:.8}
header .meta{margin-left:auto;text-align:right;font-size:12px;opacity:.85;line-height:1.6}
nav{display:flex;gap:4px;padding:0 32px;background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}
nav button{border:0;background:none;padding:13px 16px;font:inherit;font-size:14px;color:var(--mut);cursor:pointer;border-bottom:3px solid transparent}
nav button.on{color:var(--navy);font-weight:700;border-bottom-color:var(--acc)}
main{max-width:1280px;margin:0 auto;padding:22px 32px 40px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:18px}
.kpi{background:#fff;border:1px solid var(--line);border-left:5px solid var(--navy);border-radius:10px;padding:14px 16px}
.kpi .v{font-size:22px;font-weight:700;color:var(--navy)}.kpi .n{font-size:13px;color:var(--mut);margin-top:3px}
.kpi .e{font-size:12px;margin-top:6px;font-weight:600}.up{color:var(--ok)}.down{color:var(--ko)}
.box{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin-bottom:18px}
.box h3{margin:0 0 10px;font-size:15px;color:var(--navy)}
.answer{border-left:5px solid var(--acc);font-size:15px;line-height:1.55}
.answer b{color:var(--navy)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}
ul.l{margin:0;padding-left:18px}ul.l li{margin:6px 0;font-size:14px;line-height:1.45}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(520px,1fr));gap:18px}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column}
.card .top{display:flex;align-items:flex-start;gap:10px}.card h4{margin:0;font-size:14.5px;color:var(--navy);flex:1;line-height:1.35}
.tools{display:flex;gap:4px}.tools button{border:1px solid var(--line);background:#fff;border-radius:6px;padding:4px 8px;font-size:11.5px;color:var(--mut);cursor:pointer}
.tools button:hover{border-color:var(--acc);color:var(--navy)}
.ret{font-size:13px;background:var(--light);border-radius:8px;padding:8px 10px;margin-top:8px;color:var(--ink)}
.cro{font-size:12px;color:var(--mut);margin-top:8px}.cro b{color:var(--ink)}
svg text{font-family:inherit}
.tip{position:fixed;pointer-events:none;background:#1F2933;color:#fff;font-size:12px;padding:6px 9px;border-radius:6px;opacity:0;transition:opacity .1s;z-index:20;max-width:260px}
table{width:100%;border-collapse:collapse;font-size:13px}th{background:var(--navy);color:#fff;text-align:left;padding:8px 10px;font-weight:600}
td{padding:7px 10px;border-bottom:1px solid var(--line)}tr:nth-child(even) td{background:#FAFBFC}
.g-Élevée{color:var(--ko);font-weight:700}.g-Moyenne{color:#D68910;font-weight:700}.g-Faible{color:var(--ok);font-weight:700}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--mut);margin-top:4px}.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.hide{display:none}footer{text-align:center;font-size:12px;color:var(--mut);padding:10px 0 24px}
@media(max-width:900px){.two{grid-template-columns:1fr}.grid{grid-template-columns:1fr}header .meta{display:none}}
@media print{nav,.tools{display:none}.hide{display:block!important}}
</style></head><body>
<header>${logoUri ? '<img alt="logo" id="lg">' : ''}<div><h1 id="t"></h1><p id="st"></p></div><div class="meta" id="meta"></div></header>
<nav><button class="on" data-p="ov">Vue d'ensemble</button><button data-p="an">Analyses</button><button data-p="qu">Qualité des données</button><button data-p="ac">Plan d'action</button></nav>
<main>
<section id="ov"><div class="kpis" id="kpis"></div><div class="box answer" id="ans"></div><div class="two"><div class="box"><h3>Ce qu'il faut retenir</h3><ul class="l" id="pts"></ul></div><div class="box"><h3 style="color:var(--ko)">Points d'attention</h3><ul class="l" id="als"></ul></div></div><div class="grid" id="g1"></div></section>
<section id="an" class="hide"><div class="grid" id="g2"></div></section>
<section id="qu" class="hide"><div class="box"><h3>Contrôles automatiques de qualité</h3><div id="q"></div></div></section>
<section id="ac" class="hide"><div class="box"><h3>Recommandations</h3><div id="r"></div></div></section>
</main><footer>Tableau de bord généré automatiquement · chiffres calculés à partir du fichier source · analyse rédigée par IA</footer><div class="tip" id="tip"></div>
<script>
const D=${json};
const $=i=>document.getElementById(i),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const B=s=>E(s).replace(/\\*\\*(.+?)\\*\\*/g,'<b>$1</b>');
if(D.logo)$('lg').src=D.logo;$('t').textContent=D.titre;$('st').textContent=D.sousTitre||'';
$('meta').innerHTML=[D.entreprise,D.destinataire&&('Pour : '+E(D.destinataire)),D.date].filter(Boolean).map(E).join('<br>');
$('kpis').innerHTML=D.kpis.map(k=>{const ev=(k.evolution||'').split(';').pop().trim();const ar=/\\+/.test(ev)?'▲ ':(/-|−/.test(ev)?'▼ ':'');return '<div class="kpi" title="'+E(k.def)+'"><div class="v">'+E(k.texte)+'</div><div class="n">'+E(k.nom)+'</div>'+(ev?'<div class="e" style="color:#4A5560">'+ar+E(ev.replace(/^variation\\s*/i,''))+' sur un an</div>':'')+'</div>'}).join('');
$('ans').innerHTML='<h3>'+(D.question?'Réponse à votre question':"L'essentiel")+'</h3>'+(D.question?'<div style="font-size:12.5px;color:var(--mut);margin-bottom:6px">'+E(D.question)+'</div>':'')+B(D.reponse);
$('pts').innerHTML=D.points.map(p=>'<li>'+B(p)+'</li>').join('');$('als').innerHTML=D.alertes.map(p=>'<li>'+B(p)+'</li>').join('');
const fr=(v,f)=>{if(v==null||isNaN(v))return'n.d.';const n=(x,d)=>x.toFixed(d).replace('.',',').replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');if(f==='0.0%')return n(v*100,1)+' %';const a=Math.abs(v),e=/€/.test(f||'');if(a>=1e9)return n(v/1e9,1)+' Md'+(e?' €':'');if(a>=1e6)return n(v/1e6,1)+' M'+(e?' €':'');if(a>=1e4)return n(v/1e3,0)+' k'+(e?' €':'');return n(v,a<10?1:0)+(e?' €':'')};
const tip=$('tip');const showTip=(e,h)=>{tip.innerHTML=h;tip.style.opacity=1;tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+12)+'px'};const hideTip=()=>tip.style.opacity=0;
const NS='http://www.w3.org/2000/svg';const el=(t,a,p)=>{const x=document.createElementNS(NS,t);for(const k in a)x.setAttribute(k,a[k]);if(p)p.appendChild(x);return x};
const pal=i=>D.couleurs.palette[i%D.couleurs.palette.length]||D.couleurs.navy;
function draw(box,c,mode){box.innerHTML='';const W=560,H=c.type==='bar'||mode==='bar'?Math.max(200,40+c.categories.length*26):260;
 if(mode==='table'){let h='<table><tr><th>'+'Catégorie'+'</th>'+c.series.map(s=>'<th>'+E(s.nom)+'</th>').join('')+'</tr>';c.categories.forEach((k,i)=>{h+='<tr><td>'+E(k)+'</td>'+c.series.map(s=>'<td>'+fr(s.valeurs[i],c.format)+'</td>').join('')+'</tr>'});box.innerHTML=h+'</table>';return}
 const svg=el('svg',{viewBox:'0 0 '+W+' '+H,width:'100%'},box);const vals=c.series.flatMap(s=>s.valeurs.filter(v=>v!=null));if(!vals.length)return;
 const t=mode||c.type;
 if(t==='donut'){const s=c.series[0],tot=s.valeurs.reduce((a,v)=>a+(v>0?v:0),0);let a0=-Math.PI/2;const cx=150,cy=H/2,R=105,r=62;
  s.valeurs.forEach((v,i)=>{if(!(v>0))return;const a1=a0+v/tot*2*Math.PI,lg=a1-a0>Math.PI?1:0,p=(a,rr)=>[cx+rr*Math.cos(a),cy+rr*Math.sin(a)];const [x1,y1]=p(a0,R),[x2,y2]=p(a1,R),[x3,y3]=p(a1,r),[x4,y4]=p(a0,r);
   const path=el('path',{d:'M'+x1+' '+y1+'A'+R+' '+R+' 0 '+lg+' 1 '+x2+' '+y2+'L'+x3+' '+y3+'A'+r+' '+r+' 0 '+lg+' 0 '+x4+' '+y4+'Z',fill:pal(i)},svg);path.onmousemove=e=>showTip(e,'<b>'+E(c.categories[i])+'</b><br>'+fr(v,c.format)+' ('+(v/tot*100).toFixed(1).replace('.',',')+' %)');path.onmouseleave=hideTip;a0=a1});
  el('text',{x:cx,y:cy+5,'text-anchor':'middle','font-size':15,'font-weight':700,fill:D.couleurs.navy},svg).textContent=fr(tot,c.format);
  c.categories.forEach((k,i)=>{const y=40+i*22;if(y>H-10)return;el('rect',{x:300,y:y-9,width:11,height:11,rx:2,fill:pal(i)},svg);el('text',{x:318,y:y,'font-size':12,fill:'#333'},svg).textContent=k.slice(0,28)+' · '+fr(c.series[0].valeurs[i],c.format)});return}
 const mx=Math.max(0,...vals),mn=Math.min(0,...vals),rng=(mx-mn)||1;
 if(t==='bar'){const L=150,R=W-70,bh=Math.min(20,(H-20)/c.categories.length*0.7);const x0=L+(0-mn)/rng*(R-L);
  c.categories.forEach((k,i)=>{const v=c.series[0].valeurs[i];const y=12+i*((H-20)/c.categories.length);el('text',{x:L-8,y:y+bh*0.75,'text-anchor':'end','font-size':11.5,fill:'#444'},svg).textContent=k.length>22?k.slice(0,21)+'…':k;
   if(v==null)return;const x=L+(Math.min(v,0)-mn)/rng*(R-L),w=Math.abs(v)/rng*(R-L);const r=el('rect',{x,y,width:Math.max(1,w),height:bh,rx:3,fill:v<0?'#C0392B':pal(0)},svg);r.onmousemove=e=>showTip(e,'<b>'+E(k)+'</b><br>'+fr(v,c.format));r.onmouseleave=hideTip;
   el('text',{x:v<0?x-4:x+w+4,y:y+bh*0.75,'font-size':11,'text-anchor':v<0?'end':'start',fill:'#555'},svg).textContent=fr(v,c.format)});
  el('line',{x1:x0,x2:x0,y1:4,y2:H-4,stroke:'#BBB'},svg);return}
 const L=58,Rr=W-12,T=12,Bt=H-48,y=v=>Bt-(v-mn)/rng*(Bt-T),n=c.categories.length,step=(Rr-L)/n;
 for(let k=0;k<=4;k++){const v=mn+rng*k/4,yy=y(v);el('line',{x1:L,x2:Rr,y1:yy,y2:yy,stroke:'#EEF1F4'},svg);el('text',{x:L-6,y:yy+4,'text-anchor':'end','font-size':10.5,fill:'#777'},svg).textContent=fr(v,c.format)}
 const every=Math.ceil(n/14);c.categories.forEach((k,i)=>{if(i%every)return;const tx=L+step*(i+.5);const tt=el('text',{x:tx,y:Bt+16,'text-anchor':n>8?'end':'middle','font-size':10.5,fill:'#555',transform:n>8?'rotate(-35 '+tx+' '+(Bt+16)+')':''},svg);tt.textContent=k.length>14?k.slice(0,13)+'…':k});
 if(t==='line'){c.series.forEach((s,si)=>{let d='';s.valeurs.forEach((v,i)=>{if(v==null)return;d+=(d?'L':'M')+(L+step*(i+.5))+' '+y(v)});el('path',{d,fill:'none',stroke:pal(si),'stroke-width':2.4},svg);
   s.valeurs.forEach((v,i)=>{if(v==null)return;const p=el('circle',{cx:L+step*(i+.5),cy:y(v),r:n>40?2:3.5,fill:pal(si)},svg);p.onmousemove=e=>showTip(e,'<b>'+E(c.categories[i])+'</b><br>'+E(s.nom)+' : '+fr(v,c.format));p.onmouseleave=hideTip})})}
 else{const ns=c.series.length,bw=step*0.72/ns;c.series.forEach((s,si)=>s.valeurs.forEach((v,i)=>{if(v==null)return;const x=L+step*i+step*0.14+si*bw,yy=y(Math.max(v,0)),h=Math.abs(y(v)-y(0));const r=el('rect',{x,y:yy,width:bw-1,height:Math.max(1,h),rx:2,fill:ns>1?pal(si):(v<0?'#C0392B':pal(0))},svg);r.onmousemove=e=>showTip(e,'<b>'+E(c.categories[i])+'</b><br>'+(ns>1?E(s.nom)+' : ':'')+fr(v,c.format));r.onmouseleave=hideTip}))}
 el('line',{x1:L,x2:Rr,y1:y(0),y2:y(0),stroke:'#AAB'},svg)}
function card(c,target){const d=document.createElement('div');d.className='card';
 d.innerHTML='<div class="top"><h4>'+E(c.titre)+'</h4><div class="tools">'+(c.type!=='donut'&&c.type!=='line'&&c.series.length===1?'<button data-a="sort">Trier</button>':'')+'<button data-a="tab">Tableau</button></div></div><div class="ch"></div>'+(c.series.length>1?'<div class="legend">'+c.series.map((s,i)=>'<span><i style="background:'+pal(i)+'"></i>'+E(s.nom)+'</span>').join('')+'</div>':'')+(c.retenir?'<div class="ret"><b>À retenir :</b> '+B(c.retenir)+'</div>':(c.interp?'<div class="ret">'+B(c.interp)+'</div>':''))+(c.croissance?'<div class="cro"><b>Évolution '+E(c.croissance.periode)+' :</b> '+c.croissance.valeurs.slice(0,4).map(E).join(' · ')+'</div>':'');
 target.appendChild(d);const ch=d.querySelector('.ch');let mode=null,cur=JSON.parse(JSON.stringify(c));draw(ch,cur,mode);
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.a==='tab'){mode=mode==='table'?null:'table';b.textContent=mode?'Graphique':'Tableau'}else{const idx=cur.categories.map((k,i)=>i).sort((a,b2)=>(cur.series[0].valeurs[b2]??-1e99)-(cur.series[0].valeurs[a]??-1e99));cur={...cur,categories:idx.map(i=>cur.categories[i]),series:cur.series.map(s=>({...s,valeurs:idx.map(i=>s.valeurs[i])}))}}draw(ch,cur,mode)})}
D.charts.slice(0,4).forEach(c=>card(c,$('g1')));D.charts.forEach(c=>card(c,$('g2')));
$('q').innerHTML=D.qualite.length?'<table><tr><th>Contrôle</th><th>Où</th><th>Nombre</th><th>Gravité</th><th>Signification</th></tr>'+D.qualite.map(q=>'<tr><td>'+E(q.controle)+'</td><td>'+E(q.ou)+'</td><td>'+E(q.nombre)+'</td><td class="g-'+E(q.gravite)+'">'+E(q.gravite)+'</td><td>'+E(q.sens)+'</td></tr>').join('')+'</table>':'<p style="color:var(--ok);font-weight:600">✓ Aucune anomalie détectée par les contrôles automatiques.</p>';
$('r').innerHTML=D.recos.length?'<table><tr><th>Action</th><th>Responsable</th><th>Indicateur de suivi</th><th>Priorité</th><th>Horizon</th></tr>'+D.recos.map(r=>'<tr><td>'+B(r.action)+'</td><td>'+E(r.responsable)+'</td><td>'+E(r.indicateur_suivi)+'</td><td>'+E(r.priorite)+'</td><td>'+E(r.horizon)+'</td></tr>').join('')+'</table>':'<p>Voir le rapport écrit.</p>';
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));['ov','an','qu','ac'].forEach(p=>$(p).classList.toggle('hide',p!==b.dataset.p))});
</script></body></html>`;
}

// --- 7. Sortie : le projet Power BI + le rapport Word + le rapport PDF ---
const docx = buildDocx(), pdf = buildPdf();
const binary = { ...prev.binary };
const nb = Object.keys(binary).length;
binary['f' + nb] = { data: docx.toString('base64'), mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', fileName: 'Rapport_ecrit.docx', fileExtension: 'docx' };
binary['f' + (nb + 1)] = { data: pdf.toString('base64'), mimeType: 'application/pdf', fileName: 'Rapport_ecrit.pdf', fileExtension: 'pdf' };
try { const html = buildDashboard(); binary['f' + (nb + 3)] = { data: Buffer.from(html, 'utf8').toString('base64'), mimeType: 'text/html', fileName: 'Tableau_de_bord.html', fileExtension: 'html' }; } catch (e) { /* bonus : le reste est livré même en cas d'erreur */ }
try { const pptx = buildPptx(); binary['f' + (nb + 2)] = { data: pptx.toString('base64'), mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', fileName: 'Presentation_direction.pptx', fileExtension: 'pptx' }; } catch (e) { /* la présentation est un bonus : en cas d'erreur, le reste est livré */ }
return [{ json: { ...prev.json, facts: undefined, promptRedaction: undefined, rapport: { titre, pages_estimees: 'voir le PDF', graphiques: F.graphiques.length }, fichiers: Object.keys(binary).join(',') }, binary }];
