/* ---------- Cycle ----------
   Works out periods, likely next dates and the days around ovulation from the days someone marked. All on the phone.
   Estimates only: ovulation is taken as 14 days before the next period, and the fertile days as the five before it and the day itself. */
const CYCLE_SOURCES = {nichd:['NICHD, menstrual irregularities','https://www.nichd.nih.gov/health/topics/menstruation/conditioninfo/irregularities'],owh:['US Office on Women’s Health, your menstrual cycle','https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle'],nhs:['NHS, fertility in the menstrual cycle','https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/'],hopkins:['Johns Hopkins, your monthly fertility window','https://www.hopkinsmedicine.org/health/wellness-and-prevention/calculating-your-monthly-fertility-window']};
const FLOW = ['None','Light','Medium','Heavy'], SIGNS = [['cramps','Cramps'],['spot','Spotting'],['head','Headache'],['back','Back pain'],['tender','Tender breasts'],['bloat','Bloating'],['skin','Acne'],['crave','Cravings'],['tired','Tired'],['energy','Full of energy']], MOODS = [['happy','Happy'],['calm','Calm'],['low','Low'],['irrit','Irritable'],['anx','Anxious']];
const dayNo = k=>{ const [y,m,d] = k.split('-').map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); }, dayKey = n=> new Date(n*864e5).toISOString().slice(0,10);
const middle = a=>{ const s = [...a].sort((x,y)=> x-y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h-1]+s[h])/2); };
/* Days of flow with at most one missed day between them are one period. */
function periodsOf(days){ const out = []; Object.keys(days).filter(k=> days[k].f > 0).map(dayNo).sort((a,b)=> a-b).forEach(n=>{ const p = out[out.length-1]; if(p && n-p.e <= 2) p.e = n; else out.push({s:n,e:n}); }); return out.map(p=>({...p,n:p.e-p.s+1})); }
function cycleInfo(c,today){
  const T = dayNo(today), P = periodsOf(c.days).filter(p=> p.s <= T), last = P[P.length-1], gaps = P.slice(1).map((p,i)=> p.s-P[i].s).filter(g=> g >= 15 && g <= 90).slice(-6), ended = P.filter(p=> p.e < T-1).slice(-6);
  const len = gaps.length ? middle(gaps) : c.len||28, plen = ended.length ? middle(ended.map(p=> p.n)) : c.plen||5, spread = gaps.length > 1 ? Math.max(...gaps)-Math.min(...gaps) : 0, known = gaps.length, margin = known < 2 ? 3 : Math.max(1,Math.min(7,Math.ceil(spread/2)));
  const r = {periods:P,gaps,len,plen,spread,known,margin,marks:{},day:null,next:null,late:0,on:false,quiet:false,varied:spread >= 10}; if(!last) return r;
  r.last = last; r.day = T-last.s+1; r.on = last.e === T || last.e === T-1 && last.n < plen; r.quiet = T-last.s >= 90; const put = (n,v)=>{ const k = dayKey(n); if(!r.marks[k]) r.marks[k] = v; };
  P.forEach(p=>{ for(let n = p.s; n <= p.e; n++) r.marks[dayKey(n)] = 'p'; });
  const around = s=>{ if(c.bc) return; put(s-14,'o'); for(let n = s-19; n < s-14; n++) put(n,'f'); };
  P.slice(1).forEach((p,i)=>{ const g = p.s-P[i].s; if(g >= 21 && g <= 45) around(p.s); });
  if(r.quiet) return r;
  const due = last.s+len; r.late = Math.max(0,T-due); r.next = r.late ? T : due; r.left = r.next-T;
  if(r.on) for(let n = T+1; n < last.s+plen; n++) put(n,'pp');
  for(let k = 0; k < 4; k++){ const s = r.next+k*len; if(!r.late || k) around(s); else around(due); for(let n = s; n < s+plen; n++) if(n > T || n === T && !r.on) put(n,'pp'); }
  r.ov = r.next-14; return r;
}
/* Fixed rules for when a doctor should be asked. Nothing here is a diagnosis. */
function cycleFlags(c,i,age){
  const out = [], teen = age && age < 18; if(i.quiet && !c.bc) out.push(['No period logged for three months. If you’re not pregnant, breastfeeding or past menopause, see a doctor.','owh']);
  if(i.periods.slice(-3).some(p=> p.n > 7)) out.push(['A recent period lasted more than 7 days. If that keeps happening, ask a doctor.','nichd']);
  if(i.known >= 2 && i.len < 21) out.push(['Your cycles are usually shorter than 21 days. It’s worth asking a doctor why.','nichd']);
  if(i.known >= 2 && i.len > 38 && !teen) out.push(['Your cycles are usually longer than 38 days. It’s worth asking a doctor why.','owh']);
  return out;
}
