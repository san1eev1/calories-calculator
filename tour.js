/* ---------- The guided tour ----------
   Walks through the real screens in the order of the bottom bar. [page, section, what to point at, title, what it does].
   A step whose thing isn't on this person's screen is skipped, and nothing can be changed while it runs. */
const setTab = {workout:v=>{ wTab = v; },trends:v=>{ trendTab = v; },foods:()=>{},health:v=>{ healthTab = v; }};
function tourSteps(){
  const man = isMan(), name = womenTab() || man && 'Wellness', tab = (v,k)=> `.htabs [data-v=${k}]`, T = (v,k,t,s)=> [v,k,tab(v,k),t,s], women = {pat:['Patterns','Your last cycles side by side, what you often feel, and a page for your doctor.'],cycle:['Cycle','Where you are in your cycle, and when the next period is likely.'],well:['Wellness','A focus for the week, help with PCOS and other conditions, and answers to “Is this normal?”'],mum:expecting() ? ['Pregnancy','What to eat, how to move, and when to call a doctor, stage by stage.'] : ['After birth','Recovery, feeding and food for you, and when to call a doctor.'],nums:['My numbers','Your blood pressure, sugar, cholesterol and other tests in one place.'],fifty:[older() ? '50+' : 'For you','Your daily check-in, bones and strength, and the check-ups worth having.'],own:['Support',man ? 'Your mood, check-ups, and straight answers to common worries.' : 'What helps at your stage of life, and answers to common worries.'],mwell:['Wellness','Calories and weight, a daily check-in, a focus for the week, and help with conditions you live with.']};
  const mid = name ? (man ? menTabs() : womenTabs()).map(([k])=> T('trends',k,...women[k])).concat([['trends','cycle','.week7','The week','Tap the week to open the full calendar.'],['trends','cycle','.cylog','Log period','Pick the days on the calendar. You can delete a mistake there too.'],['trends',man ? 'mwell' : hasCycle() ? 'cycle' : 'fifty','.qtile.qz','Daily check-in','A few quick questions once a day, then something kind and useful for you.'],['trends',man ? 'mwell' : hasCycle() ? 'cycle' : 'fifty','.qtile.nt','Note for the day','Write a line about today, and get a kind word back.']]) : [['trends','','[data-act=trend][data-k=cal]','Calories a day','Your last seven days against your target. Tap it for longer.'],['trends','','.wcard[data-k=wt]','Weight','Your weight and how it’s moving. Tap it for every weigh-in.']];
  return [
    ['workout','now','.tabs [data-v=workout]','Workout','Plan and log your exercise here. It has three pages.'],
    T('workout','plans','Ready-made plans','Pick a type and a level, and Thali fills your week for you.'),
    T('workout','now','Today','The workout for today. Tick each set as you do it.'),
    ['workout','now','[data-act=workout]','Log another activity','A walk, cricket, yoga or anything else you did.'],
    ['workout','now','.wcard','Weight','Your weight and how it’s moving. Tap it to add a new one.'],
    T('workout','mine','My plan','Write your own workouts, and choose which day each one falls on.'),
    ['trends','','.tabs [data-v=trends]',name||'Trends',name ? man ? 'Your health and habits in one place.' : 'Your health, made for your stage of life.' : 'How your calories and weight are going over time.'],...mid,
    ['today','','.tabs [data-v=today]','Today','The page you’ll use most. Everything you eat and drink today goes here.'],
    ['today','','.plate, .simple','Your plate','It fills as you eat, and shows the calories you have left.'],
    ['today','','[data-act=add]','Add food','Search, tap a food, and choose how much.'],
    ['today','','[data-act=speak]','Speak','Say “two rotis and dal”, and it’s added for you.'],
    ['today','','#view [data-act=go][data-v=nutrients]','Nutrients','Vitamins, minerals, fibre, salt and sugar for the day.'],
    ['today','','[data-act=water]','Water','Tap to add a glass or type an amount.'],
    ['today','','.card.meal','Meals','What you ate at each meal. Tap a food to change or remove it.'],
    ['today','','.bar .me','Profile','Your details, targets and favourite diet. Other people can have their own profile.'],
    ['foods','','.tabs [data-v=foods]','Foods','Any food, your own foods, and what to cook.'],
    ['foods','','.search','Search','Type any food, or scan a barcode, to see its nutrition.'],
    ['foods','','.m3','Your own','Foods you’ve starred, meals you’ve saved, and foods you’ve added.'],
    ['foods','','.rxk','What to cook','Recipes and ideas in one list. Pick a filter, like high protein or vrat.'],
    ['foods','','.kitb','What’s in my kitchen','Tap what you have at home, and see what you can make.'],
    ['health','me','.tabs [data-v=health]','Health','Your body, your data and the app itself.'],
    T('health','data','My data','Bring in steps and calories from your phone or watch, and save a backup.'),
    T('health','me','My health','Conditions, blood reports, tablets, and a page for your doctor.'),
    T('health','app','App','Colours, language, text size, AI food search and what’s new.')
  ].filter(s=> !STATE.goals.simple || ['today','foods','health'].includes(s[0]));
}
let tour = null;
/* Shows step n, or the next one in the same direction whose target is on the screen. */
function tourTo(n,dir = 1){
  const L = tour.list; for(; n >= 0 && n < L.length; n += dir){
    const [v,k,sel] = L[n]; view = v; if(v === 'today') date = today(); if(k && setTab[v]) setTab[v](k); render(); const el = [...document.querySelectorAll(sel)].find(e=> e.getClientRects().length); if(!el) continue;
    tour.n = n; tour.el = el; if(!el.closest('.tabs')){ const r = el.getBoundingClientRect(); window.scrollTo(0,Math.max(0,scrollY+r.top-(el.closest('.seg, .bar') ? 9999 : innerHeight*.22))); } else window.scrollTo(0,0); tourDraw(); return;
  }
  if(n >= L.length) tourEnd(true);
}
function tourDraw(){
  const [v,,,t,s] = tour.list[tour.n], last = tour.n === tour.list.length-1, sec = tour.list.map(x=> x[0]).filter((x,i,a)=> a.indexOf(x) === i); let box = $('tour'); if(!box){ box = document.createElement('div'); box.id = 'tour'; document.body.append(box); }
  box.innerHTML = `<div class="tring"></div><section class="tcard" role="dialog" aria-modal="true" aria-label="Tour of the app"><div class="tdots" aria-hidden="true">${sec.map(x=> `<i class="${sec.indexOf(x) <= sec.indexOf(v) ? 'on' : ''}"></i>`).join('')}</div><b tabindex="-1" id="tname">${t}</b><p>${s}</p><div class="tnav"><button class="link" data-act="tourend">${last ? '' : 'Skip'}</button>${tour.n ? '<button class="btn" data-act="tourback">Back</button>' : ''}<button class="btn main" data-act="tournext">${last ? 'Done' : 'Next'}</button></div></section>`;
  tourPlace(); $('tname').focus({preventScroll:true});
}
function tourPlace(){
  if(!tour || !$('tour') || !tour.el.isConnected) return; const r = tour.el.getBoundingClientRect(), ring = $('tour').querySelector('.tring'), card = $('tour').querySelector('.tcard'), top = Math.max(4,r.top-5), bot = Math.min(innerHeight-4,r.bottom+5), h = card.offsetHeight, l = Math.max(4,r.left-5);
  ring.style.cssText = `left:${l}px;top:${top}px;width:${Math.min(innerWidth-4,r.right+5)-l}px;height:${Math.max(20,bot-top)}px`;
  card.style.top = clamp(innerHeight-bot >= h+20 ? bot+14 : top-h-14 >= 8 ? top-h-14 : innerHeight-h-12,8,Math.max(8,innerHeight-h-8))+'px';
}
function tourEnd(done){ tour = null; const b = $('tour'); if(b) b.remove(); STATE.seen.tour = true; save(); healthTab = 'me'; wTab = 'now'; trendTab = ''; view = 'health'; render(true); window.scrollTo(0,0); if(done) toast('That’s everything. The tour stays in Health, App, if you want it again.'); }
addEventListener('resize',tourPlace); addEventListener('scroll',tourPlace,{passive:true});
document.addEventListener('keydown',e=>{ if(!tour) return; if(e.key === 'Escape') tourEnd(); else if(e.key === 'ArrowRight') tourTo(tour.n+1); else if(e.key === 'ArrowLeft' && tour.n) tourTo(tour.n-1,-1); else if(e.key === 'Tab'){ const b = [...$('tour').querySelectorAll('button')].filter(x=> x.textContent), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i+(e.shiftKey ? -1 : 1)+b.length)%b.length].focus(); } });
const tourCard = ()=> tour || STATE.seen.tour ? '' : `<section class="card tourc"><div><h2>New here? Take a tour</h2><p class="mute">See what everything does and where it is, in about two minutes.</p></div><button class="round" data-act="touroff" aria-label="Hide the tour">${ICON.x}</button><button class="btn main wide" data-act="tour">Show me around</button></section>`;
Object.assign(ACT,{ tour(){ if(sheet) closeSheet(true); dropAsk(); tour = {list:tourSteps(),n:0}; tourTo(0); armBack(); }, tournext(){ if(tour) tourTo(tour.n+1); }, tourback(){ if(tour) tourTo(tour.n-1,-1); }, tourend(){ tourEnd(); }, touroff(){ STATE.seen.tour = true; save(); render(); toast('The tour is in Health, App, whenever you want it'); } });
