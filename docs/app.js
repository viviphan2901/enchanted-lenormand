{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const C = CARDS, img = (id, small = true) => `cards/${small ? 's' : ''}${id}.webp`;
const SP = { 3: { name: '3 lá', d: 'Câu hỏi ngắn, trả lời nhanh', n: 3, cls: 's3' }, 5: { name: '5 lá', d: 'Nguyên do, trọng tâm, hướng đi', n: 5, cls: 's5' }, 9: { name: '9 lá', d: 'Soi một chuyện từ nhiều phía', n: 9, cls: 's9' }, 36: { name: 'Grand Tableau', d: 'Toàn cảnh cuộc sống, đủ 36 lá', n: 36 } };
let S = { sp: 3, q: '', topic: 'all', sig: 29, gt: 'gt8', five: 'line', key: false, mode: 'fan', deck: E.shuffle(), used: [], cards: [], open: false, focus: null, tech: null, fit: false, ai: [], note: '', id: null };
let busy = null, sample = null, store = null, auto = false, run = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const topOf = e => e.topic !== 'all' ? e.topic : ASK(e.q)?.topic || 'all', top = () => topOf(S);

const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
const keep = () => { const { deck, used, ...r } = S; try { localStorage.setItem('enchanted-last', JSON.stringify(r)); } catch {} };
const kind = () => S.sp === 9 ? 'nine' : S.sp === 36 ? S.gt : null;
const need = () => SP[S.sp].n;
const cross = () => S.sp === 5 && S.five === 'cross', canKey = () => S.sp <= 9 && !cross(), midAt = () => S.sp >> 1;
const taken = id => S.cards.includes(id) || cross() && id === S.sig;
const layout = () => kind() ? E.grid(kind()) : cross() ? { cells: [[1, 0], [1, 2], [0, 1], [2, 1], [1, 1]] } : null;
const done = () => S.cards.filter(Boolean).length === need();
const keyCard = () => ({ love: 24, work: 35, money: 34, self: S.sig, all: S.sig }[top()]);

/* ---------- chọn trải bài ---------- */
const miniDia = n => n === '36' ? `<span class="mini" style="grid-template-columns:repeat(8,1fr)">${'<i></i>'.repeat(32)}</span>` : n === '9' ? `<span class="mini" style="grid-template-columns:repeat(3,11px)">${'<i></i>'.repeat(9)}</span>` : `<span class="mini" style="grid-template-columns:repeat(${n},${n === '3' ? 15 : 9}px)">${'<i></i>'.repeat(+n)}</span>`;
const chips = (name, list, cur) => `<div class="chips" role="group">${list.map(([v, t]) => `<button type="button" data-set="${name}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
const setup = () => {
  $('#setup').innerHTML = `<div class="intro"><h2>Đặt câu hỏi</h2><p>Nghĩ về một chuyện đang ở trong lòng bạn, càng cụ thể càng dễ đọc.</p><p>Viết câu hỏi xuống, chọn một kiểu trải, rồi để những lá bài kể lại theo cách của chúng.</p><p>Bài không quyết định thay bạn. Nó chỉ giúp bạn nhìn chuyện của mình từ một góc khác.</p></div><div class="spreads">${Object.entries(SP).map(([k, v]) => `<button type="button" data-set="sp" data-v="${k}" aria-pressed="${S.sp == k}">${miniDia(k)}<span><b>${v.name}</b><small>${v.d}</small></span></button>`).join('')}</div>
  <div class="form"><div class="f"><label for="q">Câu hỏi của bạn</label><input type="text" id="q" maxlength="240" autocomplete="off" placeholder="Ví dụ: Tháng tới công việc của mình ra sao?" value="${esc(S.q)}"></div>
  <div class="f"><span>Lĩnh vực</span>${chips('topic', Object.entries(TOPICS).map(([k, t]) => [k, k === 'all' ? 'Tự theo câu hỏi' : t.name]), S.topic)}</div>
  <div class="opts">${S.sp >= 9 || cross() ? `<div class="f"><span>Lá đại diện cho bạn</span>${chips('sig', [[29, 'Woman'], [28, 'Man']], S.sig)}</div>` : ''}
  ${S.sp === 36 ? `<div class="f"><span>Kiểu bàn</span>${chips('gt', [['gt8', '8 × 4 + 4'], ['gt9', '9 × 4']], S.gt)}</div>` : ''}
  ${S.sp === 5 ? `<div class="f"><span>Kiểu trải</span>${chips('five', [['line', 'Hàng ngang'], ['cross', 'Chữ thập, cho câu hỏi có hay không']], S.five)}</div>` : ''}
  ${canKey() ? `<div class="f"><span>Lá giữa</span>${chips('key', [[false, 'Bốc ngẫu nhiên'], [true, 'Đặt sẵn lá chủ đề: ' + C[keyCard()].en]], S.key)}</div>` : ''}
  <div class="f"><span>Cách bốc</span>${chips('mode', [['fan', 'Bốc bài úp'], ['own', 'Nhập bài bạn tự rút']], S.mode)}</div></div></div>`;
};
const stopAI = () => { if (busy) busy.abort(); busy = null; };
const fresh = () => { stopAI(); run++; auto = false; clearTimeout(reveal.t); S.deck = E.shuffle(); S.used = []; S.cards = Array(need()).fill(null); S.open = false; S.focus = null; S.tech = null; S.ai = []; S.note = ''; S.id = null;
  if (canKey() && S.key) S.cards[midAt()] = keyCard(); keep(); };

/* ---------- bàn bài ---------- */
const nextSlot = () => S.cards.indexOf(null);
const cell = (id, i, g) => {
  const pos = g ? `grid-row:${g.cells[i][0] + 1};grid-column:${g.cells[i][1] + 1};` : '';
  if (!id) return `<div class="slot" style="${pos}">${i + 1}</div>`;
  const wait = S.sp === 36 ? i * 45 : i * 170;
  return `<button type="button" class="cell${S.open ? '' : ' down'}" data-i="${i}" style="${pos}--d:${wait}" aria-label="${S.open ? `Vị trí ${i + 1}: ${C[id].en}, ${C[id].vi}` : `Vị trí ${i + 1}, lá úp`}"><span class="flip"><img src="${img('back')}" alt=""><img src="${img(id, S.sp === 36)}" alt=""></span>${S.sp === 36 ? `<span class="cap">${id} ${C[id].en}</span>` : ''}</button>`;
};
const board = () => { const g = layout(); return `<div class="${S.sp === 36 ? 'scroll' : ''}${S.fit ? ' fit' : ''}" id="bwrap"><div class="board ${cross() ? 's5x' : SP[S.sp].cls || S.gt}">${S.cards.map((id, i) => cell(id, i, g)).join('')}</div></div>`; };
const narrow = matchMedia('(max-width:700px)');
const fan = () => { const rows = narrow.matches ? 2 : 1, per = 36 / rows, w = narrow.matches ? 15 : 9; let h = '';
  S.deck.forEach((id, i) => { if (S.used.includes(i)) return; const r = Math.floor(i / per), k = i % per, t = k / (per - 1), a = (t - .5) * (rows > 1 ? 9 : 16), y = (t - .5) ** 2 * (rows > 1 ? 22 : 30); h += `<button type="button" data-f="${i}" aria-label="Lá úp thứ ${i + 1}" style="width:${w}%;left:${(100 - w) * t}%;top:${r * 46 + y / 2}%;transform:rotate(${a}deg)"><img src="${img('back')}" alt=""></button>`; });
  return `<div class="fan" style="aspect-ratio:${rows > 1 ? '100/54' : '100/21'}">${h}</div>`; };
const table = () => {
  const left = need() - S.cards.filter(Boolean).length, T = $('#table'); let msg, btn = '', body = '';
  if (S.open) { msg = S.q ? '“' + esc(S.q) + '”' : `Trải bài ${SP[S.sp].name}`; btn = (S.sp === 36 ? `<button class="btn alt" data-do="fit">${S.fit ? 'Phóng to' : 'Thu vừa màn hình'}</button>` : '') + '<button class="btn" data-do="again">Trải bài mới</button>'; }
  else if (!left) { msg = 'Bài đã đủ. Lật lên nhé?'; btn = '<button class="btn alt" data-do="again">Làm lại</button><button class="btn" data-do="open">Lật bài</button>'; }
  else if (S.mode === 'own') { msg = `Chọn lá cho vị trí ${nextSlot() + 1}, còn ${left} lá`; btn = '<button class="btn alt" data-do="undo">Bỏ lá vừa chọn</button><button class="btn alt" data-do="again">Làm lại</button>'; body = `<div class="pickgrid">${C.slice(1).map(c => `<button type="button" data-own="${c.id}" ${taken(c.id) ? 'disabled' : ''} aria-label="${c.id} ${c.en}"><img src="${img(c.id)}" alt="" loading="lazy"></button>`).join('')}</div>`; }
  else if (S.sp === 36) { msg = 'Chạm vào một lá để cắt bài, 36 lá sẽ được chia từ chỗ đó'; btn = '<button class="btn alt" data-do="mix">Xáo bài</button><button class="btn" data-do="rest">Chia bài</button>'; body = fan(); }
  else { msg = left === need() ? `Chạm vào ${left} lá gọi bạn` : `Còn ${left} lá nữa`; btn = '<button class="btn alt" data-do="mix">Xáo bài</button><button class="btn alt" data-do="rest">Bốc giúp mình</button>'; body = fan(); }
  const showBoard = S.sp !== 36 || S.open || !left || S.mode === 'own';
  const ex = S.open && kind();
  T.innerHTML = `<div class="bar"><div><h2>Rút bài</h2><p>${msg}</p></div><div class="btns">${btn}</div></div>` + (ex ? `<div class="chips" role="group" aria-label="Kỹ thuật đọc">${techs().map(([k, t]) => `<button type="button" data-tech="${k}" aria-pressed="${S.tech === k}">${t}</button>`).join('')}</div><div class="explore wide">${board()}<div class="panel" id="panel"></div></div>` : (S.open || !left ? board() : body + (showBoard ? board() : '')));
  if (ex) mark();
};

/* ---------- soi từng kỹ thuật ---------- */
const techs = () => [['box', 'Quanh lá'], ['time', 'Trái và phải'], ['vert', 'Trên và dưới'], ['diag', 'Đường chéo'], ['knight', 'Quân mã'], ['mirror', 'Phản chiếu'], ...(S.sp === 36 ? [['house', 'Nhà'], ['frame', 'Góc và giữa'], ['fate', 'Mở và kết']] : [['frame', 'Bốn góc']])];
const item = (a, b, label = '', text) => { const p = text ? { text } : E.pair(a, b, top()); return `<li class="it"><span class="th"><img src="${img(a)}" alt="">${b ? `<img src="${img(b)}" alt="">` : ''}</span><span><small>${label ? label + ' · ' : ''}${C[a].en}${b ? ' + ' + C[b].en : ''}${b && E.bond(a, b) ? ', ' + E.bond(a, b) : ''}</small>${p.text}</span></li>`; };
const lst = (a, one) => a.length ? `<ul class="list${one ? ' one' : ''}">${a.join('')}</ul>` : '';
const lens = () => { // trả về ô tô màu và phần chữ
  const g = E.grid(kind()), i = S.focus, id = S.cards[i], K = S.cards, pr = (a, lab) => a.map(k => item(id, K[k], lab)), n9 = S.sp === 9;
  switch (S.tech) {
    case 'box': return { a: g.box(i), t: `Các lá sát bên, tác động mạnh nhất lên ${C[id].en}.`, h: lst(pr(g.box(i)), 1) };
    case 'time': { const a = g.ray(i, 0, -1), b = g.ray(i, 0, 1); return { a, b, t: 'Bên trái là quá khứ, bên phải là hướng tới. Lá sát nhất đọc trước.', h: (a.length ? '<h3>Đã qua</h3>' + lst(pr(a), 1) : '<p>Không có lá bên trái: câu chuyện mới bắt đầu.</p>') + (b.length ? '<h3>Đang tới</h3>' + lst(pr(b), 1) : '<p>Không có lá bên phải: chuyện đang ở chặng cuối.</p>') }; }
    case 'vert': { const a = g.ray(i, -1, 0), b = g.ray(i, 1, 0); return { a, b, t: 'Phía trên là điều choán tâm trí, phía dưới là nền tảng và phần ít để ý.', h: (a.length ? '<h3>Phía trên</h3>' + lst(pr(a), 1) : '<p>Không có lá phía trên: không gì đè nặng.</p>') + (b.length ? '<h3>Phía dưới</h3>' + lst(pr(b), 1) : '<p>Không có lá phía dưới: chưa có chỗ tựa rõ.</p>') }; }
    case 'diag': { const a = [...g.ray(i, -1, -1), ...g.ray(i, 1, -1)], b = [...g.ray(i, -1, 1), ...g.ray(i, 1, 1)]; return { a, b, t: 'Nhánh trái là ảnh hưởng cũ, nhánh phải là khả năng đang mở.', h: (a.length ? '<h3>Ảnh hưởng cũ</h3>' + lst(pr(a), 1) : '') + (b.length ? '<h3>Khả năng đang mở</h3>' + lst(pr(b), 1) : '') }; }
    case 'knight': { const a = g.knight(i); return { a, t: a.length ? 'Ảnh hưởng ẩn: các lá cách một nước mã.' : 'Lá giữa ô 3×3 không có nước mã. Chạm vào một lá khác để xem.', h: lst(pr(a), 1) }; }
    case 'mirror': { const m = g.mirror(i), L = { h: 'Gương ngang', v: 'Gương dọc', d: 'Gương chéo' }, ks = Object.keys(m); return { a: ks.map(k => m[k]), t: ks.length ? 'Mặt còn lại của cùng một chuyện.' : 'Lá này nằm ngay trục gập nên không có gương.', h: lst(ks.map(k => item(id, K[m[k]], L[k])), 1) }; }
    case 'house': { const ch = E.chain(K, id), own = id === i + 1; return { a: ch.slice(1).map(x => K.indexOf(x.card)), t: own ? `${C[id].en} đang ở đúng nhà của mình, nghĩa của lá mạnh lên gấp đôi.` : `${C[id].en} nằm ở nhà ${C[i + 1].en}: chuyện này diễn ra trong lĩnh vực ${C[i + 1].house}.`, h: own ? '' : `<h3>Chuỗi nhà</h3>` + lst(ch.slice(0, 7).map(x => item(x.card, x.house === x.card ? 0 : x.house, 'nhà ' + C[x.house].en, x.house === x.card ? C[x.card].core : undefined)), 1) + (ch.length > 7 ? `<p>Chuỗi còn ${ch.length - 7} mắt nữa trước khi quay về.</p>` : '') }; }
    case 'frame': { if (n9) { const q = E.N9.corners; return { a: q, t: 'Bốn góc là hoàn cảnh bao quanh câu chuyện.', h: lst([item(K[0], K[2], 'Cạnh trên'), item(K[6], K[8], 'Cạnh dưới'), item(K[0], K[8], 'Chéo xuống'), item(K[2], K[6], 'Chéo lên')], 1) }; } const c = g.corners.map(k => K[k]), m = g.center.map(k => K[k]); return { a: g.corners, b: g.center, t: 'Bốn góc là khung, các lá giữa là lõi của cả bức tranh.', h: '<h3>Bốn góc</h3>' + lst([item(c[0], c[3], 'Chéo xuống'), item(c[1], c[2], 'Chéo lên')], 1) + '<h3>Trung tâm</h3>' + lst(m.length > 2 ? [item(m[0], m[3], 'Chéo xuống'), item(m[1], m[2], 'Chéo lên')] : [item(m[0], m[1])], 1) }; }
    case 'fate': { const f = g.first.map(k => K[k]), e = g.fate.map(k => K[k]); return { a: g.first, b: g.fate, t: 'Ba lá đầu mở ra chủ đề, các lá cuối là lời kết.', h: '<h3>Mở đầu</h3>' + lst([item(f[0], f[1]), item(f[1], f[2])], 1) + '<h3>Lời kết</h3>' + lst(e.slice(1).map((x, k) => item(e[k], x)), 1) }; }
  }
};
const mark = () => { const L = lens(), id = S.cards[S.focus]; $$('#table .cell').forEach(e => { const i = +e.dataset.i, a = L.a?.includes(i), b = L.b?.includes(i), me = i === S.focus && !['frame', 'fate'].includes(S.tech); e.className = 'cell' + (S.open ? '' : ' down') + (me ? ' me' : a ? ' a' : b ? ' b' : ' dim'); });
  $$('[data-tech]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tech === S.tech));
  $('#panel').innerHTML = `<div class="focus"><img src="${img(id)}" alt=""><div><h3>${C[id].en}</h3><p>${C[id].vi}${id === S.sig && S.sp === 36 ? ', lá đại diện cho bạn' : ''}</p><button type="button" data-open="${id}">Xem nghĩa lá này</button></div></div><p>${L.t}</p>${L.h}<p><small>Chạm vào lá khác trên bàn để soi lá đó.</small></p>`; };

/* ---------- luận giải ---------- */
const tk = () => TOPICS[top()].key;
const toneBox = v => `<div class="tone"><b>${E.toneName(v)}</b><div class="t"><i style="left:${Math.max(4, Math.min(96, 50 + v * 25))}%"></i></div><div><span>Khó</span><span>Trung tính</span><span>Thuận</span></div></div>`;
const facts = r => `<dl class="facts">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const lc = s => s[0].toLowerCase() + s.slice(1);
const dot = s => /[.!?]$/.test(s) ? s : s + '.';
// Trả lời đúng kiểu câu hỏi, chỉ dựa vào các lá đang nằm trên bàn
const answer = () => {
  const Q = ASK(S.q), K = S.cards; if (!Q) return null;
  if (Q.crisis) return { crisis: true, kind: 'cần giúp đỡ', text: 'Chuyện này quan trọng hơn một trải bài.', why: 'Nếu bạn đang nghĩ tới việc làm đau mình, hãy gọi ngay cho một người bạn tin, hoặc gọi cấp cứu 115. Bạn không phải chịu đựng một mình.' };
  let core, last, pool, L, R, first;
  if (S.sp === 36) { const g = E.grid(S.gt), key = keyCard(), i = K.indexOf(key), s = g.side(i), at = a => a.map(x => K[x]); core = key; pool = at(g.box(i)); last = s.right >= 0 ? K[s.right] : K[35]; first = s.left >= 0 ? [K[s.left], key] : [K[0], K[1]]; L = at([...g.ray(i, 0, -1), ...g.ray(i, -1, -1), ...g.ray(i, 1, -1)]); R = at([...g.ray(i, 0, 1), ...g.ray(i, -1, 1), ...g.ray(i, 1, 1)]); }
  else { pool = K; core = K[cross() ? 4 : S.sp >> 1]; last = K[{ 3: 2, 5: 4, 9: 5 }[S.sp]]; first = S.sp === 9 ? [K[3], K[4]] : [K[0], K[1]]; L = cross() ? [K[0], K[2]] : S.sp === 9 ? E.N9.cols[0].map(i => K[i]) : K.slice(0, S.sp >> 1); R = cross() ? [K[1], K[3]] : S.sp === 9 ? E.N9.cols[2].map(i => K[i]) : K.slice((S.sp >> 1) + 1); }
  const v = E.tone(pool.map(x => x).concat(last)), lv = { yes: 0, no: 1, open: 2 }[(S.sp === 36 ? E.verdict([...pool, core]) : cross() ? E.verdict(K, i => [1, 1, 1, 2, 3][i]) : E.verdict(K, i => K[i] === last ? 2 : K[i] === core ? 1.5 : 1, S.sp <= 5)).side], c = C[core], z = C[last], srt = [...new Set(pool)].filter(x => x !== core || S.sp !== 36).sort((a, b) => C[b].t - C[a].t), up = C[srt[0]], dn = C[srt[srt.length - 1]], yn = Q.bad && lv < 2 ? 1 - lv : lv;
  let text;
  if (Q.type === 'yes') text = Q.bad ? ['Bài nghiêng về có, nên bạn hãy để tâm sớm.', 'Bài nghiêng về không, điều bạn lo khó xảy ra.', 'Bài chưa ngả hẳn bên nào, điều bạn lo còn tránh được.'][yn] : ['Bài nghiêng về có.', 'Bài nghiêng về không, ít nhất là lúc này.', 'Bài chưa ngả hẳn bên nào, còn tùy bước tiếp theo của bạn.'][yn];
  if (Q.type === 'should') text = ['Bài ủng hộ, bạn có thể tiến tới.', 'Bài khuyên khoan đã.', 'Bài khuyên tìm hiểu thêm rồi hãy quyết.'][lv];
  if (Q.type === 'when') text = `Nhịp thời gian bài gợi ý: ${dot((/tùy/.test(z.time) ? C[pool.find(x => !/tùy/.test(C[x].time)) || last] : z).time)} ${['Đường đi khá thông.', 'Có trở ngại cần gỡ trước nên dễ chậm hơn.', 'Sớm hay muộn còn tùy cách bạn đi.'][lv]}${E.tempo(S.sp === 36 ? pool : K).name === 'mixed' ? ' Bài có cả lá nhanh lẫn lá chậm, nên đừng chốt một mốc cụ thể. Hỏi lại theo kiểu “trong 3 tháng tới có… không” sẽ rõ hơn.' : ''}`;
  if (Q.type === 'who') { const p = C[pool.find(x => /^[JQK]/.test(C[x].pc)) || core]; text = `Người ấy hiện lên qua lá ${p.en}: ${dot(p.who)}`; }
  if (Q.type === 'why') text = dn.t < 0 ? `Gốc của chuyện nằm ở lá ${dn.en}: ${dot(dn.n)} ${dot(dn[tk()])}` : `Gốc của chuyện: ${dot(lc(E.pair(...first, top()).text))}`;
  if (Q.type === 'how') text = `Bài gợi ý: ${dot(lc(z.tip))}`;
  if (Q.type === 'choice') { const a = L.length ? E.tone(L) : 0, b = R.length ? E.tone(R) : 0; text = Math.abs(a - b) < .3 ? 'Hai lựa chọn gần ngang nhau, bài chưa nghiêng về bên nào.' : a > b ? 'Bài nghiêng về lựa chọn bạn nhắc trước.' : 'Bài nghiêng về lựa chọn bạn nhắc sau.'; }
  if (Q.type === 'open') text = `${E.toneName(v)}. ${dot(z[tk()])}`;
  const why = [Q.type === 'choice' ? `Các lá bên trái đọc cho lựa chọn trước (${L.slice(0, 4).map(x => C[x].en).join(', ') || 'không có lá'}), bên phải cho lựa chọn sau (${R.slice(0, 4).map(x => C[x].en).join(', ') || 'không có lá'}).` : `Trọng tâm là ${c.en}. ${dot(c[tk()])}`,
    up.t > 0 ? `Điều nâng đỡ: ${up.en}, ${dot(up.n)}` : '', dn.t < 0 ? `Điều cần dè chừng: ${dn.en}, ${dot(dn.n)}` : '', Q.bad && ['yes'].includes(Q.type) ? 'Câu hỏi đang hỏi về điều không vui, nên lá khó nghĩa là có, lá sáng nghĩa là không.' : '', Q.health ? 'Với chuyện sức khỏe và pháp lý, hãy hỏi bác sĩ hoặc luật sư, đừng quyết định theo bài.' : ''].filter(Boolean).join(' ');
  return { kind: Q.name, text, why };
};
const moodRow = () => { const [k, ids] = E.mood(S.cards); return ids.length < 2 ? [] : [['Sắc thái', { act: 'Nghiêng về hành động, bài muốn bạn làm gì đó', who: 'Nghiêng về một người hoặc một hoàn cảnh cụ thể', feel: 'Nghiêng về tâm trạng, hãy để ý cảm xúc đang chi phối', time: 'Nghiêng về nhịp thời gian, nhanh chậm là điều đáng nói' }[k] + ' (' + ids.map(x => C[x].en).join(', ') + ').']]; };
const lead = (say, v, r) => { const A = answer(); return `<section class="lead"><div style="display:grid;gap:12px"><h2>${A ? 'Trả lời câu hỏi' : 'Lời bài'}</h2><p class="say">${A ? A.text : say}</p>${A ? `<p>${A.why}</p>${A.crisis ? '' : `<p>${say.replace(/^(Trọng tâm|Cốt lõi) là [^.]*\. /, '')}</p>`}` : ''}</div><div style="display:grid;gap:18px">${toneBox(v)}${facts(S.sp === 36 ? r : [...r, ...moodRow()])}</div></section>`; };
const each = ids => `<section><h2>Từng lá${top() === 'all' ? '' : ' trong chuyện ' + TOPICS[top()].name.toLowerCase()}</h2><div class="areas">${ids.map(([id, lab]) => `<div class="area"><button type="button" data-open="${id}" aria-label="Xem lá ${C[id].en}"><img src="${img(id)}" alt=""></button><div><h3>${C[id].en}</h3><p><small style="color:var(--soft)">${lab}</small></p><p>${C[id][tk()]}</p></div></div>`).join('')}</div></section>`;
const reading = () => {
  const K = S.cards, P = (a, b, l) => item(K[a], K[b], l), T = (a, b) => E.pair(K[a], K[b], top()).text;
  if (S.sp === 3) { const v = E.tone(K, i => [1, 1.5, 1.5][i]);
    return lead(`Trọng tâm là ${C[K[1]].en}: ${C[K[1]].n}. ${T(0, 1)}, rồi đi tới chỗ ${lc(T(1, 2))}.`, v, [['Thời gian', C[K[2]].time], ['Lời khuyên', C[K[2]].tip]]) +
      `<section><h2>Đọc thành câu</h2><p>Lá giữa là chủ đề, hai lá ngoài tô màu cho nó.</p>${lst([P(0, 1, 'Lá 1 và 2'), P(1, 2, 'Lá 2 và 3'), P(0, 2, 'Hai lá ngoài phản chiếu')])}</section>` + each([[K[0], 'Mở đầu'], [K[1], 'Trọng tâm'], [K[2], 'Hướng tới']]); }
  if (cross()) { const v = E.tone(K, i => [1, 1, 1, 2, 3][i]);
    return lead(`Lúc này, ${lc(T(0, 1))}. Bước đầu dẫn tới chỗ ${lc(T(2, 3))}. Lá quyết định là ${C[K[4]].en}: ${C[K[4]].n}.`, v, [['Thời gian', C[K[4]].time], ['Lời khuyên', C[K[4]].tip]]) +
      `<section><h2>Đọc thành hai câu</h2><p>Trải này đọc gộp năm lá thành một hai câu, không đọc rời từng lá. Lá giữa nặng nhất và quyết định có hay không.</p>${lst([P(0, 1, 'Hiện trạng và điều tác động'), P(2, 3, 'Bước đầu và kết quả'), P(3, 4, 'Kết quả và lời chốt')])}${E.shade(K[3]) * E.shade(K[4]) < 0 ? `<p>${E.shade(K[4]) > 0 ? 'Kết quả trước mắt khó, nhưng về sau lại là điều tốt cho bạn.' : 'Trước mắt có vẻ được, nhưng về sau khó giữ.'}</p>` : ''}</section>` +
      each([[K[0], 'Bạn lúc này'], [K[1], 'Điều giúp và điều cản'], [K[2], 'Bước đầu tiên'], [K[3], 'Kết quả gần'], [K[4], 'Lá quyết định']]); }
  if (S.sp === 5) { const v = E.tone(K, i => [1, 1, 1.5, 1, 1.5][i]);
    return lead(`Trọng tâm là ${C[K[2]].en}: ${C[K[2]].n}. Chuyện bắt đầu từ ${lc(T(0, 1))}, và đang đi tới ${lc(T(3, 4))}.`, v, [['Thời gian', C[K[4]].time], ['Lời khuyên', C[K[4]].tip]]) +
      `<section><h2>Đọc cả hàng thành câu</h2>${lst([P(0, 1, 'Nguyên do'), P(1, 2, 'Dẫn vào'), P(2, 3, 'Đi ra'), P(3, 4, 'Hướng tới')])}</section><section><h2>Phản chiếu qua lá giữa</h2>${lst([P(0, 4, 'Khung ngoài, 1 và 5'), P(1, 3, 'Bên trong, 2 và 4')])}</section>` +
      each([[K[0], 'Nguyên do'], [K[1], 'Điều dẫn tới hiện tại'], [K[2], 'Trọng tâm'], [K[3], 'Bước kế tiếp'], [K[4], 'Kết quả đang hướng tới']]); }
  if (S.sp === 9) { const v = E.tone(K, i => i === 4 ? 2 : E.N9.cross.includes(i) ? 1.4 : 1), line = (a, l) => `<div><h3 style="margin-bottom:10px">${l}</h3>${lst([P(a[0], a[1]), P(a[1], a[2])], 1)}</div>`;
    return lead(`Cốt lõi là ${C[K[4]].en}: ${C[K[4]].n}. Phía sau bạn là ${lc(T(3, 4))}. Phía trước, ${lc(T(4, 5))}.`, v, [['Thời gian', C[K[5]].time], ['Lời khuyên', C[K[5]].tip]]) +
      `<section><h2>Chữ thập quanh lá giữa</h2>${lst([P(1, 4, 'Điều đang nghĩ'), P(3, 4, 'Điều dẫn tới'), P(4, 5, 'Điều đang tới'), P(4, 7, 'Nền tảng')])}</section>
      <section><h2>Ba cột thời gian</h2><div class="areas">${line(E.N9.cols[0], 'Quá khứ')}${line(E.N9.cols[1], 'Hiện tại')}${line(E.N9.cols[2], 'Tương lai')}</div></section>
      <section><h2>Ba hàng</h2><div class="areas">${line(E.N9.rows[0], 'Trong tâm trí')}${line(E.N9.rows[1], 'Trong thực tế')}${line(E.N9.rows[2], 'Bên dưới')}</div></section>
      <section><h2>Đường chéo và bốn góc</h2>${lst([P(0, 4, 'Chéo xuống, từ quá khứ'), P(4, 8, 'Chéo xuống, tới tương lai'), P(6, 4, 'Chéo lên, từ gốc rễ'), P(4, 2, 'Chéo lên, tới mong muốn'), P(0, 8, 'Hai góc đối'), P(2, 6, 'Hai góc đối')])}</section><section><h2>Phản chiếu theo hàng</h2>${lst([P(0, 2, 'Suy nghĩ, trước và sau'), P(3, 5, 'Thực tế, trước và sau'), P(6, 8, 'Nền tảng, trước và sau')])}<p>Trải 9 lá hợp nhất với chuyện trong khoảng một tháng tới.</p></section>` +
      each([[K[4], 'Cốt lõi'], [K[3], 'Vừa qua'], [K[5], 'Sắp tới'], [K[1], 'Đang nghĩ'], [K[7], 'Nền tảng']]); }
  return tableau();
};
const AREAS = [[24, 'Tình cảm'], [25, 'Cam kết'], [35, 'Sự nghiệp'], [14, 'Việc hằng ngày'], [34, 'Tiền bạc'], [15, 'Tài sản, cấp trên'], [4, 'Gia đình'], [5, 'Sức sống'], [18, 'Bạn bè'], [27, 'Giấy tờ, tin nhắn']];
const areaOrder = () => { const t = TOPICS[top()].cards; return [...AREAS].sort((a, b) => t.includes(b[0]) - t.includes(a[0])); };
const distTxt = d => d === 1 ? 'sát ngay bên bạn' : d <= 2 ? 'gần bạn' : d === 3 ? 'cách bạn một quãng' : 'ở xa bạn';
const tableau = () => {
  const K = S.cards, g = E.grid(S.gt), me = K.indexOf(S.sig), ot = S.sig === 29 ? 28 : 29, you = K.indexOf(ot), [r, c] = g.cells[me], bx = g.box(me), v = E.tone(bx.map(i => K[i])), W = g.W, H = me + 1;
  const L = g.ray(me, 0, -1), R = g.ray(me, 0, 1), U = g.ray(me, -1, 0), D = g.ray(me, 1, 0), sd = g.side(me), pr = (a, l) => a.map(i => item(S.sig, K[i], l)), f = g.first.map(i => K[i]), fa = g.fate.map(i => K[i]), cr = g.corners.map(i => K[i]), ce = g.center.map(i => K[i]);
  const col = c / (W - 1), when = col < .3 ? 'phần tương lai rộng mở, chuyện mới bắt đầu' : col > .7 ? 'phần đã qua dài hơn, chuyện sắp khép một chặng' : 'bạn đang đứng giữa điều đã qua và điều sắp tới';
  const load = r === 0 ? 'Không có gì đè lên trên, bạn chủ động.' : r >= 3 ? 'Nhiều lá nằm trên đầu, bạn đang nghĩ nhiều và gánh nhiều.' : 'Trên và dưới khá cân, bạn vẫn giữ được nhịp.';
  const order = [...K.keys()].filter(i => i !== me).sort((a, b) => g.dist(me, a) - g.dist(me, b)), nr = order.filter(i => E.near(g.dist(me, i)) === 'near'), fr = order.filter(i => E.near(g.dist(me, i)) === 'far'), own = K.filter((id, i) => id === i + 1), cs = E.cloudSide(g, K, S.sig);
  const say = `Bài mở bằng ${lc(E.pair(f[0], f[1]).text)}, ở giữa là ${lc(E.pair(ce[0], ce[ce.length - 1]).text)}, và khép lại bằng ${lc(E.pair(fa[fa.length - 2], fa[fa.length - 1]).text)}.`;
  const [yr, yc] = g.cells[you], d = g.dist(me, you), left28 = K.indexOf(28), left29 = K.indexOf(29), face = g.cells[left28][1] < g.cells[left29][1] ? 'nhìn về phía nhau' : g.cells[left28][1] > g.cells[left29][1] ? 'đang nhìn về hai hướng khác nhau' : 'đứng thẳng hàng, cùng chung một nhịp';
  const shared = bx.filter(i => g.box(you).includes(i));
  return lead(say, v, [['Bạn ở', `hàng ${r + 1}, cột ${c + 1}, nhà ${C[H].en}`], ['Thời gian', C[fa[fa.length - 1]].time], ['Lời khuyên', C[K[sd.right >= 0 ? sd.right : fr[0] ?? 0]].tip]]) +
  `<nav class="jump" aria-label="Các phần luận giải">${[['g-you', 'Bạn'], ['g-area', 'Các mảng đời sống'], ['g-two', 'Bạn và người ấy'], ['g-near', 'Gần và xa'], ['g-frame', 'Khung và lời kết'], ['g-rows', 'Từng hàng'], ['g-house', 'Nhà']].map(([h, t]) => `<a href="#${h}" data-jump="${h}">${t}</a>`).join('')}</nav>
  <section id="g-you"><h2>Bạn trong bức tranh</h2><p>${C[S.sig].en} đứng ở cột ${c + 1} trên ${W}: ${when}. ${load} Lá nằm trong nhà ${C[H].en}, nên lúc này ${C[H].house} đang chi phối bạn nhiều nhất.</p>
    <h3>Ngay quanh bạn</h3>${lst(pr(bx))}
    ${L.length ? `<h3>Đã qua</h3>${lst(L.map((i, k) => k ? item(K[i], K[L[k - 1]]) : item(K[i], S.sig)))}` : ''}${R.length ? `<h3>Đang tới</h3>${lst(R.map((i, k) => item(k ? K[R[k - 1]] : S.sig, K[i])))}` : ''}
    ${U.length ? `<h3>Đang choán tâm trí</h3>${lst(pr(U))}` : ''}${D.length ? `<h3>Nền tảng bên dưới</h3>${lst(pr(D))}` : ''}
    <h3>Ảnh hưởng ẩn, theo nước mã</h3>${lst(pr(g.knight(me)))}</section>
  <section id="g-area"><h2>Các mảng đời sống</h2><div class="areas">${areaOrder().map(([id, t]) => { const i = K.indexOf(id), s = g.side(i), ds = g.dist(me, i), nb = [s.left, s.right, s.up, s.down].filter(x => x >= 0), tv = E.tone(g.box(i).map(x => K[x])); const q = [s.right, s.left, s.down, s.up].filter(x => x >= 0 && K[x] !== S.sig).slice(0, 2).map(x => x === s.left || x === s.up ? E.pair(K[x], id, id === 24 || id === 25 ? 'love' : id === 35 || id === 14 ? 'work' : id === 34 || id === 15 ? 'money' : '').text : E.pair(id, K[x], id === 24 || id === 25 ? 'love' : id === 35 || id === 14 ? 'work' : id === 34 || id === 15 ? 'money' : '').text); return `<div class="area"><button type="button" data-open="${id}" aria-label="Xem lá ${C[id].en}"><img src="${img(id)}" alt=""></button><div><h3>${t}</h3><p>${C[id].en} ở nhà ${C[i + 1].en}, ${distTxt(ds)}. ${E.toneName(tv)}.</p><p>${q.join('. ')}.</p>${(x => x ? `<p>${x}</p>` : '')(E.trad(g, K, S.sig, id).text)}<p><small style="color:var(--soft)">${(m => m.length ? 'Điểm gặp với bạn: ' + m.map(x => C[K[x]].en).join(', ') + '. ' : '')(g.meet(me, i))}Quân mã: ${g.knight(i).map(x => C[K[x]].en).join(', ') || 'không có'}</small></p></div></div>`; }).join('')}</div></section>
  <section id="g-two"><h2>Bạn và người ấy</h2><p>${C[ot].en} ${distTxt(d)}, ở ${yc > c ? 'phía tương lai' : yc < c ? 'phía quá khứ' : 'cùng cột'}${yr < r ? ', nằm cao hơn bạn nên đang có tiếng nói mạnh hơn' : yr > r ? ', nằm thấp hơn bạn nên bạn đang nắm nhịp' : ', ngang hàng với bạn'}. Hai lá ${face}. ${shared.length ? 'Cả hai cùng chạm vào ' + shared.map(i => C[K[i]].en).join(', ') + '.' : 'Hai người chưa có lá chung nào ở giữa.'}</p>${lst(g.box(you).filter(i => K[i] !== S.sig).slice(0, 8).map(i => item(ot, K[i])))}${(m => m.length ? `<h3>Điểm gặp mặt</h3><p>Nơi hàng của người này cắt cột của người kia, cho biết điều đang nằm giữa hai người.</p>${lst(m.map(i => item(K[i], 0, C[K[i]].kw, C[K[i]].love)))}` : '')(g.meet(me, you))}<p><small style="color:var(--soft)">Nếu câu hỏi không có người ấy, hãy đọc lá này như một người quan trọng xuất hiện trong chuyện.</small></p></section>
  <section id="g-near"><h2>Gần và xa</h2><p>Theo lối đọc cổ, khoảng cách, hướng đứng và lá kề bên làm nghĩa của lá thay đổi. ${cs === 'light' ? 'Bạn đứng phía mặt sáng của Clouds: chuyện mù mờ sẽ tan.' : cs === 'dark' ? 'Bạn đứng phía mặt tối của Clouds: hãy cẩn thận với hiểu lầm.' : 'Bạn đứng thẳng cột với Clouds: chuyện sáng tối còn chưa ngã ngũ.'}</p>
    <h3>Gần bạn</h3>${lst(nr.filter(i => K[i] !== ot).map(i => item(K[i], 0, '', E.trad(g, K, S.sig, K[i]).text)))}<h3>Năm lá nặng đang chạm vào đâu</h3>${lst([6, 7, 8, 23, 36].map(id => { const i = K.indexOf(id), t = AREAS.filter(([a]) => g.box(i).includes(K.indexOf(a))).map(x => x[1].toLowerCase()); return item(id, 0, distTxt(g.dist(me, i)), t.length ? 'Đang chạm vào: ' + t.join(', ') + '.' : 'Không kề mảng đời sống nào, ảnh hưởng nhẹ.'); }))}<details><summary>Các lá xa hơn có điều cần nói</summary>${lst(order.filter(i => !nr.includes(i) && K[i] !== ot && E.trad(g, K, S.sig, K[i]).text).map(i => item(K[i], 0, E.near(g.dist(me, i)) === 'far' ? 'xa' : 'quãng giữa', E.trad(g, K, S.sig, K[i]).text)))}</details></section>
  <section id="g-frame"><h2>Khung và lời kết</h2>${S.gt === 'gt8' ? '<p>Bốn lá cuối thường được đọc cho khoảng 8 tới 12 tuần tới, có người xem là lời khuyên chốt lại cả bàn.</p>' : ''}${cr.includes(S.sig) ? '<p>Lá của bạn nằm ở góc: việc bạn làm sắp tới có ảnh hưởng lớn tới cả bức tranh.</p>' : cr.includes(ot) ? `<p>${C[ot].en} nằm ở góc: người này đang chi phối câu chuyện.</p>` : ''}${ce.includes(4) ? '<p>House nằm ngay trung tâm: chuyện nhà đang là điều cần giải quyết.</p>' : ''}${lst([item(f[0], f[1], 'Mở đầu'), item(f[1], f[2], 'Mở đầu'), ...([6, 14, 23, 36].includes(f[2]) ? [item(f[2], K[3], 'Lá thứ tư, vì lá thứ ba là lá khó')] : []), item(cr[0], cr[3], 'Góc chéo xuống'), item(cr[1], cr[2], 'Góc chéo lên'), ...(ce.length > 2 ? [item(ce[0], ce[3], 'Trung tâm'), item(ce[1], ce[2], 'Trung tâm')] : [item(ce[0], ce[1], 'Trung tâm')]), ...fa.slice(1).map((x, k) => item(fa[k], x, S.gt === 'gt8' ? 'Dòng số mệnh' : 'Lời kết'))])}</section>
  <section id="g-rows"><h2>Từng hàng, đọc từ hai đầu vào giữa</h2>${[0, 1, 2, 3].map(q => { const a = g.cells.map((z, i) => z[0] === q ? K[i] : 0).filter(Boolean); return `<details><summary>Hàng ${q + 1}: ${C[a[0]].en} tới ${C[a[a.length - 1]].en}</summary>${lst(a.slice(0, a.length >> 1).map((x, i) => item(x, a[a.length - 1 - i])))}</details>`; }).join('')}</section>
  <section id="g-house"><h2>Nhà</h2>${own.length ? `<p>Về đúng nhà mình, nghĩa mạnh gấp đôi: ${own.map(i => C[i].en).join(', ')}.</p>` : '<p>Không có lá nào về đúng nhà mình trong lần trải này.</p>'}<h3>Chuỗi nhà của bạn</h3>${lst(E.chain(K, S.sig).slice(0, 7).map(x => x.card === x.house ? item(x.card, 0, 'đúng nhà', C[x.card].core) : item(x.card, x.house, 'nhà ' + C[x.house].en)))}
    <details><summary>Cả 36 nhà</summary>${lst(K.map((id, i) => item(id, 0, `Nhà ${i + 1} ${C[i + 1].en}`, `Trong chuyện ${C[i + 1].house}: ${C[id].n}`)))}</details></section>`;
};
const read = () => {
  const R = $('#read'); if (!S.open) { R.innerHTML = ''; return; }
  R.innerHTML = reading().replace('</section>', `</section><section class="ai" id="ai" ${sample ? '' : 'hidden'}><h2>Luận sâu theo câu hỏi</h2><p>Các lá được nối thành một câu chuyện liền mạch theo câu hỏi của bạn. Có câu hỏi thì phần này tự chạy sau khi lật bài, và bạn có thể hỏi tiếp.</p><div class="out" id="out" aria-live="polite"></div><div class="btns"><button class="btn" data-do="ai" id="aibtn">Luận bài chi tiết</button></div><form class="ask" id="ask" hidden><input type="text" id="askq" maxlength="400" autocomplete="off" aria-label="Hỏi thêm" placeholder="Hỏi thêm về trải bài này"><button class="btn">Hỏi</button></form></section>`) +
    `<section><h2>Ghi chú và lưu lại</h2><textarea id="note" aria-label="Ghi chú" placeholder="Điều bạn thấy, cảm nhận, hoặc muốn kiểm lại sau">${esc(S.note)}</textarea><div class="btns"><button class="btn" data-do="save">${S.id ? 'Cập nhật nhật ký' : 'Lưu vào nhật ký'}</button><button class="btn alt" data-do="copy">Chép kết quả</button></div></section>`;
  aiDraw();
};

/* ---------- luận sâu ---------- */
const nm = id => `${C[id].vi} (${C[id].en})`;
const factsText = () => { const K = S.cards, o = [`Người hỏi đang băn khoăn về: ${S.q || '(không nêu câu hỏi, đọc tổng quan)'}`, `Lĩnh vực: ${TOPICS[top()].name}`, `Kiểu trải bài: ${SP[S.sp].name}${cross() ? ', hình chữ thập' : ''}`]; const H = harm(); if (H.length) o.push('Hướng tác động: ' + H.join('. ') + '.'); const A = answer(); if (A) o.push(`Kiểu câu hỏi: ${A.kind}`, `Trang đã trả lời ngắn cho người hỏi: ${A.text}`);
  if (cross()) o.push(`Trải chữ thập Pháp. 1, người hỏi lúc này: ${nm(K[0])}. 2, điều giúp và cản: ${nm(K[1])}. 3, bước đầu: ${nm(K[2])}. 4, kết quả gần: ${nm(K[3])}. 5, lá quyết định có hay không: ${nm(K[4])}. Hãy gộp thành một hai câu, không đọc rời.`);
  else if (S.sp <= 5) o.push('Các lá từ trái sang phải: ' + K.map(nm).join(', '), `Lá trọng tâm: ${nm(K[(S.sp - 1) / 2])}`, 'Phản chiếu: ' + (S.sp === 3 ? `${nm(K[0])} với ${nm(K[2])}` : `${nm(K[0])} với ${nm(K[4])}; ${nm(K[1])} với ${nm(K[3])}`));
  else { const g = E.grid(kind()); for (let r = 0; r < (S.sp === 9 ? 3 : 5); r++) { const row = g.cells.map((q, i) => q[0] === r ? nm(K[i]) : 0).filter(Boolean); if (row.length) o.push(`Hàng ${r + 1}: ` + row.join(' | ')); }
    if (S.sp === 9) o.push(`Cốt lõi: ${nm(K[4])}${S.key ? ' (được đặt sẵn làm lá chủ đề)' : ''}`, 'Cột trái là quá khứ, cột giữa hiện tại, cột phải tương lai; hàng trên là tâm trí, giữa là thực tế, dưới là nền tảng.', ...[0, 2, 6, 8].map(i => `Quân mã của ${nm(K[i])}: ${g.knight(i).map(x => nm(K[x])).join(', ')}`));
    else { const about = i => `nhà ${C[i + 1].en}; sát bên: ${g.box(i).map(x => nm(K[x])).join(', ')}; quân mã: ${g.knight(i).map(x => nm(K[x])).join(', ')}; phản chiếu: ${Object.values(g.mirror(i)).map(x => nm(K[x])).join(', ')}`, me = K.indexOf(S.sig), L = (a, t) => o.push(`${t}: ${a.map(x => nm(K[x])).join(', ') || 'không có'}`);
      o.push(`Lá đại diện người hỏi: ${nm(S.sig)}, ${about(me)}`); L(g.ray(me, 0, -1), 'Quá khứ, gần tới xa'); L(g.ray(me, 0, 1), 'Tương lai, gần tới xa'); L(g.ray(me, -1, 0), 'Phía trên, tâm trí'); L(g.ray(me, 1, 0), 'Phía dưới, nền tảng'); L(g.corners, 'Bốn góc'); L(g.center, 'Trung tâm'); L(g.first, 'Ba lá đầu'); L(g.fate, 'Lời kết');
      o.push('Luật cổ, các lá gần người hỏi: ' + g.cells.map((_, i) => i).filter(i => i !== me && g.dist(me, i) <= 2).map(i => `${C[K[i]].en}: ${E.trad(g, K, S.sig, K[i]).text}`).join(' '));
      o.push('Chuỗi nhà của lá đại diện: ' + E.chain(K, S.sig).slice(0, 7).map(x => `${C[x.card].en} ở nhà ${C[x.house].en}`).join(' → ')); areaOrder().slice(0, 6).forEach(([id, t]) => { const i = K.indexOf(id); o.push(`${t}, ${nm(id)}, cách người hỏi ${g.dist(me, i)} ô, điểm gặp với người hỏi: ${g.meet(me, i).map(x => nm(K[x])).join(', ') || 'không có'}, ${about(i)}`); }); } }
  const near2 = S.sp <= 5 && !cross() ? K.slice(1).map((x, i) => `${C[K[i]].en} + ${C[x].en}: ${E.pair(K[i], x, top()).text}${E.bond(K[i], x) ? ' (' + E.bond(K[i], x) + ')' : ''}`) : []; if (near2.length) o.push('Các cặp liền nhau: ' + near2.join('; '));
  return o.join('\n'); };
// hướng tác động của ba lá khó, theo đúng tranh của bộ bài này
const harm = () => { const K = S.cards, g = layout(), o = [], side = i => g?.side ? g.side(i) : cross() ? null : { left: i - 1, right: i + 1 < K.length ? i + 1 : -1 };
  K.forEach((id, i) => { const n = side(i); if (!n) return; const L = n.left >= 0 ? K[n.left] : 0, Rr = n.right >= 0 ? K[n.right] : 0;
    if (id === 10) o.push(L ? `Mũi Lưỡi Hái chĩa về bên trái, cắt vào ${nm(L)}` : 'Mũi Lưỡi Hái chĩa ra ngoài, không cắt vào lá nào');
    if (id === 6) o.push([Rr && `Mặt tối của Mây phủ lên ${nm(Rr)}`, L && `mặt sáng quay về ${nm(L)}`].filter(Boolean).join(', '));
    if (id === 23) o.push(L ? `Chuột đang gặm nhấm lá đứng trước nó là ${nm(L)}` : 'Chuột đứng đầu, sự hao mòn đã có từ trước'); }); return o; };
const PATHS = () => S.sp === 3 ? 'Kể theo trình tự thời gian: nguyên nhân ban đầu, nút thắt, rồi kết quả ngã ngũ.'
  : cross() ? 'Trải chữ thập: gộp năm lá thành một mạch, bắt đầu từ tình trạng của người hỏi, điều giúp và cản, bước đầu, kết quả gần, rồi chốt bằng lá quyết định.'
  : S.sp === 5 ? 'Bắt đầu từ lá giữa là trọng tâm đang diễn ra, soi ngược về hai lá bên trái là gốc rễ vừa qua, rồi nhìn sang hai lá bên phải là hướng sắp tới, cuối cùng đối chiếu lá 1 với lá 5.'
  : S.sp === 9 ? 'Tóm chủ đề ở lá trung tâm, sau đó xâu chuỗi từ quá khứ sang tương lai qua các hàng và cột để người hỏi thấy toàn cảnh.'
  : 'Grand Tableau: mở bằng ba lá đầu và bốn lá trung tâm để nêu chủ đề, rồi kể quanh lá đại diện: điều đã qua, điều đang bủa quanh, điều sắp tới. Chọn hai hoặc ba mảng đời sống sát câu hỏi nhất để đi sâu, đừng điểm danh đủ 36 lá. Khép bằng bốn lá cuối. Dùng phần "Luật cổ" trong dữ liệu khi xét gần xa.';
const RULE = () => `Bạn là một reader Petit Lenormand dày dạn kinh nghiệm, sắc sảo nhưng ấm áp và gần gũi. Bạn đang ngồi đối diện, trò chuyện trực tiếp với người hỏi để giúp họ nhìn rõ bức tranh thực tế. Xưng "mình", gọi "bạn".

GIỌNG VĂN
Nói như người thật: ngôn ngữ đời thường, có cảm xúc, có đồng cảm. Tuyệt đối không viết kiểu báo cáo hay công thức như "Lá 1 mang ý nghĩa là..., lá 2 bổ nghĩa cho lá 1".
Kể thành một câu chuyện liền mạch. Đan hình ảnh các lá vào dòng kể thay vì giải thích từng từ khóa rời rạc. Dùng từ nối mượt, mỗi lần một khác, đừng lặp mẫu câu có sẵn.
Thẳng thắn, thực tế. Nói vào việc ngoài đời: tiền bạc, tin nhắn, cuộc gặp, sự trì hoãn, người có ý đồ. Có gì nói nấy, không tô hồng, không an ủi chung chung, cũng không hù dọa.
Nhịp tự nhiên: có câu ngắn tạo điểm nhấn, có câu phân tích sâu. Chỉ viết đoạn văn thường. Không tiêu đề, không gạch đầu dòng, không in đậm, không bảng, không emoji.
Gọi tên lá bằng tiếng Việt cho gần gũi, lần đầu nhắc thì kèm tên tiếng Anh trong ngoặc để người hỏi nhìn ra lá trên bàn, ví dụ Lá Thư (Letter).

CÁCH ĐỌC, áp dụng ngầm, không giảng thuật ngữ
Chỉ đọc bài xuôi, không dùng nghĩa Tarot. Ghép các lá cạnh nhau thành sự việc cụ thể, lá trước là chuyện chính, lá sau cho biết chuyện đó ra sao. Ví dụ Lá Thư với Chìa Khóa là một tin nhắn hay giấy tờ quan trọng sắp mở ra nút thắt, Con Cáo với Chiếc Nhẫn là một thỏa thuận có toan tính.
Thứ tự đổi nghĩa: Ngôi Sao rồi Quan Tài là hy vọng tắt, Quan Tài rồi Ngôi Sao là hy vọng mới. Lá tốt gặp lá khó đứng sau là bị cản, lá khó gặp lá tốt đứng sau là qua khó tới sáng, chuyện khó gặp Quan Tài hay Lưỡi Hái phía sau là chuyện khó đang được khép lại.
Để ý hướng tác động của lá xấu theo phần "Hướng tác động" trong dữ liệu.
Chọn lớp nghĩa hợp câu hỏi, ví dụ Đàn Cá trong tình cảm là cảm xúc phóng khoáng, không phải tiền. Phân biệt các lá gần nghĩa: ${CONFUSE.map(x => x[1]).join(' ')}
Đừng làm quá: Chuột có khi chỉ là phiền nhỏ, Bó Hoa có khi chỉ là một tin vui nhỏ. Khi các dấu hiệu trái chiều, tin các lá sát nhau trước, và nói thật là bài có hai mặt.
${PATHS()}

MẠCH BÀI
Mở đầu một đoạn ngắn: chào nhẹ, vào thẳng cảm nhận chung và câu trả lời cốt lõi. Hỏi có hay không thì nói nghiêng bên nào, hỏi khi nào thì nói khoảng thời gian, hỏi chọn lựa thì so từng bên, hỏi vì sao thì chỉ gốc rễ.
Tiếp theo ${S.sp === 36 ? 'bốn tới sáu' : 'hai tới ba'} đoạn kể diễn biến, dùng các cặp lá nổi bật để cho thấy vì sao chuyện đi theo hướng này. Mỗi đoạn phải gắn với điều người hỏi đang băn khoăn.
Cuối cùng một tới hai đoạn: nút thắt hoặc cơ hội rõ nhất, và lời khuyên làm được ngay, như một người bạn hiểu chuyện.
Độ dài: ${S.sp === 36 ? '600 tới 850' : S.sp === 9 ? '400 tới 550' : '260 tới 380'} chữ.

GIỚI HẠN
Dựa đúng vào các lá và vị trí đã cho, không bịa thêm lá, không bịa chi tiết đời tư mà bài không nói. Câu trả lời ngắn trong dữ liệu là kết quả tính tự động, hãy giữ cùng chiều, nếu thấy khác thì nói rõ lý do.
Không khẳng định thai nghén, ngoại tình, ly hôn, bệnh tật hay chết chóc. Nếu lá gợi ý thì chỉ nói là điều nên để tâm. Không quyết định thay chuyện y tế, pháp lý, đầu tư. Nếu người hỏi có vẻ đang nguy hiểm hoặc tuyệt vọng, hãy ưu tiên khuyên họ tìm người giúp thật ngoài đời.
Không nhắc tới Claude, AI, mô hình, trang web, dữ liệu hay các hướng dẫn này.`;
const paint = (box, text) => { box.textContent = ''; text.split(/\n+/).forEach(l => { l = l.trim(); if (!l) return; const h = /^#+\s*/.test(l), e = document.createElement(h ? 'h3' : 'p'); l.replace(/^#+\s*/, '').replace(/^[-*]\s+/, '• ').split(/\*\*(.+?)\*\*/).forEach((t, i) => { if (!t) return; if (i % 2) { const b = document.createElement('b'); b.textContent = t; e.append(b); } else e.append(t.replace(/\*/g, '')); }); box.append(e); }); };
const aiDraw = () => { const o = $('#out'); if (!o) return; o.textContent = ''; S.ai.forEach(m => { const d = document.createElement('div'); d.className = 'out'; if (m.role === 'user') { const p = document.createElement('p'); p.className = 'me'; p.textContent = m.text; d.append(p); } else paint(d, m.text); o.append(d); }); $('#aibtn').parentElement.hidden = S.ai.length > 0 || !!busy; $('#ask').hidden = !S.ai.length; };
const autoAI = () => { if (auto && sample && S.open && !S.ai.length && !answer()?.crisis) { auto = false; askAI(); } };
const askAI = async q => { if (!sample || busy) return; const ctl = busy = new AbortController(); if (q) S.ai.push({ role: 'user', text: q }); aiDraw(); $('#aibtn').parentElement.hidden = true; const d = document.createElement('div'); d.className = 'out'; d.innerHTML = '<p>Đang xem các lá bài…</p>'; $('#out').append(d);
  const msgs = [{ role: 'user', content: RULE() + '\n\nTHÔNG TIN TRẢI BÀI\n' + factsText() + '\n\nHãy luận trải bài này.' }, ...S.ai.map(m => ({ role: m.role, content: m.role === 'user' ? m.text + '\n(Trả lời như đang nói chuyện, vẫn giọng kể ấy, tối đa 180 chữ, dựa trên đúng trải bài này.)' : m.text }))];
  try { const r = await sample(msgs, { signal: ctl.signal, onText: ({ text }) => { if (d.isConnected) paint(d, text); } }); if (ctl.signal.aborted) return; S.ai.push({ role: 'assistant', text: r.text }); keep(); if (S.id) persist(); aiDraw(); }
  catch (e) { if (ctl.signal.aborted) return; if (q) S.ai.pop(); aiDraw(); if (e?.code === 'not_granted') { toast('Bạn chưa cho phép phần luận sâu chạy.'); } else toast(e?.code === 'rate_limited' ? 'Phần luận sâu đang bận, thử lại sau ít phút.' : 'Chưa luận được, bạn thử lại nhé.'); if (q && $('#askq')) $('#askq').value = q; }
  finally { if (busy === ctl) { busy = null; aiDraw(); } } };

/* ---------- nhật ký ---------- */
const LS = { async all() { try { return JSON.parse(localStorage.getItem('enchanted-log') || '[]'); } catch { return []; } }, async put(e) { const a = (await LS.all()).filter(x => x.id !== e.id); a.unshift(e); localStorage.setItem('enchanted-log', JSON.stringify(a)); }, async del(id) { localStorage.setItem('enchanted-log', JSON.stringify((await LS.all()).filter(x => x.id !== id))); } };
store = LS;
const entry = () => ({ id: S.id, at: S.at, sp: S.sp, q: S.q, topic: S.topic, sig: S.sig, gt: S.gt, five: S.five, key: S.key, cards: S.cards, note: S.note, ai: S.ai });
const persist = async () => { try { await store.put(JSON.parse(JSON.stringify(entry()))); return true; } catch { toast('Chưa lưu được. Bạn chép kết quả ra ngoài để giữ nhé.'); return false; } };
const when = t => new Date(t).toLocaleString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
let logs = [];
const journal = async () => { const V = $('#v-nhat-ky'); V.className = 'page'; if (!V.innerHTML) V.innerHTML = '<h2>Nhật ký</h2><p>Đang mở…</p>'; try { logs = (await store.all()).sort((a, b) => b.at - a.at); } catch { V.innerHTML = '<h2>Nhật ký</h2><p>Chưa mở được nhật ký. Bạn tải lại trang và thử lần nữa.</p>'; return; }
  V.innerHTML = '<h2>Nhật ký</h2>' + (logs.length ? `<ul class="log">${logs.map(e => `<li><div class="row"><div><h3>${esc(e.q || 'Trải bài ' + SP[e.sp].name)}</h3><time>${when(e.at)} · ${SP[e.sp].name} · ${TOPICS[topOf(e)]?.name || ''}</time></div><div class="btns"><button class="btn alt" data-load="${esc(e.id)}">Mở lại</button><button class="btn alt" data-del="${esc(e.id)}">Xóa</button></div></div><div class="th">${(e.sp === 36 ? e.cards.slice(0, 3).concat(e.cards.slice(-4)) : e.cards).map(id => `<img src="${img(+id)}" alt="${C[+id].en}">`).join('')}</div>${e.note ? `<p>${esc(e.note)}</p>` : ''}</li>`).join('')}</ul>` : `<div class="empty"><img src="${img(26)}" alt=""><div class="prose"><p>Chưa có trải bài nào được lưu. Sau khi lật bài, bấm “Lưu vào nhật ký” ở cuối phần luận giải để giữ lại và so với điều xảy ra sau đó.</p><p><a href="#trai-bai">Bốc bài ngay</a></p></div></div>`); };

/* ---------- bộ bài, kiến thức, chi tiết ---------- */
let F = { s: '', t: 'all' }; const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const libGrid = () => { const a = C.slice(1).filter(c => (F.t === 'all' || (F.t === 'pos' ? c.t > 0 : F.t === 'neg' ? c.t < 0 : c.t === 0)) && norm(`${c.id} ${c.en} ${c.vi} ${c.kw} ${c.pc}`).includes(norm(F.s))); $('#lib').innerHTML = a.map(c => `<button type="button" data-open="${c.id}"><img src="${img(c.id, false)}" alt="Lá ${c.en}" loading="lazy" width="680" height="1088"><b>${c.id}. ${c.en}</b><small>${c.vi}, ${c.pc}<br>${c.kw}</small></button>`).join('') || '<p>Không có lá nào khớp. Thử từ khác, ví dụ “tiền” hoặc “Ring”.</p>'; };
const library = () => { const V = $('#v-bo-bai'); V.className = 'page'; if ($('#lib')) return; V.innerHTML = `<h2>Bộ bài 36 lá</h2><div class="filter"><input type="search" id="find" aria-label="Tìm lá bài" placeholder="Tìm tên, từ khóa, số"><div class="chips" role="group">${[['all', 'Tất cả'], ['pos', 'Thuận'], ['mid', 'Trung tính'], ['neg', 'Khó']].map(([k, t]) => `<button type="button" data-ft="${k}" aria-pressed="${F.t === k}">${t}</button>`).join('')}</div></div><div class="lib" id="lib"></div>`; libGrid(); };
const learn = () => { const V = $('#v-kien-thuc'); V.className = 'page'; if (V.innerHTML) return; const art = a => a.map(([h, d, ...p]) => `<article>${d}<div><h3>${h}</h3>${p.map(x => `<p>${x}</p>`).join('')}</div></article>`).join('');
  V.innerHTML = `<h2>Đọc Lenormand như đọc một câu</h2><div class="prose"><p>Lenormand khác Tarot ở chỗ lá bài ít khi đứng một mình. Lá trước là chủ thể, lá sau bổ nghĩa cho nó. Letter + Heart là thư tình, còn Heart + Letter là tình cảm được nói ra bằng chữ. Bài không đọc lá ngược.</p><p>Bộ bài bắt nguồn từ Das Spiel der Hoffnung (The Game of Hope), một trò chơi in ở Nuremberg khoảng năm 1800. Tên bà Marie Anne Lenormand được gắn vào sau này. Hình lá bài tây ở góc mỗi lá là dấu vết của trò chơi ấy: các lá J, Q, K thường được đọc thành người thật trong câu chuyện.</p></div>
  <h2>Trải nhỏ</h2><div class="tech">${art(LEARN.small)}</div>
  <div class="band"><div class="page" style="padding:0"><h2>Grand Tableau, mười một lớp đọc</h2><p>Ô đỏ rượu là lá đại diện cho bạn. Ô hồng và ô xanh là các lá cần đọc ở mỗi lớp. Trong phần Trải bài, bạn bấm từng kỹ thuật để thấy chúng sáng lên trên bàn thật.</p><div class="tech">${art(LEARN.gt)}</div></div></div>
  <h2>Những lá dễ nhầm</h2><ul class="list">${CONFUSE.map(([ids, t]) => `<li class="it"><span class="th">${ids.map(x => `<img src="${img(x)}" alt="">`).join('')}</span><span><small>${ids.map(x => C[x].en).join(', ')}</small>${t}</span></li>`).join('')}</ul>
  <h2>Chỗ các trường phái không giống nhau</h2><div class="prose"><ul><li><b>Lá công việc.</b> Châu Âu thường dùng Anchor, nhiều người đọc ở Mỹ dùng Fox, có nơi dùng Moon theo lối Bỉ. App xem Anchor là sự nghiệp, Fox là việc hằng ngày.</li><li><b>Clouds.</b> Mặt sáng, mặt tối tùy tranh từng bộ. Trong bộ này mặt sáng ở bên trái, mặt tối ở bên phải.</li><li><b>Lily.</b> Có nơi đọc là bình yên và đức hạnh, có nơi đọc là gợi cảm hoặc gia tộc.</li><li><b>Thời gian.</b> Không có bảng chuẩn. App chỉ gợi ý nhanh, chậm và mùa.</li><li><b>Gần và xa.</b> Bản gốc không ghi số ô. App theo cách của Lozzy's Lenormand: gần là 1 tới 2 ô, xa là từ 5 ô. Bản gốc cũng gọi lá bên trái trên bàn là "bên phải" của nhân vật, nên phần trái phải có thể đọc khác nhau.</li><li><b>Có hay không.</b> Mức nghiêng từng lá dựa trên bảng của Soultarot và của Tự học Lenormand. Hai bảng khớp nhau ở chín lá khó. Chỗ lệch nhau, như Anchor, app để trung tính. Cách cộng điểm và mốc quyết định do app đặt ra. Nhiều người đọc khuyên nên hỏi câu mở sẽ rõ hơn.</li><li><b>Hàng của trải 9 lá.</b> Labyrinthos lấy hàng làm tâm trí, thực tế, nền tảng. lenormand.io lấy hàng làm quá khứ, hiện tại, kết quả.</li><li><b>Lá trọng tâm.</b> App lấy lá giữa. Có người lấy lá đầu tiên, vì đó là lá ngẫu nhiên nhất, rồi để các lá sau bổ nghĩa dần. Bạn chọn cách nào cũng được, miễn quyết trước khi xem bài.</li><li><b>Mang thai.</b> Có người đọc Stork + Child, có người đọc Birds + Child. App chỉ xem đây là gợi ý, không kết luận.</li><li><b>Trái phải, trên dưới.</b> Có trường phái cho lá bên phải mạnh hơn bên trái, lá phía trên mạnh hơn phía dưới.</li><li><b>Đếm lá.</b> Có người đếm mỗi 5 hoặc 7 lá từ lá đại diện, Andy Boroveshengra đếm theo 9 và 13. Các cách không thống nhất nên app không dùng.</li></ul></div>
  <h2>Sách và tài liệu miễn phí</h2><div class="prose"><p>App được đối chiếu với những nguồn dưới đây, rồi viết lại bằng lời riêng.</p><ul>${LEARN.src.map(([t, u, d]) => `<li><a href="${u}">${t}</a>. ${d}</li>`).join('')}</ul></div>`; };
const detail = id => { const c = C[id], D = $('#dlg'), i = S.open ? S.cards.indexOf(id) : -1; let ctx = ''; if (i >= 0) { const nb = kind() ? (g => { const s = g.side(i); return [s.left, s.right, s.up, s.down]; })(E.grid(kind())) : [i - 1, i + 1].map(x => S.cards[x] ? x : -1); ctx = `<h3>Trong trải bài của bạn</h3>` + lst(nb.map((x, k) => x < 0 || x === undefined ? '' : k % 2 ? item(id, S.cards[x]) : item(S.cards[x], id)).filter(Boolean), 1); }
  D.innerHTML = `<div class="dl"><img src="${img(id, false)}" alt="Lá ${c.en}"><div class="body"><div class="nav"><button type="button" data-open="${(id + 34) % 36 + 1}" aria-label="Lá trước">Trước</button><button type="button" data-open="${id % 36 + 1}" aria-label="Lá sau">Sau</button><button type="button" data-do="close">Đóng</button></div><div><h2>${c.en}</h2><p>${c.vi}, lá số ${id}, ${c.pc}</p></div><p>${c.core}</p>${ctx}${(z => z.length ? `<h3>Dễ nhầm với</h3>${z.map(x => `<p>${x[1]}</p>`).join('')}` : '')(CONFUSE.filter(x => x[0].includes(id)))}<h3>Theo lĩnh vực</h3>${facts([['Tình cảm', c.love], ['Công việc', c.work], ['Tiền bạc', c.money], ['Nội tâm', c.self]])}<h3>Khi ghép và khi trải lớn</h3>${facts([['Từ khóa', c.kw], ['Đứng trước', c.n], ['Đứng sau', c.m], ['Chỉ người', c.who], ['Thời gian', c.time], ['Nhà', c.house], ['Gần bạn', c.near], ['Xa bạn', c.far], ['Lời khuyên', c.tip]])}</div></div>`; if (!D.open) D.showModal(); D.scrollTop = 0; };
const summary = () => `${SP[S.sp].name}${S.q ? ' · ' + S.q : ''}\n` + (S.sp === 36 ? factsText() : S.cards.map(nm).join(', ')) + '\n\n' + $$('#read .say, #read .list .it span:last-child').slice(0, 30).map(e => e.innerText.replace(/\n+/g, ': ')).join('\n') + (S.ai.length ? '\n\n' + S.ai.map(m => (m.role === 'user' ? 'Hỏi: ' : '') + m.text).join('\n\n') : '') + (S.note ? '\n\nGhi chú: ' + S.note : '');

/* ---------- điều khiển ---------- */
const wait = ms => new Promise(f => setTimeout(f, ms));
const mid = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width]; };
// Xáo: gom thành chồng, tách đôi đan vào nhau hai lần, rồi xòe ra lại
const shuffleFx = async () => { const F = $('#table .fan'); if (!F || calm.matches) return; const [cx, cy] = mid(F), bs = $$('button', F), w = bs[0].offsetWidth, D = 1900; F.classList.add('busy');
  bs.forEach((b, i) => { const [x, y] = mid(b), dx = cx - x, dy = cy - y, base = b.style.transform, j = (i % 7 - 3) * .7, side = i < bs.length / 2 ? -1 : 1, odd = i % 2 ? 1 : -1;
    const at = (ox, oy, rot) => `translate(${dx + ox}px,${dy + oy}px) rotate(${rot}deg)`, st = -i * .25;
    b.animate([{ transform: base }, { transform: at(0, st, j), offset: .2 }, { transform: at(side * w * .75, st - 6, side * 7), offset: .32 }, { transform: at(0, st, j), offset: .44 }, { transform: at(odd * w * .75, st - 6, odd * 7), offset: .56 }, { transform: at(0, st, -j), offset: .68 }, { transform: at(0, st, 0), offset: .74 }, { transform: base }], { duration: D - 250, delay: (i % 18) * 14, easing: 'ease-in-out', fill: 'backwards' }); });
  await wait(D); F.classList.remove('busy'); };
// Rút: lá rời quạt, bay theo đường cong xuống đúng ô
const flyFx = (el, [x, y, w], delay = 0, ms = 620) => { const [a, b, W] = mid(el), dx = x - a, dy = y - b, k = w / W; el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})`, zIndex: 5 }, { transform: `translate(${dx * .55}px,${dy * .75 - 46}px) scale(${(k + 1) / 2 * 1.08}) rotate(${dx > 0 ? 7 : -7}deg)`, offset: .45, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: ms, delay, easing: 'cubic-bezier(.35,.1,.25,1)', fill: 'backwards' }); };
const draw = f => { const btn = $(`[data-f="${f}"]`); let id = S.deck[f]; S.used.push(f); if (taken(id)) { const j = S.deck.findIndex((x, k) => !S.used.includes(k) && !taken(x)); id = S.deck[j]; S.deck[j] = S.deck[f]; S.deck[f] = id; }
  const k = nextSlot(), from = mid(btn); S.cards[k] = id; btn.style.visibility = 'hidden'; const t = document.createElement('template'); t.innerHTML = cell(id, k, layout()); const el = t.content.firstChild; $$('#table .board > *')[k].replaceWith(el);
  if (!calm.matches) flyFx(el, from); const left = S.cards.filter(x => !x).length; $('#table .bar p').textContent = left ? `Còn ${left} lá nữa` : 'Đủ bài rồi'; };
