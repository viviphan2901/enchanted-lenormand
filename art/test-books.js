const E=require('../docs/engine.js');let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log((v?'đạt  ':'HỎNG ')+n)};
let miss=[];for(let a=1;a<37;a++)for(let b=1;b<37;b++)if(a!==b&&!E.pair(a,b).known)miss.push(a+'-'+b);ok('đủ 630 cặp có lời riêng, thiếu: '+miss.slice(0,20),!miss.length);
// Bàn bài mẫu in trong tờ hướng dẫn cổ (bản in lặp số 20 và thiếu 30; lời giải cho biết ô phía trên là 30)
const K=[9,32,3,16,31,5,30,22,12,4,24,28,29,13,1,2,19,21,20,15,33,18,23,34,14,10,25,27,17,35,26,11,8,6,7,36],g=E.grid('gt8'),me=K.indexOf(29),s=g.side(me);
ok('bàn mẫu đủ 36 lá',new Set(K).size===36);ok('Sun trên đầu',K[s.up]===31);ok('Key dưới chân',K[s.down]===33);ok('Man và Child hai bên',K[s.left]===28&&K[s.right]===13);
ok('Lily và Bouquet ở hàng trên',[30,9].every(x=>g.cells[K.indexOf(x)][0]===0));
for(const x of [31,33,6,25,30,27,19])console.log('  ',E.C[x].en,E.trad(g,K,29,x).text);
ok('Sun gần = vui',/Hạnh phúc/.test(E.trad(g,K,29,31).text));ok('Key gần = thành',/thành/.test(E.trad(g,K,29,33).text));
// luật có điều kiện trên bàn dựng tay
const put=(o)=>{const a=Array(36).fill(0);for(const k in o)a[k]=o[k];const rest=[...Array(36)].map((_,i)=>i+1).filter(x=>!a.includes(x));return a.map(x=>x||rest.shift())};
ok('Ring phải tốt',/tốt đẹp/.test(E.trad(g,put({11:29,13:25}),29,25).text));ok('Ring trái xa đứt',/đứt/.test(E.trad(g,put({14:29,8:25}),29,25).text));
ok('Letter kề Clouds buồn',/buồn/.test(E.trad(g,put({0:29,20:27,21:6}),29,27).text));ok('Lily trên/dưới',/ngay thẳng/.test(E.trad(g,put({19:29,11:30,31:6}),29,30).text)&&/bị thử/.test(E.trad(g,put({11:29,19:30,0:6}),29,30).text));
for(const n of [3,5,9]){const c={yes:0,no:0,open:0};for(let i=0;i<20000;i++){const a=E.shuffle().slice(0,n);c[E.verdict(a,i=>i===n-1?2:i===(n>>1)?1.5:1).side]++}console.log(n+' lá: có',c.yes/200+'%','không',c.no/200+'%','chưa rõ',c.open/200+'%')}
const N=E.grid('gt9');let u=0;for(let i=0;i<500;i++){const a=E.shuffle();for(let x=1;x<37;x++)if(x!==29){const t=E.trad(i%2?N:g,a,29,x);if(!(t.n==='mid'&&t.text===''||/[.]$/.test(t.text)))u++}}ok('mọi luật ra câu trọn vẹn',!u);

// Bàn Grand Tableau mẫu trên blog Tự học Lenormand, có phản hồi thật; dựng lại từ lời luận
{const K=[12,15,25,13,4,11,28,27,1,6,16,14,3,35,10,17,7,33,9,8,5,36,31,20,30,34,18,32,2,19,29,21,22,24,26,23],g=E.grid('gt8'),at=x=>K.indexOf(x),nm=a=>a.map(i=>K[i]).sort((a,b)=>a-b).join();
ok('bàn blog đủ 36',new Set(K).size===36);ok('quân mã của Woman: Tree, Anchor, Stork, Book',nm(g.knight(at(29)))==='5,17,26,35');
ok('điểm gặp Book và Woman là Clover',nm(g.meet(at(26),at(29)))==='2');ok('điểm gặp Fox và Letter có Child',g.meet(at(14),at(27)).some(i=>K[i]===13));ok('điểm gặp Crossroads và Woman là Dog',nm(g.meet(at(22),at(29)))==='18');
ok('Woman ở nhà Sun, Fox ở nhà Birds',at(29)===30&&at(14)===11);ok('chuỗi nhà: Key, Dog, Letter, Coffin, Garden, Heart',E.chain(K,33).map(x=>x.card).slice(0,6).join()==='33,18,27,8,20,24');}
ok('Stars+Coffin khác Coffin+Stars',/tắt/.test(E.pair(16,8).text)&&/mới/.test(E.pair(8,16).text));
ok('Fish+Mice theo lĩnh vực',/phai/.test(E.pair(34,23,'love').text)&&/Tiền/.test(E.pair(34,23,'money').text));
ok('Clouds+Coffin là hết mù mờ',/chấm dứt/.test(E.pair(6,8).text)&&E.bond(6,8)==='chuyện khó khép lại'&&E.verdict([31,6,8],()=>1,true).v>E.verdict([31,6,8]).v);
for(const t of ['','love','work','money'])for(let a=1;a<37;a++)for(let b=1;b<37;b++)if(a!==b&&!E.pair(a,b,t).known)ok('thiếu '+a+'-'+b+t,0);
{const c={yes:0,no:0,open:0};for(let i=0;i<20000;i++)c[E.verdict(E.shuffle().slice(0,5),i=>[1,1,1,2,3][i]).side]++;console.log('chữ thập: có',c.yes/200,'không',c.no/200,'chưa rõ',c.open/200)}
process.exit(bad?1:0);
