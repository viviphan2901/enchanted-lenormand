// Bộ máy luận bài: chỉ tính toán, không đụng giao diện.
const E = (() => {
  const D = typeof CARDS === 'undefined' ? require('./data.js') : { CARDS, PAIRS, TOPICS };
  if (typeof CARDS === 'undefined') require('./pairs.js')(D.PAIRS);
  const C = D.CARDS, P = D.PAIRS, X = (typeof addContext === 'undefined' ? require('./context.js').addContext : addContext)(P);
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // xáo bài Fisher–Yates bằng nguồn ngẫu nhiên mật mã, loại phần dư để không lệch
  const rnd = n => { const lim = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= lim); return b[0] % n; };
  const shuffle = () => { const a = Array.from({ length: 36 }, (_, i) => i + 1); for (let i = 35; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ghép hai lá: lá trước là chủ thể, lá sau bổ nghĩa
  // tìm theo thứ tự: nghĩa riêng của lĩnh vực đang hỏi, nghĩa theo chiều đọc, rồi nghĩa chung
  const pair = (a, b, topic) => { const k = `${a}-${b}`, q = `${b}-${a}`, t = X.T[topic] || {}, v = t[k] || (X.D[k] ? '' : t[q]) || X.D[k] || P[k] || P[q]; return v ? { text: v, known: true } : { text: cap(C[a].n) + ' ' + C[b].m, known: false }; };
  const tone = (ids, w = () => 1) => { let s = 0, t = 0; ids.forEach((id, i) => { s += C[id].t * w(i); t += w(i); }); return s / t; };
  const toneName = v => v >= 1 ? 'Rất thuận' : v >= .35 ? 'Nghiêng về thuận' : v > -.35 ? 'Cân bằng, còn tùy bạn' : v > -1 ? 'Nghiêng về khó' : 'Nhiều thử thách';

  // ----- trải 3x3 -----
  const N9 = { rows: [[0, 1, 2], [3, 4, 5], [6, 7, 8]], cols: [[0, 3, 6], [1, 4, 7], [2, 5, 8]], diag: [[0, 4, 8], [2, 4, 6]], cross: [1, 3, 5, 7], corners: [0, 2, 6, 8] };

  // ----- lưới chung (3x3 và Grand Tableau) -----
  const grid = kind => {
    const cells = [];
    if (kind === 'nine') for (let i = 0; i < 9; i++) cells.push([Math.floor(i / 3), i % 3]);
    else if (kind === 'gt9') for (let i = 0; i < 36; i++) cells.push([Math.floor(i / 9), i % 9]);
    else { for (let i = 0; i < 32; i++) cells.push([Math.floor(i / 8), i % 8]); for (let i = 0; i < 4; i++) cells.push([4, i + 2]); }
    const W = kind === 'nine' ? 3 : kind === 'gt9' ? 9 : 8, H = kind === 'nine' ? 3 : 4;
    const at = (r, c) => cells.findIndex(q => q[0] === r && q[1] === c);
    const ok = a => a.filter(i => i >= 0);
    const g = { kind, cells, W, H, at,
      dist: (a, b) => Math.max(Math.abs(cells[a][0] - cells[b][0]), Math.abs(cells[a][1] - cells[b][1])),
      box: i => { const [r, c] = cells[i], o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (x || y) o.push(at(r + y, c + x)); return ok(o); },
      side: i => { const [r, c] = cells[i]; return { left: at(r, c - 1), right: at(r, c + 1), up: at(r - 1, c), down: at(r + 1, c) }; },
      ray: (i, dr, dc) => { let [r, c] = cells[i]; const o = []; for (;;) { r += dr; c += dc; const k = at(r, c); if (k < 0) break; o.push(k); } return o; },
      meet: (a, b) => { const [r, c] = cells[a], [y, x] = cells[b]; return r === y || c === x ? [] : ok([at(r, x), at(y, c)]); },
      knight: i => { const [r, c] = cells[i]; return ok([[-2, -1], [-2, 1], [-1, 2], [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2]].map(([a, b]) => at(r + a, c + b))); },
      mirror: i => { const [r, c] = cells[i], m = r < H, o = {}; o.h = at(r, W - 1 - c); if (m) { o.v = at(H - 1 - r, c); o.d = at(H - 1 - r, W - 1 - c); } for (const k in o) if (o[k] === i || o[k] < 0) delete o[k]; return o; } };
    if (kind !== 'nine') { g.corners = [at(0, 0), at(0, W - 1), at(3, 0), at(3, W - 1)]; g.center = kind === 'gt8' ? [at(1, 3), at(1, 4), at(2, 3), at(2, 4)] : [at(1, 4), at(2, 4)]; g.first = [0, 1, 2]; g.fate = kind === 'gt8' ? [32, 33, 34, 35] : [33, 34, 35]; }
    return g;
  };
  const near = d => d <= 2 ? 'near' : d < 5 ? 'mid' : 'far';

  // chuỗi nhà: lá X nằm ở nhà của lá Y, tìm Y, xem Y nằm nhà nào... đến khi quay về lá đầu
  const chain = (cards, id) => { const o = []; let cur = id; do { const house = cards.indexOf(cur) + 1; o.push({ card: cur, house }); cur = house; } while (cur !== id && o.length < 36); return o; };

  // mây: tranh của bộ bài này có mặt sáng bên trái, mặt tối bên phải
  const cloudSide = (g, cards, target) => { const a = g.cells[cards.indexOf(6)], b = g.cells[cards.indexOf(target)]; return b[1] < a[1] ? 'light' : b[1] > a[1] ? 'dark' : 'even'; };

  // sáng, trung tính, tối: chín lá khó theo cách chia phổ biến
  const SHADOW = [6, 7, 8, 10, 11, 14, 21, 23, 36], NEUTRAL = [5, 12, 17, 19, 22, 25, 26, 27, 28, 29, 32];
  const shade = id => SHADOW.includes(id) ? -1 : NEUTRAL.includes(id) ? 0 : 1;
  const bond = (a, b) => { const x = shade(a), y = shade(b); if (x < 0 && b === 8 || [6, 11, 21, 23, 36].includes(a) && b === 10) return 'chuyện khó khép lại'; return x > 0 && y < 0 ? 'điều tốt bị cản' : x < 0 && y < 0 ? 'khó chồng khó' : x < 0 && y > 0 ? 'khó rồi sáng' : ''; };

  // có hay không: mức nghiêng của từng lá, rồi cộng có trọng số
  const YN = [0, 1, 2, 1, 1, 1, -1, -1, -2, 2, -2, -1, 0, 1, -2, 1, 2, 2, 2, 0, 1, -2, 0, -2, 2, 2, 0, 1, 0, 0, 1, 2, 1, 2, 1, 0, -2];
  // hai lá khó liền nhau mà lá sau là Coffin hoặc Scythe: chuyện khó được khép lại, không tính là xấu
  const verdict = (ids, w = () => 1, line = false) => { const val = ids.map(id => YN[id]); if (line) for (let i = 1; i < ids.length; i++) if (bond(ids[i - 1], ids[i]) === 'chuyện khó khép lại') { val[i - 1] = 0; val[i] = 1; } let s = 0, t = 0; val.forEach((x, i) => { s += x * w(i); t += w(i); }); const v = s / t; return { v, side: v >= .75 ? 'yes' : v <= .05 ? 'no' : 'open' }; };
  // nhịp nhanh chậm của cả trải bài
  const FAST = [1, 2, 10, 12, 27, 33], SLOW = [4, 5, 15, 19, 21, 30, 35];
  const tempo = ids => { const f = ids.filter(x => FAST.includes(x)), s = ids.filter(x => SLOW.includes(x)); return { fast: f, slow: s, name: f.length && s.length ? 'mixed' : f.length ? 'fast' : s.length ? 'slow' : '' }; };
  // bốn sắc thái của lá, theo cách chia của Rana George
  const MOOD = { act: [1, 3, 10, 11, 12, 17, 22, 33, 34], who: [7, 13, 14, 15, 18, 19, 21, 25, 26, 27, 28, 29], feel: [2, 4, 6, 8, 9, 16, 20, 23, 24, 31, 32, 33, 36], time: [1, 5, 10, 23, 30, 32, 35] };
  const mood = ids => Object.keys(MOOD).map(k => [k, ids.filter(x => MOOD[k].includes(x))]).sort((a, b) => b[1].length - a[1].length)[0];

  // luật gần xa của tờ hướng dẫn "Philippe Lenormand", có xét hướng và lá kề bên
  const trad = (g, K, target, id) => {
    const i = K.indexOf(id), t = K.indexOf(target), d = g.dist(i, t), n = near(d), [r, c] = g.cells[i], [tr, tc] = g.cells[t], B = g.box(i).map(x => K[x]);
    const cloud = B.includes(6), bad = B.filter(x => shade(x) < 0 && x !== 6), good = B.filter(x => C[x].t > 0), dark = cloud || bad.length > good.length, nm = a => a.slice(0, 2).map(x => C[x].en).join(' và ');
    const T = {
      1: () => dark && 'Tin tới kèm điều khó, vì quanh lá có ' + nm(cloud ? [6, ...bad] : bad) + '.',
      2: () => cloud && (n === 'near' ? 'Kề Clouds nên có chuyện buồn, nhưng ngắn và đổi thành vui.' : 'Kề Clouds: cơ may đang bị che mất.') || n === 'far' && 'Vận may còn ở xa, chưa chạm tới bạn.',
      4: () => c === tc && r === tr + 1 && 'Nằm ngay dưới bạn: hãy để ý người sát bên mình.' || n === 'near' && 'Dấu hiệu làm ăn thuận, dù hiện tại chưa như ý.',
      5: () => (B.includes(4) || B.includes(20)) && n !== 'near' && 'Đứng cạnh lá có cây xanh: ước muốn chính đáng dễ thành.',
      6: () => { const s = cloudSide(g, K, target); return s === 'light' ? 'Mặt sáng quay về bạn: rắc rối tan, có điều may.' : s === 'dark' ? 'Mặt tối quay về bạn: có điều khó chịu, ' + (n === 'near' ? 'và khá gần.' : 'nhưng còn ở xa.') : 'Đứng thẳng cột với bạn: sáng tối chưa ngã ngũ.'; },
      10: () => good.length > bad.length && !cloud && 'Nguy cơ có thật nhưng được lá tốt che bớt: ' + nm(good) + '.',
      16: () => cloud && 'Kề Clouds: trục trặc nối nhau, mong ước phải đợi.' || n === 'near' && 'Mọi việc đều gặp may.',
      18: () => cloud && n !== 'near' && 'Ở xa lại kề Clouds: đừng vội tin người tự xưng là bạn.' || n === 'far' && 'Bạn bè ở xa, lòng tin cần thêm thời gian.',
      19: () => cloud ? 'Kề Clouds: để ý sức khỏe và sự cô lập.' : n === 'near' && 'Triển vọng tuổi già yên vui, vị thế vững.',
      22: () => cloud ? 'Kề Clouds: dấu hiệu bất ổn, chọn thật cẩn thận.' : n === 'near' && 'Một việc cần quyết đang ở ngay trước mặt bạn.',
      25: () => c > tc ? 'Nằm bên phải bạn: liên kết tốt đẹp, hôn nhân thuận.' : c < tc ? (n === 'near' ? 'Nằm bên trái: lời hẹn thuộc về chuyện đã qua.' : 'Nằm bên trái và xa: bất hòa, lời hẹn dễ đứt.') : 'Đứng thẳng cột với bạn: cam kết đang nằm trong suy nghĩ.',
      27: () => cloud ? 'Kề Clouds: tin khiến bạn buồn.' : 'Không kề Clouds: tin vui từ xa tới.',
      30: () => cloud ? 'Kề Clouds: có chuyện buồn trong gia đình.' : r < tr && Math.abs(c - tc) < 2 ? 'Nằm phía trên bạn: nếp sống ngay thẳng, được nể.' : r > tr && Math.abs(c - tc) < 2 ? 'Nằm phía dưới bạn: nguyên tắc của bạn đang bị thử.' : 'Đời sống êm đềm.',
      32: () => r === tr && n === 'near' && 'Nằm ngang bên bạn: danh dự, may mắn và tiếng thơm.' };
    const x = T[id]?.(); if (x) return { text: x, n, d, rule: true };
    // quãng giữa: bản cổ không nói gì, nên để trống thay vì đoán
    return { text: n === 'mid' ? '' : C[id][n], n, d, rule: false };
  };

  return { shade, bond, verdict, tempo, mood, trad, C, cap, rnd, shuffle, pair, tone, toneName, N9, grid, near, chain, cloudSide };
})();
if (typeof module !== 'undefined') module.exports = E;
