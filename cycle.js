/* ---------- Cycle ----------
   Works out periods, likely next dates and the days around ovulation from the days someone marked. All on the phone.
   Estimates only: ovulation is taken as 14 days before the next period, and the fertile days as the five before it and the day itself,
   with two days more on each side, because the time from ovulation to the next period differs by 2 to 3 days from cycle to cycle
   (612,613 cycles, Bull 2019; 7,043 women, Sohda 2017). */
const CYCLE_SOURCES = {five:['NHS, 5 steps to mental wellbeing','https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/'],tips:['NHS, mental wellbeing tips','https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/top-tips-to-improve-your-mental-wellbeing/'],tss:['NHS, toxic shock syndrome','https://www.nhs.uk/conditions/toxic-shock-syndrome/'],mcnulty:['McNulty 2020, 78 studies','https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/'],pcosn:['NHS, PCOS','https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/'],whoc:['WHO, cervical cancer','https://www.who.int/news-room/fact-sheets/detail/cervical-cancer'],whob:['WHO, breast cancer','https://www.who.int/news-room/fact-sheets/detail/breast-cancer'],osteo:['NHS, osteoporosis','https://www.nhs.uk/conditions/osteoporosis/'],menot:['NHS, menopause, things you can do','https://www.nhs.uk/conditions/menopause-and-perimenopause/things-you-can-do/'],joint:['NHS, joint pain','https://www.nhs.uk/conditions/joint-pain/'],per:['NHS, periods','https://www.nhs.uk/conditions/periods/'],breast:['NHS, breast pain','https://www.nhs.uk/symptoms/breast-pain/'],anaem:['NHS, iron deficiency anaemia','https://www.nhs.uk/conditions/iron-deficiency-anaemia/'],acog:['ACOG, abnormal bleeding','https://www.acog.org/womens-health/faqs/abnormal-uterine-bleeding'],irreg:['NHS, irregular periods','https://www.nhs.uk/conditions/irregular-periods/'],missed:['NHS, missed or late periods','https://www.nhs.uk/conditions/stopped-or-missed-periods/'],heavy:['NHS, heavy periods','https://www.nhs.uk/conditions/heavy-periods/'],pain:['NHS, period pain','https://www.nhs.uk/conditions/period-pain/'],pms:['NHS, PMS','https://www.nhs.uk/conditions/pre-menstrual-syndrome/'],meno:['NHS, menopause','https://www.nhs.uk/conditions/menopause/symptoms/'],sohda:['Sohda 2017, 7,043 women','https://pmc.ncbi.nlm.nih.gov/articles/PMC5725625/'],bull:['Bull 2019, 612,613 cycles','https://pmc.ncbi.nlm.nih.gov/articles/PMC6710244/'],johnson:['Johnson 2018, apps and ovulation','https://www.tandfonline.com/doi/full/10.1080/03007995.2018.1475348'],nichd:['NICHD, menstrual irregularities','https://www.nichd.nih.gov/health/topics/menstruation/conditioninfo/irregularities'],owh:['US Office on Women’s Health, your menstrual cycle','https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle'],nhs:['NHS, fertility in the menstrual cycle','https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/'],hopkins:['Johns Hopkins, your monthly fertility window','https://www.hopkinsmedicine.org/health/wellness-and-prevention/calculating-your-monthly-fertility-window']};
const FLOW = ['None','Light','Medium','Heavy'], SIGNS = [['cramps','Cramps'],['spot','Spotting'],['head','Headache'],['back','Back pain'],['tender','Tender breasts'],['bloat','Bloating'],['skin','Acne'],['crave','Cravings'],['tired','Tired'],['energy','Full of energy'],['sleep','Poor sleep'],['clot','Large clots'],['soak','Pad full in 1 to 2 hours'],['breath','Short of breath'],['pale','Pale skin']], SIGNS50 = [['flush','Hot flushes'],['sweat','Night sweats'],['joint','Joint pain'],['fog','Forgetful'],['dry','Vaginal dryness'],['heartb','Heart racing']], MOODS = [['happy','Happy'],['calm','Calm'],['low','Feeling low'],['irrit','Irritable'],['anx','Anxious']];
const dayNo = k=>{ const [y,m,d] = k.split('-').map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); }, dayKey = n=> new Date(n*864e5).toISOString().slice(0,10);
const middle = a=>{ const s = [...a].sort((x,y)=> x-y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h-1]+s[h])/2); };
/* Days of flow with at most one missed day between them are one period. */
/* Bleeding again within 9 days of the start is the same period. From then until day 15 it is bleeding in between, never a new cycle. */
function periodsOf(days){ const out = []; Object.keys(days).filter(k=> days[k].f > 0).map(dayNo).sort((a,b)=> a-b).forEach(n=>{ const p = out[out.length-1]; if(p && (n-p.e <= 2 || n-p.s <= 9)) p.e = n; else if(!p || n-p.s >= 15) out.push({s:n,e:n}); }); return out.map(p=>({...p,n:p.e-p.s+1})); }
function cycleInfo(c,today){
  const T = dayNo(today), P = periodsOf(c.days).filter(p=> p.s <= T), last = P[P.length-1], gaps = P.slice(1).map((p,i)=> p.s-P[i].s).filter(g=> g >= 15 && g <= 90).slice(-6), ended = P.filter(p=> p.e < T-1).slice(-6);
  const len = gaps.length ? middle(gaps) : c.len||28, plen = ended.length ? middle(ended.map(p=> p.n)) : c.plen||5, spread = gaps.length > 1 ? Math.max(...gaps)-Math.min(...gaps) : 0, known = gaps.length, margin = c.irr ? 7 : known < 2 ? 3 : Math.max(1,Math.min(7,Math.ceil(spread/2)));
  const r = {periods:P,gaps,len,plen,spread,known,margin,marks:{},day:null,next:null,late:0,on:false,quiet:false,varied:spread >= 10}; if(!last) return r;
  r.last = last; r.day = T-last.s+1; r.on = last.e === T || last.e === T-1 && last.n < plen; r.quiet = T-last.s >= 90; const put = (n,v)=>{ const k = dayKey(n); if(!r.marks[k]) r.marks[k] = v; };
  P.forEach(p=>{ for(let n = p.s; n <= p.e; n++) r.marks[dayKey(n)] = 'p'; });
  const around = s=>{ if(c.bc || c.irr) return; put(s-14,'o'); for(let n = s-21; n <= s-12; n++) put(n,'f'); };
  P.slice(1).forEach((p,i)=>{ const g = p.s-P[i].s; if(g >= 21 && g <= 45) around(p.s); });
  if(r.quiet) return r;
  const due = last.s+len; r.late = Math.max(0,T-due); r.next = r.late ? T : due; r.left = r.next-T;
  if(r.on) for(let n = T+1; n < last.s+plen; n++) put(n,'pp');
  for(let k = 0; k < 8; k++){ const s = r.next+k*len; if(!r.late || k) around(s); else around(due); for(let n = s; n < s+plen; n++) if(n > T || n === T && !r.on) put(n,'pp'); }
  r.ov = r.next-14; return r;
}
/* Fixed rules for when a doctor should be asked. Nothing here is a diagnosis. */
function cycleFlags(c,i,age){
  const out = [], teen = age && age < 18, older = age >= 45, days = c.days||{}; if(i.quiet && !c.bc) out.push(['No period logged for three months. If you’re not pregnant, breastfeeding or past menopause, see a doctor.','missed']);
  else if(i.late >= 7 && !c.bc) out.push(['Your period is more than a week late. Common reasons are pregnancy, stress, a change in weight and hard exercise. If you could be pregnant, take a test.','missed']);
  const span = (a,b,f)=>{ for(let n = a; n <= b; n++){ const d = days[dayKey(n)]; if(d && f(d)) return true; } return false; };
  if(i.periods.slice(-3).filter(p=> span(p.s-7,p.s-1,d=> d.m.some(k=> ['low','irrit','anx'].includes(k)))).length >= 2) out.push(['Your mood has dipped before more than one period. If it’s severe or stops you living normally, tell a doctor. It can be treated.','pms']);
  if(i.last && ['tired','breath','pale'].filter(k=> span(i.last.s-30,i.last.e+30,d=> d.s.includes(k))).length >= 2) out.push(['Tired, breathless or pale? With periods, that can mean low iron. Ask your doctor for a blood test.','anaem']);
  if(i.periods.slice(-3).some(p=> p.n > 7)) out.push(['A recent period lasted more than 7 days. Ask a doctor about it.','heavy']);
  let heavy = 0; i.periods.slice(-3).forEach(p=>{ for(let n = p.s; n <= p.e; n++){ const d = days[dayKey(n)]; if(d && d.s.some(k=> k === 'soak' || k === 'clot')) heavy++; } }); if(heavy >= 2) out.push(['You’ve logged heavy bleeding more than once. It can lower your iron, and it can be treated, so ask a doctor.','heavy']);
  if(!c.bc && i.last){ const spots = Object.keys(days).filter(k=>{ const n = dayNo(k); return !days[k].f && days[k].s.includes('spot') && n > i.last.s-90 && n >= i.periods[0].s && !i.periods.some(p=> n >= p.s-3 && n <= p.e+3); }).length; if(spots >= 2) out.push(['You’ve logged spotting between periods. Ask a doctor about it.','irreg']); }
  if(i.known >= 2 && i.len < 21) out.push(['Your cycles are usually shorter than 21 days. It’s worth asking a doctor why.','irreg']);
  if(i.known >= 2 && i.len > 35 && !teen) out.push(['Your cycles are usually longer than 35 days. It’s worth asking a doctor why.','irreg']);
  else if(i.known >= 3 && i.spread > 9 && !teen && !older && !c.bc) out.push(['Your cycles differ by more than 9 days. That’s often harmless, but ask a doctor if it keeps happening.','acog']);
  return out;
}

