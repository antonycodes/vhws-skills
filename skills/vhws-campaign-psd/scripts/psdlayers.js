/* Đọc danh sách artboard và layer của file PSD/PSB (chỉ phần mô tả layer) nên file vài trăm MB vẫn nhanh.
   Chữ và logo nằm trong smart object cũng được liệt kê, `in` = ID smart object chứa nó. pictures() lấy ảnh gộp có sẵn cuối file để vẽ lên trang.
   Chạy trong trình duyệt; test bằng Node. src: { size, read(from, len) → Promise<ArrayBuffer> }. */
(root => {
  const BIG = new Set(['LMsk', 'Lr16', 'Lr32', 'Layr', 'Mt16', 'Mt32', 'Mtrn', 'Alph', 'FMsk', 'lnk2', 'FEid', 'FXid', 'PxSD']);   // khối dùng độ dài 8 byte trong PSB
  const BLOCK = 4 << 20, bad = () => new Error('Không đọc được file PSD này.');
  function reader(src) {   // đệm theo cửa sổ 4 MB: đọc tuần tự, không nạp cả file
    let buf = null, at = 0;
    return async (from, len) => {
      if (from < 0 || from + len > src.size) throw bad();
      if (!buf || from < at || from + len > at + buf.byteLength) { at = from; buf = await src.read(from, Math.min(src.size - from, Math.max(len, BLOCK))); if (buf.byteLength < len) throw bad(); }
      return new DataView(buf, from - at, len);
    };
  }
  const ascii = (v, i, n) => { let s = ''; for (let k = 0; k < n; k++) s += String.fromCharCode(v.getUint8(i + k)); return s; };
  const uni = (v, i, n) => { let s = ''; for (let k = 0; k < n && i + 2 * k + 1 < v.byteLength; k++) s += String.fromCharCode(v.getUint16(i + 2 * k)); return s.replace(/\0+$/, ''); };
  const find = (v, word, from = 0) => { const n = word.length; for (let i = from; i + n <= v.byteLength; i++) { let k = 0; while (k < n && v.getUint8(i + k) === word.charCodeAt(k)) k++; if (k === n) return i; } return -1; };
  const words = s => s.normalize('NFC').replace(/\r\n?|[\u0003\u2028]/g, '\n').replace(/[^\S\n]+$/gm, '').replace(/^\n+|\s+$/g, '');   // giữ xuống dòng và khoảng trắng canh lề đầu dòng
  const clean = s => s.normalize('NFC').replace(/[\r\n\u0003\s]+/g, ' ').trim();

  async function layers(src, deep = 2) {
    const get = reader(src), head = await get(0, 26);
    if (ascii(head, 0, 4) !== '8BPS') throw new Error('Đây không phải file PSD.');
    const psb = head.getUint16(4) === 2, doc = { w: head.getUint32(18), h: head.getUint32(14) };
    let p = 26;
    p += 4 + (await get(p, 4)).getUint32(0); p += 4 + (await get(p, 4)).getUint32(0);
    const long = async (at, big) => { const v = await get(at, big ? 8 : 4); return big ? Number(v.getBigUint64(0)) : v.getUint32(0); };
    const W = psb ? 8 : 4, end = p + W + await long(p, psb); p += W;
    if (end > src.size) throw bad();
    const none = { ...doc, boards: [], layers: [] };
    if (end - p < W) return none;
    let info = await long(p, psb), at = p + W;
    if (!info) {   // ảnh 16/32 bit: danh sách layer nằm trong khối Lr16/Lr32 phía sau
      let q = at + 4 + await long(at, false), hit = false;
      while (q + 12 <= end) {
        const v = await get(q, 8); if (!/^8B(IM|64)$/.test(ascii(v, 0, 4))) { q++; continue; }
        const key = ascii(v, 4, 4), big = psb && BIG.has(key), n = await long(q + 8, big); q += 8 + (big ? 8 : 4);
        if (/^Lr(16|32)$/.test(key)) { info = n; at = q; hit = true; break; }
        q += n + (4 - n % 4) % 4;
      }
      if (!hit) return none;
    }
    const at0 = at, count = Math.abs((await get(at, 2)).getInt16(0)), raw = []; at += 2;
    for (let i = 0; i < count; i++) {
      const v = await get(at, 18), box = [4, 0, 12, 8].map(k => v.getInt32(k)), ch = v.getUint16(16); at += 18 + ch * (2 + W);   // [trái, trên, phải, dưới]
      const f = await get(at, 16); if (ascii(f, 0, 4) !== '8BIM') throw bad();
      const hidden = !!(f.getUint8(10) & 2), extra = f.getUint32(12), stop = at + 16 + extra; at += 16;
      at += 4 + (await get(at, 4)).getUint32(0); at += 4 + (await get(at, 4)).getUint32(0);
      const nl = (await get(at, 1)).getUint8(0), l = { id: 0, name: ascii(await get(at + 1, nl), 0, nl), hidden, box, kind: 'pixel' };
      at += Math.ceil((nl + 1) / 4) * 4;
      while (at + 12 <= stop) {
        const h = await get(at, 8), key = ascii(h, 4, 4), big = psb && BIG.has(key), n = await long(at + 8, big); at += 8 + (big ? 8 : 4);
        if (at + n > stop) throw bad();
        if (key === 'luni') { const d = await get(at, n); l.name = uni(d, 4, d.getUint32(0)); }
        else if (key === 'lyid') l.id = (await get(at, 4)).getUint32(0);
        else if (key === 'lsct' || key === 'lsdk') l.section = (await get(at, 4)).getUint32(0);
        else if (key === 'TySh') { const d = await get(at, n), k = find(d, 'Txt TEXT'), j = find(d, '/Justification '); l.kind = 'text'; l.text = k < 0 ? '' : words(uni(d, k + 12, d.getUint32(k + 8))); l.a = j < 0 ? 0 : [0, 2, 1][d.getUint8(j + 15) - 48] || 0; }   // canh lề: 0 trái, 1 giữa, 2 phải
        else if (/^(SoLd|SoLE|PlLd)$/.test(key)) {
          l.kind = 'smart';
          if (key !== 'PlLd') { const d = await get(at, n), k = find(d, 'IdntTEXT'), t = find(d, 'TrnfVlLs'); if (k >= 0 && t >= 0) { l.link = uni(d, k + 12, d.getUint32(k + 8)); l.quad = [0, 1, 2, 3, 4, 5, 6, 7].map(i => d.getFloat64(t + 16 + i * 12)); } }
        }
        else if (/^(artb|artd|abdd)$/.test(key)) {
          const d = await get(at, n), r = Math.max(0, find(d, 'artboardRect')), side = w => { const k = find(d, w + 'doub', r); return k < 0 ? 0 : Math.round(d.getFloat64(k + 8)); };
          l.board = [side('Left'), side('Top '), side('Rght'), side('Btom')];
        }
        at += n;
      }
      at = stop; raw.push(l);
    }
    const linked = deep && raw.some(l => l.link && !l.hidden) ? await links(get, src, at0 + info, end, psb) : new Map();
    // File xếp từ dưới lên: section 3 mở nhóm, 1/2 đóng nhóm (dòng mang tên). Duyệt ngược để ra đúng thứ tự trong bảng Layers.
    const boards = [], out = [], stack = [];
    const spot = (l, org, [x, y, r, b]) => { l.x = Math.round(x - org[0]); l.y = Math.round(y - org[1]); l.w = Math.round(r - x); l.h = Math.round(b - y); return l; };
    for (const l of raw.reverse()) {
      if (l.section === 3) { const g = stack.pop(); if (g?.row && g.all) spot(g.row, g.org, g.all); continue; }
      const up = stack.at(-1), hidden = l.hidden || !!up?.hidden, name = clean(l.name).slice(0, 120);
      if (l.section === 1 || l.section === 2) {
        const isBoard = !!l.board && !up, b = isBoard ? l.id : up?.b || 0; let row = null;
        if (isBoard) boards.push({ id: l.id, name, w: l.board[2] - l.board[0], h: l.board[3] - l.board[1], at: [l.board[0], l.board[1]] });
        else out.push(row = { id: l.id, b, kind: 'group', name, path: up?.path || '', hidden });
        stack.push({ hidden, b, row, org: isBoard ? l.board : up?.org || [0, 0], path: isBoard ? '' : [up?.path, name].filter(Boolean).join(' / ').slice(0, 200) });
        continue;
      }
      const org = up?.org || [0, 0], path = up?.path || '';
      out.push(spot({ id: l.id, b: up?.b || 0, kind: l.kind, name, path, hidden, ...(l.kind === 'text' ? { text: (l.text || '').slice(0, 300), ...(l.a ? { a: l.a } : {}) } : {}) }, org, l.box));
      if (l.box[2] > l.box[0]) for (const g of stack) if (!l.hidden) g.all = g.all ? [Math.min(g.all[0], l.box[0]), Math.min(g.all[1], l.box[1]), Math.max(g.all[2], l.box[2]), Math.max(g.all[3], l.box[3])] : [...l.box];
      if (hidden || !linked.has(l.link)) continue;
      const kid = await linked.get(l.link)(deep - 1), q = l.quad; if (!kid) continue;
      for (const c of kid.layers) {
        const pt = (x, y) => { const u = x / kid.w, v = y / kid.h; return [q[0] + u * (q[2] - q[0]) + v * (q[6] - q[0]), q[1] + u * (q[3] - q[1]) + v * (q[7] - q[1])]; };
        const p = [pt(c.x, c.y), pt(c.x + c.w, c.y), pt(c.x, c.y + c.h), pt(c.x + c.w, c.y + c.h)], X = p.map(z => z[0]), Y = p.map(z => z[1]);
        out.push(spot({ ...c, b: up?.b || 0, in: [l.id, c.in].filter(Boolean).join('.'), path: [path, name, c.path].filter(Boolean).join(' / ').slice(0, 200) }, org, [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]));
      }
    }
    if (!boards.length || out.some(l => !l.b)) boards.push({ id: 0, name: boards.length ? 'Ngoài artboard' : '', ...(boards.length ? { w: 0, h: 0 } : { ...doc, at: [0, 0] }) });
    return { ...doc, boards, layers: out };
  }
  /* File nhúng của smart object: mã liên kết → hàm đọc layer bên trong. Chỉ mở smart object có chữ hoặc logo, bỏ layer đang ẩn. */
  async function links(get, src, at, end, psb) {
    const out = new Map();
    while (at + 12 <= end) {
      const v = await get(at, 12); if (!/^8B(IM|64)$/.test(ascii(v, 0, 4))) { at++; continue; }
      const key = ascii(v, 4, 4), big = psb && BIG.has(key); let n = v.getUint32(8); if (big) n = Number((await get(at + 8, 8)).getBigUint64(0));
      at += big ? 16 : 12; const stop = Math.min(at + n, end);
      if (/^lnk[2D3]$/.test(key)) for (let q = at; q + 60 < stop;) {
        const h = await get(q, Math.min(4096, stop - q)), len = Number(h.getBigUint64(0)), from = q + 8, il = h.getUint8(16); if (!len) break;
        if (ascii(h, 8, 4) === 'liFD') {
          const id = ascii(h, 17, il), nl = h.getUint32(17 + il), t = 21 + il + 2 * nl, sig = t + 4 < h.byteLength && /^8BP[BS]$/.test(ascii(h, t, 4)) ? find(h, '8BPS', t + 8) : -1;
          if (sig >= 0 && !out.has(id)) { const a = q + sig, sub = { size: from + len - a, read: (x, m) => src.read(a + x, m) }; let memo; out.set(id, d => memo ||= inside(sub, d)); }
        }
        q = from + len + (4 - len % 4) % 4;
      }
      at = stop + (4 - n % 4) % 4;
    }
    return out;
  }
  async function inside(sub, deep) {
    try {
      const d = await layers(sub, deep), l = d.layers.filter(x => !x.hidden && x.kind !== 'group' && x.w > 0 && x.h > 0);
      if (!d.w || !d.h || !l.some(x => x.kind === 'text' || /logo/i.test(x.name))) return null;
      return { ...d, layers: l.length > 40 ? l.filter(x => x.kind === 'text' || /logo/i.test(x.name)) : l };
    } catch { return null; }   // smart object hỏng thì vẫn dùng được phần còn lại của file
  }
  /* Ảnh gộp cuối file, cắt theo artboard, cạnh dài tối đa `max`. Trả [{id, w, h, data: RGBA}]; file không lưu ảnh gộp thì trả rỗng. */
  async function pictures(src, boards, max = 1200) {
    const get = reader(src), head = await get(0, 26), psb = head.getUint16(4) === 2, ch = head.getUint16(12), H = head.getUint32(14), W = head.getUint32(18), mode = head.getUint16(24), S = psb ? 8 : 4;
    if (head.getUint16(22) !== 8 || ![1, 3, 4].includes(mode)) return [];
    let p = 26; p += 4 + (await get(p, 4)).getUint32(0);
    const rl = (await get(p, 4)).getUint32(0), rs = await get(p + 4, rl), ver = find(rs, '8BIM\x04\x21'); if (ver >= 0 && !rs.getUint8(ver + 16)) return [];
    p += 4 + rl; const lm = await get(p, S); p += S + (psb ? Number(lm.getBigUint64(0)) : lm.getUint32(0));
    const comp = (await get(p, 2)).getUint16(0), N = mode === 1 ? 1 : mode === 3 ? 3 : 4; p += 2; if (comp > 1 || ch < N) return [];
    const B = psb ? 4 : 2, off = [];
    if (comp) { let a = p + ch * H * B; for (let i = 0; i < N * H; i++) { const v = await get(p + i * B, B), n = psb ? v.getUint32(0) : v.getUint16(0); off.push([a, n]); a += n; } }
    else for (let i = 0; i < N * H; i++) off.push([p + i * W, W]);
    const T = boards.filter(b => b.at && b.w > 0 && b.h > 0).slice(0, 24).map(b => { const s = Math.min(1, max / Math.max(b.w, b.h)), w = Math.floor((b.w - 1) * s) + 1, h = Math.floor((b.h - 1) * s) + 1; return { id: b.id, w, h, s, x: b.at[0], y: b.at[1], bw: b.w, bh: b.h, sum: new Uint32Array(w * h), n: new Uint16Array(w * h), data: new Uint8ClampedArray(w * h * 4).fill(255) }; });
    const row = new Uint8Array(W);
    for (let c = 0; c < N; c++) {
      for (const t of T) { t.sum.fill(0); t.n.fill(0); }
      for (let y = 0; y < H; y++) {
        const hit = T.filter(t => y >= t.y && y < t.y + t.bh); if (!hit.length) continue;
        const [a, n] = off[c * H + y], v = await get(a, n);
        if (!comp) for (let x = 0; x < W; x++) row[x] = v.getUint8(x);
        else for (let i = 0, x = 0; i < n && x < W;) { const k = v.getInt8(i++); if (k >= 0) for (let j = 0; j <= k && x < W; j++) row[x++] = v.getUint8(i++); else if (k > -128) { const z = v.getUint8(i++); for (let j = 0; j <= -k && x < W; j++) row[x++] = z; } }
        for (const t of hit) { const r = Math.floor((y - t.y) * t.s) * t.w; for (let x = Math.max(0, t.x), e = Math.min(W, t.x + t.bw); x < e; x++) { const i = r + Math.floor((x - t.x) * t.s); t.sum[i] += row[x]; t.n[i]++; } }
      }
      for (const t of T) for (let i = 0; i < t.sum.length; i++) if (t.n[i]) {
        const z = t.sum[i] / t.n[i], o = i * 4;
        if (mode === 1) t.data[o] = t.data[o + 1] = t.data[o + 2] = z; else if (c < 3) t.data[o + c] = z; else for (let j = 0; j < 3; j++) t.data[o + j] = t.data[o + j] * z / 255;
      }
    }
    return T.map(({ id, w, h, data }) => ({ id, w, h, data }));
  }
  /* Tách mỗi artboard thành một PSD riêng, giữ nguyên layer. Dữ liệu điểm ảnh của layer không đọc lên mà trỏ về file gốc, nên file vài trăm MB vẫn nhẹ.
     Trả [{id, size, parts}], mỗi phần là [từ, dài] trong file gốc hoặc Uint8Array; blob() ghép lại. Toạ độ dời về góc artboard ngay trong bản mô tả layer. */
  const KEEP = new Set([1005, 1010, 1037, 1039, 1041, 1044, 1049, 1057, 1060]);   // resource còn đúng sau khi tách; guide, layer comp, slice, ảnh thu nhỏ thuộc về cả file nên bỏ
  async function split(src, boards) {
    const get = reader(src), head = await get(0, 26); if (ascii(head, 0, 4) !== '8BPS') throw new Error('Đây không phải file PSD.');
    const psb = head.getUint16(4) === 2, S = psb ? 8 : 4, chans = head.getUint16(12), H = head.getUint32(14), W = head.getUint32(18), mode = head.getUint16(24), N = { 1: 1, 3: 3, 4: 4 }[mode];
    if (head.getUint16(22) !== 8 || !N || chans < N) throw new Error('Chỉ tách được PSD 8 bit hệ RGB, CMYK hoặc xám.');
    const num = async (at, big) => { const v = await get(at, big ? 8 : 4); return big ? Number(v.getBigUint64(0)) : v.getUint32(0); };
    const take = async (at, n) => { const v = await get(at, n); return new Uint8Array(v.buffer.slice(v.byteOffset, v.byteOffset + n)); };
    const len = (n, big) => { const v = new DataView(new ArrayBuffer(big ? 8 : 4)); if (big) v.setBigUint64(0, BigInt(n)); else v.setUint32(0, n); return new Uint8Array(v.buffer); };
    const total = l => l.reduce((n, x) => n + (Array.isArray(x) ? x[1] : x.length), 0);
    let p = 26; const modeLen = await num(p); const colour = await take(p, 4 + modeLen); p += 4 + modeLen;
    const resEnd = p + 4 + await num(p), res = []; p += 4;
    while (p + 12 <= resEnd) { const h = await get(p, 7), nl = h.getUint8(6), q = p + 6 + nl + 1 + (nl + 1) % 2, n = await num(q), stop = q + 4 + n + n % 2; if (KEEP.has(h.getUint16(4))) res.push([p, stop - p]); p = stop; }
    p = resEnd; const end = p + S + await num(p, psb); p += S;
    const info = await num(p, psb), at0 = p + S; if (!info) throw new Error('File không có layer.');
    const count = Math.abs((await get(at0, 2)).getInt16(0)), rec = []; let at = at0 + 2;
    for (let i = 0; i < count; i++) {
      const from = at, ch = (await get(at + 16, 2)).getUint16(0); let data = 0;
      for (let c = 0; c < ch; c++) data += await num(at + 18 + c * (2 + S) + 2, psb);
      const x = at + 18 + ch * (2 + S) + 12, stop = x + 4 + await num(x);
      const l = { from, n: stop - from, ch, data, id: 0, section: 0 }; let q = x + 4;
      q += 4 + await num(q); q += 4 + await num(q); q += Math.ceil(((await get(q, 1)).getUint8(0) + 1) / 4) * 4;
      while (q + 12 <= stop) { const key = ascii(await get(q, 8), 4, 4), big = psb && BIG.has(key), n = await num(q + 8, big); q += big ? 16 : 12; if (key === 'lyid') l.id = await num(q); else if (key === 'lsct' || key === 'lsdk') l.section = await num(q); q += n; }
      rec.push(l); at = stop;
    }
    for (const l of rec) { l.pix = at; at += l.data; }
    // Các khối dùng chung sau danh sách layer (file nhúng của smart object, pattern, dữ liệu chữ)
    const shared = []; at = at0 + info; at += 4 + await num(at);
    while (at + 12 <= end) {
      const h = await get(at, 8); if (!/^8B(IM|64)$/.test(ascii(h, 0, 4))) { at++; continue; }
      const key = ascii(h, 4, 4), big = psb && BIG.has(key), n = await num(at + 8, big), body = at + (big ? 16 : 12), g = { key, big, from: at, n: body - at + n + (4 - n % 4) % 4 };
      if (/^lnk[2D3]$/.test(key)) { g.files = []; for (let q = body; q + 20 < body + n;) { const m = await num(q, true), il = (await get(q + 16, 1)).getUint8(0); if (!m) break; const all = 8 + m + (4 - m % 4) % 4; g.files.push({ id: ascii(await get(q + 17, il), 0, il), at: [q, Math.min(all, body + n - q)] }); q += all; } }
      shared.push(g); at += g.n;
    }
    const comp = (await get(end, 2)).getUint16(0), B = psb ? 4 : 2, rows = []; if (comp > 1) throw bad();
    if (comp) { let a = end + 2 + chans * H * B; for (let i = 0; i < N * H; i++) { const n = psb ? await num(end + 2 + i * B) : (await get(end + 2 + i * B, 2)).getUint16(0); rows.push([a, n]); a += n; } }
    else for (let i = 0; i < N * H; i++) rows.push([end + 2 + i * W, W]);

    const out = [];
    for (const b of boards.filter(b => b.at && b.id && b.w > 0 && b.h > 0)) {
      const z = rec.findIndex(l => l.id === b.id && (l.section === 1 || l.section === 2)); let a = z, depth = z < 0 ? 0 : 1; while (a > 0 && depth) { a--; const t = rec[a].section; if (t === 3) depth--; else if (t) depth++; }
      if (z < 0 || depth) continue;
      const own = rec.slice(a, z + 1), used = new Set(), desc = [], pix = [];
      for (const l of own) { const u = await take(l.from, l.n); desc.push(shift(u, l.ch, { psb, S, W, H, w: b.w, h: b.h, x: b.at[0], y: b.at[1], used })); if (l.data) pix.push([l.pix, l.data]); }
      const cnt = new Uint8Array(2); new DataView(cnt.buffer).setInt16(0, own.length);
      const li = [cnt, ...desc, ...pix], pad = (4 - total(li) % 4) % 4; if (pad) li.push(new Uint8Array(pad));
      const tail = [];
      for (const g of shared) {
        if (/^F[EX]id$/.test(g.key)) continue;   // bộ đệm smart filter theo toạ độ cũ: giữ lại thì Photoshop không mở file
        if (!g.files) { tail.push([g.from, g.n]); continue; }
        const f = g.files.filter(x => used.has(x.id)); if (!f.length) continue;
        const n = f.reduce((k, x) => k + x.at[1], 0), fill = (4 - n % 4) % 4;
        tail.push([g.from, 8], len(n, g.big), ...f.map(x => x.at), new Uint8Array(fill));
      }
      const lm = [len(total(li), psb), ...li, new Uint8Array(4), ...tail], hd = await take(0, 26), hv = new DataView(hd.buffer);
      hv.setUint16(12, N); hv.setUint32(14, b.h); hv.setUint32(18, b.w);
      const parts = [hd, colour, len(total(res)), ...res, len(total(lm), psb), ...lm, ...await merged(get, rows, b, { N, H, W, comp, B })];
      out.push({ id: b.id, name: b.name, size: total(parts), parts });
    }
    return out;
  }
  /* Dời một bản mô tả layer: khung, mask, đường vector, chữ, smart object, artboard. Độ dài không đổi. */
  function shift(u, ch, o) {
    const v = new DataView(u.buffer), box = i => { if ([0, 4, 8, 12].some(k => v.getInt32(i + k))) for (const k of [0, 4, 8, 12]) v.setInt32(i + k, v.getInt32(i + k) - (k % 8 ? o.x : o.y)); };
    const add = (i, d) => v.setFloat64(i, v.getFloat64(i) - d), quad = i => { for (let k = 0; k < 8; k++) add(i + k * 8, k % 2 ? o.y : o.x); };
    const drop = [], extra = 18 + ch * (2 + o.S) + 12; box(0);
    let q = 18 + ch * (2 + o.S) + 16; const m = v.getUint32(q);
    if (m >= 18) { box(q + 4); if (m >= 36) box(q + 24); }
    q += 4 + m; q += 4 + v.getUint32(q); q += Math.ceil((v.getUint8(q) + 1) / 4) * 4;
    while (q + 12 <= u.length) {
      const key = ascii(v, q + 4, 4), big = o.psb && BIG.has(key), n = big ? Number(v.getBigUint64(q + 8)) : v.getUint32(q + 8), at = q + (big ? 16 : 12), d = new DataView(u.buffer, at, n);
      if (key === 'TySh') { add(at + 34, o.x); add(at + 42, o.y); }
      else if (key === 'fxrp') { add(at, o.x); add(at + 8, o.y); }
      else if (key === 'PlLd') { const il = d.getUint8(8); o.used.add(ascii(d, 9, il)); quad(at + 9 + il + 16); }
      else if (key === 'SoLd' || key === 'SoLE') {
        const k = find(d, 'IdntTEXT'); if (k >= 0) o.used.add(uni(d, k + 12, d.getUint32(k + 8)));
        for (const w of ['TrnfVlLs', 'nonAffineTransformVlLs']) { const t = find(d, w); if (t >= 0) for (let i = 0; i < 8; i++) add(at + t + w.length + 8 + i * 12, i % 2 ? o.y : o.x); }
      }
      else if (/^(artb|artd|abdd)$/.test(key)) { const r = find(d, 'artboardRect'); if (r >= 0) for (const [w, z] of [['Top ', o.y], ['Left', o.x], ['Btom', o.y], ['Rght', o.x]]) { const k = find(d, w + 'doub', r); if (k >= 0) add(at + k + 8, z); } }
      else if (key === 'vmsk' || key === 'vsms') for (let r = at + 8; r + 26 <= at + n; r += 26) if ([1, 2, 4, 5].includes(v.getUint16(r))) for (let k = 0; k < 6; k++) {   // điểm tính theo tỉ lệ khổ giấy, dạng 8.24
        const [big0, now, off] = k % 2 ? [o.W, o.w, o.x] : [o.H, o.h, o.y], i = r + 2 + k * 4; v.setInt32(i, Math.round((v.getInt32(i) / 2 ** 24 * big0 - off) / now * 2 ** 24)); }
      else if (key === 'vogk') drop.push([q, at + n]);   // thông số hình "sống" còn theo toạ độ cũ: bỏ, đường vector vẫn sửa được
      q = at + n;
    }
    if (!drop.length) return u;
    const cut = drop.reduce((k, [a, z]) => k + z - a, 0), r = new Uint8Array(u.length - cut); let from = 0, to = 0;
    v.setUint32(extra, v.getUint32(extra) - cut);
    for (const [a, z] of [...drop, [u.length, 0]]) { r.set(u.subarray(from, a), to); to += a - from; from = z; }
    return r;
  }
  /* Cắt ảnh gộp theo artboard, nén lại PackBits */
  async function merged(get, rows, b, { N, H, W, comp, B }) {
    const body = [], sizes = new DataView(new ArrayBuffer(2 + N * b.h * B)), row = new Uint8Array(W), cut = new Uint8Array(b.w); sizes.setUint16(0, 1);
    let page = new Uint8Array(1 << 20), used = 0; const room = Math.ceil(b.w * 1.01) + 8;
    for (let c = 0; c < N; c++) for (let j = 0; j < b.h; j++) {
      const y = j + b.at[1]; cut.fill(255);
      if (y >= 0 && y < H) {
        const [a, n] = rows[c * H + y], v = await get(a, n);
        if (!comp) row.set(new Uint8Array(v.buffer, v.byteOffset, W));
        else for (let i = 0, x = 0; i < n && x < W;) { const k = v.getInt8(i++); if (k >= 0) { for (let e = 0; e <= k && x < W; e++) row[x++] = v.getUint8(i++); } else if (k > -128) { const z = v.getUint8(i++); row.fill(z, x, x + 1 - k); x += 1 - k; } }
        const x0 = Math.max(0, b.at[0]), x1 = Math.min(W, b.at[0] + b.w); if (x1 > x0) cut.set(row.subarray(x0, x1), x0 - b.at[0]);
      }
      if (used + room > page.length) { body.push(page.subarray(0, used)); page = new Uint8Array(Math.max(1 << 20, room)); used = 0; }
      const start = used;
      for (let i = 0; i < b.w;) {
        let r = 1; while (r < 128 && i + r < b.w && cut[i + r] === cut[i]) r++;
        if (r > 2) { page[used++] = 257 - r; page[used++] = cut[i]; i += r; continue; }
        let e = i; while (e < b.w && e - i < 128 && !(e + 2 < b.w && cut[e] === cut[e + 1] && cut[e] === cut[e + 2])) e++;
        page[used++] = e - i - 1; page.set(cut.subarray(i, e), used); used += e - i; i = e;
      }
      const k = 2 + (c * b.h + j) * B; if (B === 4) sizes.setUint32(k, used - start); else sizes.setUint16(k, used - start);
    }
    body.push(page.subarray(0, used)); return [new Uint8Array(sizes.buffer), ...body];
  }
  /* Đề xuất cách gắn: chữ → câu có biến, logo và nhóm diễn giả theo tên layer. Người dùng xem lại rồi mới lưu. */
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const SCHOOL = /(?:(?:trường\s+)?(?:đại học|đh|học viện|cao đẳng|cđ|thpt)|trường\s+(?:đại học|đh|thpt|cao đẳng))(?=[\s.])[^|•\n]*/iu;
  function template(t) {
    if (/^\s*speaker name\s*$/i.test(t)) return '[DIỄN GIẢ]';
    if (/^\s*(title of speaker|speaker title|chức danh)\s*$/i.test(t)) return '[CHỨC DANH]';
    let o = t.replace(/\b\d{1,2}\s?[:hg]\s?\d{2}\b/gi, '[GIỜ]').replace(/(\[GIỜ\])\s*(?:đến|[-–])\s*\[GIỜ\]/giu, '$1').replace(/\b\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+\d{4}\b/giu, '[NGÀY]').replace(/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{4}\b/g, '[NGÀY]').replace(/(thứ\s+(hai|ba|tư|năm|sáu|bảy|[2-7])|chủ nhật)(?![\p{L}\d])/giu, '[THỨ]');
    const at = o.match(/^(\s*📍\s*|\s*địa (?:chỉ|điểm)\s*:?\s+)([\s\S]+)$/iu);
    if (at) return at[1] + '[ĐỊA ĐIỂM]';
    o = o.replace(SCHOOL, '[TRƯỜNG]');
    // "Tại <phòng> - <trường> ⏎ <địa chỉ>", mỗi phần có thể nằm một dòng riêng
    const room = o.match(/^(\s*(?:tại\s+)?)(?:hội trường|phòng|giảng đường|sảnh|nhà|tòa|lầu)[^\n[]*?(\s*[-–,\n]\s*\[TRƯỜNG\])?(?:\n([^\n[]+))?$/iu);
    return room && (room[1].trim() || room[2] || room[3]) ? room[1] + (room[2] || room[3] ? '[PHÒNG]' + (room[2] || '') + (room[3] ? '\n[ĐỊA CHỈ]' : '') : '[ĐỊA ĐIỂM]') : o;
  }
  /* Quy tắc tên layer: tên nói gì thì gắn đúng nấy, không đoán. Đuôi Photoshop tự thêm ("copy 2") và ghi chú sau dấu cách được bỏ qua. */
  const NAMED = { '@logo-truong': 'logoSchool', '@logo-clb': 'logoClub', '@logo-khoa': 'logoFaculty', '@logo-phong': 'logoDept', '@dien-gia': 'speaker' };
  const HIDE = { '?dien-gia': 'ifSpeaker', '?clb': 'ifClub', '?qua': 'ifGift' };
  const VARS = ['TRƯỜNG', 'CLB', 'GIỜ', 'THỨ', 'NGÀY', 'PHÒNG', 'ĐỊA CHỈ', 'ĐỊA ĐIỂM', 'CHỦ ĐỀ', 'DIỄN GIẢ', 'CHỨC DANH', 'TRAINER', 'MC', 'QUÀ'];   // trùng VARS của campdesign.js (test giữ)
  const VAR_OF = new Map(VARS.map(v => [fold(v), v]));
  function tag(doc) {
    for (const l of doc.layers) {
      if (l.kind === 'text') {
        let hit = false; const t = (l.text || '').replace(/\[([^\][]+)\]/g, (q, k) => { const v = VAR_OF.get(fold(k.trim())); if (!v) return q; hit = true; return `[${v}]`; });
        if (hit) l.t = t; continue;
      }
      const code = fold(l.name).trim().split(/\s+/)[0].replace(/_/g, '-'), map = l.kind === 'group' ? HIDE : NAMED;
      if (Object.hasOwn(map, code)) l.f = map[code];
    }
    return doc;
  }
  function suggest(doc) {
    tag(doc);
    for (const l of doc.layers) {
      const n = fold(l.name);
      if (l.t || l.f) continue;
      if (l.kind === 'text') { const t = template(l.text || ''); if (t !== l.text && /\[[^\]]+\]/.test(t)) l.t = t; }
      else if (l.kind === 'group') { if (/^(kol|speaker|dien gia)\b/.test(n)) l.f = 'ifSpeaker'; }
      else if (/logo/.test(n)) { const f = /truong|school|\b(dh|dai hoc|hoc vien|cao dang|cd|thpt)\b/.test(n) ? 'logoSchool' : /clb|club/.test(n) ? 'logoClub' : /khoa/.test(n) ? 'logoFaculty' : /phong|dept/.test(n) ? 'logoDept' : ''; if (f) l.f = f; }
      else if (/\b(kol|speaker|dien gia)\b/.test(n)) l.f = 'speaker';
    }
    for (const b of doc.boards) if (!b.slot) {
      const n = fold(b.name), s = [['backdrop', 'Backdrop'], ['standee', 'Standee'], ['poster', 'Poster'], ['banner', 'Banner'], ['thiep', 'Thiệp mời'], ['slide', 'Slide'], ['bang ten', 'Bảng tên']].find(([k]) => n.includes(k));
      if (s) b.slot = s[1]; else if (b.w && b.w === b.h) b.slot = 'Social Post';
    }
    return doc;
  }
  const api = { layers, suggest, tag, VARS, template, pictures, split, blob: (f, parts) => new Blob(parts.map(x => Array.isArray(x) ? f.slice(x[0], x[0] + x[1]) : x)), src: f => ({ size: f.size, read: (a, n) => f.slice(a, a + n).arrayBuffer() }), fromFile: f => layers(api.src(f)) };
  if (typeof module !== 'undefined') module.exports = api; else root.PsdLayers = api;
})(globalThis);
