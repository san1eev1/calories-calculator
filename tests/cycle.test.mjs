// Periods, estimates and doctor rules.  node tests/cycle.test.mjs
import fs from 'fs'; import assert from 'assert';
const L = new Function(fs.readFileSync('cycle.js','utf8')+';return {cycleInfo,cycleFlags,periodsOf,dayNo,dayKey}')(), T = '2026-12-25', at = n=> L.dayKey(L.dayNo(T)-n);
const make = (starts,len = 5)=>{ const days = {}; starts.forEach(s=>{ for(let i = 0; i < len; i++) if(s-i >= 0) days[at(s-i)] = {f:2,s:[],m:[]}; }); return {days}; };
let i = L.cycleInfo(make([]),T); assert.equal(i.last,undefined); assert.deepEqual(i.marks,{});
i = L.cycleInfo(make([94,66,38,10]),T); assert.deepEqual([i.known,i.len,i.plen,i.day,i.left,i.late,i.margin],[3,28,5,11,18,0,1]); assert.equal(i.marks[at(-18)],'pp'); assert.equal(i.marks[at(-4)],'o'); assert.equal(i.marks[at(1)],'f'); assert.equal(i.marks[at(10)],'p'); assert.equal(i.marks[at(24)],'o','the past is estimated too');
i = L.cycleInfo(make([10]),T); assert.deepEqual([i.known,i.len,i.margin],[0,28,3]); i = L.cycleInfo({...make([10]),len:33},T); assert.equal(i.left,23);
i = L.cycleInfo({...make([94,66,38,10]),bc:true},T); assert(!Object.values(i.marks).some(x=> x === 'f' || x === 'o'));
i = L.cycleInfo(make([60,32]),T); assert.deepEqual([i.late,i.left],[4,0]); assert.equal(i.marks[T],'pp');
i = L.cycleInfo(make([30,2]),T); assert(i.on); assert.equal(i.marks[at(-1)],'pp','the rest of a running period is expected');
i = L.cycleInfo(make([128,98]),T); assert(i.quiet); assert(!Object.values(i.marks).includes('pp')); assert.match(L.cycleFlags({},i,30)[0][0],/three months/); assert.equal(L.cycleFlags({bc:true},i,30).length,0);
i = L.cycleInfo(make([64,46,28,10]),T); assert.match(L.cycleFlags({},i,30)[0][0],/shorter than 21/); i = L.cycleInfo(make([90,48,5]),T); assert.match(L.cycleFlags({},i,30)[0][0],/longer than 35/); assert.equal(L.cycleFlags({},i,15).length,0);
for(const [gap,re] of [[35,null],[36,/longer than 35/],[21,null],[20,/shorter than 21/]]){ i = L.cycleInfo(make([10+gap*2,10+gap,10]),T); const f = L.cycleFlags({},i,30); re ? assert.match(f[0][0],re) : assert.equal(f.length,0,'gap '+gap); }
i = L.cycleInfo(make([64,36]),T); assert.equal(i.late,8); assert.match(L.cycleFlags({},i,30)[0][0],/week late.*take a test/); assert.equal(L.cycleFlags({bc:true},i,30).length,0);
{ const c = make([94,66,38,10]); c.days[at(9)].s.push('soak'); assert.equal(L.cycleFlags(c,L.cycleInfo(c,T),30).length,0,'once is not a pattern'); c.days[at(8)].s.push('clot'); assert.match(L.cycleFlags(c,L.cycleInfo(c,T),30)[0][0],/heavy bleeding/); }
{ const c = make([94,66,38,10]); c.days[at(24)] = {f:0,s:['spot'],m:[]}; c.days[at(11)] = {f:0,s:['spot'],m:[]}; assert.equal(L.cycleFlags(c,L.cycleInfo(c,T),30).length,0,'just before a period is common'); c.days[at(52)] = {f:0,s:['spot'],m:[]}; assert.match(L.cycleFlags(c,L.cycleInfo(c,T),30)[0][0],/between periods/); }
i = L.cycleInfo(make([115,90,55,30,2]),T); assert.match(L.cycleFlags({},i,30)[0][0],/differ by more than 9/); assert.equal(L.cycleFlags({},i,48).length,0,'common near menopause');
i = L.cycleInfo(make([94,66,38,10]),T); assert.deepEqual([1,0,-1,-2,-3,-4].map(n=> i.marks[at(n)]),['f','f','f','f','f','o'],'five days before ovulation and the day itself'); assert.deepEqual([2,-5].map(n=> i.marks[at(n)]),[undefined,undefined]);
i = L.cycleInfo(make([40,12],9),T); assert.match(L.cycleFlags({},i,30)[0][0],/more than 7 days/); i = L.cycleInfo(make([110,85,50,10]),T); assert(i.varied); assert(i.margin > 3);
{ const d = make([10]).days; delete d[at(8)]; assert.equal(L.periodsOf(d).length,1,'one missed day is still the same period'); }
console.log('ok cycle');
