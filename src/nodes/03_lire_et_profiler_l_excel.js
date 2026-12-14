// ===== Lire toutes les feuilles de l'Excel, détecter les liens et préparer la demande à Gemini =====
// Entrée : le contenu décompressé du .xlsx (un .xlsx est une archive de fichiers XML)

// --- 1. Récupérer les fichiers XML utiles ---
const item = $input.first();
const files = {};
for (const key of Object.keys(item.binary || {})) {
  const b = item.binary[key];
  const name = String(b.fileName || key).split('/').pop();
  const buf = await this.helpers.getBinaryDataBuffer(0, key);
  files[name] = buf.toString('utf8');
}
if (!files['workbook.xml']) throw new Error("Fichier illisible : ce n'est pas un .xlsx valide.");

// --- 2. Petits outils XML ---
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
const attrs = s => { const o = {}; s.replace(/([\w:]+)="([^"]*)"/g, (_, k, v) => { o[k] = dec(v); }); return o; };
const textOf = s => (s.match(/<t\b[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => dec(t.replace(/<t\b[^>]*>|<\/t>/g, ''))).join('');

// Textes partagés
const shared = (files['sharedStrings.xml'] || '').match(/<si>[\s\S]*?<\/si>/g)?.map(si => textOf(si.replace(/<rPh\b[\s\S]*?<\/rPh>/g, ''))) || [];

// Formats de date (styles)
const styles = files['styles.xml'] || '';
const customFmt = {};
(styles.match(/<numFmt\b[^>]*\/>/g) || []).forEach(n => { const a = attrs(n); customFmt[a.numFmtId] = a.formatCode; });
const isDateFmt = id => {
  id = +id;
  if ((id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58)) return true;
  const code = customFmt[id];
  if (!code) return false;
  const c = code.replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/\\./g, '');
  return /[dmyhs]/i.test(c) && !/^[#0.,\s%]+$/.test(c);
};
const xfBlock = (styles.match(/<cellXfs\b[\s\S]*?<\/cellXfs>/) || [''])[0];
const dateStyle = (xfBlock.match(/<xf\b[^>]*>/g) || []).map(x => isDateFmt(attrs(x).numFmtId || 0));

// Feuilles (dans l'ordre du classeur, feuilles masquées ignorées)
const rels = {};
(files['workbook.xml.rels'] || '').replace(/<Relationship\b[^>]*>/g, r => { const a = attrs(r); rels[a.Id] = String(a.Target).split('/').pop(); });
const sheets = (files['workbook.xml'].match(/<sheet\b[^>]*>/g) || []).map(attrs)
  .filter(a => a.state !== 'hidden' && a.state !== 'veryHidden')
  .map(a => ({ name: a.name, file: rels[a['r:id']] }))
  .filter(s => s.file && files[s.file]);

const colIndex = ref => { const l = ref.replace(/\d+/g, ''); let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
const serialToISO = n => new Date(Math.round((n - 25569) * 86400000)).toISOString().slice(0, 10);

function readSheet(xml) {
  const out = [];
  for (const row of (xml.match(/<row\b[\s\S]*?<\/row>|<row\b[^>]*\/>/g) || [])) {
    const vals = [];
    const re = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let m;
    while ((m = re.exec(row))) {
      const a = attrs(m[1]), body = m[2] || '';
      const v = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      let val = null;
      if (a.t === 's') val = v !== undefined ? shared[+v] : null;
      else if (a.t === 'inlineStr') val = textOf(body);
      else if (a.t === 'str') val = v !== undefined ? dec(v) : null;
      else if (a.t === 'b') val = v === '1';
      else if (a.t === 'e') val = null;
      else if (v !== undefined) { const n = Number(v); val = dateStyle[+(a.s || 0)] ? serialToISO(n) : n; }
      vals[a.r ? colIndex(a.r) : vals.length] = val;
    }
    out.push(vals);
  }
  return out;
}

// --- 3. Chaque feuille devient une table ---
const isEmpty = v => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
const ISO = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+Z?)?$/;
const FR = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const DATE_HEADER = /date|jour|day|mois|month|periode|période|echeance|échéance|semaine|week/i;
const toNum = v => { if (typeof v === 'number') return v; const s = String(v).replace(/[\s €$%]/g, '').replace(',', '.'); return s !== '' && !isNaN(Number(s)) ? Number(s) : NaN; };
const toISO = v => { if (typeof v === 'number') return serialToISO(v); const s = String(v).trim(); if (ISO.test(s)) return s.slice(0, 10); const m = s.match(FR); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
const makeCleaner = (reserved = []) => {
  const used = new Set(reserved.map(r => r.toLowerCase()));
  return s => {
    let n = String(s).replace(/€/g, ' EUR ').replace(/%/g, ' pct ').replace(/\$/g, ' USD ')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
    if (!n) n = 'Colonne';
    if (/^\d/.test(n)) n = 'C_' + n;
    let base = n, k = 2;
    while (used.has(n.toLowerCase())) n = base + '_' + (k++);
    used.add(n.toLowerCase());
    return n;
  };
};
const cleanTable = makeCleaner(['Analyse_IA']);
const MAX_ROWS = 20000;
let budget = MAX_ROWS;
const tables = [];
for (const sh of sheets) {
  const grid = readSheet(files[sh.file]).filter(r => r.some(v => !isEmpty(v)));
  if (grid.length < 2 || budget <= 0) continue;
  const width = Math.max(...grid.map(r => r.length));
  const header = grid[0];
  const body = grid.slice(1, 1 + budget);
  budget -= body.length;
  const cleanCol = makeCleaner();
  const columns = [];
  for (let j = 0; j < width; j++) {
    const vals = body.map(r => r[j]).filter(v => !isEmpty(v));
    if (!vals.length) continue;
    const orig = isEmpty(header[j]) ? `Colonne ${j + 1}` : String(header[j]);
    let type = 'text';
    if (vals.every(v => typeof v === 'number')) type = (DATE_HEADER.test(orig) && vals.every(v => v > 20000 && v < 80000)) ? 'date' : 'number';
    else if (vals.every(v => typeof v === 'string' && (ISO.test(v.trim()) || FR.test(v.trim())))) type = 'date';
    else if (vals.every(v => typeof v !== 'boolean' && !isNaN(toNum(v)))) type = 'number';
    columns.push({ name: cleanCol(orig), original: orig, type, j });
  }
  if (!columns.length) continue;
  const rows = body.map(r => columns.map(c => {
    const v = r[c.j];
    if (isEmpty(v)) return null;
    if (c.type === 'number') { const n = toNum(v); return isNaN(n) ? null : n; }
    if (c.type === 'date') return toISO(v);
    return String(v);
  })).filter(r => r.some(v => v !== null));
  tables.push({ name: cleanTable(sh.name), sheet: sh.name, columns: columns.map(({ j, ...c }) => c), rows });
}
if (!tables.length) throw new Error("Aucune feuille exploitable dans l'Excel.");

// --- 4. Détection des liens entre feuilles (ex. Credits.ID_Client -> Clients.ID_Client) ---
const distinctOf = (t, i) => new Set(t.rows.map(r => r[i]).filter(v => v !== null));
const norm = s => s.toLowerCase().replace(/^(id|code|ref|num|no)_|_(id|code|ref|num|no)$/g, '');
const candidates = [];
for (const A of tables) for (const B of tables) {
  if (A === B) continue;
  A.columns.forEach((ca, ia) => B.columns.forEach((cb, ib) => {
    if (ca.type !== cb.type || ca.type === 'date') return;
    const same = ca.name.toLowerCase() === cb.name.toLowerCase() || (norm(ca.name).length >= 3 && norm(ca.name) === norm(cb.name));
    if (!same) return;
    const dB = distinctOf(B, ib), nB = B.rows.filter(r => r[ib] !== null).length;
    if (dB.size < 2 || dB.size !== nB) return; // côté "un" : valeurs uniques
    const dA = distinctOf(A, ia);
    const overlap = [...dA].filter(v => dB.has(v)).length / dA.size;
    if (overlap < 0.8) return;
    const nA = A.rows.filter(r => r[ia] !== null).length;
    if (dA.size === nA && A.rows.length > B.rows.length) return; // garder le sens plusieurs -> un
    candidates.push({ from: A.name, fromCol: ca.name, to: B.name, toCol: cb.name, overlap });
  }));
}
candidates.sort((a, b) => b.overlap - a.overlap);
const parent = Object.fromEntries(tables.map(t => [t.name, t.name]));
const find = x => parent[x] === x ? x : (parent[x] = find(parent[x]));
const relations = [];
for (const c of candidates) {
  const a = find(c.from), b = find(c.to);
  if (a === b) continue; // pas de boucle
  parent[a] = b;
  relations.push({ from: c.from, fromCol: c.fromCol, to: c.to, toCol: c.toCol });
}


// --- 5. Contexte saisi dans le formulaire ---
const ctxIn = $("Préparer l'Excel").first().json;
const contexte = {
  fichier: ctxIn.nomOrigine,
  objectif: ctxIn.objectif || "Vue d'ensemble",
  question: ctxIn.question || '',
  destinataire: ctxIn.destinataire || 'Manager',
  confidentiel: !!ctxIn.confidentiel,
  date: new Date().toISOString().slice(0, 10),
  theme: ctxIn.theme || null
};

// --- 6. Contrôles de qualité des données ---
const qualite = [];
const pct = (a, b) => Math.round(a / b * 1000) / 10;
const MONTANT = /montant|encours|prix|ca_|chiffre|budget|realise|salaire|eur|quantite|cout|revenu|valeur/i;
const TAUX = /pct|taux|ratio|marge|rendement/i;
const ID = /^(id|ref|reference|code|matricule|num)/i;
const today = new Date().toISOString().slice(0, 10);
const SENS = {
  'Lignes en double': 'Une même opération semble saisie deux fois : les totaux sont surestimés.',
  'Identifiant en double': 'Une référence censée être unique apparaît plusieurs fois : risque de double comptage.',
  'Valeurs manquantes': 'Des cellules sont vides : ces lignes sont ignorées dans les calculs de cette colonne.',
  'Valeurs aberrantes': 'Une valeur est très éloignée des autres : erreur de saisie ou opération exceptionnelle à confirmer.',
  'Montants négatifs': 'Un montant est inférieur à zéro : avoir, correction ou erreur de saisie à vérifier.',
  'Taux supérieurs à 100': 'Un pourcentage dépasse 100 : erreur d\'unité probable (5 au lieu de 0,05, ou l\'inverse).',
  'Dates dans le futur': 'Des dates sont postérieures à aujourd\'hui : erreur de saisie ou opérations prévisionnelles.',
  'Dates très anciennes': 'Des dates sont antérieures à 1950 : erreur de saisie probable.',
  'Références orphelines': 'Des lignes renvoient à un élément absent de l\'autre feuille : elles manquent dans les analyses par catégorie.'
};
const suspects = {}; // lignes suspectes par table (pour mesurer l'impact sur les résultats)
const mark = (t, idx) => { suspects[t] = suspects[t] || new Set(); idx.forEach(i => suspects[t].add(i)); };
const addQ = (table, controle, colonne, nb, total, gravite, detail) => qualite.push({ table, controle, colonne, nombre: nb, part_pct: total ? pct(nb, total) : null, gravite, detail, signification: SENS[controle] || '' });
for (const t of tables) {
  const n = t.rows.length;
  const seen = new Set(), dupIdx = [];
  t.rows.forEach((r, i) => { const k = JSON.stringify(r); if (seen.has(k)) dupIdx.push(i); else seen.add(k); });
  const dup = dupIdx.length; mark(t.name, dupIdx);
  if (dup) addQ(t.name, 'Lignes en double', '(toutes)', dup, n, dup / n > 0.05 ? 'Élevée' : 'Moyenne', `${dup} ligne(s) strictement identique(s)`);
  t.columns.forEach((c, i) => {
    const vals = t.rows.map(r => r[i]);
    const miss = vals.filter(v => v === null).length;
    if (miss) addQ(t.name, 'Valeurs manquantes', c.name, miss, n, miss / n > 0.2 ? 'Élevée' : (miss / n > 0.05 ? 'Moyenne' : 'Faible'), `${miss} cellule(s) vide(s)`);
    const v = vals.filter(x => x !== null);
    if (i === 0 && ID.test(c.name) && new Set(v).size < v.length) addQ(t.name, 'Identifiant en double', c.name, v.length - new Set(v).size, n, 'Élevée', 'Un identifiant devrait être unique');
    if (c.type === 'number' && v.length >= 8) {
      const s = [...v].sort((a, b) => a - b), qa = s[Math.floor(s.length * 0.25)], qb = s[Math.floor(s.length * 0.75)], iqr = qb - qa;
      const outIdx = iqr > 0 ? vals.map((x, k) => x !== null && (x < qa - 3 * iqr || x > qb + 3 * iqr) ? k : -1).filter(k => k >= 0) : [];
      const out = outIdx.length; mark(t.name, outIdx);
      if (out) addQ(t.name, 'Valeurs aberrantes', c.name, out, n, 'Moyenne', `Hors de la plage habituelle [${Math.round(qa - 3 * iqr)} ; ${Math.round(qb + 3 * iqr)}]`);
      if (MONTANT.test(c.name) && !TAUX.test(c.name)) { const negIdx = vals.map((x, k) => x !== null && x < 0 ? k : -1).filter(k => k >= 0), neg = negIdx.length; if (neg && neg < v.length * 0.5) mark(t.name, negIdx); if (neg && neg < v.length * 0.5) addQ(t.name, 'Montants négatifs', c.name, neg, n, 'Moyenne', 'À vérifier : avoirs, corrections ou erreurs de saisie ?'); }
      if (TAUX.test(c.name) && !/EUR|USD|montant|amount|valeur/i.test(c.name)) { const big = v.filter(x => Math.abs(x) > 100).length; if (big) addQ(t.name, 'Taux supérieurs à 100', c.name, big, n, 'Moyenne', 'Un taux ou pourcentage dépasse 100'); }
    }
    if (c.type === 'date') {
      const fut = v.filter(x => x > today).length, old = v.filter(x => x < '1950-01-01').length;
      if (fut) addQ(t.name, 'Dates dans le futur', c.name, fut, n, 'Faible', 'Postérieures à la date du jour');
      if (old) addQ(t.name, 'Dates très anciennes', c.name, old, n, 'Moyenne', 'Antérieures à 1950 : erreur de saisie probable');
    }
  });
}
for (const r of relations) {
  const A = tables.find(t => t.name === r.from), B = tables.find(t => t.name === r.to);
  const ia = A.columns.findIndex(c => c.name === r.fromCol), ib = B.columns.findIndex(c => c.name === r.toCol);
  const keys = new Set(B.rows.map(x => x[ib]));
  const orphIdx = A.rows.map((x, k) => x[ia] !== null && !keys.has(x[ia]) ? k : -1).filter(k => k >= 0);
  const orph = orphIdx.length; mark(r.from, orphIdx);
  if (orph) addQ(r.from, 'Références orphelines', r.fromCol, orph, A.rows.length, 'Élevée', `Valeur absente de ${r.to}[${r.toCol}]`);
}

// --- 7. Profil envoyé à Gemini (anonymisé si demandé) ---
const r2 = x => Math.round(x * 100) / 100;
const profilTables = tables.map(t => ({
  table: t.name, feuille: contexte.confidentiel ? undefined : t.sheet, lignes: t.rows.length,
  colonnes: t.columns.map((c, i) => {
    const v = t.rows.map(r => r[i]).filter(x => x !== null);
    const d = [...new Set(v)];
    const p = { colonne: c.name, type: c.type, valeurs_distinctes: d.length };
    if (!contexte.confidentiel) p.nom_original = c.original;
    if (c.type === 'number' && v.length) { const s = v.reduce((a, b) => a + b, 0); Object.assign(p, { min: Math.min(...v), max: Math.max(...v), moyenne: r2(s / v.length), somme: r2(s) }); }
    else if (c.type === 'date' && v.length) { const so = [...v].sort(); Object.assign(p, { premiere_date: so[0], derniere_date: so[so.length - 1] }); }
    else if (!contexte.confidentiel || d.length <= 30) p.exemples = d.slice(0, 8); // en mode confidentiel : seulement les catégories, jamais les identifiants ou noms
    return p;
  }),
  exemples_lignes: contexte.confidentiel ? undefined : t.rows.slice(0, 3)
}));
const regroupements = [];
for (const t of tables) {
  const nums = t.columns.map((c, i) => c.type === 'number' ? i : -1).filter(i => i >= 0).slice(0, 2);
  const cats = t.columns.map((c, i) => c.type === 'text' && distinctOf(t, i).size <= 30 ? i : -1).filter(i => i >= 0).slice(0, 3);
  for (const ci of cats) for (const ni of nums) {
    const agg = {};
    t.rows.forEach(r => { if (r[ci] !== null && r[ni] !== null) agg[r[ci]] = (agg[r[ci]] || 0) + r[ni]; });
    regroupements.push({ somme_de: `${t.name}[${t.columns[ni].name}]`, par: `${t.name}[${t.columns[ci].name}]`, valeurs: Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, r2(v)]) });
  }
}

const prompt = `Tu es analyste de données senior et expert Power BI / DAX. Voici un fichier Excel transformé en modèle de données. Les chiffres sont exacts, ne les recalcule pas.

CONTEXTE DE LA DEMANDE :
- Objectif : ${contexte.objectif}
- Question précise de l'utilisateur : ${contexte.question || '(aucune)'}
- Destinataire du rapport : ${contexte.destinataire}
Adapte le choix des indicateurs, des graphiques et le ton à ce contexte. Si une question précise est posée, CHAQUE partie de la question doit avoir au moins un indicateur ou un graphique qui y répond (ex. « quelles filiales et quelles gammes » = un graphique par filiale ET un graphique par gamme).

TABLES : ${JSON.stringify(profilTables)}
RELATIONS (plusieurs -> un ; les filtres vont de la table "to" vers la table "from") : ${JSON.stringify(relations)}
REGROUPEMENTS : ${JSON.stringify(regroupements.slice(0, 15))}
CONTRÔLES QUALITÉ : ${JSON.stringify(qualite.slice(0, 20))}

Ta mission :
1. Identifier le type de données.
2. Créer de 2 à 8 MESURES (indicateurs métier : taux, ratios, écarts, moyennes pondérées, parts, pertes attendues...). Pour chaque mesure, fournir le DAX ET un "calcul" structuré équivalent (pour recalculer le chiffre hors de Power BI).
3. Choisir les VISUELS utiles, en utilisant de préférence tes mesures : 3 à 7 pour un fichier simple, jusqu'à 14 (cartes comprises) si les données ont plusieurs feuilles et beaucoup de dimensions (entités, produits, canaux, périodes...). Chaque visuel doit apporter une information différente : pas de doublon.
4. Rédiger une première analyse en français.

Règles DAX (strictes) :
- Colonne : Table[Colonne] avec les noms exacts. Mesure : [Nom de la mesure].
- Fonctions autorisées uniquement : SUM, AVERAGE, MIN, MAX, COUNT, COUNTROWS, DISTINCTCOUNT, DIVIDE, CALCULATE, FILTER, ALL, ALLSELECTED, SUMX, AVERAGEX, MAXX, MINX, IF, AND, OR, NOT, ABS, ROUND, RELATED, BLANK, SELECTEDVALUE.
- Une seule ligne, pas de VAR. Textes entre guillemets doubles. RELATED seulement dans SUMX/AVERAGEX sur la table "from" d'une relation.
- format : "pct" (ratio entre 0 et 1), "euro" (montant en euros), "entier" ou "nombre".

Format du "calcul" (même résultat que le DAX) :
- {"type":"agg","fn":"sum|avg|count|min|max|distinctcount|sumproduct","col":"Table[Colonne]","col2":"Table[Colonne] (seulement pour sumproduct = somme de col*col2)","filtres":[{"col":"Table[Colonne]","op":"=|<>|>|<|>=|<=","val":"valeur"}],"facteur":1}
- {"type":"ratio","num":{agg},"den":{agg},"facteur":1}
- {"type":"diff","a":{agg},"b":{agg}} pour une différence a - b (ex. écart réalisé - budget).
- Toutes les colonnes doivent venir de la table de la mesure ou d'une table "to" reliée. "facteur" multiplie le résultat (ex. 0.45 pour une LGD, 0.01 pour convertir des %).

Règles des visuels :
- Champs écrits Table[Colonne] ; y peut être [Nom de mesure] (agregation alors ignorée).
- "line" : x = date. "column"/"bar" : x = colonne text. "waterfall" (cascade) : x = colonne text, y = un écart ou une variation (positive ou négative), pour expliquer comment se décompose un écart total. "donut" : x text avec 8 valeurs maximum. "card" : y seul. "table" : tableau récapitulatif, colonnes = 1 ou 2 colonnes texte Table[Colonne] (ex. entité) + 2 à 4 [Mesure] (ex. CA, marge, écart). Un tableau sans aucun chiffre est interdit.
- Titre de chaque visuel = le message à retenir pour le lecteur, sans aucun chiffre (ex. « Les charges Marketing concentrent le dépassement budgétaire » plutôt que « Écart par département »).
- legende facultative (text, 10 valeurs maximum). agregation pour une colonne : sum, avg, count, min, max.
- Un axe x d'une autre table que y doit être du côté "to" d'une relation.

Mise en forme conditionnelle : indique dans "ecarts_favorables" si un écart positif est bon ("positifs" : revenus, marges, résultats) ou mauvais ("negatifs" : coûts, dépenses, pertes, défauts). Les écarts favorables seront en vert, les défavorables en rouge.

Réponds UNIQUEMENT en JSON :
{"type_donnees":"...","titre_rapport":"...","ecarts_favorables":"positifs|negatifs","mesures":[{"nom":"...","table":"...","dax":"...","calcul":{...},"format":"pct|euro|entier|nombre","description":"..."}],"visuels":[{"type":"...","titre":"...","x":"Table[Colonne]","y":"[Mesure] ou Table[Colonne]","agregation":"sum","legende":null,"colonnes":null,"pourquoi":"..."}],"resume":"3 phrases maximum","points_cles":["..."],"risques_ou_alertes":["..."],"recommandations":["..."]}`;

const suspectes = Object.fromEntries(Object.entries(suspects).map(([k, v]) => [k, [...v]]));
return [{ json: { tables, relations, qualite, suspectes, contexte, prompt } }];