/* What to say back when she tells how her period feels: [what helps, when to get help, source]. Never a medicine. */
const EASE = {
  cramps:['Try a warm bath, or a hot water bottle wrapped in a towel on your tummy. Gentle yoga, a walk or rubbing your tummy can ease it too.','If the pain is severe or worse than usual and nothing eases it, get medical help the same day.','pain'],
  back:['Rub your lower back, keep it warm, and try gentle stretching or a short walk.','','pain'],
  bloat:['Eat smaller meals every 2 to 3 hours, and take a gentle walk.','','pms'],
  crave:['Smaller meals every 2 to 3 hours keep hunger steady. Fruit, curd, roasted chana or nuts fill you up, and enjoying something sweet is fine too.','','pms'],
  tired:['Rest when you can, and go to bed early. Dal, chana, greens and dates bring iron. Have tea an hour or more away from meals.','Tired most of the time, or your periods are heavy? Ask your doctor about an iron test.','anaem'],
  sleep:['Keep the same bedtime, and try slow breathing or gentle yoga before it.','','pms'],
  head:['Drink some water, eat something, and rest in a quiet, dark room.','A sudden, very bad headache needs medical help straight away.','pms'],
  tender:['Wear a bra that fits well in the day, and a soft one to sleep in.','A lump, a change in the skin or nipple, or a hot, swollen breast should be checked by a doctor.','breast'],
  low:['Be kind to yourself today. A walk, slow breathing, or a talk with someone you trust can help.','If low mood comes back before most periods, or stops you doing things, talk to a doctor. In India you can call Tele MANAS on 14416, free, day or night.','pms'],
  irrit:['It isn’t just you: mood changes around a period are common. Slow breathing, some movement and enough sleep can help.','','pms'],
  anx:['Try breathing out slowly for a few minutes, or gentle yoga. Good sleep helps too.','','pms'],
  flush:['Wear light cotton, keep the bedroom cool, and use a fan or a cold drink. See if spicy food, tea, coffee or alcohol sets them off.','','menot'],
  sweat:['Keep the room cool, use light bedding, and keep water beside you. Regular exercise in the day can help.','','menot'],
  joint:['Keep it moving gently, and rest it when it’s sore. Try an ice pack wrapped in a towel for up to 20 minutes.','See a doctor if it lasts more than 2 weeks, or if the joint is hot and swollen.','joint'],
  fog:['Common around menopause. Write things down, sleep well, and keep active.','If it worries you or gets worse, tell your doctor.','menot'],
  dry:['Very common, and nothing to be shy about. A chemist has moisturisers you can buy.','If it hurts, itches or burns, ask a doctor.','menot'],
  heartb:['Sit down and breathe out slowly.','Tell your doctor if it keeps happening. With chest pain or fainting, get help at once.','meno'],
  breath:['Rest, and take it easy today.','With heavy periods this can mean low iron, so ask for a blood test. If it’s sudden or comes with chest pain, get help at once.','anaem'],
  pale:['Dal, chana, greens and dates bring iron, with lemon or amla to help.','Pale and tired? Ask your doctor for an iron test.','anaem'],
  clot:['Change pads often and rest if you need to.','Clots bigger than a ₹10 coin, or pads soaked every hour or two, need a doctor.','heavy'],
  soak:['That is heavy bleeding. Rest, drink water, and keep someone near you.','See a doctor soon. Go to hospital now if a pad fills every hour for more than two hours and you have chest pain, breathlessness or feel faint.','acog']};
