// Adapte l'envoi de l'interface au format attendu par le reste du workflow (mêmes noms que l'ancien formulaire)
const it = $input.first();
const body = it.json.body || {};
const bin = it.binary || {};
let excel = null, logo = null, ref = null;
for (const b of Object.values(bin)) {
  const n = String(b.fileName || '').toLowerCase(), m = String(b.mimeType || '');
  if (!excel && (n.endsWith('.xlsx') || /spreadsheet/.test(m))) excel = b;
  else if (!logo && /^image\//.test(m)) logo = b;
  else if (!ref && (n.endsWith('.pdf') || m === 'application/pdf')) ref = b;
}
if (!excel) throw new Error('Aucun fichier Excel (.xlsx) reçu.');
const binary = { data: excel };
if (logo) binary.logo = logo;
if (ref) binary.reference = ref;
return [{ json: {
  'Objectif': body.objectif || "Vue d'ensemble",
  'Votre question (facultatif)': body.question || '',
  'Destinataire': body.destinataire || 'Manager',
  'Données confidentielles': body.confidentiel === 'oui' ? "Oui (anonymiser ce qui est envoyé à l'IA)" : 'Non',
  'E-mail de réception': '',
  _perso: { entreprise: body.entreprise || '', style: body.style || 'Laisser Gemini choisir', consignes: body.consignes || '' }
}, binary }];