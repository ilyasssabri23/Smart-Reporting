// ===== Préparer la charte graphique : logo + consignes envoyés à Gemini =====
const page = $input.first();
const pj = page.json || {};
let logo = null, ref = null, logoNote = '';
for (const k of Object.keys(page.binary || {})) {
  const b = page.binary[k];
  const isImg = /image\/(png|jpe?g)/i.test(b.mimeType || '') || /\.(png|jpe?g)$/i.test(b.fileName || '');
  const isOtherImg = !isImg && (/^image\//i.test(b.mimeType || '') || /\.(webp|svg|gif|bmp|ico|avif)$/i.test(b.fileName || ''));
  if (isOtherImg && !logo) { logoNote = `Logo « ${b.fileName || 'image'} » non utilisé : format non pris en charge (utilisez un PNG ou un JPG).`; continue; }
  const isPdf = /pdf/i.test(b.mimeType || '') || /\.pdf$/i.test(b.fileName || '');
  if (isImg && !logo) { const buf = await this.helpers.getBinaryDataBuffer(0, k);
    // Vrai format du fichier (signature), indépendamment de son extension : un « .png » téléchargé sur un site est souvent du WebP
    const sig = buf.slice(0, 12), realPng = sig[0] === 0x89 && sig[1] === 0x50, realJpg = sig[0] === 0xFF && sig[1] === 0xD8;
    if (!realPng && !realJpg) { const fmt = sig.slice(0, 4).toString() === 'RIFF' && sig.slice(8, 12).toString() === 'WEBP' ? 'WebP' : 'inconnu'; logoNote = `Logo « ${b.fileName || 'image'} » non utilisé : le fichier porte l'extension ${String(b.fileName || '').split('.').pop()} mais son vrai format est ${fmt}. Enregistrez-le en PNG ou JPG (par exemple avec Paint : Fichier > Enregistrer sous > PNG).`; continue; }
    if (buf.length > 10000000) { logoNote = `Logo « ${b.fileName || 'image'} » non utilisé : fichier trop lourd (${(buf.length / 1e6).toFixed(1)} Mo, maximum 10 Mo).`; continue; } logo = { mime: realPng ? 'image/png' : 'image/jpeg', data: buf.toString('base64') }; }
  else if (isPdf && !ref) { const buf = await this.helpers.getBinaryDataBuffer(0, k); if (buf.length <= 8000000) ref = { mime: 'application/pdf', data: buf.toString('base64') }; }
}
// Seulement les champs texte : le champ fichier « Logo de l'entreprise » contient un objet, pas un nom
const pick = re => { const k = Object.keys(pj).find(x => re.test(x) && (typeof pj[x] === 'string' || typeof pj[x] === 'number')); return k ? String(pj[k]).trim() : ''; };
const entreprise = pick(/nom.*entreprise|entreprise/i);
const consignes = pick(/consigne/i);
const style = pick(/style/i) || 'Laisser Gemini choisir';

const prompt = `Tu es directeur artistique senior, spécialisé dans les rapports financiers et de gestion des risques de grandes entreprises. Définis la charte graphique et la mise en page d'un rapport d'analyse professionnel (Word, PDF et Power BI).

Entreprise : ${entreprise || '(non précisée : déduis-la du logo si possible)'}
Style souhaité : ${style}
Consignes de l'utilisateur : ${consignes || '(aucune)'}

Démarche attendue :
1. Identifie l'entreprise et son SECTEUR (banque, industrie, conseil, luxe, technologie, santé, énergie...) à partir du nom, du logo et des consignes, et adapte le design à l'image attendue dans ce secteur (ex. banque/assurance : sobre et rassurant ; industrie : solide et net ; conseil : élégant et aéré ; technologie : moderne et contrasté ; luxe : raffiné, police à empattements).
${logo ? "2. Le LOGO est joint (1re pièce jointe) : extrais ses couleurs exactes et construis la charte autour de lui. Donne aussi la zone du dessin du logo dans l'image (sans les marges blanches) au format [ymin, xmin, ymax, xmax] en millièmes (0 à 1000)." : "2. Aucun logo n'est fourni : propose une charte élégante adaptée au secteur et au style souhaité."}
${ref ? `3. Un RAPPORT DE RÉFÉRENCE est joint (${logo ? '2e' : '1re'} pièce jointe, PDF) : analyse sa mise en page (type de couverture, couleurs, style des titres, présence de cartes de chiffres clés, sommaire, numérotation des sections, densité) et reproduis son style au plus près avec les options disponibles. Les couleurs du logo restent prioritaires sur celles du rapport de référence.` : ''}
4. Respecte les consignes de l'utilisateur quand elles sont compatibles avec la lisibilité.

Contraintes (obligatoires) :
- couleur_principale : couleur FONCÉE et institutionnelle (couverture, titres, en-têtes de tableaux ; du texte blanc doit y être lisible).
- couleur_secondaire : lisible sur fond blanc (sous-titres, 2e couleur des graphiques).
- couleur_accent : couleur d'appel pour les mises en évidence (filets, numéros de section).
- couleur_fond_clair : très claire (encadrés, cartes de chiffres clés).
- police parmi : Calibri, Arial, Segoe UI, Georgia, Garamond, Times New Roman.
- style_couverture parmi : "creatif" (bloc coloré en diagonale, motif graphique, chiffres clés en couverture : le plus impactant), "bandeau" (grand bandeau coloré), "lateral" (bande verticale élégante), "minimal" (fond blanc épuré).
- style_titres parmi : "souligne" ou "bandeau".
- numeros_sections : "grands" (grand numéro 01, 02... coloré) ou "simples".
- cartes_chiffres : true pour afficher les chiffres clés dans des cartes visuelles, false sinon.
- sommaire : true ou false.

Réponds UNIQUEMENT avec ce JSON plat (pas d'objets imbriqués) :
{"entreprise":"nom de l'entreprise","secteur":"...","couleur_principale":"#RRGGBB","couleur_secondaire":"#RRGGBB","couleur_accent":"#RRGGBB","couleur_fond_clair":"#RRGGBB","police":"...","style_couverture":"...","style_titres":"...","numeros_sections":"grands","cartes_chiffres":true,"sommaire":true,"zone_logo":[0,0,1000,1000],"justification":"2 phrases expliquant les choix au regard du secteur et du logo"}`;

const parts = [{ text: prompt }];
if (logo) parts.push({ inline_data: { mime_type: logo.mime, data: logo.data } });
if (ref) parts.push({ inline_data: { mime_type: ref.mime, data: ref.data } });
return [{ json: { logoNote, reference: !!ref, body: { contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } }, logo, entreprise, consignes, style } }];