const EASE_ORDER = ['cramps','back','tired','bloat','crave','head','sleep','tender','low','irrit','anx','breath','pale','clot','soak'], EASE50 = ['flush','sweat','sleep','joint','low','irrit','anx','tired','fog','dry','heartb'], GOOD50 = [['Lifting something light twice a week keeps bones and muscles strong at any age.','menot'],['Yoga, tai chi and a daily walk can lift your mood and steady your balance.','menot'],['A bowl of curd and some ragi or til go a long way for your bones.','menot']], GOOD_FACTS = [['A whole period is usually only 20 to 90 ml of blood, about 1 to 5 tablespoons. It just looks like more.','per'],['Bleeding is usually heaviest in the first 2 days, so it should get easier from here.','per'],['Your cycle doesn’t have to be 28 days. Anything from 21 to 35 days is common.','per'],['Moving gently today, even a short walk, can help keep cramps away.','pain'],['Across 612,613 cycles, the average was 29 days, not 28. Your body has its own rhythm.','bull']];

/* The parts of a cycle: name on the badge, title, what's going on, what to eat, how to move, and a few tips that take turns. */
const PHASES = {
  period:{n:'Period',t:'During your period',w:'Go easy on yourself. Bleeding is usually heaviest in the first two days.',eat:'Warm, simple food. Dal, chana, greens and dates for iron, with lemon or amla.',move:'Whatever feels good. A walk or gentle yoga can ease cramps.',tips:['Keep a hot water bottle, wrapped in a towel, near you.','Drink water through the day. It’s easy to forget.','Have tea an hour or more away from meals, so you take in more iron.','Rest early tonight if you can.']},
  after:{n:'After your period',t:'After your period',w:'Many women feel lighter and more energetic now.',eat:'Refill on iron: rajma, chana, spinach, eggs or fish if you eat them.',move:'A good time for a longer walk, or a workout you enjoy.',tips:['Try something you put off last week.','Add a squeeze of lemon to dal or greens. It helps you take in the iron.','Write down how long your period lasted. Thali keeps count.','Plan your week’s walks now, while energy is good.']},
  middle:{n:'Fertile days',t:'The middle of your cycle',w:'Ovulation is likely around now. You may notice clearer, stretchy discharge, which is normal.',eat:'Regular meals with plenty of vegetables, dal or curd.',move:'Train as usual if you feel well.',tips:['A little one-sided tummy ache now can be ovulation. If it’s strong, see a doctor.','These days are only an estimate, so don’t use them as birth control.','Clear, stretchy discharge now is normal.']},
  later:{n:'After ovulation',t:'The second half of your cycle',w:'Energy is usually steady here. Some women start to feel hungrier.',eat:'Filling food: dal, whole grains, fruit, curd and nuts.',move:'Keep your usual routine.',tips:['Keep a fruit or roasted chana handy for when you feel hungry.','Same bedtime all week makes the next days easier.','Log how you feel. It shows a pattern after two cycles.']},
  before:{n:'Before your period',t:'The days before your period',w:'Bloating, cravings, tender breasts or a low mood are common now, and pass.',eat:'Smaller meals every 2 to 3 hours. Go easy on salty snacks if you feel bloated.',move:'Regular, gentle movement and slow breathing help.',tips:['Put pads in your bag today.','Be kind to yourself, and say no to one thing.','Sleep a little more tonight.','A short walk can help with bloating and mood.']}};