const finish = async () => { const me = run; $('#table .fan')?.classList.add('busy'); await wait(calm.matches ? 0 : 760); if (me === run) reveal(); };
const reveal = from => { const me = run, gt = S.sp === 36, old = $('#table .board')?.getBoundingClientRect(); S.focus = gt ? S.cards.indexOf(S.sig) : S.sp === 9 ? 4 : null; S.tech = 'box'; S.open = false; if (gt) S.fit = narrow.matches; S.at = Date.now(); table(); $('#table .btns').style.visibility = 'hidden'; $('#table .bar p').textContent = gt && from ? 'Đang chia bài…' : 'Đang lật bài…'; $('#table').scrollIntoView({ block: 'start', behavior: 'instant' });
  const mv = !calm.matches, B = $('#table .board'); let hold = 60;
  if (mv && gt && from) { const b = $('#bwrap').getBoundingClientRect(), pt = [b.left + b.width / 2, b.top + 40, from[2]]; $('#bwrap').style.overflow = 'visible'; $$('#table .cell').forEach((e, i) => flyFx(e, pt, i * 45, 420)); hold = 520; }
  else if (mv && old) { const n = B.getBoundingClientRect(); B.animate([{ transform: `translate(${old.left - n.left}px,${old.top - n.top}px)` }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); hold = 520; }
  setTimeout(() => { if (me !== run) return; S.open = true; $$('#table .cell').forEach(e => e.classList.remove('down')); reveal.t = setTimeout(() => { if (me !== run) return; table(); read(); keep(); auto = !!S.q.trim(); autoAI(); }, mv ? (gt ? 2300 : S.sp * 170 + 700) : 50); }, hold); };
const put = id => { const k = nextSlot(); if (k < 0) return; S.cards[k] = id; };
const deal = () => { const c = mid($('#table [data-f]')); S.cards = [...S.deck]; reveal(c); };
const act = { again() { fresh(); setup(); table(); read(); $('#setup').scrollIntoView({ block: 'start' }); }, async mix() { fresh(); table(); const me = run; await shuffleFx(); if (me === run) toast('Đã xáo bài'); }, async rest() { const me = run; $$('#table [data-do]').forEach(b => { if (b.dataset.do !== 'again') b.disabled = true; }); if (!S.used.length) await shuffleFx(); if (me !== run) return; if (S.sp === 36) return deal();
    $('#table .fan').classList.add('busy'); const pool = S.deck.map((_, i) => i).filter(i => !S.used.includes(i)); while (nextSlot() >= 0) { draw(pool.splice(E.rnd(pool.length), 1)[0]); await wait(calm.matches ? 0 : 300); if (me !== run) return; } finish(); }, open() { reveal(); }, undo() { for (let i = S.cards.length - 1; i >= 0; i--) if (S.cards[i] && !(canKey() && S.key && i === midAt())) { S.cards[i] = null; break; } table(); }, fit() { S.fit = !S.fit; table(); }, close() { $('#dlg').close(); }, ai() { askAI(); },
  async save() { S.note = $('#note').value; if (!S.id) S.id = 'r' + Date.now().toString(36) + E.rnd(1e6).toString(36); if (await persist()) { toast('Đã lưu vào nhật ký'); $('[data-do=save]').textContent = 'Cập nhật nhật ký'; keep(); } else if (!logs.some(x => x.id === S.id)) S.id = null; },
  async copy() { S.note = $('#note').value; try { await navigator.clipboard.writeText(summary()); toast('Đã chép'); } catch { toast('Trình duyệt không cho chép.'); } } };
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target === $('#dlg')) $('#dlg').close(); return; } const d = b.dataset;
  if (d.jump) { e.preventDefault(); $('#' + d.jump).scrollIntoView(); }
  else if (d.set) { let v = d.v; if (d.set === 'sp' || d.set === 'sig') v = +v; if (d.set === 'key') v = v === 'true'; S[d.set] = v; if (S.open && d.set === 'topic') { if (canKey() && S.key) { fresh(); table(); } } else { fresh(); table(); } setup(); read(); keep(); $(`[data-set="${d.set}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); }
  else if (d.f) { if (b.closest('.busy')) return; const i = +d.f; if (S.sp === 36) { S.deck = S.deck.slice(i).concat(S.deck.slice(0, i)); deal(); } else if (nextSlot() >= 0) { draw(i); if (done()) finish(); } }
  else if (d.own) { put(+d.own); if (done()) reveal(); else table(); }
  else if (d.i) { if (!S.open) return; if (kind()) { S.focus = +d.i; if (['frame', 'fate'].includes(S.tech)) S.tech = 'box'; mark(); keep(); } else detail(S.cards[+d.i]); }
  else if (d.tech) { S.tech = d.tech; mark(); keep(); }
  else if (d.open) detail(+d.open);
  else if (d.ft) { F.t = d.ft; $$('[data-ft]').forEach(x => x.setAttribute('aria-pressed', x === b)); libGrid(); }
  else if (d.load) { const x = logs.find(l => l.id === d.load); if (x) { stopAI(); run++; auto = false; clearTimeout(reveal.t); S = { ...S, five: 'line', ...JSON.parse(JSON.stringify(x)), open: true, tech: 'box', used: [] }; S.focus = S.sp === 36 ? S.cards.indexOf(S.sig) : S.sp === 9 ? 4 : null; setup(); table(); read(); location.hash = 'trai-bai'; keep(); } }
  else if (d.del) { if (!d.sure) { d.sure = 1; b.textContent = 'Xóa thật?'; setTimeout(() => { if (b.isConnected) { delete d.sure; b.textContent = 'Xóa'; } }, 4000); } else { try { await store.del(d.del); if (S.id === d.del) S.id = null; toast('Đã xóa'); } catch { toast('Chưa xóa được, thử lại nhé.'); } journal(); } }
  else if (d.do) act[d.do]?.();
});
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; keep(); } if (e.target.id === 'note') { S.note = e.target.value; keep(); } if (e.target.id === 'find') { F.s = e.target.value; libGrid(); } });
document.addEventListener('change', e => { if (e.target.id !== 'q') return;
  if (S.open && $('#read').innerHTML) { $('#table .bar p').textContent = S.q ? '“' + S.q + '”' : 'Trải bài ' + SP[S.sp].name; const had = S.ai.length; stopAI(); read(); if (S.q.trim() && sample && !answer()?.crisis) { if (had) askAI(S.q); else { auto = true; autoAI(); } } }
  else if (!S.open && canKey() && S.key && !S.cards.includes(keyCard())) { const m = midAt(); S.cards[m] = keyCard(); const t = document.createElement('template'); t.innerHTML = cell(S.cards[m], m, layout()); $$('#table .board > *')[m].replaceWith(t.content.firstChild); $('[data-set=key][data-v=true]').textContent = 'Đặt sẵn lá chủ đề: ' + C[keyCard()].en; } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'ask') { const q = $('#askq').value.trim(); if (q && !busy) { $('#askq').value = ''; askAI(q); } } });
document.addEventListener('keydown', e => { if ($('#dlg').open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) $$('#dlg .nav button')[e.key === 'ArrowLeft' ? 0 : 1].click(); });
narrow.addEventListener('change', () => { if (!S.open && !$('#table .busy')) table(); });
const VIEWS = { 'trai-bai': null, 'bo-bai': library, 'kien-thuc': learn, 'nhat-ky': journal };
const route = () => { let h = location.hash.slice(1); if (!(h in VIEWS)) h = 'trai-bai'; for (const k in VIEWS) $('#v-' + k).hidden = k !== h; $$('.top nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); VIEWS[h]?.(); scrollTo(0, 0); };
addEventListener('hashchange', route);

const start = d => {
  if (!d?.cards) try { d = JSON.parse(localStorage.getItem('enchanted-last') || 'null'); } catch {}
  const good = d && SP[d.sp] && Array.isArray(d.cards);
  if (good) S = { ...S, ...d };
  if (!(good && S.open && done())) fresh();
  setup(); table(); read(); route();
};
const hot = window.claude?.hot; hot?.snapshot?.(() => { const { deck, used, ...r } = S; return r; });
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

// khả năng của nền tảng: có thì dùng, không có thì trang vẫn chạy đủ
const use = n => { try { return Promise.resolve(window.claude?.use?.(n)).catch(() => null); } catch { return Promise.resolve(null); } };
use('sample').then(s => { if (s) { sample = s; const a = $('#ai'); if (a) a.hidden = false; autoAI(); } });
Promise.all([use('db'), use('user')]).then(async ([db, user]) => { if (!db || !user) return; const id = await user.id(); if (!id) return; const col = db.collection('data/users/' + id);
  const DB = { async all() { const s = await col.orderBy('at', 'desc').limit(200).get(); return s.docs.map(x => ({ ...x.data(), id: x.id })); }, async put(e) { const { id: k, ...r } = e; await db.doc('data/users/' + id + '/' + k).set(r); }, async del(k) { await db.doc('data/users/' + id + '/' + k).delete(); } };
  try { for (const e of await LS.all()) { await DB.put(e); await LS.del(e.id); } } catch { return; } store = DB; if (!$('#v-nhat-ky').hidden) journal(); });
}
