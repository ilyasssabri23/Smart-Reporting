// ===== Générer le rapport Power BI (.pbip) : tables, liens, mesures DAX et visuels choisis par Gemini =====
const NOM = 'Rapport_IA';
const THEME_NAME = 'Fluent2-CY26SU08';
const THEME = __THEME__;

const src = $('Lire et profiler l\'Excel').first().json;
const tables = src.tables, relations = src.relations;
const T = Object.fromEntries(tables.map(t => [t.name, t]));
const colOf = (t, c) => T[t] && T[t].columns.find(x => x.name === c);
const distinct = (t, c) => { const i = T[t].columns.findIndex(x => x.name === c); return new Set(T[t].rows.map(r => r[i]).filter(v => v !== null)).size; };

// --- 1. Réponse de Gemini ---
const parts = ($input.first().json.candidates?.[0]?.content?.parts) || [];
let txt = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
let plan;
try { plan = JSON.parse(txt); } catch (e) { plan = { resume: txt || 'Analyse indisponible' }; }
const notes = []; // ce qui a été écarté, affiché dans la page Analyse

// --- 2. Valider les mesures DAX ---
const FUNCS = new Set(['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'COUNTROWS', 'DISTINCTCOUNT', 'DIVIDE', 'CALCULATE', 'FILTER', 'ALL', 'ALLSELECTED', 'SUMX', 'AVERAGEX', 'MAXX', 'MINX', 'IF', 'AND', 'OR', 'NOT', 'ABS', 'ROUND', 'RELATED', 'BLANK', 'SELECTEDVALUE', 'TRUE', 'FALSE']);
const FMT = { pct: '0.0%', nombre: '#,0.00', entier: '#,0', euro: '#,0 €' };
const cleanMeasureName = s => String(s || '').replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const measures = [];
const mByName = {};
for (const m of (plan.mesures || [])) {
  const name = cleanMeasureName(m.nom);
  const home = T[m.table] ? m.table : null;
  let dax = String(m.dax || '').replace(/[\r\n\t]+/g, ' ').trim();
  const reason = (() => {
    if (!name || !home || !dax) return 'incomplète';
    if (mByName[name.toLowerCase()] || T[home].columns.some(c => c.name.toLowerCase() === name.toLowerCase())) return 'nom déjà utilisé';
    if (/\bVAR\b|\bRETURN\b/i.test(dax)) return 'variables non autorisées';
    const noStr = dax.replace(/"(?:[^"]|"")*"/g, '""');
    let depth = 0; for (const ch of noStr) { if (ch === '(') depth++; if (ch === ')') depth--; if (depth < 0) return 'parenthèses'; }
    if (depth !== 0) return 'parenthèses';
    for (const f of noStr.matchAll(/([A-Za-z_][A-Za-z0-9_.]*)\s*\(/g)) if (!FUNCS.has(f[1].toUpperCase())) return 'fonction non autorisée : ' + f[1];
    for (const r of noStr.matchAll(/(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_]*))?\[([^\]]+)\]/g)) {
      const t = r[1] || r[2], c = r[3];
      if (t) { if (!T[t]) return 'table inconnue : ' + t; if (!colOf(t, c) && !mByName[c.toLowerCase()]) return 'colonne inconnue : ' + t + '[' + c + ']'; }
      else if (!mByName[c.toLowerCase()] && !tables.some(tb => colOf(tb.name, c))) return 'référence inconnue : [' + c + ']';
    }
    for (const id of noStr.replace(/\[[^\]]*\]/g, '').matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\b(?!\s*\()/g)) {
      const w = id[1];
      if (!T[w] && !FUNCS.has(w.toUpperCase()) && !/^\d/.test(w)) return 'mot inconnu : ' + w;
    }
    return null;
  })();
  if (reason) { notes.push(`Indicateur « ${m.nom || '?'} » écarté (${reason}).`); continue; }
  // Références de mesures avec le nom nettoyé
  dax = dax.replace(/(^|[^A-Za-z0-9_'\]])\[([^\]]+)\]/g, (all, pre, n) => mByName[n.toLowerCase()] ? `${pre}[${mByName[n.toLowerCase()].name}]` : all);
  const ms = { name, table: home, dax, format: FMT[m.format] || FMT.nombre, description: m.description || '', calc: m.calcul && typeof m.calcul === 'object' ? m.calcul : null };
  measures.push(ms); mByName[name.toLowerCase()] = ms;
  if (name.toLowerCase() !== String(m.nom).toLowerCase()) mByName[String(m.nom).toLowerCase()] = ms;
}

// --- 3. Valider les visuels ---
const parseField = s => {
  s = String(s || '').trim();
  let m = s.match(/^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_]*))\[([^\]]+)\]$/);
  if (m) { const t = m[1] || m[2]; if (colOf(t, m[3])) return { kind: 'col', table: t, col: m[3], type: colOf(t, m[3]).type }; if (mByName[m[3].toLowerCase()]) return { kind: 'measure', m: mByName[m[3].toLowerCase()] }; return null; }
  m = s.match(/^\[([^\]]+)\]$/) || s.match(/^(.+)$/);
  const ms = m && mByName[m[1].toLowerCase()];
  if (ms) return { kind: 'measure', m: ms };
  const hits = tables.filter(t => colOf(t.name, s));
  return hits.length === 1 ? { kind: 'col', table: hits[0].name, col: s, type: colOf(hits[0].name, s).type } : null;
};
// Tables atteignables en suivant les relations plusieurs -> un
const reach = t => { const seen = new Set([t]), st = [t]; while (st.length) { const x = st.pop(); relations.filter(r => r.from === x).forEach(r => { if (!seen.has(r.to)) { seen.add(r.to); st.push(r.to); } }); } return seen; };
const homeOf = f => f.kind === 'measure' ? f.m.table : f.table;
const AGG = { sum: 0, avg: 1, count: 5, min: 3, max: 4 };
const AGG_LABEL = { sum: 'Sum', avg: 'Average', count: 'Count', min: 'Min', max: 'Max' };
const visuels = [];
for (const v of (plan.visuels || [])) {
  let type = String(v.type || '').toLowerCase();
  const titre = String(v.titre || '').slice(0, 120);
  const why = msg => notes.push(`Visuel « ${titre || type} » écarté (${msg}).`);
  if (type === 'table') {
    const fs = (v.colonnes || []).map(parseField).filter(f => f && f.kind === 'col').slice(0, 6);
    if (fs.length < 2) { why('colonnes invalides'); continue; }
    const r = reach(fs[0].table);
    if (!fs.every(f => r.has(f.table))) { why('colonnes de tables non liées'); continue; }
    visuels.push({ type, titre, colonnes: fs });
    continue;
  }
  const y = parseField(v.y);
  if (!y) { why('valeur introuvable : ' + v.y); continue; }
  let agg = AGG[v.agregation] !== undefined ? v.agregation : 'sum';
  if (y.kind === 'col' && y.type !== 'number') agg = 'count';
  if (type === 'card') { visuels.push({ type, titre, y, agg }); continue; }
  const x = parseField(v.x);
  if (!x || x.kind !== 'col') { why('axe introuvable : ' + v.x); continue; }
  if (!reach(homeOf(y)).has(x.table)) { why('axe et valeur dans des tables non liées'); continue; }
  if (type === 'line' && x.type !== 'date') type = 'column';
  if (type === 'donut' && (x.type !== 'text' || distinct(x.table, x.col) > 8)) type = 'bar';
  if (!['line', 'column', 'bar', 'donut'].includes(type)) type = 'column';
  let leg = v.legende ? parseField(v.legende) : null;
  if (!leg || leg.kind !== 'col' || leg.type !== 'text' || distinct(leg.table, leg.col) > 10 || !reach(homeOf(y)).has(leg.table) || (leg.table === x.table && leg.col === x.col) || type === 'donut') leg = null;
  visuels.push({ type, titre, x, y, agg, leg });
}
if (!visuels.length) {
  measures.forEach(m => visuels.length < 4 && visuels.push({ type: 'card', titre: m.name, y: { kind: 'measure', m }, agg: 'sum' }));
  const t0 = tables[0];
  visuels.push({ type: 'table', titre: 'Données : ' + t0.name, colonnes: t0.columns.slice(0, 6).map(c => ({ kind: 'col', table: t0.name, col: c.name })) });
}
visuels.splice(9);
// Filtre (segment) : la date ou la catégorie principale des graphiques
{
  const xs = visuels.filter(v => v.x).map(v => v.x);
  const sf = xs.find(x => x.type === 'date') || xs.find(x => x.type === 'text' && distinct(x.table, x.col) <= 30);
  if (sf) visuels.push({ type: 'slicer', titre: 'Filtre : ' + sf.col.replace(/_/g, ' '), x: sf });
}
const AGG_LABEL_FR = AGG_LABEL;
// --- 9. Calcul des chiffres par n8n (pour le rapport écrit : Gemini ne fait qu'interpréter) ---
const ctx = src.contexte || {};
const tIdx = (t, c) => T[t].columns.findIndex(x => x.name === c);
function getter(home, ref) {
  const f = typeof ref === 'string' ? parseField(ref) : ref;
  if (!f || f.kind !== 'col') return null;
  if (f.table === home) { const i = tIdx(home, f.col); return r => r[i]; }
  // chemin home -> ... -> table cible en suivant les relations plusieurs -> un
  const prev = { [home]: null }, st = [home];
  while (st.length) { const x = st.shift(); relations.filter(r => r.from === x).forEach(r => { if (!(r.to in prev)) { prev[r.to] = r; st.push(r.to); } }); }
  if (!(f.table in prev)) return null;
  const path = []; for (let t = f.table; prev[t]; t = prev[t].from) path.unshift(prev[t]);
  const steps = path.map(r => { const ia = tIdx(r.from, r.fromCol), ib = tIdx(r.to, r.toCol); const map = new Map(T[r.to].rows.map(x => [x[ib], x])); return row => row && map.get(row[ia]); });
  const fi = tIdx(f.table, f.col);
  return r => { let x = r; for (const s of steps) x = s(x); return x ? x[fi] : null; };
}
const OPS = { '=': (a, b) => String(a) === String(b), '<>': (a, b) => String(a) !== String(b), '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b };
function aggFn(home, a) {
  if (!a || typeof a !== 'object') return null;
  const fn = String(a.fn || '').toLowerCase();
  if (!['sum', 'avg', 'count', 'min', 'max', 'distinctcount', 'sumproduct'].includes(fn)) return null;
  const g = a.col ? getter(home, a.col) : null, g2 = a.col2 ? getter(home, a.col2) : null;
  if (a.col && !g) return null; if (fn !== 'count' && !g) return null; if (fn === 'sumproduct' && !g2) return null;
  const filters = [];
  for (const fl of (a.filtres || [])) { const fg = getter(home, fl.col); if (!fg || !OPS[fl.op || '=']) return null; const num = typeof fl.val === 'number' || (fl.val !== '' && !isNaN(Number(fl.val))); filters.push(r => { const v = fg(r); return OPS[fl.op || '='](num && typeof v === 'number' ? v : v, num && typeof v === 'number' ? Number(fl.val) : fl.val); }); }
  const k = Number(a.facteur) || 1;
  return rows => {
    const rs = rows.filter(r => filters.every(f => f(r)));
    let res;
    if (fn === 'count') res = g ? rs.filter(r => g(r) !== null).length : rs.length;
    else if (fn === 'sumproduct') res = rs.reduce((s, r) => { const x = g(r), y = g2(r); return x !== null && y !== null ? s + x * y : s; }, 0);
    else { const v = rs.map(g).filter(x => x !== null); if (fn === 'distinctcount') res = new Set(v).size; else if (!v.length) res = null; else if (fn === 'sum') res = v.reduce((s, x) => s + x, 0); else if (fn === 'avg') res = v.reduce((s, x) => s + x, 0) / v.length; else if (fn === 'min') res = Math.min(...v); else res = Math.max(...v); }
    return res === null ? null : res * k;
  };
}
function calcFn(m) {
  const c = m.calc; if (!c) return null;
  if (c.type === 'ratio') { const n = aggFn(m.table, c.num), d = aggFn(m.table, c.den); if (!n || !d) return null; const k = Number(c.facteur) || 1; return rows => { const a = n(rows), b = d(rows); return a === null || !b ? null : a / b * k; }; }
  return aggFn(m.table, c);
}
const fmtNum = (v, f) => {
  if (v === null || v === undefined || isNaN(v)) return 'n.d.';
  const fr = (x, d) => x.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (f === '0.0%') return fr(v * 100, 1) + ' %';
  if (f === '#,0 €') return fr(v, 0) + ' €';
  if (f === '#,0') return fr(v, 0);
  return fr(v, Math.abs(v) >= 100 ? 0 : 2);
};
const kpis = [];
measures.forEach(m => { m.fn = calcFn(m); if (!m.fn) notes.push(`Indicateur « ${m.name} » : chiffre non recalculable hors Power BI (voir le rapport Power BI).`); });
// Garde-fou : un « pourcentage » dont la valeur dépasse 1,5 est en réalité déjà exprimé en % (ex. 5,36 au lieu de 0,0536)
measures.forEach(m => {
  if (m.format !== '0.0%' || !m.fn) return;
  const v = m.fn(T[m.table].rows);
  if (v !== null && Math.abs(v) > 1.5) {
    const f0 = m.fn; m.fn = rows => { const x = f0(rows); return x === null ? null : x / 100; };
    m.dax = `DIVIDE(${m.dax}, 100)`;
    notes.push(`Indicateur « ${m.name} » : valeur déjà exprimée en %, convertie automatiquement pour l'affichage.`);
  }
});
measures.forEach(m => { const v = m.fn ? m.fn(T[m.table].rows) : null; kpis.push({ nom: m.name, valeur: v, texte: fmtNum(v, m.format), description: m.description, dax: m.dax }); });
// Impact des lignes suspectes : indicateurs recalculés sans elles
const susp = src.suspectes || {};
const impact = [];
measures.forEach(m => {
  if (!m.fn || !(susp[m.table] || []).length) return;
  const bad = new Set(susp[m.table]);
  const avec = m.fn(T[m.table].rows), sans = m.fn(T[m.table].rows.filter((r, i) => !bad.has(i)));
  if (avec === null || sans === null) return;
  const ecart = avec ? (sans - avec) / Math.abs(avec) : null;
  impact.push({ indicateur: m.name, avec: fmtNum(avec, m.format), sans: fmtNum(sans, m.format), ecart: ecart === null ? 'n.d.' : (ecart >= 0 ? '+' : '') + (ecart * 100).toFixed(1).replace('.', ',') + '\u00a0%', lignes_exclues: bad.size, table: m.table });
});

function seriesFor(v) {
  // valeur à agréger : mesure (avec son calcul) ou colonne agrégée
  let home, evalRows, fmt;
  if (v.y.kind === 'measure') { if (!v.y.m.fn) return null; home = v.y.m.table; evalRows = v.y.m.fn; fmt = v.y.m.format; }
  else { home = v.y.table; const fn = aggFn(home, { fn: v.agg, col: `${v.y.table}[${v.y.col}]` }); if (!fn) return null; evalRows = fn; fmt = v.agg === 'count' ? '#,0' : (/EUR/.test(v.y.col) ? '#,0 €' : '#,0.##'); }
  const rows = T[home].rows;
  if (v.type === 'card') { const val = evalRows(rows); return { valeur: val, texte: fmtNum(val, fmt) }; }
  const gx = getter(home, v.x); if (!gx) return null;
  const gl = v.leg ? getter(home, v.leg) : null;
  const byMonth = v.x.type === 'date' && new Set(rows.map(gx)).size > 24;
  const key = r => { const x = gx(r); return x === null ? null : (byMonth ? String(x).slice(0, 7) : x); };
  const groups = new Map();
  rows.forEach(r => { const k = key(r); if (k === null) return; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
  let cats = [...groups.keys()];
  const total = new Map(cats.map(c => [c, evalRows(groups.get(c))]));
  if (v.x.type === 'date') cats.sort(); else cats.sort((a, b) => (total.get(b) ?? -Infinity) - (total.get(a) ?? -Infinity));
  let autres = null;
  if (v.x.type !== 'date' && cats.length > 12) { const rest = cats.slice(11); autres = rest; cats = cats.slice(0, 11); }
  const labels = cats.map(String).concat(autres ? ['Autres'] : []);
  const subset = (c, extra) => (c === 'Autres' ? autres.flatMap(a => groups.get(a)) : groups.get(c)).filter(extra || (() => true));
  let series;
  if (gl) {
    const legs = [...new Set(rows.map(gl).filter(x => x !== null))].slice(0, 6);
    series = legs.map(l => ({ nom: String(l), valeurs: labels.map(c => evalRows(subset(c, r => gl(r) === l))) }));
  } else series = [{ nom: v.y.kind === 'measure' ? v.y.m.name : `${({ sum: 'Somme', avg: 'Moyenne', count: 'Nombre', min: 'Minimum', max: 'Maximum' })[v.agg]} de ${v.y.col.replace(/_/g, ' ')}`, valeurs: labels.map(c => evalRows(subset(c))) }];
  series.forEach(s => s.valeurs = s.valeurs.map(x => x === null ? null : Math.round(x * 10000) / 10000));
  return { categories: labels, series, format: fmt, regroupe_par_mois: byMonth };
}
const graphiques = [];
visuels.forEach((v, i) => {
  if (v.type === 'table' || v.type === 'slicer') return;
  const s = seriesFor(v);
  if (!s) { notes.push(`Graphique « ${v.titre} » : chiffres non recalculables pour le rapport écrit.`); return; }
  const o = (plan.visuels || []).find(p => p.titre === v.titre);
  if (v.type === 'card') { if (!(v.y.kind === 'measure' && kpis.some(k => k.nom === v.y.m.name)) && !kpis.some(k => k.nom === v.titre)) kpis.push({ nom: v.titre, valeur: s.valeur, texte: s.texte, description: '' }); return; }
  graphiques.push({ id: 'G' + (graphiques.length + 1), type: v.type, titre: v.titre, axe: v.x.col, valeur: v.y.kind === 'measure' ? v.y.m.name : v.y.col, pourquoi: o && o.pourquoi || '', ...s,
    textes: s.series.map(se => ({ serie: se.nom, valeurs: s.categories.map((c, j) => `${c} : ${fmtNum(se.valeurs[j], s.format)}`) })) });
});
const facts = {
  contexte: ctx, titre: plan.titre_rapport || 'Analyse des données', type_donnees: plan.type_donnees || '',
  tables: tables.map(t => ({ nom: t.name, feuille: t.sheet, lignes: t.rows.length, colonnes: t.columns.length })),
  relations, indicateurs: kpis, graphiques, qualite: src.qualite || [], impact_qualite: impact, lignes_suspectes: Object.fromEntries(Object.entries(susp).map(([k, v]) => [k, v.length])),
  premiere_analyse: { resume: plan.resume, points_cles: plan.points_cles, risques: plan.risques_ou_alertes, recommandations: plan.recommandations },
  controles: notes
};


// --- 4. JSON des visuels (format PBIR, d'après le modèle réel) ---
const hex = n => [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
const uuid = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;
const lit = s => ({ expr: { Literal: { Value: "'" + String(s).replace(/'/g, "''") + "'" } } });
const colF = (t, c) => ({ Column: { Expression: { SourceRef: { Entity: t } }, Property: c } });
const colP = f => ({ field: colF(f.table, f.col), queryRef: `${f.table}.${f.col}`, nativeQueryRef: f.col });
const valP = (f, a) => f.kind === 'measure'
  ? { field: { Measure: { Expression: { SourceRef: { Entity: f.m.table } }, Property: f.m.name } }, queryRef: `${f.m.table}.${f.m.name}`, nativeQueryRef: f.m.name }
  : { field: { Aggregation: { Expression: colF(f.table, f.col), Function: AGG[a] } }, queryRef: `${AGG_LABEL[a]}(${f.table}.${f.col})`, nativeQueryRef: `${AGG_LABEL[a]} of ${f.col}` };
const VTYPE = { line: 'lineChart', column: 'clusteredColumnChart', bar: 'clusteredBarChart', donut: 'donutChart', card: 'cardVisual', table: 'tableEx', slicer: 'slicer' };
function visualJson(v, pos, z) {
  const name = hex(20);
  let qs, sort;
  if (v.type === 'card') qs = { Data: { projections: [valP(v.y, v.agg)] }, Rows: { projections: [] } };
  else if (v.type === 'table') qs = { Values: { projections: v.colonnes.map(colP) } };
  else if (v.type === 'slicer') qs = { Values: { projections: [{ ...colP(v.x), active: true }] } };
  else {
    qs = { Category: { projections: [{ ...colP(v.x), active: true }] }, Y: { projections: [valP(v.y, v.agg)] } };
    if (v.leg) qs.Series = { projections: [colP(v.leg)] };
    sort = v.type === 'line' ? { sort: [{ field: colF(v.x.table, v.x.col), direction: 'Ascending' }], isDefaultSort: true }
      : { sort: [{ field: valP(v.y, v.agg).field, direction: 'Descending' }], isDefaultSort: true };
  }
  const visual = { visualType: VTYPE[v.type], query: { queryState: qs }, drillFilterOtherVisuals: true };
  if (sort) visual.query.sortDefinition = sort;
  if (v.titre) visual.visualContainerObjects = { title: [{ properties: { show: { expr: { Literal: { Value: 'true' } } }, text: lit(v.titre) } }] };
  return { name, json: { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.12.0/schema.json', name, position: { ...pos, z, tabOrder: z }, visual } };
}

// --- 5. Mise en page ---
const W = 1920, H = 1080, M = 30, G = 20;
function layout(list) {
  const cards = list.filter(v => v.type === 'card' || v.type === 'slicer').slice(0, 6), others = list.filter(v => v.type !== 'card' && v.type !== 'slicer');
  const out = []; let top = M;
  if (cards.length) { const cw = (W - 2 * M - G * (cards.length - 1)) / cards.length; cards.forEach((v, i) => out.push([v, { x: M + i * (cw + G), y: top, width: cw, height: 150 }])); top += 150 + G; }
  if (others.length) {
    const nc = others.length <= 2 ? others.length : (others.length <= 4 ? 2 : 3), nr = Math.ceil(others.length / nc);
    const cw = (W - 2 * M - G * (nc - 1)) / nc, rh = (H - top - M - G * (nr - 1)) / nr;
    others.forEach((v, i) => out.push([v, { x: M + (i % nc) * (cw + G), y: top + Math.floor(i / nc) * (rh + G), width: cw, height: rh }]));
  }
  return out;
}


const promptRedaction = `Tu es analyste senior (finance, risques, contrôle de gestion). Rédige en français le texte d'un rapport professionnel de 5 à 10 pages à partir des RÉSULTATS ci-dessous.

CONTEXTE : objectif = ${ctx.objectif || ''} ; question de l'utilisateur = ${ctx.question || '(aucune)'} ; destinataire = ${ctx.destinataire || ''}.
Adapte le niveau de détail et le ton au destinataire (direction : synthétique et orienté décision ; comité des risques : précis sur les risques et les seuils ; manager : opérationnel ; client : pédagogique). Si une question est posée, réponds-y explicitement dans la synthèse et dans les conclusions.

RÈGLES IMPÉRATIVES :
- N'utilise QUE les chiffres fournis (champs "texte" et "textes"), recopiés tels quels. N'invente aucun chiffre, aucun pourcentage, aucune tendance non visible dans les valeurs.
- Mets en gras avec **...** les chiffres et constats les plus importants (2 à 4 par paragraphe au maximum).
- Phrases claires, vocabulaire professionnel, pas de jargon inutile, pas de formules creuses.
- LONGUEUR OBLIGATOIRE : synthèse = 3 à 4 paragraphes (300 à 400 mots au total) ; contexte = 2 paragraphes ; qualité = 1 à 2 paragraphes ; conclusions = 3 paragraphes (250 à 350 mots).
- "analyses" doit contenir EXACTEMENT une entrée pour CHAQUE graphique (${facts.graphiques.map(x => x.id).join(', ')}), dans cet ordre, chacune avec 2 ou 3 paragraphes d'interprétation (150 à 250 mots) : ce que montre le graphique, les écarts marquants (plus haut, plus bas, part du total), et ce que cela implique pour le destinataire. Ne regroupe jamais deux graphiques dans une même analyse.
- Donne au moins 4 points clés, 3 alertes et 4 recommandations.

RÉSULTATS : ${JSON.stringify({
  titre: facts.titre, type_donnees: facts.type_donnees, tables: facts.tables, liens: facts.relations,
  indicateurs: facts.indicateurs.map(k => ({ nom: k.nom, texte: k.texte, definition: k.description })),
  graphiques: facts.graphiques.map(g => ({ id: g.id, type: g.type, titre: g.titre, axe: g.axe, valeur: g.valeur, textes: g.textes.map(t => ({ serie: t.serie, valeurs: t.valeurs.slice(0, 40) })) })),
  qualite: facts.qualite.slice(0, 25), impact_des_anomalies: facts.impact_qualite, premiere_analyse: facts.premiere_analyse
})}

Réponds UNIQUEMENT en JSON :
{"titre":"titre du rapport","sous_titre":"une ligne","synthese":["paragraphe",...],"chiffres_cles_commentaire":"1 paragraphe","points_cles":["..."],"contexte":["paragraphe"],"qualite":["paragraphe sur la fiabilité des données ; commente impact_des_anomalies (indicateurs avec et sans les lignes suspectes) et dis si les anomalies changent les conclusions"],"analyses":[{"id":"G1","titre":"titre parlant","interpretation":["paragraphe","paragraphe"],"a_retenir":"une phrase"}],"alertes":["..."],"conclusions":["paragraphe",...],"recommandations":[{"action":"...","priorite":"Haute|Moyenne|Faible","horizon":"Immédiat|3 mois|6 mois|12 mois"}],"limites":["..."]}`;

// --- 6. Page "Analyse IA" ---
const analyse = []; let ordre = 1;
const add = (t, d) => d && analyse.push([ordre++, t, String(d)]);
add('Type de données', plan.type_donnees);
add('Résumé', plan.resume);
(plan.points_cles || []).forEach(t => add('Point clé', t));
(plan.risques_ou_alertes || []).forEach(t => add('Alerte', t));
(plan.recommandations || []).forEach(t => add('Recommandation', t));
measures.forEach(m => add('Indicateur : ' + m.name, `${m.description} — DAX : ${m.dax}`));
relations.forEach(r => add('Lien entre feuilles', `${r.from}[${r.fromCol}] → ${r.to}[${r.toCol}]`));
visuels.forEach(v => { const o = (plan.visuels || []).find(p => p.titre === v.titre); if (o && o.pourquoi) add('Choix du visuel : ' + v.titre, o.pourquoi); });
notes.forEach(n => add('Contrôle automatique', n));
if (!analyse.length) add('Résumé', 'Analyse indisponible');

// --- 7. Modèle sémantique (TMDL) ---
const q = s => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s) ? s : "'" + String(s).replace(/'/g, "''") + "'";
const mStr = s => '"' + s.replace(/"/g, '""') + '"';
const DT = { number: 'double', date: 'dateTime', text: 'string' };
const MT = { number: 'type number', date: 'type date', text: 'type text' };
function tableTmdl(name, cols, data, meas = []) {
  let t = `table ${q(name)}\n\tlineageTag: ${uuid()}\n\n`;
  for (const m of meas) t += `\tmeasure ${q(m.name)} = ${m.dax}\n\t\tformatString: ${m.format}\n\t\tlineageTag: ${uuid()}\n\n`;
  for (const c of cols) {
    t += `\tcolumn ${q(c.name)}\n\t\tdataType: ${DT[c.type]}\n`;
    if (c.type === 'date') t += `\t\tformatString: Short Date\n`;
    t += `\t\tlineageTag: ${uuid()}\n\t\tsummarizeBy: ${c.type === 'number' && !c.noSum ? 'sum' : 'none'}\n\t\tsourceColumn: ${c.name}\n\n\t\tannotation SummarizationSetBy = Automatic\n\n`;
    if (c.type === 'date') t += `\t\tannotation UnderlyingDateTimeDataType = Date\n\n`;
  }
  t += `\tpartition ${q(name)} = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n`
    + `\t\t\t\t    Source = Table.FromRows(Json.Document(${mStr(JSON.stringify(data))}), type table [${cols.map(c => `#"${c.name}" = any`).join(', ')}]),\n`
    + `\t\t\t\t    Typed = Table.TransformColumnTypes(Source, {${cols.map(c => `{"${c.name}", ${MT[c.type]}}`).join(', ')}}, "en-US")\n`
    + `\t\t\t\tin\n\t\t\t\t    Typed\n\n\tannotation PBI_ResultType = Table\n\n`;
  return t;
}

// --- 8. Fichiers du projet ---
const files = {};
const put = (p, o) => { files[p] = typeof o === 'string' ? o : JSON.stringify(o, null, 2); };
const R = `${NOM}.Report`, S = `${NOM}.SemanticModel`, P = `${R}/definition/pages`;
const p1 = hex(20), p2 = hex(20), p3 = hex(20);
const pageJson = (name, displayName) => ({ $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json', name, displayName, displayOption: 'FitToPage', height: H, width: W });
put(`${P}/${p1}/page.json`, pageJson(p1, String(plan.titre_rapport || 'Tableau de bord').slice(0, 60)));
layout(visuels).forEach(([v, pos], z) => { const vj = visualJson(v, pos, z); put(`${P}/${p1}/visuals/${vj.name}/visual.json`, vj.json); });
put(`${P}/${p2}/page.json`, pageJson(p2, 'Analyse IA'));
const va = visualJson({ type: 'table', titre: 'Analyse rédigée par Gemini', colonnes: ['Ordre', 'Type', 'Detail'].map(c => ({ kind: 'col', table: 'Analyse_IA', col: c })) }, { x: M, y: M, width: W - 2 * M, height: H - 2 * M }, 0);
put(`${P}/${p2}/visuals/${va.name}/visual.json`, va.json);
put(`${P}/${p3}/page.json`, pageJson(p3, 'Qualité des données'));
const vq = visualJson({ type: 'table', titre: 'Contrôles automatiques de qualité', colonnes: ['Table', 'Controle', 'Colonne', 'Nombre', 'Gravite', 'Signification', 'Detail'].map(c => ({ kind: 'col', table: 'Qualite_Donnees', col: c })) }, { x: M, y: M, width: W - 2 * M, height: H - 2 * M }, 0);
put(`${P}/${p3}/visuals/${vq.name}/visual.json`, vq.json);
put(`${P}/pages.json`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json', pageOrder: [p1, p2, p3], activePageName: p1 });
put(`${R}/definition/version.json`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/versionMetadata/1.0.0/schema.json', version: '2.0.0' });
put(`${R}/definition/report.json`, {
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/report/3.3.0/schema.json',
  themeCollection: { baseTheme: { name: THEME_NAME, reportVersionAtImport: { visual: '2.12.0', report: '3.4.0', page: '2.3.1' }, type: 'SharedResources' }, customTheme: { name: 'Theme_IA.json', reportVersionAtImport: { visual: '2.12.0', report: '3.4.0', page: '2.3.1' }, type: 'RegisteredResources' } },
  objects: { outspacePane: [{ properties: { expanded: { expr: { Literal: { Value: 'false' } } } } }] },
  resourcePackages: [{ name: 'SharedResources', type: 'SharedResources', items: [{ name: THEME_NAME, path: `BaseThemes/${THEME_NAME}.json`, type: 'BaseTheme' }] }, { name: 'RegisteredResources', type: 'RegisteredResources', items: [{ name: 'Theme_IA.json', path: 'Theme_IA.json', type: 'CustomTheme' }] }],
  settings: { useStylableVisualContainerHeader: true, exportDataMode: 'AllowSummarized', defaultDrillFilterOtherVisuals: true, allowChangeFilterTypes: true, useEnhancedTooltips: true, useDefaultAggregateDisplayName: true }
});
put(`${R}/StaticResources/SharedResources/BaseThemes/${THEME_NAME}.json`, THEME);
// Thème personnalisé : bleu marine / bleu ciel
put(`${R}/StaticResources/RegisteredResources/Theme_IA.json`, JSON.stringify({ name: 'Theme IA', dataColors: (ctx.theme && ctx.theme.palette) || ['#1F3864', '#5B9BD5', '#2E75B6', '#9DC3E6', '#203864', '#BDD7EE', '#4472C4', '#8EA9DB', '#002060', '#DEEBF7'], foreground: '#262626', tableAccent: (ctx.theme && ctx.theme.principale) || '#1F3864' }));
put(`${R}/definition.pbir`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json', version: '4.0', datasetReference: { byPath: { path: `../${S}` } } });
put(`${R}/.platform`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'Report', displayName: NOM }, config: { version: '2.0', logicalId: uuid() } });
put(`${S}/.platform`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'SemanticModel', displayName: NOM }, config: { version: '2.0', logicalId: uuid() } });
put(`${S}/definition.pbism`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json', version: '4.2', settings: {} });
put(`${S}/definition/database.tmdl`, 'database\n\tcompatibilityLevel: 1606\n\n');
const allTables = [...tables.map(t => t.name), 'Analyse_IA', 'Qualite_Donnees'];
put(`${S}/definition/model.tmdl`, `model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: fr-FR\n\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\nannotation __PBI_TimeIntelligenceEnabled = 0\n\nannotation PBI_QueryOrder = ${JSON.stringify(allTables)}\n\nannotation PBI_ProTooling = ["DevMode"]\n\n${allTables.map(t => `ref table ${q(t)}`).join('\n')}\n\nref cultureInfo en-US\n\n`);
put(`${S}/definition/cultures/en-US.tmdl`, 'cultureInfo en-US\n\n');
if (relations.length) put(`${S}/definition/relationships.tmdl`, relations.map(r => `relationship ${uuid()}\n\tfromColumn: ${q(r.from)}.${q(r.fromCol)}\n\ttoColumn: ${q(r.to)}.${q(r.toCol)}\n\n`).join(''));
tables.forEach((t, i) => put(`${S}/definition/tables/${t.name}.tmdl`, tableTmdl(t.name, t.columns, t.rows, measures.filter(m => m.table === t.name))));
const qRows = (src.qualite || []).length ? src.qualite.map(x => [x.table, x.controle, x.colonne, x.nombre, x.part_pct, x.gravite, x.detail, x.signification]) : [['(toutes)', 'Aucune anomalie détectée', '', 0, 0, '', 'Les contrôles automatiques n\'ont rien relevé', '']];
put(`${S}/definition/tables/Qualite_Donnees.tmdl`, tableTmdl('Qualite_Donnees', [{ name: 'Table', type: 'text' }, { name: 'Controle', type: 'text' }, { name: 'Colonne', type: 'text' }, { name: 'Nombre', type: 'number', noSum: true }, { name: 'Part_pct', type: 'number', noSum: true }, { name: 'Gravite', type: 'text' }, { name: 'Detail', type: 'text' }, { name: 'Signification', type: 'text' }], qRows));
put(`${S}/definition/tables/Analyse_IA.tmdl`, tableTmdl('Analyse_IA', [{ name: 'Ordre', type: 'number', noSum: true }, { name: 'Type', type: 'text' }, { name: 'Detail', type: 'text' }], analyse));
put(`${NOM}.pbip`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json', version: '1.0', artifacts: [{ report: { path: R } }], settings: { enableAutoRecovery: true } });

// --- 9. Sortie ---
const binary = {};
Object.entries(files).forEach(([path, content], i) => { binary['f' + i] = { data: Buffer.from(content, 'utf8').toString('base64'), mimeType: 'application/octet-stream', fileName: path }; });
return [{ json: { facts, promptRedaction, titre: plan.titre_rapport, tables: tables.map(t => `${t.name} (${t.rows.length} lignes)`), liens: relations.map(r => `${r.from}.${r.fromCol} -> ${r.to}.${r.toCol}`), mesures: measures.map(m => `${m.name} = ${m.dax}`), visuels: visuels.map(v => `${v.type} : ${v.titre}`), controles: notes, fichiers: Object.keys(binary).join(',') }, binary }];