const anyDay = x=> !!(x.f || x.s.length || x.m.length || x.p !== undefined || x.n || x.h || x.t || x.q);

/* On ordinary days one small thing that is good for mood takes its turn, from the NHS five steps to mental wellbeing and its top tips. */
const ACTS = [
  {k:'talk',q:'Have you had a real chat with someone you like today?',yes:'That matters more than it seems. People you like are good for your mind.',no:'Call or message one person now, just to say hello. Two minutes is enough.',s:'five'},
  {k:'move',q:'Have you moved your body today?',yes:'Well done. Moving lifts your mood as well as your energy.',no:'Put on one song and move until it ends. That counts.',s:'five'},
  {k:'out',q:'Have you been outside today?',yes:'Lovely. Time outdoors is good for your mind.',no:'Stand on the balcony or walk to the gate for five minutes.',s:'tips'},
  {k:'thank',q:'Have you thanked someone today?',yes:'You made two people’s day better, theirs and yours.',no:'Think of one person who helped you this week, and tell them.',s:'five'},
  {k:'self',q:'Have you done one thing just for yourself today?',yes:'Good. You deserve that every day.',no:'Take ten minutes for tea, music or a book. Nothing else has to happen in them.',s:'tips'},
  {k:'learn',q:'Have you learned or tried something new this week?',yes:'Wonderful. New things keep the mind happy.',no:'Cook something new, or learn one word in another language.',s:'five'},
  {k:'now',q:'Have you had one quiet minute today?',yes:'That calm stays with you longer than a minute.',no:'Sit, breathe in slowly, and breathe out even slower. Do it five times.',s:'tips'}];
