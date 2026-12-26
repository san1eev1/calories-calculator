/* ---------- Cycle ----------
   Works out periods, likely next dates and the days around ovulation from the days someone marked. All on the phone.
   Estimates only: ovulation is taken as 14 days before the next period, and the fertile days as the five before it and the day itself,
   with two days more on each side, because the time from ovulation to the next period differs by 2 to 3 days from cycle to cycle
   (612,613 cycles, Bull 2019; 7,043 women, Sohda 2017). */
const CYCLE_SOURCES = {acog:['ACOG, abnormal bleeding','https://www.acog.org/womens-health/faqs/abnormal-uterine-bleeding'],irreg:['NHS, irregular periods','https://www.nhs.uk/conditions/irregular-periods/'],missed:['NHS, missed or late periods','https://www.nhs.uk/conditions/stopped-or-missed-periods/'],heavy:['NHS, heavy periods','https://www.nhs.uk/conditions/heavy-periods/'],pain:['NHS, period pain','https://www.nhs.uk/conditions/period-pain/'],pms:['NHS, PMS','https://www.nhs.uk/conditions/pre-menstrual-syndrome/'],meno:['NHS, menopause','https://www.nhs.uk/conditions/menopause/symptoms/'],sohda:['Sohda 2017, 7,043 women','https://pmc.ncbi.nlm.nih.gov/articles/PMC5725625/'],bull:['Bull 2019, 612,613 cycles','https://pmc.ncbi.nlm.nih.gov/articles/PMC6710244/'],johnson:['Johnson 2018, apps and ovulation','https://www.tandfonline.com/doi/full/10.1080/03007995.2018.1475348'],nichd:['NICHD, menstrual irregularities','https://www.nichd.nih.gov/health/topics/menstruation/conditioninfo/irregularities'],owh:['US Office on Women’s Health, your menstrual cycle','https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle'],nhs:['NHS, fertility in the menstrual cycle','https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/'],hopkins:['Johns Hopkins, your monthly fertility window','https://www.hopkinsmedicine.org/health/wellness-and-prevention/calculating-your-monthly-fertility-window']};
const FLOW = ['None','Light','Medium','Heavy'], SIGNS = [['cramps','Cramps'],['spot','Spotting'],['head','Headache'],['back','Back pain'],['tender','Tender breasts'],['bloat','Bloating'],['skin','Acne'],['crave','Cravings'],['tired','Tired'],['energy','Full of energy'],['sleep','Poor sleep'],['clot','Large clots'],['soak','Pad full in 1 to 2 hours']], MOODS = [['happy','Happy'],['calm','Calm'],['low','Feeling low'],['irrit','Irritable'],['anx','Anxious']];
const dayNo = k=>{ const [y,m,d] = k.split('-').map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); }, dayKey = n=> new Date(n*864e5).toISOString().slice(0,10);
const middle = a=>{ const s = [...a].sort((x,y)=> x-y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h-1]+s[h])/2); };
/* Days of flow with at most one missed day between them are one period. */
/* Bleeding again within 9 days of the start is the same period. From then until day 15 it is bleeding in between, never a new cycle. */
function periodsOf(days){ const out = []; Object.keys(days).filter(k=> days[k].f > 0).map(dayNo).sort((a,b)=> a-b).forEach(n=>{ const p = out[out.length-1]; if(p && (n-p.e <= 2 || n-p.s <= 9)) p.e = n; else if(!p || n-p.s >= 15) out.push({s:n,e:n}); }); return out.map(p=>({...p,n:p.e-p.s+1})); }
function cycleInfo(c,today){
  const T = dayNo(today), P = periodsOf(c.days).filter(p=> p.s <= T), last = P[P.length-1], gaps = P.slice(1).map((p,i)=> p.s-P[i].s).filter(g=> g >= 15 && g <= 90).slice(-6), ended = P.filter(p=> p.e < T-1).slice(-6);
  const len = gaps.length ? middle(gaps) : c.len||28, plen = ended.length ? middle(ended.map(p=> p.n)) : c.plen||5, spread = gaps.length > 1 ? Math.max(...gaps)-Math.min(...gaps) : 0, known = gaps.length, margin = known < 2 ? 3 : Math.max(1,Math.min(7,Math.ceil(spread/2)));
  const r = {periods:P,gaps,len,plen,spread,known,margin,marks:{},day:null,next:null,late:0,on:false,quiet:false,varied:spread >= 10}; if(!last) return r;
  r.last = last; r.day = T-last.s+1; r.on = last.e === T || last.e === T-1 && last.n < plen; r.quiet = T-last.s >= 90; const put = (n,v)=>{ const k = dayKey(n); if(!r.marks[k]) r.marks[k] = v; };
  P.forEach(p=>{ for(let n = p.s; n <= p.e; n++) r.marks[dayKey(n)] = 'p'; });
  const around = s=>{ if(c.bc) return; put(s-14,'o'); for(let n = s-21; n <= s-12; n++) put(n,'f'); };
  P.slice(1).forEach((p,i)=>{ const g = p.s-P[i].s; if(g >= 21 && g <= 45) around(p.s); });
  if(r.quiet) return r;
  const due = last.s+len; r.late = Math.max(0,T-due); r.next = r.late ? T : due; r.left = r.next-T;
  if(r.on) for(let n = T+1; n < last.s+plen; n++) put(n,'pp');
  for(let k = 0; k < 4; k++){ const s = r.next+k*len; if(!r.late || k) around(s); else around(due); for(let n = s; n < s+plen; n++) if(n > T || n === T && !r.on) put(n,'pp'); }
  r.ov = r.next-14; return r;
}
/* Fixed rules for when a doctor should be asked. Nothing here is a diagnosis. */
function cycleFlags(c,i,age){
  const out = [], teen = age && age < 18, older = age >= 45, days = c.days||{}; if(i.quiet && !c.bc) out.push(['No period logged for three months. If you’re not pregnant, breastfeeding or past menopause, see a doctor.','missed']);
  else if(i.late >= 7 && !c.bc) out.push(['Your period is more than a week late. Common reasons are pregnancy, stress, a change in weight and hard exercise. If you could be pregnant, take a test.','missed']);
  if(i.periods.slice(-3).some(p=> p.n > 7)) out.push(['A recent period lasted more than 7 days. Ask a doctor about it.','heavy']);
  let heavy = 0; i.periods.slice(-3).forEach(p=>{ for(let n = p.s; n <= p.e; n++){ const d = days[dayKey(n)]; if(d && d.s.some(k=> k === 'soak' || k === 'clot')) heavy++; } }); if(heavy >= 2) out.push(['You’ve logged heavy bleeding more than once. It can lower your iron, and it can be treated, so ask a doctor.','heavy']);
  if(!c.bc && i.last){ const spots = Object.keys(days).filter(k=>{ const n = dayNo(k); return !days[k].f && days[k].s.includes('spot') && n > i.last.s-90 && n >= i.periods[0].s && !i.periods.some(p=> n >= p.s-3 && n <= p.e+3); }).length; if(spots >= 2) out.push(['You’ve logged spotting between periods. Ask a doctor about it.','irreg']); }
  if(i.known >= 2 && i.len < 21) out.push(['Your cycles are usually shorter than 21 days. It’s worth asking a doctor why.','irreg']);
  if(i.known >= 2 && i.len > 35 && !teen) out.push(['Your cycles are usually longer than 35 days. It’s worth asking a doctor why.','irreg']);
  else if(i.known >= 3 && i.spread > 9 && !teen && !older && !c.bc) out.push(['Your cycles differ by more than 9 days. That’s often harmless, but ask a doctor if it keeps happening.','acog']);
  return out;
}
