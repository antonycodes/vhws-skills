#!/usr/bin/env node
// Kiểm tra PSD gốc theo đúng bộ đọc layer của web. Chỉ đọc, không ghi. Dùng: node check-psd.js file.psd
const fs = require('fs'), P = require('./psdlayers.js');
const file = process.argv[2];
if (!file) { console.error('Dùng: node check-psd.js <file.psd>'); process.exit(2); }
const fd = fs.openSync(file, 'r'), size = fs.statSync(file).size;
const src = { size, read: async (a, n) => { const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, a); return b.buffer.slice(b.byteOffset, b.byteOffset + n); } };
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const NAMES = ['@logo-truong', '@logo-clb', '@logo-khoa', '@logo-phong', '@dien-gia'], GROUPS = ['?dien-gia', '?clb', '?qua'];
const VARS = new Set(P.VARS.map(fold));

(async () => {
  const doc = P.tag(await P.layers(src)), err = [], warn = [];
  if (size > 1e9) err.push('File lớn hơn 1 GB, web không nhận.');
  if (doc.boards.length > 60) err.push('Quá 60 artboard.');
  if (doc.layers.length > 3000) err.push('Quá 3.000 layer.');
  if (!(await P.pictures(src, doc.boards)).length) err.push('Không có ảnh gộp: lưu lại với "Maximize compatibility" (8-bit RGB).');
  // suggest() đoán loại ấn phẩm; chạy trên bản sao để không lẫn với layer đã gắn thật
  const guess = P.suggest(JSON.parse(JSON.stringify(doc)));
  for (const b of doc.boards) {
    const L = doc.layers.filter(l => l.b === b.id && !l.hidden), name = b.name || '(không tên)';
    const slot = guess.boards.find(x => x.id === b.id)?.slot;
    console.log(`\n## ${name}  ${b.w}×${b.h}  loại: ${slot || 'chọn trên web'}`);
    const seen = {};
    for (const l of L) {
      const code = fold(l.name).trim().split(/\s+/)[0].replace(/_/g, '-'), at = `${name} / ${l.name}`;
      if (l.t || l.f) console.log(`  ${(l.f || l.t.replace(/\n/g, ' ⏎ ')).padEnd(40)} ${l.name.slice(0, 40)}  [${l.x},${l.y} ${l.w}×${l.h}]`);
      if (l.kind === 'text') {
        for (const m of (l.text || '').matchAll(/\[([^\][]+)\]/g)) if (!VARS.has(fold(m[1].trim()))) err.push(`${at}: [${m[1]}] không phải biến có sẵn.`);
        if (!l.t && P.template(l.text || '') !== l.text) warn.push(`${at}: chữ mẫu "${l.text.replace(/\n/g, ' ')}" chưa gõ biến (đề xuất: ${P.template(l.text).replace(/\n/g, ' ⏎ ')}).`);
        continue;
      }
      if (/^@/.test(code)) {
        if (l.kind === 'group' || !NAMES.includes(code)) err.push(`${at}: web không nhận tên này. Dùng ${NAMES.join(', ')} trên smart object.`);
        else {
          if (l.kind !== 'smart') warn.push(`${at}: nên là smart object.`);
          if (seen[code]) err.push(`${at}: trùng ${code} trong cùng artboard.`); seen[code] = l;
        }
      } else if (/^\?/.test(code)) {
        if (l.kind !== 'group' || !GROUPS.includes(code)) err.push(`${at}: điều kiện phải là group tên ${GROUPS.join(', ')}.`);
      } else if (l.kind !== 'group' && /logo/.test(fold(l.name)) && /truong|clb|club|khoa|phong/.test(fold(l.name))) warn.push(`${at}: giống ô logo nhưng chưa đặt tên @logo-…`);
    }
    const sp = seen['@dien-gia'];
    if (sp && sp.y + sp.h > b.h) warn.push(`${name}: đáy ô @dien-gia vượt khỏi artboard.`);
    if (!L.some(l => l.t || l.f)) warn.push(`${name}: chưa gắn gì, mọi workshop sẽ ra hình giống nhau.`);
  }
  console.log(`\n${err.length} lỗi, ${warn.length} cảnh báo`);
  for (const e of err) console.log('LỖI  ' + e);
  for (const w of warn) console.log('CHÚ Ý  ' + w);
  process.exit(err.length ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(2); });