/* More that can help, shown after the quiz. */
const EASE_MORE = {
  cramps:['Lie on your side with your knees pulled up, and a warm bottle on your tummy.','Rub your tummy and lower back in slow circles.','Try child’s pose or a slow 10 minute walk when it eases a little.'],
  back:['Sit with a pillow behind your lower back.','Bend one knee to your chest, then the other, slowly.','A warm shower on your back loosens it.'],
  tired:['Sleep half an hour earlier tonight.','Ask someone to share one job today.','Have dal or chana with lemon at your next meal.'],
  bloat:['Eat slowly, and stop when you’re comfortably full.','Go easy on salty snacks and fizzy drinks.','A 10 minute walk after food helps.'],
  crave:['Have a banana, dates or curd first, then a small piece of what you want.','Don’t skip meals. It makes cravings stronger.','A small sweet, enjoyed slowly, is fine.'],
  head:['Drink a glass of water now.','Look away from the screen for 20 minutes.','Eat something if it has been more than 3 hours.'],
  sleep:['Put the phone away half an hour before bed.','Keep the room cool and dark.','No tea or coffee after 4 in the evening.'],
  tender:['Sleep on your back or side with a soft pillow.','Skip running and jumping today if it hurts.','It usually eases once your period starts.'],
  low:['Do one small thing you usually enjoy, even for 5 minutes.','Get some daylight.','Tell someone how you feel. You don’t have to fix it alone.'],
  irrit:['Step away for a minute before you answer.','Breathe in for 4, and out for 6, five times.','Eat something. Hunger makes it worse.'],
  anx:['Breathe in for 4, and out for 6, for two minutes.','Name five things you can see around you.','Write the worry down, and come back to it tomorrow.'],
  flush:['Wear layers you can take off.','Keep a small fan or a wet cloth near you.','Breathe slowly until it passes.'],
  sweat:['Cotton sheets and nightwear help.','Have dinner earlier, and less spicy.','Keep a change of clothes beside the bed.'],
  joint:['Bend and straighten the joint gently ten times.','Avoid sitting for more than an hour at a time.','Put a pillow under your knees at night.'],
  fog:['Keep one list, and one place for keys and glasses.','Do one thing at a time.','A short walk can clear your head.']};
const KIND = {
  pain:['You’re doing well, even if today is only about getting through it.','Resting is not being lazy. Your body is working hard.','This will pass, and you don’t have to be brave every minute.'],
  low:['Your feelings are real, and they won’t stay this heavy.','You’ve come through hard days before, and you will again.','You don’t have to earn rest or kindness.'],
  tired:['Doing less today is allowed.','You carry a lot. Put something down for tonight.','Slow is still moving.'],
  good:['Enjoy it. You deserve good days.','Your smile is somebody’s favourite thing today.','Remember this feeling. It comes back.'],
  easy:['You’re doing better than you think.','Taking a minute for yourself is a good habit. You just did it.','Small steps count. So do you.']};
