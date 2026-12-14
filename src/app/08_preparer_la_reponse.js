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

// Prépare la réponse de l'interface : un ZIP complet + les documents séparés (encodés pour le navigateur)
const it = $input.first();
const keys = Object.keys(it.binary || {});
const entries = [], docs = [];
for (const k of keys) {
  const b = it.binary[k];
  const buf = await this.helpers.getBinaryDataBuffer(0, k);
  entries.push([b.fileName, buf]);
  if (/\.(pdf|docx|pptx|html)$/i.test(b.fileName || '') && !String(b.fileName).includes('/')) docs.push({ name: b.fileName, mime: b.mimeType, data: buf.toString('base64') });
}
let nom = 'rapport';
try { nom = $("Préparer l'Excel").first().json.nomOrigine || nom; } catch (e) {}
const zipBuf = zip(entries);
let F = {};
try { F = $('Générer le rapport Power BI').first().json.facts || {}; } catch (e) {}
const ordre = { html: 0, pdf: 1, pptx: 2, docx: 3 };
docs.sort((a, b) => (ordre[a.name.split('.').pop()] ?? 9) - (ordre[b.name.split('.').pop()] ?? 9));
return [{ json: {
  ok: true,
  titre: (it.json.rapport && it.json.rapport.titre) || 'Votre analyse est prête',
  kpis: (F.indicateurs || []).slice(0, 4).map(k => ({ nom: k.nom, texte: k.texte, evolution: k.evolution || '' })),
  anomalies: (F.qualite || []).length,
  files: [{ name: 'Smart_Reporting_' + nom + '.zip', mime: 'application/zip', data: zipBuf.toString('base64') }, ...docs]
} }];