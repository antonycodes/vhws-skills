#!/usr/bin/env node
// Kiểm bản nháp rồi dựng trang duyệt HTML một file.
// Dùng: node dung-html.js nhap.json [duyet.html] [--nguon bienban.txt]
// Lỗi: thoát mã 1, không dựng trang. Cảnh báo: vẫn dựng, in ra để xem lại.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), at = args.indexOf('--nguon');
const source = at >= 0 ? fs.readFileSync(args.splice(at, 2)[1], 'utf8') : '';
const [input, output = path.join(path.dirname(input || '.'), 'duyet-du-an.html')] = args;
if (!input) { console.error('Dùng: node dung-html.js nhap.json [duyet.html] [--nguon bienban.txt]'); process.exit(1); }

const TAGS = ['Content', 'Vận hành', 'Kỹ thuật', 'All Team'], PRIORITY = ['Quan trọng - Gấp', 'Quan trọng - Đúng hạn', 'Thường - Không gấp'];
const errors = [], warns = [], d = JSON.parse(fs.readFileSync(input, 'utf8').normalize('NFC'));
const words = s => ` ${String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const src = words(source), quotes = [];
const quote = (q, where) => {
  if (!q) return errors.push(`${where}: thiếu cau_goc`);
  quotes.push(words(q));
  if (source && !src.includes(words(q))) errors.push(`${where}: cau_goc không có trong biên bản: "${q}"`);
};
const date = (v, where, name) => { if (v && !isDay(v)) errors.push(`${where}: ${name} phải dạng YYYY-MM-DD, đang là "${v}"`); };

if (!d.bien_ban?.ten) errors.push('Thiếu bien_ban.ten');
date(d.bien_ban?.ngay, 'Biên bản', 'ngay');
if (!Array.isArray(d.du_an) || !d.du_an.length) errors.push('du_an trống');
const names = new Set();
for (const p of d.du_an || []) {
  const w = `Dự án "${p.ten || '?'}"`;
  if (!p.ten || p.ten.length > 120) errors.push(`${w}: tên trống hoặc quá 120 ký tự`);
  if (names.has(words(p.ten))) errors.push(`${w}: trùng tên trong bản nháp`);
  names.add(words(p.ten));
  if (!p.co_san) {
    if (!TAGS.includes(p.tag)) errors.push(`${w}: tag phải là ${TAGS.join(', ')}`);
    if (p.lead && p.lead === p.inspector) errors.push(`${w}: Lead phải khác Inspector`);
    if ((p.chi_tieu || []).length > 8 || (p.chi_tieu || []).some(g => !g.ten || g.ten.length > 80 || !(g.so >= 0))) errors.push(`${w}: tối đa 8 chỉ tiêu, mỗi chỉ tiêu có ten (80 ký tự) và so`);
    quote(p.cau_goc, w);
  }
  date(p.han, w, 'han');
  if (!Array.isArray(p.task) || !p.task.length) warns.push(`${w}: không có task`);
  const seen = new Set();
  for (const t of p.task || []) {
    const wt = `${w}, task "${t.ten || '?'}"`;
    if (!t.ten || t.ten.length > 200) errors.push(`${wt}: tên trống hoặc quá 200 ký tự`);
    if ((t.noi_dung || '').length > 1500) errors.push(`${wt}: noi_dung quá 1500 ký tự`);
    if (t.tag && !TAGS.includes(t.tag)) errors.push(`${wt}: tag phải là ${TAGS.join(', ')}`);
    if (!PRIORITY.includes(t.uu_tien)) errors.push(`${wt}: uu_tien phải là ${PRIORITY.join(' / ')}`);
    date(t.bat_dau, wt, 'bat_dau'); date(t.han, wt, 'han');
    if (!t.bat_dau || !t.han) errors.push(`${wt}: thiếu bat_dau hoặc han (không rõ thì điền đề xuất và ghi vào de_xuat)`);
    else if (t.han < t.bat_dau) errors.push(`${wt}: hạn trước ngày bắt đầu`);
    if (p.han && t.han > p.han) warns.push(`${wt}: hạn sau hạn dự án`);
    if (/[,&]| và /.test(t.nguoi || '')) errors.push(`${wt}: mỗi task một người, tách "${t.nguoi}"`);
    if (d.nhan_su?.length && !d.nhan_su.includes(t.nguoi)) warns.push(`${wt}: chưa rõ người ("${t.nguoi || 'trống'}")`);
    const k = words(t.ten) + words(t.nguoi); if (seen.has(k)) errors.push(`${wt}: trùng tên và người trong dự án`); seen.add(k);
    if (!t.goi_y) quote(t.cau_goc, wt);
  }
}
for (const b of d.bo_qua || []) { if (!b.ly_do) errors.push(`Không đưa vào "${b.cau_goc}": thiếu ly_do`); quote(b.cau_goc, 'Không đưa vào'); }
if (source) for (const line of source.split(/\r?\n/)) {
  const l = words(line);
  if (l.trim().split(' ').length >= 3 && !quotes.some(q => q.includes(l) || l.includes(q))) warns.push(`Dòng chưa dùng trong biên bản: "${line.trim()}"`);
}

warns.forEach(x => console.log('Cảnh báo: ' + x));
if (errors.length) { errors.forEach(x => console.error('Lỗi: ' + x)); process.exit(1); }
const read = f => fs.readFileSync(path.join(__dirname, '..', 'assets', f), 'utf8');
const parts = { '/*VHWS_CSS*/': read('vhws.css'), '/*VHWS_JS*/': read('vhws.js').replace(/<\/script/gi, '<\\/script'), '/*DATA*/': JSON.stringify(d).replace(/</g, '\\u003c') };
fs.writeFileSync(output, read('duyet.html').replace(/\/\*(VHWS_CSS|VHWS_JS|DATA)\*\//g, k => parts[k]));
console.log(`Xong: ${path.resolve(output)} (${d.du_an.length} dự án, ${d.du_an.reduce((n, p) => n + (p.task || []).length, 0)} task, ${warns.length} cảnh báo)`);
