/* Thali — vanilla JS, one IIFE, no dependencies. FOOD_DB is defined by the script before this one.
   The STATE shape and storage key predate the rename from "Tiffin"; keep them so nobody loses their diary. */
(function(){
"use strict";

/* ---------- Icons ---------- */
const svg = (d, w=1.9)=> `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  today: svg('<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="5.4"/>'),
  foods: svg('<path d="M4 11h16a8 8 0 0 1-5 7.4V20H9v-1.6A8 8 0 0 1 4 11Z"/><path d="M9 7.5c0-1.6 1.6-1.6 1.6-3.2M13.6 7.5c0-1.6 1.6-1.6 1.6-3.2"/>'),
  trends: svg('<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'),
  me: svg('<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c.9-4 3.8-6 7.2-6s6.3 2 7.2 6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>',2.3), minus: svg('<path d="M5 12h14"/>',2.3),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>',2.1), left: svg('<path d="m15 5-7 7 7 7"/>',2.1), right: svg('<path d="m9 5 7 7-7 7"/>',2.1),
  up: svg('<path d="m6 15 6-6 6 6"/>',2.1), down: svg('<path d="m6 9 6 6 6-6"/>',2.1),
  search: svg('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m20 20-4.7-4.7"/>'),
  scan: svg('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M8 8.5v7M12 8.5v7M16 8.5v7"/>'),
  dumb: svg('<path d="M3 12h1.6M19.4 12H21M7 7.2v9.6M4.8 9.2v5.6M17 7.2v9.6M19.2 9.2v5.6M7 12h10"/>',2.1), more: svg('<circle cx="5" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="19" cy="12" r=".6"/>',3),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.4), edit: svg('<path d="M4 20h3.6L19 8.6 15.4 5 4 16.4V20Z"/>'),
};

/* ---------- Constants ---------- */
const STORAGE_KEY = 'tiffin_state_v1';
const NUTRIENT_KEYS = ['kcal','protein','carbs','fat','satFat','fiber','sugar','sodium','potassium','calcium','iron','vitA','vitC',
  'addedSugar','mufa','pufa','omega3Ala','omega3Epa','omega3Dha','omega6La','vitD','vitE','vitK','vitB1','vitB2','vitB3','vitB5','vitB6','vitB7','vitB9','vitB12',
  'magnesium','phosphorus','chloride','zinc','copper','manganese','selenium','iodine','chromium','molybdenum','choline','caffeine','solubleFiber','creatine'];
// [key, label, unit, goal key, goal is an upper limit]
const NUTRIENT_GROUPS = [
  {title:'Main', rows:[['protein','Protein','g','proteinGoal'],['carbs','Carbohydrate','g','carbGoal'],['fat','Fat','g','fatGoal'],['fiber','Fibre','g','fiberGoal'],['sugar','Sugar','g',null],['addedSugar','Added sugar','g','addedSugarLimit',true]]},
  {title:'Fats', rows:[['satFat','Saturated','g',null],['mufa','Monounsaturated','g',null],['pufa','Polyunsaturated','g',null],['omega3Ala','Omega-3 ALA','g','omega3AlaGoal'],['omega3Epa','Omega-3 EPA','g',null],['omega3Dha','Omega-3 DHA','g',null],['omega6La','Omega-6 LA','g',null]]},
  {title:'Vitamins', rows:[['vitA','Vitamin A','mcg','vitAGoal'],['vitB1','B1 Thiamine','mg','vitB1Goal'],['vitB2','B2 Riboflavin','mg','vitB2Goal'],['vitB3','B3 Niacin','mg','vitB3Goal'],['vitB5','B5 Pantothenic acid','mg','vitB5Goal'],['vitB6','B6','mg','vitB6Goal'],['vitB7','B7 Biotin','mcg','vitB7Goal'],['vitB9','B9 Folate','mcg','vitB9Goal'],['vitB12','B12','mcg','vitB12Goal'],['vitC','Vitamin C','mg','vitCGoal'],['vitD','Vitamin D','mcg','vitDGoal'],['vitE','Vitamin E','mg','vitEGoal'],['vitK','Vitamin K','mcg','vitKGoal']]},
  {title:'Minerals', rows:[['calcium','Calcium','mg','calciumGoal'],['iron','Iron','mg','ironGoal'],['magnesium','Magnesium','mg','magnesiumGoal'],['potassium','Potassium','mg','potassiumGoal'],['sodium','Sodium','mg','sodiumLimit',true],['zinc','Zinc','mg','zincGoal'],['phosphorus','Phosphorus','mg','phosphorusGoal'],['chloride','Chloride','mg','chlorideGoal'],['copper','Copper','mg','copperGoal'],['manganese','Manganese','mg','manganeseGoal'],['selenium','Selenium','mcg','seleniumGoal'],['iodine','Iodine','mcg','iodineGoal'],['chromium','Chromium','mcg','chromiumGoal'],['molybdenum','Molybdenum','mcg','molybdenumGoal']]},
  {title:'Other', rows:[['choline','Choline','mg','cholineGoal'],['caffeine','Caffeine','mg','caffeineLimit',true],['solubleFiber','Soluble fibre','g',null],['creatine','Creatine','mg',null]]},
];
const FIXED_TARGETS = {addedSugarLimit:50,omega3AlaGoal:1.4,vitB1Goal:1.2,vitB2Goal:1.3,vitB3Goal:16,vitB5Goal:5,vitB6Goal:1.7,vitB7Goal:30,vitB9Goal:400,vitB12Goal:2.4,vitDGoal:15,vitEGoal:15,vitKGoal:90,
  magnesiumGoal:400,phosphorusGoal:700,chlorideGoal:2300,zincGoal:11,copperGoal:0.9,manganeseGoal:2.3,seleniumGoal:55,iodineGoal:150,chromiumGoal:35,molybdenumGoal:45,cholineGoal:550,caffeineLimit:400};
// [multiplier of resting burn, label when workouts are added separately, label when they are not]
const ACTIVITY = {sedentary:[1.2,'Mostly sitting','Little or no exercise'],light:[1.375,'On my feet part of the day','Exercise 1–3 days a week'],moderate:[1.55,'On my feet most of the day','Exercise 3–5 days a week'],active:[1.725,'Physical job','Exercise 6–7 days a week'],very_active:[1.9,'Very heavy physical job','Hard training or a physical job']};
/* MET values from the Compendium of Physical Activities. */
const MOVES = [['Walking, easy',3],['Walking, brisk',4.3],['Running, 8 km/h',8.3],['Running, 10 km/h',9.8],['Running, 12 km/h',11.8],['Treadmill, incline walk',6],['Cycling, easy',5.8],['Cycling, fast',10],['Exercise bike',6.8],['Elliptical',5],['Rowing machine',7],['Stair climbing',8.8],['Skipping rope',11],['HIIT or circuit',8],['Weight training, general',3.5],['Weight training, hard',6],['Bodyweight workout',3.8],['Yoga',2.5],['Surya namaskar',3.3],['Pilates',3],['Stretching',2.3],['Zumba or aerobics',7.3],['Bhangra',7.5],['Garba or dandiya',6],['Bollywood dancing',5.5],['Classical dance',5],['Swimming, easy',5.8],['Swimming, laps',8.3],['Cricket',4.8],['Badminton',5.5],['Football',7],['Kabaddi',8],['Kho-kho',8],['Hockey',7.8],['Tennis',7.3],['Table tennis',4],['Volleyball',4],['Basketball',6.5],['Squash',7.3],['Boxing, bag work',5.5],['Martial arts',10.3],['Hiking',6],['Climbing',7.5],['Skating',7],['Housework',3.3],['Gardening',3.8],['Carrying or moving things',5]];
/* Strength work: [MET, minutes a set takes including rest]. */
const LIFT = {compound:[5,3],isolation:[3.5,2.5],core:[3.8,1.5],cardio:[7,20]};
const METRICS = {fat:['Body fat','%',2,70],waist:['Waist','cm',30,250],hips:['Hips','cm',30,250],chest:['Chest','cm',30,250],arm:['Upper arm','cm',10,80],thigh:['Thigh','cm',20,120],rhr:['Resting heart rate','bpm',25,200],sleep:['Sleep','hours',0,24],steps:['Steps','',0,100000],glucose:['Fasting glucose','mg/dL',30,600]};
const ACCENTS = [['','Leaf','#17603E'],['#0E6783','Ocean'],['#3D4DB0','Indigo'],['#6D3EA3','Jamun'],['#A02458','Beetroot'],['#B03A20','Chilli'],['#8A5A00','Turmeric'],['#46525A','Slate']];
const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const FIRST_ROUTINE = `Incline DB press 3 sets
Bench press 3 sets
Weighted dips 2 sets
Cable fly 2 sets
Overhead triceps extension / lying skull crushers + close grip bench press 3 sets
Triceps pushdown 3 sets
Machine ab crunches 3 sets`;
const DEFAULT_GOALS = {calorieGoal:2000,proteinGoal:75,carbGoal:270,fatGoal:65,fiberGoal:30,sodiumLimit:2300,potassiumGoal:3500,calciumGoal:1000,ironGoal:18,vitAGoal:900,vitCGoal:90,
  weightGoalKg:null,startWeightKg:null,unit:'metric',theme:'system',waterGoalMl:2500,accent:'',addBurn:true};
const GLASS = 250;
const TEXT_GOALS = ['unit','theme','accent','addBurn'];

/* ---------- Food database ---------- */
const REGIONS = FOOD_DB.regions, KINDS = FOOD_DB.kinds;
const FOODS = FOOD_DB.rows.map(r=>{ const f = {}; FOOD_DB.cols.forEach((c,i)=> f[c] = r[i]); f.region = REGIONS[f.region]; f.kind = KINDS[f.kind]; return f; });
const FOOD_BY_ID = new Map(FOODS.map(f=>[f.id,f]));
const SRC_TEXT = {m:'Lab-measured (Indian Food Composition Tables 2017)', r:'Calculated from a typical recipe', e:'Estimated', c:'Added by you', a:'AI estimate. If you have the packet or recipe, trust that instead'};

/* ---------- State ---------- */
const defaultMealSlots = ()=> [['meal-1','Breakfast'],['meal-2','Lunch'],['meal-3','Snacks'],['meal-4','Dinner']].map(([id,name])=>({id,name,emoji:''}));
const defaultProfile = ()=>({name:'',sex:null,age:null,heightCm:null,heightUnit:'cm',activityLevel:'moderate',goalType:'maintain',weeklyRateKg:0.5});
const clamp = (v,a,b)=> Math.max(a, Math.min(b, v));
const defaultState = ()=>({goals:{...DEFAULT_GOALS},profile:defaultProfile(),diary:{},weightLog:[],customFoods:[],customMeals:[],barcodeMap:{},mealSlots:defaultMealSlots(),seen:{},
  routines:[{id:'routine-1',name:'Chest + Triceps',ex:parseRoutine(FIRST_ROUTINE)}],week:{},metrics:[],fast:null,fasts:[]});
/* A routine is typed or pasted as plain lines: "1. Bench press 3 sets", "Plank 3x", "Treadmill 20 min". */
function parseRoutine(text){
  return String(text).split('\n').map(l=> l.replace(/^\s*(?:\d+\s*[.)]|[-*•])\s*/,'').trim()).filter(Boolean).slice(0,40).map(l=>{
    const m = /(\d+)\s*min(?:ute)?s?\b/i.exec(l), n = /(\d+)\s*(?:sets?\b(?:\s*(?:of|x|×)\s*\d+(?:\s*[-–]\s*\d+)?(?:\s*reps?\b)?)?|[x×](?:\s*\d+(?:\s*[-–]\s*\d+)?)?(?:\s*reps?\b)?(?=\s|$))/i.exec(l);
    const name = l.replace(m ? m[0] : n ? n[0] : '\u0000','').replace(/\s{2,}/g,' ').replace(/[\s,:–-]+$/,'').trim().slice(0,140) || l.slice(0,140);
    const kind = m || /\b(run|running|treadmill|cycling|bike|elliptical|skipping|rope jump|jump rope|walk)/i.test(name) ? 'cardio' : /\babs?\b|crunch|plank|sit-?up|leg raise|\bcore\b|russian twist/i.test(name) ? 'core'
      : /bench press|squat|deadlift|pull-?\s?up|chin-?\s?up|\bdips?\b|lunge|thrust|push-?\s?up|\bclean\b|snatch/i.test(name) ? 'compound' : /extension|fly|flye|curl|raise|push-?down|kick-?back|skull|shrug/i.test(name) ? 'isolation' : /press|row|pull-?down/i.test(name) ? 'compound' : 'isolation';
    return {name,kind,sets:kind === 'cardio' ? 1 : clamp(n ? +n[1] : 3,1,20),min:kind === 'cardio' ? clamp(m ? +m[1] : 20,1,600) : null};
  });
}
const routineText = ex=> ex.map(e=> e.kind === 'cardio' ? `${e.name} ${e.min} min` : `${e.name} ${e.sets} ${e.sets === 1 ? 'set' : 'sets'}`).join('\n');

const isObj = v=> !!v && typeof v === 'object' && !Array.isArray(v);
const own = (o,k)=> Object.prototype.hasOwnProperty.call(o,k);
const finite = v=> typeof v === 'number' && Number.isFinite(v);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const cleanRef = r=> isObj(r) && ['db','custom','meal'].includes(r.type) && typeof r.id === 'string' ? {type:r.type,id:r.id} : null;
const cleanItems = a=> Array.isArray(a) ? a.map(e=>{ const ref = isObj(e) && cleanRef(e.ref); return ref && finite(e.qty) && e.qty > 0 ? {ref,qty:e.qty} : null; }).filter(Boolean) : [];
// Copies only keys that exist on `defaults`, so a stored or imported blob can't smuggle in others (e.g. __proto__).
function mergeKnown(defaults, src){
  const out = {...defaults};
  if(isObj(src)) Object.keys(defaults).forEach(k=>{ if(own(src,k)) out[k] = src[k]; });
  return out;
}
const cleanEx = a=> Array.isArray(a) ? a.filter(e=> isObj(e) && own(LIFT,e.kind)).slice(0,40).map(e=>({name:String(e.name||'Exercise').slice(0,140),kind:e.kind,sets:finite(e.sets) ? clamp(Math.round(e.sets),1,20) : 3,min:finite(e.min) ? clamp(e.min,1,600) : null})) : [];
function cleanSession(s){
  if(!isObj(s)) return null;
  const ex = cleanEx(s.ex); if(!ex.length) return null;
  ex.forEach((e,i)=>{ const o = s.ex.filter(x=> isObj(x) && own(LIFT,x.kind))[i]; e.done = Array.from({length:e.sets},(_,j)=> Array.isArray(o.done) && o.done[j] === true); e.kg = finite(o.kg) && o.kg > 0 ? o.kg : null; e.reps = finite(o.reps) && o.reps > 0 ? o.reps : null; });
  return {rid:String(s.rid||''),name:String(s.name||'Workout').slice(0,60),kg:finite(s.kg) && s.kg > 20 ? s.kg : 70,ex};
}
/* Everything read from storage or a backup file passes through here. */
function sanitize(p){
  if(!isObj(p)) throw new Error('not a backup');
  const s = defaultState();
  s.goals = mergeKnown(DEFAULT_GOALS, p.goals);
  Object.keys(DEFAULT_GOALS).forEach(k=>{ if(!TEXT_GOALS.includes(k) && s.goals[k] !== null && !finite(s.goals[k])) s.goals[k] = DEFAULT_GOALS[k]; });
  if(!['metric','imperial'].includes(s.goals.unit)) s.goals.unit = 'metric';
  if(!['light','dark','system'].includes(s.goals.theme)) s.goals.theme = 'system';
  if(!/^#[0-9a-f]{6}$/i.test(s.goals.accent)) s.goals.accent = '';
  s.goals.addBurn = s.goals.addBurn !== false;
  if(Array.isArray(p.routines)) s.routines = p.routines.filter(x=> isObj(x) && /^[\w-]{1,40}$/.test(x.id)).map(x=>({id:x.id,name:String(x.name||'Workout').slice(0,60),ex:cleanEx(x.ex)}));
  if(isObj(p.week)) for(let i = 0; i < 7; i++) if(typeof p.week[i] === 'string' && (p.week[i] === 'rest' || s.routines.some(x=> x.id === p.week[i]))) s.week[i] = p.week[i];
  if(Array.isArray(p.metrics)) s.metrics = p.metrics.filter(m=> isObj(m) && own(METRICS,m.k) && DATE_RE.test(m.date) && finite(m.v)).map(m=>({k:m.k,date:m.date,v:m.v}));
  if(isObj(p.fast) && finite(p.fast.start)) s.fast = {start:p.fast.start,hours:finite(p.fast.hours) ? clamp(p.fast.hours,1,72) : 16};
  if(Array.isArray(p.fasts)) s.fasts = p.fasts.filter(f=> isObj(f) && finite(f.s) && finite(f.e) && f.e > f.s).slice(-200).map(f=>({s:f.s,e:f.e}));
  s.profile = mergeKnown(defaultProfile(), p.profile);
  s.profile.name = String(s.profile.name||'').slice(0,60);
  if(!own(ACTIVITY, s.profile.activityLevel)) s.profile.activityLevel = 'moderate';
  if(isObj(p.seen)) Object.keys(p.seen).forEach(k=>{ if(/^\w{1,20}$/.test(k) && k !== '__proto__') s.seen[k] = !!p.seen[k]; });
  if(Array.isArray(p.weightLog)) s.weightLog = p.weightLog.filter(w=> isObj(w) && DATE_RE.test(w.date) && finite(w.kg) && w.kg > 0).map(w=>({date:w.date,kg:w.kg}));
  if(Array.isArray(p.customFoods)) s.customFoods = p.customFoods.filter(f=> isObj(f) && typeof f.id === 'string').map(f=>{
    const o = {id:f.id,name:String(f.name||'Food'),servingLabel:String(f.servingLabel||'1 serving'),servingGrams:finite(f.servingGrams) && f.servingGrams > 0 ? f.servingGrams : 100};
    NUTRIENT_KEYS.forEach(k=> o[k] = finite(f[k]) ? f[k] : 0); o.diet = ['v','e','n'].includes(f.diet) ? f.diet : ''; o.ai = f.ai === true; return o; });
  if(Array.isArray(p.customMeals)) s.customMeals = p.customMeals.filter(m=> isObj(m) && typeof m.id === 'string').map(m=>({id:m.id,name:String(m.name||'Recipe'),serves:finite(m.serves) && m.serves > 0 ? m.serves : 1,items:cleanItems(m.items).filter(i=> i.ref.type !== 'meal')}));
  if(isObj(p.barcodeMap)) Object.keys(p.barcodeMap).forEach(c=>{ const r = cleanRef(p.barcodeMap[c]); if(r && /^\w{4,40}$/.test(c) && c !== '__proto__') s.barcodeMap[c] = r; });
  const slots = Array.isArray(p.mealSlots) ? p.mealSlots.filter(m=> isObj(m) && /^[\w-]{1,40}$/.test(m.id) && m.id !== '__proto__').map(m=>({id:m.id,name:String(m.name||'Meal'),emoji:String(m.emoji||'')})) : [];
  if(slots.length) s.mealSlots = slots;
  const legacy = slots.length ? {} : {breakfast:'meal-1',lunch:'meal-2',snacks:'meal-3',dinner:'meal-4'};
  if(isObj(p.diary)) Object.keys(p.diary).forEach(date=>{
    const day = p.diary[date]; if(!DATE_RE.test(date) || !isObj(day)) return;
    const d = {water:finite(day.water) && day.water > 0 ? day.water : 0, workouts:Array.isArray(day.workouts) ? day.workouts.filter(isObj).map(w=>({name:String(w.name||'Activity'),duration:finite(w.duration) ? w.duration : null,kcal:finite(w.kcal) && w.kcal > 0 ? w.kcal : 0})) : []};
    if(finite(day.active) && day.active > 0) d.active = day.active;
    if(typeof day.note === 'string' && day.note) d.note = day.note.slice(0,2000);
    const ses = cleanSession(day.session); if(ses) d.session = ses;
    s.mealSlots.forEach(m=> d[m.id] = []);
    Object.keys(day).forEach(k=>{ const id = own(legacy,k) ? legacy[k] : k; if(own(d,id) && Array.isArray(day[k]) && !['workouts','session'].includes(id)) d[id] = d[id].concat(cleanItems(day[k])); });
    if(d.water || d.workouts.length || d.active || d.note || d.session || s.mealSlots.some(m=> d[m.id].length)) s.diary[date] = d;
  });
  return s;
}
let storageOk = true;
function loadState(){
  let raw = null;
  try{ raw = localStorage.getItem(STORAGE_KEY); }catch(e){ storageOk = false; }
  if(!raw) return defaultState();
  try{ return sanitize(JSON.parse(raw)); }
  catch(e){ try{ localStorage.setItem(STORAGE_KEY+'_unreadable', raw); }catch(_){} return defaultState(); }
}
function save(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); }
  catch(e){ if(storageOk) toast('This browser is blocking storage. Your entries will be lost when you close it.'); storageOk = false; }
}
let STATE = loadState();

/* ---------- Helpers ---------- */
const $ = id=> document.getElementById(id);
const esc = s=> String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = ()=> Math.random().toString(36).slice(2,10);
const r1 = n=> Math.round((n+Number.EPSILON)*10)/10;
const nf = n=> Math.round(n).toLocaleString('en-IN');
const fmt = n=> n >= 100 ? nf(n) : n >= 10 ? String(Math.round(n)) : String(r1(n) || (n > 0 ? '<0.1' : 0));
const pad = n=> String(n).padStart(2,'0');
const keyOf = d=> d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today = ()=> keyOf(new Date());
const dateOf = k=>{ const [y,m,d] = k.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (k,n)=>{ const d = dateOf(k); d.setDate(d.getDate()+n); return keyOf(d); };
const longDate = k=> dateOf(k).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
const midDate = k=> dateOf(k).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const shortDate = k=> dateOf(k).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const dayName = k=> k === today() ? 'Today' : k === addDays(today(),-1) ? 'Yesterday' : k === addDays(today(),1) ? 'Tomorrow' : dateOf(k).toLocaleDateString('en-IN',{weekday:'long'});
const mark = d=> d ? `<span class="mark ${d}" role="img" aria-label="${{v:'Vegetarian',e:'Contains egg',n:'Non-vegetarian'}[d]}"></span>` : '';
const pressed = b=> `aria-pressed="${!!b}"`;

/* ---------- Nutrition ---------- */
const zero = ()=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = 0); return o; };
const scale = (n,q)=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = (n[k]||0)*q); return o; };
const plus = (a,b)=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = (a[k]||0)+(b[k]||0)); return o; };
const sameRef = (a,b)=> a.type === b.type && a.id === b.id;
/* A diary entry stores only {ref, qty in servings}; this turns the ref into a food. */
function resolve(ref){
  if(ref.type === 'db'){ const f = FOOD_BY_ID.get(ref.id); return f ? {ref,name:f.name,label:f.servingLabel,grams:f.servingGrams,n:f,diet:f.diet,sub:f.region,kind:f.kind,src:f.src} : null; }
  if(ref.type === 'custom'){ const f = STATE.customFoods.find(x=> x.id === ref.id); return f ? {ref,name:f.name,label:f.servingLabel,grams:f.servingGrams,n:f,diet:f.diet||'',sub:f.ai ? 'AI estimate' : 'My food',kind:'My foods',src:f.ai ? 'a' : 'c'} : null; }
  const m = STATE.customMeals.find(x=> x.id === ref.id); if(!m) return null;
  let n = zero(), g = 0; const diets = [];
  m.items.forEach(it=>{ const b = resolve(it.ref); if(b){ n = plus(n, scale(b.n,it.qty)); g += b.grams*it.qty; diets.push(b.diet); } });
  const k = 1/(m.serves||1);
  return {ref,name:m.name,label:'1 serving',grams:g*k,n:scale(n,k),diet:diets.includes('n') ? 'n' : diets.includes('') ? '' : diets.includes('e') ? 'e' : diets.length ? 'v' : '',sub:m.items.length > 1 ? `${m.items.length} foods` : 'My meal',kind:'My meals',src:'c'};
}
const entryN = e=>{ const b = resolve(e.ref); return b ? scale(b.n,e.qty) : zero(); };
function day(k){
  const d = STATE.diary[k] || (STATE.diary[k] = {water:0,workouts:[]});
  STATE.mealSlots.forEach(s=>{ if(!Array.isArray(d[s.id])) d[s.id] = []; });
  return d;
}
const sumEntries = list=> list.reduce((t,e)=> plus(t,entryN(e)), zero());
const logged = k=>{ const d = STATE.diary[k]; return !!d && STATE.mealSlots.some(s=> d[s.id] && d[s.id].length); };
const totals = k=> logged(k) ? STATE.mealSlots.reduce((t,s)=> plus(t,sumEntries(day(k)[s.id])), zero()) : zero();
function streak(){ let d = today(), n = 0; if(!logged(d)) d = addDays(d,-1); while(logged(d)){ n++; d = addDays(d,-1); } return n; }
const qtyText = (b,q)=>{
  const g = Math.round(b.grams*q), m = /^1 (.+)$/.exec(b.label), n = Math.round(q*100)/100;
  if(Math.abs(q-1) < .004) return `${b.label}${/\d ?g\b/.test(b.label) ? '' : ` (${g} g)`}`;
  return m && !/^\d/.test(m[1]) ? `${n} × ${m[1]} (${g} g)` : `${g} g`;
};

/* ---------- Body ---------- */
const kgToLb = k=> k/0.45359237, imp = ()=> STATE.goals.unit === 'imperial';
const showW = k=> imp() ? kgToLb(k) : k, readW = v=> imp() ? v*0.45359237 : v, wUnit = ()=> imp() ? 'lb' : 'kg';
const weights = ()=> [...STATE.weightLog].sort((a,b)=> a.date < b.date ? -1 : 1);
const latestKg = ()=>{ const w = weights(); return w.length ? w[w.length-1].kg : STATE.goals.startWeightKg; };
function setWeight(date,kg){ const w = STATE.weightLog.find(x=> x.date === date); if(w) w.kg = kg; else STATE.weightLog.push({date,kg}); if(STATE.goals.startWeightKg == null) STATE.goals.startWeightKg = kg; }
function bmr(){ const p = STATE.profile, w = latestKg(); return p.sex && p.age && p.heightCm && w ? 10*w + 6.25*p.heightCm - 5*p.age + (p.sex === 'male' ? 5 : -161) : null; }
const tdee = ()=>{ const b = bmr(); return b == null ? null : b*ACTIVITY[STATE.profile.activityLevel][0]; };
/* Mifflin-St Jeor plus activity; 7700 kcal is roughly 1 kg of body weight. */
function suggested(){
  const t = tdee(); if(t == null) return null;
  const p = STATE.profile, w = latestKg(), adj = (p.weeklyRateKg||0)*7700/7;
  const want = Math.round(t + (p.goalType === 'cut' ? -adj : p.goalType === 'bulk' ? adj : 0));
  const floor = p.sex === 'male' ? 1500 : 1200, kcal = Math.max(floor,want);
  // Protein per kg uses at most a BMI-25 weight, otherwise it overshoots for heavier bodies.
  const ref = Math.min(w, 25*Math.pow(p.heightCm/100,2));
  const protein = Math.round(ref*(p.goalType === 'maintain' ? 1.2 : 1.6)), fat = Math.round(kcal*.27/9);
  return {calorieGoal:kcal,proteinGoal:protein,fatGoal:fat,carbGoal:Math.max(0,Math.round((kcal-protein*4-fat*9)/4)),fiberGoal:Math.round(kcal/1000*14),floored:want < floor};
}
function applySuggested(){ const s = suggested(); if(!s) return false; ['calorieGoal','proteinGoal','fatGoal','carbGoal','fiberGoal'].forEach(k=> STATE.goals[k] = s[k]); return true; }

/* ---------- Burn ----------
   Counts only energy above resting (MET - 1), because resting burn is already in the daily target. */
const moveKcal = (met,min,kg)=> (met-1)*1.05*kg*min/60;
const bodyKg = ()=> latestKg() || 70;
const setKcal = (e,kg)=> moveKcal(LIFT[e.kind][0], e.kind === 'cardio' ? e.min||20 : LIFT[e.kind][1], kg);
const planKcal = ex=> ex.reduce((n,e)=> n+e.sets*setKcal(e,bodyKg()),0);
const doneSets = s=> s.ex.reduce((n,e)=> n+e.done.filter(Boolean).length,0), allSets = ex=> ex.reduce((n,e)=> n+e.sets,0);
const sessionKcal = s=> s ? s.ex.reduce((n,e)=> n+e.done.filter(Boolean).length*setKcal(e,s.kg),0) : 0;
/* Apple Health's active energy covers the whole day, so it replaces logged workouts, and the part
   the activity level already assumes is taken off. */
function burn(k){
  const d = STATE.diary[k]||{}, moves = (d.workouts||[]).reduce((n,w)=> n+(w.kcal||0),0), gym = sessionKcal(d.session), b = bmr();
  const assumed = d.active && b ? b*(ACTIVITY[STATE.profile.activityLevel][0]-1) : 0;
  return {moves,gym,active:d.active||0,assumed,total:d.active ? Math.max(0,d.active-assumed) : moves+gym};
}
const budget = k=> STATE.goals.calorieGoal+(STATE.goals.addBurn ? burn(k).total : 0);
const trained = k=>{ const d = STATE.diary[k]; return !!d && ((d.workouts||[]).length > 0 || !!d.session && doneSets(d.session) > 0); };
/* When will the goal weight arrive? Real weigh-ins win once there are enough; until then, the calorie plan. */
function forecast(){
  const goal = STATE.goals.weightGoalKg, cur = latestKg(); if(!goal || !cur) return null;
  const need = goal-cur, start = STATE.goals.startWeightKg;
  if(Math.abs(need) < .15 || start && (start-goal)*(cur-goal) < 0) return {done:true,goal};
  const from = addDays(today(),-35), w = weights().filter(x=> x.date >= from), t = tdee(); let rate = null, how = '';
  if(w.length >= 4 && (dateOf(w[w.length-1].date)-dateOf(w[0].date))/864e5 >= 14){
    const xs = w.map(x=> (dateOf(x.date)-dateOf(w[0].date))/864e5), mx = xs.reduce((a,b)=> a+b)/xs.length, my = w.reduce((a,x)=> a+x.kg,0)/w.length;
    rate = xs.reduce((a,x,i)=> a+(x-mx)*(w[i].kg-my),0)/xs.reduce((a,x)=> a+(x-mx)**2,0); how = 'trend';
  }
  const ok = v=> v !== null && v*need > 0 && Math.abs(v)*7 >= .05;
  if(!ok(rate) && t){ const p = (STATE.goals.calorieGoal-t)/7700; if(ok(p) && how !== 'trend') { rate = p; how = 'plan'; } }
  if(!ok(rate)) return {goal,stuck:how === 'trend' ? 'trend' : 'plan',known:!!t};
  const days = Math.ceil(need/rate); return {goal,how,week:Math.abs(rate)*7,days,date:days > 1825 ? null : addDays(today(),days)};
}
const longDay = k=> dateOf(k).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
function forecastText(f){
  const g = `${r1(showW(f.goal))} ${wUnit()}`;
  if(f.done) return `You've reached your goal of ${g}.`;
  if(f.stuck) return f.stuck === 'trend' ? `Your weigh-ins over the last month aren't moving towards ${g} yet.` : f.known ? `Your calorie target won't move you towards ${g}. Check it in Me.` : `Add your age, height and weight in Me to see when you'll reach ${g}.`;
  if(!f.date) return `At this pace ${g} is more than five years away.`;
  return f.how === 'trend' ? `At your pace over the last month (${r1(showW(f.week))} ${wUnit()} a week), you'll reach ${g} around ${longDay(f.date)}.` : `If you keep to your calorie target, you'll reach ${g} around ${longDay(f.date)}.`;
}

/* ---------- Search ----------
   Indian food names have no fixed spelling in English, so both sides are folded to a rough
   phonetic form: "bhindi/bindi", "chhole/chole/choley", "daal/dal", "puri/poori" all meet. */
const foldWord = w=> w.replace(/ph/g,'f').replace(/chh?/g,'C').replace(/([tdbkgjsCr])h/g,'$1').replace(/aa+/g,'a').replace(/ee+|ii+|ey$|ie$|y$/g,'i').replace(/oo+|uu+/g,'u')
  .replace(/ck|c|q/g,'k').replace(/w/g,'v').replace(/z/g,'j').replace(/(.)\1+/g,'$1').replace(/(.{3,})s$/,'$1');
const words = s=> s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const foldAll = s=> words(s).map(foldWord);
const indexOf = (name,aka)=>({name:foldAll(name), aka:foldAll(aka||''), plain:words(name).join(' '), alts:name.split(/[\/(),]/).concat((aka||'').split(',')).map(x=> foldAll(x).join(' ')).filter(Boolean)});
FOODS.forEach(f=> f.ix = indexOf(f.name,f.aka));
function near(a,b){ // true if one edit (or swap) apart
  if(Math.abs(a.length-b.length) > 1) return false;
  let i = 0; while(i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function score(ix,q,plain,fuzzy){
  let s = 0;
  for(const t of q){
    let best = 0;
    ix.name.forEach((w,i)=>{ const v = w === t ? 10 : w.startsWith(t) ? 7 : t.length > 2 && w.includes(t) ? 3 : fuzzy && t.length > 3 && near(w,t) ? 2 : 0; if(v) best = Math.max(best, v + (i === 0 ? 2 : 0)); });
    if(best < 7) ix.aka.forEach(w=>{ const v = w === t ? 6 : w.startsWith(t) ? 4 : fuzzy && t.length > 3 && near(w,t) ? 1 : 0; if(v > best) best = v; });
    if(!best) return 0;
    s += best;
  }
  const at = ix.alts.indexOf(q.join(' '));
  if(at >= 0) s += (at === 0 ? 7 : 5.5)*q.length; else if(ix.plain.startsWith(plain)) s += 2;
  return s/q.length - ix.name.length*.12;
}
function myFoods(){
  return STATE.customFoods.map(f=>({type:'custom',id:f.id})).concat(STATE.customMeals.map(m=>({type:'meal',id:m.id}))).map(resolve).filter(Boolean);
}
function recent(limit){
  const seen = new Map();
  for(let i = 0; i < 60; i++){
    const d = STATE.diary[addDays(today(),-i)]; if(!d) continue;
    STATE.mealSlots.forEach(s=> (d[s.id]||[]).forEach(e=>{ const k = e.ref.type+e.ref.id, x = seen.get(k); if(x) x.n++; else seen.set(k,{ref:e.ref,qty:e.qty,n:1,i}); }));
  }
  return [...seen.values()].sort((a,b)=> (b.n-b.i*.25)-(a.n-a.i*.25)).slice(0,limit).map(x=>{ const b = resolve(x.ref); return b && {...b,lastQty:x.qty}; }).filter(Boolean);
}
const RAW = 'Ingredients';
function find(f){
  const wantRaw = f.region === RAW, q = foldAll(f.q), plain = words(f.q).join(' ');
  const ok = b=> (!f.veg || b.diet === 'v') && (!f.kind || b.kind === f.kind) && (!f.region || b.sub === f.region || b.region === f.region);
  let pool = f.region || (f.kind && !/^My /.test(f.kind)) ? [] : myFoods().map(b=>({b,ix:indexOf(b.name,'')}));
  pool = pool.concat(FOODS.map(x=>({f:x,ix:x.ix}))).filter(p=> ok(p.b || p.f));
  if(!q.length) return pool.filter(p=> f.region || f.kind || (p.f ? p.f.region !== RAW : true)).map(p=> p.b || resolve({type:'db',id:p.f.id}));
  const run = fz=> pool.map(p=>{ let s = score(p.ix,q,plain,fz); if(s > 0){ if(p.b) s += 3; if(p.f && p.f.region === 'Pan-India') s += .6; if(p.f && !wantRaw && p.f.region === RAW) s -= .8; } return {p,s}; }).filter(x=> x.s > 0).sort((a,b)=> b.s-a.s);
  let hits = run(false); if(hits.length < 3) hits = hits.concat(run(true).filter(x=> !hits.some(h=> h.p === x.p)));
  return hits.map(x=> x.p.b || resolve({type:'db',id:x.p.f.id}));
}

/* ---------- View state ---------- */
let view = 'today', date = today(), lastToday = today();
const newFilter = ()=>({q:'',kind:'',region:'',veg:false,more:60});
let browse = newFilter();
let sheet = null;   // {type, ...} — what the bottom sheet is showing
let stack = [];     // sheets to return to
let chartPick = null;

/* ---------- Toast ---------- */
function toast(msg, undo){
  const el = document.createElement('div'); el.className = 'toast';
  const t = document.createElement('span'); t.textContent = msg; el.append(t);
  if(undo){ const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = ()=>{ el.remove(); undo(); }; el.append(b); }
  $('toasts').replaceChildren(el);
  setTimeout(()=> el.remove(), undo ? 5000 : 3000);
}

/* ---------- Frame ---------- */
const TABS = [['workout','Workout','dumb'],['foods','Foods','foods'],['today','Today','today'],['trends','Trends','trends'],['me','Me','me']];
function renderTabs(){
  const cur = view === 'nutrients' ? 'today' : view;
  $('tabs').innerHTML = TABS.map(([id,label,ic])=> `<button data-act="go" data-v="${id}" class="${id === 'today' ? 'mid' : ''}" ${cur === id ? 'aria-current="page"' : ''}><span class="i">${ICON[ic]}</span>${label}</button>`).join('');
}
function render(enter){
  const el = $('view');
  el.innerHTML = {today:viewToday,foods:viewFoods,trends:viewTrends,me:viewMe,nutrients:viewNutrients,workout:viewWorkout}[view]();
  el.classList.toggle('enter', !!enter);
  if(enter) window.scrollTo(0,0);
  renderTabs();
}
const go = v=>{ view = v; chartPick = null; render(true); };
const barHtml = (title,sub,right='',left='')=> `<div class="bar">${left}<h1>${title}${sub ? `<span class="sub">${sub}</span>` : ''}</h1>${right}</div>`;
const calIcon = svg('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>');
const dateBar = (title,sub)=> barHtml(title || dayName(date), sub || (title ? dayName(date) : longDate(date)),
  `<button class="round" data-act="cal" aria-label="Open calendar">${calIcon}</button><button class="round" data-act="day" data-n="-1" aria-label="Previous day">${ICON.left}</button><button class="round" data-act="day" data-n="1" aria-label="Next day">${ICON.right}</button>`,
  title === 'Nutrients' ? `<button class="round" data-act="go" data-v="today" aria-label="Back" style="margin-left:-10px">${ICON.left}</button>` : '');

/* ---------- Today ---------- */
const MACROS = [['protein','Protein','proteinGoal'],['carbs','Carbs','carbGoal'],['fat','Fat','fatGoal'],['fiber','Fibre','fiberGoal']];
/* The day drawn as a thali: the rim is calories, each katori fills with one macro. */
function thali(t){
  const g = STATE.goals, all = budget(date), pct = all > 0 ? t.kcal/all : 0, left = Math.round(all-t.kcal);
  const R = 162, C = 2*Math.PI*R, over = left < 0, c = 172;
  const katoris = MACROS.map(([k,,goal],i)=>{
    const a = (-162+i*48)*Math.PI/180, x = c+98*Math.cos(a), y = c+98*Math.sin(a), p = g[goal] > 0 ? clamp(t[k]/g[goal],0,1) : 0;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="37" fill="url(#rimg)"/><circle r="32" fill="var(--steel-4)"/><circle class="fill" r="${(p ? 6+26*Math.sqrt(p)*.999 : 0).toFixed(1)}" fill="var(--${k})" opacity=".42"/><circle r="32" fill="none" stroke="var(--steel-3)" stroke-width="1"/><text class="k num" y="6.5" text-anchor="middle">${nf(t[k])}</text></g>`; }).join('');
  return `<button class="thali" data-act="energy" aria-label="${over ? nf(-left)+' calories over' : nf(left)+' of '+nf(all)+' calories left'}. ${MACROS.map(([k,l,gk])=> `${l} ${nf(t[k])} of ${g[gk]} grams`).join(', ')}. Show the breakdown.">
  <svg viewBox="0 0 344 344" aria-hidden="true"><defs>
    <radialGradient id="plate" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="var(--steel-1)"/><stop offset=".72" stop-color="var(--steel-2)"/><stop offset="1" stop-color="var(--steel-3)"/></radialGradient>
    <linearGradient id="rimg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--steel-1)"/><stop offset=".55" stop-color="var(--steel-3)"/><stop offset="1" stop-color="var(--steel-1)"/></linearGradient></defs>
    <circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line)" stroke-width="13"/>
    ${pct > 0 ? `<circle class="rim" cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--${over ? 'chilli' : 'leaf'})" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(C*clamp(pct,.004,1)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>` : ''}
    <circle cx="${c}" cy="${c}" r="151" fill="url(#rimg)"/><circle cx="${c}" cy="${c}" r="146" fill="url(#plate)"/><circle cx="${c}" cy="${c}" r="139" fill="none" stroke="var(--steel-1)" stroke-opacity=".7" stroke-width="1.5"/>
    ${katoris}
    <text class="n num" x="${c}" y="238" text-anchor="middle">${nf(Math.abs(left))}</text><text class="l num" x="${c}" y="263" text-anchor="middle">${over ? 'kcal over' : 'kcal left'}</text><text class="l num" x="${c}" y="284" text-anchor="middle">of ${nf(all)}</text></svg></button>`;
}
const macroLine = t=> `<p class="mline num">${MACROS.map(([k,l])=> `<span style="--c:var(--${k})"><i></i>${l} ${nf(t[k])} g</span>`).join('')}</p>`;
function mealCard(m){
  const list = day(date)[m.id], t = sumEntries(list);
  return `<section class="card meal"><div class="head"><button class="mname" data-act="meal" data-meal="${esc(m.id)}" aria-label="${esc(m.name)}: rename and options"><h3>${esc(m.name)}</h3>${ICON.more}</button>${list.length ? `<span class="num"><b>${nf(t.kcal)}</b> <span class="mute">kcal</span></span>` : ''}<button class="round" data-act="add" data-meal="${esc(m.id)}" aria-label="Add to ${esc(m.name)}">${ICON.plus}</button></div>${list.length ? macroLine(t) : ''}`
    + list.map((e,i)=>{ const b = resolve(e.ref); return b ? `<div class="row"><button data-act="entry" data-meal="${esc(m.id)}" data-i="${i}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${esc(qtyText(b,e.qty))}</i></span><span class="kc num">${nf(b.n.kcal*e.qty)}</span></button></div>` : ''; }).join('') + `</section>`;
}
function activityCard(){
  const d = day(date), b = burn(date), s = d.session, rows = [];
  if(s) rows.push(`<div class="row"><button data-act="go" data-v="workout"><span class="t"><b>${esc(s.name)}</b><i>${doneSets(s)} of ${allSets(s.ex)} sets done</i></span><span class="kc num">${nf(b.gym)}</span></button></div>`);
  d.workouts.forEach((w,i)=> rows.push(`<div class="row"><span class="main"><span class="t"><b>${esc(w.name)}</b>${w.duration ? `<i>${w.duration} minutes</i>` : ''}</span><span class="kc num">${w.kcal ? nf(w.kcal) : ''}</span></span><button class="round" data-act="delworkout" data-i="${i}" aria-label="Remove ${esc(w.name)}">${ICON.x}</button></div>`));
  rows.push(`<div class="row"><button data-act="health"><span class="t"><b>Apple Health</b><i>${d.active ? 'Active energy for the whole day' : 'Bring in your active energy'}</i></span>${d.active ? `<span class="kc num">${nf(d.active)}</span>` : `<span class="mute">${ICON.right}</span>`}</button></div>`);
  return `<section class="card meal"><div class="head"><h3>Activity</h3><span class="num"><b>${nf(b.total)}</b> <span class="mute">kcal${STATE.goals.addBurn ? ' added' : ' burned'}</span></span><button class="round" data-act="workout" aria-label="Add activity">${ICON.plus}</button></div>${rows.join('')}</section>`;
}
function waterCard(){
  const w = day(date).water, goal = STATE.goals.waterGoalMl;
  return `<section class="card water"><button class="wtext" data-act="watersheet" aria-label="Water: ${w} of ${goal} millilitres. Add another amount."><h3>Water</h3><span class="mute num">${nf(w)} / ${nf(goal)} ml</span><span class="track"><i style="width:${clamp(w/goal,0,1)*100}%;background:var(--fat)"></i></span></button><button class="round" data-act="water" data-n="-${GLASS}" ${w ? '' : 'disabled'} aria-label="Remove a glass">${ICON.minus}</button><button class="round" data-act="water" data-n="${GLASS}" aria-label="Add a glass, ${GLASS} ml">${ICON.plus}</button></section>`;
}
const hrs = ms=>{ const m = Math.max(0,Math.floor(ms/6e4)); return `${Math.floor(m/60)} h ${pad(m%60)} m`; };
function moreCard(){
  const d = day(date), f = STATE.fast, last = [...STATE.metrics].filter(m=> m.date === date), row = (act,title,sub)=> `<div class="row"><button data-act="${act}"><span class="t"><b>${title}</b><i>${sub}</i></span><span class="mute">${ICON.right}</span></button></div>`;
  return `<section class="card meal"><div class="head" style="min-height:46px"><h3>More</h3></div>${row('fast','Fasting',f ? `${hrs(Date.now()-f.start)} of ${f.hours} hours` : 'Not fasting')}${row('metrics','Body measurements',last.length ? `${last.length} logged this day` : 'Waist, body fat, sleep and more')}${row('note','Note for the day',d.note ? esc(d.note.slice(0,60)) : 'How did it go?')}</section>`;
}
function viewToday(){
  const t = totals(date), g = STATE.goals, name = STATE.profile.name.trim(), f = forecast();
  return dateBar('', date === today() && name ? `Namaste, ${esc(name)} · ${midDate(date)}` : '') + installNote() + burnNote() + thali(t)
  + `<div class="macros">${MACROS.map(([k,l,gk])=> `<div style="--c:var(--${k})"><b>${l}</b><span class="num">${nf(t[k])} / ${nf(g[gk])} g</span></div>`).join('')}</div>
  ${f && f.date && date === today() ? `<button class="goalline" data-act="go" data-v="trends">${r1(showW(f.goal))} ${wUnit()} around <b>${longDay(f.date)}</b></button>` : ''}
  <div class="btns" style="margin-top:12px"><button class="btn main" data-act="add">${ICON.plus} Add food</button><button class="btn" style="background:var(--card)" data-act="go" data-v="nutrients">Nutrients</button></div>`
  + waterCard() + activityCard() + STATE.mealSlots.map(mealCard).join('')
  + `<div class="btns" style="margin-top:12px"><button class="btn" style="background:none;color:var(--leaf)" data-act="slotnew">${ICON.plus} Add a meal</button>${!logged(date) && logged(addDays(date,-1)) ? `<button class="btn" style="background:none;color:var(--leaf)" data-act="copyday">Copy yesterday</button>` : ''}</div>` + moreCard();
}
/* People who set targets before workouts counted would otherwise have exercise added twice. */
function burnNote(){
  if(STATE.seen.burn || !STATE.goals.addBurn || !STATE.profile.age || STATE.profile.activityLevel === 'sedentary') return '';
  return `<div class="note"><p><b>Workouts now add to your daily calories.</b> In Me, set Activity to describe your day without workouts, so exercise isn't counted twice.</p><button class="round" data-act="seen" data-k="burn" aria-label="Dismiss">${ICON.x}</button></div>`;
}

/* ---------- Workout ---------- */
const routine = id=> STATE.routines.find(x=> x.id === id);
const planned = k=> STATE.week[dateOf(k).getDay()];
const lastLift = (name,before)=>{ const f = name.toLowerCase(); for(let i = 1; i < 200; i++){ const k = addDays(before,-i), s = STATE.diary[k] && STATE.diary[k].session, e = s && s.ex.find(x=> x.name.toLowerCase() === f && x.kg); if(e) return {...e,date:k}; } return null; };
const liftText = e=> `${r1(showW(e.kg))} ${wUnit()}${e.reps ? ` × ${e.reps}` : ''}`;
const planText = ex=> `${ex.length} exercise${ex.length === 1 ? '' : 's'}, ${allSets(ex)} sets, about ${nf(planKcal(ex))} kcal`;
function weekStrip(){
  const back = (dateOf(date).getDay()+6)%7, mon = addDays(date,-back);
  return `<div class="week">${Array.from({length:7},(_,i)=>{ const k = addDays(mon,i), p = planned(k), rt = routine(p); return `<button data-act="setday" data-d="${k}" ${k === date ? 'aria-current="date"' : ''} aria-label="${longDate(k)}${rt ? ', '+esc(rt.name) : p === 'rest' ? ', rest' : ''}${trained(k) ? ', trained' : ''}"><span>${WEEKDAYS[dateOf(k).getDay()].slice(0,3)}</span><b class="num">${dateOf(k).getDate()}</b><i class="${trained(k) ? 'on' : rt ? 'plan' : ''}"></i></button>`; }).join('')}</div>`;
}
function sessionCard(s){
  const done = doneSets(s), all = allSets(s.ex), k = sessionKcal(s), full = s.ex.reduce((n,e)=> n+e.sets*setKcal(e,s.kg),0);
  return `<section class="card" style="padding-bottom:6px"><div class="head"><h2>${esc(s.name)}</h2>${done === all ? `<span class="donetag">${ICON.check} Done</span>` : ''}</div>
    <div class="big num" style="margin-top:12px">${nf(k)}<small>of ${nf(full)} kcal, ${done} of ${all} sets</small></div><div class="track"><i style="width:${all ? done/all*100 : 0}%"></i></div>
    <div style="margin:14px -16px 0">${s.ex.map((e,i)=>{ const all = e.done.every(Boolean), prev = !e.kg && lastLift(e.name,date);
      return `<div class="ex ${all ? 'all' : ''}"><div class="exh"><button class="exname" data-act="lift" data-i="${i}"><b>${esc(e.name)}</b><i>${e.kind === 'cardio' ? `${e.min} minutes, ${nf(setKcal(e,s.kg))} kcal` : `${nf(setKcal(e,s.kg))} kcal a set`}${e.kg ? ` · <span class="lift">${liftText(e)}</span>` : prev ? ` · last time ${liftText(prev)}` : e.kind === 'compound' || e.kind === 'isolation' ? ' · add weight' : ''}</i></button><button class="tick ${all ? 'on' : ''}" data-act="exall" data-i="${i}" ${pressed(all)} aria-label="${esc(e.name)}: all done">${ICON.check}</button></div>
      ${e.sets > 1 ? `<div class="sets">${e.done.map((d,j)=> `<button class="${d ? 'on' : ''}" data-act="set" data-i="${i}" data-j="${j}" ${pressed(d)} aria-label="Set ${j+1}">${d ? ICON.check : j+1}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div></section>
    <div class="btns" style="margin-top:12px"><button class="btn" style="background:var(--card)" data-act="sreset" ${done ? '' : 'disabled'}>Reset ${date === today() ? 'today' : 'workout'}</button><button class="btn" style="background:var(--card)" data-act="schange">Change workout</button></div>`;
}
function viewWorkout(){
  const s = day(date).session, p = planned(date), rt = routine(p), order = rt ? [rt].concat(STATE.routines.filter(x=> x !== rt)) : STATE.routines;
  const pick = `<section class="card meal"><div class="head"><h2>${rt ? `${esc(rt.name)} is planned` : p === 'rest' ? 'Rest day' : 'Choose a workout'}</h2></div>${order.map(x=> `<div class="row"><button data-act="routine" data-id="${esc(x.id)}"><span class="t"><b>${esc(x.name)}</b><i>${planText(x.ex)}</i></span></button><button class="btn ${x === rt || !rt ? 'main' : ''}" style="min-height:42px;padding:0 16px;margin-right:14px" data-act="sstart" data-id="${esc(x.id)}">Start</button></div>`).join('') || '<div class="row"><span class="main mute">Save your first workout below.</span></div>'}</section>`;
  return dateBar('Workout',longDate(date)) + weekStrip() + (s ? sessionCard(s) : pick)
  + `<button class="btn wide" style="margin-top:12px;background:var(--card)" data-act="workout">${ICON.plus} Log another activity</button>
  <h2 class="title">Your workouts</h2><div class="list" style="margin-top:6px">${STATE.routines.map(x=> `<div class="row"><button data-act="routine" data-id="${esc(x.id)}"><span class="t"><b>${esc(x.name)}</b><i>${planText(x.ex)}</i></span><span class="mute">${ICON.edit}</span></button></div>`).join('')}<button class="btn" data-act="routine">New workout</button></div>
  <h2 class="title">Weekly plan</h2><div class="card" style="margin-top:6px;padding:4px 16px">${[1,2,3,4,5,6,0].map(i=> `<label class="kv" style="align-items:center;padding:5px 0"><span>${WEEKDAYS[i]}</span><select class="chip" data-week="${i}" aria-label="${WEEKDAYS[i]}"><option value="">Not planned</option><option value="rest" ${STATE.week[i] === 'rest' ? 'selected' : ''}>Rest</option>${STATE.routines.map(x=> `<option value="${esc(x.id)}" ${STATE.week[i] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`).join('')}</div>
  <p class="mute small" style="margin:14px 2px">Calories are estimated from your weight and the kind of exercise, about ${nf(setKcal({kind:'compound'},bodyKg()))} for a set of a big lift and ${nf(setKcal({kind:'isolation'},bodyKg()))} for a smaller one, including rest between sets. Only the energy above resting is counted.</p>`;
}
const standalone = ()=> window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function installNote(){
  if(STATE.seen.install || standalone() || !/iPhone|iPad/.test(navigator.userAgent) || !/^https/.test(location.protocol) || window.Capacitor) return '';
  return `<div class="note"><p><b>Install Thali before you start.</b> In Safari, tap Share, then Add to Home Screen. The installed app keeps its own diary, separate from this tab.</p><button class="round" data-act="seen" data-k="install" aria-label="Dismiss">${ICON.x}</button></div>`;
}
const barRow = (label,val,goal,unit,limit)=>{
  const p = goal ? val/goal : 0;
  return `<div class="nut"><div><span>${label}</span><span class="num">${fmt(val)}${goal ? ` ${limit ? 'of max' : '/'} ${fmt(goal)}` : ''} ${unit}</span></div>${goal ? `<div class="track"><i class="${limit && p > 1 ? 'over' : ''}" style="width:${clamp(p,0,1)*100}%"></i></div>` : ''}</div>`;
};
let nutDays = 1;
function average(days){
  const ks = Array.from({length:days},(_,i)=> addDays(today(),-1-i)).filter(logged), n = ks.length;
  return {n, t:n ? scale(ks.reduce((t,k)=> plus(t,totals(k)),zero()),1/n) : zero(), burn:n ? ks.reduce((x,k)=> x+burn(k).total,0)/n : 0, budget:n ? ks.reduce((x,k)=> x+budget(k),0)/n : 0};
}
const targetRows = ()=>{ const G = {...FIXED_TARGETS,...STATE.goals}; return NUTRIENT_GROUPS.flatMap(g=> g.rows).filter(r=> r[3] && !r[4] && !['protein','carbs','fat','chromium','molybdenum','vitB7','iodine'].includes(r[0])).map(r=>({k:r[0],label:r[1],unit:r[2],goal:G[r[3]]})); };
const nutScore = t=>{ const rs = targetRows(); return rs.reduce((n,x)=> n+Math.min(1,t[x.k]/x.goal),0)/rs.length*100; };
const lowest = t=> targetRows().map(x=>({...x,p:t[x.k]/x.goal,v:t[x.k]})).filter(x=> x.p < .7).sort((a,b)=> a.p-b.p).slice(0,4);
function viewNutrients(){
  const av = nutDays > 1 ? average(nutDays) : null, t = av ? av.t : totals(date), G = {...FIXED_TARGETS,...STATE.goals};
  return dateBar('Nutrients') + seg('nutdays',[['1',dayName(date)],['7','7-day average'],['30','30-day']],String(nutDays))
    + `<section class="card"><div class="big num">${Math.round(nutScore(t))}%<small>of your vitamin, mineral and fibre targets${av ? `, over ${av.n} logged day${av.n === 1 ? '' : 's'}` : ''}</small></div></section>`
    + NUTRIENT_GROUPS.map(gr=> `<h2 class="title">${gr.title}</h2><div class="card" style="margin-top:6px;padding:8px 16px">${gr.rows.map(([k,l,u,gk,lim])=> barRow(l,t[k],gk && G[gk],u,lim)).join('')}${gr.title === 'Main' ? barRow('Net carbs, without fibre',Math.max(0,t.carbs-t.fiber),null,'g') : ''}</div>`).join('')
    + `<p class="mute small" style="margin:16px 2px">Targets are general adult reference values, not medical advice. Vitamins and minerals for cooked dishes are close estimates: your recipe will differ from the typical one.</p>`;
}

/* ---------- Food lists ---------- */
const DISH_KINDS = ['Breakfast','Breads','Rice','Dals','Vegetables','Meat, fish & egg','Meals','Snacks','Sweets','Drinks','Sides'];
const RAW_KINDS = KINDS.filter(k=> !DISH_KINDS.includes(k)).concat('Vegetables');
const searchBox = (f,id)=> `<div class="search">${ICON.search}<input id="${id}" type="search" placeholder="Search ${nf(FOODS.length)} foods" value="${esc(f.q)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search foods"><button class="round" data-act="scan" aria-label="Scan a barcode">${ICON.scan}</button></div>`;
const filters = f=>{ const kinds = f.region === RAW ? RAW_KINDS : DISH_KINDS;
  return `<div class="chips"><button class="chip" data-act="veg" ${pressed(f.veg)}>${mark('v')} Veg</button>
  <select class="chip ${f.region ? 'on' : ''}" data-chg="region" aria-label="Cuisine"><option value="">All cuisines</option>${REGIONS.map(r=> `<option ${f.region === r ? 'selected' : ''} value="${esc(r)}">${r === RAW ? 'Raw ingredients' : esc(r)}</option>`).join('')}</select>
  ${(STATE.customMeals.length ? ['My meals'] : []).concat(STATE.customFoods.length ? ['My foods'] : [],kinds).map(k=> `<button class="chip" data-act="kind" data-k="${esc(k)}" ${pressed(f.kind === k)}>${esc(k)}</button>`).join('')}</div>`; };
function foodRow(b,adding,qty){
  const q = qty||1, sub = `${b.sub === RAW ? 'Raw ingredient' : b.sub} · ${qty ? qtyText(b,qty) : b.label}`;
  return `<div class="row"><button data-act="food" data-t="${b.ref.type}" data-id="${esc(b.ref.id)}" ${qty ? `data-q="${qty}"` : ''}>${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${esc(sub)}</i></span><span class="kc num">${nf(b.n.kcal*q)}</span></button>
  ${adding ? `<button class="round add" data-act="quick" data-t="${b.ref.type}" data-id="${esc(b.ref.id)}" data-q="${q}" aria-label="Add ${esc(b.name)}">${ICON.plus}</button>` : ''}</div>`;
}
function results(f,adding){
  if(adding && !f.q && !f.kind && !f.region && !f.veg){
    const r = recent(25);
    if(r.length) return `<h3 class="title" style="margin-top:14px">You often eat</h3><div class="list" style="margin-top:6px">${r.map(b=> foodRow(b,true,b.lastQty)).join('')}</div>`;
  }
  const hits = find(f), ai = f.q.trim().length > 1 && !(sheet && (sheet.recipe || sheet.link)) ? `<button class="btn" data-act="ai">Not here? Ask AI about “${esc(f.q.trim())}”</button>` : '';
  if(!hits.length) return `<div class="list"><p>Nothing matches${f.q ? ` “${esc(f.q)}”` : ''}. Try another spelling, or add it.</p>${ai.replace('Not here? ','')}<button class="btn" data-act="newfood">Enter it myself</button></div>`;
  return `<div class="list">${hits.slice(0,f.more).map(b=> foodRow(b,adding)).join('')}${hits.length > f.more ? `<button class="btn" data-act="more">Show more (${nf(hits.length-f.more)})</button>` : ''}${ai}</div>`;
}
function viewFoods(){
  return barHtml('Foods') + searchBox(browse,'q') + filters(browse)
    + `<div id="res">${results(browse,false)}</div><div class="btns"><button class="btn" style="background:var(--card)" data-act="newfood">New food</button><button class="btn" style="background:var(--card)" data-act="newrecipe">New meal or recipe</button></div>`;
}

/* ---------- Trends ---------- */
function calorieChart(){
  const W = 330, H = 170, base = 142, top = 26, days = Array.from({length:7},(_,i)=> addDays(today(),i-6)), vals = days.map(d=> totals(d).kcal), goal = STATE.goals.calorieGoal;
  const max = Math.max(goal,...vals) || 1, y = v=> base-(base-top)*v/max, bw = 24, step = W/7;
  const pick = chartPick && chartPick.c === 'kcal' ? chartPick.i : -1;
  return `<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calories for the last 7 days: ${days.map((d,i)=> `${shortDate(d)} ${nf(vals[i])}`).join(', ')}">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>
    ${vals.map((v,i)=>{ const x = i*step+(step-bw)/2, h = base-y(v), r = Math.min(4,h); return v ? `<path d="M${x} ${base}V${y(v)+r}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}V${base}Z" fill="var(--leaf)" opacity="${pick < 0 || pick === i ? 1 : .45}"/>` : ''; }).join('')}
    <line x1="0" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><line x1="0" x2="16" y1="8" y2="8" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><text x="21" y="12">Target ${nf(goal)}</text>
    ${days.map((d,i)=> `<text x="${i*step+step/2}" y="162" text-anchor="middle">${dateOf(d).toLocaleDateString('en-IN',{weekday:'short'})}</text><rect class="hit" data-act="pick" data-c="kcal" data-i="${i}" x="${i*step}" y="0" width="${step}" height="${H}"/>`).join('')}</svg>
    ${pick >= 0 ? `<div class="tip" style="left:${clamp((pick+.5)/7*100,14,86)}%">${shortDate(days[pick])}: ${nf(vals[pick])} kcal</div>` : ''}</div>`;
}
function lineChart(log,conv,unit,goalV,pickable){
  log = log.slice(-60); if(log.length < 2) return log.length ? '<p class="mute" style="margin-top:10px">One more entry and you’ll see a line.</p>' : '';
  const W = 330, H = 170, L = 6, Rr = 44, top = 24, base = 140, goal = goalV;
  const v = log.map(w=> conv(w.v)), all = goal ? v.concat(conv(goal)) : v, lo = Math.min(...all), hi = Math.max(...all), padv = Math.max((hi-lo)*.15,.6);
  const t0 = +dateOf(log[0].date), t1 = +dateOf(log[log.length-1].date), x = w=> L+(W-L-Rr)*(dateOf(w.date)-t0)/(t1-t0), y = n=> base-(base-top)*(n-lo+padv)/(hi-lo+2*padv);
  const pick = pickable && chartPick && chartPick.c === 'kg' && log[chartPick.i] ? chartPick.i : -1, last = log.length-1, dot = pick >= 0 ? pick : last;
  return `<div class="plot"><svg viewBox="0 0 ${W} ${H}" ${pickable ? 'data-act="pickw"' : ''} role="img" aria-label="From ${shortDate(log[0].date)} to ${shortDate(log[last].date)}: ${r1(v[0])} to ${r1(v[last])} ${unit}">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>
    ${goal ? `<line x1="0" x2="${W}" y1="${y(conv(goal))}" y2="${y(conv(goal))}" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><text x="${W}" y="${y(conv(goal))-6}" text-anchor="end">Goal ${r1(conv(goal))}</text>` : ''}
    <polyline points="${log.map((w,i)=> `${x(w).toFixed(1)},${y(v[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--leaf)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(log[dot])}" cy="${y(v[dot])}" r="5" fill="var(--leaf)" stroke="var(--card)" stroke-width="2"/>
    ${pick < 0 && !(goal && Math.abs(y(v[last])-y(conv(goal))) < 16) ? `<text x="${x(log[last])+10}" y="${y(v[last])+4}" style="fill:var(--ink);font-weight:600">${r1(v[last])}</text>` : ''}
    <text x="0" y="160">${shortDate(log[0].date)}</text><text x="${x(log[last])}" y="160" text-anchor="middle">${shortDate(log[last].date)}</text><rect class="hit" width="${W}" height="${H}"/></svg>
    ${pick >= 0 ? `<div class="tip" style="left:${clamp(x(log[pick])/W*100,18,82)}%">${shortDate(log[pick].date)}: ${r1(v[pick])} ${unit}</div>` : ''}</div>`;
}
const weightChart = ()=> lineChart(weights().map(w=>({date:w.date,v:w.kg})),showW,wUnit(),STATE.goals.weightGoalKg,true);
let trendDays = 7;
function viewTrends(){
  const w = weights(), cur = latestKg(), start = STATE.goals.startWeightKg, goal = STATE.goals.weightGoalKg;
  const ds = Array.from({length:6},(_,i)=> addDays(today(),-1-i)).filter(logged), avg = ds.length ? ds.reduce((s,d)=> s+totals(d).kcal,0)/ds.length : 0;
  const fc = forecast(), av = average(trendDays), low = av.n ? lowest(av.t) : [];
  const first = addDays(today(), -(11*7+(dateOf(today()).getDay()+6)%7));
  const diff = cur != null && start != null ? showW(cur)-showW(start) : 0;
  return barHtml('Trends')
  + `<section class="card"><div class="head"><h2>Calories</h2><span class="mute">Last 7 days</span></div><div class="big num" style="margin-top:12px">${ds.length ? nf(avg) : '—'}<small>${ds.length ? `kcal average, ${ds.length} full day${ds.length > 1 ? 's' : ''}` : 'needs one full day'}</small></div>${calorieChart()}</section>
  <section class="card"><h2 style="font-size:19px;margin-bottom:10px">Averages</h2>${seg('trenddays',[['7','7 days'],['30','30 days'],['90','90 days']],String(trendDays))}<div style="margin-top:6px">${av.n ? kv('Eaten',nf(av.t.kcal)+' kcal')+kv('Burned in activity',nf(av.burn)+' kcal')+kv(av.t.kcal > av.budget ? 'Over target' : 'Under target',nf(Math.abs(av.budget-av.t.kcal))+' kcal')+MACROS.map(([k,l,gk])=> kv(l,`${nf(av.t[k])} of ${nf(STATE.goals[gk])} g`)).join('') : '<p class="mute" style="padding:10px 0">Log a full day to see averages.</p>'}</div>${low.length ? `<h3 style="font-size:16px;margin-top:12px">Running low</h3>${low.map(x=> barRow(x.label,x.v,x.goal,x.unit)).join('')}` : ''}</section>
  <section class="card"><div class="head"><h2>Weight</h2><button class="link" data-act="weigh" style="min-height:0">Log weight</button></div>
    <div class="big num" style="margin-top:12px">${cur != null ? r1(showW(cur)) : '—'}<small>${wUnit()}${Math.abs(diff) >= .1 ? `, ${r1(Math.abs(diff))} ${diff < 0 ? 'down' : 'up'} since you started` : ''}</small></div>${weightChart()}
    ${goal && fc ? `<p style="margin-top:10px">${forecastText(fc)}</p>` : `<button class="link" data-act="go" data-v="me">Set a goal weight</button>`}
    ${w.length ? `<details><summary>All weigh-ins</summary><div style="margin:0 -16px">${[...w].reverse().map(x=> `<div class="row"><span class="main"><span class="t"><b>${r1(showW(x.kg))} ${wUnit()}</b><i>${longDate(x.date)}</i></span></span><button class="round" data-act="delweight" data-d="${x.date}" aria-label="Delete weigh-in">${ICON.x}</button></div>`).join('')}</div></details>` : ''}</section>
  <section class="card"><div class="head"><h2>Consistency</h2><span class="mute">Last 12 weeks</span></div>
    <div class="heat" role="img" aria-label="${Array.from({length:84},(_,i)=> addDays(first,i)).filter(logged).length} days logged in the last 12 weeks">${Array.from({length:84},(_,i)=>{ const k = addDays(first,i); return `<i class="${k > today() ? 'off' : logged(k) ? 'on' : ''}"></i>`; }).join('')}</div>
    <p class="mute small" style="margin-top:10px">Each column is a week, Monday at the top. Filled squares are days you logged food.</p></section>`;
}

/* ---------- Me ---------- */
const field = (label,attrs,val,cls='')=> `<label class="f ${cls}"><span>${label}</span><input ${attrs} value="${val == null ? '' : esc(val)}"></label>`;
const numAttr = (bind,min,max,step=1)=> `type="number" inputmode="decimal" data-bind="${bind}" min="${min}" max="${max}" step="${step}"`;
const seg = (act,opts,cur)=> `<div class="seg">${opts.map(([v,l])=> `<button data-act="${act}" data-v="${v}" ${pressed(cur === v)}>${l}</button>`).join('')}</div>`;
function bodyFields(){
  const p = STATE.profile, inch = p.heightCm ? Math.round(p.heightCm/2.54) : null, add = STATE.goals.addBurn;
  return `<div class="f"><span class="f-l">Sex, used for the energy formula</span>${seg('sex',[['female','Female'],['male','Male']],p.sex)}</div>
  <div class="two">${field('Age',numAttr('profile.age',14,100),p.age)}${field(`Weight (${wUnit()})`,numAttr('weight',20,700,.1),latestKg() != null ? r1(showW(latestKg())) : null)}</div>
  <div class="three">${field('Height (cm)',numAttr('profile.heightCm',100,250),p.heightCm)}${field('or feet',numAttr('ft',3,8),inch ? Math.floor(inch/12) : null)}${field('and inches',numAttr('in',0,11),inch ? inch%12 : null)}</div>
  <label class="f"><span>${add ? 'Activity, not counting workouts' : 'Activity, including workouts'}</span><select data-bind="profile.activityLevel">${Object.keys(ACTIVITY).map(k=> `<option value="${k}" ${p.activityLevel === k ? 'selected' : ''}>${ACTIVITY[k][add ? 1 : 2]}</option>`).join('')}</select></label>
  <div class="f"><span class="f-l">Goal</span>${seg('goal',[['cut','Lose'],['maintain','Maintain'],['bulk','Gain']],p.goalType)}</div>
  ${p.goalType === 'maintain' ? '' : `<div class="f"><span class="f-l">How fast, per week</span>${seg('rate',[['0.25','¼ kg'],['0.5','½ kg'],['0.75','¾ kg'],['1','1 kg']],String(p.weeklyRateKg))}</div>`}`;
}
function suggestHtml(){
  const g = STATE.goals, s = suggested(), same = s && s.calorieGoal === g.calorieGoal && s.proteinGoal === g.proteinGoal;
  return s ? `<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"><p>Suggested for you: <b>${nf(s.calorieGoal)} kcal</b> with ${s.proteinGoal} g protein, ${s.carbGoal} g carbs, ${s.fatGoal} g fat.</p>${s.floored ? `<p class="mute small" style="margin-top:6px">Your chosen pace would go lower than is generally safe without a doctor, so this stops at ${nf(s.calorieGoal)}.</p>` : ''}${same ? '<p class="mute small" style="margin-top:6px">These are your current targets.</p>' : '<button class="btn main wide" style="margin-top:12px" data-act="usetargets">Use these targets</button>'}</div>` : '<p class="mute small" style="margin-top:14px">Fill in sex, age, weight and height to get suggested targets.</p>';
}
const startText = ()=>{ const s = suggested(); return s ? `Start with ${nf(s.calorieGoal)} kcal` : 'Start'; };
function viewMe(){
  const g = STATE.goals;
  return barHtml('Me')
  + `<section class="card"><h2 style="font-size:19px">About you</h2>${field('Name','type="text" data-bind="profile.name" maxlength="60" autocomplete="given-name" placeholder="Optional"',STATE.profile.name)}${bodyFields()}
  <div id="suggest">${suggestHtml()}</div></section>
  <section class="card"><h2 style="font-size:19px">Daily targets</h2><div class="two">${field('Calories',numAttr('goals.calorieGoal',800,8000),g.calorieGoal)}${field('Protein (g)',numAttr('goals.proteinGoal',0,500),g.proteinGoal)}${field('Carbs (g)',numAttr('goals.carbGoal',0,1000),g.carbGoal)}${field('Fat (g)',numAttr('goals.fatGoal',0,500),g.fatGoal)}${field('Fibre (g)',numAttr('goals.fiberGoal',0,200),g.fiberGoal)}${field('Water (ml)',numAttr('goals.waterGoalMl',500,8000,50),g.waterGoalMl)}</div>
  ${field(`Goal weight (${wUnit()})`,numAttr('goalweight',20,700,.1),g.weightGoalKg != null ? r1(showW(g.weightGoalKg)) : null)}
  <p id="fc" class="mute" style="margin-top:8px">${forecast() ? forecastText(forecast()) : ''}</p>
  <details><summary>Vitamin and mineral targets</summary><div class="two">${[['sodiumLimit','Sodium, max (mg)'],['potassiumGoal','Potassium (mg)'],['calciumGoal','Calcium (mg)'],['ironGoal','Iron (mg)'],['vitAGoal','Vitamin A (mcg)'],['vitCGoal','Vitamin C (mg)']].map(([k,l])=> field(l,numAttr('goals.'+k,0,20000),g[k])).join('')}</div></details></section>
  <section class="card"><h2 style="font-size:19px">App</h2><div class="f"><span class="f-l">Appearance</span>${seg('theme',[['system','Automatic'],['light','Light'],['dark','Dark']],g.theme)}</div>
  <div class="f"><span class="f-l">Colour</span><div class="swatches">${ACCENTS.map(([v,l,c])=> `<button data-act="accent" data-v="${v}" style="--c:${c||v}" ${pressed(g.accent === v)} aria-label="${l}">${g.accent === v ? ICON.check : ''}</button>`).join('')}<label class="own" style="--c:${ACCENTS.some(a=> a[0] === g.accent) ? 'transparent' : g.accent}" aria-label="Choose any colour"><input type="color" data-accent value="${g.accent||'#17603E'}">${ACCENTS.some(a=> a[0] === g.accent) ? ICON.plus : ICON.check}</label></div></div>
  <div class="f"><span class="f-l">Weight</span>${seg('unit',[['metric','Kilograms'],['imperial','Pounds']],g.unit)}</div>
  <div class="f"><span class="f-l">Calories burned in workouts</span>${seg('addburn',[['1','Add to my target'],['','Just show them']],g.addBurn ? '1' : '')}</div>
  <button class="link" data-act="slots" style="margin-top:12px">Edit meals</button></section>
  <section class="card"><h2 style="font-size:19px">AI food search</h2><p class="mute" style="margin-top:8px">${aiKey() ? `Ready, using your ${aiKey().startsWith('sk-ant-') ? 'Claude' : 'Gemini'} key.` : 'Looks up foods that aren’t in the app. Needs a free key, once.'}</p><button class="btn wide" style="margin-top:12px" data-act="aikey">${aiKey() ? 'Change key' : 'Set up'}</button></section>
  <section class="card"><h2 style="font-size:19px">Updates</h2><p class="mute num" style="margin-top:8px">Thali ${VERSION.split(' ')[0]}, build ${VERSION.split(' ')[1]}</p><button class="btn main wide" style="margin-top:12px" data-act="update">Update app</button></section>
  <section class="card"><h2 style="font-size:19px">Your data</h2><p class="mute" style="margin-top:8px">Everything stays on this phone: no account, no server. The one exception is AI food search, which sends the name of the food you ask about. Deleting the app deletes your diary, so save a backup now and then.</p>${storageOk ? '' : '<p style="color:var(--chilli);margin-top:8px">This browser is blocking storage, so nothing will be kept.</p>'}
  <div class="btns"><button class="btn main" data-act="export">Save backup</button><button class="btn" data-act="import">Restore</button></div><input type="file" id="file" accept=".json,application/json" hidden>
  <button class="link" style="color:var(--chilli);margin-top:10px" data-act="reset">Erase everything</button></section>
  <p class="mute small" style="margin:18px 2px">Raw ingredients use lab values from the Indian Food Composition Tables 2017 (National Institute of Nutrition, Hyderabad). Most dishes are calculated from typical recipes; the rest are estimates. Every food shows which. Thali is not medical advice.</p>`;
}

/* ---------- Sheets ---------- */
let lastFocus = null, lockY = 0;
function openSheet(s, keep){
  if(sheet && keep) stack.push(sheet); else if(!keep) stack = [];
  if(!sheet){ lastFocus = document.activeElement; lockY = window.scrollY; document.body.style.top = -lockY+'px'; document.body.classList.add('locked','has-sheet'); }
  sheet = s; drawSheet(true);
}
function closeSheet(all){
  stopScan();
  if(!all && stack.length){ sheet = stack.pop(); drawSheet(true); return; }
  if(!sheet) return;
  sheet = null; stack = [];
  $('sheet').hidden = $('scrim').hidden = true; $('sheet').innerHTML = '';
  document.body.classList.remove('locked','has-sheet'); document.body.style.top = ''; window.scrollTo(0,lockY);
  render();
  if(lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true});
}
function drawSheet(fresh){
  const el = $('sheet'), was = fresh ? 0 : (el.querySelector('.body')||{}).scrollTop;
  const o = SHEETS[sheet.type](sheet);
  el.innerHTML = `<header><h2 id="sheet-title">${o.title}</h2><button class="round" data-act="close" aria-label="${stack.length ? 'Back' : 'Close'}">${stack.length ? ICON.left : ICON.x}</button></header>${o.pin ? `<div class="pin">${o.pin}</div>` : ''}<div class="body">${o.body}</div>${o.foot ? `<footer>${o.foot}</footer>` : ''}`;
  el.setAttribute('aria-labelledby','sheet-title'); el.classList.toggle('tall', !!o.tall);
  el.hidden = $('scrim').hidden = false;
  if(fresh){ el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; if(o.focus){ const f = $(o.focus); if(f) f.focus(); } else el.focus({preventScroll:true}); }
  else el.querySelector('.body').scrollTop = was;
}
const kv = (k,v,style='')=> `<div class="kv" ${style ? `style="${style}"` : ''}><span>${k}</span><b class="num">${v}</b></div>`;
const mealSelect = cur=> `<label class="f"><span>Meal</span><select data-chg="meal">${STATE.mealSlots.map(s=> `<option value="${esc(s.id)}" ${s.id === cur ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>`;
const slotName = id=> (STATE.mealSlots.find(s=> s.id === id)||STATE.mealSlots[0]).name;
function slotNow(){ const h = new Date().getHours(), n = STATE.mealSlots.length, i = h < 11 ? 0 : h < 16 ? 1 : h < 19 ? 2 : 3; return STATE.mealSlots[n >= 4 ? i : Math.min(n-1,Math.floor(i*n/4))].id; }

const SHEETS = {
  add(s){
    return {title: s.link ? 'Which food is this?' : `Add to ${esc(slotName(s.meal))}`, tall:true, focus: s.focus ? 'q' : '',
      pin: searchBox(s.f,'q')+filters(s.f), body:`<div id="res">${results(s.f,!s.link)}</div>`,
      foot: s.link ? '' : `<span style="flex:1" id="count">${countText(s)}</span><button class="btn main" style="flex:none" data-act="closeall">Done</button>`};
  },
  food(s){
    const b = resolve(s.ref), q = s.unit === 'g' ? s.amt/(b.grams||1) : s.amt, n = scale(b.n, finite(q) ? q : 0), edit = s.edit, mine = b.src === 'c';
    return {title:esc(b.name), body:`<p class="facts">${mark(b.diet)}<span>${esc(b.sub === RAW ? 'Raw ingredient' : b.sub)} · ${esc(b.kind)}</span></p>
      <div class="card"><div class="amount"><button class="round" data-act="step" data-n="-1" aria-label="Less">${ICON.minus}</button><input id="amt" type="number" inputmode="decimal" min="0" step="any" value="${Math.round(s.amt*100)/100}" aria-label="Amount"><button class="round" data-act="step" data-n="1" aria-label="More">${ICON.plus}</button></div>
        <p class="mute" id="amt-note">${amtNote(s,b)}</p>${byWeight(b) ? '' : `<div style="margin-top:12px">${seg('unit2',[['s',esc(b.label)],['g','Grams']],s.unit)}</div>`}
        <div class="quick">${(s.unit === 'g' ? [50,100,150,200] : [.5,1,1.5,2,3]).map(v=> `<button class="chip num" data-act="amt" data-v="${v}" ${pressed(Math.abs(s.amt-v) < .001)}>${v === .5 ? '½' : v === 1.5 ? '1½' : v}</button>`).join('')}</div></div>
      <div class="card" id="facts">${factsHtml(n)}</div>
      ${s.pickFor ? '' : mealSelect(s.meal)}
      <details><summary>All nutrients in this amount</summary><div id="allnut">${allNut(n)}</div></details>
      <p class="mute small" style="margin-top:8px">${SRC_TEXT[b.src]}${b.src === 'r' ? '. Home cooking varies most in oil and salt.' : ''}</p>
      ${mine && !edit ? `<div class="btns"><button class="btn" data-act="editmine">Edit</button><button class="btn warn" data-act="delmine">Delete</button></div>` : ''}`,
      foot: edit ? `<button class="btn warn" data-act="delentry">Remove</button><button class="btn main" data-act="commit">Save</button>` : `<button class="btn main" data-act="commit">${s.pickFor ? 'Add ingredient' : `Add to ${esc(slotName(s.meal))}`}</button>`};
  },
  energy(){
    const t = totals(date), g = STATE.goals, b = bmr(), td = tdee(), d = budget(date)-t.kcal;
    return {title:'Calories', body:`<div class="card">${kv('Target',nf(g.calorieGoal)+' kcal')}${kv(g.addBurn ? 'Added by activity' : 'Burned in activity, not added',nf(burn(date).total)+' kcal')}${kv('Eaten',nf(t.kcal)+' kcal')}${kv(d < 0 ? 'Over' : 'Left',nf(Math.abs(d))+' kcal')}</div>
      <h3 class="title">Where they came from</h3><div class="card" style="margin-top:6px">${[['protein','Protein',4],['carbs','Carbs',4],['fat','Fat',9]].map(([k,l,m])=>{ const tot = t.protein*4+t.carbs*4+t.fat*9; return `<div class="nut"><div><span>${l}</span><span class="num">${nf(t[k])} g, ${tot ? Math.round(t[k]*m/tot*100) : 0}%</span></div><div class="track"><i style="width:${tot ? t[k]*m/tot*100 : 0}%;background:var(--${k})"></i></div></div>`; }).join('')}</div>
      <h3 class="title">What your body uses</h3><div class="card" style="margin-top:6px">${b ? kv('At rest',nf(b)+' kcal')+kv('Daily movement',nf(td-b)+' kcal')+(burn(date).total ? kv('Workouts and activity',nf(burn(date).total)+' kcal') : '')+kv('Total',nf(td+burn(date).total)+' kcal')+'<p class="mute small">An estimate from the Mifflin-St Jeor formula and your activity level.</p>' : '<p>Add your age, height and weight to see how much you burn.</p><button class="btn main wide" style="margin-top:12px" data-act="tome">Add my details</button>'}</div>`};
  },
  workout(s){
    const m = MOVES[s.mi]; return {title:'Add activity', body:`<form id="f-workout"><label class="f"><span>Activity</span><select id="wsel" name="move">${MOVES.map((x,i)=> `<option value="${i}" ${i === s.mi ? 'selected' : ''}>${x[0]}</option>`).join('')}<option value="other" ${s.mi === -1 ? 'selected' : ''}>Something else</option></select></label>
      ${m ? '' : `<label class="f"><span>Name</span><input name="name" type="text" maxlength="60" required></label>`}
      <div class="two"><label class="f"><span>Minutes</span><input id="wmin" name="min" type="number" inputmode="numeric" min="1" max="1440" required value="${s.min||''}"></label><label class="f"><span>Calories</span><input id="wkcal" name="kcal" type="number" inputmode="numeric" min="0" max="10000" value="${s.kcal||''}" placeholder="0"></label></div>
      <p class="mute small" style="margin-top:8px">${m ? 'Worked out from your weight, not counting what you’d burn at rest. Change it if your watch says otherwise.' : 'Enter the calories if you know them.'}</p><button class="btn main wide" style="margin-top:16px">Add</button></form>`}; },
  lift(s){ const e = day(date).session.ex[s.i], p = lastLift(e.name,date);
    return {title:esc(e.name), focus:'lkg', body:`${p ? `<p class="mute">Last time, ${shortDate(p.date)}: ${liftText(p)}</p>` : ''}<form id="f-lift"><div class="two"><label class="f"><span>Weight (${wUnit()})</span><input id="lkg" name="kg" type="number" inputmode="decimal" min="0" step="any" value="${e.kg ? r1(showW(e.kg)) : ''}"></label>${field('Reps','name="reps" type="number" inputmode="numeric" min="1" max="200"',e.reps)}</div><button class="btn main wide" style="margin-top:16px">Save</button></form>`}; },
  routine(s){ const ex = parseRoutine(s.text);
    return {title:s.id ? 'Edit workout' : 'New workout', body:`<label class="f"><span>Name</span><input id="rtname" type="text" maxlength="60" value="${esc(s.name)}" placeholder="Back + Biceps"></label><label class="f"><span>Exercises, one on each line</span><textarea id="rttext" style="height:230px" placeholder="Pull-ups 3 sets&#10;Barbell row 3 sets&#10;Treadmill 15 min">${esc(s.text)}</textarea></label><p class="mute" id="rtsum" style="margin-top:8px">${s.text.trim() ? planText(ex) : 'You can paste a list.'}</p>${s.id ? `<button class="link" style="color:var(--chilli);margin-top:6px" data-act="rtdel">Delete this workout</button>` : ''}`, foot:`<button class="btn main" data-act="rtsave">Save</button>`}; },
  health(){ const d = day(date), b = burn(date);
    return {title:'Apple Health', body:`<p>${date === today() ? 'Today’s' : dayName(date)+'’s'} active energy, from your iPhone or Watch.</p><form id="f-health"><label class="f"><span>Active energy (kcal)</span><input id="hval" name="v" type="number" inputmode="decimal" min="0" max="15000" step="any" value="${d.active||''}"></label><div class="btns"><button type="button" class="btn" data-act="hpaste">Paste from Health</button><button class="btn main">Save</button></div></form>
      ${d.active ? `<div class="card">${kv('Active energy',nf(d.active)+' kcal')}${kv('Already in your target',nf(b.assumed)+' kcal')}${kv('Counted as extra',nf(b.total)+' kcal')}<p class="mute small">This replaces your logged workouts for the day, because Health already includes them.</p></div>` : ''}
      <details ${d.active ? '' : 'open'}><summary>Set up the shortcut, once</summary><div><p>iPhones don’t let web apps read Health directly, so a small shortcut copies the number for you.</p><ol class="steps"><li>Open Apple’s <b>Shortcuts</b> app and tap <b>+</b>.</li><li>Add <b>Find Health Samples</b>. Set Type to <b>Active Energy</b> and Start Date to <b>is today</b>.</li><li>Add <b>Calculate Statistics</b> and choose <b>Sum</b>.</li><li>Add <b>Copy to Clipboard</b>.</li><li>Name it <b>Active Energy</b> and add it to your home screen.</li></ol><p>Then: run the shortcut, open this page, and tap <b>Paste from Health</b>. You can also read the number off the Fitness app and type it in.</p></div></details>`}; },
  cal(s){ const [y,m] = s.ym.split('-').map(Number), first = new Date(y,m-1,1), lead = (first.getDay()+6)%7, n = new Date(y,m,0).getDate(), t = today();
    return {title:first.toLocaleDateString('en-IN',{month:'long',year:'numeric'}), body:`<div class="calnav"><button class="round" data-act="calmove" data-n="-1" aria-label="Previous month">${ICON.left}</button><button class="btn" data-act="setday" data-d="${t}">Today</button><button class="round" data-act="calmove" data-n="1" ${s.ym >= t.slice(0,7) ? 'disabled' : ''} aria-label="Next month">${ICON.right}</button></div>
      <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=> `<span>${x}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({length:n},(_,i)=>{ const k = `${s.ym}-${pad(i+1)}`, l = logged(k), kc = l ? totals(k).kcal : 0; return `<button data-act="setday" data-d="${k}" ${k > t ? 'disabled' : ''} ${k === date ? 'aria-current="date"' : ''} aria-label="${longDate(k)}${l ? `, ${nf(kc)} calories` : ''}${trained(k) ? ', trained' : ''}"><b class="num">${i+1}</b><small class="num">${l ? nf(kc) : ''}</small><em class="${trained(k) ? 'on' : ''}"></em></button>`; }).join('')}</div><p class="mute small" style="margin-top:12px">Numbers are calories eaten. A dot marks a day you trained.</p>`}; },
  meal(s){ const m = STATE.mealSlots.find(x=> x.id === s.id), list = day(date)[s.id], y = STATE.diary[addDays(date,-1)], i = STATE.mealSlots.indexOf(m);
    return {title:esc(m.name), focus:s.fresh ? 'mname' : '', body:`<label class="f" style="margin-top:4px"><span>Meal name</span><input id="mname" type="text" data-slot="${esc(m.id)}" value="${esc(m.name)}" maxlength="30"></label><div class="list" style="margin-top:16px">
      <button class="btn" data-act="savemeal" ${list.length ? '' : 'disabled'}>Save these foods as my meal</button><button class="btn" data-act="copymeal" ${y && y[m.id] && y[m.id].length ? '' : 'disabled'}>Copy yesterday’s ${esc(m.name)}</button><button class="btn" data-act="slotup" data-i="${i}" ${i ? '' : 'disabled'}>Move up</button><button class="btn" style="color:var(--chilli)" data-act="slotdel" data-i="${i}" ${STATE.mealSlots.length > 1 ? '' : 'disabled'}>Delete this meal</button></div>`, foot:`<button class="btn main" data-act="closeall">Done</button>`}; },
  savemeal(s){ return {title:'Save as my meal', focus:'smname', body:`<p class="mute">Next time, add all ${s.items.length} foods in one tap from My meals.</p><form id="f-savemeal"><label class="f"><span>Name</span><input id="smname" name="name" type="text" maxlength="80" required placeholder="Gym day breakfast"></label><button class="btn main wide" style="margin-top:16px">Save</button></form>`}; },
  water(){ return {title:'Add water', focus:'wml', body:`<div class="quick">${[150,330,500,750,1000].map(v=> `<button class="chip num" data-act="water" data-n="${v}" data-close="1">${v}</button>`).join('')}</div><form id="f-water"><label class="f"><span>Another amount (ml)</span><input id="wml" name="ml" type="number" inputmode="numeric" min="1" max="5000" required></label><button class="btn main wide" style="margin-top:16px">Add</button></form>`}; },
  fast(){ const f = STATE.fast, now = Date.now(), hist = STATE.fasts.slice(-7).reverse();
    return {title:'Fasting', body:(f ? `<div class="card"><div class="big num"><span id="fast-now">${hrs(now-f.start)}</span></div><p class="mute" id="fast-left" style="margin-top:8px">${fastLeft()}</p><div class="track" style="margin-top:10px"><i id="fast-bar" style="width:${clamp((now-f.start)/(f.hours*36e5),0,1)*100}%"></i></div></div><label class="f"><span>Started at</span><input type="datetime-local" data-fast="start" max="${localStamp(now)}" value="${localStamp(f.start)}"></label><button class="btn main wide" style="margin-top:16px" data-act="fastend">End fast</button>`
      : `<div class="f" style="margin-top:4px"><span class="f-l">How many hours?</span>${seg('faststart',[['12','12'],['14','14'],['16','16'],['18','18'],['20','20']],'')}</div><p class="mute small" style="margin-top:10px">Choosing starts the timer now. You can change the start time after.</p>`)
      + `${hist.length ? `<h3 class="title">Recent fasts</h3><div class="card" style="margin-top:6px;padding:4px 16px">${hist.map(x=> kv(shortDate(keyOf(new Date(x.e))),hrs(x.e-x.s))).join('')}</div>` : ''}`}; },
  metrics(){ return {title:'Body measurements', body:`<div class="list">${Object.keys(METRICS).map(k=>{ const [l,u] = METRICS[k], v = metric(k).pop(); return `<div class="row"><button data-act="metric" data-k="${k}"><span class="t"><b>${l}</b><i>${v ? shortDate(v.date) : 'Not logged yet'}</i></span><span class="kc num">${v ? `${nf(v.v) === String(v.v) || v.v >= 1000 ? nf(v.v) : r1(v.v)} <i>${u}</i>` : ''}</span></button></div>`; }).join('')}</div>`}; },
  metric(s){ const [l,u,lo,hi] = METRICS[s.k], log = metric(s.k);
    return {title:l, body:`${log.length > 1 ? `<div class="card" style="margin-top:0">${lineChart(log,v=> v,u,null,false)}</div>` : ''}<form id="f-metric"><div class="two"><label class="f"><span>${l}${u ? ` (${u})` : ''}</span><input id="mval" name="v" type="number" inputmode="decimal" step="any" min="${lo}" max="${hi}" required></label>${field('Date',`name="date" type="date" max="${today()}" required`,date > today() ? today() : date)}</div><button class="btn main wide" style="margin-top:16px">Save</button></form>
      ${log.length ? `<h3 class="title">History</h3><div class="list" style="margin-top:6px">${[...log].reverse().slice(0,30).map(x=> `<div class="row"><span class="main"><span class="t"><b>${r1(x.v)} ${u}</b><i>${longDate(x.date)}</i></span></span><button class="round" data-act="delmetric" data-k="${s.k}" data-d="${x.date}" aria-label="Delete">${ICON.x}</button></div>`).join('')}</div>` : ''}`}; },
  note(){ return {title:'Note for the day', focus:'dnote', body:`<label class="f" style="margin-top:4px"><span class="sr">Note</span><textarea id="dnote" maxlength="2000" placeholder="Slept badly, skipped the gym">${esc(day(date).note||'')}</textarea></label>`, foot:`<button class="btn main" data-act="closeall">Done</button>`}; },
  aikey(s){ return {title:'AI food search', body:`<p>Thali can ask an AI about foods it doesn’t know. It uses your own key, which stays on this phone.</p><ol class="steps"><li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> and sign in with a Google account. It’s free for this kind of use.</li><li>Tap <b>Create API key</b> and copy it.</li><li>Paste it here.</li></ol><form id="f-aikey"><label class="f"><span>Key</span><input name="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required minlength="20" placeholder="${aiKey() ? 'A key is saved' : ''}"></label><button class="btn main wide" style="margin-top:14px">Save key</button></form>${aiKey() ? `<button class="link" style="color:var(--chilli);margin-top:6px" data-act="aiforget">Remove key</button>` : ''}
      <p class="mute small" style="margin-top:12px">A Claude key from <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a> works too, at a few cents per lookup. On Google’s free plan, Google may use what you ask to improve its products.</p>
      ${s.q ? `<details><summary>Use ChatGPT or another app instead</summary><div><p>Copy the question, ask any AI app, and paste its reply here.</p><button class="btn wide" style="margin-top:10px" data-act="aicopy">Copy question</button><form id="f-aireply"><label class="f"><span>Its reply</span><textarea name="text" style="height:110px" required></textarea></label><button class="btn main wide" style="margin-top:12px">Use reply</button></form></div></details>` : ''}`}; },
  ai(s){ const f = s.food; return {title:s.state === 'done' ? esc(f.name) : `“${esc(s.q)}”`, body:
      s.state === 'load' ? `<div class="card" style="text-align:center;padding:34px 16px"><div class="spin"></div><p style="margin-top:14px" class="mute">Asking the AI…</p></div>`
      : s.state === 'err' ? `<div class="card"><p>${esc(s.msg)}</p><div class="btns"><button class="btn main" data-act="airetry">Try again</button><button class="btn" data-act="aimanual">Enter it myself</button></div></div>`
      : `<p class="facts">${mark(f.diet)}<span>${esc(f.servingLabel)}, ${Math.round(f.servingGrams)} g</span></p><div class="card">${factsHtml(f)}</div>${f.doubt ? '<p style="color:var(--chilli);margin-top:12px">The calories and macros don’t quite agree. Check them before saving.</p>' : ''}<details><summary>All nutrients</summary><div>${allNut(f)}</div></details><p class="mute small" style="margin-top:8px">An AI estimate. It can be wrong, so compare it with a label if you have one.</p>`,
      foot:s.state === 'done' ? `<button class="btn" data-act="aiedit">Edit</button><button class="btn main" data-act="aisave">Save and add</button>` : ''}; },
  weigh(){ return {title:'Log weight', focus:'wkg', body:`<form id="f-weight"><label class="f"><span>Weight (${wUnit()})</span><input id="wkg" name="w" type="number" inputmode="decimal" step="0.1" min="20" max="700" required></label>${field('Date',`name="date" type="date" max="${today()}" required`,today())}<button class="btn main wide" style="margin-top:18px">Save</button></form>`}; },
  slots(){
    return {title:'Meals', body:`<div class="list">${STATE.mealSlots.map((m,i,a)=> `<div class="row" style="padding-left:12px"><label class="f" style="flex:1;margin:6px 0"><span class="sr">Meal ${i+1} name</span><input type="text" data-slot="${esc(m.id)}" value="${esc(m.name)}" maxlength="30"></label><button class="round" data-act="slotup" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move ${esc(m.name)} up" style="margin-right:-8px">${ICON.up}</button><button class="round" data-act="slotdel" data-i="${i}" ${a.length > 1 ? '' : 'disabled'} aria-label="Delete ${esc(m.name)}">${ICON.x}</button></div>`).join('')}<button class="btn" data-act="slotadd">Add a meal</button></div>`};
  },
  confirm(s){ return {title:esc(s.title), body:`<p>${esc(s.text)}</p><div class="btns"><button class="btn" data-act="close">Cancel</button><button class="btn warn" data-act="yes">${esc(s.yes)}</button></div>`}; },
  newfood(s){
    const f = s.food || s.draft, v = k=> f && f[k] ? r1(f[k]*10)/10 : '';
    const n = (k,l,u)=> field(`${l} (${u})`,`name="${k}" type="number" inputmode="decimal" min="0" step="any" placeholder="0"`,v(k));
    return {title: s.food ? 'Edit food' : 'New food', focus: f ? '' : 'fname', body:`<form id="f-food"><label class="f"><span>Name</span><input id="fname" name="name" type="text" maxlength="80" required value="${esc(f ? f.name : s.name||'')}" placeholder="Amma’s sambar"></label>
      <div class="two">${field('One serving is','name="servingLabel" type="text" maxlength="30"',f ? f.servingLabel : '1 serving')}${field('Weight of a serving (g)','name="servingGrams" type="number" inputmode="decimal" min="1" step="any" required',f ? f.servingGrams : 100)}</div>
      <label class="f"><span>The numbers below are for</span><select name="per"><option value="serving">One serving</option><option value="100">100 g, as on most packets</option></select></label>
      <div class="two">${n('kcal','Calories','kcal')}${n('protein','Protein','g')}${n('carbs','Carbs','g')}${n('fat','Fat','g')}</div>
      ${NUTRIENT_GROUPS.map(g=> `<details><summary>${g.title === 'Main' ? 'Fibre and sugar' : g.title}</summary><div class="two">${g.rows.filter(r=> !['protein','carbs','fat'].includes(r[0])).map(r=> n(r[0],r[1],r[2])).join('')}</div></details>`).join('')}
      <button class="btn main wide" style="margin-top:18px">Save food</button></form>`};
  },
  recipe(s){
    const n = s.items.reduce((t,i)=>{ const b = resolve(i.ref); return b ? plus(t,scale(b.n,i.qty)) : t; }, zero());
    return {title: s.id ? 'Edit recipe' : 'New recipe', tall:true, body:`<label class="f"><span>Name</span><input id="rname" type="text" maxlength="80" value="${esc(s.name)}" placeholder="Sunday rajma"></label>
      <label class="f"><span>Makes how many servings?</span><input id="rserves" type="number" inputmode="decimal" min="0.5" step="any" value="${s.serves}"></label>
      <h3 class="title">Ingredients</h3><div class="list" style="margin-top:6px">${s.items.map((it,i)=>{ const b = resolve(it.ref); return b ? `<div class="row"><button data-act="ringr" data-i="${i}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${Math.round(b.grams*it.qty)} g</i></span><span class="kc num">${nf(b.n.kcal*it.qty)}</span></button><button class="round" data-act="rdel" data-i="${i}" aria-label="Remove ${esc(b.name)}">${ICON.x}</button></div>` : ''; }).join('') || '<p>Add everything that goes in the pot, including the oil.</p>'}<button class="btn" data-act="radd">Add ingredient</button></div>`,
      foot:`<span style="flex:1" id="rsum">${recipeSum(s,n)}</span><button class="btn main" style="flex:none" data-act="rsave">Save</button>`};
  },
  scan(s){
    const codes = Object.keys(STATE.barcodeMap), hit = s.code && STATE.barcodeMap[s.code] && resolve(STATE.barcodeMap[s.code]);
    return {title:'Scan a packet', body: (s.code ? `<div class="card">${hit ? `<p><b>${esc(hit.name)}</b></p><button class="btn main wide" style="margin-top:12px" data-act="scanlog">Add this</button>` : `<p><b>New packet</b> <span class="mute num">${esc(s.code)}</span></p><p class="mute" style="margin-top:6px">Enter it once from the label, and next time a scan will find it.</p><div class="btns"><button class="btn main" data-act="scannew">Enter label</button><button class="btn" data-act="scanlink">Pick a food</button></div>`}</div><button class="link" data-act="rescan">Scan another</button>`
      : `<div class="cam"><video id="cam" muted playsinline autoplay></video></div><p id="cam-msg" class="mute" style="margin-top:10px">Starting the camera…</p><form id="f-code" class="btns" style="align-items:flex-end"><label class="f" style="flex:2;margin:0"><span>Or type the number</span><input name="code" type="text" inputmode="numeric" pattern="[0-9]{6,14}" placeholder="8901030871070" required></label><button class="btn">Look up</button></form>`)
      + (codes.length ? `<details><summary>Saved packets (${codes.length})</summary><div style="margin:0 -16px">${codes.map(c=>{ const b = resolve(STATE.barcodeMap[c]); return `<div class="row"><span class="main"><span class="t"><b>${b ? esc(b.name) : 'Deleted food'}</b><i>${esc(c)}</i></span></span><button class="round" data-act="delcode" data-c="${esc(c)}" aria-label="Forget this packet">${ICON.x}</button></div>`; }).join('')}</div></details>` : '')};
  },
  backup(s){ return {title:'Backup', body:`<p>Copy this text and keep it somewhere safe.</p><label class="f"><span class="sr">Backup</span><textarea id="btext" readonly>${esc(s.text)}</textarea></label><button class="btn main wide" style="margin-top:12px" data-act="copy">Copy</button>`}; },
  welcome(){ return {title:'Welcome to Thali', body:`<p class="mute">A few details give you a sensible daily target. They stay on this phone, and you can change them later.</p>${bodyFields()}`, foot:`<button class="btn" data-act="skip">Skip</button><button class="btn main" id="startbtn" data-act="start">${startText()}</button>`}; },
};
const countText = s=>{ const n = s.added.length, k = s.added.reduce((t,e)=> t+entryN(e).kcal, 0); return n ? `<b>${n} added</b>, <span class="num">${nf(k)} kcal</span>` : '<span class="mute">Tap + to add a serving</span>'; };
const recipeSum = (s,n)=> `<b class="num">${nf(n.kcal/(s.serves||1))} kcal</b> a serving`;
const amtNote = (s,b)=> byWeight(b) ? 'grams' : s.unit === 'g' ? `grams (${r1(s.amt/(b.grams||1))} × ${esc(b.label)})` : `${esc(b.label)} is ${Math.round(b.grams)} g`;
const factsHtml = n=> `<div class="big num">${nf(n.kcal)}<small>kcal</small></div><div class="macros" style="margin-top:14px">${MACROS.map(([k,l])=> `<div style="--c:var(--${k})"><b>${l}</b><span class="num">${fmt(n[k])} g</span></div>`).join('')}</div>`;
const allNut = n=> NUTRIENT_GROUPS.map(g=> g.rows.filter(r=> n[r[0]] > 0).map(r=> kv(r[1],`${fmt(n[r[0]])} ${r[2]}`)).join('')).join('');
const metric = k=> STATE.metrics.filter(m=> m.k === k).sort((a,b)=> a.date < b.date ? -1 : 1);
const localStamp = ms=>{ const d = new Date(ms); return `${keyOf(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fastLeft = ()=>{ const f = STATE.fast, end = f.start+f.hours*36e5, left = end-Date.now(); return left > 0 ? `${hrs(left)} to go. Ends ${new Date(end).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}.` : `${f.hours} hours reached.`; };
const confirmDo = (title,text,yes,fn)=> openSheet({type:'confirm',title,text,yes,fn}, !!sheet);
const byWeight = b=> /^\d+ ?g$/.test(b.label);   // "100 g" foods are entered in grams only
function foodSheet(ref,extra){
  const s = {type:'food',ref,unit:'s',amt:1,meal:sheet && sheet.meal || slotNow(),...extra}, b = resolve(ref);
  if(s.unit === 's' && byWeight(b)){ s.unit = 'g'; s.amt = Math.round(s.amt*b.grams); }
  return s;
}
/* redraw numbers without touching the focused input */
function refreshAmount(){
  const b = resolve(sheet.ref), q = sheet.unit === 'g' ? sheet.amt/(b.grams||1) : sheet.amt, n = scale(b.n,q);
  $('facts').innerHTML = factsHtml(n); $('allnut').innerHTML = allNut(n); $('amt-note').innerHTML = amtNote(sheet,b);
  document.querySelectorAll('.quick .chip').forEach(c=> c.setAttribute('aria-pressed', Math.abs(+c.dataset.v-sheet.amt) < .001));
}
function afterFirstLog(){ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }
function addEntry(ref,qty,meal){ const e = {ref:{type:ref.type,id:ref.id},qty}; day(date)[meal].push(e); save(); afterFirstLog(); return e; }
function removeEntry(e,meal){ const l = day(date)[meal], i = l.indexOf(e); if(i >= 0) l.splice(i,1); save(); }

/* ---------- Barcode ---------- */
let cam = null;
function stopScan(){ if(!cam) return; cam.stop = true; if(cam.stream) cam.stream.getTracks().forEach(t=> t.stop()); cam = null; }
const loadZxing = ()=> window.ZXing ? Promise.resolve(window.ZXing) : new Promise((ok,no)=>{ const s = document.createElement('script'); s.src = 'zxing.js'; s.onload = ()=> ok(window.ZXing); s.onerror = no; document.head.append(s); });
/* Safari has no BarcodeDetector, so fall back to a bundled decoder. */
async function makeDetector(){
  if('BarcodeDetector' in window){
    try{ const f = await window.BarcodeDetector.getSupportedFormats(), want = ['ean_13','ean_8','upc_a','upc_e'].filter(x=> f.includes(x));
      if(want.length){ const d = new window.BarcodeDetector({formats:want}); return async v=>{ const c = await d.detect(v); return c.length ? c[0].rawValue : ''; }; } }catch(e){}
  }
  const Z = await loadZxing(), hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]],[Z.DecodeHintType.TRY_HARDER,true]]);
  const reader = new Z.MultiFormatReader(), cv = document.createElement('canvas'), cx = cv.getContext('2d',{willReadFrequently:true});
  return async v=>{
    const w = v.videoWidth, h = v.videoHeight, sw = Math.round(w*.86), sh = Math.round(h*.5);
    cv.width = Math.min(900,sw); cv.height = Math.round(sh*cv.width/sw);
    cx.drawImage(v,(w-sw)/2,(h-sh)/2,sw,sh,0,0,cv.width,cv.height);
    try{ return reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))),hints).getText(); }catch(e){ return ''; }
  };
}
async function startScan(){
  stopScan(); const me = cam = {stop:false,stream:null}, say = t=>{ const m = $('cam-msg'); if(m) m.textContent = t; };
  try{
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('none');
    const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}}});
    if(me.stop){ stream.getTracks().forEach(t=> t.stop()); return; }
    me.stream = stream; const v = $('cam'); v.srcObject = stream; await v.play();
    const detect = await makeDetector(); say('Hold the barcode inside the frame.');
    while(!me.stop){ const c = v.videoWidth ? await detect(v).catch(()=> '') : ''; if(c && !me.stop){ foundCode(c); return; } await new Promise(r=> setTimeout(r,140)); }
  }catch(e){ if(!me.stop) say(e && e.name === 'NotAllowedError' ? 'Camera access is off. Allow it in Settings, or type the number below.' : 'The camera isn’t available here. Type the number below.'); }
}
function foundCode(c){ stopScan(); if(sheet && sheet.type === 'scan'){ sheet.code = String(c).trim(); drawSheet(true); } }

/* ---------- AI lookup ----------
   Uses the person's own key, kept in its own storage slot so it never ends up in a backup file. */
const AI_KEY = 'thali_ai_key';
const aiKey = ()=>{ try{ return localStorage.getItem(AI_KEY)||''; }catch(e){ return ''; } };
const setAiKey = k=>{ try{ if(k) localStorage.setItem(AI_KEY,k); else localStorage.removeItem(AI_KEY); }catch(e){} };
const AI_FIELDS = NUTRIENT_GROUPS.flatMap(g=> g.rows).map(r=> [r[0],r[2]]);
const aiPrompt = q=> `Give typical nutrition for one normal serving of this food, as eaten in India unless the name says otherwise: ${JSON.stringify(q)}.
If it is a branded product, use its label values. Reply with one JSON object and nothing else, using these keys:
name (short, properly spelled), servingLabel (such as "1 katori" or "1 piece"), servingGrams (number), diet ("v" vegetarian, "e" contains egg, "n" meat or fish), kcal,
and these as plain numbers for that serving: ${AI_FIELDS.map(([k,u])=> `${k} (${u})`).join(', ')}.
carbs includes fibre. If the text is not a food or drink, reply {"error":"not a food"}.`;
class AiError extends Error{}
/* Model output is untrusted: read known fields only, and reject numbers that can't be right. */
function readAiFood(text){
  const m = /\{[\s\S]*\}/.exec(String(text)); let o; try{ o = JSON.parse(m[0]); }catch(e){ throw new AiError('The answer wasn’t in a form Thali can read. Try again.'); }
  if(o.error || !o.name) throw new AiError('That doesn’t look like a food. Try a more specific name.');
  const num = k=>{ const v = parseFloat(o[k]); return Number.isFinite(v) && v > 0 ? v : 0; };
  const f = {id:'custom-'+uid(),name:String(o.name).slice(0,80),servingLabel:String(o.servingLabel||'1 serving').slice(0,30),servingGrams:num('servingGrams')||100,diet:['v','e','n'].includes(o.diet) ? o.diet : '',ai:true};
  NUTRIENT_KEYS.forEach(k=> f[k] = num(k));
  const made = f.protein*4+f.carbs*4+f.fat*9;
  if(f.servingGrams > 3000 || f.kcal/f.servingGrams > 9.1 || f.protein+f.carbs+f.fat > f.servingGrams*1.05) throw new AiError('The answer had impossible numbers, so it was thrown away. Try again.');
  f.doubt = f.kcal > 40 && made > 0 && Math.abs(made-f.kcal)/f.kcal > .3;
  return f;
}
async function askAi(q){
  const key = aiKey(), claude = key.startsWith('sk-ant-'), stop = new AbortController(), timer = setTimeout(()=> stop.abort(),45000);
  const post = async(url,headers,body)=>{
    const res = await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body),signal:stop.signal});
    if(res.ok) return res.json();
    const s = res.status, why = await res.text().catch(()=> '');
    const e = new AiError(s === 401 || s === 403 || s === 400 && /api.?key/i.test(why) ? 'That key was refused. Check it in Me, under AI food search.' : s === 402 || /credit balance/i.test(why) ? 'Your AI account has no credit left.'
      : s === 429 ? 'Your AI account has hit its limit for now. Wait a minute and try again.' : 'The AI service had a problem. Try again in a moment.');
    e.status = s; throw e;
  };
  try{
    if(claude){
      const props = {name:{type:'string'},servingLabel:{type:'string'},servingGrams:{type:'number'},diet:{type:'string',enum:['v','e','n','']},error:{type:'string'},kcal:{type:'number'}}; AI_FIELDS.forEach(([k])=> props[k] = {type:'number'});
      const d = await post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
        {model:'claude-opus-5-6',max_tokens:6000,messages:[{role:'user',content:aiPrompt(q)+' Always include error, as an empty string when there is none.'}],output_config:{effort:'low',format:{type:'json_schema',schema:{type:'object',properties:props,required:Object.keys(props),additionalProperties:false}}}});
      if(d.stop_reason !== 'end_turn') throw new AiError('The AI didn’t finish its answer. Try again.');
      return readAiFood((d.content||[]).filter(b=> b.type === 'text').map(b=> b.text).join(''));
    }
    const base = 'https://generativelanguage.googleapis.com/v1beta/', h = {'x-goog-api-key':key}, body = {contents:[{parts:[{text:aiPrompt(q)}]}],generationConfig:{responseMimeType:'application/json'}};
    // The free plan can refuse or run out on one model while another still works, and Google renames models.
    let d, first; const ask = async m=>{ try{ d = await post(base+m+':generateContent',h,body); }catch(e){ if(!(e instanceof AiError) || ![403,404,429,503].includes(e.status)) throw e; first = first||e; } };
    await ask('models/gemini-flash-latest'); if(!d) await ask('models/gemini-flash-lite-latest');
    if(!d && first.status === 404){
      const list = await (await fetch(base+'models?pageSize=200',{headers:h,signal:stop.signal})).json(), m = (list.models||[]).filter(x=> /flash/.test(x.name) && !/image|audio|tts|live|preview/.test(x.name) && (x.supportedGenerationMethods||[]).includes('generateContent')).pop();
      if(m) await ask(m.name); }
    if(!d) throw first;
    return readAiFood(((((d.candidates||[])[0]||{}).content||{}).parts||[]).map(p=> p.text||'').join(''));
  }catch(e){ if(e instanceof AiError) throw e; throw new AiError(e && e.name === 'AbortError' ? 'The AI took too long. Try again.' : 'No connection to the AI. Check your internet and try again.'); }
  finally{ clearTimeout(timer); }
}
async function runAi(){
  const s = sheet; s.state = 'load'; drawSheet();
  try{ s.food = await askAi(s.q); s.state = 'done'; }catch(e){ s.state = 'err'; s.msg = e.message; }
  if(sheet === s) drawSheet();
}

/* ---------- Updates ---------- */
const VERSION = document.querySelector('meta[name=version]').content;
async function update(btn){
  const label = btn.textContent; btn.disabled = true; btn.textContent = 'Checking…';
  const done = m=>{ btn.disabled = false; btn.textContent = label; if(m) toast(m); };
  try{
    const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if(!reg) return done('Updates arrive when you reload this page');
    const res = await fetch('sw.js',{cache:'no-store'}); if(!res.ok) throw 0;
    const m = /thali-([0-9a-f]{12})/.exec(await res.text()); if(!m) throw 0;
    if(m[1] === VERSION.split(' ').pop()) return done('You have the latest version');
    btn.textContent = 'Updating…'; let gone = false; const reload = ()=>{ if(!gone){ gone = true; location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange',reload);
    await reg.update();
    const w = reg.installing || reg.waiting; if(!w) return reload();   // already fetched in the background
    w.addEventListener('statechange',()=>{ if(w.state === 'activated') setTimeout(reload,300); if(w.state === 'redundant' && !gone) done('The update didn’t finish. Try again.'); });
    setTimeout(()=>{ if(!gone) done('The update is taking a while. Close and reopen the app.'); },40000);
  }catch(e){ done('Couldn’t check. Are you online?'); }
}

/* ---------- Backup ---------- */
async function exportData(){
  const text = JSON.stringify(STATE), name = `thali-backup-${today()}.json`;
  try{
    const file = new File([text],name,{type:'application/json'});
    if(/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return; }
    if(window.Capacitor || standalone()) throw new Error('no downloads here');
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(()=> URL.revokeObjectURL(a.href),4000); toast('Backup saved');
  }catch(e){ if(e && e.name === 'AbortError') return; openSheet({type:'backup',text}); }
}
function importFile(file){
  file.text().then(t=>{ const s = sanitize(JSON.parse(t));
    if(!Object.keys(s.diary).length && !s.weightLog.length && !s.customFoods.length) throw new Error('empty');
    confirmDo('Restore this backup?',`It has ${Object.keys(s.diary).length} days of diary. It replaces everything in the app now.`,'Restore',()=>{ STATE = s; save(); applyTheme(); go('today'); toast('Backup restored'); });
  }).catch(()=> toast('That file isn’t a Thali backup'));
}
/* ---------- Colour ---------- */
const rgb = h=> [1,3,5].map(i=> parseInt(h.slice(i,i+2),16)), hex = c=> '#'+c.map(v=> Math.round(v).toString(16).padStart(2,'0')).join('');
const mix = (a,b,t)=>{ const x = rgb(a), y = rgb(b); return hex(x.map((v,i)=> v*t+y[i]*(1-t))); };
const lum = h=>{ const [r,g,b] = rgb(h).map(v=>{ v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const contrast = (a,b)=>{ const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
/* Any colour can be picked, so nudge it until text in it is readable (4.5:1) on the card. */
function readable(c,card,towards){ let t = 1, out = c; while(contrast(out,card) < 4.6 && t > .05){ t -= .05; out = mix(c,towards,t); } return out; }
function paint(){
  const st = document.documentElement.style, a = STATE.goals.accent, dark = STATE.goals.theme === 'dark' || STATE.goals.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches;
  const set = o=> Object.keys(o).forEach(k=> o[k] ? st.setProperty('--'+k,o[k]) : st.removeProperty('--'+k));
  const keys = ['leaf','leaf-ink','leaf-soft','ground','card','well','line','steel-1','steel-2','steel-3','steel-4'];
  if(!a){ set(Object.fromEntries(keys.map(k=> [k,'']))); return; }
  // tint of the chosen colour in: page, card, field, line, then the four steel shades
  const [base,t] = dark ? [['#101112','#1B1C1D','#262829','#343738','#434647','#2A2C2D','#606364','#303334'],.07] : [['#EFF0F0','#FFFFFF','#F5F6F6','#DDDFDF','#FEFEFE','#DCDFDE','#B8BCBB','#F2F3F3'],.06];
  const [ground,card,well,line,...st4] = base.map((c,i)=> !dark && i === 1 ? c : mix(a,c,t)), l = readable(a,card,dark ? '#FFFFFF' : '#000000');
  const ink = contrast(l,'#0C1210') > contrast(l,'#FFFFFF') ? '#0C1210' : '#FFFFFF';
  set({leaf:l,'leaf-ink':ink,'leaf-soft':mix(l,card,dark ? .2 : .14),ground,card,well,line,'steel-1':st4[0],'steel-2':st4[1],'steel-3':st4[2],'steel-4':st4[3]});
}
function applyTheme(){
  const t = STATE.goals.theme, el = document.documentElement; if(t === 'system') el.removeAttribute('data-theme'); else el.setAttribute('data-theme',t); paint();
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(el).getPropertyValue('--ground').trim();
}

/* ---------- Actions ---------- */
const filterNow = ()=> sheet && sheet.type === 'add' ? sheet.f : browse;
const redrawList = ()=>{ if(sheet && sheet.type === 'add') drawSheet(); else render(); };
const purge = ref=>{ Object.values(STATE.diary).forEach(d=> STATE.mealSlots.forEach(s=>{ if(d[s.id]) d[s.id] = d[s.id].filter(e=> !sameRef(e.ref,ref)); })); STATE.customMeals.forEach(m=> m.items = m.items.filter(i=> !sameRef(i.ref,ref))); Object.keys(STATE.barcodeMap).forEach(c=>{ if(sameRef(STATE.barcodeMap[c],ref)) delete STATE.barcodeMap[c]; }); };
const reform = ()=>{ save(); if(sheet) drawSheet(); else render(); };
const ACT = {
  go(d){ if(sheet) closeSheet(true); go(d.v); }, tome(){ closeSheet(true); go('me'); },
  day(d){ date = addDays(date,+d.n); render(); }, cal(){ openSheet({type:'cal',ym:date.slice(0,7)}); }, calmove(d){ const [y,m] = sheet.ym.split('-').map(Number); sheet.ym = keyOf(new Date(y,m-1+(+d.n),1)).slice(0,7); drawSheet(); },
  setday(d){ date = d.d; if(sheet) closeSheet(true); else render(); }, close(){ closeSheet(); }, closeall(){ closeSheet(true); },
  seen(d){ STATE.seen[d.k] = true; save(); render(); }, energy(){ openSheet({type:'energy'}); },
  add(d){ openSheet({type:'add',meal:d.meal||slotNow(),f:newFilter(),added:[],focus:!recent(1).length}); },
  veg(){ const f = filterNow(); f.veg = !f.veg; f.more = 60; redrawList(); },
  kind(d){ const f = filterNow(); f.kind = f.kind === d.k ? '' : d.k; f.more = 60; const x = document.querySelector((sheet ? '#sheet' : '#view')+' .chips').scrollLeft; redrawList(); document.querySelector((sheet ? '#sheet' : '#view')+' .chips').scrollLeft = x; },
  more(){ const f = filterNow(); f.more += 100; $res().innerHTML = results(f, !!sheet && !sheet.link); },
  food(d){
    const ref = {type:d.t,id:d.id};
    if(sheet && sheet.link){ STATE.barcodeMap[sheet.link] = ref; save(); openSheet(foodSheet(ref,{meal:slotNow()})); toast('Saved. Scanning this packet will now find it.'); return; }
    if(sheet && sheet.recipe){ openSheet(foodSheet(ref,{unit:'g',amt:Math.round(resolve(ref).grams),pickFor:sheet.recipe}),true); return; }
    const inAdd = sheet && sheet.type === 'add'; openSheet(foodSheet(ref,{amt:d.q ? +d.q : 1,from:inAdd ? sheet : null}),!!sheet);
  },
  quick(d,el){
    const s = sheet, ref = {type:d.t,id:d.id}, qty = +d.q;
    if(s.recipe){ s.recipe.items.push({ref,qty}); el.classList.add('done'); el.innerHTML = ICON.check; $('count').innerHTML = `<b>${s.recipe.items.length} in recipe</b>`; return; }
    const e = addEntry(ref,qty,s.meal); s.added.push(e); el.classList.add('done'); el.innerHTML = ICON.check; $('count').innerHTML = countText(s);
    setTimeout(()=>{ if(el.isConnected){ el.classList.remove('done'); el.innerHTML = ICON.plus; } },1100);
    toast(`${resolve(ref).name} added`,()=>{ removeEntry(e,s.meal); const i = s.added.indexOf(e); if(i >= 0) s.added.splice(i,1); if($('count')) $('count').innerHTML = countText(s); if(!sheet) render(); });
  },
  entry(d){ const e = day(date)[d.meal][+d.i]; openSheet(foodSheet(e.ref,{amt:e.qty,meal:d.meal,edit:{e,meal:d.meal}})); },
  step(d){ const st = sheet.unit === 'g' ? 10 : .5; sheet.amt = Math.max(st,Math.round((sheet.amt+st*d.n)*100)/100); $('amt').value = sheet.amt; refreshAmount(); },
  amt(d){ sheet.amt = +d.v; $('amt').value = sheet.amt; refreshAmount(); },
  unit2(d){ if(d.v === sheet.unit) return; const g = resolve(sheet.ref).grams||1; sheet.amt = d.v === 'g' ? Math.max(1,Math.round(sheet.amt*g)) : Math.max(.01,Math.round(sheet.amt/g*100)/100); sheet.unit = d.v; drawSheet(); },
  commit(){
    const s = sheet, b = resolve(s.ref), qty = s.unit === 'g' ? s.amt/(b.grams||1) : s.amt;
    if(!(qty > 0)){ toast('Enter an amount first'); return; }
    if(s.pickFor){ const r = s.pickFor; if(s.ri != null) r.items[s.ri].qty = qty; else r.items.push({ref:s.ref,qty}); stack = []; sheet = r; drawSheet(true); return; }
    if(s.edit){ const {e,meal} = s.edit; e.qty = qty; if(meal !== s.meal){ removeEntry(e,meal); day(date)[s.meal].push(e); } save(); closeSheet(true); return; }
    const e = addEntry(s.ref,qty,s.meal);
    if(s.from){ s.from.added.push(e); closeSheet(); } else { closeSheet(true); if(view !== 'today') go('today'); }
    toast(`${b.name} added to ${slotName(s.meal)}`);
  },
  delentry(){ const {e,meal} = sheet.edit; const i = day(date)[meal].indexOf(e), k = date; removeEntry(e,meal); closeSheet(true); toast('Removed',()=>{ day(k)[meal].splice(i,0,e); save(); render(); }); },
  copyday(){ const a = STATE.diary[addDays(date,-1)], d = day(date); STATE.mealSlots.forEach(s=> d[s.id] = cleanItems(a[s.id])); save(); render(); toast('Copied',()=>{ STATE.mealSlots.forEach(s=> d[s.id] = []); save(); render(); }); },
  watersheet(){ openSheet({type:'water'}); },
  health(){ openSheet({type:'health'}); }, async hpaste(){ try{ const t = await navigator.clipboard.readText(), m = /\d[\d,. ]*/.exec(t), v = m ? parseFloat(m[0].replace(/[, ](?=\d{3})/g,'').replace(',','.')) : NaN; if(!(v > 0 && v < 15000)){ toast('There’s no number on the clipboard. Run the shortcut first.'); return; } $('hval').value = Math.round(v); SUBMIT['f-health'](new FormData($('f-health'))); }catch(e){ toast('Paste wasn’t allowed. Type the number instead.'); } },
  fast(){ openSheet({type:'fast'}); }, faststart(d){ STATE.fast = {start:Date.now(),hours:+d.v}; reform(); }, fastend(){ const f = STATE.fast, e = {s:f.start,e:Date.now()}; STATE.fast = null; if(e.e-e.s > 6e4) STATE.fasts.push(e); reform(); toast(`Fasted for ${hrs(e.e-e.s)}`,()=>{ STATE.fast = f; STATE.fasts = STATE.fasts.filter(x=> x !== e); reform(); }); },
  metrics(){ openSheet({type:'metrics'}); }, metric(d){ openSheet({type:'metric',k:d.k},true); }, delmetric(d){ STATE.metrics = STATE.metrics.filter(m=> !(m.k === d.k && m.date === d.d)); reform(); }, note(){ openSheet({type:'note'}); },
  nutdays(d){ nutDays = +d.v; render(); }, trenddays(d){ trendDays = +d.v; render(); },
  sstart(d){ const x = routine(d.id); day(date).session = {rid:x.id,name:x.name,kg:bodyKg(),ex:x.ex.map(e=>({...e,done:Array(e.sets).fill(false),kg:null,reps:null}))}; save(); afterFirstLog(); render(); window.scrollTo(0,0); },
  set(d){ const e = day(date).session.ex[+d.i]; e.done[+d.j] = !e.done[+d.j]; save(); render(); }, exall(d){ const e = day(date).session.ex[+d.i], v = !e.done.every(Boolean); e.done = e.done.map(()=> v); save(); render(); },
  lift(d){ openSheet({type:'lift',i:+d.i}); },
  sreset(){ const s = day(date).session, was = s.ex.map(e=> e.done); s.ex.forEach(e=>{ e.done = e.done.map(()=> false); }); save(); render(); toast('Workout reset',()=>{ s.ex.forEach((e,i)=>{ e.done = was[i]; }); save(); render(); }); },
  schange(){ const dd = day(date), s = dd.session; delete dd.session; save(); render(); if(doneSets(s)) toast(`${s.name} removed`,()=>{ dd.session = s; save(); render(); }); },
  routine(d){ const x = d.id && routine(d.id); openSheet({type:'routine',id:x ? x.id : '',name:x ? x.name : '',text:x ? routineText(x.ex) : ''}); },
  rtsave(){ const s = sheet, name = s.name.trim(), ex = parseRoutine(s.text); if(!name){ toast('Give the workout a name'); $('rtname').focus(); return; } if(!ex.length){ toast('Add at least one exercise'); $('rttext').focus(); return; } const x = s.id && routine(s.id); if(x){ x.name = name; x.ex = ex; } else STATE.routines.push({id:'routine-'+uid(),name,ex}); save(); closeSheet(true); toast('Workout saved'); },
  rtdel(){ const x = routine(sheet.id), i = STATE.routines.indexOf(x), wk = {...STATE.week}; STATE.routines.splice(i,1); Object.keys(STATE.week).forEach(k=>{ if(STATE.week[k] === x.id) delete STATE.week[k]; }); save(); closeSheet(true); toast(`${x.name} deleted`,()=>{ STATE.routines.splice(i,0,x); STATE.week = wk; save(); render(); }); },
  meal(d){ openSheet({type:'meal',id:d.meal}); }, slotnew(){ const m = {id:'meal-'+uid(),name:'New meal',emoji:''}; STATE.mealSlots.push(m); save(); openSheet({type:'meal',id:m.id,fresh:true}); $('mname').select(); },
  savemeal(){ // a saved meal inside another one is unpacked, so meals never nest
    const items = day(date)[sheet.id].flatMap(e=>{ if(e.ref.type !== 'meal') return [{ref:{...e.ref},qty:e.qty}]; const m = STATE.customMeals.find(x=> x.id === e.ref.id); return m ? m.items.map(i=>({ref:{...i.ref},qty:i.qty*e.qty/(m.serves||1)})) : []; }); openSheet({type:'savemeal',items},true); },
  copymeal(){ const id = sheet.id, a = cleanItems(STATE.diary[addDays(date,-1)][id]), l = day(date)[id]; l.push(...a); save(); closeSheet(true); toast('Copied',()=>{ a.forEach(e=> l.splice(l.indexOf(e),1)); save(); render(); }); },
  accent(d){ STATE.goals.accent = d.v; applyTheme(); reform(); }, addburn(d){ STATE.goals.addBurn = d.v === '1'; STATE.seen.burn = true; reform(); }, update(d,el){ update(el); },
  aikey(){ openSheet({type:'aikey'}); }, aiforget(){ setAiKey(''); closeSheet(); toast('Key removed'); },
  ai(){ const q = filterNow().q.trim().slice(0,120); if(!aiKey()){ openSheet({type:'aikey',q},!!sheet); return; } openSheet({type:'ai',q,state:'load'},!!sheet); runAi(); }, airetry(){ runAi(); }, aimanual(){ openSheet({type:'newfood',name:sheet.q},true); },
  aicopy(){ const t = aiPrompt(sheet.q); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=> toast('Copied. Paste it into any AI app.'),()=> toast('Copying wasn’t allowed')); },
  aisave(){ const f = sheet.food; delete f.doubt; STATE.customFoods.push(f); save(); sheet = foodSheet({type:'custom',id:f.id},{meal:prevMeal(),from:stack.find(x=> x.type === 'add')}); drawSheet(true); toast('Saved to My foods'); },
  aiedit(){ const f = sheet.food; openSheet({type:'newfood',draft:f},true); },
  water(d){ const w = day(date); w.water = Math.max(0,w.water+(+d.n)); save(); if(d.close) closeSheet(true); else render(); },
  workout(){ openSheet({type:'workout',mi:1,min:30,kcal:moveNow(1,30)}); }, delworkout(d){ const l = day(date).workouts, [w] = l.splice(+d.i,1); save(); render(); toast('Removed',()=>{ l.splice(+d.i,0,w); save(); render(); }); },
  weigh(){ openSheet({type:'weigh'}); }, delweight(d){ const w = STATE.weightLog.find(x=> x.date === d.d); STATE.weightLog = STATE.weightLog.filter(x=> x !== w); save(); render(); toast('Weigh-in deleted',()=>{ STATE.weightLog.push(w); save(); render(); }); },
  pick(d){ chartPick = chartPick && chartPick.c === d.c && chartPick.i === +d.i ? null : {c:d.c,i:+d.i}; render(); },
  pickw(d,el,ev){ const log = weights().slice(-60), r = el.getBoundingClientRect(), f = clamp((ev.clientX-r.left)/r.width*330-6,0,280)/280, t0 = +dateOf(log[0].date), t1 = +dateOf(log[log.length-1].date); let best = 0; log.forEach((w,i)=>{ if(Math.abs((dateOf(w.date)-t0)/(t1-t0)-f) < Math.abs((dateOf(log[best].date)-t0)/(t1-t0)-f)) best = i; }); chartPick = {c:'kg',i:best}; render(); },
  slots(){ openSheet({type:'slots'}); },
  slotup(d){ const a = STATE.mealSlots, i = +d.i; [a[i-1],a[i]] = [a[i],a[i-1]]; reform(); },
  slotadd(){ STATE.mealSlots.push({id:'meal-'+uid(),name:'New meal',emoji:''}); reform(); },
  slotdel(d){ const m = STATE.mealSlots[+d.i], used = Object.values(STATE.diary).reduce((n,x)=> n+(x[m.id] ? x[m.id].length : 0),0); const run = ()=>{ STATE.mealSlots = STATE.mealSlots.filter(x=> x !== m); Object.values(STATE.diary).forEach(x=>{ delete x[m.id]; }); save(); };
    const back = sheet.type === 'meal';
    if(used) confirmDo(`Delete ${m.name}?`,`This also deletes the ${used} food${used > 1 ? 's' : ''} logged under it.`,'Delete',()=>{ run(); if(back){ stack = []; closeSheet(true); } }); else { run(); if(back) closeSheet(true); else drawSheet(); } },
  yes(){ const fn = sheet.fn; closeSheet(); fn(); if(sheet) drawSheet(); else render(); },
  newfood(){ const f = filterNow(); openSheet({type:'newfood',name:f.q},!!sheet); }, newrecipe(){ openSheet({type:'recipe',name:'',serves:1,items:[]}); },
  editmine(){ const r = sheet.ref; if(r.type === 'custom') openSheet({type:'newfood',food:STATE.customFoods.find(f=> f.id === r.id)}); else { const m = STATE.customMeals.find(x=> x.id === r.id); openSheet({type:'recipe',id:m.id,name:m.name,serves:m.serves||1,items:m.items.map(i=>({...i}))}); } },
  delmine(){ const r = sheet.ref, b = resolve(r); confirmDo(`Delete ${b.name}?`,'It also disappears from every day you logged it.','Delete',()=>{ purge(r); STATE.customFoods = STATE.customFoods.filter(f=> f.id !== r.id); STATE.customMeals = STATE.customMeals.filter(m=> m.id !== r.id); save(); stack = []; closeSheet(true); }); },
  radd(){ openSheet({type:'add',meal:slotNow(),f:{...newFilter(),region:RAW},added:[],recipe:sheet,focus:true},true); $('count').innerHTML = ''; },
  ringr(d){ const it = sheet.items[+d.i]; openSheet(foodSheet(it.ref,{unit:'g',amt:Math.round(resolve(it.ref).grams*it.qty),pickFor:sheet,ri:+d.i}),true); },
  rdel(d){ sheet.items.splice(+d.i,1); drawSheet(); },
  rsave(){ const s = sheet, name = s.name.trim(); if(!name){ toast('Give the recipe a name'); $('rname').focus(); return; } if(!s.items.length){ toast('Add at least one ingredient'); return; }
    const m = {id:s.id||'meal-'+uid(),name,serves:s.serves > 0 ? s.serves : 1,items:s.items}, i = STATE.customMeals.findIndex(x=> x.id === m.id); if(i >= 0) STATE.customMeals[i] = m; else STATE.customMeals.push(m); save(); openSheet(foodSheet({type:'meal',id:m.id},{meal:slotNow()})); toast('Recipe saved'); },
  scan(){ openSheet({type:'scan'},!!sheet); startScan(); }, rescan(){ sheet.code = ''; drawSheet(true); startScan(); },
  scanlog(){ openSheet(foodSheet(STATE.barcodeMap[sheet.code],{meal:prevMeal()})); }, scanlink(){ openSheet({type:'add',link:sheet.code,meal:slotNow(),f:newFilter(),added:[],focus:true},true); }, scannew(){ openSheet({type:'newfood',code:sheet.code},true); },
  delcode(d){ delete STATE.barcodeMap[d.c]; save(); drawSheet(); },
  sex(d){ STATE.profile.sex = d.v; reform(); }, goal(d){ STATE.profile.goalType = d.v; if(!STATE.profile.weeklyRateKg) STATE.profile.weeklyRateKg = .5; reform(); }, rate(d){ STATE.profile.weeklyRateKg = +d.v; reform(); },
  unit(d){ STATE.goals.unit = d.v; reform(); }, theme(d){ STATE.goals.theme = d.v; applyTheme(); reform(); },
  usetargets(){ applySuggested(); save(); render(); toast('Targets updated'); },
  start(){ applySuggested(); STATE.seen.welcome = STATE.seen.burn = true; save(); closeSheet(true); }, skip(){ STATE.seen.welcome = STATE.seen.burn = true; save(); closeSheet(true); },
  export(){ exportData(); }, import(){ $('file').click(); },
  copy(){ const t = $('btext'); t.select(); const ok = ()=> toast('Copied'); if(navigator.clipboard) navigator.clipboard.writeText(t.value).then(ok,()=>{ if(document.execCommand('copy')) ok(); }); else if(document.execCommand('copy')) ok(); },
  reset(){ confirmDo('Erase everything?','Your diary, workouts, weights, recipes and settings will be deleted from this phone. This cannot be undone.','Erase',()=>{ STATE = defaultState(); STATE.seen.welcome = STATE.seen.burn = true; setAiKey(''); save(); applyTheme(); go('today'); }); },
};
const moveNow = (i,min)=> MOVES[i] && min > 0 ? Math.round(moveKcal(MOVES[i][1],min,bodyKg())) : 0;
const $res = ()=> (sheet && sheet.type === 'add' ? $('sheet') : $('view')).querySelector('#res');
const prevMeal = ()=>{ const a = stack.find(s=> s.type === 'add'); return a ? a.meal : slotNow(); };

/* Settings save as you type them; there is no Save button to forget. */
function bind(el){
  const b = el.dataset.bind, num = el.type === 'number', v = num ? parseFloat(el.value) : el.value;
  if(num && el.value !== '' && !(v >= +el.min && v <= +el.max)){ toast(`Enter a number from ${el.min} to ${nf(+el.max)}`); el.value = el.defaultValue; return; }
  const val = num && !finite(v) ? null : v, p = STATE.profile;
  if(b === 'weight'){ if(val) setWeight(today(),readW(val)); }
  else if(b === 'goalweight') STATE.goals.weightGoalKg = val ? readW(val) : null;
  else if(b === 'ft' || b === 'in'){ const q = n=>{ const e = document.querySelector(`[data-bind="${n}"]`); return parseFloat(e && e.value)||0; }; const t = q('ft')*12+q('in'); p.heightCm = t >= 36 ? Math.round(t*2.54) : null; const c = document.querySelector('[data-bind="profile.heightCm"]'); c.value = c.defaultValue = p.heightCm||''; }
  else { const [o,k] = b.split('.'); if(o === 'goals' && val == null) STATE.goals[k] = DEFAULT_GOALS[k]; else STATE[o][k] = val;
    if(k === 'heightCm'){ const inch = val ? Math.round(val/2.54) : 0; [['ft',inch ? Math.floor(inch/12) : ''],['in',inch ? inch%12 : '']].forEach(([n,x])=>{ const e = document.querySelector(`[data-bind="${n}"]`); if(e) e.value = e.defaultValue = x; }); }
    if(k === 'activityLevel') STATE.seen.burn = true; }
  el.defaultValue = el.value; save();
  // Update only what depends on this field: a full redraw here would destroy the control being tapped next.
  const sg = $('suggest'); if(sg) sg.innerHTML = suggestHtml();
  const fe = $('fc'), fo = forecast(); if(fe) fe.textContent = fo ? forecastText(fo) : '';
  const st = $('startbtn'); if(st) st.textContent = startText();
}
const SUBMIT = {
  'f-workout'(fd){ const m = MOVES[+fd.get('move')], name = m ? m[0] : String(fd.get('name')||'').trim(), min = parseInt(fd.get('min'),10), k = parseFloat(fd.get('kcal')); if(!name || !(min > 0)) return; day(date).workouts.push({name,duration:min,kcal:k > 0 ? Math.round(k) : 0}); save(); closeSheet(true); },
  'f-lift'(fd){ const e = day(date).session.ex[sheet.i], k = parseFloat(fd.get('kg')), n = parseInt(fd.get('reps'),10); e.kg = k > 0 ? readW(k) : null; e.reps = n > 0 ? n : null; save(); closeSheet(true); },
  'f-health'(fd){ const v = parseFloat(fd.get('v')), d = day(date); if(v > 0) d.active = Math.min(15000,Math.round(v)); else delete d.active; save(); drawSheet(true); toast(v > 0 ? 'Active energy saved' : 'Active energy removed'); },
  'f-water'(fd){ const v = parseFloat(fd.get('ml')); if(v > 0){ day(date).water += v; save(); } closeSheet(true); },
  'f-savemeal'(fd){ const name = String(fd.get('name')).trim(); if(!name) return; STATE.customMeals.push({id:'meal-'+uid(),name,serves:1,items:sheet.items}); save(); closeSheet(true); toast(`${name} saved to My meals`); },
  'f-metric'(fd){ const k = sheet.k, v = parseFloat(fd.get('v')), d = String(fd.get('date')); if(!finite(v) || !DATE_RE.test(d) || d > today()) return; STATE.metrics = STATE.metrics.filter(m=> !(m.k === k && m.date === d)); STATE.metrics.push({k,date:d,v}); save(); drawSheet(true); toast('Saved'); },
  'f-aikey'(fd){ const q = sheet.q; setAiKey(String(fd.get('key')).trim()); toast('Key saved'); if(q){ sheet = {type:'ai',q,state:'load'}; drawSheet(true); runAi(); } else closeSheet(); },
  'f-aireply'(fd){ try{ const food = readAiFood(fd.get('text')); sheet = {type:'ai',q:sheet.q,state:'done',food}; drawSheet(true); }catch(e){ toast(e.message); } },
  'f-weight'(fd){ const w = parseFloat(fd.get('w')), d = String(fd.get('date')); if(!(w > 0) || !DATE_RE.test(d) || d > today()){ toast('Check the weight and date'); return; } setWeight(d,readW(w)); save(); closeSheet(true); toast('Weight saved'); },
  'f-code'(fd){ foundCode(String(fd.get('code')).replace(/\D/g,'')); },
  'f-food'(fd){
    const name = String(fd.get('name')).trim(), g = parseFloat(fd.get('servingGrams')); if(!name || !(g > 0)){ toast('Add a name and a serving weight'); return; }
    const old = sheet.food, src = old || sheet.draft || {}, code = sheet.code, k = fd.get('per') === '100' ? g/100 : 1, f = {id:old ? old.id : 'custom-'+uid(),name,servingLabel:String(fd.get('servingLabel')).trim()||'1 serving',servingGrams:g,diet:src.diet||'',ai:src.ai === true};
    NUTRIENT_KEYS.forEach(n=>{ const v = parseFloat(fd.get(n)); f[n] = v > 0 ? v*k : 0; });
    if(old) STATE.customFoods[STATE.customFoods.indexOf(old)] = f; else STATE.customFoods.push(f);
    const ref = {type:'custom',id:f.id}; if(code) STATE.barcodeMap[code] = ref; save();
    openSheet(foodSheet(ref,{meal:prevMeal()})); toast('Food saved');
  },
};

/* ---------- Events ---------- */
document.addEventListener('click', e=>{ const t = e.target.closest('[data-act]'); if(t && !t.disabled && ACT[t.dataset.act]) ACT[t.dataset.act](t.dataset,t,e); });
document.addEventListener('input', e=>{ const el = e.target;
  if(el.id === 'q'){ const f = filterNow(); f.q = el.value; f.more = 60; $res().innerHTML = results(f, !!sheet && !sheet.link); }
  else if(el.id === 'amt'){ const v = parseFloat(el.value); sheet.amt = v > 0 ? Math.min(v,100000) : 0; refreshAmount(); }
  else if(el.id === 'rname') sheet.name = el.value;
  else if(el.id === 'rtname') sheet.name = el.value;
  else if(el.id === 'rttext'){ sheet.text = el.value; $('rtsum').textContent = el.value.trim() ? planText(parseRoutine(el.value)) : 'You can paste a list.'; }
  else if(el.id === 'wmin'){ sheet.min = parseInt(el.value,10)||0; if(!sheet.own && sheet.mi >= 0){ sheet.kcal = moveNow(sheet.mi,sheet.min); $('wkcal').value = sheet.kcal||''; } }
  else if(el.id === 'wkcal'){ sheet.own = el.value !== ''; sheet.kcal = parseFloat(el.value)||0; }
  else if(el.id === 'dnote'){ const d = day(date); if(el.value.trim()) d.note = el.value; else delete d.note; save(); }
  else if('accent' in el.dataset){ STATE.goals.accent = el.value; applyTheme(); }
  else if(el.id === 'rserves'){ sheet.serves = parseFloat(el.value) || 0; $('rsum').innerHTML = recipeSum(sheet,sheet.items.reduce((t,i)=>{ const b = resolve(i.ref); return b ? plus(t,scale(b.n,i.qty)) : t; },zero())); }
  else if(el.dataset.slot){ const s = STATE.mealSlots.find(x=> x.id === el.dataset.slot); s.name = el.value.trim() || 'Meal'; save(); }
});
document.addEventListener('change', e=>{ const el = e.target;
  if(el.dataset.bind) bind(el);
  else if(el.id === 'wsel'){ sheet.mi = el.value === 'other' ? -1 : +el.value; sheet.own = false; sheet.kcal = moveNow(sheet.mi,sheet.min); drawSheet(); }
  else if(el.dataset.week){ if(el.value) STATE.week[el.dataset.week] = el.value; else delete STATE.week[el.dataset.week]; save(); render(); }
  else if('accent' in el.dataset){ STATE.goals.accent = el.value; applyTheme(); reform(); }
  else if(el.dataset.fast){ const t = +new Date(el.value); if(t > 0 && t <= Date.now()) STATE.fast.start = t; reform(); }
  else if(el.dataset.chg === 'region'){ const f = filterNow(); f.region = el.value; f.kind = ''; f.more = 60; redrawList(); }
  else if(el.dataset.chg === 'meal'){ sheet.meal = el.value; drawSheet(); }
  else if(el.id === 'file' && el.files[0]){ importFile(el.files[0]); el.value = ''; }
});
document.addEventListener('submit', e=>{ e.preventDefault(); if(SUBMIT[e.target.id]) SUBMIT[e.target.id](new FormData(e.target)); });
document.addEventListener('keydown', e=>{
  if(!sheet) return;
  if(e.key === 'Escape') closeSheet();
  if(e.key === 'Tab'){ const f = [...$('sheet').querySelectorAll('button:not([disabled]),input:not([hidden]),select,textarea,summary')].filter(x=> x.offsetParent), a = f[0], z = f[f.length-1];
    if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } }
});
$('scrim').addEventListener('click', ()=> closeSheet(true));
// iOS ignores user-scalable=no, so stop pinch and double-tap zoom here.
['gesturestart','gesturechange'].forEach(n=> document.addEventListener(n, e=> e.preventDefault(), {passive:false}));
// Keep sheets above the on-screen keyboard.
if(window.visualViewport){ const vv = window.visualViewport, fit = ()=>{ const s = document.documentElement.style, kb = Math.max(0,window.innerHeight-vv.height-vv.offsetTop); s.setProperty('--vvh',vv.height+'px'); s.setProperty('--kb',(kb > 60 ? kb : 0)+'px'); }; vv.addEventListener('resize',fit); vv.addEventListener('scroll',fit); fit(); }
// An installed app stays in memory overnight; roll over to the new day when it comes back.
function wake(){ if(document.visibilityState !== 'visible') return; const t = today(); if(t !== lastToday){ if(date === lastToday) date = t; lastToday = t; if(!sheet) render(); } }
document.addEventListener('visibilitychange', wake); window.addEventListener('pageshow', wake);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState === 'hidden' && cam && sheet && sheet.type === 'scan'){ stopScan(); $('cam-msg').textContent = 'Paused. Close and scan again.'; } });

setInterval(()=>{ if(!STATE.fast || document.visibilityState !== 'visible') return; const e = $('fast-now'); if(e){ e.textContent = hrs(Date.now()-STATE.fast.start); $('fast-left').textContent = fastLeft(); $('fast-bar').style.width = clamp((Date.now()-STATE.fast.start)/(STATE.fast.hours*36e5),0,1)*100+'%'; } else if(!sheet && view === 'today') render(); },30000);

applyTheme(); render(true);
if(!STATE.seen.welcome && !Object.keys(STATE.diary).some(logged) && !STATE.profile.age && !installNote()) openSheet({type:'welcome'});
if('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor || /^(localhost|127\.)/.test(location.hostname) && 'serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
