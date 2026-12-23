const a = require('assert'), E = require('../docs/engine.js'); if (!globalThis.crypto) globalThis.crypto = require('crypto').webcrypto;
// xáo: đủ 36 lá, phân bố đều
const cnt = Array.from({ length: 37 }, () => Array(36).fill(0)); const T = 36000; for (let k = 0; k < T; k++) { const s = E.shuffle(); if (k < 200) a.equal(new Set(s).size, 36); s.forEach((c, i) => cnt[c][i]++); }
let chi = 0; for (let c = 1; c < 37; c++) for (let i = 0; i < 36; i++) chi += (cnt[c][i] - 1000) ** 2 / 1000; console.log('chi² vị trí', chi.toFixed(0), '(kỳ vọng khoảng 1225, lệch chuẩn 50)'); a(Math.abs(chi - 1225) < 250);
const s = x => [...x].sort((p, q) => p - q), g8 = E.grid('gt8'), g9 = E.grid('gt9'), n = E.grid('nine');
// quân mã 3x3 (đánh số 1..9)
const K = { 1: [6, 8], 2: [7, 9], 3: [4, 8], 4: [3, 9], 5: [], 6: [1, 7], 7: [2, 6], 8: [1, 3], 9: [2, 4] }; for (const k in K) a.deepEqual(s(n.knight(k - 1)).map(i => i + 1), K[k]);
a.deepEqual(g8.corners.map(i => i + 1), [1, 8, 25, 32]); a.deepEqual(g8.center.map(i => i + 1), [12, 13, 20, 21]); a.deepEqual(g9.corners.map(i => i + 1), [1, 9, 28, 36]); a.deepEqual(g9.center.map(i => i + 1), [14, 23]);
// gương 8x4: ô 2 (hàng 1 cột 2) -> ngang ô 7, dọc ô 26, chéo ô 31
a.deepEqual(g8.mirror(1), { h: 6, v: 25, d: 30 }); a.deepEqual(g8.mirror(32), { h: 35 }); a.equal(g9.mirror(4).h, undefined);
a.equal(g8.box(0).length, 3); a.equal(g8.box(9).length, 8); a.deepEqual(g8.ray(9, 0, 1), [10, 11, 12, 13, 14, 15]); a.deepEqual(g8.ray(9, 0, -1), [8]);
for (const g of [g8, g9]) { a.equal(g.cells.length, 36); for (let i = 0; i < 36; i++) { for (const k of g.knight(i)) a(g.knight(k).includes(i)); a(g.knight(i).length <= 8); } }
// chuỗi nhà: Moon ở nhà Cross, Cross ở nhà Ring, Ring ở nhà Moon
const c = Array.from({ length: 36 }, (_, i) => i + 1); c[35] = 32; c[24] = 36; c[31] = 25; a.deepEqual(E.chain(c, 32).map(x => [x.card, x.house]), [[32, 36], [36, 25], [25, 32]]); a.deepEqual(E.chain(c, 1), [{ card: 1, house: 1 }]);
a.equal(E.cloudSide(g8, c, 5), 'light'); a.equal(E.cloudSide(g8, c, 7), 'dark');
a.equal(E.pair(24, 25).text, 'Đính hôn, yêu và gắn bó'); a.equal(E.pair(1, 5).known, true);
let k = 0; for (let i = 1; i < 37; i++) for (let j = 1; j < 37; j++) if (i !== j) { const t = E.pair(i, j).text; a(t && !/undefined/.test(t)); k++; } console.log(k, 'cặp lá đều ra nghĩa'); console.log('Đạt');
console.log(['1-5', '4-7', '11-4', '34-15', '30-22', '19-13'].map(x => { const [p, q] = x.split('-').map(Number); return E.C[p].en + '+' + E.C[q].en + ': ' + E.pair(p, q).text; }).join('\n'));
