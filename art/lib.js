// Bộ công cụ vẽ màu nước bằng SVG. Khung vẽ mỗi lá: 500 x 800.
let _s = 1, _defs = [], _id = 0;
const seed = n => { _s = n * 7919 + 13; };
const R = (a = 1, b) => { if (b === undefined) { b = a; a = 0; } _s = (_s * 16807) % 2147483647; return a + (_s % 100000) / 100000 * (b - a); };
const pick = a => a[Math.floor(R(a.length))];
const reset = n => { _defs = []; _id = 0; seed(n); };
const f1 = n => (+n).toFixed(1);
const C = {
  rose: '#d66787', pink: '#e490a7', blush: '#f4c9d3', pale: '#fbe6ea', deep: '#b23a62', wine: '#7f2747',
  lime: '#c1c895', sage: '#a1a87e', olive: '#7e8548', leaf: '#6f8a4a', moss: '#4f6636', dark: '#34472c', mint: '#b9d6c0', aqua: '#a9cfca', teal: '#5f9691',
  sky: '#cfe0ee', lilac: '#cdb5d8', plum: '#8c6a9c', gold: '#d9b25f', honey: '#f0d48a', amber: '#b98434', brown: '#8a6040', bark: '#6b4c38', cream: '#fdf3dc', white: '#ffffff', ink: '#3c3a30', skin: '#f3cfb8', skin2: '#e0a68c'
};
const lin = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user) => { const id = 'g' + (++_id); _defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${st(stops)}</linearGradient>`); return `url(#${id})`; };
const rad = (stops, cx = .5, cy = .5, r = .5, user) => { const id = 'g' + (++_id); _defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${st(stops)}</radialGradient>`); return `url(#${id})`; };
const st = s => s.map((c, i) => { const [col, off, op] = Array.isArray(c) ? c : [c]; return `<stop offset="${off ?? i / (s.length - 1)}" stop-color="${col}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`; }).join('');
const clip = d => { const id = 'c' + (++_id); _defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `clip-path="url(#${id})"`; };
const hx = x => { if (x.length === 4) x = '#' + [...x.slice(1)].map(q => q + q).join(''); return [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const g = (inner, t = '', a = '') => `<g${t ? ` transform="${t}"` : ''} ${a}>${inner}</g>`;
const at = (x, y, inner, rot = 0, s = 1, sx = s) => g(inner, `translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${sx} ${s})`);
const W = (inner, k = 'm', a = '') => `<g filter="url(#wc-${k})" ${a}>${inner}</g>`;
const p = (d, fill, a = '') => `<path d="${d}" fill="${fill}" ${a}/>`;
const ln = (d, stroke, w = 2, a = '') => `<path d="${d}" fill="none" stroke="${/^#/.test(stroke) ? mix(stroke, '#e7a9b6', .22) : stroke}" stroke-width="${(w * .86).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
const el = (x, y, rx, ry, fill, a = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" ${a}/>`;
// đường cong mềm qua các điểm; điểm có phần tử thứ 3 = 1 là góc nhọn
const sm = (pts, closed = true, k = .5) => {
  const n = pts.length, q = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2), t = k * .4;
    const c1 = b[2] ? b : [b[0] + (c[0] - a[0]) * t / 2, b[1] + (c[1] - a[1]) * t / 2];
    const c2 = c[2] ? c : [c[0] - (e[0] - b[0]) * t / 2, c[1] - (e[1] - b[1]) * t / 2];
    d += `C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(c[0])},${f1(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
};
const S = (pts, k = 1) => sm(pts, true, k);
const O = (pts, k = 1) => sm(pts, false, k);
// nét thuôn: dải có bề rộng thay đổi dọc theo đường
const ribbon = (pts, w0, w1, wm = Math.max(w0, w1)) => {
  const n = 40, P = along(pts, n), L = [], Rr = [];
  P.forEach(([x, y, a], i) => { const t = i / n, w = (t < .5 ? w0 + (wm - w0) * Math.sin(t * Math.PI) : w1 + (wm - w1) * Math.sin(t * Math.PI)) / 2; L.push([x + Math.cos(a + Math.PI / 2) * w, y + Math.sin(a + Math.PI / 2) * w]); Rr.unshift([x - Math.cos(a + Math.PI / 2) * w, y - Math.sin(a + Math.PI / 2) * w]); });
  return 'M' + L.concat(Rr).map(q => f1(q[0]) + ',' + f1(q[1])).join('L') + 'Z';
};
// lấy mẫu dọc theo đường Catmull-Rom: trả về [x, y, góc]
const along = (pts, n) => {
  const m = pts.length - 1, q = i => pts[Math.max(0, Math.min(m, i))], F = t => { const u = Math.min(m - 1e-6, t * m), i = Math.floor(u), s = u - i, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s)); };
  const o = []; for (let i = 0; i <= n; i++) { const t = i / n, A = F(Math.max(0, t - .004)), B = F(Math.min(1, t + .004)), Q = F(t); o.push([Q[0], Q[1], Math.atan2(B[1] - A[1], B[0] - A[0])]); } return o;
};

// ---------- cây cỏ ----------
const leaf = (x, y, len, w, rot, c = C.leaf, c2, veins = true) => {
  c2 = c2 || mix(c, '#e6ecb8', .55);
  const b = R(-.18, .18) * w, d = `M0,0C${f1(-w * .7)},${f1(-len * .2)} ${f1(-w * .62)},${f1(-len * .68)} ${f1(b)},${f1(-len)}C${f1(w * .62)},${f1(-len * .62)} ${f1(w * .7)},${f1(-len * .2)} 0,0Z`;
  let v = ''; if (veins && len > 26) { const n = Math.floor(len / 13); for (let i = 1; i < n; i++) { const t = i / n, yy = -len * t, ww = w * .42 * Math.sin(Math.PI * Math.min(.97, t + .1)); v += `M${f1(b * t * t)},${f1(yy)}Q${f1(-ww * .6)},${f1(yy - 5)} ${f1(-ww)},${f1(yy - 11)}M${f1(b * t * t)},${f1(yy)}Q${f1(ww * .6)},${f1(yy - 5)} ${f1(ww)},${f1(yy - 11)}`; } }
  return at(x, y, W(p(d, lin([c2, c, mix(c, C.dark, .22)], 0, 0, 1, .7)), 's') + ln(`M0,0Q${f1(-b * .5)},${f1(-len * .5)} ${f1(b)},${f1(-len * .96)}`, mix(c, C.dark, .55), Math.max(.8, len / 60), 'opacity=".6"') + (v ? ln(v, mix(c, C.dark, .45), Math.max(.5, len / 110), 'opacity=".45"') : ''), rot);
};
const sprig = (pts, o = {}) => { // cành lá
  const { n = 9, len = 34, w = 16, c = C.leaf, stem = C.moss, sw = 3, alt = true, flower, every = 3, t0 = .08 } = o; const P = along(pts, n); let s = W(p(ribbon(pts, sw, sw * .45, sw), stem), 's'), f = '';
  P.forEach(([x, y, a], i) => { const t = i / n; if (t < t0) return; const deg = a * 180 / Math.PI + 90, L = len * (1 - t * .45) * R(.85, 1.15), side = i % 2 ? 1 : -1; if (alt) s += leaf(x, y, L, w * (1 - t * .4), deg + side * R(42, 62), mix(c, pick([C.lime, C.moss, C.sage]), R(.05, .4))); else s += leaf(x, y, L, w * (1 - t * .4), deg + 52, c) + leaf(x, y, L, w * (1 - t * .4), deg - 52, mix(c, C.moss, .2)); if (flower && i % every === 1) f += flower(x + R(-6, 6), y + R(-6, 6), i); });
  const e = P[n]; s += leaf(e[0], e[1], len * .7, w * .6, e[2] * 180 / Math.PI + 90, c); return s + f;
};
const bloom = (x, y, r, c = C.pink, o = {}) => { // hoa 5 cánh
  const n = o.n || 5, rot = o.rot ?? R(360), hi = o.hi || mix(c, '#ffffff', .62), lo = mix(c, C.wine, .22); let s = '';
  for (let i = 0; i < n; i++) { const w = r * (n > 6 ? .3 : .56) * R(.92, 1.08), L = r * R(.93, 1.06); s += g(W(p(`M0,0C${f1(-w * .9)},${f1(-L * .3)} ${f1(-w * 1.15)},${f1(-L * .95)} ${f1(-w * .18)},${f1(-L)}Q0,${f1(-L * .9)} ${f1(w * .18)},${f1(-L)}C${f1(w * 1.15)},${f1(-L * .95)} ${f1(w * .9)},${f1(-L * .3)} 0,0Z`, lin([hi, c, lo], .5, 0, .5, 1)), r > 18 ? 's' : 'xs') + (r > 15 ? ln(`M0,${f1(-r * .15)}L0,${f1(-r * .62)}M0,${f1(-r * .15)}L${f1(-w * .4)},${f1(-r * .55)}M0,${f1(-r * .15)}L${f1(w * .4)},${f1(-r * .55)}`, C.deep, r / 45, 'opacity=".4"') : ''), `rotate(${f1(rot + i * 360 / n)})`); }
  s += W(el(0, 0, r * .17, r * .17, o.eye || C.honey), 'xs'); if (r > 12) for (let i = 0; i < 7; i++) { const a = R(6.28), q = r * R(.16, .3); s += el(Math.cos(a) * q, Math.sin(a) * q, r * .035 + .4, r * .035 + .4, C.amber); }
  return at(x, y, s, 0, 1, o.sq || 1);
};
const daisy = (x, y, r, c = '#fffaf4') => { let s = ''; const n = 13, o = R(30); for (let i = 0; i < n; i++) s += g(W(p(`M0,0C${f1(-r * .2)},${f1(-r * .4)} ${f1(-r * .16)},${f1(-r)} 0,${f1(-r)}C${f1(r * .16)},${f1(-r)} ${f1(r * .2)},${f1(-r * .4)} 0,0Z`, lin([c, mix(c, C.lilac, .35)], .5, 0, .5, 1)), 'xs'), `rotate(${f1(o + i * 360 / n)})`); return at(x, y, s + W(el(0, 0, r * .27, r * .25, rad([C.honey, C.gold, C.amber])), 'xs')); };
const rose = (x, y, r, c = C.pink, rot = R(360)) => { // hồng nhiều lớp cánh
  const hi = mix(c, '#ffffff', .6), lo = mix(c, C.wine, .4); let s = '';
  [[1, 6, .78], [.8, 5, .74], [.6, 5, .7], [.42, 4, .7]].forEach(([k, n, wd], L) => { for (let i = 0; i < n; i++) { const a = i * 360 / n + L * 31 + R(-7, 7), q = r * k, w = q * wd; s += g(W(p(S([[0, q * .1], [-w * .75, -q * .28], [-w * .68, -q * .84], [-w * .1, -q * 1.02], [w * .5, -q * .94], [w * .78, -q * .4]]), lin([mix(hi, c, L * .16), mix(c, lo, L * .1), mix(c, lo, .35 + L * .16)], .5, 0, .5, 1)), r * k > 16 ? 's' : 'xs'), `rotate(${f1(a)})`); } });
  let d = ''; for (let i = 0; i < 26; i++) { const a = i * .5, q = r * .27 * (1 - i / 28); d += (i ? 'L' : 'M') + f1(Math.cos(a) * q) + ',' + f1(Math.sin(a) * q); }
  s += W(el(0, 0, r * .28, r * .26, rad([lo, c])), 'xs') + ln(d, mix(lo, C.wine, .4), Math.max(.7, r / 30), 'opacity=".55"');
  return at(x, y, s, rot);
};
const roseSide = (x, y, r, c = C.pink, rot = 0) => { const lo = mix(c, C.wine, .35), hi = mix(c, '#ffffff', .55); return at(x, y, leaf(-r * .2, r * .55, r * .8, r * .3, -100, C.leaf) + leaf(r * .2, r * .55, r * .8, r * .3, 100, C.leaf) + W(p(S([[0, r * .75], [-r * .8, r * .2], [-r * .85, -r * .5], [-r * .2, -r * .8], [r * .5, -r * .75], [r * .85, -r * .3], [r * .7, r * .35]]), lin([c, lo])), 's') + W(p(S([[-r * .35, -r * .25], [-r * .3, -r * .75], [r * .1, -r * .9], [r * .45, -r * .65], [r * .3, -r * .2]]), lin([lo, c])), 'xs') + W(p(S([[0, r * .75], [-r * .85, r * .1], [-r * .8, -r * .52], [-r * .1, -r * .22], [r * .25, r * .2]]), lin([hi, c], 0, 0, .6, 1)), 's') + W(p(S([[0, r * .75], [r * .75, r * .25], [r * .88, -r * .4], [r * .3, -r * .18], [-r * .15, r * .22]]), lin([hi, c, lo], 1, 0, .3, 1)), 's'), rot); };
const tulip = (x, y, r, c = C.pink, rot = 0, stemLen = 0) => { const lo = mix(c, C.wine, .32), hi = mix(c, '#ffffff', .5); return at(x, y, (stemLen ? W(p(ribbon([[0, 0], [R(-8, 8), stemLen * .5], [R(-10, 10), stemLen]], r * .14, r * .16), C.leaf), 'xs') : '') + W(p(S([[-r * .1, r * .1], [-r * .52, -r * .6], [-r * .3, -r * 1.5, 1], [0, -r * 1.1], [r * .32, -r * 1.48, 1], [r * .52, -r * .6], [r * .1, r * .1]]), lin([c, lo])), 's') + W(p(S([[0, r * .12], [-r * .62, -r * .35], [-r * .55, -r * 1.35, 1], [-r * .05, -r * .75]]), lin([hi, c], 0, 0, .7, 1)), 's') + W(p(S([[0, r * .12], [r * .62, -r * .35], [r * .56, -r * 1.33, 1], [r * .02, -r * .7]]), lin([hi, c, lo], 1, 0, .2, 1)), 's') + W(p(S([[0, r * .14], [-r * .36, -r * .4], [0, -r * 1.22, 1], [r * .36, -r * .4]]), lin([hi, c, lo])), 's'), rot); };
const lilyPetal = (L, w, c, bend = 0) => { // cánh ly: viền sóng, gân đậm, đốm
  const tip = [bend * L * .3, -L, 1], e = []; const N = 7; for (let i = 1; i < N; i++) { const t = i / N; e.push([bend * L * .3 * t * t - w * Math.pow(Math.sin(Math.PI * Math.pow(t, .82)), .85) * (1 + Math.sin(i * 2.4) * .07), -L * t]); }
  const r = []; for (let i = N - 1; i > 0; i--) { const t = i / N; r.push([bend * L * .3 * t * t + w * Math.pow(Math.sin(Math.PI * Math.pow(t, .82)), .85) * (1 + Math.cos(i * 2.1) * .07), -L * t]); }
  const d = S([[0, 0, 1], ...e, tip, ...r]), lo = mix(c, C.deep, .55), hi = mix(c, '#fff6e6', .78); let s = W(p(d, lin([lo, c, mix(hi, c, .25), hi, mix(C.lime, '#fff3c8', .5)], .5, 0, .5, 1)), 'm'), v = '', sp = '';
  let k = ''; for (let i = -5; i <= 5; i++) { const u = i / 5.6; v += `M${f1(u * w * .16)},${f1(-L * .1)}Q${f1(u * w * 1.15 + bend * L * .05)},${f1(-L * .5)} ${f1(bend * L * .3 * .82 + u * w * .32)},${f1(-L * R(.78, .92))}`; }
  s += g(ln(v, lo, L / 130, 'opacity=".38"') + W(p(`M0,${f1(-L * .04)}Q${f1(-w * .2)},${f1(-L * .45)} ${f1(bend * L * .27)},${f1(-L * .93)}Q${f1(w * .2)},${f1(-L * .45)} 0,${f1(-L * .04)}Z`, lin([lo, c, hi], .5, 0, .5, 1), 'opacity=".72"'), 'xs'), '', clip(d));
  for (let i = 0; i < L / 7; i++) { const t = R(.14, .56), u = R(-1, 1) * w * .62 * Math.sin(Math.PI * t); sp += el(bend * L * .3 * t * t + u, -L * t, L * .009 + R(.7), L * .014 + R(.8), C.wine, 'opacity=".75"'); }
  return s + sp;
};
const lily = (x, y, L, c = C.rose, rot = 0, o = {}) => {
  let s = ''; const A = [[0, 1, .27], [122, .95, .27], [238, .97, .27], [60, .98, .31], [180, .86, .33], [300, 1, .31]];
  A.forEach(([a, k, w], i) => { s += g(lilyPetal(L * k, L * w, mix(c, C.pink, i < 3 ? .1 : .3), [.4, -.3, .35, -.4, .2, .35][i]), `rotate(${a + R(-5, 5)})`); });
  for (let i = 0; i < 6; i++) { const a = -58 + i * 23 + R(-5, 5), q = L * R(.46, .58), r = a * Math.PI / 180, ex = Math.sin(r) * q, ey = -Math.cos(r) * q; s += ln(`M0,0Q${f1(ex * .3)},${f1(ey * .75)} ${f1(ex)},${f1(ey)}`, mix(C.lime, '#fff', .3), L * .022) + ln(`M0,0Q${f1(ex * .3)},${f1(ey * .75)} ${f1(ex)},${f1(ey)}`, C.leaf, L * .007, 'opacity=".6"') + at(ex, ey, W(el(0, 0, L * .058, L * .022, lin([C.amber, '#6d2b22'])), 'xs'), a + 25); }
  s += ln(`M0,0Q${f1(L * .05)},${f1(-L * .4)} ${f1(L * .1)},${f1(-L * .66)}`, C.lime, L * .034) + W(el(L * .1, -L * .67, L * .04, L * .034, C.deep), 'xs') + W(el(0, 0, L * .07, L * .06, mix(C.lime, C.leaf, .5)), 'xs');
  return at(x, y, s, rot, o.sy || 1, o.sx || 1);
};
const lilyBud = (x, y, L, rot, c = C.pink) => at(x, y, W(p(S([[0, 0], [-L * .15, -L * .3], [-L * .13, -L * .72], [0, -L, 1], [L * .14, -L * .7], [L * .14, -L * .3]]), lin([c, mix(c, '#fff', .45), C.lime])), 's') + ln(`M0,${f1(-L * .05)}Q${f1(-L * .07)},${f1(-L * .5)} 0,${f1(-L * .95)}`, C.deep, L / 60, 'opacity=".5"'), rot);
const mushroom = (x, y, r, c = C.rose, rot = 0) => { let sp = ''; const cap = S([[-r, 0], [-r * .86, -r * .5], [-r * .3, -r * .92], [r * .35, -r * .9], [r * .88, -r * .46], [r, 0], [r * .4, r * .14], [-r * .4, r * .14]]); [[-.55, -.38, .13], [-.12, -.66, .15], [.4, -.55, .12], [.08, -.24, .13], [.66, -.18, .1], [-.75, -.08, .07]].forEach(([a, b, q]) => sp += el(a * r, b * r, q * r, q * r * .75, '#fff8f2')); return at(x, y, W(p(S([[-r * .24, 0], [-r * .2, r * .6], [-r * .32, r * 1.1], [r * .32, r * 1.1], [r * .2, r * .6], [r * .24, 0]]), lin(['#e8dcc4', '#fffaf0', '#dccfb0'], 0, 0, 1, 0)), 's') + W(p(S([[-r * .9, 0], [0, r * .2], [r * .9, 0], [0, -r * .14]]), lin(['#d9b9a6', '#f6e4d4'])), 'xs') + W(p(cap, rad([mix(c, '#fff', .4), c, mix(c, C.wine, .35)], .38, .25, .8)), 's') + W(sp, 'xs'), rot); };
const grass = (y, n = 60, h = 46, c = C.leaf, x0 = 20, x1 = 480) => { let s = ''; for (let i = 0; i < n; i++) { const x = R(x0, x1), L = h * R(.5, 1.2), b = R(-16, 16); s += p(`M${f1(x - 2.4)},${y}Q${f1(x + b * .2)},${f1(y - L * .6)} ${f1(x + b)},${f1(y - L)}Q${f1(x + b * .3 + 3)},${f1(y - L * .5)} ${f1(x + 2.4)},${y}Z`, mix(c, pick([C.lime, C.moss, C.sage, C.olive]), R(.1, .7)), 'opacity=".9"'); } return W(s, 'xs'); };
const sparkle = (n, x0, y0, x1, y1, c = '#fffdf2', r = 7) => { let s = ''; for (let i = 0; i < n; i++) { const x = R(x0, x1), y = R(y0, y1), q = R(.25, 1) * r; s += R() < .55 ? p(`M${f1(x)},${f1(y - q * 1.6)}Q${f1(x + q * .14)},${f1(y - q * .14)} ${f1(x + q * 1.1)},${f1(y)}Q${f1(x + q * .14)},${f1(y + q * .14)} ${f1(x)},${f1(y + q * 1.6)}Q${f1(x - q * .14)},${f1(y + q * .14)} ${f1(x - q * 1.1)},${f1(y)}Q${f1(x - q * .14)},${f1(y - q * .14)} ${f1(x)},${f1(y - q * 1.6)}Z`, c) : el(x, y, q * .3, q * .3, c); } return `<g filter="url(#glow)">${s}</g>`; };
// cánh tiên hình lá, có gân
const wing = (x, y, L, w, rot, c = C.mint, op = .82) => { const d = S([[0, 0, 1], [-w * .32, -L * .28], [-w * .5, -L * .62], [-w * .2, -L * .95], [w * .06, -L, 1], [w * .38, -L * .72], [w * .4, -L * .35]]); let v = `M0,0Q${f1(-w * .1)},${f1(-L * .5)} ${f1(w * .05)},${f1(-L * .97)}`; for (let i = 2; i < 10; i++) { const t = i / 10.5; v += `M${f1(-w * .07 * Math.sin(t * 3))},${f1(-L * t)}Q${f1(-w * .25)},${f1(-L * t - L * .05)} ${f1(-w * .42 * Math.sin(Math.PI * t * .9 + .2))},${f1(-L * t - L * .12)}M${f1(-w * .07 * Math.sin(t * 3))},${f1(-L * t)}Q${f1(w * .2)},${f1(-L * t - L * .03)} ${f1(w * .36 * Math.sin(Math.PI * t * .9 + .2))},${f1(-L * t - L * .1)}`; } return at(x, y, `<g opacity="${op}">` + W(p(d, lin([mix(c, '#fff', .7), mix(c, '#fff', .15), mix(c, C.leaf, .35)], .7, 0, .3, 1)), 's') + ln(v, mix(c, C.moss, .5), L / 170 + .3, 'opacity=".55"') + '</g>', rot); };
const butterfly = (x, y, r, c = C.pink, rot = 0) => { const h = s => W(p(S([[0, 0], [s * r * .3, -r * .75], [s * r * 1.02, -r * .9], [s * r * .95, -r * .25], [s * r * .3, 0]]), lin([c, mix(c, '#fff', .5)], 1, 0, 0, 1)) + p(S([[0, 0], [s * r * .5, r * .02], [s * r * .78, r * .42], [s * r * .42, r * .72], [s * r * .1, r * .3]]), mix(c, C.honey, .35)), 'xs') + ln(`M0,0L${s * r * .8},${-r * .72}M0,0L${s * r * .85},${-r * .35}M0,0L${s * r * .5},${r * .5}`, mix(c, C.wine, .5), r / 40 + .3, 'opacity=".5"') + el(s * r * .78, -r * .62, r * .08, r * .08, '#fffaf0'); return at(x, y, h(-1) + h(1) + W(el(0, 0, r * .07, r * .36, C.bark), 'xs') + ln(`M0,${-r * .3}Q${-r * .1},${-r * .6} ${-r * .25},${-r * .7}M0,${-r * .3}Q${r * .1},${-r * .6} ${r * .25},${-r * .7}`, C.bark, r / 30 + .3), rot); };
const bow = (x, y, r, c = C.rose, tail = 1.6, rot = 0) => { const hi = mix(c, '#fff', .5), lo = mix(c, C.wine, .35); const T = s => W(p(S([[0, 0, 1], [s * r * .35, r * tail * .4], [s * r * .3, r * tail * .75], [s * r * .7, r * tail, 1], [s * r * .5, r * tail * .98], [s * r * .28, r * tail * 1.06, 1], [s * r * .02, r * tail * .6]]), lin([lo, c, hi])), 's'), B = s => W(p(S([[0, 0, 1], [s * r * .5, -r * .48], [s * r * 1.05, -r * .42], [s * r * 1.08, r * .16], [s * r * .55, r * .22]]), lin([hi, c, lo], .5, 0, .5, 1)), 's') + W(p(S([[s * r * .15, -r * .02], [s * r * .55, -r * .24], [s * r * .85, -r * .16], [s * r * .55, r * .06]]), lo, 'opacity=".55"'), 'xs'); return at(x, y, T(-1) + T(1) + B(-1) + B(1) + W(el(0, -r * .02, r * .17, r * .2, lin([hi, lo])), 'xs'), rot); };

// ---------- nền và khung ----------
const ARCH = 'M38,690L38,250A212,212 0 0 1 462,250L462,690Z';
const SKY = { blush: ['#f7cfd9', '#fbe2e6', '#fdf0ec'], sage: ['#f6d3da', '#fbe8e6', '#f6f1dd'], sky: ['#f3d3e0', '#fbe6ea', '#fff3ee'], dusk: ['#c08a9f', '#e5b3bf', '#f8d9d8'], night: ['#a87691', '#d399ab', '#f3c6cb'], gold: ['#f9cfc9', '#fde3d2', '#fdeedd'], lilac: ['#e7c6dc', '#f7dbe5', '#fdeeec'], mist: ['#ecccd6', '#f6e0e4', '#fbeeec'], water: ['#f3d3e0', '#fbe6ea', '#fff3ee'] };
const bg = (k = 'blush', o = {}) => {
  const c = SKY[k]; let s = `<rect x="30" y="30" width="440" height="670" fill="${lin(c)}"/>`; let b = '';
  for (let i = 0; i < 16; i++) b += el(R(30, 470), R(40, 690), R(50, 130), R(35, 90), pick([...c, '#ffffff', c[0]]), `opacity="${f1(R(.2, .6))}"`);
  s += `<g filter="url(#wash)">${b}</g>`;
  if (o.glow) s += el(o.glow[0], o.glow[1], o.glow[2], o.glow[2], rad([['#fffdf0', 0, .95], ['#fff7dc', .45, .55], ['#fff7dc', 1, 0]]));
  if (o.trees !== false) { const y = o.ty || 560; for (let L = 0; L < 3; L++) { let t = ''; for (let i = 0; i < 13; i++) t += el(R(20, 480), y + L * 30 + R(-34, 26), R(28, 64), R(24, 58), mix(pick([C.lime, C.sage, '#b7cfae']), L > 1 ? C.sage : c[1], .66 - L * .2)); s += `<g filter="url(#far)" opacity="${.5 + L * .14}">${t}<rect x="20" y="${y + 20 + L * 30}" width="460" height="200" fill="${mix(C.lime, c[1], .4 - L * .1)}"/></g>`; let fl = ''; for (let i = 0; i < 20; i++) fl += el(R(30, 470), y + L * 30 + R(-40, 60), R(2, 6), R(2, 5), pick([C.pink, C.blush, '#fff', C.rose])); s += W(fl, 'xs', 'opacity=".55"'); } }
  return s;
};
const hill = (y, c = C.lime, amp = 16) => { const pts = [[10, 710, 1], [10, y + R(-amp, amp), 1]]; for (let i = 1; i < 6; i++) pts.push([10 + i * 80, y + R(-amp, amp)]); pts.push([490, y + R(-amp, amp), 1], [490, 710, 1]); return W(p(S(pts), lin([mix(c, '#fff', .3), c, mix(c, C.moss, .35)])), 'm'); };
const corner = (x, y, sx, c) => at(x, y, sprig([[0, 0], [-4, 26], [-20, 50]], { n: 5, len: 17, w: 8, sw: 1.6, c: C.sage, stem: C.olive }) + sprig([[0, 0], [26, -4], [52, -16]], { n: 5, len: 17, w: 8, sw: 1.6, c: C.sage, stem: C.olive }) + bloom(0, 0, 12, c || C.pink), 0, 1, sx);
const NAMES = { 1: ['Kỵ Sĩ', 'Rider', '9h'], 2: ['Cỏ Bốn Lá', 'Clover', '6d'], 3: ['Con Tàu', 'Ship', '10s'], 4: ['Ngôi Nhà', 'House', 'Kh'], 5: ['Cái Cây', 'Tree', '7h'], 6: ['Đám Mây', 'Clouds', 'Kc'], 7: ['Con Rắn', 'Snake', 'Qc'], 8: ['Quan Tài', 'Coffin', '9d'], 9: ['Bó Hoa', 'Bouquet', 'Qs'], 10: ['Lưỡi Hái', 'Scythe', 'Jd'], 11: ['Cây Roi', 'Whip', 'Jc'], 12: ['Đôi Chim', 'Birds', '7d'], 13: ['Đứa Trẻ', 'Child', 'Js'], 14: ['Con Cáo', 'Fox', '9c'], 15: ['Con Gấu', 'Bear', '10c'], 16: ['Ngôi Sao', 'Stars', '6h'], 17: ['Con Cò', 'Stork', 'Qh'], 18: ['Con Chó', 'Dog', '10h'], 19: ['Tòa Tháp', 'Tower', '6s'], 20: ['Khu Vườn', 'Garden', '8s'], 21: ['Ngọn Núi', 'Mountain', '8c'], 22: ['Ngã Rẽ', 'Crossroads', 'Qd'], 23: ['Đàn Chuột', 'Mice', '7c'], 24: ['Trái Tim', 'Heart', 'Jh'], 25: ['Chiếc Nhẫn', 'Ring', 'Ac'], 26: ['Quyển Sách', 'Book', '10d'], 27: ['Lá Thư', 'Letter', '7s'], 28: ['Người Nam', 'Man', 'Ah'], 29: ['Người Nữ', 'Woman', 'As'], 30: ['Hoa Ly', 'Lily', 'Ks'], 31: ['Mặt Trời', 'Sun', 'Ad'], 32: ['Mặt Trăng', 'Moon', '8h'], 33: ['Chìa Khóa', 'Key', '8d'], 34: ['Đàn Cá', 'Fish', 'Kd'], 35: ['Mỏ Neo', 'Anchor', '9s'], 36: ['Thập Giá', 'Cross', '6c'] };
const SUIT = { h: 'M0,9C-4,4 -11,-1 -11,-7C-11,-12 -7,-14 -4.6,-14C-2,-14 -.6,-12 0,-10C.6,-12 2,-14 4.6,-14C7,-14 11,-12 11,-7C11,-1 4,4 0,9Z', d: 'M0,-15Q4,-8 10,-2.5Q4,3 0,10Q-4,3 -10,-2.5Q-4,-8 0,-15Z', s: 'M0,-15C4,-9 11,-5 11,1C11,5 8,7 5.6,7C3.4,7 1.8,6 1,4.4C1.2,7.4 2.2,9.4 4,11L-4,11C-2.2,9.4 -1.2,7.4 -1,4.4C-1.8,6 -3.4,7 -5.6,7C-8,7 -11,5 -11,1C-11,-5 -4,-9 0,-15Z', c: 'M0,-15A5.6,5.6 0 0 1 4.6,-6.4A5.6,5.6 0 1 1 1,3.2C1.2,7 2.2,9.4 4,11L-4,11C-2.2,9.4 -1.2,7 -1,3.2A5.6,5.6 0 1 1 -4.6,-6.4A5.6,5.6 0 0 1 0,-15Z' };
const label = n => { const N = NAMES[n]; if (!N) return ''; const su = N[2].slice(-1), rk = N[2].slice(0, -1), red = su === 'h' || su === 'd', c = red ? '#c4466f' : '#5c6638';
  return `<text x="50" y="76" text-anchor="middle" font-family="Pf" font-size="44" fill="#a83a60">${n}</text>` + `<g transform="translate(450 59)"><rect x="-23" y="-33" width="46" height="66" rx="7" fill="#fffaf7" stroke="${C.sage}" stroke-width="1.3"/><text x="0" y="-7" text-anchor="middle" font-family="Pf" font-size="${rk === '10' ? 24 : 26}" fill="${c}">${rk}</text><path d="${SUIT[su]}" fill="${c}" transform="translate(0 18) scale(.92)"/></g>` + `<text x="250" y="757" text-anchor="middle" font-family="Pf" font-size="46" fill="#a83a60" letter-spacing=".5">${N[1]}</text>` + `<g transform="translate(250 776)"><path d="M-64,0L-13,0M13,0L64,0" stroke="${C.sage}" stroke-width="1.4"/><path d="M0,0Q-5,-7 -12,0Q-5,7 0,0Q5,-7 12,0Q5,7 0,0Z" fill="${C.sage}"/></g>`; };
const card = (n, inner, front = '', o = {}) => {
  const body = inner, fr = front, cr = '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 800" width="500" height="800"><defs>
${[['xs', 1, .03, .9], ['s', 3, .018, 2.6], ['m', 6, .011, 5], ['l', 9, .008, 8]].map(([k, sc, fq, ed]) => `<filter id="wc-${k}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fq}" numOctaves="2" seed="${n + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="${n + 40}" result="b"/><feColorMatrix in="b" values=".9 .9 0 0 .1 .9 .9 0 0 .1 .9 .9 0 0 .1 0 0 0 0 1" result="bg"/><feBlend in="bg" in2="d" mode="soft-light" result="v"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${n + 9}" result="gr"/><feColorMatrix in="gr" values=".12 0 0 0 .94 .12 0 0 0 .94 .12 0 0 0 .94 0 0 0 0 1" result="gg"/><feBlend in="gg" in2="v" mode="multiply" result="vg"/><feColorMatrix in="d" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="al"/><feGaussianBlur in="al" stdDeviation="${ed}" result="bl"/><feColorMatrix in="bl" values="0 0 0 .3 .74 0 0 0 .46 .58 0 0 0 .4 .64 0 0 0 0 1" result="eg"/><feBlend in="eg" in2="vg" mode="multiply" result="r"/><feComposite in="r" in2="d" operator="in" result="z"/><feGaussianBlur in="z" stdDeviation="${k === 'xs' ? .35 : .6}"/></filter>`).join('')}
<filter id="wash" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="4" seed="${n + 70}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="110" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="9"/></filter>
<filter id="far" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="${n + 21}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation=".45"/></filter>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".045 .05" numOctaves="5" seed="4"/><feColorMatrix values=".03 0 0 0 .955 .09 0 0 0 .775 .07 0 0 0 .82 0 0 0 0 1"/></filter>
<clipPath id="win"><path d="${ARCH}"/></clipPath>${_defs.join('')}</defs>
<rect width="500" height="800" filter="url(#paper)"/>
<g clip-path="url(#win)"><g filter="url(#soft)">${body}</g></g>
<path d="${ARCH}" fill="none" stroke="#fffaf7" stroke-width="5"/><path d="M29,699L29,250A221,221 0 0 1 471,250L471,699Z" fill="none" stroke="${C.sage}" stroke-width="1.6"/>
${cr}${fr}
<rect x="9" y="9" width="482" height="782" rx="19" fill="none" stroke="#fffaf7" stroke-width="2.4"/>${label(n)}</svg>`;
};
