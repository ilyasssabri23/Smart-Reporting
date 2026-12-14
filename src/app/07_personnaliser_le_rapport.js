// Options de personnalisation (logo, rapport de référence, nom, style, consignes)
const it = $input.first();
const p = it.json._perso || {};
const binary = {};
if (it.binary && it.binary.logo) binary.logo = it.binary.logo;
if (it.binary && it.binary.reference) binary.reference = it.binary.reference;
return [{ json: {
  "Nom de l'entreprise (facultatif)": p.entreprise || '',
  'Style du rapport': p.style || 'Laisser Gemini choisir',
  'Consignes de mise en page (facultatif)': p.consignes || ''
}, binary }];