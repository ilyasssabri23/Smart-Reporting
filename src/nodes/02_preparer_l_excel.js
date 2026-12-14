// ===== Préparer l'Excel + valider la charte graphique proposée par Gemini =====
const trig = $('Formulaire de dépôt Excel').first();
const f = trig.json || {};
const ch = $('Préparer la charte').first().json;

// --- Charte proposée par Gemini (avec garde-fous de lisibilité) ---
const parts = ($input.first().json.candidates?.[0]?.content?.parts) || [];
let t = {};
try { t = JSON.parse(parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim()); } catch (e) { t = {}; }
// Lecture tolérante : Gemini peut imbriquer ou renommer les clés
const flat = {};
(function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.entries(o).forEach(([k, v]) => walk(v, p ? p + '.' + k : k)); else flat[p] = o; })(t, '');
const find = (...res) => { for (const re of res) { const k = Object.keys(flat).find(k => re.test(k) && flat[k] !== null && flat[k] !== '' && flat[k] !== undefined); if (k) return flat[k]; } return null; };
const str = v => (typeof v === 'string' ? v : (v === null || v === undefined ? '' : (Array.isArray(v) ? v.join(', ') : ''))).trim();
const hex = c => { const m = String(c || '').trim().match(/^#?([0-9a-f]{6})$/i); return m ? '#' + m[1].toUpperCase() : null; };
const rgbOf = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = c => { const [r, g, b] = rgbOf(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const mix = (c, w, k) => toHex(rgbOf(c).map((v, i) => v + (rgbOf(w)[i] - v) * k));
const darken = (c, k) => mix(c, '#000000', k), lighten = (c, k) => mix(c, '#FFFFFF', k);
const darkUntil = (c, max) => { let x = c, i = 0; while (lum(x) > max && i++ < 20) x = darken(x, 0.12); return x; };
let p1 = hex(find(/principale|primary|main/i)) || '#1F3864';
let p2 = hex(find(/secondaire|secondary/i)) || '#2E75B6';
let p3 = hex(find(/accent/i)) || '#5B9BD5';
let p4 = hex(find(/fond|background|clair|light/i));
p1 = darkUntil(p1, 0.12); p2 = darkUntil(p2, 0.30); p3 = darkUntil(p3, 0.55);
if (!p4 || lum(p4) < 0.80) p4 = lighten(p2, 0.88);
const FONTS = ['Calibri', 'Arial', 'Segoe UI', 'Georgia', 'Garamond', 'Times New Roman'];
const pol = str(find(/police|font/i)); const couv = str(find(/couverture|cover/i)).toLowerCase(); const tit = str(find(/style_titres|titres|heading/i)).toLowerCase();
const bool = (re, d) => { const v = find(re); if (v === null) return d; return v === true || /^(oui|true|yes|1)$/i.test(String(v)); };
let zone = find(/zone_logo|logo_zone|bbox|box/i);
zone = Array.isArray(zone) && zone.length === 4 && zone.every(n => typeof n === 'number' && n >= 0 && n <= 1000) && zone[2] > zone[0] && zone[3] > zone[1] ? zone : null;
const theme = {
  entreprise: (typeof ch.entreprise === 'string' && !/object Object/.test(ch.entreprise) ? ch.entreprise : '') || str(find(/^entreprise$|entreprise\.nom|company|nom_entreprise/i)).slice(0, 60),
  secteur: str(find(/secteur|sector|industr/i)).slice(0, 80),
  principale: p1, secondaire: p2, accent: p3, fond: p4,
  palette: [p1, p2, p3, lighten(p1, 0.35), lighten(p2, 0.45), darken(p3, 0.25), lighten(p3, 0.4), lighten(p1, 0.6), darken(p2, 0.3), lighten(p2, 0.7)],
  police: FONTS.find(f => f.toLowerCase() === pol.toLowerCase()) || 'Calibri',
  couverture: ['creatif', 'bandeau', 'lateral', 'minimal'].find(x => couv.includes(x)) || 'bandeau',
  titres: tit.includes('bandeau') ? 'bandeau' : 'souligne',
  cartes: bool(/cartes|cards|kpi/i, true),
  numeros: /simple/i.test(str(find(/numero|number/i))) ? 'simples' : 'grands',
  sommaire: bool(/sommaire|toc|table_des/i, true),
  justification: str(find(/justification|raison/i)),
  logo_zone: zone,
  logo: ch.logo || null,
  logo_note: ch.logoNote || ''
};
// --- Excel : un .xlsx est une archive ZIP, on le présente comme tel pour le décompresser ---
const b = { ...trig.binary.data };
if (!/\.xlsx$/i.test(b.fileName || '')) throw new Error('Merci de déposer un fichier .xlsx');
const nomOrigine = String(b.fileName).replace(/\.[^.]+$/, '');
b.fileExtension = 'zip'; b.mimeType = 'application/zip'; b.fileName = nomOrigine + '.zip';
return [{ json: {
  nomOrigine,
  objectif: f['Objectif'] || "Vue d'ensemble",
  question: String(f['Votre question (facultatif)'] || '').trim(),
  destinataire: f['Destinataire'] || 'Manager',
  confidentiel: String(f['Données confidentielles'] || 'Non').startsWith('Oui'),
  email: String(f['E-mail de réception'] || '').trim(),
  theme
}, binary: { data: b } }];
