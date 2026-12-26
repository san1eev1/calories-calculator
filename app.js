/* Thali — vanilla JS, one IIFE, no dependencies. FOOD_DB is defined by the script before this one.
   The STATE shape and storage key predate the rename from "Tiffin"; keep them so nobody loses their diary. */
(function(){
"use strict";

/* ---------- Icons ---------- */
const svg = (d, w=1.9)=> `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  play:svg('<circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.7v6.6l5.2-3.3z"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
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
  heart: svg('<path d="M12 19.5S4.5 15 4.5 9.6A4 4 0 0 1 12 7.7a4 4 0 0 1 7.5 1.9c0 5.4-7.5 9.9-7.5 9.9Z"/><path d="M4.8 11.8h4l1.4-2.4 2.3 4.6 1.4-2.2h5.3"/>',1.7),
  star: svg('<path d="m12 4 2.5 5.1 5.6.8-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8Z"/>',1.7), lock: svg('<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',1.8), unlock: svg('<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.8-1.2"/>',1.8),
  drop: svg('<path d="M12 4c3.2 4 5.6 6.8 5.6 10a5.6 5.6 0 0 1-11.2 0C6.4 10.800 8.800 8 12 4Z"/><path d="M9.300 14.300a2.800 2.800 0 0 0 2.700 2.800"/>',1.8), bin: svg('<path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7M10.3 10.5v5M13.7 10.5v5"/>',1.7), cam: svg('<path d="M4 8.5h3.2L8.7 6h6.6l1.5 2.5H20V18H4Z"/><circle cx="12" cy="13" r="3.2"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.4), edit: svg('<path d="M4 20h3.6L19 8.6 15.4 5 4 16.4V20Z"/>'),
};

/* ---------- Constants ---------- */
const STORAGE_KEY = 'tiffin_state_v1';
const NUTRIENT_KEYS = ['kcal','protein','carbs','fat','satFat','fiber','sugar','sodium','potassium','calcium','iron','vitA','vitC',
  'addedSugar','mufa','pufa','omega3Ala','omega3Epa','omega3Dha','omega6La','vitD','vitE','vitK','vitB1','vitB2','vitB3','vitB5','vitB6','vitB7','vitB9','vitB12',
  'magnesium','phosphorus','chloride','zinc','copper','manganese','selenium','iodine','chromium','molybdenum','choline','caffeine','solubleFiber','creatine','cholesterol','leucine','bcaa','eaa'];
// [key, label, unit, goal key, goal is an upper limit]
const NUTRIENT_GROUPS = [
  {title:'Main', rows:[['protein','Protein','g','proteinGoal'],['carbs','Carbohydrate','g','carbGoal'],['fat','Fat','g','fatGoal'],['fiber','Fibre','g','fiberGoal'],['sugar','Sugar','g',null],['addedSugar','Added sugar','g','addedSugarLimit',true]]},
  {title:'Fats', rows:[['satFat','Saturated','g','satFatLimit',true],['mufa','Monounsaturated','g',null],['pufa','Polyunsaturated','g',null],['omega3Ala','Omega-3 ALA','g','omega3AlaGoal'],['omega3Epa','Omega-3 EPA','g',null],['omega3Dha','Omega-3 DHA','g',null],['omega6La','Omega-6 LA','g',null],['cholesterol','Cholesterol','mg',null]]},
  {title:'Vitamins', rows:[['vitA','Vitamin A','mcg','vitAGoal'],['vitB1','B1 Thiamine','mg','vitB1Goal'],['vitB2','B2 Riboflavin','mg','vitB2Goal'],['vitB3','B3 Niacin','mg','vitB3Goal'],['vitB5','B5 Pantothenic acid','mg','vitB5Goal'],['vitB6','B6','mg','vitB6Goal'],['vitB7','B7 Biotin','mcg','vitB7Goal'],['vitB9','B9 Folate','mcg','vitB9Goal'],['vitB12','B12','mcg','vitB12Goal'],['vitC','Vitamin C','mg','vitCGoal'],['vitD','Vitamin D','mcg','vitDGoal'],['vitE','Vitamin E','mg','vitEGoal'],['vitK','Vitamin K','mcg','vitKGoal']]},
  {title:'Minerals', rows:[['calcium','Calcium','mg','calciumGoal'],['iron','Iron','mg','ironGoal'],['magnesium','Magnesium','mg','magnesiumGoal'],['potassium','Potassium','mg','potassiumGoal'],['sodium','Sodium','mg','sodiumLimit',true],['zinc','Zinc','mg','zincGoal'],['phosphorus','Phosphorus','mg','phosphorusGoal'],['chloride','Chloride','mg','chlorideGoal'],['copper','Copper','mg','copperGoal'],['manganese','Manganese','mg','manganeseGoal'],['selenium','Selenium','mcg','seleniumGoal'],['iodine','Iodine','mcg','iodineGoal'],['chromium','Chromium','mcg','chromiumGoal'],['molybdenum','Molybdenum','mcg','molybdenumGoal']]},
  {title:'Amino acids', rows:[['leucine','Leucine','g',null],['bcaa','BCAAs','g',null],['eaa','Essential amino acids','g',null]]},
  {title:'Other', rows:[['choline','Choline','mg','cholineGoal'],['caffeine','Caffeine','mg','caffeineLimit',true],['solubleFiber','Soluble fibre','g',null],['creatine','Creatine','mg',null]]},
];
const FIXED_TARGETS = {omega3AlaGoal:1.4,vitB1Goal:1.2,vitB2Goal:1.3,vitB3Goal:16,vitB5Goal:5,vitB6Goal:1.7,vitB7Goal:30,vitB9Goal:400,vitB12Goal:2.4,vitDGoal:15,vitEGoal:15,vitKGoal:90,
  magnesiumGoal:400,phosphorusGoal:700,chlorideGoal:2300,zincGoal:11,copperGoal:0.9,manganeseGoal:2.3,seleniumGoal:55,iodineGoal:150,chromiumGoal:35,molybdenumGoal:45,cholineGoal:550,caffeineLimit:400};
// [multiplier of resting burn, label when workouts are added separately, label when they are not]
const ACTIVITY = {sedentary:[1.2,'Mostly sitting','Little or no exercise'],light:[1.375,'On my feet part of the day','Exercise 1–3 days a week'],moderate:[1.55,'On my feet most of the day','Exercise 3–5 days a week'],active:[1.725,'Physical job','Exercise 6–7 days a week'],very_active:[1.9,'Very heavy physical job','Hard training or a physical job']};
/* MET values from the Compendium of Physical Activities. */
const MOVES = [['Walking, easy',3],['Walking, brisk',4.3],['Running, 8 km/h',8.3],['Running, 10 km/h',9.8],['Running, 12 km/h',11.8],['Treadmill, incline walk',6],['Cycling, easy',5.8],['Cycling, fast',10],['Exercise bike',6.8],['Elliptical',5],['Rowing machine',7],['Stair climbing',8.8],['Skipping rope',11],['HIIT or circuit',8],['Weight training, general',3.5],['Weight training, hard',6],['Bodyweight workout',3.8],['Yoga',2.5],['Surya namaskar',3.3],['Pilates',3],['Stretching',2.3],['Zumba or aerobics',7.3],['Bhangra',7.5],['Garba or dandiya',6],['Bollywood dancing',5.5],['Classical dance',5],['Swimming, easy',5.8],['Swimming, laps',8.3],['Cricket',4.8],['Badminton',5.5],['Football',7],['Kabaddi',8],['Kho-kho',8],['Hockey',7.8],['Tennis',7.3],['Table tennis',4],['Volleyball',4],['Basketball',6.5],['Squash',7.3],['Boxing, bag work',5.5],['Martial arts',10.3],['Hiking',6],['Climbing',7.5],['Skating',7],['Housework',3.3],['Gardening',3.8],['Carrying or moving things',5]];
/* Strength work: [MET, minutes a set takes including rest]. */
const LIFT = {compound:[5,3],isolation:[3.5,2.5],core:[3.8,1.5],cardio:[7,20]};
const METRICS = {fat:['Body fat','%',2,70],waist:['Waist','cm',30,250],hips:['Hips','cm',30,250],chest:['Chest','cm',30,250],arm:['Upper arm','cm',10,80],thigh:['Thigh','cm',20,120],rhr:['Resting heart rate','bpm',25,200],sleep:['Sleep','hours',0,24],steps:['Steps','',0,100000],glucose:['Fasting glucose','mg/dL',30,600],dist:['Walking distance','km',0,300],hrv:['Heart rate variability','ms',1,400],vo2:['Cardio fitness (VO₂ max)','ml/kg/min',5,100],spo2:['Blood oxygen','%',50,100],resp:['Breathing rate','a minute',4,60]};
const ACCENTS = [['','Leaf','#17603E'],['#F4661B','Orange and navy'],['#0E6783','Ocean'],['#3D4DB0','Indigo'],['#6D3EA3','Jamun'],['#A02458','Beetroot'],['#B03A20','Chilli'],['#8A5A00','Turmeric'],['#46525A','Slate']];
const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ORANGE = '#F4661B', TEXT_SIZE = {xs:.86,s:.93,m:1,l:1.14};
const DEFAULT_GOALS = {calorieGoal:2000,proteinGoal:75,carbGoal:270,fatGoal:65,fiberGoal:30,sodiumLimit:2300,potassiumGoal:3500,calciumGoal:1000,ironGoal:18,vitAGoal:900,vitCGoal:90,
  weightGoalKg:null,startWeightKg:null,unit:'metric',theme:'system',waterGoalMl:2500,satFatLimit:22,addedSugarLimit:50,stepsGoal:8000,sleepGoal:8,accent:'#F4661B',addBurn:true,healthAll:true,watch:false,phone:'',lang:'en',voice:'hi',look:'',size:'xs',simple:false};
const GLASS = 250;
// [key, label, lowest, highest, step]. The first four depend on each other; every one can be locked.
const TARGETS = [['calorieGoal','Calories',800,8000,1],['proteinGoal','Protein (g)',0,500,1],['carbGoal','Carbs (g)',0,1000,1],['fatGoal','Fat (g)',0,500,1],['satFatLimit','Saturated fat, max (g)',0,200,1],['fiberGoal','Fibre (g)',0,200,1],['addedSugarLimit','Added sugar, max (g)',0,300,1],['sodiumLimit','Sodium, max (mg)',0,20000,1],['calciumGoal','Calcium (mg)',0,5000,1],['waterGoalMl','Water (ml)',250,10000,50],['stepsGoal','Steps',0,100000,100],['sleepGoal','Sleep (hours)',0,16,.25]];
const LOCKABLE = TARGETS.map(t=> t[0]), ENERGY = LOCKABLE.slice(0,4);
const TEXT_GOALS = ['unit','theme','accent','addBurn','healthAll','watch','phone','lang','voice','look','size','simple'];

/*__HEALTH__*/
/* ---------- Food database ---------- */
const REGIONS = FOOD_DB.regions, KINDS = FOOD_DB.kinds;
const FOODS = FOOD_DB.rows.map(r=>{ const f = {}; FOOD_DB.cols.forEach((c,i)=> f[c] = r[i]); f.region = REGIONS[f.region]; f.kind = KINDS[f.kind]; return f; });
const FOOD_BY_ID = new Map(FOODS.map(f=>[f.id,f]));
const SRC_TEXT = {m:'Lab-measured (Indian Food Composition Tables 2017)', r:'Calculated from a typical recipe', e:'General reference value', l:'From the product’s label. Recipes change, so check your packet now and then', c:'Added by you', u:'Read from the label by AI. Compare it with your packet', o:'From the packet’s label, via Open Food Facts. Labels change, so compare it with yours', a:'AI estimate. If you have the packet or recipe, trust that instead'};

/* ---------- Packaged foods ----------
   Labels from Open Food Facts. People type those in by hand, so every one is checked: the calories have to
   agree with the protein, carbs and fat, and with what that kind of food can plausibly contain. */
const PACK_COLS = ['kcal','protein','carbs','fat','satFat','fiber','sugar','addedSugar','sodium','calcium','iron','potassium','cholesterol'];
const PLAUSIBLE = [[/biscuit|cookie|cracker|rusk|wafer/,330,600],[/chips|crisps|namkeen|bhujia|sev\b|kurkure|puffs/,330,640],[/chocolate(?!.*(milk|drink|shake|oats|protein|ice|spread|syrup))/,330,650],[/peanut.butter|almond.butter|nut.butter/,480,700],[/\bghee\b|vanaspati|(?:mustard|sunflower|olive|coconut|groundnut|rice.bran|soya?bean|cooking|vegetable|sesame).oils?\b/,780,910],
  [/\bbutter\b(?!.*(milk|chicken|cookie|biscuit|paneer|peanut|naan|popcorn|masala))/,560,770],[/\bhoney\b(?!.*(oats|flakes|cereal|nut|chocolate|bar))/,270,350],[/instant.noodles|\bnoodles\b|vermicelli|\bpasta\b|macaroni/,300,560],[/protein.powder|whey|isolate/,300,460],[/oats|muesli|corn.?flakes|granola|breakfast.cereal/,310,520],[/\batta\b|wheat.flour|\bmaida\b|\bbesan\b|\bsooji\b|basmati|\bpoha\b/,300,420],
  [/instant.coffee|nescaf.*(classic|gold)/,0,360],[/\bbreads?\b/,190,350],[/\bbars?\b(?!.*(ice|kulfi|frozen|milk|drink|shake|gel))/,290,650],[/salty.snacks/,300,650],[/\bcurd\b|\bdahi\b|yogh?urt/,30,190],[/paneer(?!.*(masala|curry|makhani|butter|tikka|bhurji))/,180,380],[/carbonated|soft.drink|\bcola\b|\bsoda\b|energy.drink|fruit.juice|juice|nectar/,0,110]];
const titleCase = t=> t.toLowerCase().replace(/(^|[\s(\/&-])([a-z])/g,(m,a,b)=> a+b.toUpperCase());
function offFood(p){
  const n = p.nutriments||p, get = k=>{ const v = n[k+'_100g']; const f = typeof v === 'string' ? parseFloat(v) : v; return Number.isFinite(f) && f >= 0 ? f : null; };
  let name = String(p.product_name||'').replace(/[<>\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,80), brand = String(Array.isArray(p.brands) ? p.brands[0]||'' : p.brands||'').split(',')[0].replace(/[<>]/g,'').trim().slice(0,40);
  if(name && (name === name.toUpperCase() || name === name.toLowerCase())) name = titleCase(name);
  if(brand && (brand === brand.toUpperCase() && brand.length > 4 || brand === brand.toLowerCase())) brand = titleCase(brand);
  const P = get('proteins'), C0 = get('carbohydrates'), F = get('fat'), fib = get('fiber'), kj = get('energy-kj') || get('energy'), tags = (name+' '+(Array.isArray(p.categories_tags) ? p.categories_tags.join(' ') : p.categories_tags||'')).toLowerCase();
  const C = C0 !== null && fib > C0 && fib <= 100 ? C0+fib : C0;   // some labels list fibre apart from carbs; here carbs include it
  let kcal = get('energy-kcal'), bad = '';
  const made = 4*(P||0)+4*(C||0)+9*(F||0), slack = Math.max(12,made*.14)+2*(fib||0), fits = v=> v !== null && Math.abs(v-made) <= slack;
  if(!fits(kcal) && kj && fits(kj/4.184)) kcal = kj/4.184;   // energy typed in the wrong box, macros fine
  if(!/[a-z]{3}/i.test(name)) bad = 'no name'; else if(P === null || C === null || F === null || kcal === null) bad = 'the label isn’t complete';
  else if(P+C+F > 103) bad = 'the numbers add up to more than the food weighs'; else if(!fits(kcal)) bad = 'the calories don’t match the protein, carbs and fat';
  else if(!kcal && !/water|\bsalt\b|\bsoda\b|diet|zero|sweetener|stevia|\btea\b|coffee/.test(tags)) bad = 'the label isn’t complete';
  else { const rule = PLAUSIBLE.find(x=> x[0].test(tags)); if(rule && (kcal < rule[1] || kcal > rule[2])) bad = 'the calories look wrong for this kind of food'; }
  const sug = get('sugars'), sat = get('saturated-fat'), na = get('sodium') !== null ? get('sodium') : get('salt') !== null ? get('salt')/2.5 : null, mg = (k,max)=>{ const v = get(k); return v !== null && v*1000 <= max ? v*1000 : null; };
  const add = get('added-sugars'), v = [kcal,P,C,F,sat !== null && sat <= F+.6 ? sat : null,fib !== null && fib <= C+30 ? fib : null,sug !== null && sug <= C+1 ? sug : null,add !== null && (sug === null || add <= sug+1) && add <= C+1 ? add : null,na !== null && na*1000 <= 40000 && (na < 6 || /salt|masala|pickle|sauce|seasoning/.test(tags)) ? na*1000 : null,mg('calcium',3000),mg('iron',100),mg('potassium',5000),mg('cholesterol',1500)].map(x=> x === null ? null : x >= 100 ? Math.round(x) : Math.round(x*10)/10);
  const sizeOf = t=>{ const m = /([\d.]+)\s*(kg|gms?|gm|g|ml|l|ltr|litres?)\b/i.exec(String(t||'')); return m ? parseFloat(m[1])*(/^(kg|l)/i.test(m[2]) ? 1000 : 1) : 0; };
  const ml = /\d\s*(ml|l|ltr|litres?)\b/i.test(p.serving_size||p.quantity||''), sv = parseFloat(p.serving_quantity)||sizeOf(p.serving_size), pack = sizeOf(p.quantity), u = ml ? 'ml' : 'g';
  let grams = 100, label = '100 g';
  if(sv >= 1 && sv <= 600 && sv !== 100){ grams = sv; label = /tbsp|scoop|piece|biscuit|slice|cookie|bar\b|tsp|cup|pc/i.test(p.serving_size||'') && String(p.serving_size).length < 26 ? String(p.serving_size).replace(/[<>]/g,'') : `1 serving (${Math.round(sv*10)/10} ${u})`; }
  else if(pack >= 5 && pack <= 60){ grams = pack; label = `1 pack (${Math.round(pack)} ${u})`; }
  const an = String(p.ingredients_analysis_tags||''), lab = String(p.labels_tags||''), ing = String(p.ingredients_text||'').toLowerCase();
  const diet = /en:non-vegetarian/.test(an) ? /chicken|fish|mutton|meat|prawn|gelatin|beef|pork/.test(ing+tags) ? 'n' : /egg/.test(ing) ? 'e' : 'n' : /en:vegetarian|en:vegan/.test(an+lab) ? 'v' : '';
  return {code:String(p.code||'').replace(/\D/g,''),name,brand,label:label.slice(0,30),grams,diet,v,bad,tags:[...new Set(nameTags(name+' '+brand).concat(ing.length > 12 ? nameTags(ing).filter(t=> !['sweetdrink','spicy','lactose','tea'].includes(t)) : []))]};
}
/* One serving of a packaged food, in the shape every other food has. */
function packFood(x){ const f = {id:x.code,name:x.name,brand:x.brand,servingLabel:x.label,servingGrams:x.grams,diet:x.diet}; NUTRIENT_KEYS.forEach(k=> f[k] = 0); PACK_COLS.forEach((k,i)=> f[k] = (x.v[i]||0)*x.grams/100); f.tags = x.tags||[]; f.miss = PACK_COLS.slice(4,9).filter((k,i)=> x.v[i+4] == null); return f; }
const PACKS = new Map();
async function loadPacks(){
  try{ const d = await (await fetch('products.json')).json();
    // In slices, so that indexing thousands of names never holds up a tap.
    for(let i = 0; i < d.rows.length; i += 250){
      d.rows.slice(i,i+250).forEach(a=>{ const x = {code:a[0],name:a[1],brand:d.brands[a[2]]||'',label:a[3],grams:a[4],diet:a[5],tags:a[6] ? a[6].split(',') : [],v:PACK_COLS.map((_,n)=> a[7+n] == null ? null : a[7+n])}; x.ix = indexOf(x.name,x.brand); PACKS.set(x.code,x); });
      await new Promise(ok=> setTimeout(ok,0));
    }
    const q = document.getElementById('q'); if(q && (!sheet && view === 'foods' || sheet && sheet.type === 'add')){ q.placeholder = searchHint(); if(q.value) $res().innerHTML = results(filterNow(),!!sheet && !sheet.link); }
  }catch(e){}
}
/* Logging a packaged food keeps a copy in the diary, so later label changes don't rewrite history. */
const packNow = id=> STATE.packs.find(p=> p.id === id) || (PACKS.has(id) ? packFood(PACKS.get(id)) : null);
function keep(ref){ if(ref.type === 'pack' && !STATE.packs.some(p=> p.id === ref.id)){ const f = packNow(ref.id); if(f) STATE.packs.push(f); } return ref; }
const OFF = 'https://world.openfoodfacts.org/', OFF_FIELDS = 'code,product_name,brands,quantity,serving_size,serving_quantity,nutriments,categories_tags,labels_tags,ingredients_analysis_tags,ingredients_text';
async function offGet(path){
  const stop = new AbortController(), t = setTimeout(()=> stop.abort(),15000);
  try{ const q = await fetch(OFF+path,{signal:stop.signal}); if(q.status === 404) return {}; if(!q.ok) throw 0; return await q.json(); } finally{ clearTimeout(t); }
}
const offSearch = q=> offGet(`cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=40&tagtype_0=countries&tag_contains_0=contains&tag_0=india&fields=${OFF_FIELDS}`).then(d=> (d.products||[]).map(offFood));
const offCode = c=> offGet(`api/v2/product/${c}.json?fields=${OFF_FIELDS}`).then(d=> d.product ? offFood({...d.product,code:c}) : null);

/* ---------- State ---------- */
const MEAL_NAMES = ['Breakfast','Lunch','Snacks','Dinner'];
/* A new meal takes the first everyday name that isn't used yet. */
const nextMeal = ()=> MEAL_NAMES.find(n=> !STATE.mealSlots.some(m=> m.name.trim().toLowerCase() === n.toLowerCase()))||'New meal';
const defaultMealSlots = ()=> [['meal-1','Breakfast'],['meal-2','Lunch'],['meal-3','Snacks'],['meal-4','Dinner']].map(([id,name])=>({id,name,emoji:''}));
const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{100,60000}$/;
const defaultProfile = ()=>({name:'',photo:'',sex:null,age:null,heightCm:null,heightUnit:'cm',activityLevel:'moderate',goalType:'maintain',weeklyRateKg:0.5});
const clamp = (v,a,b)=> Math.max(a, Math.min(b, v));
const REST_FOR = {compound:150,isolation:90,core:60};   // seconds between sets
const LIFE = {text:'',diet:'',train:'3',place:'gym',days:'2',exp:'',mum:'',gym:'',per:''}, EXP_SEG = [['b','New'],['i','Some'],['a','Experienced']], DIETS = {v:'Vegetarian',e:'Vegetarian and eggs',n:'Everything',vegan:'Vegan'}, DIET_SEG = [['v','Veg'],['e','Eggetarian'],['n','Non-veg'],['vegan','Vegan']], PLACES = {gym:'Gym',home:'Home, with weights',none:'No equipment'};
const CYCLE_NEW = {off:false,bc:false,len:null,plen:null,irr:false,quiet:false,every:6,padAt:0,has:[]};
const PANTRY_IDS = 'onion tomato potato gobi cabbage okra baingan lauki turai karela kaddu tinda arbi spinach methi mooli carrot peas beans capsicum mushroom beet cucumber shakarkand chilli limejuice chutney lettuce atta rice poha sooji besan bulgur oats vermicelli bajra jowar ragi makki sabudana bread toor moong moongw masoor chanadal urad rajma kabuli chana lobia soyachunk sattu paneer curd milk cream cheese egg chicken rohu mutton prawn peanut cashew makhana coconut banana mango apple'.split(' ');
const defaultState = ()=>({goals:{...DEFAULT_GOALS},profile:defaultProfile(),diary:{},weightLog:[],customFoods:[],customMeals:[],barcodeMap:{},mealSlots:defaultMealSlots(),seen:{tone:true,xs:true},
  routines:[],week:{},metrics:[],fast:null,fasts:[],packs:[],favs:[],locks:[],conds:[],condText:[],condAi:{},condNo:[],tests:[],finds:[],rest:{...REST_FOR},life:{...LIFE},plan:null,prog:null,cycle:{...CYCLE_NEW,days:{}},vitals:[],rems:[],shop:[],easy:'',pantry:[]});
/* A routine is typed or pasted as plain lines: "1. Bench press 3 sets", "Plank 3x", "Treadmill 20 min". */
function parseRoutine(text){
  return String(text).split('\n').map(l=> l.replace(/^\s*(?:\d+\s*[.)]|[-*•])\s*/,'').trim()).filter(Boolean).slice(0,40).map((l,at)=>{
    const ss = /^\+/.test(l) && at > 0; l = l.replace(/^\+\s*/,'').replace(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b(?:\s*(?:and\s*)?(\d+)\s*min(?:ute)?s?\b)?/i,(_,h,m)=> `${Math.round(h*60)+(+m||0)} min`); const held = holds(l) && /(\d+)\s*(?:s|secs?|seconds?)\b/i.exec(l); if(held) l = l.replace(held[0],held[1]);
    const m = /(\d+)\s*min(?:ute)?s?\b/i.exec(l), n = /(\d+)\s*(?:sets?\b(?:\s*(?:of|x|×)\s*\d+(?:\s*[-–]\s*\d+)?(?:\s*reps?\b)?)?|[x×](?:\s*\d+(?:\s*[-–]\s*\d+)?)?(?:\s*reps?\b)?(?=\s|$))/i.exec(l);
    const name = l.replace(m ? m[0] : n ? n[0] : '\u0000','').replace(/\s{2,}/g,' ').replace(/[\s,:–-]+$/,'').trim().slice(0,140) || l.slice(0,140);
    const kind = m || !/lunge|carry|farmer/i.test(name) && /\b(run|running|treadmill|cycling|bike|elliptical|skipping|rope jump|jump rope|walk)/i.test(name) ? 'cardio' : /\babs?\b|crunch|plank|sit-?up|leg raise|\bcore\b|russian twist/i.test(name) ? 'core'
      : /bench press|squat|deadlift|pull-?\s?up|chin-?\s?up|\bdips?\b|lunge|thrust|push-?\s?up|\bclean\b|snatch/i.test(name) ? 'compound' : /extension|fly|flye|curl|raise|push-?down|kick-?back|skull|shrug/i.test(name) ? 'isolation' : /press|row|pull-?down/i.test(name) ? 'compound' : 'isolation';
    const r = kind !== 'cardio' && n && !/^\s*(s|secs?|seconds?)\b/i.test(l.slice(n.index+n[0].length)) && /(?:of|x|×)\s*(\d+)(?:\s*[-–]\s*(\d+))?/i.exec(n[0]), lo = r ? +r[1] : 0, hi = r ? +(r[2]||r[1]) : 0;
    return {name,kind,...(ss ? {ss:true} : {}),...(lo >= 1 && hi >= lo && hi <= 100 ? {lo,hi} : {}),sets:kind === 'cardio' ? 1 : clamp(n && !(held && n.index === held.index) ? +n[1] : 3,1,20),min:kind === 'cardio' ? clamp(m ? +m[1] : 20,1,600) : null};
  });
}
const routineText = ex=> ex.map(e=> (e.ss ? '+ ' : '')+(e.kind === 'cardio' ? `${e.name} ${e.min} min` : e.lo ? `${e.name} ${e.sets} x ${e.lo}${e.hi > e.lo ? `-${e.hi}` : ''}${holds(e.name) ? ' sec' : ''}` : `${e.name} ${e.sets} ${e.sets === 1 ? 'set' : 'sets'}`)).join('\n');

/* A ready-made workout someone added and never changed follows the plan when the plan is updated. Edited ones are left alone. */
function freshCopy(x){ const text = ex=> routineText(ex).toLowerCase(); for(const p of PLANS) for(const v of p.was||[]) for(const k of Object.keys(v)) if(x.name.startsWith(v[k][0]) && text(x.ex) === text(parseRoutine(v[k][1]))) return {...x,ex:parseRoutine(p.r[k][1])}; return x; }
const isObj = v=> !!v && typeof v === 'object' && !Array.isArray(v);
const own = (o,k)=> Object.prototype.hasOwnProperty.call(o,k);
const finite = v=> typeof v === 'number' && Number.isFinite(v);
/* Real days only: a made-up date in a file would otherwise break the calendar every time the app opens. */
const DATE_RE = {test:k=>{ const m = typeof k === 'string' && /^((?:19|20)\d\d)-(\d\d)-(\d\d)$/.exec(k); return !!m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= new Date(+m[1],+m[2],0).getDate(); }};
const cleanRef = r=> isObj(r) && ['db','custom','meal','pack'].includes(r.type) && typeof r.id === 'string' ? {type:r.type,id:r.id} : null;
const cleanItems = a=> Array.isArray(a) ? a.map(e=>{ const ref = isObj(e) && cleanRef(e.ref); return ref && finite(e.qty) && e.qty > 0 ? {ref,qty:e.qty,...(/^(g|ml|small|medium|large|piece|katori|cup|bowl|glass|tbsp|tsp)$/.test(e.u) ? {u:e.u} : {}),...(isObj(e.g) && /^[\w-]{1,40}$/.test(e.g.id) && typeof e.g.meal === 'string' ? {g:{id:e.g.id,meal:e.g.meal,name:String(e.g.name||'Meal').slice(0,80)}} : {})} : null; }).filter(Boolean) : [];
// Copies only keys that exist on `defaults`, so a stored or imported blob can't smuggle in others (e.g. __proto__).
function mergeKnown(defaults, src){
  const out = {...defaults};
  if(isObj(src)) Object.keys(defaults).forEach(k=>{ if(own(src,k)) out[k] = src[k]; });
  return out;
}
function cleanProg(p){ const x = cleanProg1(p), rep = x && Array.isArray(p.rep) ? [...new Set(p.rep.filter(r=> DATE_RE.test(r) && r > p.start))].sort().slice(0,30) : []; if(rep.length) x.rep = rep; return x; }
function cleanProg1(p){
  if(!isObj(p) || !own(PROGS,p.k) || !DATE_RE.test(p.start)) return null; const o = isObj(p.o) ? p.o : {}, n = (v,a,b)=> finite(v) && v >= a && v <= b ? v : null, kind = PROGS[p.k].g;
  if(kind === 'power'){ const q = {sq:n(o.sq,1,1000),bp:n(o.bp,1,1000),dl:n(o.dl,1,1000)}; return q.sq && q.bp && q.dl ? {k:p.k,start:p.start,o:q} : null; }
  const fb = {}; if(isObj(p.fb)) Object.keys(p.fb).forEach(i=>{ if(/^\d{1,2}$/.test(i) && own(FEEL,p.fb[i])) fb[i] = p.fb[i]; });
  if(PROGS[p.k].opts) return {k:p.k,start:p.start,o:progChoices(p.k,o),fb};
  return {k:p.k,start:p.start,o:kind === 'run' ? {pace:n(o.pace,3,15)||7.5} : {t:JOINT_TICKS.map(t=> t[0]).filter(t=> Array.isArray(o.t) && o.t.includes(t)),place:o.place === 'gym' ? 'gym' : 'home',level:[0,1,2].includes(o.level) ? o.level : 0,days:[3,4,5,6].includes(o.days) ? o.days : 3,...(Array.isArray(o.can) ? {can:CAN.map(c=> c[0]).filter(c=> o.can.includes(c))} : {}),...([5,10,15,20,30].includes(o.mins) ? {mins:o.mins} : {}),floor:o.floor === 'n' ? 'n' : 'y',band:o.band === 'n' ? 'n' : 'y'},fb};
}
const cleanEx = a=> Array.isArray(a) ? a.filter(e=> isObj(e) && own(LIFT,e.kind)).slice(0,40).map(e=>({name:String(e.name||'Exercise').slice(0,140),kind:e.kind,sets:finite(e.sets) ? clamp(Math.round(e.sets),1,20) : 3,min:finite(e.min) ? clamp(e.min,1,600) : null,...(e.kind !== 'cardio' && [3.5,5,6].includes(e.cir) ? {cir:e.cir} : {}),...(e.kind !== 'cardio' && finite(e.lo) && finite(e.hi) && e.lo >= 1 && e.hi >= e.lo && e.hi <= 100 ? {lo:Math.round(e.lo),hi:Math.round(e.hi)} : {}),...(e.ss === true ? {ss:true} : {}),...(e.kind !== 'cardio' && finite(e.at) && e.at > 0 && e.at <= 1000 ? {at:e.at} : {})})) : [];
function cleanSession(s){
  if(!isObj(s)) return null;
  const ex = cleanEx(s.ex); if(!ex.length) return null;
  const num = (v,a,b)=> finite(v) && v >= a && v <= b ? v : null;
  ex.forEach((e,i)=>{ const o = s.ex.filter(x=> isObj(x) && own(LIFT,x.kind))[i];
    e.log = Array.from({length:e.sets},(_,j)=>{ const l = Array.isArray(o.log) && isObj(o.log[j]) ? o.log[j] : null; return l && {kg:num(l.kg,0,1000),reps:num(l.reps,1,500),rpe:num(l.rpe,1,10),min:num(l.min,1,600)}; });
    e.done = Array.from({length:e.sets},(_,j)=> Array.isArray(o.done) && o.done[j] === true); e.kg = finite(o.kg) && o.kg > 0 ? o.kg : null; e.reps = finite(o.reps) && o.reps > 0 ? o.reps : null; });
  return {...(s.fin === true ? {fin:true} : {}),rid:String(s.rid||''),name:String(s.name||'Workout').slice(0,60),kg:finite(s.kg) && s.kg > 20 ? s.kg : 70,ex};
}
/* Everything read from storage or a backup file passes through here. */
function sanitize(p){
  if(!isObj(p)) throw new Error('not a backup');
  const s = defaultState();
  s.goals = mergeKnown(DEFAULT_GOALS, p.goals);
  Object.keys(DEFAULT_GOALS).forEach(k=>{ if(!TEXT_GOALS.includes(k) && (s.goals[k] === null ? DEFAULT_GOALS[k] !== null : !finite(s.goals[k]) || s.goals[k] < 0)) s.goals[k] = DEFAULT_GOALS[k]; });
  if(!(isObj(p.goals) && finite(p.goals.satFatLimit))) s.goals.satFatLimit = Math.round(s.goals.calorieGoal*.1/9);
  if(!['metric','imperial'].includes(s.goals.unit)) s.goals.unit = 'metric';
  if(!['light','dark','system'].includes(s.goals.theme)) s.goals.theme = 'system';
  if(!/^#[0-9a-f]{6}$/i.test(s.goals.accent)) s.goals.accent = isObj(p.seen) && p.seen.tone ? '' : ORANGE; s.seen.tone = true;   // green was the old default; it can still be chosen
  s.goals.addBurn = s.goals.healthAll = true; s.goals.watch = s.goals.watch === true; if(!['iphone','android'].includes(s.goals.phone)) s.goals.phone = '';   /* burned calories always count; older diaries could turn this off */
  if(!['en','hi'].includes(s.goals.lang)) s.goals.lang = 'en'; s.goals.look = '';   // the rings style is gone, so everyone has the plate
  if(!own(TEXT_SIZE,s.goals.size)) s.goals.size = 'xs';
  if(!['en','hi'].includes(s.goals.voice)) s.goals.voice = 'hi';
  if(Array.isArray(p.routines)) s.routines = p.routines.filter(x=> isObj(x) && /^[\w-]{1,40}$/.test(x.id)).map(x=>({id:x.id,name:String(x.name||'Workout').slice(0,60),ex:cleanEx(x.ex)}));
  if(isObj(p.week)) for(let i = 0; i < 7; i++) if(typeof p.week[i] === 'string' && (p.week[i] === 'rest' || s.routines.some(x=> x.id === p.week[i]))) s.week[i] = p.week[i];
  if(Array.isArray(p.metrics)) s.metrics = p.metrics.filter(m=> isObj(m) && own(METRICS,m.k) && DATE_RE.test(m.date) && finite(m.v)).map(m=>({k:m.k,date:m.date,v:m.v}));
  if(isObj(p.fast) && finite(p.fast.start)) s.fast = {start:p.fast.start,hours:finite(p.fast.hours) ? clamp(p.fast.hours,1,72) : 16};
  if(Array.isArray(p.fasts)) s.fasts = p.fasts.filter(f=> isObj(f) && finite(f.s) && finite(f.e) && f.e > f.s).slice(-200).map(f=>({s:f.s,e:f.e}));
  s.profile = mergeKnown(defaultProfile(), p.profile);
  const pr = s.profile, within = (k,a,b)=>{ if(!finite(pr[k]) || pr[k] < a || pr[k] > b) pr[k] = null; };
  within('age',1,120); within('heightCm',50,260); if(!['male','female'].includes(pr.sex)) pr.sex = null; if(!['cut','maintain','bulk'].includes(pr.goalType)) pr.goalType = 'maintain'; if(pr.heightUnit !== 'ft') pr.heightUnit = 'cm'; if(!finite(pr.weeklyRateKg) || pr.weeklyRateKg < 0 || pr.weeklyRateKg > 2) pr.weeklyRateKg = .5;
  s.profile.name = String(s.profile.name||'').slice(0,60); if(!PHOTO_RE.test(s.profile.photo)) s.profile.photo = '';
  if(!own(ACTIVITY, s.profile.activityLevel)) s.profile.activityLevel = 'moderate';
  if(isObj(p.seen)) Object.keys(p.seen).forEach(k=>{ if(/^\w{1,20}$/.test(k) && k !== '__proto__') s.seen[k] = !!p.seen[k]; });
  if(Array.isArray(p.weightLog)) s.weightLog = p.weightLog.filter(w=> isObj(w) && DATE_RE.test(w.date) && finite(w.kg) && w.kg > 0).map(w=>({date:w.date,kg:w.kg}));
  if(Array.isArray(p.customFoods)) s.customFoods = p.customFoods.filter(f=> isObj(f) && typeof f.id === 'string').map(f=>{
    const o = {id:f.id,name:String(f.name||'Food'),servingLabel:String(f.servingLabel||'1 serving'),servingGrams:finite(f.servingGrams) && f.servingGrams > 0 ? f.servingGrams : 100};
    NUTRIENT_KEYS.forEach(k=> o[k] = finite(f[k]) ? f[k] : 0); o.diet = ['v','e','n'].includes(f.diet) ? f.diet : ''; o.ai = f.ai === true; if(f.gone === true) o.gone = true; if(f.plan === true) o.plan = true; if(f.photo === true) o.photo = true; if(typeof f.url === 'string' && /^https:\/\/[^\s"'<>]{3,1000}$/.test(f.url)) o.url = f.url; if(typeof f.site === 'string') o.site = f.site.slice(0,80); return o; });
  const known = a=> Array.isArray(a) ? CONDITIONS.map(c=> c[0]).filter(c=> a.includes(c)) : []; s.conds = known(p.conds); s.condNo = known(p.condNo);
  if(isObj(p.condAi)) Object.keys(p.condAi).slice(0,20).forEach(k=>{ const g = p.condAi[k], l = z=> Array.isArray(z) ? z.filter(q=> typeof q === 'string').slice(0,5).map(q=> q.slice(0,200)) : []; if(isObj(g) && k.length <= 80 && k !== '__proto__') s.condAi[k] = {what:String(g.what||'').slice(0,240),eat:l(g.eat),avoid:l(g.avoid),habits:l(g.habits),doctor:l(g.doctor),on:DATE_RE.test(g.on) ? g.on : today()}; });
  if(Array.isArray(p.condText)) s.condText = p.condText.filter(c=> typeof c === 'string' && c.trim()).slice(0,10).map(c=> c.slice(0,80));
  if(isObj(p.life)) s.life = {text:String(p.life.text||'').slice(0,1500),diet:own(DIETS,p.life.diet) ? p.life.diet : '',train:/^[2-6]$/.test(p.life.train) ? p.life.train : '3',place:own(PLACES,p.life.place) ? p.life.place : 'gym',days:/^[1-3]$/.test(p.life.days) ? p.life.days : '2',exp:/^[bia]$/.test(p.life.exp) ? p.life.exp : '',mum:p.life.mum === 'b' ? 'b' : '',gym:p.life.gym === true || p.life.gym === 'y' ? 'y' : p.life.gym === 'n' ? 'n' : '',per:/^[yn]$/.test(p.life.per) ? p.life.per : ''};
  if(isObj(p.plan) && DATE_RE.test(p.plan.date)){ const ids = a=> Array.isArray(a) ? a.filter(z=> typeof z === 'string' && /^[\w-]{1,40}$/.test(z)).slice(0,20) : [], link = z=> Array.isArray(z) && typeof z[1] === 'string' && (/^https:\/\/[^\s"'<>]{3,300}$/.test(z[1]) || /^guide:[\w-]+$/.test(z[1]) && own(GUIDES,z[1].slice(6)));
    s.plan = {date:p.plan.date,advice:Array.isArray(p.plan.advice) ? p.plan.advice.filter(z=> isObj(z) && typeof z.t === 'string' && Array.isArray(z.s)).slice(0,8).map(z=>({t:z.t.slice(0,320),s:z.s.filter(link).slice(0,3).map(l=> [String(l[0]).slice(0,300),l[1]])})) : [],ask:Array.isArray(p.plan.ask) ? p.plan.ask.filter(z=> typeof z === 'string').slice(0,5).map(z=> z.slice(0,200)) : [],meals:Array.isArray(p.plan.meals) ? p.plan.meals.slice(0,3).map(ids) : [],routines:ids(p.plan.routines)}; }
  if(isObj(p.cycle)){ const c = p.cycle, num = (v,a,b)=> finite(v) && v >= a && v <= b ? Math.round(v) : null, days = {}, pick = (a,l)=> Array.isArray(a) ? l.map(x=> x[0]).filter(k=> a.includes(k)) : [];
    if(isObj(c.days)) Object.keys(c.days).filter(k=> DATE_RE.test(k) && isObj(c.days[k])).sort().slice(-2200).forEach(k=>{ const d = c.days[k], x = {f:[1,2,3].includes(d.f) ? d.f : 0,s:pick(d.s,[...SIGNS,...SIGNS50,...SIGNSM]),m:pick(d.m,MOODS)}, whole = (v,b)=> Number.isInteger(v) && v >= 0 && v <= b; if(whole(d.p,10)) x.p = d.p; if(whole(d.n,40) && d.n) x.n = d.n; if(whole(d.h,60) && d.h) x.h = d.h; if(whole(d.e,3) && d.e) x.e = d.e; if(whole(d.st,2)) x.st = d.st; if(whole(d.u,3)) x.u = d.u; if(typeof d.t === 'string' && d.t.trim()) x.t = d.t.slice(0,300); if(d.q === 1) x.q = 1; if(isObj(d.a) && ACTS.some(z=> z.k === d.a.k)) x.a = {k:d.a.k,y:d.a.y === 1 ? 1 : 0}; if(Array.isArray(d.c)){ const l = TOOL_KEYS.filter(z=> d.c.includes(z)); if(l.length) x.c = l; } if(Array.isArray(d.w)){ const l = [...new Set(d.w)].filter(z=> typeof z === 'string' && /^[a-z]+[0-2]$/.test(z) && own(LIVING,z.slice(0,-1))); if(l.length) x.w = l; } if(anyDay(x)) days[k] = x; });
    s.cycle = {off:c.off === true,bc:c.bc === true,len:num(c.len,15,60),plen:num(c.plen,1,14),irr:c.irr === true,quiet:c.quiet === true,every:[4,6,8].includes(c.every) ? c.every : 6,padAt:finite(c.padAt) && c.padAt > 0 ? c.padAt : 0,has:Array.isArray(c.has) ? Object.keys(LIVING).filter(k=> !own(COND,k) && c.has.includes(k)) : [],days}; }
  const list = (a,ok,make,max)=> Array.isArray(a) ? a.filter(x=> isObj(x) && ok(x)).slice(0,max).map(make) : [], idOk = x=> /^\w{1,20}$/.test(x.id);
  s.vitals = list(p.vitals,x=> idOk(x) && DATE_RE.test(x.d) && (x.k === 'bp' ? finite(x.v) && finite(x.v2) && x.v >= 60 && x.v <= 280 && x.v2 >= 30 && x.v2 < x.v && ['am','pm'].includes(x.w) : x.k === 'sugar' && finite(x.v) && x.v >= 20 && x.v <= 900 && ['fast','pre','post','bed'].includes(x.w)),x=>({id:x.id,k:x.k,d:x.d,w:x.w,v:x.v,v2:x.k === 'bp' ? x.v2 : null,...(x.k === 'bp' && finite(x.hr) && x.hr >= 30 && x.hr <= 220 ? {hr:Math.round(x.hr)} : {})}),3000);
  s.rems = list(p.rems,x=> idOk(x) && typeof x.name === 'string' && x.name.trim() && (x.kind === 'tab' ? /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time) : x.kind === 'check' && DATE_RE.test(x.last) && Number.isInteger(x.every) && x.every >= 1 && x.every <= 60),x=> x.kind === 'tab' ? {id:x.id,kind:'tab',name:x.name.slice(0,60),time:x.time,from:DATE_RE.test(x.from) ? x.from : '2020-01-01'} : {id:x.id,kind:'check',name:x.name.slice(0,60),last:x.last,every:x.every},60);
  s.shop = list(p.shop,x=> typeof x.n === 'string' && x.n.trim(),x=>({n:x.n.slice(0,60),done:x.done === true}),300); if(DATE_RE.test(p.easy)) s.easy = p.easy; if(Array.isArray(p.pantry)) s.pantry = [...new Set(p.pantry.filter(k=> typeof k === 'string' && PANTRY_IDS.includes(k)))]; s.goals.simple = s.goals.simple === true;
  s.routines = s.routines.map(freshCopy);
  if(!(isObj(p.seen) && p.seen.xs)){ if(s.goals.size === 'm') s.goals.size = 'xs'; s.seen.xs = true; }   // once: everyone still on the old standard size moves to the new one
  s.prog = cleanProg(p.prog);
  if(isObj(p.rest)) Object.keys(REST_FOR).forEach(k=>{ if(finite(p.rest[k])) s.rest[k] = clamp(Math.round(p.rest[k]),15,600); });
  if(Array.isArray(p.tests)) s.tests = p.tests.filter(t=> isObj(t) && (t.k === 'x' || own(TEST,t.k)) && finite(t.v) && DATE_RE.test(t.date)).map(t=>({id:/^\w{1,20}$/.test(t.id) ? t.id : Math.random().toString(36).slice(2,10),k:t.k,name:t.k === 'x' ? String(t.name||'Test').slice(0,60) : TEST[t.k].n,v:t.v,v2:finite(t.v2) ? t.v2 : null,unit:String(t.unit||'').slice(0,20),lo:finite(t.lo) ? t.lo : null,hi:finite(t.hi) ? t.hi : null,date:t.date,due:typeof t.due === 'string' && DATE_RE.test(t.due) ? t.due : '',...(t.g === '<' || t.g === '>' ? {g:t.g} : {})}));
  if(Array.isArray(p.finds)) s.finds = p.finds.filter(f=> isObj(f) && (f.t === 'w' || f.t === 's') && typeof f.n === 'string' && typeof f.v === 'string' && f.v.trim() && DATE_RE.test(f.date)).slice(-600).map(f=>({id:/^\w{1,20}$/.test(f.id) ? f.id : Math.random().toString(36).slice(2,10),t:f.t,n:f.n.slice(0,70),v:f.v.slice(0,400),r:String(f.r||'').slice(0,60),date:f.date,...(f.main === true ? {main:true} : {})}));
  if(Array.isArray(p.favs)) s.favs = p.favs.map(cleanRef).filter(Boolean);
  if(Array.isArray(p.locks)) s.locks = LOCKABLE.filter(k=> p.locks.includes(k));
  if(Array.isArray(p.packs)) s.packs = p.packs.filter(f=> isObj(f) && /^\d{4,20}$/.test(f.id)).map(f=>{ const o = {id:f.id,name:String(f.name||'Packet').slice(0,80),brand:String(f.brand||'').slice(0,40),servingLabel:String(f.servingLabel||'100 g').slice(0,30),servingGrams:finite(f.servingGrams) && f.servingGrams > 0 ? f.servingGrams : 100,diet:['v','e','n'].includes(f.diet) ? f.diet : ''}; NUTRIENT_KEYS.forEach(k=> o[k] = finite(f[k]) ? f[k] : 0); if(Array.isArray(f.tags)) o.tags = f.tags.filter(t=> own(NAME_TAGS,t) || t === 'oats'); if(Array.isArray(f.miss)) o.miss = f.miss.filter(k=> PACK_COLS.includes(k)); return o; });
  if(Array.isArray(p.customMeals)) s.customMeals = p.customMeals.filter(m=> isObj(m) && typeof m.id === 'string').map(m=>({id:m.id,name:String(m.name||'Recipe'),serves:finite(m.serves) && m.serves > 0 ? m.serves : 1,items:cleanItems(m.items).filter(i=> i.ref.type !== 'meal'),...(m.gone === true ? {gone:true} : {}),...(typeof m.split === 'boolean' ? {split:m.split} : {})})).map(m=>({...m,items:m.items.map(({ref,qty})=>({ref,qty}))}));
  if(isObj(p.barcodeMap)) Object.keys(p.barcodeMap).forEach(c=>{ const r = cleanRef(p.barcodeMap[c]); if(r && /^\w{4,40}$/.test(c) && c !== '__proto__') s.barcodeMap[c] = r; });
  const slots = Array.isArray(p.mealSlots) ? p.mealSlots.filter(m=> isObj(m) && /^[\w-]{1,40}$/.test(m.id) && m.id !== '__proto__').map(m=>({id:m.id,name:String(m.name||'Meal'),emoji:String(m.emoji||''),...(typeof m.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time) ? {time:m.time} : {}),...(m.shut === true ? {shut:true} : {})})) : [];
  if(slots.length) s.mealSlots = slots;
  const legacy = slots.length ? {} : {breakfast:'meal-1',lunch:'meal-2',snacks:'meal-3',dinner:'meal-4'};
  if(isObj(p.diary)) Object.keys(p.diary).forEach(date=>{
    const day = p.diary[date]; if(!DATE_RE.test(date) || !isObj(day)) return;
    const d = {water:finite(day.water) && day.water > 0 ? day.water : 0, workouts:Array.isArray(day.workouts) ? day.workouts.filter(isObj).map(w=>({name:String(w.name||'Activity'),duration:finite(w.duration) ? w.duration : null,kcal:finite(w.kcal) && w.kcal > 0 ? w.kcal : 0})) : []};
    if(finite(day.active) && day.active > 0) d.active = day.active; if(finite(day.steps) && day.steps > 0) d.steps = Math.min(100000,Math.round(day.steps));
    if(finite(day.fasted) && day.fasted > 0 && day.fasted <= 72) d.fasted = Math.round(day.fasted*60)/60; if(typeof day.note === 'string' && day.note){ d.note = day.note.slice(0,2000); if(typeof day.kind === 'string' && day.kind) d.kind = day.kind.slice(0,400); } if(Array.isArray(day.tabs)){ const t = day.tabs.filter(x=> typeof x === 'string' && /^\w{1,20}$/.test(x)).slice(0,60); if(t.length) d.tabs = t; }
    const ses = cleanSession(day.session); if(ses) d.session = ses;
    s.mealSlots.forEach(m=> d[m.id] = []);
    Object.keys(day).forEach(k=>{ const id = own(legacy,k) ? legacy[k] : k; if(own(d,id) && Array.isArray(day[k]) && !['workouts','session'].includes(id)) d[id] = d[id].concat(cleanItems(day[k])); });
    if(d.water || d.workouts.length || d.active || d.steps || d.note || d.tabs || d.session || s.mealSlots.some(m=> d[m.id].length)) s.diary[date] = d;
  });
  return s;
}
let storageOk = true;
/* ---------- Profiles ----------
   Every profile is its own storage slot, so nothing is shared between people. The first keeps the original slot,
   which is how diaries from before profiles existed carry on untouched. */
const PROFILES_KEY = 'thali_profiles';
const slot = id=> id === 'main' ? STORAGE_KEY : `${STORAGE_KEY}__${id}`;
function loadProfiles(){
  let p = null; try{ p = JSON.parse(localStorage.getItem(PROFILES_KEY)); }catch(e){}
  const seen = new Set(), list = isObj(p) && Array.isArray(p.list) ? p.list.filter(x=> isObj(x) && /^[a-z0-9]{1,20}$/.test(x.id) && !seen.has(x.id) && seen.add(x.id)).map(x=>({id:x.id,name:String(x.name||'').slice(0,60),pic:PHOTO_RE.test(x.pic) ? x.pic : ''})) : [];
  if(!list.length) list.push({id:'main',name:''});
  return {list,cur:list.some(x=> x.id === (p||{}).cur) ? p.cur : list[0].id};
}
const PROFILES = loadProfiles();
const saveProfiles = ()=>{ try{ localStorage.setItem(PROFILES_KEY,JSON.stringify(PROFILES)); return true; }catch(e){ return false; } };
const here = ()=> PROFILES.list.find(x=> x.id === PROFILES.cur);
const profileName = (x,i)=> x.name || `Profile ${i+1}`;
const nameOf = x=> profileName(x,PROFILES.list.indexOf(x));
function loadState(){
  let raw = null;
  try{ raw = localStorage.getItem(slot(PROFILES.cur)); }catch(e){ storageOk = false; }
  if(!raw) return defaultState();
  try{ return sanitize(JSON.parse(raw)); }
  catch(e){ try{ localStorage.setItem(slot(PROFILES.cur)+'_unreadable', raw); }catch(_){} return defaultState(); }
}
function save(){
  try{ localStorage.setItem(slot(PROFILES.cur), JSON.stringify(STATE)); }
  catch(e){ if(storageOk) toast('This browser is blocking storage. Your entries will be lost when you close it.'); storageOk = false; }
}
let STATE = loadState();
if(!here().name && STATE.profile.name) here().name = STATE.profile.name;

/* ---------- Helpers ---------- */
const $ = id=> document.getElementById(id);
const esc = s=> String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = ()=> Math.random().toString(36).slice(2,10);
const r1 = n=> Math.round((n+Number.EPSILON)*10)/10;
const LOC = ()=> STATE.goals.lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN';
const nf = n=> Math.round(n).toLocaleString('en-IN');
const fmt = n=> n >= 100 ? nf(n) : n >= 10 ? String(Math.round(n)) : String(r1(n) || (n > 0 ? '<0.1' : 0));
const pad = n=> String(n).padStart(2,'0');
const keyOf = d=> d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today = ()=> keyOf(new Date());
const dateOf = k=>{ const [y,m,d] = k.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (k,n)=>{ const d = dateOf(k); d.setDate(d.getDate()+n); return keyOf(d); };
const yearDate = k=> shortDate(k)+(k.slice(0,4) === today().slice(0,4) ? '' : ' '+k.slice(0,4));   // for things that can be years old
const onDay = ()=> date === today() ? '' : `, ${dayName(date)}`;   // said wherever food goes to another day
const longDate = k=> dateOf(k).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'});
const midDate = k=> dateOf(k).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'});
const shortDate = k=> dateOf(k).toLocaleDateString(LOC(),{day:'numeric',month:'short'});
const dayName = k=> k === today() ? 'Today' : k === addDays(today(),-1) ? 'Yesterday' : k === addDays(today(),1) ? 'Tomorrow' : dateOf(k).toLocaleDateString(LOC(),{weekday:'long'});
const mark = d=> d ? `<span class="mark ${d}" role="img" aria-label="${{v:'Vegetarian',e:'Contains egg',n:'Non-vegetarian'}[d]}"></span>` : '';
const pressed = b=> `aria-pressed="${!!b}"`;

/* ---------- Nutrition ---------- */
const zero = ()=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = 0); return o; };
/* Grams on screen: one decimal, everywhere, so what is shown adds up. */
const gm = n=> r1(n).toLocaleString('en-IN',{maximumFractionDigits:1}), grams = n=> n >= 10 ? gm(n) : fmt(n);
const scale = (n,q)=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = (n[k]||0)*q); return o; };
const plus = (a,b)=>{ const o = {}; NUTRIENT_KEYS.forEach(k=> o[k] = (a[k]||0)+(b[k]||0)); return o; };
const sameRef = (a,b)=> a.type === b.type && a.id === b.id;
/* A diary entry stores only {ref, qty in servings}; this turns the ref into a food. */
function resolve(ref){
  if(ref.type === 'db'){ const f = FOOD_BY_ID.get(ref.id); return f ? {ref,name:f.name,label:f.servingLabel,grams:f.servingGrams,n:f,diet:f.diet,sub:f.region,kind:f.kind,src:f.src} : null; }
  if(ref.type === 'custom'){ const f = STATE.customFoods.find(x=> x.id === ref.id); return f ? {ref,name:f.name,label:f.servingLabel,grams:f.servingGrams,n:f,diet:f.diet||'',sub:f.url || f.photo ? 'From a label' : f.ai ? 'AI estimate' : 'My food',kind:'My foods',src:f.url || f.photo ? 'u' : f.ai ? 'a' : 'c',site:f.site,url:f.url} : null; }
  if(ref.type === 'pack'){ const f = packNow(ref.id); return f ? {ref,name:f.name,label:f.servingLabel,grams:f.servingGrams,n:f,diet:f.diet,sub:f.brand||'Packaged',kind:'Packaged',src:'o'} : null; }
  const m = STATE.customMeals.find(x=> x.id === ref.id); if(!m) return null;
  let n = zero(), g = 0; const diets = [];
  m.items.forEach(it=>{ const b = resolve(it.ref); if(b){ n = plus(n, scale(b.n,it.qty)); g += b.grams*it.qty; diets.push(b.diet); } });
  const k = 1/(m.serves||1);
  return {ref,name:m.name,label:'1 serving',grams:g*k,n:scale(n,k),diet:diets.includes('n') ? 'n' : diets.includes('') ? '' : diets.includes('e') ? 'e' : diets.length ? 'v' : '',sub:m.items.length > 1 ? `${m.items.length} foods` : 'My meal',kind:'My meals',src:'c',parts:m.items.map(it=> resolve(it.ref)).filter(Boolean)};
}
/* Calories that protein, carbs and fat don't explain: one of them is probably missing. Drinks with alcohol have calories of their own. */
const gapIn = (n,name)=> n.kcal > 30 && !/\b(beer|wine|whisky|whiskey|rum|vodka|gin|brandy|toddy|feni|cocktail)\b/i.test(name) && n.kcal-(n.protein*4+n.carbs*4+n.fat*9) > Math.max(25,n.kcal*.3);
/* Each food in the diary is rounded once, to what its own page shows. Meals, days and every other total are sums of those,
   so adding up the numbers on screen always gives the total on screen. */
const SHOWN = ['protein','carbs','fat','fiber'];
const entryN = e=>{ const b = resolve(e.ref); if(!b) return zero(); const n = scale(b.n,e.qty); n.kcal = Math.round(n.kcal); SHOWN.forEach(k=> n[k] = r1(n[k])); return n; };
function day(k){
  const d = STATE.diary[k] || (STATE.diary[k] = {water:0,workouts:[]});
  STATE.mealSlots.forEach(s=>{ if(!Array.isArray(d[s.id])) d[s.id] = []; });
  return d;
}
const sumEntries = list=> list.reduce((t,e)=> plus(t,entryN(e)), zero());
const logged = k=>{ const d = STATE.diary[k]; return !!d && STATE.mealSlots.some(s=> d[s.id] && d[s.id].length); };
const totals = k=> logged(k) ? STATE.mealSlots.reduce((t,s)=> plus(t,sumEntries(day(k)[s.id])), zero()) : zero();
function streak(){ let d = today(), n = 0; if(!logged(d)) d = addDays(d,-1); while(logged(d)){ n++; d = addDays(d,-1); } return n; }
const qtyText = (b,q,u)=>{
  if(u){ const x = measure(b,u), n = Math.round(b.grams*q/x.g*100)/100, w = Math.round(b.grams*q); if(x.k === u) return weighed(u) ? `${Math.round(n)} ${u}` : `${n === 1 ? '1 ' : `${n} × `}${x.label.toLowerCase()} (${w} g)`; }
  const g = Math.round(b.grams*q), m = /^1 (.+)$/.exec(b.label), n = Math.round(q*100)/100;
  if(Math.abs(q-1) < .004) return `${b.label}${/\d ?g\b/.test(b.label) ? '' : ` (${g} g)`}`;
  return m && !/^\d/.test(m[1]) ? `${n} × ${m[1]} (${g} g)` : `${g} g`;
};

/* ---------- Body ---------- */
const minor = ()=> !!STATE.profile.age && STATE.profile.age < 18;
/* EXPERIMENTAL. Roughly where overweight starts at 14 to 17, by sex. Adult BMI limits don't fit this age. These are close to the
   international (IOTF) curves but have not been checked against the published table, so check them before relying on them. */
const TEEN_BMI = {male:{14:23,15:23.6,16:24.2,17:24.7},female:{14:23.7,15:24.2,16:24.5,17:24.9}};
const teenHeavy = ()=>{ const p = STATE.profile, w = latestKg(), t = minor() && (TEEN_BMI[p.sex]||{})[Math.floor(p.age)]; return !!(t && w && p.heightCm && w/(p.heightCm/100)**2 >= t); };
/* Under 18, losing weight is only on offer above that line, and it goes back to staying healthy once they are below it. */
const aim = ()=> expecting() ? 'maintain' : minor() && STATE.profile.goalType === 'cut' && !teenHeavy() ? 'maintain' : STATE.profile.goalType;
const GENTLE = .08, gentle = t=> Math.min(200,t*GENTLE);   // the most a teenager's target goes below what they use
const kgToLb = k=> k/0.45359237, imp = ()=> STATE.goals.unit === 'imperial';
const showW = k=> imp() ? kgToLb(k) : k, readW = v=> imp() ? v*0.45359237 : v, wUnit = ()=> imp() ? 'lb' : 'kg';
const weights = ()=> [...STATE.weightLog].sort((a,b)=> a.date < b.date ? -1 : 1);
const latestKg = ()=>{ const w = weights(); return w.length ? w[w.length-1].kg : STATE.goals.startWeightKg; };
function setWeight(date,kg){ const w = STATE.weightLog.find(x=> x.date === date); if(w) w.kg = kg; else STATE.weightLog.push({date,kg}); if(STATE.goals.startWeightKg == null) STATE.goals.startWeightKg = kg; }
/* A weigh-in outside Profile. Someone still on the suggested targets gets the ones for the new weight; targets they chose are left alone.
   Gives back the new calories, or 0, and how to undo everything. */
const followSuggested = ()=>{ const s = suggested(), g = STATE.goals, on = s && g.calorieGoal === s.calorieGoal && g.proteinGoal === s.proteinGoal; return ()=>{ const n = on && !expecting() ? suggested() : null; if(n && (n.calorieGoal !== s.calorieGoal || n.proteinGoal !== s.proteinGoal)) applySuggested(n); }; };
function weighIn(date,kg){
  const g = STATE.goals, was = [JSON.stringify(STATE.weightLog),{...g}], follow = followSuggested(); setWeight(date,kg); follow();
  return {kcal:g.calorieGoal !== was[1].calorieGoal ? g.calorieGoal : 0,undo(){ STATE.weightLog = JSON.parse(was[0]); Object.assign(STATE.goals,was[1]); save(); redrawAll(); }};
}
/* Mifflin-St Jeor was made from adults, so under 18 uses Schofield's equations for ages 10 to 18, the ones FAO and WHO use. */
function bmr(){ const p = STATE.profile, w = latestKg(); if(p.sex && p.heightCm && w && minor()) return p.sex === 'male' ? 17.686*w+658.2 : 13.384*w+692.6; return p.sex && p.age && p.heightCm && w ? 10*w + 6.25*p.heightCm - 5*p.age + (p.sex === 'male' ? 5 : -161) : null; }
/* Energy out has four parts: resting (BMR), daily movement (NEAT), digesting food (TEF) and exercise.
   The usual activity multipliers already hold about 10% for TEF, so movement is what is left once that is taken out. */
const TEF = {protein:.25,carbs:.08,fat:.02};   // share of each one's own calories; mid-points of the published ranges
const tef = n=> n.protein*4*TEF.protein+n.carbs*4*TEF.carbs+n.fat*9*TEF.fat;
const tdee = ()=>{ const b = bmr(); return b == null ? null : b*ACTIVITY[STATE.profile.activityLevel][0]; };
const neat = ()=>{ const b = bmr(); return b == null ? 0 : b*(ACTIVITY[STATE.profile.activityLevel][0]*.9-1); };
/* Mifflin-St Jeor plus activity; 7700 kcal is roughly 1 kg of body weight. */
function suggested(){
  const t = tdee(); if(t == null) return null;
  const p = STATE.profile, w = latestKg(), goal = aim(), adj = minor() ? goal === 'cut' ? gentle(t) : 275 : (p.weeklyRateKg||0)*7700/7;
  const want = Math.round(t + (goal === 'cut' ? -adj : goal === 'bulk' ? adj : 0));
  const floor = minor() ? Math.round(bmr()*1.1) : p.sex === 'male' ? 1500 : 1200, kcal = Math.max(floor,want);
  // Protein per kg uses at most a BMI-25 weight, otherwise it overshoots for heavier bodies.
  const ref = Math.min(w, 25*Math.pow(p.heightCm/100,2));
  const protein = Math.round(ref*(STATE.conds.includes('kidney') ? .8 : goal === 'maintain' ? 1.2 : 1.6)), fat = Math.round(kcal*.27/9);
  return {calorieGoal:kcal,proteinGoal:protein,fatGoal:fat,carbGoal:Math.max(0,Math.round((kcal-protein*4-fat*9)/4)),fiberGoal:Math.round(kcal/1000*14),satFatLimit:Math.round(kcal*.1/9),addedSugarLimit:Math.min(50,Math.round(kcal*.1/4)),floored:want < floor};
}
/* The only place the calculator writes targets. Locked ones are put back, and if the rest can't fit around them nothing changes. */
function applySuggested(x = suggested()){
  const g = STATE.goals, was = {...g}; if(!x) return false;
  Object.keys(x).forEach(k=>{ if(own(g,k)) g[k] = x[k]; }); const want = {...g}; STATE.locks.forEach(k=> g[k] = was[k]);
  if(STATE.locks.some(k=> ENERGY.includes(k)) && !fitTargets('calorieGoal',want)){ Object.assign(g,was); return false; }
  return true;
}

/* ---------- Burn ----------
   Counts only energy above resting (MET - 1), because resting burn is already in the daily target. */
const moveKcal = (met,min,kg)=> (met-1)*1.05*kg*min/60;
const bodyKg = ()=> latestKg() || 70;
/* A set with its weight, reps and effort (1-10) filled in is worked out from those; without them, from the typical set.
   Effort 7 is the Compendium's figure for the exercise. Lifting the load is added as mechanical work at about 22% efficiency. */
const REST = {compound:150,isolation:120,core:60}, TRAVEL = {compound:.5,isolation:.4,core:.25};
const perHand = name=> /\bdb\b|dumb-?bell/i.test(name), ownWeight = name=> /pull-?\s?up|chin-?\s?up|\bdips?\b/i.test(name) ? .95 : /push-?\s?up/i.test(name) ? .65 : /squat|lunge|thrust|step-?\s?up/i.test(name) ? .6 : 0;
/* Gentle and in-water parts of a workout burn less than running, so they aren't counted as if they were. */
const cardioMet = n=> /low-impact/i.test(n) ? 5 : /yoga/i.test(n) ? 2.5 : /stretch|posture|mobility/i.test(n) ? 2.3 : /swim/i.test(n) ? 5.8 : /\bwalk(?!ing lunge)|march|loosen|arm circles|practice/i.test(n) && !/\brun\b/i.test(n) ? 3.5 : LIFT.cardio[0];
function setKcal(e,kg,l){
  const met = e.kind === 'cardio' ? cardioMet(e.name) : LIFT[e.kind][0];
  if(e.cir) return moveKcal(l && l.rpe ? e.cir*(.51+.07*l.rpe) : e.cir,1,kg);   // a circuit station is one minute, rest included, not a set of lifting
  if(e.kind === 'cardio') return moveKcal(l && l.rpe ? met*(.51+.07*l.rpe) : met, l && l.min || e.min||20, kg);
  if(!l || !l.reps) return moveKcal(met,LIFT[e.kind][1],kg);
  if(holds(e.name)) return moveKcal(met*(.72+.04*(l.rpe||7)),(l.reps+REST[e.kind]*.5)/60,kg);
  const load = (l.kg||0)*(perHand(e.name) ? 2 : 1)+kg*ownWeight(e.name), work = load*9.81*TRAVEL[e.kind]*l.reps*1.33/(.22*4184);
  return moveKcal(met*.85*(.72+.04*(l.rpe||7)),(l.reps*3.5+REST[e.kind])/60,kg)+work;
}
const exKcal = (e,kg)=> e.done.reduce((n,d,j)=> n+(d ? setKcal(e,kg,e.log && e.log[j]) : 0),0);
const planKcal = ex=> ex.reduce((n,e)=> n+e.sets*setKcal(e,bodyKg()),0);
const doneSets = s=> s.ex.reduce((n,e)=> n+e.done.filter(Boolean).length,0), allSets = ex=> ex.reduce((n,e)=> n+e.sets,0);
const sessionKcal = s=> s ? s.ex.reduce((n,e)=> n+exKcal(e,s.kg),0) : 0;
const volume = s=> s.ex.reduce((n,e)=> n+(e.kind === 'cardio' ? 0 : e.done.reduce((m,d,j)=>{ const l = d && e.log && e.log[j]; return m+(l && l.reps && l.kg ? l.kg*l.reps*(perHand(e.name) ? 2 : 1) : 0); },0)),0);
/* Steps to calories, on the low side: a step is about 0.41 of your height, and walking costs about half a kcal for each kilo
   and kilometre above resting. What the Activity setting already covers, and walks logged on their own, are taken off. */
function stepEnergy(k){
  const d = STATE.diary[k]||{}, km = (d.steps||0)*.414*(STATE.profile.heightCm||165)/1e5, all = Math.round(km*.5*bodyKg()), walks = (d.workouts||[]).filter(w=> /walk|run|jog|treadmill|hik/i.test(w.name)).reduce((n,w)=> n+(w.kcal||0),0)+(d.session ? d.session.ex.filter(e=> e.kind === 'cardio' && /walk|run|jog|treadmill/i.test(e.name)).reduce((n,e)=> n+exKcal(e,d.session.kg),0) : 0);
  return {km,all,walks,extra:Math.max(0,Math.round(all-(bmr() ? neat() : 0)-walks))};
}
/* What the shortcut copies: one line for each thing, such as "Steps: 8,123" or "Weight: 72.1 kg". A lone number is active energy.
   Anything outside a believable range is left out. */
const HEALTH_LINES = [['active',/active|energy|calorie|kcal/i,'Active energy','kcal',1,15000],['steps',/step/i,'Steps','',1,100000],['weight',/weight|body ?mass/i,'Weight','kg',20,400],['sleep',/sleep|asleep/i,'Sleep','hours',.5,24],['hrv',/heart rate variability|hrv/i,'Heart rate variability','ms',1,400],['rhr',/heart|pulse|bpm/i,'Resting heart rate','bpm',25,200],['dist',/distance/i,'Walking distance','km',.1,300],['resp',/breathing|respiratory/i,'Breathing rate','a minute',4,60],['spo2',/oxygen|spo.?2/i,'Blood oxygen','%',50,100],['vo2',/cardio fitness|vo.?2( ?max)?/i,'Cardio fitness (VO₂ max)','ml/kg/min',5,100],['fat',/body ?fat/i,'Body fat','%',2,70],['waist',/waist/i,'Waist','cm',30,250],['sys',/systolic/i,'','',60,280],['dia',/diastolic/i,'','',30,180],['bp',/(?!)/,'Blood pressure','mmHg',0,0]];
/* Sleep may come as one length or as a list of stretches: 7:24:10, or several lines of 1 hr 5 min. */
function sleepHours(t){ const at = [...t.matchAll(/(\d+):(\d\d):(\d\d)/g)]; if(at.length) return at.reduce((n,m)=> n+ +m[1]+m[2]/60+m[3]/3600,0); const one = /^\s*(\d{1,2}):(\d\d)\s*$/.exec(t); if(one) return +one[1]+one[2]/60; const bits = [...t.matchAll(/(?:(\d+)\s*h[a-z]*[ ,]*)?(\d+)\s*m(?:in[a-z]*)?\b/gi)]; return bits.length > 1 ? bits.reduce((n,m)=> n+(+m[1]||0)+m[2]/60,0) : 0; }
function readHealth(text){
  const num = (t,whole)=>{ const m = /\d[\d.,\u00a0\u202f ]*/.exec(t); if(!m) return NaN; let x = m[0].replace(/[\u00a0\u202f ]/g,'').replace(/[.,]$/,''); if(/[.,]\d{3}$/.test(x) && (whole || /[.,].*[.,]/.test(x) || /,\d{3}$/.test(x))) x = x.replace(/[.,]/g,''); else { const at = Math.max(x.lastIndexOf('.'),x.lastIndexOf(',')); if(at >= 0) x = x.slice(0,at).replace(/[.,]/g,'')+'.'+x.slice(at+1); } return parseFloat(x); };
  const out = [], lines = String(text||'').replace(/blood pressure\s*[:=]\s*(\d+)\D+(\d+)/i,'\nSystolic: $1\nDiastolic: $2\n').replace(/\s+(?=(active( energy| calories)?|steps?|distance|weight|sleep|(resting )?heart( rate)?( variability)?|hrv|breathing( rate)?|(blood )?oxygen|cardio fitness|body fat|waist|systolic|diastolic)\s*[:=])/gi,'\n').replace(/^[ \t]*(?:a?sleep)[^:=\n]*[:=]([^]*?)(?=\n\s*[a-z][a-z\d₂ ]+[:=]|$(?![^]))/im,(m,t)=>{ const n = sleepHours(t); return n ? `Sleep: ${n.toFixed(2)} hours` : m; }).split(/[\n;]+/).map(x=> x.trim()).filter(Boolean).slice(0,40);
  if(lines.length === 1 && !/[a-z]/i.test(lines[0].replace(/k?cal/i,''))){ const v = Math.round(num(lines[0])); return v >= 1 && v < 15000 ? [{k:'active',v}] : []; }
  lines.forEach(l=>{ const h = HEALTH_LINES.find(x=> x[1].test(l)); if(!h || out.some(o=> o.k === h[0])) return; const at = h[1].exec(l), after = l.slice(at.index+at[0].length).replace(/^[^\d]*/,''); let v = num(after,h[0] === 'steps'); if(!finite(v)) return; if(h[0] === 'active' && /\bkj\b/i.test(l)) v /= 4.184; if(h[0] === 'weight') v = /\blbs?\b|pound/i.test(l) ? v*.45359237 : /\bkg\b|kilo/i.test(l) ? v : readW(v); if(h[0] === 'dist') v = /\bmi(les?)?\b/i.test(after) ? v*1.609344 : /\d\s*m(et(er|re)s?)?\b/i.test(after) || v > 300 ? v/1000 : v; if(h[0] === 'waist') v = /\bin(ch(es)?)?\b|"/i.test(after) ? v*2.54 : /\d\s*m\b/i.test(after) ? v*100 : v; if((h[0] === 'spo2' || h[0] === 'fat') && v <= 1) v *= 100; if(h[0] === 'sleep'){ const hm = /(\d+)\s*(?:h|hr|hours?)\D+(\d+)\s*m/i.exec(l); v = hm ? +hm[1]+hm[2]/60 : /\bmin/i.test(l) || v > 24 && v <= 1440 ? v/60 : v > 1440 ? v/3600 : v; }
    v = ['weight','sleep','dist','vo2','fat','resp','waist'].includes(h[0]) ? Math.round(v*10)/10 : Math.round(v); if(v >= h[4] && v <= h[5]) out.push({k:h[0],v}); });
  const up = out.find(o=> o.k === 'sys'), low = out.find(o=> o.k === 'dia'), rest = out.filter(o=> o.k !== 'sys' && o.k !== 'dia'); if(up && low && low.v < up.v) rest.push({k:'bp',v:up.v,v2:low.v});
  return rest;
}
/* The text the shortcut fills in. A line with nothing in it, or NA, is left out and stays blank in Thali. */
const HEALTH_TEXT = 'Active: \nSteps: \nDistance: ', onlyNA = t=> /\b(n\/?a|active|steps?|distance|weight|sleep|heart|hrv|breathing|oxygen|cardio|body fat|waist|systolic|diastolic)\b/i.test(t);
/* The phone they chose; until then, the one this looks like. */
const android = ()=> STATE.goals.phone ? STATE.goals.phone === 'android' : /Android/i.test(navigator.userAgent);
const phonePick = ()=> `<div class="f"><span class="f-l">Your phone</span>${seg('phone',[['iphone','iPhone'],['android','Android']],android() ? 'android' : 'iphone')}</div>`;
/* Apple Health's active energy and logged workouts are added together. With healthAll off, the daily movement that the
   activity level already puts in the target is taken off Health's number first. extra is always net of it, for the
   "what your body uses" total, where daily movement has its own line. */
function burn(k){
  const d = STATE.diary[k]||{}, moves = (d.workouts||[]).reduce((n,w)=> n+(w.kcal||0),0), gym = sessionKcal(d.session), b = bmr();
  if(d.steps && !d.active){ const x = stepEnergy(k); return {moves,gym,active:x.all,assumed:x.all-x.extra,extra:x.extra,health:x.extra,steps:d.steps,total:x.extra+moves+gym}; }
  const active = d.active||0, assumed = active && b ? Math.min(active,neat()) : 0, extra = active-assumed, health = active;
  if(STATE.goals.watch && active) return {moves:0,gym:0,active,assumed,extra,health,total:health,watch:true};   // the watch already counted what was logged here
  return {moves,gym,active,assumed,extra,health,total:health+moves+gym};
}
/* Everything burned on a day, and what the last month's food and weight say it really is. */
function spent(k){ const b = bmr(); if(!b) return null; const x = burn(k), t = totals(k), o = {bmr:b,neat:neat(),tef:tef(t),ex:x.extra+x.moves+x.gym,active:x.active,eaten:t.kcal}; o.total = o.bmr+o.neat+o.tef+o.ex; return o; }
function slope(days){
  const from = addDays(today(),-days), w = weights().filter(x=> x.date >= from); if(w.length < 4 || (dateOf(w[w.length-1].date)-dateOf(w[0].date))/864e5 < 14) return null;
  const xs = w.map(x=> (dateOf(x.date)-dateOf(w[0].date))/864e5), mx = xs.reduce((a,b)=> a+b)/xs.length, my = w.reduce((a,x)=> a+x.kg,0)/w.length;
  return xs.reduce((a,x,i)=> a+(x-mx)*(w[i].kg-my),0)/xs.reduce((a,x)=> a+(x-mx)**2,0);
}
function measured(){ const r = slope(28), b = bmr(); if(r === null) return null; const ks = Array.from({length:28},(_,i)=> addDays(today(),-1-i)).filter(k=> logged(k) && (!b || totals(k).kcal > b*.5)); if(ks.length < 14) return null; const v = ks.reduce((n,k)=> n+totals(k).kcal,0)/ks.length-r*7700; return v > 900 && v < 7000 ? {kcal:v,days:ks.length} : null; }
const budget = k=> STATE.goals.calorieGoal+burn(k).total;
/* A day that kept close to the plan: calories within 10% either way, and nearly all the protein. */
const onDiet = k=>{ const t = totals(k), b = budget(k); return Math.abs(t.kcal-b) <= b*.1 && (STATE.conds.includes('kidney') || t.protein >= STATE.goals.proteinGoal*.9); };
const trained = k=>{ const d = STATE.diary[k]; return !!d && ((d.workouts||[]).length > 0 || !!d.session && doneSets(d.session) > 0); };
/* When will the goal weight arrive? Real weigh-ins win once there are enough; until then, the calorie plan. */
/* Worked out afresh every time it is shown, from the latest weight. The last month's own pace comes first, if it is heading the
   right way at a believable speed; otherwise what the calorie target would do. Not used in pregnancy. */
function forecast(){
  const goal = STATE.goals.weightGoalKg, cur = latestKg(); if(!goal || !cur || expecting()) return null;
  const need = goal-cur, a = aim(); if(Math.abs(need) < .15 || a === 'cut' && need > 0 || a === 'bulk' && need < 0) return {done:true,goal};
  const t = tdee(), own_ = slope(35), ok = v=> v !== null && v*need > 0 && Math.abs(v)*7 >= .05, real = ok(own_) && Math.abs(own_)*7 <= cur*.015, plan = t ? (STATE.goals.calorieGoal-t)/7700 : null, rate = real ? own_ : plan;
  if(!ok(rate)) return {goal,stuck:'plan',known:!!t};
  const days = Math.ceil(need/rate); return {goal,how:real ? 'trend' : 'plan',away:!real && own_ !== null && !ok(own_),week:Math.abs(rate)*7,days,date:days > 1825 ? null : addDays(today(),days)};
}
/* Under the thali: always the date, or what is missing to get one. */
function goalLine(){
  const f = forecast(), kg = f && `${r1(showW(f.goal))} ${wUnit()}`, b = (v,t,x)=> `<button data-act="go" data-v="${v}" ${t ? `data-t="${t}"` : ''}>${x}</button>`; if(expecting()) return '';
  if(!f) return aim() === 'maintain' || minor() ? '' : b('me','',latestKg() ? '<b>Set a target weight</b> to see when you’ll reach it' : '<b>Add your weight</b> to see when you’ll reach your target');
  if(f.done) return b('trends','body',`<b>You’ve reached ${kg}</b>`); if(f.stuck) return b('me','',f.known ? `<b>These calories won’t get you to ${kg}.</b> Change them` : `<b>Finish your profile</b> to see when you’ll reach ${kg}`);
  return b('trends','body',f.date ? `${kg} around <b>${longDay(f.date)}</b>` : `${kg} is over five years away at this pace`);
}
const longDay = k=> dateOf(k).toLocaleDateString(LOC(),{day:'numeric',month:'long',year:'numeric'});
function forecastText(f){
  const g = `${r1(showW(f.goal))} ${wUnit()}`;
  if(f.done) return `You've reached your goal of ${g}.`;
  if(f.stuck) return f.known ? `Your calorie target won't move you towards ${g}. Check it in Profile.` : `Add your age, height and weight in Profile to see when you'll reach ${g}.`;
  if(!f.date) return `At this pace ${g} is more than five years away.`;
  return f.how === 'trend' ? `At your pace over the last month (${r1(showW(f.week))} ${wUnit()} a week), you'll reach ${g} around ${longDay(f.date)}.` : `${f.away ? 'Your weigh-ins over the last month aren’t moving that way yet. ' : ''}If you keep to your calorie target, you'll reach ${g} around ${longDay(f.date)}.`;
}

/* ---------- Food check ---------- */
const FRUITY = /banana|\bapple|mango|orange|guava|papaya|grape|berry|berries|melon|pomegranate|\bdates?\b|chikoo|litchi|pear\b|kiwi|\bfig/i;
function tagsOf(b){
  if(b.parts) return [...new Set(b.parts.flatMap(tagsOf))];
  if(b.ref && b.ref.type === 'pack' && b.n.tags) return b.n.tags;
  const named = nameTags(b.name); return b.src === 'r' ? [...new Set((b.n.tags ? b.n.tags.split(',') : []).concat(named.filter(t=> ['spicy','sweetdrink','alcohol','beer','tea','chocolate'].includes(t))))] : named;
}
/* Zeros on a label or a hand-typed food often mean "not given", so they can't be used to call it good. */
function missOf(b){
  if(b.parts) return [...new Set(b.parts.flatMap(missOf))]; const n = b.n; if('rme'.includes(b.src)) return [];
  if(b.ref && b.ref.type === 'pack' && n.miss) return n.miss;
  return [n.sodium ? '' : 'sodium',n.satFat || n.fat <= 3 ? '' : 'satFat',n.fiber || n.carbs <= 10 ? '' : 'fiber',n.sugar || n.carbs <= 10 ? '' : 'sugar',n.addedSugar || n.carbs <= 10 ? '' : 'addedSugar'].filter(Boolean);
}
const factsOf = (b,q)=>({name:b.name,grams:b.grams*q,n:scale(b.n,q),tags:tagsOf(b),miss:missOf(b),dish:b.src === 'r' || !!b.parts,whole:b.src === 'm',fruit:b.kind === 'Fruits' || !b.parts && FRUITY.test(b.name) && !/juice|shake|chips|jam|bar\b|squash|drink/i.test(b.name)});
const fit = (b,q,today_)=> STATE.conds.length && b && q > 0 ? checkFood(factsOf(b,q),STATE.conds,today_,STATE.goals) : null;
const badge = v=> v && ['watch','limit','avoid'].includes(v.level) ? `<em class="tag ${VERDICT[v.level][1]}">${v.level === 'watch' ? 'Watch' : VERDICT[v.level][0]}</em>` : '';
/* Similar foods that pass every rule: same kind first, then a kind that can stand in for it. */
const EVERYDAY = /roasted chana|makhana|sprout|sundal|chaas|coconut water|^apple$|^orange$|^banana$|papaya|^curd|^idli$|idli sambar|dhokla|chilla|cheela|^roti|bajra roti|jowar roti|ragi roti|^dal |dal tadka|dalia|oat|poha|upma|salad|kachumber|^tea, black|^coffee, black|green tea|grilled|boiled|rajma|chana masala|sambar$|tandoori|bhindi|lauki|palak|khichdi|jeera rice|brown/i;
const STAND_IN = {Sweets:['Fruits','Snacks'],Snacks:['Fruits','Nuts & seeds'],Drinks:[],Meals:['Breakfast','Dals','Rice'],Packaged:['Snacks','Fruits','Nuts & seeds'],Breads:['Rice'],Rice:['Breads'],Sides:['Sides'],'Oils & fats':['Oils & fats'],'Meat, fish & egg':['Dals'],'Dairy & eggs':['Drinks','Dairy & eggs']};
/* Everyday food in a North Indian home, in the order it's shown when nothing is typed. A food can lead more than one kind: aloo paratha is a bread, and breakfast. */
const DAILY = Object.fromEntries(Object.entries({
  Breakfast:'aloo-paratha paratha-plain poha gobi-paratha paneer-paratha besan-chilla moong-dal-chilla upma dalia-with-milk dalia-vegetable aloo-puri oatmeal-cooked bread-white bread-whole-wheat omelette-indian-style-2-eggs egg-boiled egg-bhurji corn-flakes-cereal chole-bhature idli dosa-plain masala-dosa vada-medu mooli-paratha methi-paratha',
  Breads:'roti-chapati-whole-wheat paratha-plain aloo-paratha puri tandoori-roti naan missi-roti makki-di-roti gobi-paratha paneer-paratha methi-paratha mooli-paratha bajra-roti-pearl-millet jowar-roti-sorghum bread-whole-wheat bread-white butter-naan laccha-paratha bhatura amritsari-kulcha',
  Rice:'rice-cooked-white jeera-rice khichdi matar-pulao vegetable-pulao vegetable-biryani rice-cooked-brown tahri paneer-pulao egg-biryani chicken-biryani mutton-biryani curd-rice',
  Dals:'dal-tadka-toor moong-dal rajma chana-masala-chole masoor-dal dal-fry kadhi-pakora kadhi chana-dal dal-makhani kala-chana-curry lobia-masala urad-dal-white panchmel-dal dal-palak lauki-chana-dal sambar',
  Vegetables:'aloo-gobi bhindi-masala aloo-matar matar-paneer jeera-aloo palak-paneer lauki-sabzi baingan-bharta mixed-vegetable-curry gajar-matar aloo-methi aloo-palak patta-gobhi-sabzi shimla-mirch-aloo karela-sabzi turai-sabzi tinda-masala kaddu-ki-sabzi arbi-masala shahi-paneer paneer-bhurji kadai-paneer sarson-ka-saag soya-chunk-curry mushroom-masala gobi-matar paneer-butter-masala',
  'Meat, fish & egg':'egg-boiled omelette-indian-style-2-eggs egg-curry egg-bhurji chicken-curry butter-chicken fish-curry mutton-curry keema-mince-curry chicken-tikka tandoori-chicken kadai-chicken saag-chicken egg-white',
  Meals:'rajma-chawal kadhi-chawal chole-chawal chole-bhature aloo-puri chole-kulche khichdi',
  Snacks:'samosa roasted-chana pakora-mixed-vegetable sprout-vegetable-chaat aloo-tikki bread-pakora namak-pare mathri kachori aloo-chaat papdi-chaat dahi-vada paneer-tikka pani-puri-6-pieces momos-vegetable-6-pc masala-peanuts aloo-bhujia marie-biscuits-branded-4-pc chana-jor-garam',
  Sweets:'kheer gajar-ka-halwa sooji-halwa besan-ladoo gulab-jamun jalebi seviyan-kheer kaju-barfi milk-cake peda motichoor-ladoo moong-dal-halwa rabri gajak kulfi',
  Drinks:'masala-chai-with-milk-sugar milk-toned-packaged-3-fat buttermilk-chaas lassi-sweet lassi-salted nimbu-pani-lemonade-sweetened tea-black-no-sugar green-tea coffee-black haldi-doodh shikanji coconut-water-raw-nariyal-pani jaljeera aam-panna',
  Sides:'curd-dahi-plain kachumber-salad raita boondi-raita cucumber-raita green-chutney-mint-coriander papad-roasted pickle-achar-mixed mango-pickle sprouts-salad lemon-pickle tamarind-chutney'}).map(([k,l])=> [k,l.split(' ')]));
const HOME_FOOD = ['North India','Pan-India'];
/* The same idea for a whole meal: what usually goes on the table at that time. */
const TABLE = [[/break|nasht|नाश्त|morning/i,['masala-chai-with-milk-sugar',...DAILY.Breakfast,'milk-toned-packaged-3-fat','banana','curd-dahi-plain']],[/snack|tea|evening|स्नैक|शाम/i,['masala-chai-with-milk-sugar',...DAILY.Snacks,'banana','apple']],[/./,'roti-chapati-whole-wheat rice-cooked-white dal-tadka-toor aloo-gobi curd-dahi-plain kachumber-salad rajma chana-masala-chole matar-paneer bhindi-masala moong-dal jeera-aloo palak-paneer egg-curry chicken-curry lauki-sabzi kadhi-pakora khichdi raita aloo-matar paratha-plain jeera-rice masoor-dal mixed-vegetable-curry baingan-bharta fish-curry mutton-curry papad-roasted buttermilk-chaas'.split(' ')]];
const tableFor = ()=>{ const m = sheet && sheet.type === 'add' && STATE.mealSlots.find(z=> z.id === sheet.meal); return TABLE.find(t=> t[0].test(m ? m.name : 'lunch'))[1]; };
/* What someone eats decides what is offered to them. Foods with no known type always stay, and a search finds everything. */
const MILKY = /milk|\bcurd\b|dahi|paneer|ghee|butter|lassi|raita|cheese|kheer|chaas|cream|khoa|yogh?urt|kulfi|honey|omelette|\begg/i;
const eats = (diet,name = '')=>{ const d = STATE.life.diet; return !d || d === 'n' || !diet || diet === 'v' && (d !== 'vegan' || !MILKY.test(name) || /(soy|soya|almond|coconut|oat|peanut) (milk|butter)/i.test(name)) || d === 'e' && diet === 'e'; };
function swaps(b,q){
  const bad = tagsOf(b), sort = bad.includes('sweetdrink') || bad.includes('alcohol') ? 'Drinks' : b.kind, v0 = fit(b,q), kinds = [sort].concat(STAND_IN[sort]||['Dals','Vegetables']), kcal = b.n.kcal*q, mine = foldAll(b.name.replace(/masala|curry|butter|fried|sweet|plain|cooked|raw/gi,' '));
  const out = []; FOODS.forEach(f=>{
    const at = kinds.indexOf(f.kind); if(at < 0 || f.src === 'l' || f.name === b.name || f.region === 'Packaged' || /\braw\b|flour|powder|dry\b|supplement/i.test(f.name) && !['Fruits','Nuts & seeds'].includes(f.kind) || f.kind === 'Fruits' && f.src === 'm') return;
    if(b.diet === 'v' && f.diet !== 'v' || b.diet === 'e' && f.diet === 'n' || !eats(f.diet,f.name)) return;
    const oily = ['Oils & fats','Nuts & seeds'].includes(f.kind); if(f.satFat >= 4 || f.addedSugar >= 5 || f.sodium > 700 || !oily && f.kcal > 60 && f.fat*9 > f.kcal*(f.kind === 'Meat, fish & egg' ? .65 : .5)) return;   // a swap should be a decent food for anyone
    const c = resolve({type:'db',id:f.id}), v = fit(c,1); if(LEVELS[v.level] > LEVELS.ask || v.level === 'okay' || v.reasons.some(z=> z.level === 'unknown' && !z.react)) return;
    if(f.kind === 'Drinks' !== (sort === 'Drinks') && sort === 'Drinks') return; const k = Math.max(20,f.kcal), ratio = Math.abs(Math.log(k/Math.max(20,kcal)));
    let p = 6-at*(sort === 'Sweets' || sort === 'Snacks' || sort === 'Packaged' ? .4 : 2.2)-ratio*(sort === 'Drinks' || sort === 'Sweets' ? .5 : 1.4)+Math.min(1.5,(f.fiber*2+f.protein)/k*12)+(f.region === b.sub ? .8 : 0)+(['Pan-India','Everyday drinks & basics','North India','South India'].includes(f.region) ? .7 : 0)+v.plus.length*.5; if(EVERYDAY.test(f.name)) p += 2.2; if(/avocado|kale|quinoa/i.test(f.name)) p -= 2; p -= Math.max(0,Math.log((b.n.protein*q+3)/(f.protein+3)))*(sort === 'Sweets' || sort === 'Drinks' ? 0 : 1.2); if(sort === 'Drinks' && f.kcal < 60) p += 2.5; if(mine.some(w=> w.length > 3 && f.ix.name.includes(w))) p += 3.2; if(f.kind === 'Breads' && bad.includes('gluten') && at === 0) p += .4;
    out.push({b:c,p}); });
  const top = [], heads = new Set(); out.sort((a,c)=> c.p-a.p).forEach(o=>{ const h = foldAll(o.b.name)[0]; if(top.length < 3 && !heads.has(h)){ heads.add(h); top.push(o.b); } });
  const worst = v0.reasons.find(z=> /(sodium|saturated fat|added sugar)/.test(z.text)), key = worst && (/sodium/.test(worst.text) ? 'sodium' : /saturated/.test(worst.text) ? 'satFat' : 'addedSugar');
  return top.map(c=>{ const bits = []; if(key){ const had = key === 'addedSugar' ? Math.max(b.n.addedSugar,b.n.sugar*(missOf(b).includes('addedSugar') ? 1 : 0))*q : b.n[key]*q, has = c.n[key]; if(had > has*1.3+1) bits.push(`${key === 'addedSugar' ? 'added sugar' : key === 'satFat' ? 'saturated fat' : 'sodium'} ${round1(has)} ${key === 'sodium' ? 'mg' : 'g'}, not ${round1(had)}`); } if(c.n.fiber > b.n.fiber*q+1.5) bits.push(`${round1(c.n.fiber)} g fibre`); if(c.n.protein > b.n.protein*q+3) bits.push(`${Math.round(c.n.protein)} g protein`); return {b:c,why:bits.slice(0,2).join(', ') || 'passes your food rules'}; });
}
const srcLink = k=> SOURCES[k][1] ? ` <a href="${SOURCES[k][1]}" target="_blank" rel="noopener">Source</a>` : '';
function fitHtml(b,q,s){
  const eaten = totals(date); if(s && s.edit){ const e = entryN(s.edit.e); NUTRIENT_KEYS.forEach(k=> eaten[k] = Math.max(0,eaten[k]-e[k])); }
  const v = fit(b,q,eaten); if(!v) return ''; const bad = LEVELS[v.level] >= LEVELS.limit, alt = bad && !(s && s.pickFor) ? swaps(b,q) : [], g = v.reasons.find(z=> z.c && GUIDES[GUIDE_FOR[z.c]||z.c]);
  return `<div class="card fit ${VERDICT[v.level][1]}"><h3>${VERDICT[v.level][0]}<span> for you</span></h3>${v.reasons.slice(0,4).map(z=> `<p>${z.c ? `<b>${esc(COND[z.c][1])}:</b> ` : ''}${esc(z.text)}${srcLink(z.s)}</p>`).join('')}${!v.reasons.length ? '<p>Nothing in it goes against your food rules at this amount.</p>' : ''}${v.plus.length ? `<p>In its favour: ${v.plus.join(', ')}.</p>` : ''}
    ${alt.length ? `<h4>Try instead</h4>${alt.map(a=> `<button class="alt" data-act="swap" data-id="${esc(a.b.ref.id)}">${mark(a.b.diet)}<span class="t"><b>${esc(a.b.name)}</b><i>${esc(a.why)}</i></span><span class="kc num">${nf(a.b.n.kcal)}</span></button>`).join('')}` : ''}
    ${STATE.condText.length ? `<p class="mute small">This doesn’t cover ${esc(STATE.condText.join(', '))}. Ask your doctor about that.</p>` : ''}${g ? `<button class="link" data-act="guide" data-k="${GUIDE_FOR[g.c]||g.c}">What to eat with this condition</button>` : ''}</div>`;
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
/* Every name a food goes by, for matching speech. The everyday list comes first, so "dal" means the usual one. */
let earMap = null; const HINDI = new Map(SAID.map(z=> [z.id,z.hi]));
function ear(){
  if(earMap) return earMap; earMap = new Map(); const key = t=> foldAll(t).filter(w=> !/^(ki|ka|ke|di|vali)$/.test(w)).join(' ');
  SAID.forEach(z=> [...z.al,toLatin(z.hi)].forEach(a=>{ const k = key(a); if(FOOD_BY_ID.has(z.id) && !earMap.has(k)) earMap.set(k,z.id); }));
  FOODS.filter(f=> f.src !== 'l' && f.region !== 'Packaged' && f.kind !== 'Spices & aromatics').sort((a,b)=> (a.src === 'm')-(b.src === 'm')).forEach(f=> f.ix.alts.forEach(a=>{ const k = key(a); if(k.length > 2 && k.split(' ').length < 5 && !/^(rav|kuked|plain|vit|red|vite|blak|grin|bran|fres|dri|fried|boiled)$/.test(k) && !earMap.has(k)) earMap.set(k,f.id); })); return earMap;
}
const edits = (a,b)=>{ let p = Array.from({length:b.length+1},(_,i)=> i); for(let i = 1; i <= a.length; i++){ const r = [i]; for(let j = 1; j <= b.length; j++) r[j] = Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1] === b[j-1] ? 0 : 1)); p = r; } return p[b.length]; };
/* A word that isn't a known name: search every food, then try the closest-sounding name. It is always shown for checking before it's saved. */
function guessFood(w){
  const plain = w.join(' '), hit = (q,min)=>{ let top = null, best = min; FOODS.forEach(f=>{ if(f.src === 'l' || f.region === 'Packaged') return; const s = score(f.ix,q,q.join(' '),true)-(f.src === 'm' ? 2 : 0); if(s > best){ best = s; top = f.id; } }); return top; }, got = hit(w,5); if(got) return got;
  if(plain.length > 5){ let id = null, d = plain.length > 6 ? 2.5 : 1.5; ear().forEach((v,k)=>{ if(k[0] !== plain[0] || Math.abs(k.length-plain.length) > 2) return; const n = edits(k,plain); if(n < d){ d = n; id = v; } }); if(id) return id; }
  return w.length > 1 ? w.filter(x=> x.length > 3).map(x=> ear().get(x)).find(Boolean)||null : null;
}
const hear = t=> hearFood(t,ear(),foldWord,guessFood);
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
  return STATE.customFoods.filter(f=> !f.gone).map(f=>({type:'custom',id:f.id})).concat(STATE.customMeals.filter(m=> !m.gone).map(m=>({type:'meal',id:m.id}))).map(resolve).filter(Boolean);
}
const isGone = ref=>{ const x = ref.type === 'custom' ? STATE.customFoods.find(f=> f.id === ref.id) : ref.type === 'meal' ? STATE.customMeals.find(m=> m.id === ref.id) : null; return !!x && x.gone === true; };
const isFav = ref=> STATE.favs.some(x=> sameRef(x,ref));
const favourites = ()=> STATE.favs.filter(x=> !isGone(x)).map(resolve).filter(Boolean).sort((a,b)=> a.name.localeCompare(b.name));
function recent(limit){
  const seen = new Map();
  for(let i = 0; i < 60; i++){
    const d = STATE.diary[addDays(today(),-i)]; if(!d) continue;
    STATE.mealSlots.forEach(s=> { const had = new Set(); return (d[s.id]||[]).map(e=>{ if(!e.g || isGone({type:'meal',id:e.g.meal}) || !STATE.customMeals.some(m=> m.id === e.g.meal)) return e; if(had.has(e.g.id)) return null; had.add(e.g.id); return {ref:{type:'meal',id:e.g.meal},qty:1}; }).filter(Boolean).forEach(e=>{ if(isGone(e.ref)) return; const k = e.ref.type+e.ref.id, x = seen.get(k); if(x) x.n++; else seen.set(k,{ref:e.ref,qty:e.qty,u:e.u,n:1,i}); }); });
  }
  return [...seen.values()].sort((a,b)=> (b.n-b.i*.25)-(a.n-a.i*.25)).slice(0,limit).map(x=>{ const b = resolve(x.ref); return b && {...b,lastQty:x.qty,lastU:x.u}; }).filter(Boolean);
}
const RAW = 'Ingredients';
let dayFood = null; const everyday = id=> (dayFood = dayFood||new Set(Object.values(DAILY).flat().concat(TABLE.flatMap(t=> t[1])))).has(id);
function find(f){
  const typed = /[\u0900-\u097f]/.test(f.q) ? toLatin(f.q) : f.q, wantRaw = f.region === RAW, q = foldAll(typed), plain = words(typed).join(' '), said = typed === f.q ? null : ear().get(q.join(' ')); if(!q.length && f.q.trim()) return [];
  const packs = f.region ? [] : [...PACKS.values()].filter(x=> (!f.diet || x.diet === f.diet) && (q.length || eats(x.diet,x.name)) && (!f.kind || f.kind === 'Packaged')).map(x=>({x,ix:x.ix}));
  const ok = b=> (!f.diet || b.diet === f.diet) && (q.length || b.ref || eats(b.diet,b.name)) && (!f.kind || b.kind === f.kind || q.length && DISH_KINDS.includes(f.kind) && !wantRaw) && (!f.region || b.sub === f.region || b.region === f.region);
  if(f.kind === 'Favourites'){ const l = favourites().filter(b=> (!f.diet || b.diet === f.diet) && !(b.ref.type === 'meal' && sheet && sheet.recipe)).map(b=>({b,ix:indexOf(b.name,b.sub)})); return (q.length ? l.map(p=>({p,s:score(p.ix,q,plain,true)})).filter(x=> x.s > 0).sort((a,b)=> b.s-a.s).map(x=> x.p) : l).map(p=> p.b); }
  const noMeals = sheet && sheet.recipe;
  let pool = f.region || (f.kind && !/^My /.test(f.kind)) ? [] : myFoods().filter(b=> !(noMeals && b.ref.type === 'meal')).map(b=>({b,ix:indexOf(b.name,'')}));
  pool = pool.concat(f.kind === 'Packaged' ? [] : FOODS.map(x=>({f:x,ix:x.ix}))).filter(p=> ok(p.b || p.f)).concat(packs);
  const out = p=> p.b || resolve(p.x ? {type:'pack',id:p.x.code} : {type:'db',id:p.f.id});
  if(!q.length){
    if(f.region) return pool.filter(p=> !p.x).slice(0,1500).map(out);
    if(f.kind === 'Packaged') return pool.slice(0,1500).map(out);
    // Menus hold North Indian food, and what every Indian home eats, such as poha and idli. Everything else is a search, or a cuisine, away.
    const first = /^My /.test(f.kind) ? [] : f.kind ? DAILY[f.kind]||[] : tableFor(), had = new Set(first), lead = first.map(id=> FOOD_BY_ID.get(id)).filter(x=> x && (!f.diet || x.diet === f.diet) && eats(x.diet,x.name)).map(x=>({f:x}));
    return pool.filter(p=> p.b).concat(lead,pool.filter(p=> p.f && !had.has(p.f.id) && HOME_FOOD.includes(p.f.region))).slice(0,1500).map(out);
  }
  const loved = new Set(STATE.favs.map(x=> x.type+x.id));
  const run = fz=> pool.map(p=>{ let s = score(p.ix,q,plain,fz); if(s > 0){ if(p.b) s += 9; if(p.x) s -= 5; if(p.f && everyday(p.f.id)) s += s >= 6 ? 8 : 1; if(loved.has(p.b ? p.b.ref.type+p.b.ref.id : p.x ? 'pack'+p.x.code : 'db'+p.f.id)) s += 3; if(said && p.f && p.f.id === said) s += 12; if(p.f && p.f.region === 'Pan-India') s += .6; if(p.f && !wantRaw && p.f.region === RAW) s -= .8; if(p.f && !eats(p.f.diet,p.f.name)) s -= 1.5; if(f.kind && p.f && p.f.kind === f.kind) s += 1.5; } return {p,s}; }).filter(x=> x.s > 0).sort((a,b)=> b.s-a.s);
  let hits = run(false); const plainHits = hits.filter(h=> !h.p.x).length; if(plainHits < 3){ const had = new Set(hits.map(h=> h.p)), close = run(true).filter(x=> !had.has(x.p)); hits = plainHits ? hits.concat(close) : close.filter(x=> !x.p.x).concat(hits,close.filter(x=> x.p.x)); }
  return hits.map(x=> out(x.p));
}

/* ---------- View state ---------- */
let view = 'today', date = today(), lastToday = today();
const newFilter = ()=>({q:'',kind:'',region:'',diet:'',more:60});
let browse = newFilter();
let sheet = null;   // {type, ...} — what the bottom sheet is showing
let stack = [];     // sheets to return to
let chartPick = null;

/* ---------- Toast ---------- */
async function openPhoneFile(f){
  const s = sheet; if(!s || s.type !== 'hfile') return; s.stage = 'work'; s.msg = ''; drawSheet(true); let shown = 0;
  try{ const r = await readPhoneFile(f,addDays(today(),-729),n=>{ const p = Math.min(99,Math.floor(n*100)), e = $('hpct'); if(p > shown && e){ shown = p; e.textContent = `Reading your file… ${p}%`; } }); if(!Object.keys(r.days).length) throw Error('none'); s.r = r; s.stage = 'check'; }
  catch(e){ s.stage = 'pick'; s.msg = {kind:'That isn’t a health export. Choose the zip file your phone made.',empty:'That file is empty. Make the export again, then try once more.',none:'There’s nothing Thali can use from the last 2 years in that file.',old:'Your phone’s browser is too old to open this file. Update your phone and try again.'}[e.message] || 'That file couldn’t be read. Make the export again, then try once more.'; }
  if(sheet === s) drawSheet(true);
}
const activeCard = (d,b)=> d.active ? `<div class="card" style="margin-top:14px">${kv('Active energy',nf(d.active)+' kcal')}${kv('Added to your target',nf(b.health)+' kcal')}${b.moves+b.gym ? kv('Workouts you logged',nf(b.moves+b.gym)+' kcal') : ''}<p class="mute small">${STATE.goals.watch ? 'Calories come only from your watch. Workouts you log in Thali still save your sets and weights.' : 'If your watch or band already records your workouts, tick “I wear a smartwatch or smart band” in Activity, so their calories don’t count twice.'}</p></div>` : '';
/* The first number in what was typed or pasted: "8,123 steps", "8.123" and "8 123" are all 8123. */
const readSteps = t=>{ const m = /\d{1,3}(?:[,.\s\u00a0\u202f’]\d{2,3})+(?!\d)|\d+/.exec(String(t)); return m ? Math.min(100000,+m[0].replace(/\D/g,'')) : 0; };
function toast(msg, undo){
  const el = document.createElement('div'); el.className = 'toast';
  const t = document.createElement('span'); t.textContent = msg; el.append(t);
  if(undo){ const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = ()=>{ el.remove(); undo(); }; el.append(b); }
  el.at = Date.now(); $('toasts').replaceChildren(el);
  setTimeout(()=> el.remove(), undo ? 5000 : 3000);
}

/* A message about the last page doesn't follow to the next one. One with Undo stays. */
const oldToast = ()=> $('toasts').querySelectorAll('.toast').forEach(t=>{ if(!t.querySelector('button') && Date.now()-t.at > 600) t.remove(); });

/* ---------- Frame ---------- */
const TABS = [['workout','Workout','dumb'],['trends','Trends','trends'],['today','Today','today'],['foods','Foods','foods'],['health','Health','heart']];
function renderTabs(){
  const cur = view === 'nutrients' ? 'today' : view;
  $('tabs').innerHTML = TABS.filter(t=> !STATE.goals.simple || ['today','foods','health'].includes(t[0])).map(([id,label,ic])=> `<button data-act="go" data-v="${id}" class="${id === 'today' ? 'mid' : ''}" ${cur === id ? 'aria-current="page"' : ''}><span class="i">${ICON[id === 'trends' && hasCycle() ? 'drop' : ic]}</span>${id === 'trends' && (womenTab() || isMan() && 'Wellness') || label}${id === 'health' && (newer || unread() || dueTests().length || urgentTests().length) ? `<em class="dot" aria-label="${urgentTests().length ? 'a result needs a doctor' : newer ? 'update available' : unread() ? 'what’s new' : 'retest due'}"></em>` : ''}</button>`).join('');
}
function render(enter){
  const el = $('view');
  el.innerHTML = {today:viewToday,foods:viewFoods,trends:viewTrends,me:viewMe,health:viewHealth,nutrients:viewNutrients,workout:viewWorkout}[view](); { const b = el.querySelector('.bar'); if(b) el.style.setProperty('--barh',b.offsetHeight-1+'px'); }
  el.classList.toggle('enter', !!enter);
  if(enter) window.scrollTo(0,0);
  renderTabs();
}
/* What the details suggested when Profile was opened, so Done can tell whether they changed. */
let meFrom = null, badAt = 0;
const go = (v,still)=>{ dropAsk(); const ask = view === 'me' && v !== 'me' ? newTargets() : null; if(v !== view && (v === 'nutrients' || v === 'me') && view !== 'nutrients' && view !== 'me') came = view; if(view === 'health' && v !== 'health' && healthTab === 'app') newsRead(); if(view !== 'health') healthTab = 'me'; if(v !== view){ wTab = 'now'; wAll = false; } if(v === 'me' && view !== 'me'){ const z = suggested(); meFrom = {sug:z && z.calorieGoal,goal:STATE.goals.calorieGoal}; } view = v; chartPick = null; render(!still); armBack(); if(ask) openSheet(ask); };
/* Details changed in Profile and the calorie target didn't follow: what to ask, once. */
function newTargets(){ const z = suggested(), g = STATE.goals, was = meFrom; meFrom = null; return z && was && !goalNote() && z.calorieGoal !== was.sug && g.calorieGoal === was.goal && z.calorieGoal !== g.calorieGoal && !STATE.locks.includes('calorieGoal') ? {type:'retarget',to:z.calorieGoal,now:g.calorieGoal,p:z.proteinGoal} : null; }
/* The phone's own back button or swipe closes what is open, then steps back a page, instead of leaving the app. */
let armed = false;
const armBack = ()=>{ if(!armed && (tour || sheet || view !== 'today')){ armed = true; try{ history.pushState({thali:1},''); }catch(e){} } };
const stepBack = ()=>{ if(tour) tourEnd(); else if(sheet) closeSheet(); else if(view === 'nutrients' || view === 'me') go(came,true); else if(view !== 'today') go('today',true); };
addEventListener('popstate',()=>{ armed = false; if(document.body.classList.contains('pinned')) return; stepBack(); armBack(); });
/* A profile's photo, or its first letter. The list keeps its own small copy so every profile can be shown at once. */
const faceOf = x=>{ const pic = x === here() ? STATE.profile.photo : x.pic; return pic ? `<img src="${pic}" alt="">` : esc(nameOf(x).trim().charAt(0).toUpperCase()); };
function keepFace(){ if((here().pic||'') !== STATE.profile.photo){ here().pic = STATE.profile.photo; saveProfiles(); } }
const faceBtn = ()=> `<button class="face on me" data-act="go" data-v="me" ${view === 'me' ? 'aria-current="page"' : ''} aria-label="${esc(nameOf(here()))}: profile and settings">${STATE.profile.photo || STATE.profile.name.trim() ? faceOf(here()) : ICON.me}</button>`;
/* Profile and Nutrients aren't in the bottom menu, so they carry a way back. */
let came = 'today';
const backBtn = ()=> `<button class="round back" data-act="back" aria-label="Back">${ICON.left}</button>`;
/* The tabs under a page's title. They stay in view while the page scrolls, on every page that has them. o: [key, label, extra]. */
const hTabs = (act,name,o,cur)=> `<div class="stick"><div class="seg htabs" role="group" aria-label="${name}">${o.map(([k,l,x])=> `<button data-act="${act}" data-tab="${k}" data-v="${k}" ${pressed(cur === k)}>${l}${x||''}</button>`).join('')}</div></div>`;
const barHtml = (title,sub,right='',left='')=> `<div class="bar">${left||(view === 'nutrients' || view === 'me' ? backBtn() : faceBtn())}<h1>${title}${sub ? `<span class="sub">${sub}</span>` : ''}</h1>${right}</div>`;
const calIcon = svg('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>');
const dateBar = (title,sub)=> barHtml(title || dayName(date), sub || (title ? dayName(date) : longDate(date)),
  `<button class="round" data-act="cal" aria-label="Open calendar">${calIcon}</button><button class="round" data-act="day" data-n="-1" aria-label="Previous day">${ICON.left}</button><button class="round" data-act="day" data-n="1" aria-label="Next day">${ICON.right}</button>`,
  '');

/* ---------- Today ---------- */
const MACROS = [['protein','Protein','proteinGoal'],['carbs','Carbs','carbGoal'],['fat','Fat','fatGoal'],['fiber','Fibre','fiberGoal']];
/* The day drawn as a thali: the rim is calories, each katori fills with one macro. */
function thali(t){
  const g = STATE.goals, all = budget(date), pct = all > 0 ? t.kcal/all : 0, left = Math.round(all-t.kcal);
  const R = 162, C = 2*Math.PI*R, over = left < 0, c = 172;
  const katoris = MACROS.map(([k,,goal],i)=>{
    const a = (-162+i*48)*Math.PI/180, x = c+98*Math.cos(a), y = c+98*Math.sin(a), p = g[goal] > 0 ? clamp(t[k]/g[goal],0,1) : 0;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="37" fill="url(#rimg)"/><circle r="32" fill="var(--steel-4)"/><circle class="fill" r="${(p ? 6+26*Math.sqrt(p)*.999 : 0).toFixed(1)}" fill="var(--${k})" opacity=".42"/><circle r="32" fill="none" stroke="var(--steel-3)" stroke-width="1"/></g>`; }).join('');
  return `<button class="thali" data-act="energy" aria-label="${over ? nf(-left)+' calories over' : nf(left)+' of '+nf(all)+' calories left'}. ${MACROS.map(([k,l,gk])=> `${l} ${gm(t[k])} of ${g[gk]} grams`).join(', ')}. Show the breakdown.">
  <svg viewBox="0 0 344 344" aria-hidden="true"><defs>
    <radialGradient id="plate" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="var(--steel-1)"/><stop offset=".72" stop-color="var(--steel-2)"/><stop offset="1" stop-color="var(--steel-3)"/></radialGradient>
    <linearGradient id="rimg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--steel-1)"/><stop offset=".55" stop-color="var(--steel-3)"/><stop offset="1" stop-color="var(--steel-1)"/></linearGradient></defs>
    <circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line)" stroke-width="13"/>
    ${pct > 0 ? `<circle class="rim" cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--${over ? 'chilli' : 'leaf'})" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(C*clamp(pct,.004,1)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>` : ''}
    <circle cx="${c}" cy="${c}" r="151" fill="url(#rimg)"/><circle cx="${c}" cy="${c}" r="146" fill="url(#plate)"/><circle cx="${c}" cy="${c}" r="139" fill="none" stroke="var(--steel-1)" stroke-opacity=".7" stroke-width="1.5"/>
    ${katoris}
    <text class="n num" x="${c}" y="240" text-anchor="middle">${nf(Math.abs(left))}</text><text class="l num" x="${c}" y="273" text-anchor="middle">${over ? 'kcal over' : 'kcal left'}</text></svg></button>`;
}
const macroSay = t=> MACROS.map(([k,l,gk])=> `${l} ${gm(t[k])} of ${nf(STATE.goals[gk])} grams`).join(', ');
const macroBars = (t,unit)=> MACROS.map(([k,l,gk])=>{ const goal = STATE.goals[gk]; return `<span class="mb" style="--c:var(--${k})"><b>${l}</b><span class="num">${gm(t[k])} / ${nf(goal)}${unit ? ' g' : ''}</span><span class="track"><i style="width:${goal > 0 ? clamp(t[k]/goal,0,1)*100 : 0}%"></i></span></span>`; }).join('');
const macroLine = t=> `<p class="mline num">${MACROS.map(([k,l])=> `<span style="--c:var(--${k})"><i></i>${l} ${gm(t[k])} g</span>`).join('')}</p>`;
/* ---------- Meal times ---------- */
const minutesOf = t=> { const [h,m] = t.split(':').map(Number); return h*60+m; }, minuteNow = ()=>{ const d = new Date(); return d.getHours()*60+d.getMinutes(); };
const clockText = t=>{ const [h,m] = t.split(':').map(Number); return `${h%12||12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
const span = n=> n >= 60 ? `${Math.floor(n/60)} h${n%60 ? ` ${n%60} m` : ''}` : `${n} m`;
const isEmpty = m=> !(STATE.diary[today()] && (STATE.diary[today()][m.id]||[]).length);
/* A meal is due from its time until two hours after, unless something is logged in it. */
const mealsDue = ()=> STATE.mealSlots.filter(m=>{ const late = m.time ? minuteNow()-minutesOf(m.time) : -1; return late >= 0 && late < 120 && isEmpty(m) && !hushed.has(today()+m.id); });
const hushed = new Set();
function mealNote(){ return date !== today() ? '' : mealsDue().map(m=> `<div class="note"><p><b>Time for ${esc(m.name)}.</b> Set for ${clockText(m.time)}, nothing logged yet.</p><button class="link tight" data-act="add" data-meal="${esc(m.id)}">Add food</button><button class="round" data-act="hush" data-meal="${esc(m.id)}" aria-label="Dismiss">${ICON.x}</button></div>`).join(''); }
function timeLine(m){ if(!m.time) return ''; const left = minutesOf(m.time)-minuteNow(); return `<i class="when num">${clockText(m.time)}${date === today() && isEmpty(m) && left > 0 ? `, in ${span(left)}` : ''}</i>`; }
/* Repeating events with an alert, at local time. The same meal always has the same id, so calendars that support it update the old one. */
function calendarFile(){
  const day_ = today().replace(/-/g,''), text = t=> String(t).replace(/[\\;,]/g,'\\$&').replace(/[\r\n]+/g,' '), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thali//Meal times//EN',...STATE.mealSlots.filter(m=> m.time).flatMap(m=> ['BEGIN:VEVENT',`UID:${PROFILES.cur}-${m.id}@thali`,`DTSTAMP:${stamp}`,`DTSTART:${day_}T${m.time.replace(':','')}00`,'DURATION:PT15M','RRULE:FREQ=DAILY',`SUMMARY:${text(m.name)}`,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${text(m.name)}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT']),'END:VCALENDAR',''].join('\r\n');
}
async function toCalendar(){
  if(!STATE.mealSlots.some(m=> m.time)){ toast('Set a time first'); return; }
  const file = new File([calendarFile()],'thali-meals.ics',{type:'text/calendar'});
  try{ if(navigator.canShare && navigator.canShare({files:[file]}) && /iPhone|iPad|Android/.test(navigator.userAgent)){ await navigator.share({files:[file]}); return; } }catch(e){ if(e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(()=> URL.revokeObjectURL(a.href),10000); toast('Open the file to add it to your calendar');
}

const folded = new Set();   // groups closed by hand; they start open
function entryRow(m,e,i){
  const b = resolve(e.ref); if(!b) return ''; const sm = e.ref.type === 'meal' && STATE.customMeals.find(x=> x.id === e.ref.id);
  return `<div class="row ${e.g ? 'sub' : ''}"><button data-act="entry" data-meal="${esc(m.id)}" data-i="${i}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${esc(qtyText(b,e.qty,e.u))}</i></span><span class="kc num">${nf(b.n.kcal*e.qty)}</span></button>${sm && sm.items.length > 1 ? `<button class="round fold" data-act="split" data-meal="${esc(m.id)}" data-i="${i}" aria-label="Show the foods in ${esc(b.name)}">${ICON.right}</button>` : ''}</div>`;
}
function entryRows(m,list){
  const done = new Set();
  return list.map((e,i)=>{ if(!e.g) return entryRow(m,e,i); if(done.has(e.g.id)) return ''; done.add(e.g.id);
    const all = list.map((x,j)=>[x,j]).filter(([x])=> x.g && x.g.id === e.g.id), shut = folded.has(e.g.id);
    return `<div class="row"><button data-act="fold" data-g="${esc(e.g.id)}" aria-expanded="${!shut}"><span class="fold">${ICON.right}</span><span class="t"><b>${esc(e.g.name)}</b><i>${all.length} food${all.length > 1 ? 's' : ''}</i></span><span class="kc num">${nf(sumEntries(all.map(x=> x[0])).kcal)}</span></button><button class="round" data-act="delgroup" data-meal="${esc(m.id)}" data-g="${esc(e.g.id)}" aria-label="Remove ${esc(e.g.name)}">${ICON.x}</button></div>${shut ? '' : all.map(([x,j])=> entryRow(m,x,j)).join('')}`; }).join('');
}
function mealCard(m){
  const list = day(date)[m.id], t = sumEntries(list);
  return `<section class="card meal"><div class="head"><button class="round chev" data-act="shut" data-meal="${esc(m.id)}" aria-expanded="${!m.shut}" aria-label="${m.shut ? 'Open' : 'Minimise'} ${esc(m.name)}">${ICON.right}</button><button class="mname" data-act="meal" data-meal="${esc(m.id)}" aria-label="${esc(m.name)}: rename, time and options"><span class="mt"><h3>${esc(m.name)}</h3>${timeLine(m)}</span>${ICON.more}</button>${list.length ? `<span class="num"><b>${nf(t.kcal)}</b> <span class="mute">kcal</span></span>` : ''}<button class="round" data-act="add" data-meal="${esc(m.id)}" aria-label="Add to ${esc(m.name)}">${ICON.plus}</button></div>${list.length ? macroLine(t) : ''}`
    + (m.shut ? '' : list.length ? entryRows(m,list) : usualRow(m)) + `</section>`;
}
const activityRows = ()=> day(date).workouts.map((w,i)=> `<div class="row"><button data-act="wedit" data-i="${i}" aria-label="Edit ${esc(w.name)}"><span class="t"><b>${esc(w.name)}</b>${w.duration ? `<i>${w.duration} minutes</i>` : ''}</span><span class="kc num">${w.kcal && !burn(date).watch ? nf(w.kcal) : ''}</span></button><button class="round" data-act="delworkout" data-i="${i}" aria-label="Remove ${esc(w.name)}">${ICON.x}</button></div>`).join('');
function activityCard(){
  const d = day(date), b = burn(date), s = d.session, rows = [];
  if(s) rows.push(`<div class="row"><button data-act="go" data-v="workout"><span class="t"><b>${esc(s.name)}</b><i>${doneSets(s)} of ${allSets(s.ex)} sets done</i></span><span class="kc num">${b.watch ? '' : nf(b.gym)}</span></button></div>`);
  rows.push(activityRows());
  if(android()) rows.push(`<div class="row"><button data-act="stepsheet"><span class="t"><b>${STATE.goals.watch ? 'Watch data' : 'Steps'}</b><i>${d.steps ? `${nf(d.steps)} steps` : STATE.goals.watch ? 'From Google Health, by screenshot' : 'Paste or type them from Google Health'}</i></span>${d.steps || d.active ? `<span class="kc num">${nf(b.health)}</span>` : `<span class="mute">${ICON.right}</span>`}</button></div>`);
  else rows.push(`<div class="row"><button data-act="health"><span class="t"><b>Health data</b><i>${d.active ? 'Active energy' : 'From Apple Health, a watch or band'}</i></span>${d.active ? `<span class="kc num">${nf(b.health)}</span>` : `<span class="mute">${ICON.right}</span>`}</button></div>`);
  return `<section class="card meal"><div class="head"><h3>Activity</h3><span class="num"><b>${nf(b.total)}</b> <span class="mute">kcal added</span></span><button class="round" data-act="workout" aria-label="Add activity">${ICON.plus}</button></div>${rows.join('')}<div class="row"><button class="incl" style="margin:0" data-act="watch" ${pressed(STATE.goals.watch)}><span class="box">${ICON.check}</span><span><b style="display:block;font-weight:600">I wear a smartwatch or smart band</b><span class="mute small">${STATE.goals.watch ? b.watch ? 'Calories come only from your watch.' : 'No watch data for this day yet, so Thali estimates your workouts.' : 'Then workout calories come only from your watch.'}</span></span></button></div></section>`;
}
const waterIn = (w,goal)=> `<h3>Water</h3><span class="mute num">${nf(w)} / ${nf(goal)} ml</span><span class="track"><i style="width:${goal > 0 ? clamp(w/goal,0,1)*100 : 0}%;background:var(--water)"></i></span>`;
function waterCard(){
  const w = day(date).water, goal = STATE.goals.waterGoalMl;
  return `<section class="card water"><button class="wtext" data-act="watersheet" aria-label="Water: ${w} of ${goal} millilitres. Add another amount.">${waterIn(w,goal)}</button><button class="round" data-act="water" data-n="-${GLASS}" ${w ? '' : 'disabled'} aria-label="Remove a glass">${ICON.minus}</button><button class="round" data-act="water" data-n="${GLASS}" aria-label="Add a glass, ${GLASS} ml">${ICON.plus}</button></section>`;
}
/* A light tap you can feel. Android vibrates; an iPhone has no such call for web apps, but gives a tick when a switch is flipped,
   so a switch nobody sees is flipped. Where neither works, nothing happens. */
let ticker = null;
function buzz(){
  try{ if(navigator.vibrate){ navigator.vibrate(12); return; } if(!/iPhone/.test(navigator.userAgent)) return;
    if(!ticker){ ticker = document.createElement('label'); ticker.setAttribute('aria-hidden','true'); ticker.style.display = 'none'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch',''); ticker.append(i); document.head.append(ticker); }
    ticker.click(); }catch(e){}
}
/* Only the number and the bar are redrawn. The buttons stay where they are, because a phone can drop a tap if its button is replaced under the finger. */
function drawWater(n){
  const c = document.querySelector('#view .water'); if(!c || document.querySelector('.first')){ render(); return; }
  const w = day(date).water, goal = STATE.goals.waterGoalMl, t = c.querySelector('.wtext'); t.innerHTML = waterIn(w,goal); t.setAttribute('aria-label',`Water: ${w} of ${goal} millilitres. Add another amount.`); c.querySelector('[data-n^="-"]').disabled = !w;
  const b = c.querySelector(n > 0 ? '[data-n]:not([data-n^="-"])' : '[data-n^="-"]'); if(b.animate) b.animate([{transform:'scale(.86)'},{transform:'none'}],{duration:160,easing:'ease-out'});
}
const hrs = ms=>{ const m = Math.max(0,Math.floor(ms/6e4)); return `${Math.floor(m/60)} h ${pad(m%60)} m`; };
function moreCard(){
  const d = day(date), last = [...STATE.metrics].filter(m=> m.date === date), row = (act,title,sub)=> `<div class="row"><button data-act="${act}"><span class="t"><b>${title}</b><i>${sub}</i></span><span class="mute">${ICON.right}</span></button></div>`;
  const mrow = (k,goal)=>{ const act = k === 'steps' && android() ? 'stepsheet' : 'metric'; const v = (last.find(m=> m.k === k)||{}).v, u = k === 'sleep' ? ' hours' : ''; return `<div class="row"><button data-act="${act}" data-k="${k}"><span class="t"><b>${METRICS[k][0]}</b><i>${v != null ? `${k === 'steps' ? nf(v) : r1(v)} of ${nf(goal) === String(goal) || k === 'steps' ? nf(goal) : goal}${u}` : `Not logged. Target ${k === 'steps' ? nf(goal) : goal}${u}`}</i>${v != null && goal ? `<span class="track" style="display:block"><i style="width:${clamp(v/goal,0,1)*100}%"></i></span>` : ''}</span><span class="mute">${ICON.right}</span></button></div>`; };
  return `<section class="card meal"><div class="head" style="min-height:46px"><h3>More</h3></div>${hasDiet() ? row('eatnow','What can I eat now?','Ideas that fit what’s left today') : ''}${row('vitals','Sugar and BP log',(x=> x ? `${vitalText(x)}, ${shortDate(x.d)}` : 'Morning and evening, before and after food')([...STATE.vitals].sort((a,b)=> a.d < b.d ? 1 : a.d > b.d ? -1 : 0)[0]))}${row('rems','Tablets and check-ups',STATE.rems.length ? `${STATE.rems.length} set` : 'Reminders you can tick off')}${row('fast','Fasting',d.fasted ? fastText(d.fasted) : 'Hours without food')}${android() ? '' : mrow('steps',STATE.goals.stepsGoal)}${mrow('sleep',STATE.goals.sleepGoal)}${row('metrics','Body measurements',last.length ? `${last.length} logged this day` : 'Waist, body fat, glucose and more')}</section>`;
}
const pastDays = ()=> Object.keys(STATE.diary).filter(k=> k < date && k >= addDays(date,-60) && logged(k)).sort().reverse().slice(0,14);
function viewToday(){
  if(STATE.goals.simple) return simpleToday();
  const t = totals(date), g = STATE.goals, name = STATE.profile.name.trim(), sp = spent(date);
  return dateBar('', date === today() ? midDate(date) : '') + installNote() + lowNote() + firstWeek() + burnNote() + dueNote() + mealNote() + `<section class="card plate">${thali(t)}<button class="mbs" data-act="go" data-v="nutrients" aria-label="Calories consumed: ${nf(t.kcal)} of ${nf(budget(date))}, ${macroSay(t)}. Show all nutrients."><span class="mb" style="--c:var(--leaf)"><b class="cc">Calories consumed</b><span class="num">${nf(t.kcal)} / ${nf(budget(date))}</span><span class="track"><i style="width:${budget(date) > 0 ? clamp(t.kcal/budget(date),0,1)*100 : 0}%"></i></span></span>${macroBars(t,true)}</button></section>` + `
  <div class="btns trio"><button class="btn main" data-act="add">${ICON.plus} Add food</button><button class="btn" data-act="speak">${ICON.mic} Speak</button><button class="btn" data-act="go" data-v="nutrients">Nutrients</button></div>
  <div class="facts">${date === today() ? goalLine() : ''}${sp ? `<button data-act="energy">Body uses <b class="num">${nf(sp.total)} kcal</b></button>` : ''}</div>`
  + waterCard() + cycleRow() + tabletCard() + activityCard() + STATE.mealSlots.map(mealCard).join('')
  + `<div class="btns" style="margin-top:12px"><button class="btn" style="background:none;color:var(--leaf)" data-act="slotnew">${ICON.plus} Add a meal</button>${!logged(date) && logged(addDays(date,-1)) ? `<button class="btn" style="background:none;color:var(--leaf)" data-act="copyday">Copy yesterday</button>` : ''}</div>` + (pastDays().length ? `<button class="btn wide" style="background:none;color:var(--leaf);margin-top:4px" data-act="repeat">Repeat another day</button>` : '') + moreCard();
}
/* For someone new: one small step at a time, ticked off by what they actually do. */
const FIRST = [['Add what you ate today','Even one food is a good start.','add',()=> Object.keys(STATE.diary).some(logged)],['Learn what calories mean','A one-minute read.','explain','calories'],['Tap + on Water after a glass','Do it once and it’s a habit.','water',()=> Object.values(STATE.diary).some(d=> d.water > 0)],['Learn what protein does','And which everyday foods have it.','explain','protein'],['Take a 10 minute walk','Then add it with the button.','workout',()=> Object.values(STATE.diary).some(d=> d.session || (d.workouts||[]).length || d.steps)],['Log food on three days','You’ll start to see a pattern.','add',()=> Object.keys(STATE.diary).filter(logged).length >= 3],['Weigh yourself a second time','Once a week is enough.','weigh',()=> STATE.weightLog.length >= 2]];
function firstWeek(){
  if(STATE.life.exp !== 'b' || STATE.seen.fwoff || date !== today()) return ''; const done = FIRST.map(x=> typeof x[3] === 'function' ? x[3]() : !!STATE.seen['fw'+x[3]]), n = done.filter(Boolean).length, i = done.indexOf(false); if(i < 0) return ''; const x = FIRST[i];
  return `<section class="card first"><div class="head"><h2>Your first week</h2><button class="round" data-act="fwoff" aria-label="Hide your first week">${ICON.x}</button></div><span class="track"><i style="width:${Math.round(n/FIRST.length*100)}%"></i></span><p style="margin-top:12px"><b>${x[0]}</b></p><p class="mute">${x[1]}</p><button class="btn wide" style="margin-top:12px" data-act="${x[2]}" ${x[2] === 'explain' ? `data-k="${x[3]}"` : x[2] === 'water' ? `data-n="${GLASS}"` : ''}>${{add:'Add food',explain:'Read it',water:'Add a glass',workout:'Add activity',weigh:'Log weight'}[x[2]]}</button><p class="mute small" style="margin-top:10px">${n} of ${FIRST.length} done</p></section>`;
}
/* The meal someone usually has in this slot, or the last one, so an ordinary day takes one tap. */
function usualMeal(id){
  const seen = new Map(); for(let i = 1; i <= 30; i++){ const l = cleanItems((STATE.diary[addDays(date,-i)]||{})[id]); if(!l.length || l.some(e=> isGone(e.ref) || !resolve(e.ref))) continue; const k = l.map(e=> e.ref.type+e.ref.id).sort().join('|'), x = seen.get(k); if(x) x.n++; else seen.set(k,{l,n:1,i}); }
  const best = [...seen.values()].sort((a,b)=> b.n-a.n || a.i-b.i)[0]; return best ? {...best,usual:best.n > 1} : null;
}
const foodNames = l=> l.map(e=> resolve(e.ref)).filter(Boolean).map(b=> `<span>${esc(b.name)}</span>`).join(', ');
function usualRow(m){ const u = usualMeal(m.id); return u ? `<div class="row usual"><button data-act="usual" data-meal="${esc(m.id)}"><span class="t"><b>${u.usual ? 'Your usual' : 'Same as last time'}</b><i>${foodNames(u.l)}</i></span><span class="kc num">${nf(sumEntries(u.l).kcal)}</span></button><button class="round add" data-act="usual" data-meal="${esc(m.id)}" aria-label="Add this meal again">${ICON.plus}</button></div>` : ''; }
/* People who set targets before workouts counted would otherwise have exercise added twice. */
function burnNote(){
  if(STATE.seen.burn || !STATE.profile.age || STATE.profile.activityLevel === 'sedentary') return '';
  return `<div class="note"><p><b>Workouts now add to your daily calories.</b> In Profile, set Activity to describe your day without workouts, so exercise isn't counted twice.</p><button class="round" data-act="seen" data-k="burn" aria-label="Dismiss">${ICON.x}</button></div>`;
}

/* ---------- Workout ---------- */
const routine = id=>{ if(/^prog:/.test(id)){ const d = STATE.prog && progDay(id.slice(5)); return d ? {id,...d} : undefined; } return STATE.routines.find(x=> x.id === id); };
/* A running program decides its own days. When it ends or is stopped, the usual weekly plan is back. */
const progDays = k=> Math.round((dateOf(k)-dateOf(STATE.prog.start))/864e5)-7*(STATE.prog.rep||[]).filter(r=> r <= k).length, progOn = k=>{ if(!STATE.prog) return false; const n = progDays(k); return n >= 0 && n < PROGS[STATE.prog.k].weeks*7; };
const FEELS = p=> ['joint','rehab'].includes(PROGS[p.k].g);
const progOpts = p=> p.k === 'pl' ? {...p.o,...(imp() ? {sq:kgToLb(p.o.sq),bp:kgToLb(p.o.bp),dl:kgToLb(p.o.dl),step:5} : {step:2.5})} : p.o;
function progWeekOf(p,w){ const d = progWeek(p.k,FEELS(p) ? feltWeek(p.k,w,p.fb) : w,progOpts(p)), out = {}; Object.keys(d).forEach(i=>{ const ex = d[i].ex.map(e=> e.at ? {...e,at:readW(e.at)} : e); if(ex.length) out[i] = {...d[i],ex}; }); return out; }
const progDay = k=> progOn(k) ? progWeekOf(STATE.prog,Math.floor(progDays(k)/7))[dateOf(k).getDay()] || null : null;
const planned = k=> progOn(k) ? progDay(k) ? 'prog:'+k : 'rest' : STATE.week[dateOf(k).getDay()];
const thisWeek = ()=> Array.from({length:7},(_,i)=> addDays(today(),i-(dateOf(today()).getDay()+6)%7));
const kgText = (e,l)=> e.kind === 'cardio' ? `${l.min||e.min} min${l.rpe ? `, effort ${l.rpe}` : ''}` : `${l.kg ? `${r1(showW(l.kg))} ${wUnit()} × ` : ''}${l.reps||'?'}${holds(e.name) ? ' sec' : l.kg ? '' : ' reps'}${l.rpe ? ` @ ${l.rpe}` : ''}`;
/* The same set several times in a row reads as "85 kg × 10 @ 8, 4 times". */
function runs(list){ const out = []; list.forEach(t=>{ const l = out[out.length-1]; if(l && l.t === t) l.n++; else out.push({t,n:1}); }); return out.map(x=> x.n > 1 ? `${x.t}${out.length > 1 ? ` (${x.n} times)` : `, ${x.n} times`}` : x.t).join(', '); }
/* The sets from the last time this exercise was done. */
function lastSets(name,before){ const f = name.toLowerCase(); for(let i = 1; i < 200; i++){ const k = addDays(before,-i), s = STATE.diary[k] && STATE.diary[k].session, e = s && s.ex.find(x=> x.name.toLowerCase() === f && (x.log && x.log.some(Boolean) || x.kg)); if(e) return {date:k,log:e.log && e.log.some(Boolean) ? e.log.filter(Boolean) : [{kg:e.kg,reps:e.reps,rpe:null}]}; } return null; }
/* Every session of one exercise, newest first, in the unit being shown. */
const liftDays = ()=> Object.keys(STATE.diary).filter(k=> STATE.diary[k].session).sort().reverse();
function liftLog(name,before){
  const f = name.toLowerCase(); return liftDays().filter(k=> !before || k < before).flatMap(k=>{ const s = STATE.diary[k].session, log = s.ex.filter(x=> x.name.toLowerCase() === f && x.kind !== 'cardio').flatMap(e=> (e.log||[]).filter((l,j)=> l && l.reps && e.done[j])).map(l=>({kg:l.kg ? r1(showW(l.kg)) : null,reps:l.reps,rpe:l.rpe})); return log.length ? [{date:k,log,body:showW(s.kg)}] : []; });
}
const bodyPart = (name,body)=>{ const o = ownWeight(name); return o > .6 ? o*body : 0; };
/* One number for a session: the estimated single-rep best, or the most reps when no weight is used. */
const scoreOf = (name,s,weighted)=>{ const v = s.log.map(l=> weighted ? oneRep(l.kg,l.reps,bodyPart(name,s.body)) : l.kg ? null : l.reps).filter(Boolean); return v.length ? Math.max(...v) : null; };
function lifts(){
  const seen = new Map(); liftDays().forEach(k=> STATE.diary[k].session.ex.forEach(e=>{ const f = e.name.toLowerCase(); if(e.kind !== 'cardio' && !seen.has(f) && (e.log||[]).some((l,j)=> l && l.reps && e.done[j])) seen.set(f,{e,date:k}); }));
  return [...seen.values()].map(({e,date})=>{ const log = liftLog(e.name), weighted = log.some(s=> s.log.some(l=> oneRep(l.kg,l.reps))), pts = log.map(s=>({date:s.date,v:scoreOf(e.name,s,weighted)})).filter(x=> x.v).reverse(); return {e,date,log,weighted,pts}; }).filter(x=> x.pts.length);
}
const stepFor = e=> perHand(e.name) ? imp() ? 5 : 2 : legLift(e.name) ? imp() ? 10 : 5 : imp() ? 5 : 2.5;
const advice = e=> easyOn(date) && !e.at ? (l=> l && !timed(e.name) ? {kg:l.kg ? Math.round(r1(showW(l.kg))*.9*2)/2 : null,reps:l.kg ? l.reps : Math.max(1,Math.round(l.reps*.7)),why:'Easy week: lighter than last time. Stop well before it gets hard.'} : null)((liftLog(e.name,date)[0]||{log:[]}).log.find(l=> l && l.reps)) : e.at ? {how:'plan',kg:r1(showW(e.at)),reps:e.lo,lo:e.lo,hi:e.hi,why:'Set by your program for this week.'} : nextLift(e,liftLog(e.name,date).slice(0,4),stepFor(e));
const goText = n=> `${n.kg ? `${r1(n.kg)} ${wUnit()} × ` : ''}${n.reps}${n.kg ? '' : ' reps'}`;
/* Sets for each muscle. Sets marked as light (effort 5 or less) don't count. */
function muscleSets(exs){ const m = Object.fromEntries(MUSCLES.map(x=> [x,0])), odd = new Set(); exs.forEach(({e,n})=>{ const w = works(e); if(!w){ odd.add(e.name); return; } Object.keys(w).forEach(x=> m[x] += w[x]*n); }); return {m,odd:[...odd]}; }
const doneWeek = ()=> muscleSets(Array.from({length:7},(_,i)=> addDays(today(),-i)).flatMap(k=>{ const s = STATE.diary[k] && STATE.diary[k].session; return s ? s.ex.map(e=>({e,n:e.done.filter((d,j)=> d && !(e.log && e.log[j] && e.log[j].rpe && e.log[j].rpe < 6)).length})).filter(x=> x.n) : []; }));
const planWeek = ()=> muscleSets(thisWeek().map(planned).flatMap(id=>{ const r = routine(id); return r ? r.ex.map(e=>({e,n:e.sets})) : []; }));
/* Minutes that raise the heart rate. Hard ones count double, stretching and weights don't count. */
const briskMins = ks=> ks.reduce((n,k)=>{ const d = STATE.diary[k]; if(!d) return n; return n+(d.workouts||[]).reduce((x,w)=>{ const mv = MOVES.find(z=> z[0] === w.name); return x+(mv && (mv[1] < 3 || /weight|bodyweight|surya/i.test(mv[0])) ? 0 : (w.duration||0)*(mv && mv[1] >= 6 ? 2 : 1)); },0)+(d.session ? d.session.ex.filter(e=> e.kind === 'cardio' && e.done[0] && cardioMet(e.name) >= 3).reduce((x,e)=> x+(e.log && e.log[0] && e.log[0].min || e.min||0)*(e.log && e.log[0] && e.log[0].rpe >= 7 ? 2 : 1),0) : 0); },0);
/* How a typed workout was read, line by line, so a misread one is seen before saving. */
const rtSum = ex=> `<p>${planText(ex)}</p><div class="card" style="margin-top:8px;padding:4px 16px">${ex.map(exLine).join('')}</div>`;
const planText = ex=> `${ex.length} exercise${ex.length === 1 ? '' : 's'}, ${allSets(ex)} sets, about ${nf(planKcal(ex))} kcal`;
function weekStrip(){
  const back = (dateOf(date).getDay()+6)%7, mon = addDays(date,-back);
  return `<div class="week">${Array.from({length:7},(_,i)=>{ const k = addDays(mon,i), p = planned(k), rt = routine(p); return `<button data-act="setday" data-d="${k}" ${k === date ? 'aria-current="date"' : ''} aria-label="${longDate(k)}${rt ? ', '+esc(rt.name) : p === 'rest' ? ', rest' : ''}${trained(k) ? ', trained' : ''}"><span>${WEEKDAYS[dateOf(k).getDay()].slice(0,3)}</span><b class="num">${dateOf(k).getDate()}</b><i class="${trained(k) ? 'on' : rt ? 'plan' : ''}"></i></button>`; }).join('')}</div>`;
}
/* A workout that was finished, whether or not every set was done. What wasn't done isn't counted, and can be picked up again. */
function finishedCard(s,done,k,vol){
  const did = s.ex.filter(e=> e.done.some(Boolean)), left = s.ex.filter(e=> !e.done.every(Boolean)).length;
  return `<section class="card"><div class="head"><h2>${esc(s.name)}</h2><span class="donetag">${ICON.check} Finished</span></div><div class="big num" style="margin-top:12px">${nf(k)}<small>kcal, ${done} ${done === 1 ? 'set' : 'sets'}</small></div>${vol ? `<p class="mute num" style="margin-top:6px">${nf(showW(vol))} ${wUnit()} lifted in total</p>` : ''}<div style="margin-top:8px">${did.map(e=> kv(esc(e.name),e.kind === 'cardio' ? `${e.log && e.log[0] && e.log[0].min || e.min} min` : `${e.done.filter(Boolean).length} of ${e.sets} sets`)).join('')}</div><div class="btns" style="margin-top:12px">${left ? '<button class="btn" data-act="scontinue">Continue</button>' : ''}<button class="btn" data-act="sedit">Edit</button><button class="btn" data-act="schange">Do another</button></div></section>`;
}
function sessionCard(s){
  const done = doneSets(s), all = allSets(s.ex), k = sessionKcal(s), full = s.ex.reduce((n,e)=> n+e.done.reduce((m,d,j)=> m+setKcal(e,s.kg,d && e.log && e.log[j]),0),0), vol = volume(s);
  if(s.fin) return finishedCard(s,done,k,vol);
  return `<section class="card" style="padding-bottom:6px"><div class="head"><h2>${esc(s.name)}</h2>${done === all ? `<span class="donetag">${ICON.check} Done</span>` : ''}</div>
    <div class="big num" style="margin-top:12px">${nf(k)}<small>of ${nf(full)} kcal, ${done} of ${all} sets</small></div>${vol ? `<p class="mute num" style="margin-top:6px">${nf(showW(vol))} ${wUnit()} lifted in total</p>` : ''}<div class="track"><i style="width:${all ? done/all*100 : 0}%"></i></div>${restHtml()}
    <div style="margin:14px -16px 0">${s.ex.map((e,i)=>{ const all = e.done.every(Boolean), logs = (e.log||[]).filter((l,j)=> l && e.done[j]), prev = !logs.length && lastSets(e.name,date), next = (prev || e.at && !logs.length) && advice(e), k = exKcal(e,s.kg);
      return `<div class="ex ${all ? 'all' : ''}"><div class="exh"><button class="exname" data-act="exnext" data-i="${i}"><b>${esc(e.name)}</b>${partner(s.ex,i) >= 0 ? '<i class="ssl">Superset</i>' : ''}<i>${logs.length ? `<span class="lift num">${logs.map(l=> kgText(e,l)).join(', ')}</span>` : prev ? `Last time ${runs(prev.log.map(l=> kgText(e,l)))}${next ? `<span class="next num">Aim for ${goText(next)}</span>` : ''}` : e.kind === 'cardio' ? `${e.min} minutes` : `${e.sets} set${e.sets > 1 ? 's' : ''}${e.lo ? `, ${e.lo}${e.hi > e.lo ? `–${e.hi}` : ''} rep${e.hi > 1 ? 's' : ''}` : ''}${next ? `<span class="next num">Aim for ${goText(next)}</span>` : ''}`}${k ? `, ${nf(k)} kcal` : ''}</i></button><button class="exed" data-act="exedit" data-i="${i}" aria-label="Edit ${esc(e.name)}">${ICON.edit}</button>${watch(e.name)}<button class="tick ${all ? 'on' : ''}" data-act="exall" data-i="${i}" ${pressed(all)} aria-label="${esc(e.name)}${all ? ': clear' : ': log next set'}">${ICON.check}</button></div>
      ${e.sets > 1 ? `<div class="sets">${e.done.map((d,j)=> `<button class="${d ? 'on' : ''}" data-act="set" data-i="${i}" data-j="${j}" ${pressed(d)} aria-label="Set ${j+1}">${d ? ICON.check : j+1}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div></section>
    <button class="btn wide" style="margin-top:12px;background:var(--card)" data-act="sadd">${ICON.plus} Add your own exercise</button>
    <button class="btn main wide" style="margin-top:10px" data-act="sfinish">${ICON.check} Workout finished</button><div class="btns" style="margin-top:10px"><button class="btn" style="background:var(--card)" data-act="schange">Change workout</button><button class="btn" style="background:var(--card)" data-act="sreset" ${done ? '' : 'disabled'}>Reset</button></div>`;
}
const tiredNote = s=>{ const z = metric('sleep').find(m=> m.date === date); return z && z.v < 6 && !(s && doneSets(s)) ? `<div class="note"><p><b>Short night: ${r1(z.v)} hours.</b> It’s fine to train, but do a set less of each exercise and stop well before failure. If you feel ill or dizzy, rest.</p></div>` : ''; };
/* ---------- Rest timer ---------- */
let rest = null, bell = null;
const restLeft = ()=> rest ? Math.ceil((rest.end-Date.now())/1000) : 0, clock = n=> `${Math.floor(n/60)}:${pad(n%60)}`;
const restHtml = ()=> rest && restLeft() > 0 && date === today() ? `<div class="rest" data-rest><b class="num" role="timer">${clock(restLeft())}</b><span>rest</span><button class="btn" data-act="restby" data-n="-15" aria-label="15 seconds less">−15</button><button class="btn" data-act="restby" data-n="15" aria-label="15 seconds more">+15</button><button class="round" data-act="restend" aria-label="Skip rest">${ICON.x}</button></div>` : '';
function restStart(kind){ const s = day(date).session; if(kind === 'cardio' || date !== today() || s && doneSets(s) >= allSets(s.ex)){ rest = null; document.querySelectorAll('[data-rest]').forEach(x=> x.remove()); return; } rest = {end:Date.now()+STATE.rest[kind]*1000,kind};
  try{ bell = bell || new (window.AudioContext||window.webkitAudioContext)(); if(bell.state === 'suspended') bell.resume().catch(()=>{}); }catch(e){ bell = null; } }   // sound needs a tap first, and saving a set is one
function restDone(){ rest = null; if(navigator.vibrate) navigator.vibrate([200,100,200]); try{ if(bell && bell.state === 'running') [0,.25].forEach(t=>{ const o = bell.createOscillator(), g = bell.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25,bell.currentTime+t); g.gain.exponentialRampToValueAtTime(.001,bell.currentTime+t+.2); o.connect(g).connect(bell.destination); o.start(bell.currentTime+t); o.stop(bell.currentTime+t+.2); }); }catch(e){} document.querySelectorAll('[data-rest]').forEach(e=> e.remove()); toast('Rest over. Next set.'); }
const restDraw = ()=> document.querySelectorAll('[data-rest] b').forEach(b=> b.textContent = clock(Math.max(0,restLeft())));

const muscleCard = ()=>{ const a = doneWeek(), b = planWeek(), any = MUSCLES.some(x=> a.m[x] || b.m[x]); if(!any) return ''; const n = v=> r1(v); return `<section class="card"><div class="head"><h2>Sets for each muscle</h2><span class="mute">Last 7 days</span></div><p class="mute small" style="margin-top:6px">Most people build muscle well on 10 to 20 hard sets a week.</p>${MUSCLES.map(x=>{ const v = a.m[x], w = b.m[x]; return `<div class="nut mus"><div><span>${x === 'Back' && STATE.goals.lang === 'hi' ? 'पीठ' : x}</span><span class="num">${n(v)}${w ? ` of ${n(w)} planned` : v === 1 ? ' set' : ' sets'}</span></div><div class="track"><i class="${v >= 10 ? '' : 'part'}" style="width:${clamp(v/20,0,1)*100}%"></i><em></em></div></div>`; }).join('')}<p class="mute small" style="margin-top:10px">The line marks 10 sets. Helping muscles count as half, and sets at effort 5 or less aren’t counted.${a.odd.concat(b.odd).length ? ` Not recognised: ${esc([...new Set(a.odd.concat(b.odd))].slice(0,5).join(', '))}.` : ''} Sources: ${trainSrc('volume')}; ${trainSrc('volume2')}.</p></section>`; };
const trainSrc = k=> `<a href="${TRAIN_SOURCES[k][1]}" target="_blank" rel="noopener">${esc(TRAIN_SOURCES[k][0])}</a>`;
/* A small line for a tile or a row: a pale trail with the latest point marked. */
function spark(v,w = 72,h = 26){ const p = v.filter(z=> z != null); if(p.length < 2) return ''; const lo = Math.min(...p), hi = Math.max(...p), y = z=> h-5-(hi > lo ? (z-lo)/(hi-lo) : .5)*(h-10), x = i=> 5+i*(w-10)/(p.length-1); return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${p.map((z,i)=> `${x(i).toFixed(1)},${y(z).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--steel-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(p.length-1)}" cy="${y(p[p.length-1]).toFixed(1)}" r="4" fill="var(--leaf)" stroke="var(--card)" stroke-width="2"/></svg>`; }
/* The last two weeks at a glance. Each tile compares this week with the one before. */
/* Weight with its line, for Workout. Tapping it opens every weigh-in. */
function weightCard(small){
  const l = weights().filter(z=> z.date >= addDays(today(),-90)), kg = latestKg(), d = l.length > 1 ? showW(l[l.length-1].kg)-showW(l[0].kg) : 0;
  return `<button class="card wcard" data-act="trend" data-k="wt"><span class="head"><b>Weight</b><span class="mute">${l.length > 1 ? 'Last 3 months' : ''}</span></span><span class="wnow"><b class="num">${kg != null ? r1(showW(kg)) : '—'}<small> ${wUnit()}</small></b><i>${l.length > 1 ? Math.abs(d) < .1 ? 'Holding steady' : `${d > 0 ? '+' : '−'}${r1(Math.abs(d))} ${wUnit()} since ${shortDate(l[0].date)}` : kg != null ? 'Weigh in again to see a trend' : 'Tap to log your weight'}</i></span>${l.length > 1 ? areaLine(l.map(z=>({x:dayNo(z.date),v:showW(z.kg)}))) : ''}</button>`;
}
function areaLine(p){
  const W = 320, H = 74, lo = Math.min(...p.map(z=> z.v)), hi = Math.max(...p.map(z=> z.v)), a = p[0].x, b = p[p.length-1].x, X = z=> 5+(b > a ? (z.x-a)/(b-a) : 0)*(W-10), Y = z=> 8+(hi > lo ? (hi-z.v)/(hi-lo) : .5)*(H-20), pts = p.map(z=> `${X(z).toFixed(1)},${Y(z).toFixed(1)}`).join(' '), e = p[p.length-1];
  return `<svg class="area" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polygon points="5,${H} ${pts} ${X(e).toFixed(1)},${H}" fill="var(--leaf)" opacity=".12"/><polyline points="${pts}" fill="none" stroke="var(--leaf)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(e).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="4.500" fill="var(--leaf)" stroke="var(--card)" stroke-width="2"/></svg>`;
}
/* Calories for the last seven days as bars, against the target. Today isn't over, so it only counts in the average when it's all there is. Tapping it opens the full page. */
function calCard(small){
  const days = Array.from({length:7},(_,i)=> addDays(today(),i-6)), v = days.map(d=> logged(d) ? totals(d).kcal : 0), full = v.slice(0,6).filter(Boolean), seen = full.length ? full : v.filter(Boolean), goal = STATE.goals.calorieGoal, avg = seen.length ? seen.reduce((x,y)=> x+y)/seen.length : null, W = 320, H = 96, top = Math.max(goal,...v)*1.06, Y = z=> H-20-(H-26)*z/top, bw = 26, st = W/7;
  return `<button class="card wcard" data-act="trend" data-k="cal"><span class="head"><b>Calories a day</b><span class="mute">Last 7 days</span></span><span class="wnow"><b class="num">${avg === null ? '—' : nf(avg)}<small> kcal</small></b><i>${avg === null ? 'Log food to see it' : `Target ${nf(goal)}`}</i></span>${avg === null ? '' : `<svg class="area" viewBox="0 0 ${W} ${H}" aria-hidden="true">${v.map((z,i)=> `${z ? `<rect x="${i*st+(st-bw)/2}" y="${Y(z).toFixed(1)}" width="${bw}" height="${(H-20-Y(z)).toFixed(1)}" rx="5" fill="var(--leaf)" ${i === 6 ? '' : 'opacity=".55"'}/>` : ''}<text x="${i*st+st/2}" y="${H-4}" text-anchor="middle">${dateOf(days[i]).toLocaleDateString(LOC(),{weekday:'short'})}</text>`).join('')}<line x1="0" x2="${W}" y1="${Y(goal).toFixed(1)}" y2="${Y(goal).toFixed(1)}" stroke="var(--ink-2)" stroke-width="1.300" stroke-dasharray="4 4"/></svg>`}</button>`;
}
function strengthCard(){
  const l = lifts(); if(!l.length) return '';
  return `<section class="card"><div class="head"><h2>Strength</h2><span class="mute">Best so far</span></div><div style="margin:8px -16px -8px">${l.slice(0,30).map(x=>{ const best = Math.max(...x.pts.map(p=> p.v)), first = x.pts[0].v, up = best-first; return `<div class="row"><button data-act="lift" data-name="${esc(x.e.name)}"><span class="t"><b>${esc(x.e.name)}</b><i>${x.pts.length > 1 ? up > .4 ? `Up ${r1(up)} ${x.weighted ? wUnit() : holds(x.e.name) ? 'sec' : up < 1.5 ? 'rep' : 'reps'} since ${shortDate(x.pts[0].date)}` : `${x.pts.length} sessions` : `First logged ${shortDate(x.date)}`}</i></span>${spark(x.pts.slice(-12).map(p=> p.v),60)}<span class="kc num">${r1(best)} <i>${x.weighted ? wUnit() : holds(x.e.name) ? 'sec' : 'reps'}</i></span></button></div>`; }).join('')}</div><p class="mute small" style="margin-top:16px">Weights are the most you could probably lift once, estimated from your sets of 12 reps or fewer.</p></section>`;
}
/* ---------- Programs ---------- */
/* A search, not one chosen clip: nobody here has checked a particular video. It opens outside the app and needs internet. */
const watchUrl = name=>{ const q = howTo(name); return q ? 'https://www.youtube.com/results?search_query='+encodeURIComponent(q+' proper form'+(STATE.goals.lang === 'hi' ? ' hindi' : '')) : ''; };
const watch = (name,words)=>{ const u = watchUrl(name); return u ? `<a class="${words ? 'link' : 'watch'}" href="${u}" target="_blank" rel="noopener" aria-label="Watch how to do ${esc(name)} on YouTube">${ICON.play}${words ? ' Watch how to do it' : ''}</a>` : ''; };
const exLine = e=> kv(`<span class="wn">${esc(e.name)}${watch(e.name)}${e.ss ? '<i class="ssl">Superset with the one above</i>' : ''}</span>`,e.kind === 'cardio' ? `${e.min} min` : `${e.sets}${e.lo ? ` × ${e.lo}${e.hi > e.lo ? `–${e.hi}` : ''}` : e.sets === 1 ? ' set' : ' sets'}${e.at ? `, ${r1(showW(e.at))} ${wUnit()}` : ''}`);
const dayCard = (d,i,k)=> `<div class="card"><h3 style="font-size:calc(17px*var(--fs))">${WEEKDAYS[i]}${k ? `, ${shortDate(k)}` : ''}: ${esc(d.name)}</h3>${d.ex.map(exLine).join('')}<p class="mute small" style="margin-top:8px">${esc(d.note)}</p></div>`;
const WEEKORDER = [1,2,3,4,5,6,0];
function progNote(){ const d = !(STATE.diary[date] && STATE.diary[date].session) && STATE.prog && progDay(date); return d ? `<div class="note"><p><b>Week ${Math.floor(progDays(date)/7)+1}: ${esc(d.name)}.</b> ${esc(d.note)}</p></div>` : ''; }
/* Once a week: how it felt decides what next week looks like. */
function feelCard(p,w,day){
  if(!FEELS(p)) return ''; const last = PROGS[p.k].weeks-1, ask = day >= 4 && w < last ? w : w > 0 && !(p.fb||{})[w-1] ? w-1 : day >= 4 ? null : null; if(ask === null) return ''; const rehab = PROGS[p.k].g === 'rehab', got = (p.fb||{})[ask], opts = rehab ? [['low','0–3'],['mid','4–5'],['high','6 or more']] : [['sore','Too sore'],['ok','About right'],['easy','Too easy']];
  const say = {sore:'Next week steps back, so your joints can settle.',ok:'Good. Next week adds a little.',easy:'Next week skips ahead one step.',low:'Good. You move on as planned.',mid:'You’ll repeat this step before moving on.',high:'Next week goes back to easier work. If it stays this sore, see a doctor or physiotherapist.'}[got]||'';
  return `<div class="feel"><p><b>${rehab ? 'Worst pain during exercise this week, out of 10?' : ask === w ? 'How did this week feel?' : 'How did last week feel?'}</b></p><div class="seg">${opts.map(([v,l])=> `<button data-act="feel" data-w="${ask}" data-v="${v}" ${pressed(got === v)}>${l}</button>`).join('')}</div>${say ? `<p class="mute small" style="margin-top:7px">${say}</p>` : ''}</div>`;
}
function progCard(){
  const p = STATE.prog; if(!p) return ''; const g = PROGS[p.k], n = progDays(today()), w = Math.floor(n/7), done = n >= g.weeks*7;
  if(n < 0) return `<section class="card"><h2 style="font-size:calc(19px*var(--fs))">${g.n}</h2><p style="margin-top:6px">Starts on ${longDate(p.start)}.</p><div class="btns" style="margin-top:12px"><button class="btn" data-act="progsee">See every week</button><button class="btn" data-act="progstop">Cancel</button></div></section>`;
  if(done) return `<section class="card"><h2 style="font-size:calc(19px*var(--fs))">You finished ${esc(g.n.charAt(0).toLowerCase()+g.n.slice(1))}</h2><p style="margin-top:6px">Take an easy week, then choose what’s next.</p><div class="btns" style="margin-top:12px"><button class="btn" data-act="progstop">Close it</button>${g.next && !(g.next === 'r42' && minor()) ? `<button class="btn main" data-act="progopen" data-k="${g.next}">Next: ${PROGS[g.next].n}</button>` : ''}</div></section>`;
  const mon = thisMonday(), again = (p.rep||[]).includes(nextMonday()), d = progWeekOf(p,w), ticked = j=>{ const x = STATE.diary[addDays(mon,j)], z = x && x.session; return !!z && /^prog:/.test(z.rid) && doneSets(z) > 0; }, hit = WEEKORDER.filter((i,j)=> d[i] && ticked(j)).length, tot = WEEKORDER.filter(i=> d[i]).length;
  return `<section class="card"><div class="head"><h2 style="font-size:calc(19px*var(--fs))">${g.n}</h2><span class="mute" style="white-space:nowrap">Week ${w+1} of ${g.weeks}</span></div><div class="track" style="margin-top:12px"><i style="width:${(w+1)/g.weeks*100}%"></i></div><div style="margin-top:8px">${WEEKORDER.map((i,j)=> d[i] ? kv(WEEKDAYS[i],`${esc(d[i].name)}${ticked(j) ? ' ✓' : ''}`) : '').join('')}</div>${feelCard(p,w,n%7)}<p class="mute small" style="margin-top:8px">${hit} of ${tot} done this week. ${again ? '<b>You’ll do this same week again from Monday.</b>' : 'Missed a lot, or too sore? Do the same week again instead of catching up.'}</p><div class="btns" style="margin-top:12px"><button class="btn" data-act="progsee">Every week</button><button class="btn" data-act="progrepeat">${again ? 'Don’t repeat' : 'Repeat next week'}</button></div><button class="link" style="color:var(--chilli);margin-top:6px" data-act="progstop">Stop this program</button></section>`;
}
/* Said before another plan takes the place of the running one. */
const stopsNow = ()=>{ const p = STATE.prog; if(!p) return ''; const n = progDays(today()); if(n >= PROGS[p.k].weeks*7) return ''; return `<div class="note"><p><b>This takes the place of your program:</b> <span>${PROGS[p.k].n}</span>${n >= 0 ? `<span>, week ${Math.floor(n/7)+1}</span>` : ''}.</p></div>`; };
/* Reasons a program isn't offered, or a warning to show with it. */
const female = ()=> STATE.profile.sex === 'female';
/* What only concerns women is shown when Female is chosen in Profile, or when it's already ticked. */
const forMe = c=> STATE.conds.includes(c) || (c === 'pcos' ? female() : c !== 'pregnant' || STATE.profile.sex !== 'male'), older = ()=> STATE.profile.age >= 50, progCats = ()=> PROG_CATS.filter(([g])=> g === 'power' && !female() || Object.keys(PROGS).some(k=> PROGS[k].g === g && progFor(k,female()))).map((c,i)=> [older() && c[0] === 'joint' ? -3 : older() && c[0] === 'rehab' ? -2.5 : STATE.life.gym === 'y' ? i : c[0] === 'home' ? -2 : c[0] === 'run' ? -1 : i,c]).sort((a,b)=> a[0]-b[0]).map(x=> x[1]);
function progStop(k){ const has = c=> STATE.conds.includes(c), age = STATE.profile.age;
  if((k === 'pl' || k === 'wpower') && minor()) return ['stop','Testing your heaviest single lift isn’t advised under 18. The full body plan is a better start.'];
  if((k === 'r42' || k === 'wr42') && minor()) return ['stop','Marathons are for adults. The 10 km and half marathon programs are open to you.'];
  if(k === 'aerial' && !has('pregnant') && (has('bp') || has('heart'))) return ['stop','Aerial yoga isn’t advised with high blood pressure or a heart problem unless your doctor agrees. Try stretching or the home workouts.'];
  if((k === 'hs' || k === 'whs') && has('bp')) return ['warn','Being upside down raises blood pressure. Check with your doctor first, or choose the muscle-up.'];
  if(k === 'rehab') return has('pregnant') ? ['stop','In pregnancy, aches should be checked by your doctor or midwife first.'] : minor() ? ['warn','Under 18, have an ache checked by a doctor or physiotherapist first. Growing bones are different.'] : null;
  if(k === 'desk' || k === 'wdesk') return has('pregnant') ? ['warn','In pregnancy, skip anything lying flat on your back, and ask your doctor or midwife.'] : null;
  if(has('pregnant') && k !== 'j50') return ['stop','In pregnancy, plan harder training with your doctor.'];
  if(k !== 'j50' && (has('heart') || has('kidney') || has('bp') && (k === 'pl' || k === 'wpower'))) return ['warn','You’ve added a condition that hard training can affect. Ask your doctor before you start.'];
  const kg = latestKg(), h = STATE.profile.heightCm; if(PROGS[k].g === 'run' && (kg && h && kg/(h/100)**2 >= 32 || age >= 60)) return ['warn','Running is hard on joints at first. If your knees or hips hurt, start with the 50+ and sore joints program, then come back.']; return null; }
/* What someone says about their experience sets where a program starts, and which plans are put forward. */
function levelStart(k){ const n = 'bia'.indexOf(STATE.life.exp), o = (PROGS[k].opts||[]).find(x=> x[1] === 'Your level'); return STATE.life.exp && o && o[2][n] ? {[o[0]]:o[2][n][0]} : {}; }
const STARTERS = {m:{b:['full','home','r5'],i:['ul','cal','r10'],a:['ppl','bar','hyrox']},f:{b:['wstart','whs3','wr5'],i:['wul','wglute','wr10'],a:['wppl','wpower','whyrox']}};
const starters = ()=> !STATE.life.exp || STATE.life.exp === 'a' || STATE.life.gym !== 'y' || older() || STATE.conds.includes('pregnant') ? [] : STARTERS[female() ? 'f' : 'm'][minor() ? 'b' : STATE.life.exp];
/* Pregnancy is a tick in Profile, for women who could be. It is the same as the condition, so food checks follow it. After the birth the guide stays until it is unticked. */
const canBear = ()=> female() && (!STATE.profile.age || STATE.profile.age >= 18 && STATE.profile.age <= 55), expecting = ()=> female() && STATE.conds.includes('pregnant'), newMum = ()=> !expecting() && canBear() && STATE.life.mum === 'b';
const mumTicks = ()=>{ if(!canBear() && !expecting()) return ''; const t = (k,on,l,w)=> `<button class="incl" data-act="mumtick" data-v="${k}" ${pressed(on)}><span class="box">${ICON.check}</span><span><b style="display:block;font-weight:600">${l}</b><span class="mute small">${w}</span></span></button>`; return `<div style="margin-top:14px">${t('p',expecting(),'I’m pregnant','Shows a pregnancy page in Trends, checks food for it, and pauses the period log.')}${expecting() || newMum() ? t('b',newMum(),'My baby is born','Swaps to the after-birth guide.') : ''}</div>`; };
/* The period log: for women from 14 to 55, unless switched off or pregnant. */
/* Whether she gets periods is asked, never guessed from age alone: they usually stop between 45 and 55, but can stop earlier or later. */
const perAns = ()=> STATE.life.per || (STATE.cycle.off ? 'n' : Object.values(STATE.cycle.days).some(d=> d.f) ? 'y' : ''), cycleFits = ()=> female() && !STATE.conds.includes('pregnant') && (!STATE.profile.age || STATE.profile.age >= 12), hasCycle = ()=> cycleFits() && perAns() !== 'n' && (perAns() === 'y' || !STATE.profile.age || STATE.profile.age <= 55), noPeriods = ()=> cycleFits() && perAns() === 'n';
const perAsk = ()=> cycleFits() ? `<div class="f"><span class="f-l">Do you get periods?</span>${seg('life-per',[['y','Yes'],['n','No, or they’ve stopped']],perAns())}<p class="mute small" style="margin-top:6px">${perAns() === 'n' ? STATE.profile.age && STATE.profile.age < 45 && STATE.life.mum !== 'b' ? 'If they stopped for 3 months or more and you’re not pregnant, see a doctor to find out why.' : `Cycle is replaced by ${older() ? '50+' : 'My care'} in Trends.` : 'Adds a cycle calendar. It stays on this phone.'}</p></div>` : '';
const cyc = ()=> cycleInfo({...STATE.cycle,irr:STATE.cycle.irr || STATE.conds.includes('pcos')},today()), days_ = n=> `${n} day${n === 1 ? '' : 's'}`;
function cycleSay(i){ // the headline, and a line under it
  if(!i.last) return ['Log your last period','Then Thali can estimate the next one.']; if(i.on) return [`Period, day ${i.day}`,`Usually ${days_(i.plen)}`]; if(i.quiet) return [`Cycle day ${i.day}`,'No period logged for a while']; if(i.late) return [i.known < 2 ? 'Period may be due' : `${days_(i.late)} late`,'Dates are only an estimate'];
  const a = Math.max(0,i.left-i.margin), b = i.left+i.margin; return [`Cycle day ${i.day}`,b <= 1 ? 'Period likely any day now' : `Period likely in ${a} to ${b} days`]; }
const cycleRow = ()=>{ if(womenTab() && !hasCycle() && !expecting() && date === today()) return `<div class="list" style="margin-top:12px">${quizRow()}</div>`; if(!hasCycle() || date > today()) return ''; const [a,b] = cycleSay(cyc()); return `<div class="list" style="margin-top:12px"><div class="row"><button data-act="${cyc().last ? 'cyday' : 'cyfirst'}" data-d="${date}"><span class="t"><b>${a}</b><i>${b}</i></span><span class="mute">${ICON.right}</span></button></div>${date === today() ? quizRow() : ''}</div>${date === today() ? soonNote(cyc()) : ''}`; };
const nextMonday = ()=> addDays(today(),(8-dateOf(today()).getDay())%7||7), thisMonday = ()=> addDays(today(),-((dateOf(today()).getDay()+6)%7));
function progForm(k){ // sensible starting answers from what the app already knows
  const L = lifts(), best = re=>{ const x = L.filter(l=> l.weighted && re.test(l.e.name)); return x.length ? r1(Math.max(...x.flatMap(l=> l.pts.map(p=> p.v)))) : null; }, has = c=> STATE.conds.includes(c), kg = latestKg(), h = STATE.profile.heightCm;
  return {type:'prog',k,when:'next',o:PROGS[k].opts ? progChoices(k,levelStart(k)) : PROGS[k].g === 'run' ? {pace:7.5} : k === 'pl' ? {sq:best(/^(back )?squat$|barbell squat/i),bp:best(/^(barbell |flat )?bench press$/i),dl:best(/^(conventional |sumo )?deadlift$/i)} : {t:[['sugar',has('diabetes') || has('sugar')],['thyroid',has('thyroid')],['bp',has('bp')],['heart',has('heart')],['heavy',kg && h && kg/(h/100)**2 >= 30]].filter(z=> z[1]).map(z=> z[0]),place:'home',level:0,days:4,can:['walk'],mins:10,floor:'y',band:'y'}};
}
const progFrom = s=> cleanProg({k:s.k,start:s.when === 'this' ? thisMonday() : nextMonday(),o:s.k === 'pl' ? {sq:s.o.sq ? readW(s.o.sq) : null,bp:s.o.bp ? readW(s.o.bp) : null,dl:s.o.dl ? readW(s.o.dl) : null} : s.o});
const progLinks = l=> l.map(k=> `<p style="padding:4px 0"><a href="${PROG_SOURCES[k][1]}" target="_blank" rel="noopener">${esc(PROG_SOURCES[k][0])}</a></p>`).join('');
/* Starts a workout. Sets already done today are never lost: they move into the new one, first. */
/* A workout typed for this one day. It is kept in Your workouts only when that is ticked. */
const ownForm = ()=> `<form id="f-sown"><label class="f" style="margin-top:0"><span>Type your own</span><textarea name="t" id="sown" rows="4" maxlength="1500" placeholder="Bench press 3 x 10&#10;Cricket 40 min"></textarea></label><label class="f"><span>Name, if you like</span><input name="n" type="text" maxlength="60" placeholder="My workout" autocomplete="off"></label><label class="kv" style="align-items:center;border:0"><span>Keep it in Your workouts too</span><input name="keep" type="checkbox" style="width:24px;height:24px;accent-color:var(--leaf)"></label><button class="btn main wide" style="margin-top:10px">Start my own</button></form>`;
function startWorkout(name,ex,rid){
  const dd = day(date), was = dd.session, kept = was ? was.ex.filter(e=> e.done.some(Boolean)).map(e=>{ const on = e.done.map((z,i)=> z ? i : -1).filter(i=> i >= 0); return {...e,sets:on.length,done:on.map(()=> true),log:on.map(i=> (e.log||[])[i]||null)}; }) : [];
  const fresh = ex.map(e=> easyOn(date) ? easier(e) : e).map(e=>({...e,done:Array(e.sets).fill(false),log:Array(e.sets).fill(null)})); if(fresh[0] && kept.length) delete fresh[0].ss;
  if(rest) ACT.restend(); dd.session = {rid,name:kept.length && was.name !== name && !name.includes(was.name) ? `${was.name} + ${name}`.slice(0,60) : name,kg:bodyKg(),ex:[...kept,...fresh].slice(0,40)}; save(); afterFirstLog(); if(sheet) closeSheet(true); else render(); window.scrollTo(0,0);
  if(was) toast(kept.length ? 'Changed. The sets you did are kept.' : 'Workout changed',()=>{ dd.session = was; save(); render(); });
}
/* The page has three tabs: today with progress below it, plans to choose from, and the person's own plan. */
let wTab = 'now', wAll = false;
/* Ready-made plans by type, each opening the full list at that place. */
/* Every ready-made plan on one page. The types stay at the top while the page scrolls, and jump to their part. */
let planCat = '';
function planTypes(){ const row = (act,k,n,w)=> `<div class="row"><button data-act="${act}" ${k}><span class="t"><b>${n}</b><i class="wrap">${w}</i></span><span class="mute">${ICON.right}</span></button></div>`; if(!progCats().some(([g])=> g === planCat)) planCat = progCats()[0][0];
  return `<div class="chips planbar">${progCats().map(([g,h])=> `<button class="chip" data-act="plancat" data-v="${g}" ${pressed(planCat === g)}>${h}</button>`).join('')}</div>` + `${starters().length ? `<h3 class="title" style="margin-top:4px">Good for your level</h3><div class="list" style="margin:6px 0 24px">${starters().map(k=>{ const p = PLANS.find(z=> z.id === k); return p && !PROGS[k] || p && k !== 'home' ? row('planview',`data-id="${k}"`,p.n,p.w) : row('progopen',`data-k="${k}"`,PROGS[k].n,PROGS[k].w); }).join('')}</div>` : ''}${progCats().map(([g,h],i)=> `<section data-cat="${g}"><h3 class="title" style="margin-top:${i ? 24 : 4}px">${h}</h3><div class="list" style="margin-top:6px">${g === 'power' ? PLANS.filter(p=> !starters().includes(p.id)).map(p=> row('planview',`data-id="${p.id}"`,p.n,p.w)).join('') : ''}${Object.keys(PROGS).filter(k=> PROGS[k].g === g && progFor(k,female())).filter((k,_,l)=> !starters().includes(k) || l.every(z=> starters().includes(z))).map(k=> row('progopen',`data-k="${k}"`,PROGS[k].n,PROGS[k].w+((PROGS[k].opts||[]).some(x=> x[1] === 'Your level') ? '</i><i class="lv">Beginner, moderate, advanced' : ''))).join('')}</div></section>`).join('')}<p class="mute small" style="margin-top:12px">Not sure? Take the one with the days you can keep every week.</p>`; }
/* On a hard day of the cycle, an easier choice is offered, never forced. */
function easeNote(s){ if(!hasCycle() || date !== today() || s && doneSets(s)) return ''; const d = STATE.cycle.days[today()], on = d && d.f > 0; return on || d && d.s.some(k=> ['cramps','tired','back'].includes(k)) ? `<div class="list" style="margin-bottom:12px"><div class="row"><button data-act="progopen" data-k="wdesk"><span class="t"><b>${on ? 'Period today? Go easy if you want' : 'Not feeling great? Go easy'}</b><i class="wrap">Training is fine if you feel well. If not, try gentle stretches.</i></span><span class="mute">${ICON.right}</span></button></div></div>` : ''; }
function viewWorkout(){
  const s = day(date).session, p = planned(date), rt = routine(p), order = rt ? [rt].concat(STATE.routines.filter(x=> x !== rt)) : STATE.routines, most = rt ? 1 : 3, shown = wAll ? order : order.slice(0,most), home = female() ? 'whome' : 'home';
  const later = date > today(), pr = STATE.prog, wait = pr && pr.start > date, next = pr && !rt ? Array.from({length:14},(_,i)=> addDays(date,i+1)).find(k=> progDay(k)) : null, startRow = x=> `<div class="row"><button data-act="routine" data-id="${esc(x.id)}"><span class="t"><b>${esc(x.name)}</b><i>${planText(easyOn(date) ? x.ex.map(easier) : x.ex)}</i></span></button>${later || x === rt ? '' : `<button class="btn ${!rt ? 'main' : ''}" style="min-height:42px;padding:0 16px;margin-right:14px" data-act="sstart" data-id="${esc(x.id)}">Start</button>`}</div>`;
  const begin = rt && !later ? `<div class="btns" style="padding:0 16px 14px;margin:0"><button class="btn main" data-act="sstart" data-id="${esc(rt.id)}">Start ${esc(rt.name.length > 22 ? 'workout' : rt.name)}</button><button class="btn" data-act="schange">Change</button></div>` : '';
  const pick = `<section class="card meal"><div class="head"><h2>${rt ? `${esc(rt.name)} is planned` : p === 'rest' ? 'Rest day' : wait ? 'Nothing planned yet' : order.length ? 'Choose a workout' : 'What would you like to do?'}</h2></div>${next ? `<div class="row"><button data-act="wtab" data-v="mine"><span class="t"><b>${PROGS[pr.k].n}</b><i class="wrap"><span>${wait ? 'Starts on' : 'Next:'}</span> ${longDate(next)}</i></span><span class="mute">${ICON.right}</span></button></div>` : ''}${shown.map(startRow).join('')}${begin}${!rt && order.length > most ? `<button class="btn quiet" data-act="wall">${wAll ? 'Show fewer' : `Show ${order.length-most} more`}</button>` : ''}${order.length ? '' : `${next ? '' : '<button class="btn main" style="margin:4px 16px 12px;width:calc(100% - 32px)" data-act="wtab" data-v="plans">Choose a plan</button>'}${later || STATE.conds.includes('pregnant') ? '' : `<div class="row"><button data-act="quick15" data-k="${home}"><span class="t"><b>Just 15 minutes at home</b><i class="wrap">No equipment, no gym.</i></span><span class="mute">${ICON.right}</span></button></div>`}`}</section>`;
  const tabs = [['plans','Ready-made plans'],['now','Today'],['mine','My plan']], pane = (k,h)=> `<div data-pane="${k}" ${wTab === k ? '' : 'hidden'}>${h}</div>`, mus = muscleCard(), str = strengthCard();
  return (wTab === 'now' ? dateBar('Workout',midDate(date)) : barHtml('Workout')) + hTabs('wtab','Workout sections',tabs,wTab)
  + pane('now',weekStrip() + easyCard() + tiredNote(s) + easeNote(s) + progNote() + (s ? sessionCard(s) : pick) + (s || later ? '' : `<button class="btn wide" style="margin-top:12px;background:var(--card)" data-act="sown">${ICON.plus} Start custom workout</button>`) + `<button class="btn wide" style="margin-top:12px;background:var(--card)" data-act="workout">${ICON.plus} Log another activity</button>` + (day(date).workouts.length ? `<div class="list" style="margin-top:12px">${activityRows()}</div>` : '') + (womenTab() ? weightCard() : '') + mus + str
    + `<details class="how"><summary>How calories are worked out</summary><p class="mute small">Calories are estimated from your weight and the kind of exercise, about ${nf(setKcal({kind:'compound'},bodyKg()))} for a set of a big lift and ${nf(setKcal({kind:'isolation'},bodyKg()))} for a smaller one, including rest between sets. Entering the weight, reps and effort makes that more exact. Only the energy above resting is counted.</p></details>`)
  + pane('plans',planTypes())
  + pane('mine',progCard() + (!STATE.prog && !STATE.routines.length ? '<section class="card"><h2>Your plan goes here</h2><p class="mute" style="margin-top:8px">Pick a ready-made plan, or write your own workouts and choose the days.</p><button class="btn main wide" style="margin-top:14px" data-act="wtab" data-v="plans">See ready-made plans</button></section>' : '')
    + `<h2 class="title">Your workouts</h2><div class="list" style="margin-top:6px">${STATE.routines.map(x=> `<div class="row"><button data-act="routine" data-id="${esc(x.id)}"><span class="t"><b>${esc(x.name)}</b><i>${planText(x.ex)}</i></span><span class="mute">${ICON.edit}</span></button></div>`).join('')}<button class="btn" data-act="routine">${STATE.routines.length ? 'New workout' : 'Create my own'}</button></div>`
    + (STATE.prog && progOn(today()) ? '<p class="mute small" style="margin:14px 2px 0">Your own weekly plan is paused while a program is running.</p>' : STATE.routines.length ? `<h2 class="title">Weekly plan</h2><div class="card" style="margin-top:6px;padding:4px 16px">${[1,2,3,4,5,6,0].map(i=> `<label class="kv" style="align-items:center;padding:5px 0"><span>${WEEKDAYS[i]}</span><select class="chip" data-week="${i}" aria-label="${WEEKDAYS[i]}"><option value="">Not planned</option><option value="rest" ${STATE.week[i] === 'rest' ? 'selected' : ''}>Rest</option>${STATE.routines.map(x=> `<option value="${esc(x.id)}" ${STATE.week[i] === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`).join('')}</div>` : ''));
}
const standalone = ()=> window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function installNote(){
  if(STATE.seen.install || standalone() || !/iPhone|iPad/.test(navigator.userAgent) || !/^https/.test(location.protocol) || window.Capacitor) return '';
  return `<div class="note"><p><b>Install Thali before you start.</b> In Safari, tap Share, then Add to Home Screen. The installed app keeps its own diary, separate from this tab.</p><button class="round" data-act="seen" data-k="install" aria-label="Dismiss">${ICON.x}</button></div>`;
}
/* Your own target where you can set one, otherwise the recommended amount for your sex. */
const rdaOf = k=>{ const n = NUTRIENTS[k]; return n && n.rda ? n.rda[STATE.profile.sex === 'female' ? 1 : 0] : null; };
const goalOf = (k,gk)=> gk && own(STATE.goals,gk) ? STATE.goals[gk] : rdaOf(k) || gk && FIXED_TARGETS[gk] || null;
const ulOf = k=>{ const n = NUTRIENTS[k]; return n && n.ul ? n.ul51 && STATE.profile.age > 50 ? n.ul51 : n.ul : null; };
const daysShown = ()=> [date];
/* Some upper limits count only supplements, so those are compared with supplements alone. */
const fromPills = k=>{ const ks = daysShown(); return ks.length ? ks.reduce((n,d)=> n+(STATE.diary[d] ? STATE.mealSlots.reduce((m,s)=> m+(STATE.diary[d][s.id]||[]).reduce((x,e)=>{ const b = resolve(e.ref); return x+(b && (b.kind === 'Supplements' || /supplement|tablet|capsule|sachet|multivitamin|softgel|\bIU\b/i.test(b.name)) ? (b.n[k]||0)*e.qty : 0); },0),0) : 0),0)/ks.length : 0; };
const overUl = (k,val)=>{ const ul = ulOf(k); return !!ul && (NUTRIENTS[k].only ? fromPills(k) : val) >= ul; };
const barRow = (label,val,goal,unit,limit,k)=>{
  const p = goal ? val/goal : 0, red = limit ? p > 1 : k ? overUl(k,val) : false, tag = k && NUTRIENTS[k] ? `button data-act="nut" data-k="${k}"` : 'div';
  return `<${tag} class="nut"><div><span>${label}</span><span class="num">${unit === 'g' ? grams(val) : fmt(val)}${goal ? ` ${limit ? 'of max' : '/'} ${fmt(goal)}` : ''} ${unit}${red ? '<b class="ul">over limit</b>' : ''}</span></div>${goal ? `<div class="track"><i class="${red ? 'over' : 'fine'}" style="width:${clamp(p,0,1)*100}%"></i></div>` : ''}</${tag.split(' ')[0]}>`;
};
/* Up to five for vegetarians (plants and dairy) or five with egg, fish and meat, ranked by a usual helping. Traces don't count as a source. */
function naturalSources(k,veg){
  const out = []; FOODS.forEach(f=>{ if((f.diet === 'v') !== veg || !(f.kind in HELPING) || f.src === 'l' || f.region === 'Packaged' || !(f.src === 'm' || f.src === 'e') || /flour|powder|dry fish|dried fish|oil|vanaspati|butter$|condensed|bacon|protein|snail|turtle|brain|betel|octopus|niger|kidney, raw/i.test(f.name) && f.kind !== 'Oils & fats' || f.kind === 'Oils & fats' && !['vitE','vitK','mufa','pufa','omega3Ala','omega6La','satFat','fat'].includes(k)) return;
    const g0 = f.kind === 'Dairy & eggs' ? (/^milk|milk$|curd|yogh?urt/i.test(f.name) ? 200 : /egg/i.test(f.name) ? 100 : 50) : HELPING[f.kind], small = SMALL.filter(z=> z[0].test(f.name)).pop(), g = small ? small[1] : g0, v = f[k]*g/f.servingGrams; if(v > 0) out.push({f,g,v}); });
  const row = NUTRIENT_GROUPS.flatMap(g=> g.rows).find(r=> r[0] === k), goal = goalOf(k,row && row[3]), least = goal ? goal*.03 : 0, heads = new Set(), top = [];
  out.sort((a,b)=> b.v-a.v).forEach(o=>{ const n = o.f.name, w = foldAll(n.replace(/pink|\bred\b|black|white|green(?! gram)|golden|country|desi|sweet |quail|duck|greek|cow|buffalo|whole|skim/gi,' ')), h = /liver/i.test(n) ? 'liver' : /\beggs?\b/i.test(n) ? 'egg' : /chicken|murgi/i.test(n) ? 'chicken' : /mutton|goat|lamb|sheep/i.test(n) ? 'mutton' : /beef|\bveal/i.test(n) ? 'beef' : /pork/i.test(n) ? 'pork' : /prawn|shrimp/i.test(n) ? 'prawn' : /milk/i.test(n) ? 'milk' : /cheese/i.test(n) ? 'cheese' : k === 'choline' && /\bdal\b|moong|masoor|toor|urad|chana/i.test(n) ? 'dal' : w[0]; if(top.length > 4 || heads.has(h) || o.v < least) return; heads.add(h); top.push(o); }); return top;
}
function eatenFrom(k){ // what supplied it on the days being shown
  const m = new Map(), ks = daysShown(); ks.forEach(d=> STATE.diary[d] && STATE.mealSlots.forEach(s=> (STATE.diary[d][s.id]||[]).forEach(e=>{ const b = resolve(e.ref); if(b) m.set(b.name,(m.get(b.name)||0)+(b.n[k]||0)*e.qty/ks.length); }))); return [...m].filter(z=> z[1] > 0).sort((a,b)=> b[1]-a[1]).slice(0,5);
}
function average(days){
  const ks = Array.from({length:days},(_,i)=> addDays(today(),-1-i)).filter(logged), n = ks.length;
  return {n, t:n ? scale(ks.reduce((t,k)=> plus(t,totals(k)),zero()),1/n) : zero(), burn:n ? ks.reduce((x,k)=> x+burn(k).total,0)/n : 0, budget:n ? ks.reduce((x,k)=> x+budget(k),0)/n : 0, out:n && bmr() ? ks.reduce((x,k)=> x+spent(k).total,0)/n : 0};
}
const targetRows = ()=>{ return NUTRIENT_GROUPS.flatMap(g=> g.rows).filter(r=> r[3] && !r[4] && !['protein','carbs','fat','chromium','molybdenum','vitB7','iodine'].includes(r[0])).map(r=>({k:r[0],label:r[1],unit:r[2],goal:goalOf(r[0],r[3])})); };
const nutScore = t=>{ const rs = targetRows(); return rs.reduce((n,x)=> n+Math.min(1,t[x.k]/x.goal),0)/rs.length*100; };
/* Target, eaten and left, then what the body used: on its own sheet and inside Nutrients. */
function energyHtml(page){
  const t = totals(date), g = STATE.goals, d = budget(date)-t.kcal, x = spent(date), m = measured(), gap = x && x.eaten-x.total;
    return `<div class="card">${kv('Target',nf(g.calorieGoal)+' kcal')}${kv('Added by exercise',nf(burn(date).total)+' kcal')}${kv('Calories consumed',nf(t.kcal)+' kcal')}${kv(d < 0 ? 'Over' : 'Left',nf(Math.abs(d))+' kcal')}</div>
      <h3 class="title">What your body uses</h3><div class="card" style="margin-top:6px">${x ? kv('At rest (BMR)',nf(x.bmr)+' kcal')+kv('Daily movement (NEAT)',nf(x.neat)+' kcal')+kv('Digesting food (TEF)',nf(x.tef)+' kcal')+kv(x.active ? 'Workouts and extra activity' : 'Workouts and exercise',nf(x.ex)+' kcal')+kv('Total for the day',nf(x.total)+' kcal')+(t.kcal ? kv(gap < 0 ? 'Deficit' : 'Surplus',nf(Math.abs(gap))+' kcal') : '')+`<p class="mute small">${date === today() ? 'This is for the full day, so the deficit shrinks as you eat. ' : ''}Digestion is worked out from what you ate: protein costs about 25% of its calories, carbs 8% and fat 2%.</p>` : '<p>Add your age, height and weight to see how much you burn.</p><button class="btn main wide" style="margin-top:12px" data-act="tome">Add my details</button>'}</div>
      ${m ? `<div class="card">${kv('Measured from your own data',nf(m.kcal)+' kcal')}<p class="mute small">What your body really uses, from ${m.days} days of food and your change in weight. Trust this over any formula, as long as you log everything.</p></div>` : x ? '<p class="mute small" style="margin:10px 2px">After two weeks of logging food and four weigh-ins, Thali can measure this from your own data.</p>' : ''}
      ${page ? '' : `<h3 class="title">Where they came from</h3><div class="card" style="margin-top:6px">${[['protein','Protein',4],['carbs','Carbs',4],['fat','Fat',9]].map(([k,l,m])=>{ const tot = t.protein*4+t.carbs*4+t.fat*9; return `<div class="nut"><div><span>${l}</span><span class="num">${gm(t[k])} g, ${tot ? Math.round(t[k]*m/tot*100) : 0}%</span></div><div class="track"><i style="width:${tot ? t[k]*m/tot*100 : 0}%;background:var(--${k})"></i></div></div>`; }).join('')}</div>`}`;
}
function viewNutrients(){
  const t = totals(date);
  return dateBar('Nutrients')
    + `<section class="card"><div class="big num">${Math.round(nutScore(t))}%<small>of your vitamin, mineral and fibre targets</small></div></section>`
    + `<h2 class="title">Calories</h2><div class="enrg">${energyHtml(true)}</div>`
    + NUTRIENT_GROUPS.map(gr=> `<h2 class="title">${gr.title}</h2><div class="card" style="margin-top:6px;padding:8px 16px">${gr.rows.map(([k,l,u,gk,lim])=> barRow(l,t[k],goalOf(k,gk),u,lim,k)).join('')}${gr.title === 'Main' ? barRow('Net carbs, without fibre',Math.max(0,t.carbs-t.fiber),null,'g') : ''}</div>`).join('')
    + `<p class="mute small" style="margin:16px 2px">Tap any nutrient to see what it does, where to get it and its safe limit. Green is fine; red means you’ve passed a limit. Targets are general adult reference values, not medical advice. Vitamins and minerals for cooked dishes are close estimates: your recipe will differ from the typical one.</p>`;
}

/* ---------- Food lists ---------- */
const DISH_KINDS = ['Breakfast','Breads','Rice','Dals','Vegetables','Meat, fish & egg','Meals','Snacks','Sweets','Drinks','Sides','Packaged'];
const RAW_KINDS = KINDS.filter(k=> !DISH_KINDS.includes(k)).concat('Vegetables');
const searchHint = ()=> `Search ${nf(FOODS.length+PACKS.size)} foods`;
const searchBox = (f,id)=> `<div class="search">${ICON.search}<input id="${id}" type="search" placeholder="${searchHint()}" value="${esc(f.q)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Search foods"><button class="round" data-act="scan" aria-label="Scan a barcode">${ICON.scan}</button></div>`;
const filters = f=>{ const kinds = (f.region === RAW ? RAW_KINDS : DISH_KINDS).filter(k=> k !== 'Meat, fish & egg' || !['v','vegan'].includes(STATE.life.diet));
  const diets = {v:[],vegan:[],e:['v','e']}[STATE.life.diet] || ['v','e','n'];
  return `${diets.length ? `<div class="seg diets">${['',...diets].map(d=> `<button data-act="diet" data-v="${d}" ${pressed(f.diet === d)}>${mark(d)}${{'':'All',v:'Veg',e:'Egg',n:'Non-veg'}[d]}</button>`).join('')}</div>` : ''}<div class="chips">
  <span class="chip cuisine ${f.region ? 'on' : ''}"><span>${f.region ? f.region === RAW ? 'Raw ingredients' : esc(f.region) : 'All cuisines'}</span>${f.region ? '' : ICON.down}<select data-chg="region" aria-label="Cuisine"><option value="">All cuisines</option>${REGIONS.map(r=> `<option ${f.region === r ? 'selected' : ''} value="${esc(r)}">${r === RAW ? 'Raw ingredients' : esc(r)}</option>`).join('')}</select>${f.region ? `<button data-act="anycuisine" aria-label="Show all cuisines">${ICON.x}</button>` : ''}</span>
  ${(favourites().length ? ['Favourites'] : []).concat(STATE.customMeals.some(m=> !m.gone) && !(sheet && sheet.recipe) ? ['My meals'] : []).concat(STATE.customFoods.some(m=> !m.gone) ? ['My foods'] : [],kinds).map(k=> `<button class="chip" data-act="kind" data-k="${esc(k)}" ${pressed(f.kind === k)}>${esc(k)}</button>`).join('')}</div>`; };
const starBtn = (ref,name,cls)=> `<button class="${cls} star" data-act="fav" data-t="${ref.type}" data-id="${esc(ref.id)}" ${pressed(isFav(ref))} aria-label="Favourite: ${esc(name)}">${ICON.star}</button>`;
/* A small photo beside a food. All of them are in one picture file kept on the phone, so nothing is fetched while you search. */
const PIC_AT = new Map(PHOTOS.map((p,i)=> [p[0],i]));
function pic(ref){ if(!PHOTOS.length) return ''; const i = ref.type === 'db' ? PIC_AT.get(ref.id) : undefined; return i === undefined ? `<span class="pic none" aria-hidden="true">${ICON.foods}</span>` : `<span class="pic" aria-hidden="true" style="--x:${i%10};--y:${Math.floor(i/10)}"></span>`; }
/* Foods without a photo of their own borrow a close relative's, and the screen says so. Never across veg, egg and non-veg. */
const LIKE = [[/(aloo|gobi|paneer|methi|mooli|pyaz|onion|dal|palak|sattu).* paratha/i,'aloo-paratha'],[/paratha/i,'paratha-plain'],[/uttapam/i,'uttapam'],[/dosa\b/i,'dosa-plain'],[/(chicken|murgh).*biryani/i,'chicken-biryani'],[/biryani|pulao|tehri/i,'vegetable-biryani'],[/\bidli\b(?!.*(sambar|chaat|fry|upma|podi with))/i,'idli'],[/\bupma\b/i,'upma'],[/samosa(?!.*chaat)/i,'samosa'],[/\bnaan\b/i,'naan'],[/^(?!kadhi).*(pakora|bhajiya)/i,'pakora-mixed-vegetable'],[/\bdal (tadka|fry)$|^(toor|arhar|moong|masoor|sabut moong|bhaja moong) dal$/i,'dal-tadka-toor'],[/(shahi paneer|paneer (butter|makhani|lababdar))/i,'paneer-butter-masala'],[/butter chicken|chicken makhani/i,'butter-chicken'],[/chicken curry|murgh curry/i,'chicken-curry'],[/mutton curry/i,'mutton-curry'],[/\bkheer\b/i,'kheer'],[/dhokla/i,'dhokla'],[/raita/i,'raita'],[/chole bhature/i,'chole-bhature'],[/chole|chana masala/i,'chana-masala-chole'],[/rajma(?! chawal)/i,'rajma'],[/kadhi(?! chawal)/i,'kadhi'],[/egg curry|anda curry/i,'egg-curry'],[/fish curry|macher jhol|meen (curry|moilee)/i,'fish-curry'],[/ladd?oo?|laddu/i,'besan-ladoo'],[/gajar.*halwa/i,'gajar-ka-halwa'],[/(steamed|jeera|plain|basmati|cooked).*rice|rice.*(steamed|cooked)/i,'rice-cooked-white'],[/(palak|saag) paneer/i,'palak-paneer'],[/(shahi|kadai|matar|butter|masala).* paneer|paneer (butter|masala|makhani|lababdar)/i,'matar-paneer'],[/\broti\b|phulka|chapati/i,'roti-chapati-whole-wheat'],[/poha/i,'poha'],[/\bpuri\b|poori|bhatura/i,'puri'],[/chaas|buttermilk/i,'buttermilk-chaas'],[/(masala|adrak|ginger|elaichi) (chai|tea)/i,'masala-chai-with-milk-sugar'],[/omelette/i,'omelette-indian-style-2-eggs'],[/boiled egg|egg.*boiled/i,'egg-boiled'],[/oat(s|meal).*cooked|porridge/i,'oatmeal-cooked'],[/papad/i,'papad-roasted'],[/jalebi/i,'jalebi']];
function photoOf(b){ if(!PHOTOS.length) return null; const id = b.ref.type === 'db' ? b.ref.id : '', own_ = PIC_AT.get(id); if(own_ !== undefined) return {i:own_,own:true}; if(!id || b.sub === RAW || /\b(raw|mix|dry|powder|flour|frozen|batter|jowar|bajra|ragi|makki)\b/i.test(b.name)) return null; const l = LIKE.find(x=> x[0].test(b.name)), f = l && FOOD_BY_ID.get(l[1]); return f && f.diet === b.diet && PIC_AT.has(l[1]) ? {i:PIC_AT.get(l[1]),own:false} : null; }
function foodRow(b,adding,qty,del){
  const q = qty||1, sub = `${b.sub === RAW ? 'Raw ingredient' : b.sub}, ${qty ? qtyText(b,qty,b.lastU) : b.label}`;
  const vb = sheet && (sheet.recipe || sheet.link) ? '' : badge(fit(b,q));
  return `<div class="row"><button data-act="food" data-t="${b.ref.type}" data-id="${esc(b.ref.id)}" ${qty ? `data-q="${qty}" ${b.lastU ? `data-u="${b.lastU}"` : ''}` : ''}>${pic(b.ref)}${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${vb}${esc(sub)}</i></span><span class="kc num">${nf(b.n.kcal*q)}</span></button>
  ${adding ? `<button class="round add" data-act="quick" data-t="${b.ref.type}" data-id="${esc(b.ref.id)}" data-q="${q}" ${qty && b.lastU ? `data-u="${b.lastU}"` : ''} aria-label="Add ${esc(b.name)}">${ICON.plus}</button>` : sheet && (sheet.link || sheet.recipe) ? '' : starBtn(b.ref,b.name,'round')}${del ? `<button class="round" data-act="forget" data-t="${b.ref.type}" data-id="${esc(b.ref.id)}" aria-label="Delete ${esc(b.name)}">${ICON.bin}</button>` : ''}</div>`;
}
/* What to do when a food isn't in the list. Four big buttons that fit between the search box and the keyboard. */
const nextSteps = q=> `<div class="next4"><button data-act="ai">${ICON.search}<span><b>${aiKey() ? 'Ask AI' : 'Set up AI'}</b><i>${aiKey() ? 'Finds the numbers' : 'Free, finds any food'}</i></span></button><button data-act="online">${ICON.scan}<span><b>Packaged food</b><i>Search more labels</i></span></button><button data-act="label">${ICON.cam}<span><b>Photo of label</b><i>Reads the packet</i></span></button><button data-act="newfood">${ICON.edit}<span><b>Enter it myself</b><i>Type the numbers</i></span></button></div>`;
function results(f,adding){
  if(!adding && !sheet && !f.q.trim()) return foodsHome();
  if(adding && !f.q && !f.kind && !f.region && !f.diet){
    const r = recent(25).filter(b=> !isFav(b.ref) && !(b.ref.type === 'meal' && sheet && sheet.recipe));
    const part = (t,l)=> l.length ? `<h3 class="title" style="margin-top:14px">${t}</h3><div class="list" style="margin-top:6px">${l.join('')}</div>` : '';
    if(r.length){ const had = new Set(r.map(b=> b.ref.id)); return part('You often eat',r.slice(0,8).map(b=> foodRow(b,true,b.lastQty)))+part('Everyday food',find(f).filter(b=> !had.has(b.ref.id) && !isFav(b.ref)).slice(0,f.more).map(b=> foodRow(b,true))); }
  }
  const hits = find(f), q = f.q.trim(), mine = /^My /.test(f.kind), link = sheet && sheet.link;
  const whole = q.length > 1 && !(sheet && (sheet.recipe || link)), more = whole ? nextSteps(q) : '';
  if(!hits.length){
    const all = f.kind || f.region || f.diet ? find({...f,kind:'',region:'',diet:''}).length : 0;   // hidden by a filter, not missing
    if(all) return `<div class="list"><p>Nothing here matches${q ? ` “${esc(q)}”` : ''}, but there ${all === 1 ? 'is 1 food' : `are ${nf(all)} foods`} outside this filter.</p><button class="btn" data-act="unfilter">Show ${all === 1 ? 'it' : 'them'}</button></div>`;
    return whole ? `<div class="lost"><p><b>“${esc(q)}” isn’t in the list.</b> Add it one of these ways:</p>${more}<button class="link" data-act="clearq">Clear search</button></div>` : `<div class="list"><p>Nothing matches${q ? ` “${esc(q)}”` : ''}. Try another spelling.</p><button class="btn" data-act="newfood">Enter it myself</button></div>`;
  }
  return `<div class="list">${hits.slice(0,f.more).map(b=> foodRow(b,adding,0,mine && !link)).join('')}${hits.length > f.more ? `<button class="btn" data-act="more">Show more (${nf(hits.length-f.more)})</button>` : ''}</div>${more ? `<h3 class="title">Not the one you want?</h3>${more}` : ''}${!q && !f.region && !/^(My |Fav|Packaged)/.test(f.kind) && hits.length <= f.more ? '<p class="mute small" style="margin:10px 2px">Food from other places: search for it, or pick one in All cuisines.</p>' : ''}`;
}
/* ---------- Recipes ---------- */
let rxKind = '';
const TIP = /^(Tip|सुझाव): */;
const RX_KINDS = [['veg','Veg'],['protein','High protein'],['fibre','High fibre'],['quick','Under 20 min'],['light','Under 200 kcal'],['light1','Under 150 kcal'],['vrat','Vrat'],['cheap','Low-cost protein'],['plates','Eating out']];
/* A YouTube search for the dish, not one chosen clip: nobody here has checked a particular video. Fruit, milk and the like need none. */
const videoUrl = name=> 'https://www.youtube.com/results?search_query='+encodeURIComponent(name.replace(/\(.*?\)/g,'').replace(/, (plain|sweet|packaged).*/,'').trim()+' recipe'+(STATE.goals.lang === 'hi' ? ' in hindi' : ''));
const cooked = b=> b.sub !== RAW && !/\braw\b|fresh|branded|packaged|^(milk|curd|banana|apple|almonds|dates|papaya|pomegranate|coconut water|peanuts|roasted chana|egg white|butter|ghee)/i.test(b.name);
const videoBtn = b=> cooked(b) ? `<a class="round vid" href="${videoUrl(b.name)}" target="_blank" rel="noopener" aria-label="Watch how to make ${esc(b.name)} on YouTube">${ICON.play}</a>` : '';
/* Dishes without steps here, so each filter offers 20 choices. */
function moreDishes(k,n){
  if(!k || n < 1) return []; const had = new Set(RECIPES.map(r=> r.id)), home = new Set(['Pan-India','North India','West India','South India','East India']), sweet = /halwa|kheer|barfi|ladoo|jamun|jalebi|rasgulla|rasmalai|peda|sandesh|payasam|sharbat|chutney|pickle|achar|papad|sheera|modak|puri\b|pakora|vada|burfi|milk ?shake|tea\b|chai|coffee|juice|soup cube|liver|brain|kidney|gizzard|supplement|protein powder/i;
  const at = b=> k === 'protein' ? b.n.protein/b.n.kcal : k === 'fibre' ? b.n.fiber : k === 'veg' ? b.n.protein : b.n.protein/Math.max(60,b.n.kcal);
  return FOODS.filter(f=> home.has(f.region) && !had.has(f.id) && !DRINKISH.test(f.kind) && f.src !== 'l' && !sweet.test(f.name) && f.kcal >= 50 && eats(f.diet,f.name)).map(f=> resolve({type:'db',id:f.id})).filter(b=> b && !/\(branded|branded\)|, raw/i.test(b.name) && (k === 'protein' ? b.n.protein*4 >= b.n.kcal*.17 && b.n.protein >= 5 : rxIs({min:99},b,k))).sort((x,y)=> cooked(y)-cooked(x) || (HOME_FOOD.includes(FOOD_BY_ID.get(y.ref.id).region)-HOME_FOOD.includes(FOOD_BY_ID.get(x.ref.id).region)) || at(y)-at(x)).slice(0,n);
}
const DRINKISH = /drink|sweet|dessert|condiment|supplement|fruit|nut/i;
const rxFood = r=> resolve({type:'db',id:r.id});
const rxIs = (r,b,k)=> k === 'veg' ? b.diet === 'v' : k === 'protein' ? b.n.protein*4 >= b.n.kcal*.2 && b.n.protein >= 6 : k === 'fibre' ? b.n.fiber >= 5 : k === 'quick' ? r.min <= 20 : k === 'light' ? b.n.kcal <= 200 : k === 'light1' ? b.n.kcal <= 150 : true;
function recipeList(){
  const l = RECIPES.map(r=>({r,b:rxFood(r)})).filter(x=> x.b && eats(x.b.diet,x.b.name) && rxIs(x.r,x.b,rxKind)).map(x=>({...x,v:fit(x.b,1)})).sort((a,b)=> (a.v ? LEVELS[a.v.level] : 0)-(b.v ? LEVELS[b.v.level] : 0) || a.r.min-b.r.min);
  return `<div class="list" style="margin-top:12px">${l.map(({r,b,v})=> `<div class="row"><button data-act="rxopen" data-id="${r.id}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i class="wrap">${badge(v)}${r.min} min, ${Math.round(b.n.protein)} g protein</i></span><span class="kc num">${nf(b.n.kcal)}</span></button>${videoBtn(b)}</div>`).join('') || '<p>No recipe fits what you eat and this filter.</p><button class="btn" data-act="rxkind" data-v="'+rxKind+'">Show every recipe</button>'}</div>${(x=> x.length ? `<h3 class="title">More dishes, with a video</h3><div class="list" style="margin-top:6px">${x.map(b=> `<div class="row"><button data-act="food" data-t="db" data-id="${b.ref.id}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i class="wrap">${badge(fit(b,1))}${r1(b.n.protein)} g protein, ${esc(b.label)}</i></span><span class="kc num">${nf(b.n.kcal)}</span></button>${videoBtn(b)}</div>`).join('')}</div>` : '')(rxKind === 'quick' ? [] : moreDishes(rxKind,20-l.length))}`;
}
const POT = svg('<path d="M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-6ZM3 12h2M19 12h2M4 7.5h16M12 7.5V5"/>'), HEART = svg('<path d="M12 19.500S4.500 15 4.500 9.600A4 4 0 0 1 12 7.700a4 4 0 0 1 7.500 1.900c0 5.400-7.500 9.900-7.500 9.900Z"/>');
/* What the Foods page shows until something is typed: the person's own things, then one list of what to cook. */
const mineList = k=> find({...newFilter(),kind:k});
function foodsHome(){
  const live = l=> l.filter(m=> !m.gone).length, tile = (k,icon,n)=> `<button data-act="mine" data-k="${k}">${icon}<b>${k}</b><i class="num">${n}</i></button>`, kinds = [['','All']].concat(RX_KINDS.filter(x=> x[0] !== 'veg' || !['v','vegan'].includes(STATE.life.diet)));
  return `<div class="m3">${tile('Favourites',HEART,favourites().length)}${tile('My meals',ICON.foods,live(STATE.customMeals))}${tile('My foods',ICON.edit,live(STATE.customFoods))}</div><h2 class="wtc">What to cook</h2><div class="chips rxk">${kinds.map(([k,n])=> `<button class="chip" data-act="rxkind" data-v="${k}" ${pressed(rxKind === k)}>${n}</button>`).join('')}</div>${ideaPart(rxKind) || recipeList()}`;
}
const viewFoods = ()=> barHtml('Foods','',`<button class="kitb" data-act="kitchen">${POT}<span>What’s in my kitchen</span></button>`) + searchBox(browse,'q') + `<div id="res">${browse.q.trim() ? results(browse,false) : foodsHome()}</div>`;

/* ---------- Trends ---------- */
function calorieChart(k = 'kcal',u = 'kcal'){
  const W = 330, H = 170, base = 142, top = 26, days = Array.from({length:7},(_,i)=> addDays(today(),i-6)), vals = days.map(d=> totals(d)[k]), goal = k === 'kcal' ? STATE.goals.calorieGoal : STATE.goals.proteinGoal;
  const max = Math.max(goal,...vals) || 1, y = v=> base-(base-top)*v/max, bw = 24, step = W/7;
  const pick = chartPick && chartPick.c === k ? chartPick.i : -1;
  return `<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${k === 'kcal' ? 'Calories' : 'Protein'} for the last 7 days: ${days.map((d,i)=> `${shortDate(d)} ${nf(vals[i])}`).join(', ')}">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>
    ${vals.map((v,i)=>{ const x = i*step+(step-bw)/2, h = base-y(v), r = Math.min(4,h); return v ? `<path d="M${x} ${base}V${y(v)+r}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}V${base}Z" fill="var(--leaf)" opacity="${pick < 0 || pick === i ? 1 : .45}"/>` : ''; }).join('')}
    <line x1="0" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><line x1="0" x2="16" y1="8" y2="8" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><text x="21" y="12">Target ${nf(goal)}</text>
    ${days.map((d,i)=> `<text x="${i*step+step/2}" y="162" text-anchor="middle">${dateOf(d).toLocaleDateString(LOC(),{weekday:'short'})}</text><rect class="hit" data-act="pick" data-c="${k}" data-i="${i}" x="${i*step}" y="0" width="${step}" height="${H}"/>`).join('')}</svg>
    ${pick >= 0 ? `<div class="tip" style="left:${clamp((pick+.5)/7*100,14,86)}%">${shortDate(days[pick])}: ${nf(vals[pick])} ${u}</div>` : ''}</div>`;
}
function lineChart(log,conv,unit,goalV,pickable,goalWord = 'Goal'){
  log = log.slice(-60); if(log.length < 2) return log.length ? '<p class="mute" style="margin-top:10px">One more entry and you’ll see a line.</p>' : '';
  const W = 330, H = 170, L = 6, Rr = 44, top = 24, base = 140, goal = goalV;
  const v = log.map(w=> conv(w.v)), all = goal ? v.concat(conv(goal)) : v, lo = Math.min(...all), hi = Math.max(...all), padv = Math.max((hi-lo)*.15,.6);
  const t0 = +dateOf(log[0].date), t1 = +dateOf(log[log.length-1].date), x = w=> L+(W-L-Rr)*(dateOf(w.date)-t0)/(t1-t0), y = n=> base-(base-top)*(n-lo+padv)/(hi-lo+2*padv);
  const pick = pickable && chartPick && chartPick.c === 'kg' && log[chartPick.i] ? chartPick.i : -1, last = log.length-1, dot = pick >= 0 ? pick : last;
  return `<div class="plot"><svg viewBox="0 0 ${W} ${H}" ${pickable ? 'data-act="pickw"' : ''} role="img" aria-label="From ${shortDate(log[0].date)} to ${shortDate(log[last].date)}: ${r1(v[0])} to ${r1(v[last])} ${unit}">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--line)"/>
    ${goal ? `<line x1="0" x2="${W}" y1="${y(conv(goal))}" y2="${y(conv(goal))}" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="4 4"/><text x="${W}" y="${y(conv(goal))-6}" text-anchor="end">${goalWord} ${r1(conv(goal))}</text>` : ''}
    <polygon points="${x(log[0]).toFixed(1)},${base} ${log.map((w,i)=> `${x(w).toFixed(1)},${y(v[i]).toFixed(1)}`).join(' ')} ${x(log[last]).toFixed(1)},${base}" fill="var(--leaf)" opacity=".1"/>
    <polyline points="${log.map((w,i)=> `${x(w).toFixed(1)},${y(v[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--leaf)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(log[dot])}" cy="${y(v[dot])}" r="5" fill="var(--leaf)" stroke="var(--card)" stroke-width="2"/>
    ${pick < 0 && !(goal && Math.abs(y(v[last])-y(conv(goal))) < 16) ? `<text x="${x(log[last])+10}" y="${y(v[last])+4}" style="fill:var(--ink);font-weight:600">${r1(v[last])}</text>` : ''}
    <text x="0" y="160">${shortDate(log[0].date)}</text><text x="${x(log[last])}" y="160" text-anchor="middle">${shortDate(log[last].date)}</text><rect class="hit" width="${W}" height="${H}"/></svg>
    ${pick >= 0 ? `<div class="tip" style="left:${clamp(x(log[pick])/W*100,18,82)}%">${shortDate(log[pick].date)}: ${r1(v[pick])} ${unit}</div>` : ''}</div>`;
}
const weightChart = ()=> lineChart(weights().map(w=>({date:w.date,v:w.kg})),showW,wUnit(),STATE.goals.weightGoalKg,true);
let trendDays = 7;
let trendTab = '', cyMonth = '', cyEdit = false;
/* The cycle as a ring: period, the days around ovulation, and today. */
/* Women and men have their own pages. Without a sex in the profile there are two things: calories a day and weight. */
function viewTrends(){ return womenTab() ? womenPage() : isMan() ? menPage() : barHtml('Trends') + calCard() + weightCard() + dayTiles(cyc()); }
/* Iron and calcium run short most often in women, so they're shown for the week. */
function ironCard(){ const av = average(7); if(!female() || older() || !av.n) return ''; const rows = [['iron','Iron','ironGoal'],['calcium','Calcium','calciumGoal']], low = rows.filter(([k,,g])=> av.t[k] < goalOf(k,g)*.8); return `<section class="card"><h2>Iron and calcium</h2><p class="mute small" style="margin:4px 0 8px">Your average over the last 7 days.</p>${rows.map(([k,l,g])=> barRow(l,av.t[k],goalOf(k,g),'mg',false,k)).join('')}<p class="small" style="margin-top:12px">${low.length ? low.length === 2 ? 'Both are low. Greens, dal and til help with both, and curd or milk adds calcium.' : low[0][0] === 'iron' ? 'Iron is low. Try dal, chana, greens and dates, with lemon or amla. Keep tea away from meals.' : 'Calcium is low. Try curd, milk, paneer, ragi or til.' : 'Both look good this week.'}</p></section>`; }
const TREND_PAGES = {
  cal(){ const av = average(trendDays);
    return ['Calories',`${seg('trenddays',SPANS,String(trendDays))}<div class="big num" style="margin-top:14px">${av.n ? nf(av.t.kcal) : '—'}<small>${av.n ? `kcal average, ${av.n} full day${av.n > 1 ? 's' : ''}` : 'needs one full day'}</small></div><h3 class="title">Last 7 days</h3>${calorieChart()}<div style="margin-top:14px">${av.n ? kv('Used by your body',av.out ? nf(av.out)+' kcal' : 'Add your details in Profile')+kv('Exercise in that',nf(av.burn)+' kcal')+(av.out ? kv(av.t.kcal > av.out ? 'Surplus' : 'Deficit',nf(Math.abs(av.out-av.t.kcal))+' kcal') : '')+kv(av.t.kcal > av.budget ? 'Over target' : 'Under target',nf(Math.abs(av.budget-av.t.kcal))+' kcal') : '<p class="mute" style="padding:10px 0">Log a full day of food and your averages show up here.</p><button class="btn" data-act="add">Add food</button>'}</div>`]; },
  wt(){ const w = weights(), cur = latestKg(), start = STATE.goals.startWeightKg, goal = STATE.goals.weightGoalKg, fc = forecast(), diff = cur != null && start != null ? showW(cur)-showW(start) : 0;
    return ['Weight',`<div class="big num">${cur != null ? r1(showW(cur)) : '—'}<small>${wUnit()}${Math.abs(diff) >= .1 ? `, ${r1(Math.abs(diff))} ${diff < 0 ? 'down' : 'up'} since you started` : ''}</small></div>${weightChart()}${goal && fc ? `<p style="margin-top:10px">${forecastText(fc)}</p>` : goal || expecting() ? '' : `<button class="link" data-act="go" data-v="me">Set a goal weight</button>`}${w.length ? `<h3 class="title">All weigh-ins</h3><div class="list" style="margin-top:6px">${[...w].reverse().map(x=> `<div class="row"><span class="main"><span class="t"><b>${r1(showW(x.kg))} ${wUnit()}</b><i>${longDate(x.date)}</i></span></span><button class="round" data-act="delweight" data-d="${x.date}" aria-label="Delete weigh-in">${ICON.x}</button></div>`).join('')}</div>` : ''}`,'<button class="btn main" data-act="weigh">Log weight</button>']; },
};
const SPANS = [['7','7 days'],['30','30 days'],['90','90 days']];

/* ---------- Health ---------- */
const whoAmI = ()=>({sex:STATE.profile.sex,age:STATE.profile.age,conds:STATE.conds});
const testKey = t=> t.k === 'x' ? 'x:'+t.name.toLowerCase() : t.k;
const testsOf = key=> STATE.tests.filter(t=> testKey(t) === key).sort((a,b)=> a.date < b.date ? -1 : 1);
const latestTests = ()=> [...new Set(STATE.tests.map(testKey))].map(k=> testsOf(k).pop());
/* Results that need a doctor now, first everywhere until a newer result replaces them. */
const urgentTests = ()=> latestTests().filter(t=> t.date > addDays(today(),-60) && testStatus(t,whoAmI()).now);
const dueTests = ()=> latestTests().filter(t=> t.due && t.due <= addDays(today(),7)).sort((a,b)=> a.due < b.due ? -1 : 1);
const num2 = v=> String(+v.toFixed(2)), valueText = t=> `${t.g||''}${num2(t.v)}${t.v2 != null ? '/'+num2(t.v2) : ''} ${t.unit}`;
const stTag = st=> `<em class="tag ${STATUS[st][1]}">${STATUS[st][0]}</em>`;
const dueText = t=> t.due < today() ? `Retest was due ${shortDate(t.due)}` : t.due === today() ? 'Retest due today' : `Retest by ${shortDate(t.due)}`;
function dueNote(){ const u = urgentTests(), d = dueTests(); if(u.length) return `<button class="note stop now" data-act="go" data-v="health" style="width:100%;text-align:left"><p><b>${esc(u[0].name)} ${esc(valueText(u[0]))}</b> <span>Contact a doctor today.</span></p></button>`; return d.length ? `<button class="note" data-act="go" data-v="health" style="width:100%;text-align:left"><p><b>${dueText(d[0])}:</b> ${esc(d[0].name)}${d.length > 1 ? ` and ${d.length-1} more` : ''}</p></button>` : ''; }
/* The latest report as a plan. A word result or scan is current until the same one is saved again. */
function myReport(){ const last = new Map(); STATE.finds.slice().sort((x,y)=> x.date < y.date ? -1 : 1).forEach(f=>{ const k = f.t+'|'+f.n, z = last.get(k); if(!z || z[0].date < f.date) last.set(k,[f]); else z.push(f); }); const finds = [...last.values()].flat(), kg = latestKg(); return {finds,plan:reportPlan(latestTests(),finds,{...whoAmI(),kg,cm:STATE.profile.heightCm})}; }
const FIND_TAG = {doctor:['Doctor needed','high'],retest:['Start, then retest','mid'],self:['Fix yourself','low']};
const SCAN_COND = [['fatty','liver'],['stone','stones']];
function offerConds(){ const {finds} = myReport(), l = condSuggest().map(z=> z.c); SCAN_COND.forEach(([id,k])=>{ if(!l.includes(k) && !STATE.conds.includes(k) && !STATE.condNo.includes(k) && finds.some(f=> f.t === 's' && scanIds(f.v).includes(id))) l.push(k); }); return l; }
let repOpen = false;
function condSuggest(){ // a result outside its range offers the matching food rules; it never adds a condition by itself
  const seen = new Set(); return latestTests().map(t=>{ const c = t.k !== 'x' && TEST[t.k].c, st = testStatus(t,whoAmI()).st, v = c && toBase(TEST[t.k],t.v,t.unit); if(!c || st === 'in' || st === 'none' || seen.has(c) || STATE.conds.includes(c) || STATE.condNo.includes(c) || c === 'sugar' && STATE.conds.includes('diabetes') || t.k === 'ferritin' && v >= 15 || t.k === 'hb' && v > 16 || t.k === 'vitd' && v >= 20 || t.k === 'tsh' && v < 1 || (t.k === 'fpg' || t.k === 'ogtt') && v < 100 || t.k === 'creat' && v < .9 || t.k === 'uric' && v < 5) return null; seen.add(c); return {t,c}; }).filter(Boolean);
}
/* Language, colours and text size. */
function lookFields(){ const g = STATE.goals; return `<div class="f"><span class="f-l">Language / भाषा</span>${seg('lang',[['en','English'],['hi','हिंदी']],g.lang)}</div><div class="f"><span class="f-l">Appearance</span>${seg('theme',[['system','Automatic'],['light','Light'],['dark','Dark']],g.theme)}</div><div class="f"><span class="f-l">Text size</span>${seg('textsize',[['xs','XS'],['s','S'],['m','M'],['l','L']],g.size)}</div>
  <div class="f"><span class="f-l">Colour</span><div class="swatches">${ACCENTS.map(([v,l,c])=> `<button data-act="accent" data-v="${v}" style="--c:${c||v}" ${pressed(g.accent === v)} aria-label="${l}">${g.accent === v ? ICON.check : ''}</button>`).join('')}<label class="own" style="--c:${ACCENTS.some(a=> a[0] === g.accent) ? 'transparent' : g.accent}" aria-label="Choose any colour"><input type="color" data-accent value="${g.accent||'#17603E'}">${ACCENTS.some(a=> a[0] === g.accent) ? ICON.plus : ICON.check}</label></div></div>`; }
/* Looking after the app itself: at the foot of Health. */
let lookOpen = false;
const appCards = ()=>{ const g = STATE.goals; return {app:`  <section class="card"><button class="foldh" data-act="lookfold" aria-expanded="${lookOpen}"><span><b>Look and language</b><i>${[g.lang === 'hi' ? 'हिंदी' : 'English',{system:'Automatic',light:'Light',dark:'Dark'}[g.theme],`Text ${String(g.size).toUpperCase()}`].map(x=> `<span>${x}</span>`).join(', ')}</i></span>${ICON.down}</button>${!lookOpen ? '' : lookFields()+`<div class="f"><span class="f-l">Simple mode</span>${seg('simple',[['1','On'],['','Off']],g.simple ? '1' : '')}<p class="mute small" style="margin-top:6px">Big buttons and only the basics: food, water, walking and tablets.</p></div>`}</section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Units and meals</h2><div class="f"><span class="f-l">Weight</span>${seg('unit',[['metric','Kilograms'],['imperial','Pounds']],g.unit)}</div>
  <button class="link" data-act="slots" style="margin-top:12px">Edit meals</button></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">AI food search</h2><p class="mute" style="margin-top:8px">${aiKey() ? `Ready, using your ${aiKey().startsWith('sk-ant-') ? 'Claude' : 'Gemini'} key.` : 'Looks up foods that aren’t in the app. Needs a free key, once.'}</p><button class="btn wide" style="margin-top:12px" data-act="aikey">${aiKey() ? 'Change key' : 'Set up'}</button></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Updates</h2><p class="mute num" style="margin-top:8px">Thali ${VERSION.split(' ')[0]}, build ${VERSION.split(' ')[1]}</p><p class="mute" style="margin-top:4px">Updates install by themselves.</p><button class="btn wide" style="margin-top:12px" data-act="update">Check for an update</button></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Help and sharing</h2><div class="btns" style="margin-top:12px"><button class="btn" data-act="help">Help</button><button class="btn" data-act="tour">Take the tour</button></div><button class="btn wide" style="margin-top:10px" data-act="weekcard">Share my week</button><p class="mute" style="margin-top:8px">Anyone with the link can install it, free. They start with an empty diary, and nobody can see yours.</p><button class="btn wide" style="margin-top:12px" data-act="share">Share the app</button>${PHOTOS.length ? '<button class="link" style="margin-top:6px" data-act="credits">Photo credits</button>' : ''}</section>`,data:`<section class="card"><h2 style="font-size:calc(19px*var(--fs))">Health data</h2><p class="mute" style="margin-top:8px">${android() ? STATE.goals.watch ? 'Read steps, calories, sleep and heart numbers from screenshots of Google Health.' : 'Copy your steps from Google Health. Fill in weight, sleep and the rest under Body measurements on Today.' : 'Bring in the steps, sleep, weight and heart numbers your phone has recorded.'}</p>${phonePick()}<button class="btn wide" style="margin-top:12px" data-act="${android() ? 'stepsheet' : 'hfile'}">${android() ? 'Add today’s steps' : 'Bring in health data'}</button></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Privacy and lock</h2><div class="btns" style="margin-top:12px"><button class="btn" data-act="privacy">Privacy</button><button class="btn" data-act="pinset">${lockGet() ? 'App lock: on' : 'Lock with a PIN'}</button></div></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Your data</h2><p class="mute" style="margin-top:8px">Everything stays on this phone: no account, no server. Some things go online when you use them: product lookup sends the barcode or name to Open Food Facts, AI features send what you approve to your AI, an AI plan looks up studies for your conditions on PubMed without saying who you are, and speaking is turned into words by your phone’s speech service. Deleting the app deletes your diary, so save a backup now and then.</p>${storageOk ? '' : '<p style="color:var(--chilli);margin-top:8px">This browser is blocking storage, so nothing will be kept.</p>'}
  <p class="mute" style="margin-top:8px">Every change is saved on this phone as you make it. Thali also keeps a daily copy for the last 14 days you used it.</p>${savedOn(PROFILES.cur) ? `<p class="mute" style="margin-top:8px"><span>Last backup file:</span> <b>${savedOn(PROFILES.cur) === today() ? 'Today' : shortDate(savedOn(PROFILES.cur))}</b></p>` : ''}<div class="btns"><button class="btn main" data-act="export">Save backup</button><button class="btn" data-act="import">Restore</button></div><button class="btn wide" style="margin-top:10px" data-act="copies">Automatic copies</button><input type="file" id="file" accept=".json,.gz,.txt,text/plain,application/json,application/gzip,application/x-gzip" hidden>
  <button class="link" style="color:var(--chilli);margin-top:10px" data-act="reset">Delete this profile</button></section>
  <p class="mute small" style="margin:18px 2px">Raw ingredients use lab values from the Indian Food Composition Tables 2017 (National Institute of Nutrition, Hyderabad). Most dishes are calculated from typical recipes; the rest are estimates. Packaged foods come from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> contributors (ODbL). Every food shows which. Thali is not medical advice.</p>`}; };
const cycDay = k=> STATE.cycle.days[k] || (STATE.cycle.days[k] = {f:0,s:[],m:[]}), tidyDay = k=>{ const x = STATE.cycle.days[k]; if(x && !anyDay(x)) delete STATE.cycle.days[k]; }, setFlow = (k,f)=>{ cycDay(k).f = f; tidyDay(k); };
let healthTab = 'me';
/* Short by default: a count, and what needs a doctor. Everything else opens and closes. */
function reportsCard(late){
  const {finds,plan} = myReport(), has = late.length+finds.length, n = k=> plan.list.filter(f=> f.st === k).length, doc = plan.list.filter(f=> f.st === 'doctor'), words = finds.filter(f=> f.t === 'w'), scans = finds.filter(f=> f.t === 's' && f.main), on = late.map(z=> z.t.date).concat(finds.map(f=> f.date)).sort().pop();
  const tag = st=> `<em class="tag ${FIND_TAG[st][1]}">${FIND_TAG[st][0]}</em>`, wrow = f=> `<div class="row"><span class="main"><span class="t"><b>${esc(f.n)}</b><i class="wrap">${esc(f.v)}</i></span></span><button class="round" data-act="finddel" data-id="${esc(f.id)}" aria-label="Delete ${esc(f.n)}">${ICON.x}</button></div>`;
  late = late.slice().sort((x,y)=> isMinor(x.t,x.s.st)-isMinor(y.t,y.s.st) || 0).sort((x,y)=> (x.s.st === 'in')-(y.s.st === 'in'));
  return `<section class="card" id="reports">${has ? `<button class="foldh" data-act="repfold" aria-expanded="${repOpen}"><span><b>Reports</b><i><span>${has} results</span>, <span>${yearDate(on)}</span></i></span>${ICON.down}</button><div class="repn">${['doctor','retest','self'].filter(n).map(k=> `<span class="${FIND_TAG[k][1]}"><b class="num">${n(k)}</b> ${FIND_TAG[k][0]}</span>`).join('')||`<span class="ok"><b class="num">${ICON.check}</b> Nothing out of range</span>`}</div>${doc.length ? `<div style="margin:6px -16px 0">${doc.map(f=> `<div class="row"><button data-act="rplan"><span class="t"><b>${esc(f.t)}</b></span>${tag('doctor')}</button></div>`).join('')}</div>` : ''}<button class="btn main wide" style="margin-top:12px" data-act="rplan">See what to do</button>` : '<div class="head"><h2>Reports</h2></div>'}
    <div class="btns" style="margin-top:12px"><button class="btn ${has ? '' : 'main'}" data-act="report">Read a report</button><button class="btn" data-act="testadd">Type a result</button></div>${!has ? '<p class="mute" style="margin-top:8px">Choose the PDF from your lab. Your phone reads it in seconds, and shows what you can work on and what needs a doctor.</p>' : !repOpen ? '' : `<div style="margin:12px -16px -8px">${late.map(({t,s})=> `<div class="row"><button data-act="testinfo" data-id="${esc(testKey(t))}"><span class="t"><b>${esc(t.name)}</b><i>${yearDate(t.date)}${s.target ? `, target ${esc(s.target.charAt(0).toLowerCase()+s.target.slice(1))}` : ''}</i></span><span class="res"><b class="num">${esc(valueText(t))}</b>${isMinor(t,s.st) ? '<em class="tag none">Low concern</em>' : stTag(s.st)}</span></button></div>`).join('')}${scans.map(wrow).join('')}${words.map(wrow).join('')}</div><button class="link" style="margin-top:12px" data-act="repfold">Show less</button>`}</section>`;
}
function viewHealth(){
  const conds = STATE.conds, due = dueTests(), sug = condSuggest(), late = latestTests().map(t=>({t,s:testStatus(t,whoAmI())})).sort((a,b)=> (b.s.now-a.s.now) || ['doctor','retest','self','none','in'].indexOf(a.s.st)-['doctor','retest','self','none','in'].indexOf(b.s.st) || (a.t.name < b.t.name ? -1 : 1));
  const flagged = conds.length ? STATE.mealSlots.flatMap(m=> day(date)[m.id].map((e,i)=>{ const b = resolve(e.ref); return {m,i,b,v:fit(b,e.qty)}; })).filter(z=> z.v && LEVELS[z.v.level] >= LEVELS.watch).sort((a,b)=> LEVELS[b.v.level]-LEVELS[a.v.level]) : [];
  const eaten = STATE.mealSlots.some(m=> day(date)[m.id].length);
  const cards = appCards(), pane = (k,h)=> `<div data-pane="${k}" ${healthTab === k ? '' : 'hidden'}>${h}</div>`;
  return barHtml('Health') + updateCard() + tourCard() + hTabs('htab','Health sections',[['data','My data'],['me','My health'],['app','App',unread() ? '<em class="dot" aria-label="what’s new"></em>' : '']],healthTab) + pane('me', late.filter(z=> z.s.now).map(z=> `<div class="note stop now"><p><b>${esc(z.t.name)} ${esc(valueText(z.t))}:</b> <span>${z.s.why}</span></p></div>`).join('') + coachCard()
  + (repToCheck() ? `<div class="note"><p><b>${repToCheck()} result${repToCheck() > 1 ? 's' : ''} to check</b> from your report. Nothing is saved until you do.</p><button class="link tight" data-act="report">Check</button></div>` : '')
  + (due.length === 1 ? due.map(t=> `<div class="note"><p><b>${dueText(t)}.</b> ${esc(t.name)}, last ${esc(valueText(t))} on ${yearDate(t.date)}.</p><button class="link tight" data-act="testadd" data-k="${t.k}" data-name="${esc(t.name)}">Add result</button></div>`).join('') : due.length ? `<div class="note"><p><b>${due.length} retests are due:</b> ${due.map(t=> `${esc(t.name)} (${shortDate(t.due)})`).join(', ')}.</p></div>` : '')
  + (sug.length ? `<section class="card"><h2 style="font-size:calc(19px*var(--fs))">Check your food for these too?</h2><p class="mute small" style="margin-top:4px">Based on results outside their range.</p>${sug.map(z=> `<div class="offer"><p><b>${esc(COND[z.c][1])}</b><i>${esc(z.t.name)} ${esc(valueText(z.t))}</i></p><button class="btn" data-act="condno" data-c="${z.c}">No</button><button class="btn main" data-act="condon" data-c="${z.c}">Turn on</button></div>`).join('')}</section>` : '')
  + `<section class="card"><div class="head"><h2>Conditions</h2><button class="link tight" data-act="conds">${conds.length || STATE.condText.length ? 'Change' : 'Add'}</button></div>${conds.length || STATE.condText.length ? `<p class="pills">${conds.map(c=> `<span>${esc(COND[c][1])}</span>`).join('')}${STATE.condText.map((c,i)=> `<button class="un" data-act="condai" data-i="${i}">${esc(c)} ›</button>`).join('')}</p>${STATE.condText.length ? '<p class="mute small" style="margin-top:8px">Tap a dashed one to see what to look for in food and habits. Foods aren’t checked for those.</p>' : ''}` : '<p class="mute" style="margin-top:8px">Add a medical condition or allergy, and every food is checked against it, with a swap when it doesn’t suit you.</p>'}
    ${conds.length && eaten ? `<h3 style="font-size:calc(16px*var(--fs));margin-top:16px">${date === today() ? 'Today’s' : dayName(date)+'’s'} food</h3>${flagged.length ? `<div style="margin:4px -16px -8px">${flagged.slice(0,8).map(z=> `<div class="row"><button data-act="entry" data-meal="${esc(z.m.id)}" data-i="${z.i}"><span class="t"><b>${esc(z.b.name)}</b><i class="wrap">${badge(z.v)}${esc(z.v.reasons[0].text)}</i></span></button></div>`).join('')}</div>` : '<p class="mute" style="margin-top:6px">No warnings so far.</p>'}` : ''}</section>
  ${reportsCard(late)}
  ${minor() ? `<section class="card" id="ed"><h2 style="font-size:calc(19px*var(--fs))">When food or weight takes over</h2><p style="margin-top:8px">Worrying about your weight most of the time, skipping meals, eating in secret or feeling out of control, making yourself sick, or exercising to make up for eating can be signs of an eating disorder. It can happen to anyone, at any age or size, and it can be treated. If this sounds like you, stop dieting and tell a doctor or someone you trust soon.</p><p style="margin-top:8px">In India, <a href="tel:14416">call Tele MANAS on 14416</a>, free, day or night. If you faint or have chest pain, get emergency care. <a href="https://www.nhs.uk/mental-health/conditions/anorexia/overview/" target="_blank" rel="noopener">Source: NHS</a></p></section>` : ''}
<button class="btn wide" style="background:var(--card);margin-top:12px" data-act="doctor">Make a page for my doctor</button>
  <button class="btn wide" style="background:var(--card);margin-top:12px" data-act="rules">See every rule and source</button>
  <p class="mute small" style="margin:14px 2px">General guidance from published sources, checked ${RULES_CHECKED}. It isn’t a diagnosis and doesn’t replace your doctor. Never change a medicine because of this app.</p>`)
  + pane('app',newsCard()+cards.app) + pane('data',cards.data);
}
function askText(t,s){ const p = STATE.profile; return `Explain this lab result in simple words: ${t.name} ${valueText(t)}, taken ${t.date}.${t.lo != null || t.hi != null ? ` The report's range is ${t.lo != null ? t.lo : ''} to ${t.hi != null ? t.hi : ''}.` : ''} I'm ${p.age ? p.age+' years old' : 'an adult'}${p.sex ? ', '+p.sex : ''}. My fixed rule says: ${STATUS[s.st][0]}.\nSay what the test measures, common reasons it can be high or low, food and activity that may help, and questions to ask my doctor. Don't diagnose me and don't suggest medicines or supplement doses. Link your sources.`; }

/* ---------- Me ---------- */
const field = (label,attrs,val,cls='')=> `<label class="f ${cls}"><span>${label}</span><input ${attrs} value="${val == null ? '' : esc(val)}"></label>`;
const numAttr = (bind,min,max,step=1)=> `type="number" inputmode="decimal" data-bind="${bind}" min="${min}" max="${max}" step="${step}"`;
const seg = (act,opts,cur)=> `<div class="seg">${opts.map(([v,l])=> `<button data-act="${act}" data-v="${v}" ${pressed(cur === v)}>${l}</button>`).join('')}</div>`;
/* On the welcome screen nothing is chosen until the person chooses it. */
const goalShown = ()=> sheet && sheet.type === 'welcome' && !sheet.picked ? '' : aim();
function goalNote(){ // when the target weight and the goal don't agree, or the target isn't healthy
  const t = STATE.goals.weightGoalKg, kg = latestKg(), h = STATE.profile.heightCm, a = aim(); if(t == null || goalShown() === '') return ''; if(h && t/(h/100)**2 < 18.5) return `That’s below a healthy weight for your height. Aim for at least ${r1(showW(18.5*(h/100)**2))} ${wUnit()}.`; if(kg && a === 'cut' && t >= kg) return 'To lose weight, choose a target below what you weigh now.'; if(kg && a === 'bulk' && t <= kg) return 'To gain weight, choose a target above what you weigh now.'; return ''; }
function goalWeight(){ const g = STATE.goals, a = goalShown(), n = goalNote(); if(a === '' || a === 'maintain' && g.weightGoalKg == null || minor() && g.weightGoalKg == null) return ''; return `${field(`Target weight (${wUnit()})`,numAttr('goalweight',20,700,.1),g.weightGoalKg != null ? r1(showW(g.weightGoalKg)) : null)}<p id="goalnote" class="warn small" style="margin-top:6px">${n}</p><p id="fc" class="mute small">${!n && !(sheet && sheet.type === 'welcome') && forecast() ? forecastText(forecast()) : ''}</p>`; }
function bodyFields(only){
  const p = STATE.profile, inch = p.heightCm ? Math.round(p.heightCm/2.54) : null;
  const part = [`<div class="f"><span class="f-l">What do you eat?</span>${seg('life-diet',DIET_SEG,STATE.life.diet)}</div><div class="f"><span class="f-l">How experienced are you with exercise?</span>${seg('life-exp',EXP_SEG,STATE.life.exp)}<p class="mute small" style="margin-top:6px">${{b:'New: Thali explains more and starts you gently.',i:'Some: you’ve trained for a few months or more.',a:'Experienced: you’ve trained for years and know the main lifts.'}[STATE.life.exp]||'Plans and tips are chosen to match.'}</p></div><div class="f"><span class="f-l">Do you go to a gym?</span>${seg('life-gym',[['y','Yes'],['n','No']],STATE.life.gym)}<p class="mute small" style="margin-top:6px">${STATE.life.gym === 'y' ? 'Gym plans come first in Ready-made plans.' : 'Home workouts come first in Ready-made plans, then running.'}</p></div>`,`<div class="f"><span class="f-l">Sex, used for the energy formula</span>${seg('sex',[['female','Female'],['male','Male']],p.sex)}</div>
  <div class="two">${field('Age',numAttr('profile.age',14,100),p.age)}${field(`Weight (${wUnit()})`,numAttr('weight',20,700,.1),latestKg() != null ? r1(showW(latestKg())) : null)}</div>${perAsk()}
  <div class="f"><span class="f-l">Height</span><div class="hrow">${seg('hunit',[['cm','cm'],['ft','feet']],p.heightUnit === 'ft' ? 'ft' : 'cm')}${p.heightUnit === 'ft' ? `<label class="in"><input ${numAttr('ft',3,8)} value="${inch ? Math.floor(inch/12) : ''}" aria-label="Feet"><i>ft</i></label><label class="in"><input ${numAttr('in',0,11)} value="${inch ? inch%12 : ''}" aria-label="Inches"><i>in</i></label>` : `<label class="in"><input ${numAttr('profile.heightCm',100,250)} value="${p.heightCm||''}" aria-label="Height in centimetres"><i>cm</i></label>`}</div></div>`,`<label class="f"><span>Activity, not counting workouts</span><select data-bind="profile.activityLevel">${Object.keys(ACTIVITY).map(k=> `<option value="${k}" ${p.activityLevel === k ? 'selected' : ''}>${ACTIVITY[k][1]}</option>`).join('')}</select></label>
  ${expecting() ? '<p class="mute small" style="margin-top:14px">Losing or gaining on purpose is off while you’re pregnant. Your target keeps you at the calories you use, before the extra your doctor advises.</p>' : `<div class="f"><span class="f-l">Goal</span>${seg('goal',(minor() ? teenHeavy() ? [['cut','Lose gently']] : [] : [['cut','Lose']]).concat([['maintain',minor() ? 'Stay healthy' : 'Maintain'],['bulk','Gain']]),goalShown())}</div>`}${expecting() ? '' : goalWeight()}${minor() && !expecting() ? `<p class="mute small" style="margin-top:7px">${teenHeavy() ? '<b>Experimental.</b> Under 18, losing is kept to at most 200 kcal a day below what you use, because a growing body needs enough food. The overweight line used here is approximate.' : 'Under 18, losing weight is only offered to someone who is overweight for their age, because a growing body needs enough food. If you’re worried about weight, a doctor is the right person to ask.'}</p>` : ''}
  ${goalShown() === '' || aim() === 'maintain' || minor() ? '' : `<div class="f"><span class="f-l">How fast, per week</span>${seg('rate',[['0.25','¼ kg'],['0.5','½ kg'],['0.75','¾ kg'],['1','1 kg']],String(p.weeklyRateKg))}</div>`}`]; return only === undefined ? part.join('') : part[only];
}
function suggestHtml(){
  const g = STATE.goals, s = suggested(), same = s && s.calorieGoal === g.calorieGoal && s.proteinGoal === g.proteinGoal;
  return s ? `<div style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"><p>Suggested for you: <b>${nf(s.calorieGoal)} kcal</b> with ${s.proteinGoal} g protein, ${s.carbGoal} g carbs, ${s.fatGoal} g fat.</p>${s.floored ? `<p class="mute small" style="margin-top:6px">Your chosen pace would go lower than is generally safe without a doctor, so this stops at ${nf(s.calorieGoal)}.</p>` : ''}${same ? '<p class="mute small" style="margin-top:6px">These are your current targets.</p>' : '<button class="btn main wide" style="margin-top:12px" data-act="usetargets">Use these targets</button>'}</div>` : '<p class="mute small" style="margin-top:14px">Fill in sex, age, weight and height to get suggested targets.</p>';
}
const startText = ()=>{ const s = suggested(); return s ? `Start with ${nf(s.calorieGoal)} kcal` : 'Start'; };
function viewMe(){
  const g = STATE.goals;
  return barHtml('Profile')
  + `<section class="card meal"><div class="head"><h2 style="font-size:calc(19px*var(--fs))">Profiles</h2></div>${PROFILES.list.map(x=>{ const on = x.id === PROFILES.cur; return `<div class="row"><button data-act="${on ? 'pinfo' : 'pgo'}" data-id="${x.id}" ${on ? 'aria-current="true"' : ''}><span class="face ${on ? 'on' : ''}">${faceOf(x)}</span><span class="t"><b>${esc(nameOf(x))}</b><i>${on ? 'In use now' : 'Tap to switch'}</i></span></button><button class="round" data-act="pinfo" data-id="${x.id}" aria-label="${esc(nameOf(x))}: export or delete">${ICON.more}</button></div>`; }).join('')}<div class="row"><button data-act="padd"><span class="face">${ICON.plus}</span><span class="t"><b>Add a profile</b></span></button></div></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">About you</h2><div class="facerow"><span class="face on big">${STATE.profile.photo || STATE.profile.name.trim() ? faceOf(here()) : ICON.me}</span><div class="btns" style="margin:0"><button class="btn" data-act="facepick">${STATE.profile.photo ? 'Change photo' : 'Add photo'}</button>${STATE.profile.photo ? '<button class="btn" data-act="facedrop">Remove</button>' : ''}</div><input type="file" id="facefile" accept="image/*" hidden></div>${field('Name','type="text" data-bind="profile.name" maxlength="60" autocomplete="given-name" placeholder="Optional"',STATE.profile.name)}${bodyFields()}${mumTicks()}
  <div id="suggest">${suggestHtml()}</div></section>
  <section class="card"><h2 style="font-size:calc(19px*var(--fs))">Daily targets</h2><div class="two">${TARGETS.map(([k,l,a,b,st])=>{ const on = STATE.locks.includes(k); return `<div class="lockf">${field(l,numAttr('goals.'+k,a,b,st),g[k])}<button class="${on ? 'on' : ''}" data-act="lock" data-k="${k}" ${pressed(on)} aria-label="Lock ${l}">${on ? ICON.lock : ICON.unlock}</button></div>`; }).join('')}</div><p class="mute small" style="margin-top:8px">Tap a lock to fix a number. Only you can change a locked one. Entering calories, protein, carbs or fat moves the unlocked ones among those four.</p>
  <details><summary>More vitamins and minerals</summary><div class="two">${[['potassiumGoal','Potassium (mg)'],['ironGoal','Iron (mg)'],['vitAGoal','Vitamin A (mcg)'],['vitCGoal','Vitamin C (mg)']].map(([k,l])=> field(l,numAttr('goals.'+k,0,20000),g[k])).join('')}</div></details></section>
  <div class="donebar"><button class="btn main wide" data-act="medone">Done</button></div>`;
}

/* ---------- Pages and panels ----------
   One rule for the whole app: anything quick, a number or two or a yes or no, is a small panel floating at the bottom.
   Everything else opens as a full page with a back arrow. A panel opened from a page floats over that page. */
const PANELS = new Set(['water','workout','fast','note','weigh','metric','steps','setlog','savemeal','confirm','retarget','newprofile','profile','explain','cyday','cyset','cal','pinset','ai','meal','cydel','pad','wconds','sadd','wedit','sown','exedit']), isPage = s=> !PANELS.has(s.type) && !(s.type === 'food' && s.edit);   // a food already in a meal floats; one being looked up gets a page
try{ history.scrollRestoration = 'manual'; }catch(e){}   // the app puts the page back itself
let lastFocus = null, lockY = 0;
function openSheet(s, keep){ oldToast();
  dropAsk();
  if(sheet && keep){ const el = $('sheet'), b = el.querySelector('.body'); sheet.y = b ? b.scrollTop : 0; if(isPage(sheet)) el.querySelectorAll('input').forEach(x=>{ if(x.type !== 'password' && x.type !== 'file') x.setAttribute('value',x.value); }); if(isPage(sheet)) sheet.look = el.innerHTML.replace(/ (id|for|aria-labelledby)="[^"]*"/g,''); stack.push(sheet); } else if(!keep) stack = [];
  if(!sheet){ lastFocus = document.activeElement; lockY = window.scrollY; document.documentElement.classList.add('locked'); document.body.classList.add('has-sheet'); }
  sheet = s; drawSheet(true,true); armBack();
}
/* After a panel or the keyboard closes, an iPhone can go on feeling for buttons where they were before, until the page moves.
   So the page is moved by one point and back. */
function settle(){ [30,380].forEach(t=> setTimeout(()=>{ if(sheet || document.documentElement.classList.contains('keys')) return; const y = window.scrollY; window.scrollTo(0,y > 0 ? y-1 : 1); window.scrollTo(0,y); },t)); }
let rxDraft = null, rtDraft = null;   // a new workout left half-written
/* A new meal goes where it belongs in the day: by its time, or by its usual place. Any other name goes last. */
function placeMeal(m){ const l = STATE.mealSlots.filter(x=> x !== m), r = MEAL_NAMES.indexOf(m.name), at = m.time && l.some(x=> x.time) ? l.findIndex(x=> x.time > m.time) : r < 0 ? -1 : l.findIndex(x=> MEAL_NAMES.indexOf(x.name) > r); if(at >= 0) l.splice(at,0,m); else l.push(m); STATE.mealSlots = l; }
function closeSheet(all){ oldToast(); if(sheet && sheet.fresh && !sheet.kept && sheet.type === 'meal'){ STATE.mealSlots = STATE.mealSlots.filter(x=> x.id !== sheet.id); save(); } if(sheet && sheet.type === 'crop') crop = null; if(sheet && sheet.type === 'routine' && !sheet.id && !sheet.saved && (sheet.text+sheet.name).trim()){ rtDraft = {name:sheet.name,text:sheet.text}; setTimeout(()=> toast('Kept for later. Open it again to finish.'),0); }
  if(sheet && sheet.type === 'recipe' && !sheet.id && !sheet.saved && (sheet.name.trim() || sheet.items.length)){ rxDraft = {type:'recipe',name:sheet.name,serves:sheet.serves,split:sheet.split,items:sheet.items}; setTimeout(()=> toast('Kept for later. Open it again to finish.'),0); }
  micStop();
  stopScan();
  if(!all && stack.length){ sheet = stack.pop(); drawSheet(true); if(sheet.y) $('sheet').querySelector('.body').scrollTop = sheet.y; return; }
  if(!sheet) return;
  sheet = null; stack = [];
  $('sheet').hidden = $('scrim').hidden = $('under').hidden = true; $('sheet').innerHTML = $('under').innerHTML = '';
  document.documentElement.classList.remove('locked'); document.body.classList.remove('has-sheet'); window.scrollTo(0,lockY);
  render();
  if(lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true}); settle();
}
/* Only opening something new moves. Going back, or a page updating itself, is simply there. */
function drawSheet(fresh,enter){
  const el = $('sheet'), was = fresh ? 0 : (el.querySelector('.body')||{}).scrollTop;
  const o = SHEETS[sheet.type](sheet), page = isPage(sheet), under = page ? null : [...stack].reverse().find(isPage), u = $('under');
  u.hidden = !under; if(under){ if(fresh){ u.innerHTML = under.look||''; const b = u.querySelector('.body'); if(b) b.scrollTop = under.y||0; } } else u.innerHTML = '';
  el.innerHTML = `<header>${page ? `<button class="round" data-act="close" aria-label="Back">${ICON.left}</button>` : ''}<h2 id="sheet-title">${o.title}</h2>${page ? '' : `<button class="round" data-act="close" aria-label="Close">${ICON.x}</button>`}</header>${o.pin ? `<div class="pin">${o.pin}</div>` : ''}<div class="body">${o.body}</div>${o.foot ? `<footer>${o.foot}</footer>` : ''}`;
  el.setAttribute('aria-labelledby','sheet-title'); el.classList.toggle('page',page);
  el.hidden = $('scrim').hidden = false;
  if(fresh){ el.style.animation = 'none'; if(enter){ void el.offsetWidth; el.style.animation = ''; } if(o.focus){ const f = $(o.focus); if(f){ f.focus({preventScroll:true}); if(f.tagName === 'INPUT' && f.value) try{ f.select(); }catch(e){} } } else el.focus({preventScroll:true}); }
  else el.querySelector('.body').scrollTop = was;
  if(draft) paintPages();
}
const kv = (k,v,style='')=> `<div class="kv" ${style ? `style="${style}"` : ''}><span>${k}</span><b class="num">${v}</b></div>`;
/* One number to type, beside its name, with the unit after it. */
const amtBox = (label,id,attrs,val,unit,ph = '')=> `<label class="abox"><input id="${id}" ${attrs} value="${val === null || val === undefined ? '' : val}" placeholder="${ph}" aria-label="${label}">${unit ? `<i>${unit}</i>` : ''}</label>`;
const dateRow = ()=> `<label class="abox date"><input aria-label="Date" name="date" type="date" max="${today()}" required value="${date > today() ? today() : date}"></label>`;
const waterSoFar = ()=> `<b class="num">${nf(day(date).water)}</b> <span>of ${nf(STATE.goals.waterGoalMl)} ml</span>`;
const mealSelect = cur=> `<label class="f"><span>Meal</span><select data-chg="meal">${STATE.mealSlots.map(s=> `<option value="${esc(s.id)}" ${s.id === cur ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>`;
const slotName = id=> (STATE.mealSlots.find(s=> s.id === id)||STATE.mealSlots[0]).name;
function slotNow(){ const h = new Date().getHours(), n = STATE.mealSlots.length, i = h < 11 ? 0 : h < 16 ? 1 : h < 19 ? 2 : 3; return STATE.mealSlots[n >= 4 ? i : Math.min(n-1,Math.floor(i*n/4))].id; }

const SHEETS = {
  add(s){
    return {title: s.link ? 'Which food is this?' : s.recipe ? 'Add to your meal' : `Add to ${esc(slotName(s.meal))}${onDay()}`, focus: s.focus ? 'q' : '',
      pin: searchBox(s.f,'q')+filters(s.f), body:`<div id="res">${results(s.f,!s.link)}</div>`,
      foot: s.link ? '' : `<span style="flex:1" id="count">${countText(s)}</span><button class="btn main" style="flex:none" data-act="closeall">Done</button>`};
  },
  food(s){
    const b = resolve(s.ref), q = qtyOf(s,b), n = scale(b.n, finite(q) ? q : 0), edit = s.edit, mine = s.ref.type === 'custom' || s.ref.type === 'meal', pack = s.ref.type === 'pack';
    if(edit) return {title:esc(b.name), body:`<div class="card size edit"><div class="amount"><button class="round" data-act="step" data-n="-1" aria-label="Less">${ICON.minus}</button><input id="amt" type="number" inputmode="decimal" min="0" step="any" value="${Math.round(s.amt*100)/100}" aria-label="Amount"><button class="round" data-act="step" data-n="1" aria-label="More">${ICON.plus}</button></div><p class="mute" id="amt-note">${amtNote(s,b)}</p>${unitChips(s,b)}</div>
      ${amtChips(s,b)}
      <div class="card" id="facts">${factsHtml(n)}</div><div id="fit">${fitHtml(b,q,s)}</div>${mealSelect(s.meal)}
      <details><summary>More about this food</summary><div><div id="allnut">${allNut(n)}</div><p class="mute small" style="margin-top:8px">${SRC_TEXT[b.src]}${b.url ? ` (<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.site||'source')}</a>)` : ''}</p>${mine ? `<div class="btns"><button class="btn" data-act="editmine">Edit it</button><button class="btn warn" data-act="forget" data-t="${s.ref.type}" data-id="${esc(s.ref.id)}">Delete from my ${s.ref.type === 'meal' ? 'meals' : 'foods'}</button></div>` : pack ? '<button class="link" data-act="fixpack">My packet says something different</button>' : ''}</div></details>`,
      foot:`<button class="btn warn" data-act="delentry">Remove</button><button class="btn main" data-act="commit">Save</button>`};
    return {title:esc(b.name), body:`<p class="facts">${mark(b.diet)}<span>${esc(b.sub === RAW ? 'Raw ingredient' : b.sub)}, ${esc(b.kind)}</span>${starBtn(b.ref,b.name,'round')}</p>
      ${mine && (!s.pickFor || s.ref.type === 'custom') ? `<button class="btn wide" style="margin-top:10px" data-act="editmine">${ICON.edit} ${s.ref.type === 'meal' ? 'Edit name and foods' : 'Edit name and numbers'}</button>` : ''}
      <div id="fit">${fitHtml(b,q,s)}</div>
      ${(ph=> `<div class="look ${ph ? '' : 'solo'}">${ph ? `<figure><span class="shot" role="img" aria-label="Photo of ${esc(b.name)}" style="--x:${ph.i%10};--y:${Math.floor(ph.i/10)};--rows:${Math.ceil(PHOTOS.length/10)}"></span>${ph.own ? '' : '<figcaption>A similar dish</figcaption>'}</figure>` : ''}<div class="card size"><div class="amount"><button class="round" data-act="step" data-n="-1" aria-label="Less">${ICON.minus}</button><input id="amt" type="number" inputmode="decimal" min="0" step="any" value="${Math.round(s.amt*100)/100}" aria-label="Amount"><button class="round" data-act="step" data-n="1" aria-label="More">${ICON.plus}</button></div>
        <p class="mute" id="amt-note">${amtNote(s,b)}</p>${unitChips(s,b)}</div></div>`)(photoOf(b))}
      ${amtChips(s,b)}
      <div class="card" id="facts">${factsHtml(n)}</div>${s.ref.type === 'custom' && gapIn(b.n,b.name) ? '<div class="note stop"><p>Protein, carbs and fat don’t account for these calories, so one may be missing. Tap Edit name and numbers to fix it.</p></div>' : ''}
      ${s.ref.type === 'meal' && !s.pickFor ? `<h3 class="title">What’s in it</h3><div class="card" style="margin-top:6px;padding:4px 16px">${(STATE.customMeals.find(m=> m.id === s.ref.id)||{items:[]}).items.map(i=>{ const x = resolve(i.ref); return x ? kv(esc(x.name),`${Math.round(x.grams*i.qty)} g`) : ''; }).join('')}</div>` : ''}
      ${s.pickFor ? '' : mealSelect(s.meal)}
      <details><summary>All nutrients in this amount</summary><div id="allnut">${allNut(n)}</div></details>
      <p class="mute small" style="margin-top:8px">${SRC_TEXT[b.src]}${b.url ? ` (<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.site||'source')}</a>)` : ''}${b.src === 'r' ? '. Home cooking varies most in oil and salt.' : ''}</p>
      ${s.ref.type === 'meal' && !s.pickFor ? '<button class="btn wide" style="margin-top:14px" data-act="sharemeal">Share this meal</button>' : ''}${mine && !s.pickFor ? `<div class="btns"><button class="btn warn" data-act="forget" data-t="${s.ref.type}" data-id="${esc(s.ref.id)}">Delete from my ${s.ref.type === 'meal' ? 'meals' : 'foods'}</button></div>` : pack && !s.pickFor ? '<button class="link" data-act="fixpack">My packet says something different</button>' : ''}`,
      foot: edit ? `<button class="btn warn" data-act="delentry">Remove</button><button class="btn main" data-act="commit">Save</button>` : `<button class="btn main" data-act="commit">${s.pickFor ? s.ri != null ? 'Save amount' : 'Add to meal' : LEVELS[(fit(b,finite(q) ? q : 0)||{level:'good'}).level] >= LEVELS.limit ? 'Add anyway' : `Add to ${esc(slotName(s.meal))}`}</button>`};
  },
  energy(){ return {title:'Calories', body:energyHtml(), foot:'<button class="btn main" data-act="go" data-v="nutrients">All nutrients</button>'}; },
  workout(s){
    const m = MOVES[s.mi]; return {title:'Add activity', body:`<form id="f-workout"><label class="f amtrow sel"><span>Activity</span><select id="wsel" name="move">${MOVES.map((x,i)=> `<option value="${i}" ${i === s.mi ? 'selected' : ''}>${x[0]}</option>`).join('')}<option value="other" ${s.mi === -1 ? 'selected' : ''}>Something else</option></select></label>
      ${m ? '' : `<label class="f"><span>Name</span><input name="name" type="text" maxlength="60" required></label>`}
      <div class="two"><label class="f"><span>Minutes</span><input id="wmin" name="min" type="number" inputmode="numeric" min="1" max="1440" required value="${s.min||''}"></label><label class="f"><span>Calories</span><input id="wkcal" name="kcal" type="number" inputmode="numeric" min="0" max="10000" value="${s.kcal||''}" placeholder="0"></label></div>
      <p class="mute small" style="margin-top:8px">${m ? 'Worked out from your weight. Change it if your watch says otherwise.' : 'Enter the calories if you know them.'}</p><button class="btn main wide" style="margin-top:16px">Add</button></form>`}; },
  setlog(s){
    const e = day(date).session.ex[s.i], prev = lastSets(e.name,date), cardio = e.kind === 'cardio', bw = ownWeight(e.name) > .6;
    const step = (id,label,by)=> `<div class="f"><label class="f-l" for="${id}">${label}</label><div class="amount"><button type="button" class="round" data-act="nudge" data-for="${id}" data-n="-${by}" aria-label="Less">${ICON.minus}</button><input id="${id}" type="number" inputmode="decimal" min="0" step="any" data-set="${id}" value="${s[id] == null ? '' : s[id]}" placeholder="0"><button type="button" class="round" data-act="nudge" data-for="${id}" data-n="${by}" aria-label="More">${ICON.plus}</button></div></div>`;
    const next = cardio ? null : advice(e), warm = !cardio && s.j === 0 && !e.done[0] && barbell(e.name) && s.kg > (imp() ? 90 : 40);
    return {title:esc(e.name), body:`${restHtml()}${watch(e.name,true)}<p class="mute">${cardio ? '' : `Set ${s.j+1} of ${e.sets}${e.lo ? `, ${e.lo}${e.hi > e.lo ? ` to ${e.hi}` : ''} ${holds(e.name) ? 'seconds' : 'reps'}` : ''}. `}${prev ? `Last time: ${runs(prev.log.map(l=> kgText(e,l)))}.` : ''}</p>${next ? `<div class="aim"><b class="num">Aim for ${goText(next)}</b><p>${next.why}</p></div>` : ''}
      ${cardio ? step('min','Minutes',5) : holds(e.name) ? step('reps','Seconds',5) : step('kg',`${perHand(e.name) ? 'Weight of each dumbbell' : bw ? 'Added weight' : 'Weight'} (${wUnit()})`,imp() ? 5 : 2.5)+`<p class="mute small num" id="plates" style="margin-top:6px">${platesText(e.name,s.kg)}</p>`+step('reps','Reps',1)}
      ${warm ? `<details><summary>Warm-up sets</summary><p class="num">${[[.4,10],[.6,5],[.8,2]].map(([f,r])=>{ const st = imp() ? 5 : 2.5; return `${r1(Math.max(imp() ? 45 : 20,Math.round(s.kg*f/st)*st))} ${wUnit()} × ${r}`; }).join(', then ')}. Rest a minute between them.</p></details>` : ''}
      <div class="f"><span class="f-l">How hard did you push?</span><div class="rpe" role="group">${Array.from({length:10},(_,i)=> `<button type="button" data-act="rpe" data-v="${i+1}" ${pressed(s.rpe === i+1)}>${i+1}</button>`).join('')}</div><p class="mute small" id="rpe-t" style="margin-top:7px">${rpeText(s.rpe,cardio)}</p></div>
      <button class="link" data-act="setskip" style="margin-top:4px">${e.done[s.j] ? 'Clear this set' : 'Tick without details'}</button>${!cardio && liftLog(e.name).length ? `<button class="link" data-act="lift" data-name="${esc(e.name)}" style="margin:4px 0 0 18px">Progress</button>` : ''}`, foot:`<button class="btn main" data-act="setsave">Save ${cardio ? '' : 'set'}</button>`}; },
  lift(s){ const x = lifts().find(l=> l.e.name.toLowerCase() === s.name.toLowerCase()); if(!x) return {title:esc(s.name), body:'<p class="mute">No sets logged yet.</p>'};
    const hd = holds(x.e.name), u = x.weighted ? wUnit() : hd ? 'seconds' : 'reps', best = x.pts.reduce((a,b)=> b.v > a.v ? b : a), all = x.log.flatMap(d=> d.log.map(l=>({...l,date:d.date}))), heavy = all.filter(l=> l.kg).sort((a,b)=> b.kg-a.kg || b.reps-a.reps)[0], next = nextLift(x.e,x.log.slice(0,4),stepFor(x.e)), w = works(x.e)||{}, set = l=> `${l.kg ? `${r1(l.kg)} ${wUnit()} × ` : ''}${l.reps}${hd ? ' sec' : l.kg ? '' : ' reps'}${l.rpe ? ` @ ${l.rpe}` : ''}`;
    return {title:esc(x.e.name), body:`<div class="card" style="margin-top:4px"><div class="big num">${r1(best.v)}<small>${u}, ${x.weighted ? 'estimated one-rep best' : hd ? 'longest hold' : 'most reps in a set'}</small></div>${lineChart(x.pts,v=> v,u,null,false)}</div>
      ${next ? `<div class="aim"><b class="num">Next time: ${goText(next)}</b><p>${next.why}</p></div>` : ''}
      <div class="card">${kv('Best day',shortDate(best.date))}${heavy ? kv('Heaviest set',set({...heavy,rpe:0})) : ''}${kv('Sessions',x.log.length)}${Object.keys(w).length ? kv('Works',Object.keys(w).sort((a,b)=> w[b]-w[a]).join(', ')) : ''}</div>
      <h3 class="title">History</h3><div class="card" style="margin-top:6px;padding:4px 16px">${x.log.slice(0,20).map(d=> `<div class="hist"><b>${shortDate(d.date)}</b><span class="num">${runs(d.log.map(set))}</span></div>`).join('')}</div><p class="mute small" style="margin-top:10px">The estimate is weight × (1 + reps ÷ 30). It’s a guide to your progress, not a weight to try without a spotter.</p>`}; },
  speak(s){ if(s.done) return sayDone(s); const n = (s.items||[]).length, kc = (s.items||[]).reduce((t,i)=> t+(i.ref ? resolve(i.ref).n.kcal*i.q : 0),0);
    return {title:'Say what you ate or did', body:`${voiceSeg()}${micBtn('saybox')}<label class="f"><span>What was heard. You can fix it here.</span><textarea id="saybox" data-say style="height:92px" placeholder="${STATE.goals.voice === 'en' ? 'Two roti, one bowl of dal and curd' : 'दो रोटी, एक कटोरी दाल और दही'}">${esc(s.text||'')}</textarea></label>
      <div id="sayout">${sayRows(s)}</div>`, foot:`<span style="flex:1" id="saysum">${s.items.some(i=> i.ref) ? `<b>${nf(kc)}</b> kcal` : ''}</span><button class="btn main" id="saygo" style="flex:none" data-act="saysave" ${n || (s.missed||[]).length ? '' : 'disabled'}>Add</button>`}; },
  easy(s){ const p = STATE.profile, stop = coachStop(), t = hearTrouble(s.pain||''), l = hear(s.like||''), opt = (k,o,v)=> seg('easy-'+k,o,String(v));
    if(stop) return {title:'Speak and make a plan', body:`<p>${stop[0]}</p>${stop[1] ? `<button class="btn main wide" style="margin-top:14px" data-act="tome">${stop[2]}</button>` : ''}`};
    if(minor()) return {title:'Speak and make a plan', body:'<p>This plan is for adults. Under 18, use “Make my plan” instead.</p>'};
    return {title:'Speak and make a plan', body:`${voiceSeg()}<h3 class="title">1. What troubles you?</h3><p class="mute small">Pain or illness, such as knee pain, ankle pain, thyroid or sugar.</p>${micBtn('painbox')}<textarea id="painbox" data-easy="pain" class="saybox" placeholder="घुटने और टखने में दर्द, थायराइड">${esc(s.pain||'')}</textarea><p class="pills" id="painout">${painPills(s)}</p>
      <h3 class="title">2. What do you like to eat?</h3><p class="mute small">Name as many foods as you like. The plan is built from them.</p>${micBtn('likebox')}<textarea id="likebox" data-easy="like" class="saybox" placeholder="रोटी, मूंग दाल, लौकी, दही, पोहा, पपीता">${esc(s.like||'')}</textarea><p class="pills" id="likeout">${likePills(s)}</p>
      <div class="f"><span class="f-l">What do you eat?</span>${seg('life-diet',DIET_SEG,STATE.life.diet)}</div><div class="f"><span class="f-l">Where will you exercise?</span>${opt('place',[['home','At home'],['gym','Gym']],s.place||'home')}</div><h3 class="title">3. What can you do?</h3><p class="mute small">Such as “I can walk at home and cycle for 10 minutes. I can’t sit on the floor.”</p>${micBtn('canbox')}<textarea id="canbox" data-easy="cansay" class="saybox" placeholder="घर पर चल सकती हूँ, साइकिल 10 मिनट, ज़मीन पर नहीं बैठ सकती">${esc(s.cansay||'')}</textarea><div id="canout">${canOut(s)}</div>
      <p class="mute small" style="margin-top:12px">Made on this phone, without AI. If you take medicine for sugar, thyroid, blood pressure or the heart, show the plan to your doctor before you start.</p>`, foot:'<button class="btn main" data-act="easygo">Make my plan</button>'}; },
  prog(s){ const p = PROGS[s.k], o = s.o, block = progStop(s.k), pr = progFrom(s), wk = pr && progWeekOf(pr,0), opt = (k,l,v)=> `<div class="f">${l ? `<span class="f-l">${l}</span>` : ''}${seg('popt-'+k,v,String(o[k]))}</div>`;
    if(block && block[0] === 'stop') return {title:p.n, body:`<p>${block[1]}</p>`};
    const lbl = {sq:'Squat',bp:'Bench press',dl:'Deadlift'}, ticks = g=> JOINT_TICKS.filter(t=> t[2] === g).map(t=>{ const on = p.g === 'joint' && o.t.includes(t[0]); return `<button class="incl" style="margin-top:0" data-act="ptick" data-k="${t[0]}" ${pressed(on)}><span class="box">${ICON.check}</span><span>${t[1]}</span></button>${on && t[3] ? `<p class="tip2">${t[3]}</p>` : ''}`; }).join('');
    return {title:p.n, body:`<p>${p.w}</p>${stopsNow()}${block ? `<div class="note stop"><p>${block[1]}</p></div>` : ''}${p.opts ? p.opts.map(([id,l,v])=> `<div class="f"><span class="f-l">${l}</span><div class="${v.length > 5 ? 'quick wrap' : 'seg'}">${v.map(([x,t])=> `<button ${v.length > 5 ? 'class="chip"' : ''} data-act="popt" data-k="${id}" data-v="${x}" ${pressed(o[id] === x)}>${t}</button>`).join('')}</div></div>`).join('')+(LEVEL_SAY[o.level] && !/^(pull|hs|aerial)$/.test(s.k) ? `<p class="mute small" style="margin-top:10px">${LEVEL_SAY[o.level]}</p>` : '')+(p.info ? `<p class="mute small" style="margin-top:10px">${p.info(o)}</p>` : '')+(p.guide ? `<button class="link" data-act="guide" data-k="${p.guide}" style="margin-top:4px">What to eat with ${GUIDES[p.guide][0]}</button>` : '') : ''}
      ${p.g === 'run' && !p.opts ? opt('pace','Your easy pace, minutes for 1 km',[['6','6'],['7','7'],['7.5','7½'],['8.5','8½'],['10','10']])+'<p class="mute small" style="margin-top:7px">Easy means you can talk. Not sure? Leave it at 7½.</p>' : ''}
      ${s.k === 'pl' ? `<h3 class="title">The most you’ve lifted once (${wUnit()})</h3><div class="card" style="margin-top:6px">${['sq','bp','dl'].map(k=> `<label class="f"><span>${lbl[k]}</span><input type="number" inputmode="decimal" min="1" step="any" data-pl="${k}" value="${o[k]||''}"></label>`).join('')}<p class="mute small" style="margin-top:10px">Filled in from your logged sets where possible. If you’re unsure, go lower. Every weight is worked out from these.</p></div>` : ''}
      ${p.g === 'joint' ? `<h3 class="title">Where it hurts</h3><div class="card" style="margin-top:6px;padding:6px 16px">${ticks('Where it hurts')}</div><h3 class="title">Your health</h3><div class="card" style="margin-top:6px;padding:6px 16px">${ticks('Your health')}</div>${opt('place','Where will you train?',[['home','At home'],['gym','Gym']])}${opt('level','How strong do you feel now?',[['0','Just starting'],['1','Fairly'],['2','Strong']])}${canPick(o.can)}${opt('mins','Minutes you can move before it hurts or tires you',MINS)}${opt('floor','Can you get down to the floor and back up?',[['y','Yes'],['n','No, or it’s hard']])}${o.place === 'home' ? opt('band','Do you have a resistance band?',[['y','Yes'],['n','No']]) : ''}${opt('days','Days a week',[['3','3'],['4','4'],['5','5'],['6','6']])}
        <div class="card"><h3 style="font-size:calc(17px*var(--fs))">For your weight</h3><p style="margin-top:6px">Losing even 5% of your weight noticeably eases knee and hip pain. This program burns some calories, but food does most of the work, so set a gentle target too.</p><button class="link" data-act="tome">Set my target</button></div><p class="mute small" style="margin-top:10px">At home you need a sturdy chair and a resistance band. If getting down to the floor is hard, do those exercises on a firm bed. Stop and get help for chest pain, fainting, or a joint that’s hot and swollen.</p>` : ''}
      ${p.screen ? `<div class="card screen"><h3 style="font-size:calc(17px*var(--fs))">See a doctor first if any of these is true</h3><ul class="dots">${p.screen(o).map(x=> `<li>${x}</li>`).join('')}</ul><button class="incl" data-act="pclear" ${pressed(!!s.clear)}><span class="box">${ICON.check}</span><span>None of these is true for me</span></button></div>` : ''}
      <div class="f"><span class="f-l">Start</span>${seg('pwhen',[['this','This week'],['next','Next Monday']],s.when)}</div>
      <div id="wk1">${wk ? `<h3 class="title">Your first week</h3>${WEEKORDER.map(i=> wk[i] ? dayCard(wk[i],i) : '').join('')}<button class="btn wide" style="margin-top:12px" data-act="progweeks">See all ${p.weeks} weeks</button>` : '<p class="mute" style="margin-top:14px">Enter all three lifts to see your first week.</p>'}</div>
      <h3 class="title">Based on</h3><div class="card" style="margin-top:6px">${progLinks(p.src ? p.src(o) : p.s)}<p class="mute small" style="margin-top:6px">Put together from this guidance. It hasn’t been checked by a coach or physiotherapist.</p></div>`, foot:`<button class="btn main" data-act="progstart" ${wk && (!p.screen || s.clear) ? '' : 'disabled'}>Start this program</button>`}; },
  progall(s){ const p = s.p, g = PROGS[p.k], now = STATE.prog === p ? Math.floor(progDays(today())/7) : -1; return {title:g.n, body:Array.from({length:g.weeks},(_,w)=>{ const d = progWeekOf(p,w); return `<details ${w === Math.max(0,now) ? 'open' : ''}><summary>Week ${w+1}${w === now ? ', this week' : ''}${LONG_RUN[p.k] ? `: longest ${LONG_RUN[p.k][w]} km` : ''}</summary><div>${WEEKORDER.map((i,j)=> d[i] ? dayCard(d[i],i,addDays(p.start,(w+(p.rep||[]).filter((r,n)=> r <= addDays(p.start,(w+n)*7)).length)*7+j)) : '').join('')}</div></details>`; }).join('')}; },
  progday(s){ const d = progDay(s.d); return {title:d ? esc(d.name) : 'Rest day', body:d ? dayCard(d,dateOf(s.d).getDay(),s.d)+'<p class="mute small" style="margin-top:10px">Once you start it, you can log each part as usual.</p>' : ''}; },
  planview(s){ const p = PLANS.find(x=> x.id === s.id), ms = muscleSets((p.solo ? Object.keys(p.r) : Object.values(p.days)).flatMap(d=> parseRoutine(p.r[d][1]).map(e=>({e,n:e.sets})))).m, taken = Object.values(STATE.week).length;
    return {title:p.n, body:`<p>${p.w}</p>${p.solo ? '' : stopsNow()}${Object.keys(p.r).map(k=> `<div class="card"><h3 style="font-size:calc(17px*var(--fs))">${p.r[k][0]}</h3><p class="mute small">${Object.keys(p.days).filter(d=> p.days[d] === k).map(d=> WEEKDAYS[d]).join(' and ')}</p>${parseRoutine(p.r[k][1]).map(exLine).join('')}</div>`).join('')}
      <div class="card"><h3 style="font-size:calc(17px*var(--fs))">${p.solo ? 'Sets for each muscle' : 'Sets a week'}</h3>${MUSCLES.filter(m=> ms[m]).map(m=> kv(m,r1(ms[m]))).join('')}</div>
      <div class="card"><p><b>Starting out:</b> pick a weight you could lift 2 or 3 more times than the plan asks. Learn each movement with light weights first. Thali tells you when to add more.</p><p style="margin-top:8px"><b>Stop</b> if you feel sharp pain, chest pain or dizziness. If you have a heart, joint or blood pressure problem, or you’re pregnant, ask your doctor before you start.</p></div>${p.solo ? '<p class="mute small" style="margin-top:10px">These are added to your workouts, where you can edit them and pick one on the day. Your weekly plan doesn’t change.</p>' : taken ? '<p class="mute small" style="margin-top:10px">This replaces your weekly plan. Your own workouts stay.</p>' : ''}`, foot:`<button class="btn main" data-act="planuse">${p.solo ? 'Add to my workouts' : 'Use this plan'}</button>`}; },
  routine(s){ const ex = parseRoutine(s.text);
    return {title:s.id ? 'Edit workout' : 'New workout', body:`<label class="f"><span>Name</span><input id="rtname" type="text" maxlength="60" value="${esc(s.name)}" placeholder="Back + Biceps"></label><label class="f"><span>Exercises, one on each line</span><textarea id="rttext" style="height:230px" placeholder="Pull-ups 3 sets&#10;Barbell row 3 x 6-10&#10;Treadmill 15 min">${esc(s.text)}</textarea></label><div class="mute" id="rtsum" style="margin-top:8px">${s.text.trim() ? rtSum(ex) : 'You can paste a list. Add reps like 3 x 8-12 if you want to aim for them. Start a line with + to pair it with the one above, as a superset.'}</div>${s.id ? `<button class="link" style="color:var(--chilli);margin-top:6px" data-act="rtdel">Delete this workout</button>` : ''}`, foot:`<button class="btn main" data-act="rtsave">Save</button>`}; },
  steps(){ const d = day(date), x = stepEnergy(date); return {title:'Steps', focus:'stepval', body:`<form id="f-steps" class="orow">${amtBox(date === today() ? 'So far today' : 'That day','stepval','name="v" type="text" inputmode="numeric" maxlength="40" autocomplete="off"',d.steps||'','','0')}<button type="button" class="btn" data-act="steppaste">Paste</button><button class="btn main">Save</button></form>${d.active || d.steps ? `<details><summary>What this adds</summary><div>${d.active ? activeCard(d,burn(date)) : d.steps ? `<div class="card" style="margin-top:14px">${kv('Distance',`about ${r1(x.km)} km`)}${kv('Walking',nf(x.all)+' kcal')}${bmr() ? kv('Already in your target',nf(Math.min(x.all,Math.round(neat())))+' kcal') : ''}${x.walks ? kv('Walks you logged',nf(x.walks)+' kcal') : ''}${kv('Added to your target',nf(x.extra)+' kcal')}<p class="mute small">An estimate from your height and weight, kept on the low side.</p></div>` : ''}</div></details>` : ''}
      <details><summary>Where to find your steps</summary><div>${STATE.goals.lang === 'hi' ? HI_STEPS : `<ol class="steps"><li>Open <b>Google Health</b>. It’s free, and it used to be called Fitbit.</li><li>Copy or note the number of steps for ${date === today() ? 'today' : 'that day'}.</li><li>Come back here, tap <b>Paste</b>, then <b>Save</b>.</li></ol><p>Your phone or watch counts the steps, so keep it on you when you walk. Fill in everything else, like weight and sleep, under <b>Body measurements</b> on Today.</p>`}</div></details>`}; },
  hfile(x){ const cut = x.r ? addDays(today(),1-x.span) : '';
    if(x.stage === 'work') return {title:'Bring in health data', body:`<p id="hpct" role="status">Reading your file…</p><p class="mute" style="margin-top:8px">A few years of data can take a minute or two. Keep Thali open.</p>`};
    if(x.stage === 'check') return {title:'Check your health data', body:`<div class="f" style="margin-top:0"><span class="f-l">How far back</span>${seg('hspan',[['30','30 days'],['90','90 days'],['365','1 year'],['730','2 years']],String(x.span))}</div><div class="card" style="margin-top:14px;padding:6px 16px">${Object.keys(PHONE_KINDS).filter(k=> x.r.days[k]).map(k=>{ const [l,u] = PHONE_KINDS[k], ds = Object.keys(x.r.days[k]).filter(d=> d >= cut && d <= today()).sort(), v = ds.length ? x.r.days[k][ds[ds.length-1]] : null; return `<button class="incl" style="margin-top:0" data-act="hkind" data-k="${k}" ${ds.length ? '' : 'disabled'} ${pressed(!!ds.length && !x.off[k])}><span class="box">${ICON.check}</span><span><b style="display:block;font-weight:600">${l}</b><span class="mute small">${ds.length ? `<span>${ds.length} ${ds.length === 1 ? 'day' : 'days'}, latest</span> ${k === 'bp' ? v.join('/') : k === 'weight' ? `${r1(showW(v))} ${wUnit()}` : `${v >= 1000 ? nf(v) : v} ${u}`}` : 'Nothing in this time'}</span></span></button>`; }).join('')}</div>
      <p class="mute small" style="margin-top:12px">Numbers you already logged stay. For steps, distance and active energy, the higher number is kept.</p>`, foot:`<button class="btn main" data-act="hbring" ${Object.keys(x.r.days).some(k=> !x.off[k] && Object.keys(x.r.days[k]).some(d=> d >= cut && d <= today())) ? '' : 'disabled'}>Add these</button>`};
    return {title:'Bring in health data', body:`${x.msg ? `<p class="warn" role="alert" style="margin-bottom:12px">${x.msg}</p>` : ''}<p>Your iPhone can save all your Health data as one file, and Thali reads that file here on your phone.</p>
      <ol class="steps">${STATE.goals.lang === 'hi' ? HI_EXPORT : '<li>Open the <b>Health</b> app and tap your picture at the top right.</li><li>Scroll down and tap <b>Export All Health Data</b>. It can take a few minutes.</li><li>Tap <b>Save to Files</b>.</li><li>Come back and choose <b>export.zip</b>.</li>'}</ol>
      <p class="mute small">Brings in steps, active energy, distance, weight, body fat, waist, sleep, resting heart rate, blood pressure and a few more, one number a day. Workouts, ECGs, glucose and medical records are left out. The file never leaves your phone.</p><p class="mute small" style="margin-top:8px"><b>Using a Fitbit?</b> <span>In the Google Health app (it used to be called Fitbit), let it share with Apple Health first.</span></p><input type="file" id="phonefile" accept=".zip,.xml,application/zip,application/x-zip-compressed" hidden>`, foot:'<button class="btn main" data-act="hpick">Choose the file</button>'}; },
  hcheck(x){ return {title:'Check your health data', body:`<p class="mute">For ${date === today() ? 'today' : longDate(date)}. Untick anything that looks wrong.</p><div class="card" style="margin-top:12px;padding:6px 16px">${x.got.map((g,i)=>{ const h = HEALTH_LINES.find(z=> z[0] === g.k); return `<button class="incl" style="margin-top:0" data-act="htick" data-i="${i}" ${pressed(g.on)}><span class="box">${ICON.check}</span><span>${h[2]}: <b class="num">${g.k === 'bp' ? `${g.v}/${g.v2} mmHg` : g.k === 'weight' ? `${r1(showW(g.v))} ${wUnit()}` : `${g.v >= 1000 ? nf(g.v) : g.v} ${h[3]}`}</b></span></button>`; }).join('')}</div>${isApple() && x.last ? `<details><summary>Something missing?</summary><p><span>The last thing your shortcut copied was</span> <b>${esc(x.last.trim())}</b>. <span>If a popup stopped it, open the shortcut and delete the next Find Health Samples block after that one, but keep its Text. You only do this once, and the rest will then come through.</span></p></details>` : ''}`, foot:`<button class="btn main" data-act="hsaveall" ${x.got.some(g=> g.on) ? '' : 'disabled'}>Add these</button>`}; },
  health(s = {}){ const d = day(date), b = burn(date);
    return {title:'Health data', body:`<p>Bring in the day’s numbers from Apple Health. Anything your phone doesn’t have stays blank.</p>${isApple() && date === today() ? '<button type="button" class="btn main wide" style="margin-top:12px" data-act="hrun">Get today’s numbers</button><p class="mute small" style="margin:6px 0 0">This starts your shortcut named Thali. When it’s done, come back and tap Paste.</p>' : ''}<button type="button" class="btn ${isApple() && date === today() ? '' : 'main '}wide" style="margin-top:12px" data-act="hpaste">Paste from Apple Health</button><button type="button" class="btn wide" style="margin-top:10px" data-act="hfile">Bring in health data</button><form id="f-health"><label class="f"><span>Or paste or type it here</span><textarea id="hval" name="v" rows="5" enterkeyhint="enter" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Active: 320&#10;Steps: 6500&#10;Weight: NA&#10;Sleep: NA&#10;Heart: NA">${d.active||''}</textarea></label><p class="mute small" style="margin-top:6px">One line for each. Write NA or leave a line out if you have no number, and it stays blank. A number alone is active energy.</p><button class="btn main wide" style="margin-top:12px;background:var(--well);color:var(--ink)">Save</button></form>
      ${activeCard(d,b)}
      <details ${d.active && !s.setup ? '' : 'open'}><summary>Set up the shortcut, once</summary><div><button type="button" class="incl" style="margin:0 0 12px" data-act="watch" ${pressed(STATE.goals.watch)}><span class="box">${ICON.check}</span><span>I wear a smartwatch or smart band</span></button><p>${STATE.goals.watch ? 'This is the full shortcut, for everything a watch or band records.' : 'This is the short one, for what a phone records by itself. Tick the box above to see the full one.'}</p><ol class="steps"><li>Open Apple’s Shortcuts app and tap +. Name the shortcut exactly Thali.</li><li>Add Find Health Samples with the type Active Energy and Start Date is today. Under it, add Calculate Statistics and choose Sum.</li><li>Do step 2 again for Steps, and again for Walking + Running Distance.</li><li><span>Add a Text action, paste this into it, and put each Sum after its name. Then add Copy to Clipboard.</span><button type="button" class="btn" style="display:block;margin:8px 0" data-act="hcopy">Copy the text</button></li>${STATE.goals.watch ? `<li><span>For sleep, add Find Health Samples with the type Sleep and Start Date in the last 1 day. Add two filters: Value is not Awake, and Value is not In Bed. Then add Calculate Statistics: Sum of Duration.</span> <span>Add a Text with the first Text at the top, then this word with the Sum after it. Then add Copy to Clipboard.</span><button type="button" class="btn" style="display:block;margin:8px 0" data-act="copytext" data-t="Sleep: ">Sleep:</button></li><li><span>For each line below, in this order, add three actions: Find Health Samples (today, latest first, limit 1), Text, and Copy to Clipboard. In each Text, put the Text before it at the top, then the word shown with the sample after it. Skip any you never record.</span><div class="hlist"><div class="copyrow"><b>Resting Heart Rate</b><button type="button" class="btn" data-act="copytext" data-t="Heart: ">Heart:</button></div><div class="copyrow"><b>Heart Rate Variability</b><button type="button" class="btn" data-act="copytext" data-t="HRV: ">HRV:</button></div><div class="copyrow"><b>Respiratory Rate</b><button type="button" class="btn" data-act="copytext" data-t="Breathing: ">Breathing:</button></div><div class="copyrow"><b>Blood Oxygen</b><button type="button" class="btn" data-act="copytext" data-t="Oxygen: ">Oxygen:</button></div><div class="copyrow"><b>Weight</b><button type="button" class="btn" data-act="copytext" data-t="Weight: ">Weight:</button></div><div class="copyrow"><b>Cardio Fitness</b><button type="button" class="btn" data-act="copytext" data-t="Cardio fitness: ">Cardio fitness:</button></div><div class="copyrow"><b>Body Fat Percentage</b><button type="button" class="btn" data-act="copytext" data-t="Body fat: ">Body fat:</button></div><div class="copyrow"><b>Waist Circumference</b><button type="button" class="btn" data-act="copytext" data-t="Waist: ">Waist:</button></div><div class="copyrow"><b>Blood Pressure Systolic</b><button type="button" class="btn" data-act="copytext" data-t="Systolic: ">Systolic:</button></div><div class="copyrow"><b>Blood Pressure Diastolic</b><button type="button" class="btn" data-act="copytext" data-t="Diastolic: ">Diastolic:</button></div></div></li>` : ''}</ol><p>Each day: open this page, tap Get today’s numbers, come back and tap Paste from Apple Health. The first time, allow Shortcuts to read Health.</p>${STATE.goals.watch ? `<p style="margin-top:12px"><b>A popup says there are no samples?</b> <span>The shortcut stops there, but everything above that item is already copied, so come back and paste. Then open the shortcut and delete only that item’s Find Health Samples block, and for sleep its Calculate Statistics too. Keep its Text. You do this once, and everything else then comes through with that line blank.</span></p><p style="margin-top:12px"><b>Using a Fitbit?</b> <span>In the Google Health app, open your profile, then Partner apps, and connect Apple Health. Its numbers then come through the same shortcut.</span></p>` : `<p style="margin-top:12px"><b>A popup says there are no samples?</b> <span>Your phone doesn’t record that item. Delete its Find Health Samples and Calculate Statistics blocks, but keep the Text. Its line then stays blank.</span></p><p style="margin-top:12px"><b>Already made the long one?</b> <span>Delete everything after the first Copy to Clipboard.</span></p>`}<p class="mute small" style="margin-top:12px">Don’t want to make a shortcut? Bring in health data reads everything from one Apple Health file.</p></div></details>`}; },
  cal(s){ const cutting = aim() === 'cut' && !minor(), mark_ = (k,l)=>{ if(!l || k >= today()) return ''; return (cutting ? Math.round(totals(k).kcal-budget(k)) <= 0 : onDiet(k)) ? 'good' : 'bad'; }; const [y,m] = s.ym.split('-').map(Number), first = new Date(y,m-1,1), lead = (first.getDay()+6)%7, n = new Date(y,m,0).getDate(), t = today();
    return {title:first.toLocaleDateString(LOC(),{month:'long',year:'numeric'}), body:`<div class="calnav"><button class="round" data-act="calmove" data-n="-1" aria-label="Previous month">${ICON.left}</button><button class="btn" data-act="setday" data-d="${t}">Today</button><button class="round" data-act="calmove" data-n="1" ${s.ym >= t.slice(0,7) ? 'disabled' : ''} aria-label="Next month">${ICON.right}</button></div>
      <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=> `<span>${x}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({length:n},(_,i)=>{ const k = `${s.ym}-${pad(i+1)}`, l = logged(k), kc = l ? totals(k).kcal : 0, gap = l ? Math.round(kc-budget(k)) : 0, sign = `${gap > 0 ? '+' : gap < 0 ? '−' : ''}${nf(Math.abs(gap))}`; const q = mark_(k,l), tiny = q === 'good' && cutting && kc < 800, low = q === 'bad' && !cutting && Math.abs(kc-budget(k)) <= budget(k)*.1; return `<button class="${q}" data-act="setday" data-d="${k}" ${k > t ? 'disabled' : ''} ${k === date ? 'aria-current="date"' : ''} aria-label="${longDate(k)}${l ? `, ${nf(kc)} calories, ${gap ? `${nf(Math.abs(gap))} ${gap > 0 ? 'over' : 'under'} target` : 'on target'}` : ''}${q ? q === 'good' ? cutting ? tiny ? ', within your target, but very low' : ', within your target' : ', close to your plan' : low ? ', protein was low' : ', off your plan' : ''}${trained(k) ? ', trained' : ''}"><b class="num">${i+1}</b><small class="num">${l ? nf(kc) : ''}</small>${l ? `<i class="num">${sign}</i>${low ? '<i class="lp">low P</i>' : tiny ? '<i class="lp">very low</i>' : ''}` : ''}<em class="${trained(k) ? 'on' : ''}"></em></button>`; }).join('')}</div><p class="mute small" style="margin-top:12px">${cutting ? '<span class="key good"></span>At or under your calorie target. <span class="key bad"></span>Over it. Today is coloured once it’s over.' : `<span class="key good"></span>Close to your plan: calories within 10% of your target${STATE.conds.includes('kidney') ? '' : ' and at least 90% of your protein'}. <span class="key bad"></span>Other days you logged food. Today is coloured once it’s over.`}</p><p class="mute small" style="margin-top:6px">Past days are compared with the targets you have now. In each box: the date, calories consumed, then how far over (+) or under (−) your target. ${cutting ? '“very low” means under 800 calories: log what’s missing, or eat more. ' : STATE.conds.includes('kidney') ? '' : '“low P” means calories were fine but protein was short. '}A dot marks a day you trained.</p>`}; },
  meal(s){ const m = STATE.mealSlots.find(x=> x.id === s.id), list = day(date)[s.id], y = STATE.diary[addDays(date,-1)], i = STATE.mealSlots.indexOf(m);
    return {title:s.fresh ? 'Add a meal' : esc(m.name), focus:s.fresh ? 'mname' : '', body:`<div class="keepkb"><label class="f amtrow name"><span>Name</span><input id="mname" type="text" data-slot="${esc(m.id)}" value="${esc(m.name)}" maxlength="30"></label><div class="quick wrap tightq">${MEAL_NAMES.map(n=> `<button class="chip" data-act="mealname" data-id="${esc(m.id)}" data-v="${n}" ${pressed(m.name === n)}>${n}</button>`).join('')}</div></div>
      <div class="orow" style="margin-top:8px"><span class="grow">Time <em class="mute small">optional</em></span>${m.time ? `<button class="round" data-act="notime" aria-label="Clear the time">${ICON.x}</button>` : ''}<label class="abox date"><input id="mtime" type="time" data-mtime="${esc(m.id)}" value="${m.time||''}" aria-label="Meal time"></label>${s.fresh ? '<button class="btn main" data-act="slotkeep">Add</button>' : ''}</div>
      ${s.fresh ? '' : `${m.time ? '<button class="link" data-act="tocal">Add alerts to my Calendar</button>' : ''}<div class="mopts"><button class="btn" data-act="savemeal" ${list.length ? '' : 'disabled'}>Save as my meal</button><button class="btn" data-act="copymeal" ${y && y[m.id] && y[m.id].length ? '' : 'disabled'}>Copy yesterday</button><button class="btn warn" data-act="slotdel" data-i="${i}" ${STATE.mealSlots.length > 1 ? '' : 'disabled'}>Delete meal</button><button class="btn main" data-act="closeall">Done</button></div>`}`}; },
  rx(s){ const r = RECIPES.find(x=> x.id === s.id), b = rxFood(r), hi = STATE.goals.lang === 'hi', v = fit(b,1);
    return {title:esc(b.name), body:`<p class="mute">${r.min} min, ${esc(b.label)}</p>${v && v.reasons.length ? `<p class="small" style="margin-top:8px">${badge(v)} ${esc(v.reasons[0].text)}</p>` : ''}
      <div class="f"><span class="f-l">How many servings?</span>${seg('rxserve',[['1','1'],['2','2'],['4','4'],['6','6']],String(s.n))}</div>
      <h3 class="title">Ingredients</h3><div class="card" style="margin-top:6px;padding:6px 16px">${r.ing.map(([k,g])=> kv(ING_NAME.get(k)[hi ? 'hi' : 'en'],ingText(k,g*s.n,hi))).join('')}</div>
      <div class="btns"><a class="btn" href="${videoUrl(b.name)}" target="_blank" rel="noopener">${ICON.play} Watch a video</a><button class="btn" data-act="rxread">Read aloud</button></div><h3 class="title">Method</h3>${(l=> `<ol class="steps rx">${l.filter(x=> !TIP.test(x)).map(x=> `<li>${esc(x)}</li>`).join('')}</ol>${l.filter(x=> TIP.test(x)).map(x=> `<div class="note"><p><b>${hi ? 'सुझाव' : 'Tip'}:</b> ${esc(x.replace(TIP,'').replace(/^./,z=> z.toUpperCase()))}</p></div>`).join('')}`)(r[hi ? 'hi' : 'en'])}
      <h3 class="title">In one serving</h3><div class="card" style="margin-top:6px">${factsHtml(b.n)}</div>`, foot:`<button class="btn main" data-act="food" data-t="db" data-id="${esc(r.id)}">Add to my day</button>`}; },
  copies(x){ return {title:'Automatic copies', body:x.list.length ? `<p class="mute">One for each day you used Thali. They stay on this phone and go if the app is deleted.</p><div class="list" style="margin-top:12px">${x.list.map((c,i)=> `<div class="row"><button data-act="copyback" data-i="${i}"><span class="t"><b>${longDate(c.date)}</b><i>${c.n} day${c.n === 1 ? '' : 's'} of diary</i></span><span class="mute">${ICON.right}</span></button></div>`).join('')}</div>` : '<p class="mute">None yet. The first is made once you’ve logged something.</p>'}; },
  crop(){ return {title:'Crop your photo', body:`<p class="mute">Drag to move it, and pinch or use the slider to zoom. What’s in the circle is what will show.</p><div class="cropper"><canvas id="cropc" width="576" height="576" tabindex="0" role="img" aria-label="Your photo. Arrow keys move it, plus and minus zoom."></canvas><i></i></div><label class="zoomer"><span class="sr">Zoom</span>${ICON.minus}<input id="cropz" type="range" min="1" max="4" step="any" value="1">${ICON.plus}</label><button class="link" data-act="facepick" style="display:block;margin:4px auto 0">Choose another photo</button><p class="mute small" style="text-align:center">Only the picture in the circle is kept, without its location, captions or keywords.</p>`, foot:'<button class="btn" data-act="close">Go back</button><button class="btn main" data-act="cropsave">Use this photo</button>'}; },
  repeat(){ return {title:'Repeat a day', body:`<p class="mute">Tap a day to add all its food to ${date === today() ? 'today' : longDate(date)}.</p><div class="list" style="margin-top:12px">${pastDays().map(k=> `<div class="row"><button data-act="repday" data-d="${k}"><span class="t"><b>${longDate(k)}</b><i class="wrap">${foodNames(STATE.mealSlots.flatMap(m=> day(k)[m.id]).slice(0,6))}</i></span><span class="kc num">${nf(totals(k).kcal)}</span></button></div>`).join('')}</div>`}; },
  explain(x){ const g = STATE.goals, veg = ['v','vegan'].includes(STATE.life.diet), vegan = STATE.life.diet === 'vegan', line = id=>{ const b = resolve({type:'db',id}); return b ? kv(esc(b.name)+', '+esc(b.label),fmt(b.n.protein)+' g') : ''; };
    return x.k === 'protein' ? {title:'What protein does', body:`<p>Protein repairs your body and keeps your muscles strong. It also keeps you full for longer.</p><p style="margin-top:10px">Your target is <b class="num">${nf(g.proteinGoal)} g</b> a day. Try to have some at every meal.</p><h3 class="title">Where to find it</h3><div class="card" style="margin-top:6px;padding:4px 16px">${['dal-tadka-toor','rajma','chana-masala-chole'].concat(vegan ? ['soya-chunk-curry'] : ['curd-dahi-plain','paneer-raw'],veg ? [] : ['egg-boiled'],STATE.life.diet === 'n' ? ['chicken-curry'] : []).map(line).join('')}</div>`, foot:'<button class="btn main" data-act="explained" data-k="protein">Got it</button>'}
      : {title:'What calories mean', body:`<p>A calorie measures the energy in food. Your body uses energy all day, even when you’re resting.</p><p style="margin-top:10px">Eat about as much as you use, and your weight stays the same. Eat a little less, and you slowly lose weight. Eat a little more, and you gain.</p><p style="margin-top:10px">Your target is <b class="num">${nf(g.calorieGoal)} kcal</b> a day. You don’t have to hit it exactly. Being close on most days is what counts.</p>`, foot:'<button class="btn main" data-act="explained" data-k="calories">Got it</button>'}; },
  cyday(x){ const d = STATE.cycle.days[x.d]||{f:0,s:[],m:[]}, chips = (l,k)=> `<div class="quick wrap">${l.map(([v,n])=> `<button class="chip" data-act="cysign" data-l="${k}" data-k="${v}" ${pressed(d[k].includes(v))}>${n}</button>`).join('')}</div>`; return {title:x.d === today() ? 'How is today?' : longDate(x.d), body:`<div class="f"><span class="f-l">Period</span>${seg('cyflow',FLOW.map((n,i)=> [String(i),n]),String(d.f))}</div><div class="f"><span class="f-l">What do you notice?</span>${chips(SIGNS,'s')}</div><div class="f"><span class="f-l">Mood</span>${chips(MOODS,'m')}</div>`, foot:'<button class="btn main" data-act="close">Done</button>'}; },
  cyfirst(x){ const t = today(), [y,m] = x.m.split('-').map(Number), first = new Date(y,m-1,1), lead = (first.getDay()+6)%7, n = new Date(y,m,0).getDate(), l = [...x.days].sort(); return {title:'Log your last period', body:`<p class="cyask">${l.length ? 'Now tap the last day. Tap an earlier day to move the first one.' : 'Tap the first day of your period.'}</p><div class="calnav" style="margin-top:10px"><button class="round" data-act="cyfmove" data-n="-1" aria-label="Previous month">${ICON.left}</button><h3>${first.toLocaleDateString(LOC(),{month:'long',year:'numeric'})}</h3><button class="round" data-act="cyfmove" data-n="1" aria-label="Next month" ${x.m >= t.slice(0,7) ? 'disabled' : ''}>${ICON.right}</button></div>
    <div class="cyc edit">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(z=> `<span>${z}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({length:n},(_,z)=>{ const k = `${x.m}-${pad(z+1)}`, on = x.days.has(k); return `<button class="${on ? 'p' : ''}" data-act="cyfpick" data-d="${k}" ${k > t ? 'disabled' : ''} ${pressed(on)} ${k === t ? 'aria-current="date"' : ''} aria-label="${longDate(k)}"><b class="num">${z+1}</b><em></em></button>`; }).join('')}</div>${l.length ? `<div class="card" style="padding:4px 16px">${kv('First day',shortDate(l[0]))+kv('Last day',shortDate(l[l.length-1]))+kv('Length',days_(l.length))}</div>` : ''}
    <label class="f"><span>Days from one period to the next, if you know</span><input id="cyflen" type="number" inputmode="numeric" min="15" max="60" placeholder="28" value="${x.len||''}"></label>`, foot:`<button class="btn main" data-act="cyfsave" ${l.length ? '' : 'disabled'}>Save</button>`}; },
  cyset(){ const c = STATE.cycle; return {title:'Cycle settings', body:`<button class="incl" data-act="cybc" ${pressed(c.bc)}><span class="box">${ICON.check}</span><span>I use hormonal birth control<span class="mute small" style="display:block">Fertile days and ovulation are then hidden, because they don’t apply.</span></span></button><button class="incl" data-act="cyirr" ${pressed(irregular())} ${STATE.conds.includes('pcos') ? 'disabled' : ''}><span class="box">${ICON.check}</span><span>My periods are irregular, or I have PCOS<span class="mute small" style="display:block">Shows a wider guess, no ovulation, and advice for long gaps.</span></span></button><button class="incl" data-act="cysoon" ${pressed(!c.quiet)}><span class="box">${ICON.check}</span><span>Tell me two days before<span class="mute small" style="display:block">A line on Today when a period may start soon.</span></span></button><button class="btn wide" style="margin-top:12px" data-act="cycal">Add a reminder to my Calendar</button><p class="mute small" style="margin-top:6px">The calendar entry only says “Thali reminder”.</p><p class="mute" style="margin-top:14px">If your periods have stopped, say so in Profile. Your notes are kept.</p>`, foot:'<button class="btn main" data-act="close">Done</button>'}; },
  trend(x){ const [t,b,f] = TREND_PAGES[x.k](); return {title:t, body:`<div class="tpage">${b}</div>`, foot:f}; },
  credits(){ return {title:'Photo credits', body:`<p class="mute">Food photos are from Wikimedia Commons, cropped and made smaller. Each keeps its own licence.</p><div class="card" style="margin-top:12px">${PHOTOS.map(p=>{ const f = FOOD_BY_ID.get(p[0]); return `<p class="small" style="padding:5px 0"><a href="${esc(p[1])}" target="_blank" rel="noopener">${esc(f ? f.name : p[0])}</a>, ${esc(p[2])}, ${esc(p[3])}</p>`; }).join('')}</div>`}; },
  savemeal(s){ return {title:'Save as my meal', focus:'smname', body:`<p class="mute">Next time, add ${s.items.length === 1 ? 'it' : `all ${s.items.length} foods`} in one tap from My meals.</p><form id="f-savemeal"><label class="f"><span>Name</span><input id="smname" name="name" type="text" maxlength="80" required placeholder="Gym day breakfast"></label><button class="btn main wide" style="margin-top:16px">Save</button></form>`}; },
  water(x){ const last = (x.adds||[]).slice(-1)[0]; return {title:'Add water', focus:'wml', body:`<form id="f-water" class="keepkb"><div class="orow"><div class="wprog"><span id="wnow" aria-live="polite">${waterSoFar()}</span><button type="button" class="link tight" id="wundo" data-act="wundo" ${last ? '' : 'hidden'}>${last ? `Undo ${nf(last)} ml` : ''}</button></div>${amtBox('Amount','wml','name="ml" type="number" inputmode="numeric" min="1" max="5000"','','ml',GLASS)}<button class="btn main">Add</button></div><div class="quick five">${[150,330,500,750,1000].map(v=> `<button type="button" class="chip num" data-act="wfill" data-n="${v}" aria-label="${v} millilitres">${v}</button>`).join('')}</div></form>`}; },
  fast(x){ const v = x.v === undefined ? day(date).fasted : x.v, h = v ? Math.floor(v+1e-6) : '', n = v ? Math.round((v-Math.floor(v+1e-6))*60) : '', hist = fastDays().slice(0,7);
    return {title:'Fasting', focus:'fh', body:`<form id="f-fast" class="keepkb"><div class="orow">${amtBox('Hours','fh','name="h" type="number" inputmode="numeric" min="0" max="72"',h,'h',16)}${amtBox('Minutes','fm','name="m" type="number" inputmode="numeric" min="0" max="59"',n||'','min',0)}<b class="grow"></b><button class="btn main">Save</button></div><div class="quick five">${[12,14,16,18,20].map(z=> `<button type="button" class="chip num" data-act="fastset" data-v="${z}" ${pressed(v === z)}>${z} h</button>`).join('')}</div>${day(date).fasted ? '<button type="button" class="link" style="color:var(--chilli)" data-act="fastdrop">Remove</button>' : ''}</form><p class="mute small" style="margin-top:8px">Ending ${date === today() ? 'today' : 'that day'}. With diabetes medicine or in pregnancy, ask your doctor first.</p>${hist.length ? `<details><summary>Recent fasts</summary><div>${hist.map(([k,f])=> kv(shortDate(k),fastText(f))).join('')}</div></details>` : ''}`}; },
  metrics(){ const vit = f=> (x=> x && {date:x.d,v:x.v,v2:x.v2})(STATE.vitals.filter(f).sort((a,b)=> a.d < b.d ? 1 : a.d > b.d ? -1 : 0)[0]), newest = (x,y)=> x && y ? y.date > x.date ? y : x : x||y, bpv = newest(vit(x=> x.k === 'bp'),testsOf('bp').pop()), sug = newest(vit(x=> x.k === 'sugar' && x.w === 'fast'),metric('glucose').pop()); const w = [...STATE.weightLog].sort((a,b)=> a.date < b.date ? -1 : 1).pop(), bp = bpv, line = (act,l,on,v)=> `<div class="row"><button data-act="${act}" ${act === 'vitals' ? 'data-k="bp"' : ''}><span class="t"><b>${l}</b><i>${on ? shortDate(on) : 'Not logged yet'}</i></span><span class="kc num">${v}</span></button></div>`; return {title:'Body measurements', body:`<div class="list">${line('weigh','Weight',w && w.date,w ? `${r1(showW(w.kg))} <i>${wUnit()}</i>` : '')}${line('vitals','Blood pressure',bp && bp.date,bp ? `${bp.v}/${bp.v2} <i>mmHg</i>` : '')}${Object.keys(METRICS).map(k=>{ const [l,u] = METRICS[k], v = k === 'glucose' ? sug : metric(k).pop(); return `<div class="row"><button data-act="${k === 'glucose' ? 'vitals' : k === 'steps' && android() ? 'stepsheet' : 'metric'}" data-k="${k === 'glucose' ? 'sugar' : k}"><span class="t"><b>${l}</b><i>${v ? shortDate(v.date) : 'Not logged yet'}</i></span><span class="kc num">${v ? `${nf(v.v) === String(v.v) || v.v >= 1000 ? nf(v.v) : r1(v.v)} <i>${u}</i>` : ''}</span></button></div>`; }).join('')}</div>`}; },
  metric(s){ const [l,u,lo,hi] = METRICS[s.k], log = metric(s.k);
    return {title:l, focus:'mval', body:`<form id="f-metric" class="orow">${amtBox(l,'mval',`name="v" type="number" inputmode="decimal" step="any" min="${lo}" max="${hi}" required`,'',u,log.length ? r1(log[log.length-1].v) : '')}${dateRow()}<button class="btn main">Save</button></form>${log.length ? `<details><summary>History</summary><div>${log.length > 1 ? lineChart(log,v=> v,u,null,false) : ''}<div class="list" style="margin-top:6px">${[...log].reverse().slice(0,30).map(x=> `<div class="row"><span class="main"><span class="t"><b>${r1(x.v)} ${u}</b><i>${longDate(x.date)}</i></span></span><button class="round" data-act="delmetric" data-k="${s.k}" data-d="${x.date}" aria-label="Delete">${ICON.x}</button></div>`).join('')}</div></div></details>` : ''}`}; },
  aikey(s){ const on = !!aiKey(); return {title:on ? 'AI key' : 'Set up AI, free', body:`${s.q ? `<div class="note" style="margin-top:0"><p>Do this once, and Thali looks up <b>“${esc(s.q)}”</b> right after.</p></div>` : ''}
      <section class="card" style="margin-top:${s.q ? 8 : 0}px"><h2>What you get</h2><ul class="dots"><li>Type any food, even one that isn’t in the list, and get its calories, protein and vitamins.</li><li>Take a photo of a packet, and the numbers are filled in.</li><li>Lab reports read for you, and a food and workout plan made for you.</li></ul></section>
      <section class="card"><h2>${on ? 'Your key is saved' : 'How to set it up'}</h2><p class="mute" style="margin-top:6px">${on ? 'To change it, get a new one the same way and paste it below.' : 'A key is like a password that lets Thali ask Google’s AI for you. It’s free, needs no card, and takes about two minutes.'}</p>
      <ol class="guide"><li><b>Open Google’s page</b><span>Tap the button. If it asks, sign in with your Gmail, the same one you use on your phone.</span><a class="btn main" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Open Google AI Studio</a></li>
      <li><b>Say yes to the terms</b><span>The first time, Google shows its terms. Tick the box and tap Continue. You need to be 18 or older.</span></li>
      <li><b>Tap “Create API key”</b><span>If it asks for a name, type Thali. If it asks for a project, keep the one already chosen. Then tap Create. A key may already be in the list; you can use that one.</span></li>
      <li><b>Copy the key</b><span>It’s a long line of letters and numbers. Tap the copy button beside it, which looks like two small squares.</span></li>
      <li><b>Come back here and paste it</b><span>Tap Paste. If your phone asks, tap Paste again to allow it.</span>
        <form id="f-aikey"><div class="wform"><label class="f"><span class="sr">Key</span><input name="key" id="aikeyin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required minlength="20" placeholder="${on ? 'A key is saved' : 'Your key'}"></label><button type="button" class="btn" data-act="keypaste">Paste</button></div><button class="btn main wide" style="margin-top:10px" ${s.busy ? 'disabled' : ''}>${s.busy ? 'Checking the key…' : 'Save and check'}</button></form>${s.msg ? `<div class="note stop"><p>${s.msg}</p></div>` : ''}</li></ol>
      ${on ? '<button class="link" style="color:var(--chilli);margin-top:6px" data-act="aiforget">Remove key</button>' : ''}</section>
      <details><summary>Something isn’t working</summary><div><p><b>“That key was refused.”</b> A letter may be missing. Go back, tap copy again and paste it whole.</p><p style="margin-top:8px"><b>The page won’t open or says not available.</b> Work and school accounts are often blocked. Use your own Gmail.</p><p style="margin-top:8px"><b>“Hit its limit for now.”</b> The free plan allows a certain number of questions. Wait a minute, or try tomorrow.</p><p style="margin-top:8px"><b>It asks for a card.</b> You don’t need one. Go back to the page in step 1.</p></div></details>
      <details><summary>Is it safe?</summary><div><p>The key stays on this phone. It isn’t in your backup, and nobody else can see it. Don’t send it to anyone. You can delete it on Google’s page at any time.</p><p style="margin-top:8px">Only what you ask is sent: a food’s name, or a photo you choose. On the free plan, Google may use it to improve its products.</p><p style="margin-top:8px">A Claude key from <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a> works too, but it isn’t free.</p></div></details>
      ${s.q ? `<details><summary>Use ChatGPT or another app instead</summary><div><p>Copy the question, ask any AI app, and paste its reply here.</p><button class="btn wide" style="margin-top:10px" data-act="aicopy">Copy question</button><form id="f-aireply"><label class="f"><span>Its reply</span><textarea name="text" style="height:110px" required></textarea></label><button class="btn main wide" style="margin-top:12px">Use reply</button></form></div></details>` : ''}`}; },
  ai(s){ const f = s.food; return {title:s.state === 'done' ? esc(f.name) : s.photo ? 'Label photo' : `“${esc(s.q)}”`, body:
      s.state === 'load' ? `<div class="card" style="text-align:center;padding:34px 16px"><div class="spin"></div><p style="margin-top:14px" class="mute">${s.photo ? 'Reading the label…' : 'Working out the numbers. Usually a few seconds…'}</p><button class="btn" style="margin-top:16px" data-act="aimanual">Enter it myself</button></div>`
      : s.state === 'err' ? `<div class="card"><p>${esc(s.msg)}</p><div class="btns"><button class="btn main" data-act="airetry">Try again</button><button class="btn" data-act="aimanual">Enter it myself</button></div></div>`
      : `<p class="facts">${mark(f.diet)}<span>${esc(f.servingLabel)}, ${Math.round(f.servingGrams)} g</span></p><div class="card">${factsHtml(f)}</div>${f.doubt ? '<p style="color:var(--chilli);margin-top:12px">The calories and macros don’t quite agree. Check them before saving.</p>' : ''}<details><summary>All nutrients</summary><div>${allNut(f)}</div></details><p class="mute small" style="margin-top:8px">${f.photo ? 'Read from your photo. Check it against the packet before saving.' : f.url ? `Label values found at <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.site)}</a>. Compare them with your packet.` : 'This is the AI’s estimate. For exact numbers from a packet, photograph the label or scan the barcode.'}</p>`,
      foot:s.state === 'done' ? `<button class="btn" data-act="aiedit">Edit</button><button class="btn main" data-act="aisave">Save and add</button>` : ''}; },
  weigh(){ const kg = latestKg(); return {title:'Log weight', focus:'wkg', body:`<form id="f-weight" class="orow">${amtBox('Weight','wkg','name="w" type="number" inputmode="decimal" step="0.1" min="20" max="700" required','',wUnit(),kg != null ? r1(showW(kg)) : '')}${dateRow()}<button class="btn main">Save</button></form>`}; },
  slots(){
    return {title:'Meals', body:`<div class="list">${STATE.mealSlots.map((m,i,a)=> `<div class="row" style="padding-left:12px"><label class="f" style="flex:1;margin:6px 0"><span class="sr">Meal ${i+1} name</span><input type="text" data-slot="${esc(m.id)}" value="${esc(m.name)}" maxlength="30"></label><button class="round" data-act="slotdel" data-i="${i}" ${a.length > 1 ? '' : 'disabled'} aria-label="Delete ${esc(m.name)}">${ICON.x}</button></div>`).join('')}<button class="btn" data-act="slotadd">Add a meal</button></div>`};
  },
  retarget(x){ return {title:'Update your daily targets?', body:`<p>Your details changed, so the suggestion did too.</p><div class="card" style="margin-top:12px">${kv('Now',nf(x.now)+' kcal')}${kv('Suggested',nf(x.to)+' kcal')}${kv('Protein',nf(x.p)+' g')}</div>`, foot:'<button class="btn" data-act="retkeep">Keep mine</button><button class="btn main" data-act="retuse">Use new targets</button>'}; },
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
    return {title: s.id ? 'Edit meal' : 'New meal or recipe', body:`<label class="f"><span>Name</span><input id="rname" type="text" maxlength="80" value="${esc(s.name)}" placeholder="Sunday rajma"></label>
      <label class="f"><span>Makes how many servings?</span><input id="rserves" type="number" inputmode="decimal" min="0.5" step="any" value="${s.serves}"></label>
      <div class="f"><span class="f-l">When I add it to a day</span>${seg('rsplit',[['1','Show each food'],['','Keep as one line']],s.split ? '1' : '')}</div>
      <h3 class="title">Foods in it. Tap one to change it.</h3><div class="list" style="margin-top:6px">${s.items.map((it,i)=>{ const b = resolve(it.ref); return b ? `<div class="row"><button data-act="ringr" data-i="${i}">${mark(b.diet)}<span class="t"><b>${esc(b.name)}</b><i>${Math.round(b.grams*it.qty)} g</i></span><span class="kc num">${nf(b.n.kcal*it.qty)}</span></button><button class="round" data-act="rdel" data-i="${i}" aria-label="Remove ${esc(b.name)}">${ICON.x}</button></div>` : ''; }).join('') || '<p>Add everything that goes in the pot, including the oil.</p>'}<button class="btn" data-act="radd">Add a food</button></div>`,
      foot:`<span style="flex:1" id="rsum">${recipeSum(s,n)}</span><button class="btn main" style="flex:none" data-act="rsave">Save</button>`};
  },
  scan(s){
    const codes = Object.keys(STATE.barcodeMap), hit = s.code && codeRef(s.code) && resolve(codeRef(s.code));
    return {title:'Scan a packet', body: (s.code ? `<div class="card">${hit ? `<p><b>${esc(hit.name)}</b></p><p class="mute">${esc(hit.sub)}, ${nf(hit.n.kcal)} kcal, ${esc(hit.label)}</p><button class="btn main wide" style="margin-top:12px" data-act="scanlog">Add this</button>`
      : s.look === 'load' ? '<div class="spin"></div><p class="mute" style="margin-top:12px;text-align:center">Looking up the label…</p>'
      : `<p><b>${s.found ? esc(s.found.name) : 'New packet'}</b> <span class="mute num">${esc(s.code)}</span></p><p class="mute" style="margin-top:6px">${s.found ? `Found it, but ${s.found.bad}. Use your packet instead.` : s.look === 'off' ? 'Couldn’t check online. Add it from the label.' : 'It isn’t in the product database. Add it once, and next time a scan will find it.'}</p><button class="btn main wide" style="margin-top:12px" data-act="label">${ICON.cam} Photograph the label</button><div class="btns" style="margin-top:10px"><button class="btn" data-act="scannew">Type it in</button><button class="btn" data-act="scanlink">Pick a food</button></div>`}</div><button class="link" data-act="rescan">Scan another</button>`
      : `<div class="cam"><video id="cam" muted playsinline autoplay></video></div><p id="cam-msg" class="mute" style="margin-top:10px">Starting the camera…</p><form id="f-code" class="btns" style="align-items:flex-end"><label class="f" style="flex:2;margin:0"><span>Or type the number</span><input name="code" type="text" inputmode="numeric" pattern="[0-9]{6,14}" placeholder="8901030871070" required></label><button class="btn">Look up</button></form>`)
      + (codes.length ? `<details><summary>Saved packets (${codes.length})</summary><div style="margin:0 -16px">${codes.map(c=>{ const b = resolve(STATE.barcodeMap[c]); return `<div class="row"><span class="main"><span class="t"><b>${b ? esc(b.name) : 'Deleted food'}</b><i>${esc(c)}</i></span></span><button class="round" data-act="delcode" data-c="${esc(c)}" aria-label="Forget this packet">${ICON.x}</button></div>`; }).join('')}</div></details>` : '')};
  },
  online(s){ return {title:`“${esc(s.q)}”`, body: s.state === 'load' ? '<div class="card" style="text-align:center;padding:34px 16px"><div class="spin"></div><p style="margin-top:14px" class="mute">Searching packaged foods sold in India…</p></div>'
      : s.state === 'off' ? '<div class="card"><p>The product database didn’t answer. It gets busy, so try again in a minute, or ask AI.</p><div class="btns"><button class="btn main" data-act="online">Try again</button><button class="btn" data-act="ai">Ask AI</button></div></div>'
      : `<div class="list">${s.hits.map(r=> foodRow(resolve(r),false)).join('') || '<p>No packaged food with a complete, sensible label matches that.</p>'}<button class="btn" data-act="ai">Ask AI about “${esc(s.q)}”</button><button class="btn" data-act="label">${ICON.cam} Photograph the label</button></div>${s.bad ? `<p class="mute small" style="margin:12px 2px">${s.bad} more left out because their numbers don’t add up.</p>` : ''}<p class="mute small" style="margin:12px 2px">Labels from Open Food Facts.</p>`}; },
  plan(s){ const p = s.p; return p && p.meals.length ? {title:'Your diet plan', body:`<p class="mute">${p.meals.length} meals, <b class="num">${nf(p.meals.reduce((n,m)=> n+m.items.reduce((k,i)=> k+i.food.kcal*i.qty,0),0))} kcal</b> and <b class="num">${gm(p.meals.reduce((n,m)=> n+m.items.reduce((k,i)=> k+i.food.protein*i.qty,0),0))} g protein</b> a day. They’ll be saved in My meals, ready to add in one tap.</p>${(l=> l.length ? `<div class="note stop"><p><b>${l.map(esc).join(', ')}:</b> protein, carbs or fat may be missing. Check the text you pasted.</p></div>` : '')([...new Set(p.meals.flatMap(m=> m.items).filter(i=> gapIn(i.food,i.food.name)).map(i=> i.food.name))])}${(()=>{ const f = p.meals.flatMap(m=> m.items).map(i=> [i,planFit(i)]).filter(z=> z[1] && LEVELS[z[1].level] >= LEVELS.watch); return STATE.conds.length ? f.length ? `<div class="card fit mid"><h3>${f.length} food${f.length > 1 ? 's' : ''} to look at</h3>${f.slice(0,8).map(([i,v])=> `<p><b>${esc(i.food.name)}:</b> ${esc(v.reasons[0].text)}</p>`).join('')}</div>` : '<div class="card fit ok"><h3>No warnings</h3><p>Nothing in this plan goes against your food rules. Foods without full labels couldn’t be fully checked.</p></div>' : ''; })()}${p.meals.map(m=> `<h3 class="title">${esc(m.name)}</h3><div class="list" style="margin-top:6px">${m.items.map(i=> `<div class="row"><span class="main"><span class="t"><b>${esc(i.food.name)}</b><i>${badge(planFit(i))}${esc(i.text)}</i></span><span class="kc num">${nf(i.food.kcal*i.qty)}</span></span></div>`).join('')}</div>`).join('')}`, foot:`<button class="btn" data-act="planback">Back</button><button class="btn main" data-act="plansave">Save ${p.meals.length} meals</button>`}
      : {title:'Paste a diet plan', body:`<p>Paste the whole plan. Each food needs a line like <b>Banana - 120 g</b>, with its numbers below: <b>Kcal 105, Protein 1.3g, Carbs 27g, Fat 0.4g</b>. Lines starting with == name the meals.</p><label class="f"><span class="sr">Plan</span><textarea id="plantext" style="height:260px" placeholder="== MEAL 1 ==&#10;Banana - 120 g&#10;Kcal 105, Protein 1.3g, Carbs 27g, Fat 0.4g">${esc(s.text||'')}</textarea></label>`, foot:`<button class="btn main" data-act="planread">Read plan</button>`}; },
  backup(s){ return {title:'Backup', body:`<p>Copy this text and keep it somewhere safe.</p><label class="f"><span class="sr">Backup</span><textarea id="btext" readonly>${esc(s.text)}</textarea></label><button class="btn main wide" style="margin-top:12px" data-act="copy">Copy</button>`}; },
  restore(x){ const n = Object.keys(x.s.diary).length, who = x.s.profile.name; return {title:'Restore a backup', body:`<p>${who ? `This backup is ${esc(who)}’s. ` : ''}It has ${n} day${n === 1 ? '' : 's'} of diary.</p><button class="btn main wide" style="margin-top:16px" data-act="restorenew">Add as a new profile</button><button class="btn warn wide" style="margin-top:10px" data-act="restorehere">Replace everything in ${esc(nameOf(here()))}</button>`}; },
  profile(x){ const p = PROFILES.list.find(y=> y.id === x.id), cur = p.id === PROFILES.cur; return {title:esc(nameOf(p)), body:`<label class="f" style="margin-top:4px"><span>Name</span><input id="pname" type="text" maxlength="60" value="${esc(p.name)}" placeholder="${esc(nameOf(p))}"></label>${cur ? '' : `<button class="btn main wide" style="margin-top:16px" data-act="puse">Switch to ${esc(nameOf(p))}</button>`}<div class="btns"><button class="btn" data-act="pexport">Export</button><button class="btn warn" data-act="pdel">Delete</button></div><p class="mute small" style="margin-top:12px">Export saves everything in this profile as one file. Delete removes it from this phone for good.</p>`}; },
  newprofile(){ return {title:'New profile', focus:'npname', body:`<p class="mute">It starts empty, with its own diary, targets, workouts and settings.</p><form id="f-profile"><label class="f"><span>Name</span><input id="npname" name="name" type="text" maxlength="60" required autocomplete="off"></label><button class="btn main wide" style="margin-top:16px">Create</button></form>`}; },
  conds(s){ const q = foldAll(s.q||''), hit = c=> !q.length || q.every(w=> foldAll(c[1]+' '+c[3]).some(z=> z.startsWith(w))), list = CONDITIONS.filter(c=> hit(c) && forMe(c[0])), groups = [...new Set(list.map(c=> c[2]))], typed = (s.q||'').trim();
    return {title:'Conditions and allergies', pin:`<div class="search">${ICON.search}<input id="cq" type="search" placeholder="Search or type your own" value="${esc(s.q||'')}" autocomplete="off" autocorrect="off" maxlength="80" aria-label="Search conditions"></div>`, body:`<div id="cres">${groups.map(g=> `<h3 class="title" style="margin-top:14px">${g}</h3><div class="list" style="margin-top:6px">${list.filter(c=> c[2] === g).map(c=> `<div class="row"><button data-act="cond" data-c="${c[0]}" ${pressed(STATE.conds.includes(c[0]))}><span class="t"><b>${esc(c[1])}</b></span><span class="box">${ICON.check}</span></button></div>`).join('')}</div>`).join('')}${typed && !list.some(c=> c[1].toLowerCase() === typed.toLowerCase()) ? `<div class="list"><button class="btn" data-act="condtext">Add “${esc(typed)}”</button></div><p class="mute small" style="margin:8px 2px">Thali has no food rules for this one, so your AI can tell you what to look for.</p>` : ''}${STATE.condText.length ? `<h3 class="title" style="margin-top:14px">Added by you. Tap to see what helps</h3><div class="list" style="margin-top:6px">${STATE.condText.map((c,i)=> `<div class="row"><button data-act="condai" data-i="${i}"><span class="t"><b>${esc(c)}</b><i>${STATE.condAi[condKey(c)] ? 'What to eat, avoid and do' : 'See what helps'}</i></span></button><button class="round" data-act="condrm" data-i="${i}" aria-label="Remove ${esc(c)}">${ICON.x}</button></div>`).join('')}</div>` : ''}</div>`, foot:'<button class="btn main" data-act="closeall">Done</button>'}; },
  coach(){
    const c = coach, L = STATE.life, stop = coachStop(), teen = minor(), key = teen ? '' : aiKey(), err = c.msg ? `<div class="note stop" style="margin-top:0"><p>${esc(c.msg)}</p></div>` : '';
    if(stop) return {title:'A plan made for you', body:`<p>${stop[0]}</p>${stop[1] ? `<button class="btn main wide" style="margin-top:14px" data-act="tome">${stop[2]}</button>` : ''}`};
    if(c.stage === 'load') return {title:'A plan made for you', body:`<div class="card" style="text-align:center;padding:34px 16px"><div class="spin"></div><p style="margin-top:14px" class="mute">${c.step}</p></div>`};
    if(c.stage === 'paste') return {title:'Use the ChatGPT or Claude app', body:`${err}${teen ? '<p>These apps have their own age rules, so check them first.</p>' : ''}<ol class="steps"><li>Copy the question. It holds your details, results and food list, but not your name.</li><li>Paste it into a new chat and send it.</li><li>Copy the whole reply and paste it below.</li></ol><button class="btn main wide" style="margin-top:12px" data-act="coachcopy">Copy question</button><form id="f-coach"><label class="f"><span>Its reply</span><textarea name="text" style="height:150px" required></textarea></label><button class="btn main wide" style="margin-top:12px">See the plan</button></form><button class="link" data-act="coachback" style="margin-top:6px">Back</button>`};
    if(c.stage === 'review'){ const heads = c.local ? `${c.local.ill.length ? `<div class="note stop" style="margin-top:12px"><p><b>Not allowed for in this plan:</b> ${esc(c.local.ill.join(', '))}. <span>Show the plan to your doctor first.</span></p></div>` : ''}${c.food && Math.abs(c.local.targets.kcal-STATE.goals.calorieGoal) > 5 && !STATE.locks.includes('calorieGoal') ? `<div class="note" style="margin-top:12px"><p>Saving changes your daily target from <b>${nf(STATE.goals.calorieGoal)}</b> to <b>${nf(c.local.targets.kcal)} kcal</b>.</p></div>` : ''}` : ''; const r = c.r, d = r.days[c.day], g = c.local ? c.local.targets : planGoal(), tot = k=> dayTotal(d,k), opts = [r.days.length && ['food','Food'],(r.work.length || c.local) && ['work',c.local ? 'Exercise' : 'Workouts'],(c.local || r.advice.length || r.ask.length) && ['tips','Advice']].filter(Boolean), risky = STATE.conds.some(k=> ['heart','kidney','diabetes','bp'].includes(k)) || latestTests().some(t=> testStatus(t,whoAmI()).st === 'doctor');
      return {title:'Look at your plan', body:`${err}${teen ? '<div class="note" style="margin:0 0 12px"><p><b>This is experimental.</b> Learn the exercises from someone trained, with light weights first. If you’re still hungry, eat more.</p></div>' : risky ? '<div class="note" style="margin:0 0 12px"><p><b>Show this to your doctor before you start.</b> You have a condition or a result that a doctor should weigh in on.</p></div>' : ''}${heads}${seg('coachtab',opts,c.tab)}
        ${c.tab === 'food' && d ? `${r.days.length > 1 ? `<div class="quick" style="margin-top:12px">${r.days.map((_,i)=> `<button class="chip" data-act="coachday" data-i="${i}" ${pressed(i === c.day)}>Day ${i+1}</button>`).join('')}</div>` : ''}
          <div class="card">${[['kcal','Calories','kcal'],['protein','Protein','g'],['carbs','Carbs','g'],['fat','Fat','g']].concat(c.local ? [['fiber','Fibre','g']] : []).map(([k,l,u])=> `<div class="nut"><div><span>${l}</span><span class="num">${nf(tot(k))} / ${nf(k === 'fiber' ? STATE.goals.fiberGoal : g[k])} ${u}</span></div><div class="track"><i style="width:${clamp(tot(k)/((k === 'fiber' ? STATE.goals.fiberGoal : g[k])||1),0,1)*100}%;background:var(--${k === 'kcal' ? 'leaf' : k})"></i></div></div>`).join('')}<p class="mute small" style="margin-top:10px">Worked out from Thali’s own food data. Portions were adjusted to fit ${c.local ? c.local.lose ? `losing about ${r1(c.local.rate)} kg a week, with big helpings of vegetables, salad and dal to keep you full` : c.local.hold ? 'your present weight, until your doctor has looked at your sugar medicines' : c.local.baby ? 'your present weight, because this isn’t the time to lose any' : 'your present weight, which suits your age and height' : g.raised ? 'what a growing body needs, which is more than your calorie target' : 'your targets'}.</p>${c.local && tot('carbs') > g.carbs*1.15 && c.local.conds.some(k=> k === 'diabetes' || k === 'sugar') ? `<p class="warn" style="margin-top:8px">This day has ${nf(tot('carbs')-g.carbs)} g more carbs than your target, which matters for your sugar. Take less roti, rice or fruit below.</p>` : ''}${tot('protein') < g.protein*.9 && !STATE.conds.includes('kidney') ? `<p class="warn" style="margin-top:8px">This day is ${nf(g.protein-tot('protein'))} g short of your protein. Raise a protein food below, or ask for more of them.</p>` : ''}${Math.abs(tot('kcal')-g.kcal) > g.kcal*.08 ? `<p class="warn" style="margin-top:8px">It’s ${nf(Math.abs(tot('kcal')-g.kcal))} kcal ${tot('kcal') < g.kcal ? 'under' : 'over'} your target. Ask for ${tot('kcal') < g.kcal ? 'more' : 'less'} food.</p>` : ''}</div>
          ${d.meals.map((m,mi)=> `<section class="card meal"><div class="head"><h3>${esc(m.meal)}</h3><span class="num mute">${nf(m.items.reduce((n,i)=> n+i.f.kcal*i.q,0))} kcal</span></div>${m.items.map((i,ii)=>{ const b = resolve(i.f.ref), v = b && fit(b,i.q); return `<div class="row pf"><span class="main"><span class="t"><b>${esc(i.f.name)}</b><i class="wrap">${badge(v)}${fmt(i.q)} × ${esc(i.f.label)}, ${nf(i.f.kcal*i.q)} kcal</i></span></span><button class="round" data-act="coachqty" data-m="${mi}" data-i="${ii}" data-n="-0.5" aria-label="Less ${esc(i.f.name)}">${ICON.minus}</button><button class="round" data-act="coachqty" data-m="${mi}" data-i="${ii}" data-n="0.5" aria-label="More ${esc(i.f.name)}">${ICON.plus}</button></div>`; }).join('')}</section>`).join('')}${r.cut.length ? `<p class="mute small" style="margin-top:12px">${c.local ? 'Left out, as they don’t suit your health or weight goal' : 'Left out because they break your food rules'}: ${esc(r.cut.join(', '))}.</p>` : ''}${c.local && c.local.skip.length ? `<p class="mute small" style="margin-top:8px"><span>You also like these. They didn’t fit these two days, so swap them in when you want:</span> ${esc(c.local.skip.join(', '))}.</p>` : ''}${c.local && c.local.unknown.length ? `<p class="mute small" style="margin-top:8px">Not understood: ${esc(c.local.unknown.join(', '))}.</p>` : ''}${incl('food','Save these meals')}` : ''}
        ${c.tab === 'work' && c.local ? `<p style="margin-top:12px">12 weeks, gentle on joints, starting ${longDate(c.local.prog.start)}. This is the first week. It gets a little harder as you get stronger.</p>${c.local.prog.o.t.length ? `<p class="pills">${c.local.prog.o.t.map(t=> `<span>${JOINT_TICKS.find(z=> z[0] === t)[1]}</span>`).join('')}</p>` : ''}${c.local.prog.o.t.map(t=> JOINT_TICKS.find(z=> z[0] === t)).filter(t=> t[3]).map(t=> `<p class="tip2" style="margin:10px 0 0">${t[3]}</p>`).join('')}${(w=> WEEKORDER.map(i=> w[i] ? dayCard(w[i],i) : '').join(''))(progWeekOf(c.local.prog,0))}${incl('work','Start this exercise program')}` : c.tab === 'work' ? `${r.work.map(w=> `<div class="card"><h3 style="font-size:calc(17px*var(--fs))">${WEEKDAYS[w.d]}: ${esc(w.name)}</h3>${w.ex.map(e=> kv(esc(e.name),e.kind === 'cardio' ? `${e.min} min` : `${e.sets}${e.lo ? ` × ${e.lo}${e.hi > e.lo ? `–${e.hi}` : ''}` : ' sets'}`)).join('')}</div>`).join('')}<p class="mute small" style="margin-top:12px">This replaces your weekly plan. Your own workouts stay, and you can edit these after saving.</p>${incl('work','Save these workouts')}` : ''}
        ${c.tab === 'tips' && c.local ? careHtml(c.local.ticks,c.local.lose) : c.tab === 'tips' ? `<div class="card">${adviceHtml(r.advice) || '<p class="mute">No advice with a source.</p>'}</div>${r.ask.length ? `<h3 class="title">Ask your doctor</h3><div class="card" style="margin-top:6px"><ul class="dots">${r.ask.map(t=> `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}<p class="mute small" style="margin-top:12px">${c.studies ? `The AI was given ${c.studies} stud${c.studies === 1 ? 'y' : 'ies'} from PubMed and Thali’s guides, and could only cite those. Open a source to check it says what the AI claims.` : 'PubMed couldn’t be reached, so only Thali’s guides were used.'}${r.dropped ? ` ${r.dropped} suggestion${r.dropped > 1 ? 's were' : ' was'} removed for having no source, or for touching on medicines or a diagnosis.` : ''}</p>` : ''}
        ${c.local ? '<button class="btn wide" style="margin-top:16px" data-act="easy">Change what I said</button>' : `<label class="f" style="margin-top:20px"><span>Want something changed?</span><textarea data-coachchg style="height:84px" maxlength="500" placeholder="No paneer, more eggs, and swap squats for leg press">${esc(c.change||'')}</textarea></label><button class="btn wide" style="margin-top:10px" data-act="coachchange">Ask for the change</button>`}<button class="link" style="color:var(--chilli);margin-top:8px" data-act="coachdrop">Throw this plan away</button>`, foot:`<button class="btn main" data-act="coachsave" ${c.food || c.work ? '' : 'disabled'}>Approve and save</button>`}; }
    const opt = (k,o)=> seg('life-'+k,Object.entries(o),L[k]);
    return {title:'A plan made for you', body:`${err}<label class="f" style="margin-top:4px"><span>Your day and what you want</span><textarea data-life="text" style="height:150px" maxlength="1500" placeholder="I work at a desk from 9 to 6 and train at 7 pm. I cook at home, eat out on Sundays, and can’t stand oats. I want bigger shoulders and more energy.">${esc(L.text)}</textarea></label>
      <div class="f"><span class="f-l">What do you eat?</span>${opt('diet',Object.fromEntries(DIET_SEG))}</div>
      <div class="f"><span class="f-l">Training days a week</span>${opt('train',teen ? {2:'2',3:'3',4:'4'} : {2:'2',3:'3',4:'4',5:'5',6:'6'})}</div><div class="f"><span class="f-l">Where?</span>${opt('place',{gym:'Gym',home:'Home',none:'No kit'})}</div>
      <div class="f"><span class="f-l">Different days of food</span>${opt('days',{1:'1',2:'2',3:'3'})}</div>
      <div class="card"><h3 style="font-size:calc(17px*var(--fs))">Also used</h3>${kv('Daily target',`${nf(planGoal().kcal)} kcal, ${planGoal().protein} g protein`)}${kv('Conditions',STATE.conds.length ? esc(STATE.conds.map(k=> COND[k][1]).join(', ')) : 'None added')}${kv('Lab results',latestTests().length ? `${latestTests().length} tests` : 'None added')}${latestTests().length ? '' : '<button class="link" data-act="report">Read a report first</button>'}</div>
      <p class="mute small" style="margin-top:10px">Your name isn’t sent. Your age, body details, conditions, results and the text above are.${key && !key.startsWith('sk-ant-') ? ' On Google’s free plan, people may review what you send and it can be used to improve Google’s products.' : ''} The AI can be wrong, and this isn’t medical advice.</p>${teen ? '<p class="mute small" style="margin-top:12px"><b>Plans under 18 are experimental.</b> They’re made with the ChatGPT or Claude app, because Google doesn’t allow its AI key for anyone under 18.</p>' : '<button class="link" data-act="coachpaste" style="margin-top:6px">Use the ChatGPT or Claude app instead</button>'}`,
      foot:teen ? `<button class="btn main" data-act="coachpaste">Continue</button>` : key ? `<button class="btn main" data-act="coachgo">Write my plan</button>` : '<button class="btn main" data-act="aikey">Add a free AI key</button>'}; },
  report(){
    const d = draft, st = d ? d.stage : 'pick', pics = d && d.pics, key = aiKey(), claude = key.startsWith('sk-ant-'), n = d ? d.pages.length : 0, wait = t=>({title:'Read a report',body:`<div class="card" style="text-align:center;padding:34px 16px"><div class="spin"></div><p style="margin-top:14px" class="mute">${t}</p></div>`});
    if(st === 'open') return wait('Opening your report…'); if(st === 'load') return wait('Copying the results. This can take a minute or two. You can close this and carry on.');
    if(st === 'ocr') return wait(`${d.step} This happens on your phone.`);
    const paste = `<form id="f-reppaste"><label class="f"><span>Its reply</span><textarea name="text" style="height:110px" required></textarea></label><button class="btn main wide" style="margin-top:12px">Check the results</button></form>`, free = 'On Google’s free plan, people may review what you send and it can be used to improve Google’s products.';
    if(st === 'text') return {title:'Check what’s sent', body:`${d.msg ? `<div class="note stop" style="margin-top:0"><p>${esc(d.msg)}</p></div>` : ''}<p>Your report was turned into text on this phone, and personal details were taken out. Only the text below is sent, never the ${d.photo ? 'photo' : 'PDF'}.</p>${d.photo && d.sure < 75 ? '<p class="warn" style="margin-top:8px">The photo was hard to read, so expect mistakes. A flatter, brighter photo works better.</p>' : ''}${d.found ? '' : '<p class="redtext" style="margin-top:8px">No results were found in it. Put lines back below, or send pictures instead.</p>'}
      <label class="f"><span>Text to send. Delete anything personal that’s left.</span><textarea data-reptext spellcheck="false" autocapitalize="off" autocorrect="off" style="height:270px">${esc(d.text)}</textarea></label>
      ${d.out.length ? `<details><summary>Taken out (${d.out.length} line${d.out.length > 1 ? 's' : ''})</summary><p class="mute small">These stay on your phone. Put a line back only if it’s a test result.</p><div class="outs">${d.out.map((l,i)=> `<div><span>${esc(l)}</span><button class="link" data-act="repback" data-i="${i}">Put back</button></div>`).join('')}</div></details>` : ''}
      ${n ? `<button class="btn wide" style="margin-top:12px" data-act="repview">See the ${d.photo ? 'photo' : 'PDF'}</button>` : ''}<button class="link" data-act="reppics" style="margin-top:8px">Text looks wrong? Send pictures instead</button>
      <details ${key ? '' : 'open'}><summary>Use the ChatGPT or Claude app instead</summary><div><p>No key needed. This copies the question with your cleaned text, so there’s nothing to upload. Paste it there, then paste the reply here.</p><button class="btn wide" style="margin-top:10px" data-act="repcopy">Copy question and text</button>${paste}</div></details>${key && !claude ? `<p class="mute small" style="margin-top:10px">${free}</p>` : ''}`, foot:key ? `<button class="btn main" data-act="repread" ${d.text.trim() ? '' : 'disabled'}>Read this text</button>` : '<button class="btn main" data-act="aikey">Add a free AI key to continue</button>'};
    if(st === 'pw') return {title:'Read a report', focus:'reppw', body:`<p>This PDF needs a password. Labs often use your phone number, or part of your name and birth year. It’s only used on this phone.</p>${d.msg ? `<p class="redtext" style="margin-top:8px">${d.msg}</p>` : ''}<form id="f-reppw"><label class="f"><span>Password</span><input id="reppw" name="pw" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required></label><button class="btn main wide" style="margin-top:14px">Open</button></form><button class="link" data-act="repdrop" style="margin-top:6px">Choose another file</button>`};
    if(st === 'check'){ const all = [...d.rows,...d.words,...d.scans], ok = all.filter(r=> r.ok).length, row = (r,i)=>{ const bad = badResult(r), old = STATE.tests.find(t=> testKey(t) === testKey(r) && t.date === d.date); return `<div class="row"><button data-act="repedit" data-i="${i}"><span class="t"><b>${esc(r.name)}</b><i class="wrap">${r.name.toLowerCase() !== r.printed.toLowerCase() ? `Printed as ${esc(r.printed)}. ` : ''}${r.range ? `Range ${esc(r.range)}${r.lo == null && r.hi == null ? ' (not used)' : ''}` : 'No range printed'}</i>${bad ? `<i class="wrap redtext">${bad}</i>` : r.note && !r.ok ? `<i class="wrap warn">${r.note}</i>` : ''}${old ? `<i class="wrap">${old.v === r.v && old.unit === r.unit ? 'Already saved' : `Replaces ${esc(valueText(old))}`}</i>` : ''}</span><b class="num val">${esc(r.k === 'bp' ? `${r.v}/${r.v2}` : r.raw)}<small>${esc(r.unit)}</small></b></button><button class="tick ${r.ok ? 'on' : ''}" data-act="repok" data-i="${i}" ${pressed(r.ok)} aria-label="${esc(r.name)} ${esc(r.raw)} ${esc(r.unit)} is correct">${ICON.check}</button></div>`; };
      const look = d.rows.map((r,i)=>[r,i]).filter(([r])=> badResult(r) || r.note), fine = d.rows.map((r,i)=>[r,i]).filter(([r])=> !badResult(r) && !r.note), say = (l,k)=> l.map((z,i)=> `<div class="row"><span class="main"><span class="t"><b>${esc(z.n)}</b><i class="wrap">${esc(z.v)}${z.r ? `<span class="mute">, expected ${esc(z.r)}</span>` : ''}</i></span></span><button class="tick ${z.ok ? 'on' : ''}" data-act="repword" data-l="${k}" data-i="${i}" ${pressed(z.ok)} aria-label="${esc(z.n)} is correct">${ICON.check}</button></div>`).join(''), fold = (t,h,open)=> h ? `<details class="repf" ${open ? 'open' : ''}><summary>${t}</summary><div class="list reps">${h}</div></details>` : '';
      return {title:'Check the results', body:`<div class="card repsum"><b class="num">${all.length}</b><p>${d.here ? 'results read on this phone. Nothing was sent to any AI.' : 'results copied by the AI.'}</p></div>${d.photo ? '<p class="warn" style="margin-top:8px"><b>Check every decimal point.</b> Photos lose them easily: 2.1 can turn into 21, and 0.4-4.8 into 04-48.</p>' : ''}
        <label class="f"><span>Date of the test</span><input type="date" data-repdate max="${today()}" value="${d.date}"></label>${d.date ? '' : '<p class="redtext small" style="margin-top:6px">No date was found. Enter the one on your report.</p>'}
        ${look.length ? `<h3 class="title">Check ${look.length === 1 ? 'this one' : `these ${look.length}`}</h3><div class="list reps" style="margin-top:6px">${look.map(([r,i])=> row(r,i)).join('')}</div>` : d.here ? `<p class="repok">${ICON.check} Every number matches your PDF.</p>` : ''}
        ${fold(`Numbers (${fine.length})`,fine.map(([r,i])=> row(r,i)).join(''),!d.here)}${fold(`Word results (${d.words.length})`,say(d.words,'words'))}${fold(`Scans and heart tests (${d.scans.length})`,say(d.scans,'scans'),true)}
        ${d.blank && d.blank.length ? `<div class="note" style="margin-top:12px"><p><b>${d.blank.length === 1 ? `Page ${d.blank[0]} is a picture` : `${d.blank.length} pages are pictures`}</b>, such as heart tracings or handwriting, so they weren’t read. Type what they conclude, if you like.</p></div>` : ''}<form id="f-repnote" class="keepkb"><div class="orow"><label class="abox grow"><input name="v" maxlength="200" placeholder="Such as: treadmill test negative" aria-label="Add a finding"></label><button class="btn">Add</button></div></form>
        <div class="btns" style="margin-top:12px">${n ? '<button class="btn" data-act="repview">See the report</button>' : ''}${d.here ? '<button class="btn" data-act="repai">Something missing?</button>' : ''}</div>
        ${d.left.length ? `<h3 class="title">Couldn’t be read</h3><div class="card" style="margin-top:6px">${d.left.map(z=> kv(esc(z.name),'Unreadable')).join('')}</div>` : ''}
        <button class="link" style="color:var(--chilli);margin-top:8px" data-act="repdrop">Throw this reading away</button>`, foot:all.length ? `<button class="btn main" data-act="repsave" ${ok ? '' : 'disabled'}>${ok === all.length ? `Save all ${ok}` : ok ? `Save ${ok} of ${all.length}` : 'Tick what’s correct'}</button>` : ''}; }
    const g = d && d.pdf && d.pdf.doc ? d.pdf.doc.numPages : 0;
    return {title:'Read a report', body:`${d && d.msg ? `<div class="note stop" style="margin-top:0"><p>${esc(d.msg)}</p></div>` : ''}${n ? `${!pics ? `<p>These pages will be turned into text on your phone, with personal details taken out. The ${d.pdf ? 'PDF' : 'photos'} won’t be sent.</p>` : `<div class="note" style="margin:0 0 12px"><p><b>Cover your name first.</b> Also cover your phone number, patient ID and any barcode or QR code. ${claude ? 'The pages go to Claude with your own key.' : 'On Google’s free plan, people may review what you send and it can be used to improve Google’s products, so Google asks you not to send personal details.'}</p></div>`}
      ${g > PAGES ? `<p class="mute" style="margin-top:10px">Your PDF has ${g} pages. Read ${PAGES} at a time:</p><div class="quick">${Array.from({length:Math.ceil(g/PAGES)},(_,i)=> `<button class="chip num" data-act="repgroup" data-n="${i*PAGES}" ${pressed(d.pdf.from === i*PAGES)}>${i*PAGES+1 === Math.min(g,(i+1)*PAGES) ? g : `${i*PAGES+1}–${Math.min(g,(i+1)*PAGES)}`}</button>`).join('')}</div>` : ''}
      ${d.pages.map((p,i)=>{ const on = covering && covering.i === i; return `<div class="card pg"><canvas data-page="${i}" class="${on ? 'covering' : ''}" role="img" aria-label="Page ${i+1}"></canvas>${on ? '<p class="small" style="margin-top:8px"><b>Drag across anything you want to hide.</b></p>' : ''}<div class="btns">${pics ? `<button class="btn ${on ? 'main' : ''}" data-act="repcover" data-i="${i}">${on ? 'Done' : 'Cover something'}</button>` : ''}${pics && p.cover.length ? `<button class="btn" data-act="repundo" data-i="${i}">Undo</button>` : `<button class="btn" data-act="repremove" data-i="${i}">Remove page</button>`}</div></div>`; }).join('')}${d.pdf ? '' : '<button class="btn wide" style="margin-top:12px" data-act="reppick">Add another photo</button>'}`
      : `<p>Take photos of your lab report, or choose the PDF the lab sent you.</p><ol class="steps"><li>A PDF from the lab is read on your phone in seconds. Nothing is sent anywhere.</li><li>A photo is turned into text, your personal details are taken out, and your AI copies the results.</li><li>You get a plan: what you can fix, what to test again, and what needs a doctor.</li></ol><button class="btn main wide" style="margin-top:14px" data-act="reppick">Choose photos or a PDF</button><p class="mute small" style="margin-top:10px">Thali doesn’t keep the photos or the PDF, so keep your own copy.</p>`}
      ${n && !pics ? '<button class="link" data-act="reppics" style="margin-top:8px">Send pictures instead</button>' : `<details><summary>Use the ChatGPT or Claude app instead</summary><div><p>No key needed. Copy the question, add your report to a new chat there with your name covered, send both, then paste the reply here.</p><button class="btn wide" style="margin-top:10px" data-act="repcopy">Copy question</button>${paste}</div></details>`}`,
      foot:n && !pics ? '<button class="btn main" data-act="repocr">Turn into text</button>' : n ? key ? `<button class="btn main" data-act="repread">My details are covered. Read ${n > 1 ? `${n} pages` : 'it'}</button>` : '<button class="btn main" data-act="aikey">Add a free AI key to continue</button>' : ''}; },
  rplan(){ const {plan,finds} = myReport(), P = plan.list, k = s=> P.filter(f=> f.st === s), li = l=> `<ul class="dots">${l.map(z=> `<li>${esc(z)}</li>`).join('')}</ul>`, on = latestTests().map(t=> t.date).concat(finds.map(f=> f.date)).sort().pop(), offer = offerConds(), near = k('retest').length+k('self').filter(f=> f.id !== 'weight').length ? addDays(on,90) : '';
    const src = f=> [...(f.s||[]).map(z=> `<a href="${FIND_SRC[z][1]}" target="_blank" rel="noopener">${FIND_SRC[z][0]}</a>`),f.g && GUIDES[f.g] ? `<button class="link tight" data-act="guide" data-k="${f.g}">Food guide</button>` : ''].filter(Boolean).join(', '), card = f=> `<section class="card find ${f.st}"><div class="fh"><div><b>${esc(f.t)}</b>${f.facts.map(z=> `<p>${esc(z)}</p>`).join('')}</div><em class="tag ${FIND_TAG[f.st][1]}">${FIND_TAG[f.st][0]}</em></div>${f.do.length ? `<h3>${f.st === 'doctor' ? 'Your part' : 'What to do'}</h3>${li(f.do)}` : ''}<h3>Doctor</h3><p>${esc(f.doc)}</p>${src(f) ? `<p class="mute small" style="margin-top:8px">${src(f)}</p>` : ''}</section>`;
    const group = (s,t,w)=> k(s).length ? `<h3 class="title" id="g-${s}">${t}</h3><p class="mute small">${w}</p>${k(s).map(card).join('')}` : '', dates = [k('doctor').length ? ['This week',`See a doctor about: ${k('doctor').map(f=> f.t.charAt(0).toLowerCase()+f.t.slice(1)).join('; ')}.`] : null,...plan.soon.map(z=> ['In 2 to 3 weeks',z+'.']),near ? [near <= today() ? 'Now' : shortDate(near),'Repeat the blood tests marked “Start, then retest” and “Fix yourself”.'] : null].filter(Boolean);
    if(!latestTests().length && !finds.length) return {title:'Your report', body:'<p class="mute">No results yet.</p>'};
    return {title:'Your report, and what to do', body:`<section class="card"><p>${P.length ? `<b>${k('retest').length+k('self').length} of ${P.length} findings</b> you can start on yourself. ${k('doctor').length ? `<b>${k('doctor').length}</b> need a doctor.` : 'None need a doctor right now.'}` : '<b>Nothing is out of range.</b>'} <span class="mute">From ${yearDate(on)}.</span></p>${['doctor','retest','self'].filter(s=> k(s).length).map(s=> `<div class="fsum"><em class="tag ${FIND_TAG[s][1]}">${FIND_TAG[s][0]}</em><span>${k(s).map(f=> esc(f.t)).join(', ')}</span></div>`).join('')}</section>
      ${k('doctor').length || plan.same.length ? `<section class="card screen"><h2>Go to a hospital the same day for</h2>${li([...plan.same,'Sudden severe headache, weakness on one side, trouble speaking, or chest pain'])}</section>` : ''}
      ${dates.length ? `<section class="card"><h2>Dates to follow</h2>${dates.map(([d,w])=> `<div class="fdate"><b>${d}</b><span>${esc(w)}</span></div>`).join('')}</section>` : ''}${Object.keys(plan.ask).length ? `<section class="card"><h2>Tests to ask for</h2>${Object.keys(plan.ask).map(d=> `<h3 style="font-size:calc(16px*var(--fs));margin-top:12px">${d}</h3>${li(plan.ask[d])}`).join('')}</section>` : ''}
      ${group('doctor','Needs a doctor','Food and habits support treatment here. They don’t replace it.')}${group('retest','Start yourself, then test again','Habits help these, but may not fix them fully.')}${group('self','You can work on these','No doctor needed to start.')}
      ${plan.minor.length ? `<section class="card"><h2>Slightly out of range, low concern</h2>${li(plan.minor)}<p class="mute small">Show these at your next visit.</p></section>` : ''}
      ${offer.length ? `<section class="card"><h2>Match your food to this</h2><p style="margin-top:6px">Thali can check every food for: ${offer.map(z=> esc(COND[z][1].toLowerCase())).join(', ')}.</p><button class="btn main wide" style="margin-top:10px" data-act="rpconds">Turn these on</button></section>` : ''}<div class="btns" style="margin-top:12px"><button class="btn main" data-act="coach">Make my food and workout plan</button></div>
      ${plan.normal.length ? `<h3 class="title">Normal, and how to keep it that way</h3>${plan.normal.map(z=> `<section class="card fnorm"><h2>${z.n}</h2><p>${esc(z.l.join(', '))}</p><p class="mute small">${z.tip}</p></section>`).join('')}` : ''}
      <p class="mute small" style="margin-top:14px">Made on this phone by fixed rules, not by AI. It isn’t a diagnosis and doesn’t replace your doctor. Never start, stop or change a medicine because of it.</p>`, foot:'<button class="btn" data-act="rpshare">Share</button><button class="btn main" data-act="close">Done</button>'}; },
  mine(s){ const l = mineList(s.k), my = /^My /.test(s.k), none = {'Favourites':'Tap the star beside any food, and it’s kept here.','My meals':'Save a meal you often eat, and add it in one tap.','My foods':'Foods you type in or scan are kept here.'}[s.k];
    return {title:s.k, body:`${l.length ? `<div class="list" id="mine">${l.map(b=> foodRow(b,false,0,my)).join('')}</div>` : `<p class="mute">${none}</p>`}${s.k === 'My meals' ? `<button class="btn main wide" style="margin-top:14px" data-act="newrecipe">New meal or recipe</button><div class="btns" style="margin-top:10px"><button class="btn" style="background:var(--card)" data-act="plan">Paste a diet plan</button>${l.length ? '<button class="btn" style="background:var(--card)" data-act="sharemeals">Share my meals</button>' : ''}</div>` : s.k === 'My foods' ? '<button class="btn main wide" style="margin-top:14px" data-act="newfood">New food</button>' : ''}`}; },
  kitchen(){ return {title:'What’s in my kitchen', body:kitchenPart()}; },
  /* One exercise of the workout under way: its name, sets, reps or minutes. Only this day changes. */
  exedit(s){ const e = ((day(date).session||{}).ex||[])[s.i]; if(!e) return {title:'Edit exercise',body:''}; const c = e.kind === 'cardio'; return {title:'Edit exercise', focus:c ? 'exmin' : 'exsets', body:`<form id="f-exedit" class="keepkb"><label class="f" style="margin-top:0"><span>Name</span><input name="name" type="text" maxlength="60" value="${esc(e.name)}" autocomplete="off"></label><div class="orow" style="margin-top:12px">${c ? amtBox('Minutes','exmin','name="min" type="number" inputmode="numeric" min="1" max="600"',e.min||'','min') : amtBox('Sets','exsets','name="sets" type="number" inputmode="numeric" min="1" max="20"',e.sets,'sets')+amtBox('Reps','exreps','name="reps" type="text" maxlength="9" placeholder="8-12" autocomplete="off"',e.lo ? e.lo+(e.hi > e.lo ? '-'+e.hi : '') : '',holds(e.name) ? 'sec' : 'reps')}<button class="btn main">Save</button></div><p class="mute small" style="margin-top:8px">Only this day changes. Your plan stays as it is.</p><button type="button" class="link" style="color:var(--chilli);margin-top:6px" data-act="exdrop">Remove this exercise</button></form>`}; },
  sown(){ return {title:'Custom workout', focus:'sown', body:ownForm()}; },
  schange(){ const s = day(date).session, p = planned(date), rt = routine(p), l = (rt ? [rt] : []).concat(STATE.routines.filter(x=> x !== rt)), row = (act,k,b,i)=> `<div class="row"><button data-act="${act}" ${k}><span class="t"><b>${b}</b><i class="wrap">${i}</i></span><span class="mute">${ICON.right}</span></button></div>`;
    return {title:s ? 'Change workout' : 'Choose a workout', body:`${s && doneSets(s) ? '<p class="mute" style="margin-bottom:10px">The sets you’ve done stay in your day.</p>' : ''}${ownForm()}
      <h3 class="title">Or pick one</h3><div class="list" style="margin-top:6px">${l.map(x=> row('sswap',`data-id="${esc(x.id)}"`,esc(x.name),`${x === rt ? 'Planned today. ' : ''}${planText(x.ex)}`)).join('')}${STATE.conds.includes('pregnant') ? '' : row('sswap',`data-k="${female() ? 'whome' : 'home'}"`,'15 minutes at home','No equipment')}${row('wtab','data-v="plans"','Ready-made plans','Follow a plan for weeks')}</div>${s ? '<button class="link" style="color:var(--chilli);margin-top:14px" data-act="sdrop">Remove this workout</button>' : ''}`}; },
  /* Every set that was done, open to change. It works on a copy, so nothing changes until Save. */
  sedit(s){ const box = (i,j,k,v,u,l)=> `<label class="abox"><input data-se="${i},${j},${k}" type="number" inputmode="decimal" min="0" step="any" value="${v == null ? '' : v}" placeholder="–" aria-label="${l}"><i>${u}</i></label>`;
    return {title:'Edit workout', body:`<label class="f" style="margin-top:0"><span>Name</span><input data-sename type="text" maxlength="60" value="${esc(s.name)}"></label>${s.ex.map((e,i)=> `<section class="card sed"><div class="head"><b>${esc(e.name)}</b><button class="round" data-act="sedel" data-i="${i}" aria-label="Remove ${esc(e.name)}">${ICON.x}</button></div>${e.l.map((l,j)=> `<div class="sedr"><span class="num mute">${e.kind === 'cardio' ? '' : j+1}</span>${e.kind === 'cardio' ? box(i,j,'min',l.min,'min',`${esc(e.name)} minutes`) : `${holds(e.name) ? '' : box(i,j,'kg',l.kg,wUnit(),`${esc(e.name)} set ${j+1} weight`)}${box(i,j,'reps',l.reps,holds(e.name) ? 'sec' : 'reps',`${esc(e.name)} set ${j+1} ${holds(e.name) ? 'seconds' : 'reps'}`)}`}${e.kind === 'cardio' ? '' : `<button class="round" data-act="sedset" data-i="${i}" data-j="${j}" aria-label="Remove set ${j+1}">${ICON.minus}</button>`}</div>`).join('')}${e.kind === 'cardio' ? '' : `<button class="link" data-act="sedplus" data-i="${i}">${ICON.plus} Add a set</button>`}</section>`).join('')}
      <form id="f-sedadd" class="keepkb" style="margin-top:14px"><div class="orow"><label class="abox grow"><input name="t" maxlength="140" placeholder="Another exercise, like Curl 3 x 12" aria-label="Another exercise" autocomplete="off"></label><button class="btn">Add</button></div></form><button class="link" style="color:var(--chilli);margin-top:14px" data-act="sdrop">Remove this workout</button>`, foot:'<button class="btn" data-act="close">Cancel</button><button class="btn main" data-act="sedsave">Save</button>'}; },
  wedit(s){ const w = day(date).workouts[s.i]; if(!w) return {title:'Edit activity',body:''}; return {title:esc(w.name), focus:'wemin', body:`<form id="f-wedit" class="keepkb"><div class="orow">${amtBox('Minutes','wemin','name="min" type="number" inputmode="numeric" min="1" max="1440"',w.duration||'','min')}${amtBox('Calories','wekcal','name="kcal" type="number" inputmode="numeric" min="0" max="5000"',w.kcal||'','kcal')}<button class="btn main">Save</button></div><p class="mute small" style="margin-top:8px">Calories follow the minutes unless you type your own.</p></form>`}; },
  sadd(){ const past = [...new Set(Object.keys(STATE.diary).sort().slice(-40).flatMap(k=> ((STATE.diary[k].session||{}).ex||[]).map(e=> e.name)))].filter(n=> !day(date).session.ex.some(e=> e.name === n)).slice(-6).reverse(); return {title:'Add your own exercise', focus:'sown', body:`<form id="f-sadd" class="keepkb"><div class="orow"><label class="abox grow"><input id="sown" name="t" maxlength="140" placeholder="Bicep curl 3 x 12" aria-label="Exercise" autocomplete="off"></label><button class="btn main">Add</button></div><p class="mute small" style="margin-top:8px">Sets like “3 x 12”, or minutes like “Cycling 20 min”.</p>${past.length ? `<div class="quick wrap" style="margin-top:10px">${past.map(n=> `<button type="button" class="chip" data-act="sfill" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}</form>`}; },
  repview(){ const g = draft.pdf ? draft.pdf.doc.numPages : 0; return {title:'Your report', body:`${g > PAGES ? `<div class="quick">${Array.from({length:Math.ceil(g/PAGES)},(_,i)=> `<button class="chip num" data-act="repgroup" data-n="${i*PAGES}" ${pressed(draft.pdf.from === i*PAGES)}>${i*PAGES+1}–${Math.min(g,(i+1)*PAGES)}</button>`).join('')}</div>` : ''}<p class="mute small" style="margin-top:4px">Swipe sideways to see the whole page.</p>${draft.pages.map((p,i)=> `<div class="wide-pg"><canvas data-page="${i}" role="img" aria-label="Page ${i+1}"></canvas></div>`).join('')}`, foot:'<button class="btn main" data-act="close">Back</button>'}; },
  test(s){ const rep = s.rep != null; const t = TEST[s.k], two = t && t.two, needsRange = !t || !(t.r || t.men), f = (k,l,extra='')=> `<label class="f"><span>${l}</span><input data-tf="${k}" type="number" inputmode="decimal" step="any" min="0" value="${s[k] == null ? '' : s[k]}" ${extra}></label>`;
    return {title:rep ? 'Correct this value' : 'Add a result', body:`${rep ? `<p class="mute">Read as: ${esc(s.printed)}, ${esc(s.raw)} ${esc(s.unit0||s.unit)}</p>` : ''}<label class="f" style="margin-top:4px"><span>Test</span><select data-tf="k"><option value="">Choose a test</option>${TESTS.map(([g,l])=> `<optgroup label="${g}">${l.map(z=> `<option value="${z.k}" ${z.k === s.k ? 'selected' : ''}>${esc(z.n)}</option>`).join('')}</optgroup>`).join('')}<optgroup label="Other"><option value="x" ${s.k === 'x' ? 'selected' : ''}>Another test</option></optgroup></select></label>
      ${s.k === 'x' ? `<label class="f"><span>Name of the test</span><input data-tf="name" type="text" maxlength="60" value="${esc(s.name||'')}"></label>` : ''}
      ${s.k ? `<div class="two">${two ? f('v','Upper (systolic)')+f('v2','Lower (diastolic)') : f('v','Result')+(t ? t.u.length > 1 ? `<label class="f"><span>Unit</span><select data-tf="unit">${unitsOf(t).includes(s.unit) ? '' : '<option value="" selected>Choose</option>'}${unitsOf(t).map(u=> `<option ${u === s.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label>` : `<div class="f"><span class="f-l">Unit</span><p style="padding:11px 0">${esc(s.unit)}</p></div>` : `<label class="f"><span>Unit</span><input data-tf="unit" type="text" maxlength="20" value="${esc(s.unit||'')}"></label>`)}</div>
      ${rep ? '' : `<label class="f"><span>Date of the test</span><input data-tf="date" type="date" max="${today()}" value="${s.date}"></label>`}
      <h3 class="title">Range printed on the report${needsRange ? '' : ' (optional)'}</h3><div class="two">${f('lo','From')}${f('hi','To')}</div><p class="mute small" style="margin-top:8px">${needsRange ? 'There’s no confirmed general limit for this test here, so your report’s range is used. Leave one side empty if it says “less than” or “more than”.' : 'Labs differ slightly, so add it if your report shows one.'}</p>` : ''}`, foot:s.k ? `<button class="btn main" data-act="testsave">${rep ? 'This is correct' : 'Save'}</button>` : ''}; },
  testinfo(s){ const all = testsOf(s.id), t = all[all.length-1]; if(!t) return {title:'Test',body:'<p class="mute">Deleted.</p>'}; const d = TEST[t.k], z = testStatus(t,whoAmI()), g = d && d.c && GUIDES[d.c], base = v=> d ? toBase(d,v.v,v.unit) : v.v, topBand = z.target !== 'Set by your doctor' && d && d.r && t.unit === unitsOf(d)[0] ? (d.r.find(b=> b[1] !== 'doctor')||[])[0] : null;
    return {title:esc(t.name), body:`<div class="card" style="margin-top:4px"><div class="big num">${num2(t.v)}${t.v2 != null ? '/'+num2(t.v2) : ''}<small>${esc(t.unit)}</small></div><p style="margin-top:10px">${stTag(z.st)}</p><p style="margin-top:8px">${esc(z.why)}</p>${z.target ? kv('Target',esc(z.target)) : ''}${kv('Tested',longDay(t.date))}${d && d.note && z.st !== 'in' ? `<p class="mute small">${esc(d.note)}</p>` : ''}${d && d.s ? `<p class="mute small" style="margin-top:6px">Limits: <a href="${SOURCES[d.s][1]}" target="_blank" rel="noopener">${esc(SOURCES[d.s][0])}</a></p>` : ''}</div>
      ${all.length > 1 ? `<div class="card"><h3 style="font-size:calc(17px*var(--fs))">Trend</h3>${lineChart(all.map(q=>({date:q.date,v:base(q)})),v=> v,d ? unitsOf(d)[0] : t.unit,topBand && topBand < 900 ? topBand : null,false,topBand ? 'Limit' : '')}</div>` : ''}
      ${['self','retest'].includes(z.st) && g ? `<h3 class="title">What you can do</h3><div class="card" style="margin-top:6px"><ul class="dots">${g[1].slice(0,2).concat(g[2].slice(0,2).map(q=> 'Go easy on: '+q.charAt(0).toLowerCase()+q.slice(1)),g[3].slice(0,1)).map(q=> `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
      ${g ? `<button class="link" data-act="guide" data-k="${d.c}">Open the full guide</button>` : ''}
      <label class="f"><span>Remind me to retest</span><input type="date" data-due="${esc(t.id)}" value="${t.due}"></label><p class="mute small" style="margin-top:6px">Reminders show inside the app, from a week before. ${d && d.d && t.due ? 'The date is this app’s suggestion, so change it to what your doctor says.' : ''}</p>
      <div class="btns"><button class="btn main" data-act="testadd" data-k="${t.k}" data-name="${esc(t.name)}">Add a new result</button></div><button class="btn wide" style="margin-top:10px" data-act="testask">Copy a question for ChatGPT or Claude</button><p class="mute small" style="margin-top:6px">It copies this result with your age and sex, not your name. The answer explains; it can’t change the status here.</p>
      <h3 class="title">Results</h3><div class="list" style="margin-top:6px">${[...all].reverse().map(q=> `<div class="row"><span class="main"><span class="t"><b>${esc(valueText(q))}</b><i>${longDay(q.date)}</i></span>${stTag(testStatus(q,whoAmI()).st)}</span><button class="round" data-act="testdel" data-id="${esc(q.id)}" aria-label="Delete this result">${ICON.x}</button></div>`).join('')}</div>`}; },
  nut(s){
    const k = s.k, row = NUTRIENT_GROUPS.flatMap(g=> g.rows).find(r=> r[0] === k), [,label,u,gk] = row, n = NUTRIENTS[k], av = null, val = totals(date)[k], rda = rdaOf(k), goal = goalOf(k,gk), lim = n.limit ? n.fixed || goal : null, ul = ulOf(k), counted = n.only ? fromPills(k) : val, top = lim || ul, red = lim ? val > lim : !!ul && counted >= ul;
    const v = x=> `${fmt(x)} ${u}`, full = lim ? lim*1.25 : ul && !n.only ? Math.max(ul*1.08,val) : Math.max((goal||val||1)*1.4,val), at = x=> clamp(x/full,0,1)*100, need = n.kg ? n.kg*bodyKg() : null, srcV = naturalSources(k,true), srcN = naturalSources(k,false), m = MORE[k]||{}, got = eatenFrom(k), when = dayName(date);
    const say = red ? lim ? `Over your limit of ${v(lim)}.` : `${n.only ? 'Supplements alone give' : 'You’re at'} ${v(counted)}, at or past the upper limit of ${v(ul)}.${n.only ? '' : ' One day is rarely a problem; it matters when it’s most days.'}` : lim ? `Within your limit. ${v(lim-val)} left.` : goal ? val >= goal ? 'You’ve reached the recommended amount, and you’re within the safe range.' : `${Math.round(val/goal*100)}% of the recommended amount, and within the safe range.` : 'There’s no daily target for this one.';
    const side = (h,l,short)=> l ? `<h3 class="title">${h}</h3><div class="card side" style="margin-top:6px">${[l.length > 1 ? 'What happens' : '','How it happens','Who should take care'].map((q,i)=> l[i] ? `${q ? `<h4>${q}</h4>` : ''}<p>${l[i]}</p>` : '').join('')}</div>` : short ? `<h3 class="title">${h}</h3><div class="card" style="margin-top:6px"><p>${short}</p></div>` : '';
    const list = (h,l,d)=> `<h4 class="diet">${mark(d)} ${h}</h4>${l.length ? `<div class="list" style="margin-top:6px">${l.map(o=> `<div class="row"><button data-act="food" data-t="db" data-id="${esc(o.f.id)}"><span class="t"><b>${esc(o.f.name)}</b><i>${o.g} g${goal ? `, ${Math.round(o.v/goal*100)}% of a day${lim ? '’s limit' : ''}` : ''}</i></span><span class="kc num">${fmt(o.v)} <i>${u}</i></span></button></div>`).join('')}</div>` : ''}${l.length < 5 ? `<p class="mute small" style="margin:6px 2px">${l.length ? `Only ${l.length} in the food tables ha${l.length > 1 ? 've' : 's'} a useful amount.` : 'None in the food tables has a useful amount.'}</p>` : ''}${k === 'vitB12' && d === 'v' ? '<p class="mute small" style="margin:6px 2px">Only dairy has it, and not much. Vegetarians are often low, so ask your doctor about a blood test.</p>' : ''}`;
    return {title:label, body:`<div class="card" style="margin-top:4px"><div class="big num">${fmt(val)}<small>${u}, ${when.toLowerCase()}</small></div>${goal || top ? `<div class="gauge"><i class="${red ? 'over' : ''}" style="width:${at(val)}%"></i>${goal && !lim ? `<em style="left:${at(goal)}%"></em>` : ''}${top && !(n.only && !lim) ? `<em class="max" style="left:${at(top)}%"></em>` : ''}</div>` : ''}<p style="margin-top:12px" class="${red ? 'redtext' : ''}">${say}</p>
      ${rda ? kv(n.atleast ? 'Recommended, at least' : n.est ? 'Recommended (estimate)' : 'RDA',v(rda)) : need ? kv('Estimated need for you',v(need)) : ''}${goal && !lim && Math.abs(goal-(rda||goal)) > .01 ? kv('Your own target',v(goal)) : !rda && goal && !lim ? kv('Your target',v(goal)) : ''}${lim ? kv('Limit',v(lim)) : kv('Safe upper limit',ul ? v(ul) : 'None set')}${n.only ? `<p class="mute small">This limit counts only ${n.only}.${counted ? ` From supplements: ${v(counted)}.` : ''}</p>` : n.no ? `<p class="mute small">${n.no}</p>` : ''}</div>
      <h3 class="title">What it does</h3><div class="card" style="margin-top:6px">${m.d ? `<ul class="dots">${m.d.map(q=> `<li>${q}</li>`).join('')}</ul>` : `<p>${n.w}</p>`}</div>
      ${side('Too little',m.lo,n.lo)}${side('Too much',m.hi,n.hi)}
      <h3 class="title">${n.limit ? 'Foods that have the most' : 'Where to get it'}</h3>${srcV.length || srcN.length ? list('Vegetarian',srcV,'v')+list('Non-vegetarian and egg',srcN,'n') : `<div class="card" style="margin-top:6px"><p class="mute">${k === 'chromium' ? 'The food tables used here don’t measure it. Whole grains, nuts and broccoli are known vegetarian sources; meat and fish are known non-vegetarian ones.' : k === 'addedSugar' ? 'None. It’s only in food where someone added it.' : k === 'caffeine' ? 'Tea, coffee and cocoa. No meat, fish or egg has it.' : 'The food tables used here don’t measure it.'}</p></div>`}${['vitB12','choline','iodine','creatine'].includes(k) ? '<p class="mute small" style="margin:8px 2px">The Indian food tables don’t measure this one, so these are typical values for each type of food.</p>' : ''}
      ${got.length ? `<h3 class="title">Where yours came from</h3><div class="card" style="margin-top:6px;padding:4px 16px">${got.map(([a,b])=> kv(esc(a),v(b))).join('')}</div>` : ''}
      <h3 class="title">Sources</h3><div class="card" style="margin-top:6px">${n.s.map(z=> `<p style="padding:4px 0"><a href="${z[1]}" target="_blank" rel="noopener">${esc(z[0])}</a></p>`).join('')}<p class="mute small" style="margin-top:6px">${STATE.conds.includes('pregnant') || STATE.profile.age && STATE.profile.age < 19 ? 'These are for adults who aren’t pregnant. Yours are different, so ask your doctor.' : 'For healthy adults. Children, pregnancy and some illnesses need different amounts.'}</p></div>`}; },
  guide(s){ const g = GUIDES[s.k], part = (h,l)=> l.length ? `<h3 class="title">${h}</h3><div class="card" style="margin-top:6px"><ul class="dots">${l.map(q=> `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''; return {title:esc(g[0]), body:part('Eat more of',g[1])+part('Go easy on',g[2])+part('Moving',g[3])+part('See a doctor',g[4])+`<h3 class="title">Sources</h3><div class="card" style="margin-top:6px">${g[5].map(k=> `<p style="padding:5px 0"><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a></p>`).join('')}</div><p class="mute small" style="margin-top:12px">Written from these sources in ${RULES_CHECKED}. General guidance, not a diagnosis.</p>`}; },
  rules(){ const band = (r,u)=> r.map((b,i)=>{ const lo = i ? r[i-1][0] : null, c = v=> +v.toFixed(1); return `${lo == null ? `below ${c(b[0])}` : b[0] === INF ? `${c(lo)}${lo%1 && lo > 1 && String(lo).length > 5 ? ' up' : ' or more'}` : `${c(lo)} to ${c(b[0])}`}: ${STATUS[b[1]][0].toLowerCase()}`; }).join('; ');
    return {title:'Every rule', body:`<p class="mute">These fixed rules decide each status. AI never does. A range printed on your report is used as well, and anything abnormal without a rule becomes “Doctor needed”.</p>${TESTS.map(([g,l])=> `<h3 class="title">${g}</h3><div class="card" style="margin-top:6px;padding:4px 16px">${l.map(t=> `<div class="rule"><b>${esc(t.n)}</b><p>${t.r ? `${esc(unitsOf(t)[0])}: ${band(t.r)}${t.r2 ? `. Lower number: ${band(t.r2)}` : ''}` : t.men ? `${esc(unitsOf(t)[0])}. Men: ${band(t.men)}. Women: ${band(t.women)}` : 'Uses the range on your report'}${t.s ? `.${srcLink(t.s)}` : '.'}</p></div>`).join('')}</div>`).join('')}
      <h3 class="title">Foods</h3><div class="card" style="margin-top:6px"><p>A portion is “high” at 460 mg sodium, 4 g saturated fat or 5 g added sugar, and “very high” at double that. High sodium and saturated fat follow the FDA’s 20% rule${srcLink('fda')}; the sugar level and the doubling were set by this app.</p><p style="margin-top:8px">Each warning on a food links to its own source.</p></div>
      <h3 class="title">Retest dates</h3><div class="card" style="margin-top:6px"><p>90 days for sugar, cholesterol, liver and vitamins, 75 for TSH, 30 for blood pressure and 14 for hs-CRP. The first and third are this app’s suggestions. You can change any date.</p></div>
      <h3 class="title">Sources</h3><div class="card" style="margin-top:6px">${Object.keys(SOURCES).filter(k=> SOURCES[k][1]).map(k=> `<p style="padding:5px 0"><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a></p>`).join('')}</div>`}; },
  welcome(x = {}){ const n = x.step||0; return {title:n ? n === 1 ? 'About you' : 'Your goal' : 'Welcome to Thali', body:`<div class="steps3" role="img" aria-label="Step ${n+1} of 3">${[0,1,2].map(i=> `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>${n === 0 ? `${seg('lang',[['en','English'],['hi','हिंदी']],STATE.goals.lang)}<div class="f"><span class="f-l">Light or dark?</span>${seg('theme',[['system','Automatic'],['light','Light'],['dark','Dark']],STATE.goals.theme)}</div>` : ''}${n === 1 ? '<p class="mute" style="margin-top:12px">These give you a sensible daily target. They stay on this phone.</p>' : ''}${bodyFields(n)}${n === 0 ? '<p class="mute small" style="margin-top:14px">General information, not medical advice.</p>' : ''}${n === 2 ? '<p class="mute small" style="margin-top:14px">Thali gives general information, not medical advice. If you’re pregnant, have a condition or take medicines, check with your doctor before changing how you eat or train. <button type="button" class="link" style="min-height:0;display:inline" data-act="privacy">Privacy</button></p>' : ''}`, foot:n < 2 ? `${n ? '<button class="btn" data-act="wstep" data-n="-1">Back</button>' : '<button class="btn" data-act="skip">Skip</button>'}<button class="btn main" data-act="wstep" data-n="1">Next</button>` : `<button class="btn" data-act="wstep" data-n="-1">Back</button><button class="btn main" id="startbtn" data-act="start">${startText()}</button>`}; },
};
const countText = s=>{ const n = s.added.length, k = s.added.reduce((t,e)=> t+entryN(e).kcal, 0); return n ? `<b>${n} added</b>, <span class="num">${nf(k)} kcal</span>` : '<span class="mute">Tap + to add a serving</span>'; };
const recipeSum = (s,n)=> `<b class="num">${nf(n.kcal/(s.serves||1))} kcal</b> a serving`;
const amtNote = (s,b)=> s.unit === 'g' ? byWeight(b) ? 'grams' : `grams (${r1(s.amt/(b.grams||1))} × ${esc(b.label)})` : s.unit === 'ml' ? 'ml' : s.unit !== 's' ? (u=> `1 ${u.label.toLowerCase()} is about ${u.g < 10 ? r1(u.g) : Math.round(u.g)} g`)(measure(b,s.unit)) : /\d ?(g|ml)\b/.test(b.label) ? esc(b.label) : `${esc(b.label)} is ${Math.round(b.grams)} g`;
const factsHtml = n=> `<div class="big num">${nf(n.kcal)}<small>kcal</small></div><div class="macros" style="margin-top:14px">${MACROS.map(([k,l])=> `<div style="--c:var(--${k})"><b>${l}</b><span class="num">${grams(n[k])} g</span></div>`).join('')}</div>`;
const allNut = n=> NUTRIENT_GROUPS.map(g=> g.rows.filter(r=> n[r[0]] > 0 && !['protein','carbs','fat','fiber'].includes(r[0])).map(r=> kv(r[1],`${fmt(n[r[0]])} ${r[2]}`)).join('')).join('');
function platesText(name,kg){ if(!barbell(name) || !kg) return ''; const bar = imp() ? 45 : 20, p = plates(kg,bar,imp() ? [45,35,25,10,5,2.5] : [25,20,15,10,5,2.5,1.25]); return p ? p.length ? `Each side of a ${bar} ${wUnit()} bar: ${p.join(' + ')}` : `Just the ${bar} ${wUnit()} bar` : ''; }
const metric = k=> STATE.metrics.filter(m=> m.k === k).sort((a,b)=> a.date < b.date ? -1 : 1);
const localStamp = ms=>{ const d = new Date(ms); return `${keyOf(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fastText = f=>{ const t = Math.round(f*60); return t%60 ? `${Math.floor(t/60)} h ${t%60} min` : `${t/60} hours`; };
/* Newest first: what was typed for a day, and fasts from when there was a timer. */
const fastDays = ()=>{ const o = {}; STATE.fasts.forEach(x=> o[keyOf(new Date(x.e))] = (x.e-x.s)/36e5); Object.keys(STATE.diary).forEach(k=>{ if(STATE.diary[k].fasted) o[k] = STATE.diary[k].fasted; }); return Object.entries(o).sort((a,b)=> a[0] < b[0] ? 1 : -1); };
const hasDiet = ()=> !!STATE.plan && STATE.plan.meals.some(d=> d.some(id=> STATE.customMeals.some(x=> x.id === id && !x.gone)));
const rpeText = (v,cardio)=> !v ? '1 is no effort, 10 is everything you had.' : v === 10 ? 'Everything you had.' : cardio ? v >= 8 ? 'Very hard, couldn’t talk.' : v >= 5 ? 'Working, short sentences only.' : 'Easy, could chat.' : v >= 7 ? `About ${10-v} more rep${v === 9 ? '' : 's'} left in you.` : v >= 5 ? 'Several reps left in you.' : 'Light, like a warm-up.';
function bestBefore(name){ const x = lifts().find(l=> l.e.name.toLowerCase() === name.toLowerCase()); return x && x.log.some(d=> d.date !== date) ? {weighted:x.weighted,v:Math.max(...x.pts.map(p=> p.v))} : null; }
function openSet(i,j){
  const e = day(date).session.ex[i], own_ = e.log[j], p = lastSets(e.name,date), src = own_ || [...e.log.slice(0,j)].reverse().find(Boolean) || (p && {...(p.log[j] || p.log[p.log.length-1])}) || {};
  const n = !own_ && !e.log.some(Boolean) && e.kind !== 'cardio' && advice(e); if(n){ src.kg = n.kg ? readW(n.kg) : null; src.reps = n.reps; }
  const s = {type:'setlog',i,j,kg:src.kg ? r1(showW(src.kg)) : null,reps:src.reps||null,min:src.min||e.min,rpe:own_ ? own_.rpe : null}; if(sheet){ sheet = s; drawSheet(true); } else openSheet(s);
}
const platesNow = ()=>{ const e = $('plates'); if(e && sheet) e.textContent = platesText(day(date).session.ex[sheet.i].name,sheet.kg); };
const planFit = i=> fit({name:i.food.name,n:i.food,src:'c',kind:'My foods',ref:{type:'custom'}},i.qty);
const confirmDo = (title,text,yes,fn)=> openSheet({type:'confirm',title,text,yes,fn}, !!sheet);
const byWeight = b=> /^\d+ ?g$/.test(b.label);   // "100 g" foods start in grams
/* ---------- Ways to measure a food ----------
   Everything is still kept as a share of the food's own serving. These only change how an amount is typed and shown.
   Sizes in grams are the edible part: USDA FoodData Central where it lists small, medium and large; for the rest, small is taken as
   three quarters of a medium one and large as a third more. A katori is 150 ml, a bowl and a glass 250 ml, a cup 240 ml, a tablespoon 15 ml. */
const SIZED = [[/^(red )?banana(,|$| \()|^raw banana \(/i,100,118,136],[/^apple$/i,149,182,223],[/^orange/i,96,131,184],[/^pear/i,148,178,230],[/^(green )?tomato/i,91,123,182],[/^onion, raw/i,70,110,150],[/^carrot/i,50,61,72],[/^cucumber, raw/i,100,150,250],[/^mango(?!steen| pickle| ginger| rice| shake| sticky| lassi)/i,150,200,300],[/^(egg, (raw|boiled)|poached egg)/i,38,44,50]];
const EACH = [[/^almonds/i,1.2],[/^cashews/i,1.6],[/^walnuts/i,2],[/^pista/i,.7],[/^dates, soft/i,10],[/^dates, medjool/i,24],[/^raisins/i,.5]];
const CUPS = [[/^(wheat flour|atta|maida)/i,120],[/^rice, raw/i,185],[/^sooji|^semolina/i,170],[/^besan/i,92],[/^oats, rolled/i,80],[/\bdal, .*raw|lentils|^rajma, .*raw|chana.*raw/i,190],[/^sabudana .*raw/i,170],[/^(spinach|palak|methi).*raw/i,30],[/^milk powder/i,128]];
const VESSEL = {katori:150,cup:240,bowl:250,glass:250,tbsp:15,tsp:5}, WET = new Set(['Rice','Breakfast','Dals','Vegetables','Meat, fish & egg','Sides','Meals','Sweets','Dairy & eggs','Drinks','Oils & fats','Spices & aromatics','Nuts & seeds','My foods']);
function measures(b){
  const out = [], add = (k,label,g)=>{ if(g > 0 && !out.some(x=> x.k === k || x.label.toLowerCase() === label.toLowerCase())) out.push({k,label,g}); }, L = b.label.toLowerCase(), db = b.ref.type === 'db', cap = t=> t.charAt(0).toUpperCase()+t.slice(1), one = /^1 (?!\d)([^(+]+?)\s*(?:\(.*\))?$/.exec(b.label), many = /^(\d+) (pieces|slices|eggs|leaves|pods|seeds|rolls|tacos|sticks|ribs)$/.exec(L), word = one ? one[1].trim().toLowerCase() : '', hand = /\((handful)\)/.exec(L);
  const drink = b.kind === 'Drinks' || /^(milk(?! powder| cake)|buttermilk|lassi|soy milk)/i.test(b.name), base = ()=> add('s',one ? cap(one[1].trim()) : hand ? 'Handful' : b.label,b.grams);
  if(db){
    const z = (b.kind === 'Fruits' || /\braw\b|egg/i.test(b.name)) && SIZED.find(x=> x[0].test(b.name)), few = word === 'piece' && ['Breads','Breakfast','Snacks','Sweets'].includes(b.kind);
    if(z){ const at = word === 'large' ? 3 : 2, m = word ? b.grams : z[at], r = m/z[at]; [['small','Small',1],['medium','Medium',2],['large','Large',3]].forEach(([k,l,i])=> word === k ? base() : add(k,l,z[i]*(/^(small|medium|large)$/.test(word) ? r : 1))); if(!byWeight(b)) base(); }
    else if(word === 'medium' || few){ add('small','Small',b.grams*.75); base(); add('large','Large',b.grams*4/3); }
    else if(!byWeight(b)) base();
    if(many) add('piece',cap({pieces:'piece',slices:'slice',eggs:'egg',leaves:'leaf',pods:'pod',seeds:'seed',rolls:'roll',tacos:'taco',sticks:'stick',ribs:'rib'}[many[2]]),b.grams/many[1]);
    const e = EACH.find(x=> x[0].test(b.name)); if(e) add('piece','Piece',e[1]);
    const c = CUPS.find(x=> x[0].test(b.name)); if(c){ add('cup','Cup',c[1]); if(c[1] > 60) add('tbsp','Tbsp',c[1]/16); }
    // From one spoon, bowl or glass of it, the others follow.
    const v = /^(\d+|1\/4|1\/2)?\s*(katori|cup|bowl|glass|tbsp|tsp)\b(?! sliced| cubed| arils)/.exec(L), n = v ? v[1] === '1/4' ? .25 : v[1] === '1/2' ? .5 : +(v[1]||1) : 0, curd = /^curd/i.test(b.name) && b.kind === 'Dairy & eggs', den = drink || curd ? 1.03 : v ? Math.min(1.2,Math.max(.3,b.grams/(n*VESSEL[v[2]]))) : b.kind === 'Rice' && word === 'plate' ? .65 : 0;
    if(den && !c && (drink || curd || WET.has(b.kind))){ const spoon = v && /sp$/.test(v[2]); (drink ? ['glass'] : spoon ? ['tsp','tbsp'] : ['katori','cup','tbsp']).forEach(k=> add(k,cap(k),VESSEL[k]*den)); if(drink) add('ml','ml',den); }
  } else { base(); if(/\bml\b/i.test(b.label)) add('ml','ml',1); }
  add('g','Grams',1); return byWeight(b) ? out.filter(x=> x.k !== 's') : out;
}
const measure = (b,k)=>{ const l = measures(b); return l.find(x=> x.k === k) || l.find(x=> x.k === 's') || l.find(x=> x.k === 'g'); };
const weighed = k=> k === 'g' || k === 'ml', qtyOf = (s,b)=> s.unit === 's' ? s.amt : s.amt*measure(b,s.unit).g/(b.grams||1);
const unitChips = (s,b)=>{ const l = measures(b); return l.length < 2 ? '' : `<div class="quick units" role="group" aria-label="Measure it in">${l.map(x=> `<button type="button" class="chip" data-act="unit2" data-v="${x.k}" ${pressed(s.unit === x.k)}>${esc(x.label)}</button>`).join('')}</div>`; };
const amtChips = (s,b)=>{ const u = measure(b,s.unit), l = s.unit === 'g' ? [50,100,150,200] : s.unit === 'ml' ? [100,150,200,250] : u.g < 12 && u.k === 'piece' ? [2,5,10,15] : [.5,1,1.5,2,3]; return `<div class="quick sizes">${l.map(v=> `<button class="chip num" data-act="amt" data-v="${v}" ${pressed(Math.abs(s.amt-v) < .001)}>${v === .5 ? '½' : v === 1.5 ? '1½' : v}</button>`).join('')}</div>`; };
function foodSheet(ref,extra){
  const s = {type:'food',ref,unit:'s',amt:1,meal:sheet && sheet.meal || slotNow(),...extra}, b = resolve(ref);
  if(s.unit !== 's'){ const u = measure(b,s.unit); if(u.k !== s.unit) s.unit = 's'; else s.amt = Math.round(s.amt*b.grams/u.g*(weighed(u.k) ? 1 : 100))/(weighed(u.k) ? 1 : 100); }   // amt comes in as servings
  if(s.unit === 's' && byWeight(b)){ s.unit = 'g'; s.amt = Math.round(s.amt*b.grams); }
  return s;
}
/* redraw numbers without touching the focused input */
function refreshAmount(){
  const b = resolve(sheet.ref), q = qtyOf(sheet,b), n = scale(b.n,q);
  $('fit').innerHTML = fitHtml(b,q,sheet); $('facts').innerHTML = factsHtml(n); $('allnut').innerHTML = allNut(n); $('amt-note').innerHTML = amtNote(sheet,b);
  document.querySelectorAll('.quick.sizes .chip').forEach(c=> c.setAttribute('aria-pressed', Math.abs(+c.dataset.v-sheet.amt) < .001));
}
function afterFirstLog(){ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }
/* A saved meal goes in as its separate foods, held together as a group, so each can be changed for that day.
   A recipe that makes several servings stays one line. */
const splits = m=> m.items.length > 1 && (typeof m.split === 'boolean' ? m.split : (m.serves||1) === 1);
function unpack(m,qty){ const g = {id:uid(),meal:m.id,name:m.name}; return m.items.filter(i=> resolve(i.ref)).map(i=>({ref:{type:i.ref.type,id:i.ref.id},qty:i.qty*qty/(m.serves||1),g})); }
function addEntry(ref,qty,meal,u){ keep(ref); const m = ref.type === 'meal' && STATE.customMeals.find(x=> x.id === ref.id), a = m && splits(m) ? unpack(m,qty) : [{ref:{type:ref.type,id:ref.id},qty,...(u && u !== 's' ? {u} : {})}]; day(date)[meal].push(...a); save(); afterFirstLog(); return a; }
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
const codeRef = c=> STATE.barcodeMap[c] && !isGone(STATE.barcodeMap[c]) ? STATE.barcodeMap[c] : [c,'0'+c,c.replace(/^0/,'')].filter(x=> packNow(x)).map(id=>({type:'pack',id}))[0] || null;
async function foundCode(c){
  stopScan(); const s = sheet; if(!s || s.type !== 'scan') return;
  s.code = String(c).replace(/\D/g,'').slice(0,20); s.look = ''; s.found = null; if(!s.code){ drawSheet(true); return; } if(codeRef(s.code)){ drawSheet(true); return; }
  s.look = 'load'; drawSheet(true);
  try{ const x = await offCode(s.code); s.look = 'none'; if(x && x.bad){ if(x.name) s.found = x; } else if(x) addPack(x); }catch(e){ s.look = 'off'; }
  if(sheet === s) drawSheet(true);
}
function addPack(x){ x.ix = indexOf(x.name,x.brand); if(!PACKS.has(x.code)) PACKS.set(x.code,x); return {type:'pack',id:x.code}; }

/* ---------- AI lookup ----------
   Uses the person's own key, kept in its own storage slot so it never ends up in a backup file. */
const AI_KEY = 'thali_ai_key';
const aiKey = ()=>{ try{ return localStorage.getItem(AI_KEY)||''; }catch(e){ return ''; } };
const setAiKey = k=>{ try{ if(k) localStorage.setItem(AI_KEY,k); else localStorage.removeItem(AI_KEY); }catch(e){} };
/* Asks for the list of models, which costs nothing. Only a clear refusal counts; with no internet the key is kept. */
async function keyBad(k){
  const claude = k.startsWith('sk-ant-'); try{ const r = await fetch(claude ? 'https://api.anthropic.com/v1/models?limit=1' : 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',{headers:claude ? {'x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'} : {'x-goog-api-key':k},signal:AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined}); return [400,401,403].includes(r.status); }catch(e){ return false; }
}
const AI_FIELDS = NUTRIENT_GROUPS.flatMap(g=> g.rows).map(r=> [r[0],r[2]]);
const AI_SHAPE = `Reply with one JSON object and nothing else. Keys:
name (brand and product, properly spelled), servingLabel (such as "1 scoop", "1 piece", "1 katori"), servingGrams (number), diet ("v" vegetarian, "e" contains egg, "n" meat or fish),
basis ("label" only if the numbers were read from this exact product's nutrition label, otherwise "estimate"), source (the web address the label came from, or ""),
and these as plain numbers PER 100 g (or per 100 ml for liquids), not per serving: kcal, ${AI_FIELDS.map(([k,u])=> `${k} (${u})`).join(', ')}.
Copy label numbers exactly. carbs includes fibre. Use 0 for anything the label doesn't give and you can't estimate well.`;
/* The nearest foods in Thali's own tables, sent along so the AI starts from measured Indian values instead of memory. */
function nearFoods(q){
  const how = /^(deep|fried|fry|shallow|roasted|roast|baked|steamed|boiled|grilled|cooked|tawa|with|and|the|raw|small|big|large|medium|piece|pieces|plate|bowl|cup|glass|homemade|home|made|style|special|moms?|mums?|mummy|oil|ghee|tel|one|two|three|without|extra|less|more|for)$/, all = [...new Set(foldAll(q))].filter(w=> w.length > 2 && !how.test(w)), ws = all.length > 2 ? all.filter(w=> w !== 'butter') : all, fried = /\b(fried|fry|tala|tali|tawa|ghee|oil|butter|makhan|tel)\b/i.test(q) || /तल|तेल|घी|मक्खन/.test(q);
  // A word few foods have, such as litti, says more than one that many have, such as aloo.
  const had = ws.map(w=> FOODS.map(f=> score(f.ix,[w],w,false)).map(v=> v > 5 ? v : 0)), worth = had.map(l=>{ const n = l.filter(Boolean).length; return n ? Math.log(1+FOODS.length/n) : 0; });
  const top = FOODS.map((f,x)=>({f,s:had.reduce((n,l,w)=> n+(l[x] ? worth[w]*(1+l[x]/60) : 0),0)*(1+had.filter(l=> l[x]).length/4)})).filter(x=> x.s > 0).sort((a,b)=> b.s-a.s || a.f.name.length-b.f.name.length).slice(0,7).map(x=> x.f), oil = fried && FOODS.find(f=> f.kind === 'Oils & fats' && /sunflower|mustard|vegetable/i.test(f.name)); if(oil && !top.includes(oil)) top.push(oil);
  return top.map(f=>{ const k = 100/f.servingGrams, v = n=> r1(f[n]*k); return `${f.name}: ${v('kcal')} kcal, protein ${v('protein')}, carbs ${v('carbs')}, fat ${v('fat')}, fibre ${v('fiber')}`; });
}
/* One question, one answer. Nothing else is looked up. */
const aiPrompt = q=> `Someone in India typed this into their food diary: ${JSON.stringify(q)}
Give the complete nutrition of exactly that. Every word they typed counts: the cooking method (deep fried, shallow fried, roasted, baked, steamed, boiled), the oil, ghee or butter and how much of it the food soaks up, the filling, the size, the number and the brand.
The same dish cooked another way is a different food. "aloo litti" is roasted; "aloo litti deep fried in oil" soaks up oil, so it has clearly more fat and more calories. Never give the plain dish's numbers when they typed something more specific. Where they didn't say, use the usual Indian way of making it.
Accuracy matters more than anything else here: someone manages their health with these numbers. Work like a dietitian:
1. List the ingredients with realistic raw weights for one serving, including every gram of cooking fat. Deep fried dough and snacks usually soak up 8 to 15% of their weight in oil.
2. Use standard food composition values, IFCT 2017 for Indian foods and USDA for the rest, not a guess for the whole dish.
3. Add it up, then divide by the cooked weight, allowing for water gained or lost.
4. Check before you answer: 4 x protein + 4 x carbs + 9 x fat must be within 5% of kcal, protein + carbs + fat can't be more than 100 per 100 g, and the result must make sense beside similar dishes. If it doesn't, work it out again.
For a branded or packaged product, use its own printed label as you know it.
${(l=> l.length ? `Measured values per 100 g for the closest foods in our tables. Use them as your starting point, and change them only for what is really different in what they typed:\n- ${l.join('\n- ')}\n` : '')(nearFoods(q))}If they typed an amount, such as "2 pieces" or "250 g", servingLabel and servingGrams are that whole amount. Otherwise use one usual serving. In name, keep what makes it different, such as "Aloo litti, deep fried".
${AI_SHAPE.replace('Use 0 for anything the label doesn\'t give and you can\'t estimate well.','Give your best estimate for every macro, vitamin and mineral listed, from the ingredients; use 0 only for what the food really doesn\'t contain. kcal must agree with protein, carbs and fat.')}
basis is always "estimate" and source is "".
If the text is not a food, drink or supplement, reply {"error":"not a food"}.`;
const LABEL_PROMPT = `This is a photo of a packaged food's nutrition label from India. Transcribe it exactly; do not guess unreadable numbers. If the label gives only per-serving values, convert them to per 100 g using the serving size printed. ${AI_SHAPE}
basis is "label". If no nutrition table is readable, reply {"error":"unreadable"}.`;
class AiError extends Error{}
/* Model output is untrusted: read known fields only, and reject numbers that can't be right. */
function readAiFood(text,found){
  const m = /\{[\s\S]*\}/.exec(String(text)); let o; try{ o = JSON.parse(m[0]); }catch(e){ throw new AiError('The answer wasn’t in a form Thali can read. Try again.'); }
  if(o.error === 'unreadable') throw new AiError('The nutrition table wasn’t readable. Take the photo closer, flat and in good light.');
  if(o.error || !o.name) throw new AiError('That doesn’t look like a food. Try a more specific name.');
  const num = k=>{ const v = parseFloat(o[k]); return Number.isFinite(v) && v > 0 ? v : 0; }, g = num('servingGrams')||100, k100 = g/100;
  const f = {id:'custom-'+uid(),name:String(o.name).slice(0,80),servingLabel:String(o.servingLabel||'1 serving').slice(0,30),servingGrams:g,diet:['v','e','n'].includes(o.diet) ? o.diet : '',ai:true};
  if(num('protein')+num('carbs')+num('fat') > 105 || num('kcal') > 910 || g > 3000) throw new AiError('The answer had impossible numbers, so it was thrown away. Try again.');
  NUTRIENT_KEYS.forEach(k=> f[k] = num(k)*k100);
  const made = f.protein*4+f.carbs*4+f.fat*9, off = Math.abs(made-f.kcal)-2*f.fiber;
  f.doubt = f.kcal > 20 && made > 0 && off/f.kcal > .15;
  if(found && found.photo && o.basis === 'label') f.photo = true;   // "From a label" is only ever said of a photo of one
  return f;
}
const foodSchema = ()=>{ const o = {name:{type:'string'},servingLabel:{type:'string'},servingGrams:{type:'number'},diet:{type:'string',enum:['v','e','n','']},basis:{type:'string',enum:['label','estimate']},source:{type:'string'},error:{type:'string'},kcal:{type:'number'}}; AI_FIELDS.forEach(([k])=> o[k] = {type:'number'}); return o; };
const askPhoto = photo=> aiCall({prompt:LABEL_PROMPT,photos:[photo],schema:foodSchema(),quick:true,ms:60000}).then(r=> readAiFood(r.text,{photo:true}));
/* Numbers that contradict each other are sent back once to be put right, and the better answer is kept. */
async function askFood(q){
  const ask = more=> aiCall({prompt:aiPrompt(q)+more,photos:[],schema:foodSchema(),quick:true,ms:30000}).then(r=> readAiFood(r.text)), gap = f=> Math.abs(f.protein*4+f.carbs*4+f.fat*9-f.kcal)/Math.max(1,f.kcal), one = await ask(''); if(!one.doubt) return one;
  try{ const k = 100/one.servingGrams, two = await ask(`\nYour last answer gave ${r1(one.kcal*k)} kcal with protein ${r1(one.protein*k)}, carbs ${r1(one.carbs*k)} and fat ${r1(one.fat*k)} per 100 g. Those don't agree with each other. Work it out again from the ingredients.`); return gap(two) < gap(one) ? two : one; }catch(e){ return one; }
}
/* Set when a model turns out not to know the thinking setting, so it isn't sent again. */
let plainThink = false;
/* Sends a question, with photos if there are any, to whichever AI the key belongs to. Returns its text. */
async function aiCall({prompt,photos,schema,quick,ms}){
  const key = aiKey(), claude = key.startsWith('sk-ant-'), stop = new AbortController(), timer = setTimeout(()=> stop.abort(),ms);
  const post = async(url,headers,body)=>{
    const res = await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body),signal:stop.signal});
    if(res.ok) return res.json();
    const s = res.status, why = await res.text().catch(()=> ''), key = s === 401 || s === 400 && /api.?key/i.test(why);
    const e = new AiError(key || s === 403 ? 'That key was refused. Check it at the bottom of Health, under AI food search.' : s === 402 || /credit balance/i.test(why) ? 'Your AI account has no credit left.'
      : s === 429 ? 'Your AI account has hit its limit for now. Wait a minute and try again.' : 'The AI service had a problem. Try again in a moment.');
    e.status = s; e.key = key; throw e;
  };
  try{
    if(claude){
      const d = await post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
        {model:'claude-opus-5-6',max_tokens:16000,messages:[{role:'user',content:photos.map(data=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data}})).concat({type:'text',text:prompt+' Always include error, as an empty string when there is none.'})}],output_config:{effort:'low',format:{type:'json_schema',schema:{type:'object',properties:schema,required:Object.keys(schema),additionalProperties:false}}}});
      if(d.stop_reason !== 'end_turn') throw new AiError('The AI didn’t finish its answer. Try again.');
      const texts = d.content.filter(b=> b.type === 'text').map(b=> b.text); return {text:texts.join('').includes('{') ? texts.join('') : ''};
    }
    const base = 'https://generativelanguage.googleapis.com/v1beta/', h = {'x-goog-api-key':key}, parts = photos.map(data=>({inlineData:{mimeType:'image/jpeg',data}})).concat({text:prompt});
    // Left alone, these models think for a long time. A food needs little of it. Models that don't know the setting are asked again without it.
    const call = async m=>{ const body = t=>({contents:[{parts}],generationConfig:{responseMimeType:'application/json',...(t ? {thinkingConfig:{thinkingLevel:'low'}} : {})}}), t = !!quick && !plainThink;
      try{ return await post(base+m+':generateContent',h,body(t)); }catch(e){ if(!t || e.key || e.status !== 400) throw e; const r = await post(base+m+':generateContent',h,body(false)); plainThink = true; return r; } };
    const FAST = 'models/gemini-flash-latest', LITE = 'models/gemini-flash-lite-latest';
    // The free plan can refuse one model while another still works.
    let d, first; const ask = async m=>{ if(d) return; try{ d = await call(m); }catch(e){ if(!(e instanceof AiError) || e.key || ![400,403,404,429,503].includes(e.status)) throw e; first = first||e; } };
    if(quick){
      // If the first model is slow or refuses, the lighter one starts as well, and whichever answers first is used.
      const a = call(FAST), slow = await Promise.race([a.then(()=> 0,()=> 1),new Promise(ok=> setTimeout(ok,6000,1))]);
      if(!slow) d = await a; else { const b = call(LITE); d = await new Promise((ok,no)=>{ let left = 2, why; [a,b].forEach(x=> x.then(ok,e=>{ why = why && !e.key ? why : e; if(!--left) no(why); })); }).catch(e=>{ if(!(e instanceof AiError) || e.status !== 404) throw e; first = e; }); }
    }
    else { await ask(FAST); await ask(LITE); }
    if(!d && first && first.status === 404){
      const list = await (await fetch(base+'models?pageSize=200',{headers:h,signal:stop.signal})).json(), m = (list.models||[]).filter(x=> /flash/.test(x.name) && !/image|audio|tts|live|preview/.test(x.name) && (x.supportedGenerationMethods||[]).includes('generateContent')).pop();
      if(m) await ask(m.name); }
    if(!d) throw first;
    const c = (d.candidates||[])[0]||{}; return {text:((c.content||{}).parts||[]).map(p=> p.text||'').join('')};
  }catch(e){ if(e instanceof AiError) throw e; throw new AiError(e && e.name === 'AbortError' ? 'The AI took too long. Try again.' : 'No connection to the AI. Check your internet and try again.'); }
  finally{ clearTimeout(timer); }
}
const aiSeen = new Map();   // asked before in this visit: shown at once
async function runAi(){
  const s = sheet, key = foldAll(s.q||'').join(' '); s.state = 'load'; drawSheet();
  try{ const had = !s.photo && aiSeen.get(key); s.food = had ? {...had,id:'custom-'+uid()} : s.photo ? await askPhoto(s.photo) : await askFood(s.q); if(!s.photo && !had) aiSeen.set(key,{...s.food}); s.state = 'done'; }catch(e){ s.state = 'err'; s.msg = e.message; }
  if(sheet === s) drawSheet();
}
/* Shrink the photo before it is sent; the text stays readable. */
async function readPhoto(file){
  const code = sheet && sheet.type === 'scan' ? sheet.code : '';
  try{ const b = await createImageBitmap(file), k = Math.min(1,1600/Math.max(b.width,b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width*k); c.height = Math.round(b.height*k); c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    openSheet({type:'ai',q:'',photo:c.toDataURL('image/jpeg',.85).split(',')[1],code,state:'load'},!!sheet); runAi(); }catch(e){ toast('That photo couldn’t be opened. Try another.'); }
}

/* ---------- Report upload ----------
   Pages are turned into pictures on the phone, so names can be covered before anything is sent. The draft lives in memory
   only: no picture is ever stored, and it belongs to one profile, so switching profiles throws it away. */
let draft = null, covering = null;
const PAGES = 8, repToCheck = ()=> draft && draft.stage === 'check' ? draft.rows.length : 0;
const loadPdf = ()=> window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise((ok,no)=>{ const e = document.createElement('script'); e.type = 'module'; e.src = 'pdf.js'; e.onload = ()=>{ window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.js'; ok(window.pdfjsLib); }; e.onerror = no; document.head.append(e); });
function toCanvas(src,w,h){ const k = Math.min(1,1800/Math.max(w,h)), c = document.createElement('canvas'); c.width = Math.round(w*k); c.height = Math.round(h*k); if(src) c.getContext('2d').drawImage(src,0,0,c.width,c.height); return c; }
const drawPage = (p,c)=>{ c.width = p.c.width; c.height = p.c.height; const g = c.getContext('2d'); g.drawImage(p.c,0,0); g.fillStyle = '#000'; p.cover.forEach(r=> g.fillRect(r[0]*c.width,r[1]*c.height,r[2]*c.width,r[3]*c.height)); return c; };
const pageJpeg = p=> drawPage(p,document.createElement('canvas')).toDataURL('image/jpeg',.85).split(',')[1];   // covers are painted into the picture, not laid over it
const paintPages = ()=> document.querySelectorAll('#sheet canvas[data-page]').forEach(c=>{ const p = draft && draft.pages[+c.dataset.page]; if(p) drawPage(p,c); });
const redraw = d=>{ if(draft === d){ if(sheet && sheet.type === 'report') drawSheet(); else if(!sheet) render(); } };
async function addReport(files){
  if(!draft) draft = {stage:'pick',pages:[],rows:[],left:[],date:'',msg:''}; const d = draft; d.stage = 'open'; redraw(d);
  try{ for(const f of files){ if(f.type === 'application/pdf' || /\.pdf$/i.test(f.name)){ d.pdf = {data:await f.arrayBuffer()}; d.pages = []; await openPdf(d,''); if(d.stage === 'pw') return; break; }
      if(d.pages.length >= PAGES){ toast(`Up to ${PAGES} pages at a time`); break; } if(d.pdf){ d.pdf = null; d.pages = []; } const b = await createImageBitmap(f); d.pages.push({c:toCanvas(b,b.width,b.height),cover:[],text:'',file:f}); b.close(); }
    d.stage = 'pick'; if(d.pdf) await pdfToText(d);
  }catch(e){ d.stage = 'pick'; toast(d.pdf ? 'That PDF couldn’t be opened. Try screenshots of it instead.' : 'That photo couldn’t be opened. Try another.'); if(d.pdf && !d.pages.length) d.pdf = null; }
  redraw(d);
}
async function openPdf(d,password){
  const lib = await loadPdf(); try{ d.pdf.doc = await lib.getDocument({data:d.pdf.data.slice(0),password,isEvalSupported:false}).promise; }catch(e){ if(e && e.name === 'PasswordException'){ d.stage = 'pw'; d.msg = password ? 'That password didn’t work. Try again.' : ''; redraw(d); return; } throw e; }
  await pdfPages(d,0);
}
async function pdfPages(d,from){
  d.pdf.from = from; d.pages = []; const n = d.pdf.doc.numPages;
  for(let i = from; i < Math.min(n,from+PAGES); i++){ const pg = await d.pdf.doc.getPage(i+1), v1 = pg.getViewport({scale:1}), v = pg.getViewport({scale:1800/Math.max(v1.width,v1.height)}), c = toCanvas(null,v.width,v.height); await pg.render({canvasContext:c.getContext('2d'),viewport:v,background:'#fff'}).promise; d.pages.push({c,cover:[],text:''}); pg.cleanup(); }
}
/* Most lab PDFs hold real text, which is exact. Scanned ones hold only pictures and are read like photos. */
async function pdfToText(d){
  const n = Math.min(60,d.pdf.doc.numPages), all = []; for(let i = 1; i <= n; i++){ const t = await (await d.pdf.doc.getPage(i)).getTextContent().catch(()=>({items:[]})); all.push(pdfLines(t.items)); }
  d.blank = all.map((t,i)=> t.replace(/\s/g,'').length < 40 ? i+1 : 0).filter(Boolean); const text = all.join('\n'); if(text.replace(/\s/g,'').length > 80*Math.min(n,2)){ setText(d,text,false); readHere(d,text); }
}
/* A PDF's own text, read by fixed rules on the phone. Nothing is sent, and a value whose digits are in the PDF is ticked already.
   With too few results to trust, the text goes to the AI step instead. */
function readHere(d,text){
  const o = readTable(text,today()), r = o.tests.length ? readReport(JSON.stringify(o),today(),text) : {rows:[],left:[]}, scans = readScans(text); if(r.error || r.rows.length+r.left.length < 3 && !scans.length) return;
  r.rows.forEach(z=>{ z.ok = !badResult(z) && !z.note; }); Object.assign(d,{stage:'check',here:true,rows:r.rows,left:[],words:r.left.map(z=>({n:z.name,v:z.value,r:z.range||'',ok:true})),scans:scans.flatMap(s=> [...s.says.map(v=>({n:s.name||'Scan',v,main:true,ok:true})),...s.more.filter(v=> !s.says.includes(v)).map(v=>({n:s.name||'Scan',v,ok:true}))]),date:r.date||o.date||d.date0,msg:''});
}
function setText(d,raw,photo){ const r = cleanReport(raw,PROFILES.list.map(x=> x.name).concat(STATE.profile.name),today()); Object.assign(d,{stage:'text',text:r.text,out:r.out,date0:r.date,found:r.found,photo}); }
/* Small print loses its decimal points, so each photo is read from the original at a larger size, in even light:
   every pixel is compared with the paper around it, which removes shadows. */
async function sharpPage(p){
  const b = p.file ? await createImageBitmap(p.file) : p.c, k = Math.min(3,3600/Math.max(b.width,b.height)), w = Math.round(b.width*k), h = Math.round(b.height*k), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality = 'high'; g.drawImage(b,0,0,w,h); if(b.close) b.close();
  const s = document.createElement('canvas'), sw = s.width = Math.max(8,Math.round(w/40)), sh = s.height = Math.max(8,Math.round(h/40)), sg = s.getContext('2d',{willReadFrequently:true}); sg.imageSmoothingQuality = 'high'; sg.drawImage(c,0,0,sw,sh); const m = sg.getImageData(0,0,sw,sh).data, paper = new Float32Array(sw*sh);
  for(let y = 0; y < sh; y++) for(let x = 0; x < sw; x++){ let v = 0; for(let j = -2; j <= 2; j++) for(let i = -2; i <= 2; i++){ const z = 4*(clamp(y+j,0,sh-1)*sw+clamp(x+i,0,sw-1)); v = Math.max(v,m[z]*.3+m[z+1]*.59+m[z+2]*.11); } paper[y*sw+x] = v; }
  for(let y0 = 0; y0 < h; y0 += 256){ const im = g.getImageData(0,y0,w,Math.min(256,h-y0)), a = im.data; for(let i = 0, n = a.length/4; i < n; i++){ const x = i%w, y = y0+(i/w|0), v = a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11, t = clamp((v/(paper[Math.min(sh-1,y*sh/h|0)*sw+Math.min(sw-1,x*sw/w|0)]||1)-.35)/.55,0,1)*255; a[i*4] = a[i*4+1] = a[i*4+2] = t; } g.putImageData(im,0,y0); }
  return c;
}
/* Text recognition runs on the phone too. The first use downloads it, about 7 MB. */
const loadOcr = ()=> window.Tesseract ? Promise.resolve(window.Tesseract) : new Promise((ok,no)=>{ const e = document.createElement('script'); e.src = 'ocr.js'; e.onload = ()=> ok(window.Tesseract); e.onerror = no; document.head.append(e); });
async function photosToText(){
  const d = draft; d.stage = 'ocr'; d.msg = ''; d.step = 'Getting ready. The first time downloads about 7 MB.'; redraw(d); let w = null;
  try{ const T = await loadOcr(), at = u=> new URL(u,location.href).href; w = await T.createWorker('eng',1,{workerPath:at('ocr.worker.js'),corePath:at('ocr.core.js'),langPath:at('.').replace(/\/$/,''),workerBlobURL:false,logger:()=>{},errorHandler:()=>{}}); await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
    const all = []; let sure = 0; for(let i = 0; i < d.pages.length; i++){ if(draft !== d) return; d.step = `Reading page ${i+1} of ${d.pages.length}…`; redraw(d); const big = await sharpPage(d.pages[i]), r = await w.recognize(big); big.width = big.height = 0; all.push(r.data.text); sure += r.data.confidence; }
    if(draft !== d) return; setText(d,all.join('\n'),true); d.sure = sure/d.pages.length;
  }catch(e){ d.stage = 'pick'; d.msg = 'The text couldn’t be read on this phone. Check your internet for the first use, or send pictures instead.'; }
  finally{ if(w) w.terminate().catch(()=>{}); } if(sheet && sheet.type === 'report') drawSheet(true); else redraw(d);
}
/* pasted: the reply from an AI app, when the person used that instead of a key. */
async function runReport(pasted){
  const d = draft, back = d.stage === 'text' ? 'text' : 'pick', sent = back === 'text' ? d.text : ''; let text = pasted;
  if(!pasted){ d.stage = 'load'; d.msg = ''; redraw(d); const str = {type:'string'}, item = {type:'object',properties:{name:str,value:str,unit:str,range:str},required:['name','value','unit','range'],additionalProperties:false};
    try{ text = (await aiCall({prompt:sent ? `${TEXT_PROMPT}\n\nREPORT TEXT\n"""\n${sent}\n"""` : REPORT_PROMPT,photos:sent ? [] : d.pages.map(pageJpeg),schema:{date:str,tests:{type:'array',items:item},scans:{type:'array',items:{type:'object',properties:{name:str,says:{type:'array',items:str}},required:['name','says'],additionalProperties:false}},error:str},ms:180000,quick:!!sent})).text; }catch(e){ d.stage = back; d.msg = e.message; redraw(d); return; } }
  if(draft !== d) return;   // another profile was opened, or the reading was thrown away
  const r = readReport(text,today(),sent);
  if(r.error){ d.stage = back; d.msg = r.error; } else Object.assign(d,r,{stage:'check',here:false,left:r.left.filter(z=> !z.value),words:r.left.filter(z=> z.value).map(z=>({n:z.name,v:z.value,r:z.range||'',ok:true})),scans:(r.scans||[]).map(z=>({...z,main:true,ok:!!sent && !d.photo})),rows:r.rows.map(z=>({...z,ok:!!sent && !d.photo && !badResult(z) && !z.note})),msg:'',date:r.date || (sent ? d.date0 : '')}); covering = null; if(sheet && sheet.type === 'report') drawSheet(true); else { redraw(d); if(!r.error) toast('Your report is ready to check, in Health'); }
}
const repResult = r=>({k:r.k,name:r.name,v:r.v,v2:r.v2,unit:r.unit,lo:r.lo,hi:r.hi,g:r.g||''});
/* The only way a result gets into the diary, typed or read. One result per test per day. */
function putTest(s){
  const t = TEST[s.k], p = {id:uid(),k:s.k,name:t ? t.n : tidy(s.name,60),v:s.v,v2:t && t.two ? s.v2 : null,unit:s.unit||'',lo:s.lo,hi:s.hi,date:s.date,due:'',...(s.g ? {g:s.g} : {})}, st = testStatus(p,whoAmI()).st; if(t && t.d && (st === 'self' || st === 'retest')) p.due = addDays(s.date,t.d);
  STATE.tests = STATE.tests.filter(z=> !(testKey(z) === testKey(p) && z.date === p.date)).concat(p); return p;
}
const fingerAt = e=>{ const c = covering && covering.c, r = c && c.getBoundingClientRect(); return r ? [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)] : null; };
document.addEventListener('pointerdown',e=>{ const c = e.target.closest && e.target.closest('canvas.covering'); if(!c || !draft) return; const p = draft.pages[+c.dataset.page]; covering = {...covering,c,p,from:null}; covering.from = fingerAt(e); covering.r = [...covering.from,0,0]; p.cover.push(covering.r); e.preventDefault(); });
document.addEventListener('pointermove',e=>{ if(!covering || !covering.from) return; const [x,y] = fingerAt(e), [a,b] = covering.from; covering.r.splice(0,4,Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)); drawPage(covering.p,covering.c); });
['pointerup','pointercancel'].forEach(n=> document.addEventListener(n,()=>{ if(!covering || !covering.from) return; if(covering.r[2] < .01 || covering.r[3] < .004) covering.p.cover.pop(); covering.from = null; drawSheet(); }));

/* ---------- AI plan ----------
   What the AI may see and use is chosen here; plan.js checks everything that comes back. */
let coach = null;
const levelOf = (ref,q)=>{ const b = resolve(ref), v = b && fit(b,q); return b ? v ? v.level : 'good' : 'avoid'; };
/* Under 18, a plan never gives less than the body is estimated to use, even if the target says so. */
const planGoal = ()=>{ const g = STATE.goals, t = tdee()||0, need = minor() ? Math.round(t-(aim() === 'cut' ? gentle(t) : 0)) : 0, k = Math.max(1,need/g.calorieGoal); return {kcal:Math.round(g.calorieGoal*k),protein:Math.max(g.proteinGoal,minor() ? Math.round((latestKg()||0)*.9) : 0),carbs:Math.round(g.carbGoal*k),fat:Math.round(g.fatGoal*k),raised:k > 1.03}; };
/* Why a plan shouldn't be written by an AI at all for this person, right now. */
function coachStop(){
  const p = STATE.profile, kg = latestKg(), urgent = latestTests().find(t=> testStatus(t,whoAmI()).now);
  if(!bmr()) return ['Add your age, sex, height and weight first. The plan is built around them.','me','Add my details'];
  if(p.age < 14) return ['Under 14, food and training should be planned with a parent and a doctor.'];
  const ill = minor() && STATE.conds.find(c=> COND[c][2] !== 'Food reactions' && !['iron','vitd','b12','reflux','pregnant'].includes(c)); if(ill) return [`Under 18 with ${esc(COND[ill][1].toLowerCase())}, your food and training should be planned with your doctor. The rest of Thali still works for you.`];
  if(STATE.conds.includes('pregnant')) return ['In pregnancy, your food and exercise should be planned with your doctor.'];
  if(urgent) return [`Your ${esc(urgent.name)} is far outside the usual range. Contact a doctor today. A plan can wait.`];
  if(!minor() && aim() === 'cut' && kg/(p.heightCm/100)**2 < 18.5) return ['You’re already under a healthy weight for your height, so a weight-loss plan isn’t safe. Change your goal, or see a doctor.','me','Change my goal'];
  return null;
}
/* Foods the plan may use: ordinary, allowed by the person's diet, and passing every food rule at one serving. */
const MENU = {'Breads':14,'Rice':10,'Breakfast':22,'Dals':18,'Vegetables':24,'Meat, fish & egg':18,'Snacks':12,'Meals':10,'Sides':8,'Dairy & eggs':12,'Drinks':8,'Meat & poultry':6,'Fish & seafood':6,'Fruits':16,'Nuts & seeds':8};
const PLAIN_PROTEIN = /^paneer( |,|$)(?!.*(butter|masala|paratha|tikka|roll|pakora))|^soya chunks/i;
const HOMELY = /^(roti|bajra roti|jowar roti|ragi roti|idli|plain dosa|poha|upma|dalia|curd|milk|paneer|tofu|boiled egg|egg|omelette|banana|apple|papaya|guava|orange|almonds|walnuts|peanuts|chaas|sprouts|soya chunks|oats|rajma|chole|chana|khichdi|sambar|chicken|fish|brown rice|jeera rice|steamed rice|cooked rice|rice|whey)/i;
function menuFoods(){
  const L = STATE.life, d = L.diet||'n', dairy = f=> !/tofu|(almond|soy|soya|oat|coconut) milk|peanut butter/i.test(f.name) && (f.kind === 'Dairy & eggs' || /milk/.test(f.tags||'') || /curd|paneer|ghee|butter|lassi|raita|cheese|milk|kheer|chaas|honey|yogh?urt|khoya|cream/i.test(f.name)), allowed = x=> d === 'n' || x === 'v' || d === 'e' && x === 'e', out = [], seen = new Set();
  const add = (ref,b)=>{ const k = b.name.toLowerCase(); if(minor() && (b.n.caffeine > 15 || b.kind === 'Supplements' || /whey|protein (powder|shake)|energy drink|coffee|creatine/i.test(b.name)) || seen.has(k) || tagsOf(b).some(t=> t === 'alcohol' || t === 'beer') || /\b(beer|wine|whisky|rum|vodka|gin|toddy|feni)\b/i.test(b.name) || LEVELS[levelOf(ref,1)] >= LEVELS.watch || !(b.n.kcal > 0)) return false; seen.add(k); out.push({code:'f'+(out.length+1),ref:{type:ref.type,id:ref.id},name:b.name,label:`${b.label}${/\d ?g/.test(b.label) ? '' : `, ${Math.round(b.grams)} g`}`,kcal:b.n.kcal,protein:b.n.protein,carbs:b.n.carbs,fat:b.n.fat,fiber:b.n.fiber}); return true; };
  // what they already eat comes first
  const often = new Map(); Object.keys(STATE.diary).sort().slice(-30).forEach(k=> STATE.mealSlots.forEach(m=> (STATE.diary[k][m.id]||[]).forEach(e=>{ if(e.ref.type !== 'meal'){ const x = e.ref.type+e.ref.id; often.set(x,{ref:e.ref,n:(often.get(x)||{n:0}).n+1}); } })));
  STATE.favs.filter(r=> r.type !== 'meal').map(ref=>({ref,n:99})).concat([...often.values()].sort((a,b)=> b.n-a.n)).slice(0,40).forEach(({ref})=>{ const b = resolve(ref); if(b && (b.kind !== 'Supplements' || b.n.protein*4 > b.n.kcal*.5) && !b.n.gone && (allowed(b.diet) || !b.diet && d === 'n') && !(d === 'vegan' && dairy({name:b.name,kind:b.kind,tags:b.n.tags||''}))) add(ref,b); });
  Object.keys(MENU).forEach(kind=>{ let n = 0; FOODS.filter(f=> f.kind === kind && f.src !== 'l' && f.region !== 'Packaged' && allowed(f.diet) && !(d === 'vegan' && dairy(f)) && !(!PLAIN_PROTEIN.test(f.name) && /\braw\b|flour|powder|\bdry\b|dried|whole leg|liver|brain|condensed|khoya|butter$|cream|malai|fried|pakora|deep|65|bajji|\bpuri\b|pakwan|nuggets|bhaja\b|toddy|juice|cappuccino|latte/i.test(f.name) && !(['Fruits','Nuts & seeds'].includes(kind) && !/dried|juice/.test(f.name))) && !/alcohol|beer/.test(f.tags||'') && (f.satFat < 6 || PLAIN_PROTEIN.test(f.name)) && f.addedSugar < 5 && f.sodium < 900 && f.kcal > 12)
    .map(f=>({f,p:(HOMELY.test(f.name) ? 5 : 0)+(EVERYDAY.test(f.name) ? 4 : 0)+Math.min(3,f.protein/Math.max(40,f.kcal)*25)+Math.min(2,f.fiber/3)+(['Pan-India','Everyday drinks & basics','North India','South India'].includes(f.region) ? 2 : 0)-(/avocado|kale|quinoa|turkey|salmon|beef|pork/i.test(f.name) ? 4 : 0)-f.sodium/500})).filter(z=> z.p > 2.2).sort((a,b)=> b.p-a.p).some(({f})=> add({type:'db',id:f.id},resolve({type:'db',id:f.id})) && ++n >= MENU[kind]); });
  return out;
}
/* Studies come straight from PubMed, so the links are real. Only the topic is sent, such as "hypertension". */
async function findStudies(){
  const base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/', all = [], stop = new AbortController(), timer = setTimeout(()=> stop.abort(),20000);
  try{ for(const t of evidenceTopics(STATE.conds,aim(),minor())){ const from = +today().slice(0,4)-10, ids = ((await (await fetch(`${base}esearch.fcgi?db=pubmed&retmode=json&retmax=3&sort=relevance&datetype=pdat&mindate=${from}&maxdate=${today().slice(0,4)}&tool=thali&term=${encodeURIComponent(pubmedQuery(t))}`,{signal:stop.signal})).json()).esearchresult||{}).idlist||[]; await new Promise(k=> setTimeout(k,400)); if(ids.length){ const x = await (await fetch(`${base}efetch.fcgi?db=pubmed&retmode=xml&tool=thali&id=${ids.filter(i=> /^\d+$/.test(i)).join()}`,{signal:stop.signal})).text(); all.push(...readStudies(new DOMParser().parseFromString(x,'text/xml'))); await new Promise(k=> setTimeout(k,400)); } } }catch(e){}
  clearTimeout(timer); return all.filter((z,i)=> all.findIndex(y=> y.id === z.id) === i).slice(0,10);
}
function coachContext(studies){
  const p = STATE.profile, L = STATE.life, g = STATE.goals, names = PROFILES.list.map(x=> x.name).concat(p.name), foods = menuFoods(), guides = [...new Set(STATE.conds.map(c=> GUIDE_FOR[c]||c).filter(c=> GUIDES[c]))].concat(['x-base',minor() ? 'x-teen' : p.goalType === 'cut' ? 'x-cut' : 'x-muscle']), pg = planGoal(), teen = minor();
  const sources = guides.map(k=>({name:`Thali guide: ${GUIDES[k][0]}`,url:'guide:'+k,end:[...GUIDES[k][1],...GUIDES[k][2].map(z=> 'Limit: '+z),...GUIDES[k][3]].join(' ').slice(0,700)})).concat(studies.map(z=>({name:studyRef(z)[0],url:studyRef(z)[1],end:z.end}))).map((z,i)=>({code:'S'+(i+1),...z}));
  const results = latestTests().map(t=> [t,testStatus(t,whoAmI())]).filter(([,z])=> z.st !== 'none').sort((a,b)=> (a[1].st === 'in')-(b[1].st === 'in')).slice(0,25).map(([t,z])=> `- ${t.name}: ${valueText(t)} on ${t.date}. Fixed rule: ${STATUS[z.st][0].toLowerCase()}${z.target ? `, target ${z.target}` : ''}.`);
  const about = [`- ${p.age} years old, ${p.sex}, ${Math.round(p.heightCm)} cm, ${r1(latestKg())} kg.`,`- Goal: ${teen ? aim() === 'cut' ? 'reach a healthier weight slowly, through better food and more activity. Don’t mention weight in the advice' : p.goalType === 'bulk' ? 'get stronger and grow well' : 'be healthy, strong and full of energy' : p.goalType === 'bulk' ? 'build muscle and gain weight' : p.goalType === 'cut' ? 'lose fat and keep muscle' : 'stay at this weight and get healthier'}.`,`- Daily life: ${ACTIVITY[p.activityLevel][1].toLowerCase()}.`,`- Eats: ${(DIETS[L.diet]||DIETS.n).toLowerCase()}.`,...(L.exp ? [`- Exercise experience: ${{b:'new to it, so keep it simple and gentle',i:'some, a few months or more',a:'experienced, trains with good form'}[L.exp]}.`] : []),STATE.conds.length ? `- Conditions and reactions: ${STATE.conds.map(c=> COND[c][1]).join(', ')}.` : '- No medical conditions added.',...(STATE.condText.length ? [`- Also says: ${scrub(STATE.condText.join(', '),names)}.`] : []),...(results.length ? ['- Lab results:',...results] : [])];
  return {foods,sources,about,life:scrub(L.text.trim(),names).slice(0,1500),teen,targets:`${nf(pg.kcal)} kcal, protein ${pg.protein} g, carbs ${pg.carbs} g, fat ${pg.fat} g, fibre ${g.fiberGoal} g or more, sodium under ${g.sodiumLimit} mg, saturated fat under ${g.satFatLimit} g, added sugar under ${g.addedSugarLimit} g.`,days:+L.days,train:teen ? Math.min(4,+L.train) : +L.train,place:PLACES[L.place].toLowerCase(),meals:STATE.mealSlots.map(m=> m.name).slice(0,6),lift:true};
}
const beforeText = r=> JSON.stringify({days:r.days.map(d=>({meals:d.meals.map(m=>({meal:m.meal,foods:m.items.map(i=>({id:i.f.code,qty:i.q,name:i.f.name}))}))})),workouts:r.work.map(w=>({day:WEEKDAYS[w.d],name:w.name,exercises:routineText(w.ex).split('\n')}))});
const coachDraw = c=>{ if(coach === c){ if(sheet && sheet.type === 'coach') drawSheet(true); else if(!sheet) render(); } };
/* Builds the question once; asking for a change reuses the same foods and sources, so the codes keep their meaning. */
async function coachPrep(c){ if(!c.ctx){ c.step = 'Looking for studies on PubMed…'; coachDraw(c); const st = await findStudies(); c.studies = st.length; c.ctx = coachContext(st); } return coachPrompt({...c.ctx,before:c.r && c.change ? beforeText(c.r) : '',change:c.change ? scrub(c.change,PROFILES.list.map(x=> x.name)).slice(0,500) : ''}); }
async function runCoach(copy){
  const c = coach, from = c.stage; c.msg = ''; c.stage = 'load';
  try{ const prompt = await coachPrep(c); if(coach !== c) return; if(copy){ c.prompt = prompt; c.stage = 'paste'; coachDraw(c); return; } c.step = 'Writing your plan. This can take a minute or two. You can close this and carry on.'; coachDraw(c); const res = await aiCall({prompt,photos:[],schema:COACH_SCHEMA,ms:240000}); if(coach === c) coachTake(res.text,from); }
  catch(e){ if(coach !== c) return; c.stage = from; c.msg = e instanceof AiError ? e.message : 'Something went wrong. Try again.'; coachDraw(c); }
}
function coachTake(text,from){ const c = coach, r = readCoach(text,c.ctx,levelOf); if(r.error){ c.stage = from; c.msg = r.error; coachDraw(c); return; } r.days.forEach(d=> fitDay(d,planGoal(),levelOf)); Object.assign(c,{r,stage:'review',change:'',tab:r.days.length ? 'food' : 'work',day:0,food:r.days.length > 0,work:r.work.length > 0}); const open = sheet && sheet.type === 'coach'; coachDraw(c); if(!open) toast('Your plan is ready to look at, in Health'); }
const careHtml = (t,lose)=> careTips(t,lose).map(([h,l,s])=> `<div class="card" style="margin-top:12px"><h3>${h}</h3><ul class="dots">${l.map(x=> `<li>${x}</li>`).join('')}</ul>${s.map(k=> `<p class="small" style="margin-top:6px"><a href="${PROG_SOURCES[k][1]}" target="_blank" rel="noopener">${PROG_SOURCES[k][0]}</a></p>`).join('')}</div>`).join('');
function coachCard(){
  const c = coach, pl = STATE.plan, live = c && ['load','review'].includes(c.stage);
  return `<section class="card plan"><h2>${pl && !live ? 'Your plan' : 'A plan made for you'}</h2>${live ? `<p style="margin:8px 0 12px">${c.stage === 'load' ? 'Your plan is being written.' : 'Your plan is ready. Nothing is saved until you approve it.'}</p><button class="btn main wide" data-act="coach">${c.stage === 'load' ? 'See progress' : 'Look at it'}</button>`
    : pl ? `<p class="mute small" style="margin-top:4px">Approved on ${shortDate(pl.date)}. Meals are in My meals and workouts in your week.</p>${pl.meals.some(d=> d.length) ? `<div class="btns" style="margin-top:12px">${pl.meals.map((d,i)=> d.length ? `<button class="btn" data-act="planday" data-i="${i}">Add day ${i+1} to ${date === today() ? 'today' : shortDate(date)}</button>` : '').join('')}</div>` : ''}${pl.advice.length ? `<details><summary>Advice and sources</summary><div>${adviceHtml(pl.advice)}</div></details>` : ''}${pl.ask.length ? `<details><summary>Ask your doctor</summary><ul class="dots">${pl.ask.map(t=> `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}${STATE.prog && STATE.prog.k === 'j50' ? `<details><summary>Everyday advice</summary><div>${careHtml(STATE.prog.o.t,aim() === 'cut')}</div></details>` : ''}<button class="btn wide" style="margin-top:12px" data-act="coach">Make a new plan</button>`
    : '<p style="margin:8px 0 12px">The AI drafts meals and workouts from your targets, conditions and reports. Nothing is saved until you approve it.</p><button class="btn main wide" data-act="coach">Make my plan</button>'}${live ? '' : `<button class="btn wide" style="margin-top:10px" data-act="easy">${ICON.mic} Speak and make a simple plan</button>`}</section>`;
}
/* The section buttons in Ready-made plans follow the list as it scrolls. */
let jumping = 0;
function lightCat(g){ const r = document.querySelector('.planbar'); if(!r || planCat === g && r.querySelector(`[data-v="${g}"][aria-pressed=true]`)) return; planCat = g; r.querySelectorAll('button').forEach(b=>{ const on = b.dataset.v === g; b.setAttribute('aria-pressed',on); if(on) r.scrollTo({left:b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:'smooth'}); }); }
/* Where the page starts, below the title and the plan types. */
const planTop = ()=>{ const r = document.querySelector('.planbar'), k = $('view').querySelector('.stick'), h = $('view').querySelector('.bar').offsetHeight+(getComputedStyle(k).position === 'sticky' ? k.offsetHeight : 0); r.style.top = h-1+'px'; return h+r.offsetHeight; };
addEventListener('scroll',()=>{ if(view !== 'workout' || wTab !== 'plans' || sheet || Date.now()-jumping < 900) return; const top = planTop(), all = [...document.querySelectorAll('#view [data-cat]')], end = innerHeight+scrollY >= document.documentElement.scrollHeight-4; if(!all.length) return; lightCat((end && scrollY > 0 ? all[all.length-1] : all.filter(x=> x.getBoundingClientRect().top <= top+50).pop()||all[0]).dataset.cat); },{passive:true});
const MINS = [['5','5'],['10','10'],['15','15'],['20','20'],['30','30+']], canPick = l=> `<div class="f"><span class="f-l">What can you do?</span><div class="quick wrap">${CAN.map(([k,n])=> `<button class="chip" data-act="pcan" data-k="${k}" ${pressed(l.includes(k))}>${n}</button>`).join('')}</div></div>`;
const painPills = s=> (i=> hearTrouble(s.pain||'').map(t=> `<span>${JOINT_TICKS.find(z=> z[0] === t)[1]}</span>`).concat(i.conds.map(c=> `<span>${esc(COND[c][1])}</span>`),i.unknown.map(w=> `<span class="un">${esc(w)}</span>`),i.unknown.length ? '<i class="mute small" style="flex-basis:100%">Dashed ones aren’t understood, so the plan can’t allow for them.</i>' : []).join(''))(hearIll(s.pain||'')) || ((s.pain||'').trim() ? '<i class="mute small">Nothing recognised yet. Try “knee pain” or “घुटने में दर्द”.</i>' : '');
const canOut = s=> `${canPick(s.can||(s.can = ['walk']))}<div class="f"><span class="f-l">Minutes you can move before it hurts or tires you</span>${seg('easy-mins',MINS,String(s.mins||10))}</div><div class="f"><span class="f-l">Can you get down to the floor and back up?</span>${seg('easy-floor',[['y','Yes'],['n','No, or it’s hard']],s.floor||'y')}</div><div class="f"><span class="f-l">Do you have a resistance band?</span>${seg('easy-band',[['y','Yes'],['n','No']],s.band||'n')}</div>`;
const likePills = s=>{ const h = hear(s.like||''); return [...new Set(h.items.map(i=> i.id))].filter(i=> i !== 'water').map(i=> `<span>${esc(FOOD_BY_ID.get(i).name)}</span>`).join('')+h.unknown.map(u=> `<span class="un">${esc(u)}</span>`).join(''); };
function sayRows(s){ if(!(s.items||[]).length && !(s.unknown||[]).length) return '<p class="mute small" style="margin-top:10px">Say food and movement together, such as “walked 30 minutes and ate two rotis and dal”. It’s added as soon as you stop. “In the morning” or “for lunch” chooses the meal.</p>';
  return `${s.items.length ? `<div class="list" style="margin-top:12px">${s.items.map((i,n)=>{ if(i.water) return `<div class="row pf"><span class="main"><span class="t"><b>Water</b><i>${i.water} ml</i></span></span><button class="round" data-act="saydel" data-i="${n}" aria-label="Remove water">${ICON.x}</button></div>`; if(i.min) return `<div class="row pf"><span class="main"><span class="t"><b>${MOVES[i.move][0]}</b><i class="wrap">${i.min} minutes, ${nf(moveNow(i.move,i.min))} kcal used${i.guess ? '. Set the minutes' : ''}</i></span></span><button class="round" data-act="sayqty" data-i="${n}" data-n="-5" aria-label="5 minutes less">${ICON.minus}</button><button class="round" data-act="sayqty" data-i="${n}" data-n="5" aria-label="5 minutes more">${ICON.plus}</button></div>`; const b = resolve(i.ref), v = fit(b,i.q); return `<div class="row pf"><button data-act="saypick" data-i="${n}">${pic(i.ref)}<span class="t"><b>${esc(b.name)}</b><i class="wrap">${badge(v)}${fmt(i.q)} × ${esc(b.label)}, ${nf(b.n.kcal*i.q)} kcal, ${esc(slotName(spokenSlot(i,s)))}</i></span></button><button class="round" data-act="sayqty" data-i="${n}" data-n="-0.5" aria-label="Less ${esc(b.name)}">${ICON.minus}</button><button class="round" data-act="sayqty" data-i="${n}" data-n="0.5" aria-label="More ${esc(b.name)}">${ICON.plus}</button></div>`; }).join('')}</div>` : ''}${s.unknown.length ? `<div class="list" style="margin-top:12px">${(s.missed||[]).map((m,n)=> `<div class="row"><button data-act="sayfind" data-i="${n}"><span class="t"><b>“${esc(m.w)}”</b><i>${aiKey() ? 'Not in the list. AI will look it up' : 'Not sure what this is. Tap to find it'}</i></span><span class="mute">${ICON.search||ICON.right}</span></button></div>`).join('')}</div>` : ''}${s.items.some(i=> i.ref) ? '<p class="mute small" style="margin-top:8px">Wrong food? Tap its name to change it.</p>' : ''}`; }
/* After speaking, everything is already in the diary. This page says so in big letters, with one big way back. */
function sayDone(s){
  const d = s.done, rows = d.rows.filter(r=> !r.gone), kc = rows.reduce((t,r)=> t+(r.kcal||0),0);
  return {title:d.wait ? 'Adding…' : rows.length ? `Added${onDay()}` : 'Nothing was added', body:`${rows.length ? `<div class="list" style="margin-top:0">${rows.map(r=> `<div class="row ${r.set ? 'pf' : ''}"><span class="main">${r.set ? '' : `<span class="pic none">${ICON.check}</span>`}<span class="t"><b>${esc(r.name)}</b><i class="wrap">${r.badge||''}${esc(r.sub)}</i></span></span>${r.set ? `<button class="round" data-act="sayamt" data-i="${d.rows.indexOf(r)}" data-n="-0.5" aria-label="Less ${esc(r.name)}">${ICON.minus}</button><button class="round" data-act="sayamt" data-i="${d.rows.indexOf(r)}" data-n="0.5" aria-label="More ${esc(r.name)}">${ICON.plus}</button>` : ''}<button class="round" data-act="sayout1" data-i="${d.rows.indexOf(r)}" aria-label="Remove ${esc(r.name)}">${ICON.x}</button></div>`).join('')}</div>` : ''}
    ${d.wait ? `<div class="list" style="margin-top:8px">${d.asked.map(w=> `<div class="row"><span class="main"><span class="spin small"></span><span class="t"><b>“${esc(w)}”</b><i>AI is finding the numbers</i></span></span></div>`).join('')}</div>` : ''}
    ${d.miss.length ? `<div class="list" style="margin-top:8px">${d.miss.map((m,i)=> `<div class="row"><button data-act="sayseek" data-i="${i}"><span class="t"><b>“${esc(m.w)}”</b><i class="wrap">${m.why||'Not added. Tap to find it'}</i></span><span class="mute">${ICON.right}</span></button></div>`).join('')}${aiKey() ? '' : '<button class="btn" data-act="aikey">Set up AI, and it finds these by itself</button>'}</div>` : ''}
    ${rows.length ? `<button class="btn huge" style="background:var(--card)" data-act="sayundo">Undo, take it all out</button>` : ''}<button class="btn huge" style="background:var(--card)" data-act="saymore">${ICON.mic} Say something else</button>`, foot:`${kc ? `<span style="flex:1"><b>${nf(kc)}</b> kcal</span>` : ''}<button class="btn main" data-act="closeall">Done</button>`};
}
/* Puts what was heard straight into the diary. Foods Thali doesn't know are looked up by AI and added as soon as they're found. */
function sayAdd(s){
  const id = PROFILES.cur, dd = day(date), d = s.done = {rows:[],miss:[],asked:[],wait:0,off:false}, put = (row,back)=>{ row.undo = ()=>{ if(row.gone) return; row.gone = true; back(); }; d.rows.push(row); }, food = (ref,q,m)=>{ const b = resolve(ref), e = {ref:keep({...ref}),qty:q}; dd[m].push(e); const row = {ref,name:b.name,set(n){ e.qty = n; row.q = n; row.badge = badge(fit(b,n)); row.sub = `${qtyText(b,n)}, ${nf(b.n.kcal*n)} kcal, ${slotName(m)}${row.tail||''}`; row.kcal = Math.round(b.n.kcal*n); }}; row.set(q); put(row,()=>{ dd[m] = dd[m].filter(z=> z !== e); }); }, show = ()=>{ save(); if(sheet === s) drawSheet(); else render(); };
  s.items.forEach(i=>{ if(i.min){ const w = {name:MOVES[i.move][0],duration:i.min,kcal:moveNow(i.move,i.min)}; dd.workouts.push(w); put({name:w.name,sub:`${i.min} minutes, ${nf(w.kcal)} kcal used`},()=>{ dd.workouts = dd.workouts.filter(z=> z !== w); }); } else if(i.water){ dd.water += i.water; put({name:'Water',sub:`${i.water} ml`},()=>{ dd.water = Math.max(0,dd.water-i.water); }); } else food(i.ref,i.q,spokenSlot(i,s)); });
  const all = s.missed||[]; if(aiKey() && navigator.onLine) all.slice(0,6).forEach(m=>{ d.wait++; d.asked.push(m.w); const u = m.unit && m.unit.n, q = `${m.qty === null ? '' : m.qty+' '}${m.qty === null || !u ? '' : u+' '}${m.w}`;
    askFood(q).then(f=>{ if(d.off || PROFILES.cur !== id) return; delete f.doubt; const old = STATE.customFoods.find(x=> x.ai && !x.gone && x.name === f.name && Math.abs(x.kcal-f.kcal) < 5), x = old||f; if(!old) STATE.customFoods.push(f); food({type:'custom',id:x.id},1,spokenSlot(m,s)); const z = d.rows[d.rows.length-1]; z.tail = ', AI estimate'; z.set(z.q); },e=> d.miss.push({...m,why:/doesn’t look like a food/.test(e.message) ? 'Doesn’t sound like a food, so it wasn’t added' : ''}))
      .finally(()=>{ d.wait--; d.asked.splice(d.asked.indexOf(m.w),1); if(!d.off && PROFILES.cur === id){ show(); if(sheet !== s && !d.wait) toast('What you said was added'); } }); }); else d.miss.push(...all);
  show(); afterFirstLog();
}
const incl = (k,label)=> `<button class="incl" data-act="coachincl" data-k="${k}" ${pressed(coach[k])}><span class="box">${ICON.check}</span><span>${label}</span></button>`;
const adviceHtml = l=> l.map(a=> `<div class="adv"><p>${esc(a.t)}</p>${a.s.map(([n,u])=> u.startsWith('guide:') ? `<button class="link" data-act="guide" data-k="${u.slice(6)}">${esc(n)}</button>` : `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>`).join('');

/* ---------- Hindi on screen ----------
   Text is swapped just after it is drawn. What people type, and food names with no Hindi yet, are left alone. */
let hiFoods = null;
const hiFood = n=>{ if(!hiFoods) hiFoods = new Map([...HINDI].map(([id,h])=> [FOOD_BY_ID.get(id) && FOOD_BY_ID.get(id).name,h])); return hiFoods.get(n)||null; };
function hindiIn(root){
  const fix = n=>{ const p = n.parentNode; if(!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName)) return; const v = n.nodeValue, h = toHindi(v,hiFood); if(h !== null){ const m = /^(\s*)[^]*?(\s*)$/.exec(v); n.nodeValue = m[1]+h+m[2]; } };
  if(root.nodeType === 3){ fix(root); return; } if(root.nodeType !== 1) return; const w = document.createTreeWalker(root,NodeFilter.SHOW_TEXT), l = []; while(w.nextNode()) l.push(w.currentNode); l.forEach(fix);
  [root,...root.querySelectorAll('[placeholder],[aria-label]')].forEach(e=> ['placeholder','aria-label'].forEach(a=>{ const v = e.id !== 'hval' && e.getAttribute && e.getAttribute(a), h = v && toHindi(v,hiFood); if(h) e.setAttribute(a,h); }));
}
if(STATE.goals.lang === 'hi'){ document.documentElement.lang = 'hi'; new MutationObserver(l=> l.forEach(m=> m.addedNodes.forEach(hindiIn))).observe(document.body,{childList:true,subtree:true}); }

/* ---------- Speaking ----------
   The phone's own speech service writes down what is said (Google on Android, Apple on iPhone). The words are then matched to
   foods here. Some phones never answer inside an installed app, so it gives up after a while and points to the keyboard's mic. */
let mic = null;
const Speech = ()=> window.SpeechRecognition || window.webkitSpeechRecognition;
/* On the Speak page, stopping is all it takes: what was heard goes straight in. */
const saidEnough = m=>{ if(m.id === 'saybox' && m.got && sheet && sheet.type === 'speak') setTimeout(()=> ACT.saysave(),30); };
function micStop(){ if(!mic) return; const m = mic; mic = null; clearTimeout(m.timer); try{ m.r.abort(); }catch(e){} micDraw(); }
const micDraw = ()=> document.querySelectorAll('[data-act="mic"]').forEach(b=>{ const on = !!mic && mic.id === b.dataset.for; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); const t = b.querySelector('span'); if(t) t.textContent = on ? 'Listening… tap to stop' : 'Tap and speak'; });
function micStart(id){
  const R = Speech(), box = $(id), keyboard = 'Tap the box and use the mic on your keyboard instead'; if(!box) return; if(!R){ box.focus(); toast(keyboard); return; } if(!navigator.onLine){ toast('Speaking needs the internet. You can type instead.'); return; }
  const r = new R(), before = box.value.trim(), m = mic = {id,r,got:false}; r.lang = STATE.goals.voice === 'hi' ? 'hi-IN' : 'en-IN'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  const quiet = ms=>{ clearTimeout(m.timer); m.timer = setTimeout(()=>{ if(mic === m){ const none = !m.got; micStop(); if(none) toast(`Nothing was heard. ${keyboard}.`); else saidEnough(m); } },ms); };
  r.onresult = e=>{ if(mic !== m) return; m.got = true; quiet(8000); let t = ''; for(let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript+' '; const b = $(id); if(b){ b.value = [before,t.trim()].filter(Boolean).join(', '); b.dispatchEvent(new Event('input',{bubbles:true})); } };
  r.onerror = e=>{ if(mic !== m) return; micStop(); toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? `The microphone isn’t allowed. ${keyboard}.` : e.error === 'network' ? 'Speaking needs the internet. You can type instead.' : e.error === 'no-speech' ? 'Nothing was heard. Try again, a little closer.' : `That didn’t work. ${keyboard}.`); };
  r.onend = ()=>{ if(mic === m){ clearTimeout(m.timer); mic = null; micDraw(); const b = $(id); if(b && m.got) b.dispatchEvent(new Event('change',{bubbles:true})); saidEnough(m); } };
  try{ r.start(); quiet(12000); }catch(e){ mic = null; toast(keyboard); } micDraw();
}
const micBtn = id=> `<button type="button" class="mic" data-act="mic" data-for="${id}" aria-pressed="false">${ICON.mic}<span>Tap and speak</span></button>`;
const voiceSeg = ()=> seg('voice',[['hi','हिंदी'],['en','English']],STATE.goals.voice);
/* What was heard, as rows that can be changed before anything is saved. */
function heard(s){
  const mv = hearMoves(s.text||''), h = hear(mv.rest); s.unknown = h.unknown; s.missed = h.missed; s.items = mv.moves.map(m=>({move:MOVES.findIndex(z=> z[0] === m.name),min:m.min,guess:m.guess})).concat(h.items.map(i=>{ if(i.id === 'water') return {water:Math.round((i.qty||1)*(i.unit && i.unit.g ? i.unit.g : 250)),when:i.when}; const b = resolve({type:'db',id:i.id}); return {ref:b.ref,q:Math.max(.25,Math.min(20,Math.round(spokenQty(i,b.label,b.grams)*4)/4)),when:i.when}; }));
}
const sayPicked = (f,ref,q)=>{ if(f.miss){ const m = f.miss, b = resolve(ref); f.s.missed = f.s.missed.filter(z=> z !== m); f.s.unknown = f.s.missed.map(z=> z.w); f.s.items.push({ref:{type:ref.type,id:ref.id},q:Math.max(.25,m.qty !== null || m.unit ? spokenQty(m,b.label,b.grams) : q),when:m.when}); stack = []; sheet = f.s; drawSheet(true); return; } const i = f.s.items[f.i]; i.ref = {type:ref.type,id:ref.id}; i.q = Math.max(.25,q); stack = []; sheet = f.s; drawSheet(true); };
const spokenSlot = (i,s)=>{ const m = STATE.mealSlots, k = i.when === null || i.when === undefined ? -1 : i.when; if(k < 0) return s.meal; const re = [/breakfast|morning/i,/lunch/i,/snack|evening/i,/dinner|night/i][k], x = m.find(z=> re.test(z.name)); return (x || m[Math.min(k,m.length-1)]).id; };

/* ---------- A plan from what someone says ----------
   No AI: her foods, her targets, the food rules and the joint program, put together on the phone. */
const COND_OF = {sugar:'sugar',insulin:'diabetes',thyroid:'thyroid',bp:'bp',heart:'heart'};
function foodRole(f){ const b = f.b||(f.b = resolve(f.ref)), k = b.kind, n = b.name; if(/\begg|omelette|chilla|cheela|poha|upma|dalia|oat|idli|dosa|uttapam|corn flakes/i.test(n) && !/curry|masala$|rice/i.test(n) || k === 'Breakfast') return 'breakfast'; if(k === 'Breads') return 'bread'; if(k === 'Rice' || /chawal/i.test(n)) return 'rice'; if(k === 'Dals' || k === 'Pulses') return 'dal'; if(/paneer|soya|tofu/i.test(n) || ['Meat, fish & egg','Meat & poultry','Fish & seafood'].includes(k)) return 'protein'; if(k === 'Vegetables' || k === 'Leafy greens') return 'veg'; if(k === 'Fruits' || /fruit/i.test(n)) return 'fruit'; if(/salad|kachumber|sprout/i.test(n)) return 'salad'; if(/curd|raita|chaas|buttermilk|milk|lassi/i.test(n) && !/chai|coffee/i.test(n)) return 'dairy'; if(k === 'Nuts & seeds' || /roasted chana|makhana/i.test(n)) return 'nuts'; if(k === 'Drinks') return 'drink'; if(k === 'Snacks') return 'snack'; return 'other'; }
/* What keeps someone full on fewer calories: protein, fibre and sheer weight of food. Vegetables, salad and dal keep a full
   helping while rice, bread and oil are trimmed first. */
const filling = f=> (f.protein*4+f.fiber*6)/Math.max(30,f.kcal)*2+Math.min(3,f.b.grams/Math.max(20,f.kcal))-(f.at||0)*.02;
const mostOf = f=>({bread:3,rice:2,nuts:1,fruit:1.5,drink:1})[foodRole(f)]||(/salad|chaat/i.test(f.name) ? 1.5 : 2);   // helpings people really eat
const leastOf = f=> ['veg','salad','bread'].includes(foodRole(f)) ? 1 : .5;
/* The calorie target is firm: extras go first, the least filling one at a time, then helpings shrink. */
function trimDay(d,goal,liked_){
  const over = ()=> dayTotal(d,'kcal') > goal.kcal*1.03; for(let n = 0; n < 12 && over(); n++){ const l = d.meals.flatMap(m=> m.items.filter(i=> !liked_.has(i.f.ref.id) && !['veg','salad','bread'].includes(foodRole(i.f)) && m.items.length > 2).map(i=>({m,i}))).sort((a,b)=> (foodRole(a.i.f) === 'dal')-(foodRole(b.i.f) === 'dal') || filling(a.i.f)-filling(b.i.f))[0]; if(!l) break; l.m.items.splice(l.m.items.indexOf(l.i),1); fitDay(d,goal,levelOf,leastOf); }
  if(over()) fitDay(d,goal,levelOf); return d;
}
/* Home food is often short of protein, so the leanest sources she can eat are added, one meal at a time, and portions fitted again. */
function topUp(d,foods,goal,turn,liked_){
  const kind = n=> /curd|yogurt|dahi|lassi|chaas|raita/i.test(n) ? 'curd' : /\begg|omelette/i.test(n) ? 'egg' : /sprout/i.test(n) ? 'sprout' : n.split(/[ ,]/)[0], mains = [...d.meals.keys()].filter(i=> ['noon','night'].includes(slotKind(i,d.meals.length)));
  const ok = foods.filter(f=> f.protein*4 > f.kcal*.2 && f.protein >= 4 && f.kcal < 320 && ['protein','dairy','salad','nuts','dal','breakfast'].includes(foodRole(f)) && !/cheese|quail|duck|whey|adai|raab|pesarattu|tofu|chicken salad|^(lentils|kidney beans|chickpeas|black beans),/i.test(f.name) && !(STATE.conds.includes('thyroid') && /soy/i.test(f.name) && !liked_.has(f.ref.id)) && LEVELS[levelOf(f.ref,1)] < LEVELS.watch).sort((a,b)=> b.protein/b.kcal-a.protein/a.kcal);
  for(let n = 0; n < 14 && dayTotal(d,'protein') < goal.protein*.92; n++){ const have = d.meals.flatMap(m=> m.items.map(i=> i.f.ref.id)), kinds = d.meals.flatMap(m=> m.items.map(i=> kind(i.f.name))), pool = ok.filter(f=> !have.includes(f.ref.id) && !kinds.includes(kind(f.name))).slice(0,10), f = pool[(n+turn)%Math.max(1,pool.length)]; if(!f) break;
    const r = foodRole(f), at = r === 'breakfast' || /milk/i.test(f.name) ? 0 : r === 'nuts' || r === 'salad' ? Math.min(2,d.meals.length-1) : mains.sort((a,b)=> d.meals[a].items.reduce((x,i)=> x+i.f.protein*i.q,0)-d.meals[b].items.reduce((x,i)=> x+i.f.protein*i.q,0))[0]||0; const m = d.meals[at], before = d.meals.map(z=> z.items.map(i=>({...i}))); if(r === 'dal' && m.items.some(i=> foodRole(i.f) === 'dal')) continue; const p0 = dayTotal(d,'protein'), undo = ()=> d.meals.forEach((z,i)=>{ z.items = before[i].map(q=>({...q})); }), good = ()=> dayTotal(d,'kcal') <= goal.kcal*1.03 && dayTotal(d,'protein') >= p0+1.5;
    m.items.push({f,q:1}); fitDay(d,goal,levelOf,leastOf); if(good()) continue; undo();
    // no room left, so it takes the place of whatever gives the least protein for its calories
    const out = d.meals.flatMap(z=> z.items.map(i=>({z,i}))).filter(({z,i})=> !['veg','salad','bread','dal','protein'].includes(foodRole(i.f)) && (z.items.length > 1 || z === m) && (!liked_.has(i.f.ref.id) || d.meals.flatMap(y=> y.items).filter(y=> y.f === i.f).length > 1)).sort((a,b)=> a.i.f.protein/a.i.f.kcal-b.i.f.protein/b.i.f.kcal)[0]; if(!out) continue;
    out.z.items.splice(out.z.items.indexOf(out.i),1); m.items.push({f,q:1}); fitDay(d,goal,levelOf,leastOf); if(!good()) undo(); }
  return d;
}
function easyPlan(s){
  const p = STATE.profile, ticks = [...new Set(hearTrouble(s.pain||''))], ill = hearIll(s.pain||''), conds = ticks.map(t=> COND_OF[t]).concat(ill.conds.filter(c=> c !== 'pregnant')).filter(c=> c && !(c === 'sugar' && (STATE.conds.includes('diabetes') || ticks.includes('insulin')))), baby = ill.conds.includes('pregnant') || expecting() || newMum(), kg = latestKg(), bmi = kg/(p.heightCm/100)**2, was = STATE.conds; if(bmi >= 30 && !ticks.includes('heavy')) ticks.push('heavy');
  STATE.conds = CONDITIONS.map(c=> c[0]).filter(c=> was.includes(c) || conds.includes(c));   // so foods are checked for what she has just said; put back below until she approves
  try{
    const hold = ticks.includes('insulin'), lose = !hold && !baby && bmi >= (p.age >= 65 ? 27 : 23), goalWas = [p.goalType,p.weeklyRateKg]; p.goalType = lose ? 'cut' : 'maintain'; const rate = Math.round(Math.min(.55,tdee()*(bmi >= 30 ? .3 : .2)*7/7700)*100)/100; /* faster when there is more to lose, never past the usual floor */ p.weeklyRateKg = rate; const g = suggested(); [p.goalType,p.weeklyRateKg] = goalWas;
    const low = p.sex === 'male' ? 1500 : 1300, pace = lose ? Math.round(Math.max(0,Math.min(rate,(tdee()-low)*7/7700))*100)/100 : 0; g.calorieGoal = Math.max(g.calorieGoal,low); g.fatGoal = Math.round(g.calorieGoal*.27/9);
    g.proteinGoal = Math.round(Math.min(kg,25*(p.heightCm/100)**2)*(STATE.conds.includes('kidney') ? .8 : 1.2)); g.carbGoal = Math.max(0,Math.round((g.calorieGoal-g.proteinGoal*4-g.fatGoal*9)/4));   // plenty to keep muscle after 50, and reachable with home food
    const wrap = (ref,i)=>{ const b = resolve(ref); return {code:'f'+i,ref,name:b.name,label:`${b.label}${/\d ?g/.test(b.label) ? '' : `, ${Math.round(b.grams)} g`}`,kcal:b.n.kcal,protein:b.n.protein,carbs:b.n.carbs,fat:b.n.fat,fiber:b.n.fiber,b}; }, h = hear(s.like||''), cut = [], liked = [];
    [...new Set(h.items.map(i=> i.id))].filter(i=> i !== 'water').forEach((id,i)=>{ const f = wrap({type:'db',id},i+1); if(LEVELS[levelOf(f.ref,1)] >= LEVELS.limit || f.b.n.addedSugar >= 8 || /fried|bhature|jalebi|halwa|ladoo|samosa|pakora|\bpuri\b/i.test(f.name) && lose) cut.push(f.name); else liked.push(f); });
    const rest = menuFoods().map((f,i)=>({...f,b:resolve(f.ref),at:i})).filter(f=> !liked.some(z=> z.ref.id === f.ref.id) && !/^milk, whole|^(lentils|kidney beans|chickpeas|black beans),|matar paneer|kofta|\bfry\b|kebab|masala papad|ladoo|makhani|malai|pesarattu|gatte|sangri|haakh|bharwa|pasta|chia|flax|broccoli|avocado|kale|almond milk|quinoa|couscous|masiyal|bejad/i.test(f.name)).sort((a,b)=> filling(b)-filling(a)), days = likedDays(liked,rest,foodRole,STATE.mealSlots.map(m=> m.name).slice(0,6),2), goal = {kcal:g.calorieGoal,protein:g.proteinGoal,carbs:g.carbGoal,fat:g.fatGoal,push:2,most:mostOf}; days.forEach((d,i)=>{ const mine = new Set(liked.map(f=> f.ref.id)); fitDay(d,goal,levelOf,leastOf); trimDay(d,goal,mine); topUp(d,liked.concat(rest),goal,i,mine); });
    const prog = cleanProg({k:'j50',start:nextMonday(),o:{t:ticks,place:s.place||'home',level:s.level||0,days:s.days||(s.can||[]).length > 1 ? 5 : 4,can:(s.can||[]).length ? s.can : ['walk'],mins:s.mins||10,floor:s.floor||'y',band:s.band||'n'}});
    return {stage:'review',msg:'',local:{conds:STATE.conds,goal:g,rate:pace,lose,hold,ticks,prog,unknown:h.unknown,ill:ill.unknown,baby,targets:goal,skip:liked.filter(f=> !days.some(d=> d.meals.some(z=> z.items.some(y=> y.f.ref.id === f.ref.id)))).map(f=> f.name)},r:{days,work:[],advice:[],ask:[],cut,odd:0,dropped:0},tab:'food',day:0,food:true,work:true,change:''};
  } finally{ STATE.conds = was; }
}

/* ---------- Sharing ---------- */
function shareOut(o){
  const copy = ()=> (navigator.clipboard ? navigator.clipboard.writeText([o.text,o.url].filter(Boolean).join('\n')) : Promise.reject()).then(()=> toast('Copied. Paste it into a message.'),()=> toast('Sharing isn’t available here'));
  if(navigator.share) navigator.share(o).catch(e=>{ if(!e || e.name !== 'AbortError') copy(); }); else copy();
}
/* Meals as text that people can read and "Paste a diet plan" can load. */
function mealsText(meals){
  const lines = [['Macros',['kcal','protein','carbs','fat','fiber','sugar']],['Fats',['satFat','mufa','pufa','omega6La','omega3Ala','omega3Epa','omega3Dha','cholesterol']],['Vitamins',['vitA','vitB1','vitB2','vitB3','vitB5','vitB6','vitB7','vitB9','vitB12','vitC','vitD','vitE','vitK','choline']],['Minerals',['calcium','phosphorus','magnesium','potassium','sodium','chloride','iron','zinc','copper','manganese','selenium','iodine']],['Amino',['leucine','eaa','bcaa','creatine']]];
  const word = {vitK:'K',potassium:'K',fiber:'Fibre'}; Object.keys(PLAN_KEYS).forEach(w=>{ const k = PLAN_KEYS[w]; if(!word[k]) word[k] = w[0].toUpperCase()+w.slice(1); });
  return 'My meals from Thali. To add them: Foods, Paste a diet plan.\n\n'+meals.map(m=> `== ${m.name.replace(/=/g,'')} ==\n`+m.items.map(i=>{ const b = resolve(i.ref); if(!b) return ''; const q = i.qty/(m.serves||1), n = scale(b.n,q), g = b.grams*q;
    return `${b.name.replace(/\s+-\s+/g,', ')} - ${+(g >= 10 ? g.toFixed(0) : g.toFixed(1))} g\n`+lines.map(([t,ks])=>{ const v = ks.filter(k=> n[k] > 0 || k === 'kcal').map(k=> `${word[k]} ${+n[k].toPrecision(4)}${UNIT_OF[k]||''}`); return v.length ? ` ${t}: ${v.join(', ')}\n` : ''; }).join(''); }).filter(Boolean).join('\n')).join('\n')+`\n${location.origin+location.pathname}`;
}

/* ---------- Diet plan ----------
   Reads a pasted plan: "== MEAL ==" headings, "Food - 100 g" lines, then "Kcal 120, Protein 3g, ..." lines. */
const PLAN_KEYS = {kcal:'kcal',calories:'kcal',protein:'protein',carbs:'carbs',fat:'fat',fibre:'fiber',fiber:'fiber',sugar:'sugar',sat:'satFat',mufa:'mufa',pufa:'pufa','omega-6':'omega6La',ala:'omega3Ala',epa:'omega3Epa',dha:'omega3Dha',chol:'cholesterol',cholesterol:'cholesterol',a:'vitA',b1:'vitB1',b2:'vitB2',b3:'vitB3',b5:'vitB5',b6:'vitB6',b7:'vitB7',folate:'vitB9',b12:'vitB12',c:'vitC',d:'vitD',e:'vitE',choline:'choline',ca:'calcium',calcium:'calcium',p:'phosphorus',mg:'magnesium',na:'sodium',sodium:'sodium',cl:'chloride',iron:'iron',fe:'iron',zinc:'zinc',zn:'zinc',copper:'copper',mn:'manganese',se:'selenium',iodine:'iodine',leucine:'leucine',eaa:'eaa',bcaa:'bcaa',creatine:'creatine'};
const UNIT_OF = Object.fromEntries(NUTRIENT_GROUPS.flatMap(g=> g.rows).map(r=> [r[0],r[2]]).concat([['kcal','']])), GRAMS = {g:1,mg:1e-3,mcg:1e-6,'µg':1e-6};
function planValues(line,f){
  const minerals = /^\s*minerals/i.test(line), body = line.replace(/^\s*[A-Za-z ]+:\s*/,m=> /^\s*(macros|fats|vitamins|minerals|amino|other)\s*:/i.test(m) ? '' : m); let n = 0;
  body.replace(/(\d),(?=\d{3}(?!\d))/g,'$1').split(/\s*[,;|•·]\s*(?=[A-Za-z])/).forEach(t=>{ const m = /^\s*([A-Za-z][A-Za-z0-9-]*)\s*(?:\((?:g|mg|mcg|kcal)\))?\s*(?:[:=–-]\s*|\s+)([\d.]+)\s*(kcal|mcg|µg|mg|g)?\b/.exec(t); if(!m) return; const w = m[1].toLowerCase(), k = w === 'k' ? minerals ? 'potassium' : 'vitK' : own(PLAN_KEYS,w) ? PLAN_KEYS[w] : null, v = parseFloat(m[2]); if(!k || !Number.isFinite(v)) return;
    const want = UNIT_OF[k]; f[k] = want && m[3] && own(GRAMS,m[3]) && own(GRAMS,want) ? v*GRAMS[m[3]]/GRAMS[want] : v; n++; });
  return n;
}
function readPlan(text){
  const meals = [], foods = []; let meal = null, cur = null;
  const start = (label,amount)=>{ const name = label.replace(/\s*\([^)]*\)\s*/g,' ').trim().slice(0,80), m = /([\d.]+)\s*(g|gm|ml|kg|l)\b/i.exec(amount), g = m ? parseFloat(m[1])*(/^(kg|l)$/i.test(m[2]) ? 1000 : 1) : 0;
    cur = {name,text:(/\(([^)]*)\)/.exec(label)||[])[1] ? `${amount} · ${/\(([^)]*)\)/.exec(label)[1]}` : amount,g,v:{}}; if(!meal){ meal = {name:'My plan',items:[]}; meals.push(meal); } meal.items.push(cur); };
  String(text).split('\n').forEach(raw=>{
    const l = raw.trim(); if(!l) return; let m;
    if(m = /^=+\s*(.+?)\s*=+$/.exec(l) || /^((?:meal|breakfast|lunch|dinner|snacks?)\b[^,:-]{0,20}):?$/i.exec(l)){ cur = null; meal = null; if(!/total/i.test(m[1])){ meal = {name:titleCase(m[1]).slice(0,60),items:[]}; meals.push(meal); } else meal = {name:'',items:[]}; return; }
    if(/^(macros|fats|vitamins|minerals|amino)\b/i.test(l) || /^(kcal|calories|protein|carbs|fat|fibre|fiber|sugar)\s*(\((g|kcal)\))?\s*[:=–-]?\s*[\d.]+\s*(kcal|g)?\s*([,;|•·]|$)/i.test(l)){ if(cur) planValues(l,cur.v); return; }
    if(m = /^(.+?)\s+-\s+((?:about\s*)?[\d.]+\s*[A-Za-z].*)$/.exec(l)){ start(m[1],m[2]); return; }
    if(meal && (m = /^([^:]{3,60}):\s*(.+)$/.exec(l))){ const v = {}; const none = /no calories/i.test(m[2]); if(planValues(m[2],v) || none){ start(m[1],'1 dose'); cur.v = v; const c = /creatine\s+([\d.]+)\s*g/i.exec(m[1]); if(c) cur.v.creatine = c[1]*1000; cur = null; } }
  });
  // The same food at two amounts is one food; the second just gets a different quantity.
  const out = meals.filter(m=> m.items.some(i=> Object.keys(i.v).length)).map(m=>({name:m.name,items:m.items.filter(i=> Object.keys(i.v).length).map(i=>{
    const near_ = (a,b)=> Math.abs(a-b) <= Math.max(.03*Math.max(a,b),.6), old = i.g && foods.find(f=> f.name === i.name && f.g && ['kcal','protein','carbs','fat'].every(k=> near_((f.v[k]||0)*i.g/f.g,i.v[k]||0))); let base = old;
    if(!base){ base = {...i,food:{name:i.name,servingLabel:i.g ? `${Math.round(i.g*10)/10} g` : i.text.split(' · ')[0].slice(0,30),servingGrams:i.g||(i.v.protein||0)+(i.v.carbs||0)+(i.v.fat||0)||1}}; NUTRIENT_KEYS.forEach(k=> base.food[k] = i.v[k]||0); foods.push(base); }
    return {food:base.food,text:i.text,qty:old ? i.g/old.g : 1}; })}));
  return {meals:out};
}

/* ---------- Updates ---------- */
const VERSION = document.querySelector('meta[name=version]').content;
/* A newer version is out: a bar for ten seconds, then a card in Health and a dot on its tab until it's installed. */
let newer = false, lookedAt = 0;
/* Safe to swap versions: nothing open, being typed, recorded, timed or written. */
const busy = ()=> !!(sheet || mic || draft || rest || coach && coach.stage === 'load' || document.activeElement && document.activeElement.matches('input:not([type=button]),textarea,select'));
let lastTouch = 0, swapping = false, waiting = ''; ['pointerdown','keydown','scroll'].forEach(e=> addEventListener(e,()=>{ lastTouch = Date.now(); },{capture:true,passive:true}));
/* Looks on every opening, every return and every few minutes, then installs by itself. Only something half-entered makes it wait. */
async function lookForUpdate(){
  if(swapping || Date.now()-lookedAt < 4000 || !navigator.onLine || !('serviceWorker' in navigator) || window.Capacitor) return; lookedAt = Date.now();
  try{ const reg = await navigator.serviceWorker.getRegistration(); if(!reg) return; const res = await fetch('sw.js',{cache:'no-store'}), m = res.ok && /thali-([0-9a-f]{12})/.exec(await res.text()); if(!m || m[1] === VERSION.split(' ').pop()) return;
    waiting = m[1]; if(!busy() && await swapIn(reg,waiting) || newer) return; newer = true; renderTabs(); if(view === 'health' && !sheet) render(); updateBar(); }catch(e){ lookedAt = 0; }
}
/* A version that had to wait goes in as soon as nothing is open and the screen has been still for a few seconds. */
setInterval(async()=>{ if(!waiting || swapping || busy() || document.hidden || Date.now()-lastTouch < 6000) return; try{ const reg = await navigator.serviceWorker.getRegistration(); if(reg) await swapIn(reg,waiting); }catch(e){} },3000);
/* Fetches the new version, then reloads into it on the same page. A few tries per version, so a bad connection can't cause a loop. */
async function swapIn(reg,v){
  if(swapping) return false; const key = 'thali_try_'+v; let n = 0; try{ n = +sessionStorage.getItem(key)||0; if(n >= 4) return false; sessionStorage.setItem(key,n+1); }catch(e){ return false; }
  swapping = true; try{ await reg.update(); const w = reg.installing || reg.waiting; if(w && w.state !== 'activated') await new Promise(r=>{ w.addEventListener('statechange',()=>{ if(['activated','redundant'].includes(w.state)) r(); }); setTimeout(r,25000); });
    if(!(await caches.has('thali-'+v)) || busy()) return false; save(); try{ sessionStorage.setItem('thali_back',JSON.stringify({view,date,y:scrollY})); }catch(e){} location.reload(); return true; }finally{ swapping = false; }
}
function updateBar(){
  if(sheet){ setTimeout(updateBar,2000); return; } dropAsk(); const el = document.createElement('div'); el.className = 'upbar'; el.setAttribute('role','status'); el.innerHTML = `<span>A new version of Thali is ready</span><button data-act="update">Update</button>`; document.body.append(el); setTimeout(()=>{ if(!el.querySelector('[disabled]')) el.remove(); else setTimeout(()=> el.remove(),40000); },10000);
}
/* What Profile still needs, each with the field it lives in. */
const missing = ()=>{ const p = STATE.profile, L = [['What you eat','[data-act=life-diet]',STATE.life.diet],['Your exercise experience','[data-act=life-exp]',STATE.life.exp],['Whether you go to a gym','[data-act=life-gym]',STATE.life.gym],['Sex','[data-act=sex]',p.sex],['Age','[data-bind="profile.age"]',p.age],['Whether you get periods','[data-act=life-per]',!cycleFits() || !p.age || perAns()],['Weight','[data-bind="weight"]',latestKg() != null],['Height','[data-act=hunit]',p.heightCm],['Target weight','[data-bind="goalweight"]',aim() === 'maintain' || minor() || STATE.goals.weightGoalKg != null]]; return L.filter(x=> !x[2]); };
/* Asked on Today for five seconds each time the app is opened, until nothing is missing. It never sits over another screen. */
function dropAsk(){ document.querySelectorAll('.profbar').forEach(e=> e.remove()); }
function askProfile(){
  dropAsk(); if(tour || sheet || !STATE.seen.welcome || view !== 'today' || document.querySelector('.upbar') || !missing().length) return;
  const el = document.createElement('div'); el.className = 'upbar profbar'; el.setAttribute('role','status'); el.innerHTML = `<span class="ask"><b>Finish your profile</b><small>${missing().map(x=> `<span>${x[0]}</span>`).join(', ')}</small></span><button data-act="fillin">Fill in</button>`; document.body.append(el); setTimeout(()=> el.remove(),5000);
}
/* Until a key is saved, what AI can do is shown for five seconds at each opening. It waits its turn after the other reminders. */
function askKey(tries = 0){
  if(aiKey() || tour || sheet || !STATE.seen.welcome || view !== 'today' || minor()) return; if(document.querySelector('.upbar')){ if(tries < 12) setTimeout(askKey,1200,tries+1); return; }
  const el = document.createElement('div'); el.className = 'upbar profbar aibar'; el.setAttribute('role','status'); el.innerHTML = '<span class="ask"><b>Let AI find any food for you</b><small><span>Free, and set up once in two minutes</span></small></span><button data-act="aikey">Set up</button>'; document.body.append(el); setTimeout(()=> el.remove(),5000);
}
/* What changed, newest first. The first entry is always the version being released; a test checks that. */
const NEWS = [
  ['3.17',['Foods is one page: search on top, then Favourites, My meals and My foods, then one list of what to cook with filters','What’s in my kitchen sits at the top of Foods, and shows what you can make','Each exercise has an edit button, and Workout finished ends the workout','Start custom workout, on the Workout page: type any exercises, just for that day','Calm breathing and pelvic floor are gone from men’s Support','A finished workout can be edited: weights, reps, sets, exercises and minutes, on any day']],
  ['3.16',['A new icon: a calm, smiling red heart','Workouts bend to your day: start the planned one, change it, add your own exercise, or finish early. Sets you’ve done are always kept','Trends is Wellness for men, with a daily check-in, living with BP, sugar, liver, uric acid and more, answers to common worries, and check-ups, for under 50 and from 50','Note for the day sits in Wellness, and answers with a kind word','A condition you type yourself now shows what to eat, avoid and do, written by your AI','The tabs at the top stay in view while you scroll, on every page','In Add water, tapping 500 or 750 fills the box, and Add adds it','From 50, Aches and rehab comes right after the 50+ plan']],
  ['3.15',['A lab PDF is read on your phone in under a second: every number, word result and scan conclusion. Nothing is sent to any AI','Your report becomes a plan: what you can fix, what to test again, what needs a doctor, tests to ask for and dates','Photos: only your name and personal details come out, and the rest goes to your AI in one quicker question','Reports is short, and opens and closes with a tap']],
  ['3.14',['Resistance band plans: one for men, one for women, from beginner to advanced, with or without a door anchor','Fat loss is now a circuit, cardio and a brisk walk at home in one session of 35, 50 or 65 minutes','Calories for home circuits are counted by the minute. They were too high before, so new sessions show a lower, more honest number','Support for women 50+ has Living with: thyroid, blood pressure, diabetes, cholesterol, thin bones, joint pain, menopause, leaks and low iron, each with its own page','Trends for men is just calories a day and weight. The weekly check-in is gone','The “No lifting until cleared” switch is gone, and lifting works again for anyone who had it on']],
  ['3.13',['Going back shows the page at once, with no slide','Fixed: the tour could get stuck on Daily check-in and Meals','Tell Wellness what you live with: PCOS / PCOD, thyroid, low iron, heavy periods, endometriosis, fibroids or strong PMS. Each gets its own page with small daily steps, what your log shows, tests to ask about, and when to see a doctor','The daily check-in is now a small tile that opens as a full page, with pad change beside it','Weekly check-in is gone for women','In Log period, tapping beside the small panel keeps you on the calendar']],
  ['3.12',['Take a tour: the card at the top of Health walks you through every page and what it does','Pregnant, a new mother, past menopause, or periods stopped? You now get pages made for you, with the exercises and answers that fit','The daily check-in fits your stage of life too']],
  ['3.11',['Log period sits beside the ring: pick any past day or today, and delete a period logged by mistake','Wellness is new: one focus picked for you each week, calm breathing and pelvic floor minutes, your mood over two weeks, and clear answers to “Is this normal?”','Workout shows your weight as a trend. Tap it for every weigh-in','The doctor page is only your facts, with no lines about the app','Pad change can be added to your phone’s Calendar']],
  ['3.10',['Fertile days are now the 6 likely ones, not 10','The rings and bars style is gone. Everyone has the thali plate','Cycle is now a full tab for women: a daily check-in with something for you each day, a scrolling calendar, patterns, pad and pain log, and a page for the doctor','Women without periods get their own section: hot flushes, sleep, mood, joints, bones, check-ups, and BP, sugar and cholesterol together','Small windows take about half the space, with everything on one line','Measure a food your way: small, medium, large, piece, katori, cup, glass, spoon, ml or grams, and the diary shows it the same way']],
  ['3.9',['Water, fasting, steps, weight, measurements and notes open small, with the keyboard ready, and quick amounts stay in view while you type','Tap a food or a meal on Today and it opens in a small window','A new meal finds its own place in the day, so Move up is gone']],
  ['3.8',['Every recipe is explained step by step, with a tip and a link to videos','At least 20 choices each for vrat, low-cost protein, high protein, high fibre, under 200 and under 150 kcal','During a period, Thali asks how you feel and answers with something that helps, or a good fact','Setup asks women whether they get periods. If not, Cycle makes way for 50+ or Wellness','The shopping list is gone']],
  ['3.7',['Your main tab is now in the middle: Cycle for women, Today in Workout, Foods, and My health','New: setup asks for light or dark','More health fixes: a new mother is never told to eat less, and a result that needs a doctor shows first, on Today too','Search puts everyday food first, and works in Hindi letters','Speak and make a plan shows every illness it didn’t understand, and any change to your daily target','Workout: activities show on the page, planks count seconds, and a week can be repeated','Speak lets you change an amount after it’s added','Half-written workouts and recipes are kept, and many more screens are in Hindi']],
  ['3.6',['Fixed: deleting the profile you were using stopped the app','Fixed: a tap on the bottom bar could open a meal behind it','Running low in Trends leaves out chloride and others that aren’t worth acting on','Speak adds what it hears straight away, with a big Undo','Foods Speak doesn’t know are looked up by AI and added by themselves']],
  ['3.5',['AI answers start from measured Indian food values and are checked before you see them','Setting up AI is explained step by step, and your key is checked when you save it','Until AI is set up, a short reminder shows when you open the app']],
  ['3.4',['AI search uses everything you type, and gives vitamins and minerals too','Water + and − answer every tap, with a light vibration where the phone allows it','One rule everywhere: big things open as a full page with a back arrow, quick ones as a small panel','Today, food lists and small panels take much less room']],
  ['3.3',['Add water stays open, so you can tap more than once, with an undo','AI food search just asks once and shows the answer, so it’s much faster','When a food isn’t in the list, four clear choices show right under the search box, above the keyboard']],
  ['3.2',['The date you’ll reach your target weight is always under the thali, and works itself out again after every weigh-in','Logging your weight on Today also updates Profile, and your daily target if you use the suggested one']],
  ['3.1',['Protein, carbs, fat and fibre show one decimal, and always add up exactly: food to meal, meal to day','Pasted diet plans: protein on its own line, or with other separators, is now read']],
  ['3.0',['“Log your last period” opens a calendar to choose the days','Workout tabs: Today with your progress below, Ready-made plans with every plan on one page, and My plan with your workouts and week']],
  ['2.13',['Periods: limits checked against NHS and ACOG advice, heavy bleeding and clots to log, and what can help','Aged 50 or over: a 50+ page in Trends with your activity, strength days, protein and calcium']],
  ['2.12',['Small panels such as Water and Activity stay small when the keyboard opens']],
  ['2.11',['Anything missing in About you is asked for five seconds each time you open the app','Fasting: type your hours, or tap 12 to 20. No timer','Blood pressure log has your machine’s heart rate too','Add several tablets in one go','“What can I eat now?” shows only when you have a diet plan']],
  ['2.10',['Profile: say whether you go to a gym. If you don’t, home workouts and running come first','For women: tick “I’m pregnant” in Profile for a pregnancy page in Trends, then one for after birth']],
  ['2.9',['On Android with a watch or band: take screenshots of Google Health, and Thali reads the numbers']],
  ['2.8',['For women: iron and calcium for the week in Trends','A smaller, faster download']],
  ['2.7',['Text is now XS by default. Change it any time in Health, under App','Workout is shorter, with tabs for Today, Plans and Progress']],
  ['2.6',['A back arrow on Profile and Nutrients, and your phone’s own back button or swipe goes back a step','Nutrients shows just the day you’re looking at','What’s in your kitchen: search about 70 items, and see recipes and dishes that use them','Log sugar and blood pressure, and make one page for your doctor','Tablets and check-ups to tick off, with alerts through your calendar','“What can I eat now?” picks food that fits what’s left today','Foods has Ideas: eating out, vrat, low-cost protein, cook with what you have, and a shopping list','Simple mode with big buttons, and Thali can read your day aloud','Supersets and easy weeks in Workout','A PIN lock, a privacy page, help, and a card to share your week']],
  ['2.5',['Trends is simpler: tap a box to open its own page','For women: a cycle calendar with periods, fertile days, ovulation and how you feel. It stays on this phone']],
  ['2.4',['Tell Thali how experienced you are, and plans start at your level','New to fitness? A gentle first week on Today, one step at a time','One tap adds your usual meal, or repeats a whole day','Speak food and movement together: “walked 30 minutes and ate two rotis”','Health is shorter, with tabs for My health, App and My data']],
  ['2.3',['Photos for 37 more everyday foods','If you’re 50 or over, the 50+ plan comes first in Workout','Two Apple Health shortcuts: a short one for a phone alone, and a full one if you wear a smartwatch or smart band','A daily reminder to back up, the first time you open Thali, for 5 seconds. One tap saves your whole diary in one tiny file','On Android, backups go to the same file each time, once you’ve chosen the place','On iPhone, one button starts your Apple Health shortcut. It now also takes sleep, distance, heart rate variability, breathing, blood oxygen, cardio fitness, body fat, waist and blood pressure']],
  ['2.2',['Move and zoom your profile photo to choose what shows','Menus show North Indian and everyday Indian food. Search or pick a cuisine for the rest','The cuisine button is smaller, with a cross to clear it','Paste Apple Health as plain text. Lines with NA or nothing are skipped','Everyday food comes first, chosen for the meal you’re adding to','A short reminder when something is missing from your profile','Veg, Egg and Non-veg have their own row above the cuisines','Open a food to see its photo, with the size right beside it','Say if you’re veg, eggetarian, non-veg or vegan, and Add food shows what you eat. Search still finds everything','Women now have their own version of every kind of plan']],
  ['2.1',['Photos beside common foods when you search','“Eaten” is now “Calories consumed”']],
  ['2.0',['For women, in Ready-made plans: gym programs for every level, glutes, powerlifting, core and pelvic floor, strong bones, and a PCOS / PCOD plan','PCOS / PCOD in Conditions, with what to eat and food checks']],
  ['1.9',['A safety check of the whole app: backup files are checked more strictly before they open','Cleaner, more consistent screens, and one name for bringing in health data everywhere','On Android, copy your steps from Google Health and paste them in','Weight and blood pressure are in Body measurements too']],
  ['1.8',['Bring in everything your iPhone has recorded, from one Apple Health file','Tick “I wear a smartwatch or smart band” in Activity and workout calories come only from your watch','Choose iPhone or Android, and Thali shows only the steps for your phone']],
  ['1.7',['Updates install by themselves every time, and bring you back to the same page']],
  ['1.6',['A new workout plan in Ready-made plans']],
  ['1.5',['Paste steps, weight, heart rate and active energy from Apple Health in one go']],
  ['1.4',['Beginner, moderate and advanced levels in most workout plans','All ready-made plans in one list you can scroll']],
  ['1.3',['On Android, type in your steps and Thali works out the calories']],
  ['1.2',['32 healthy recipes in Foods, with steps in English and Hindi','Aerial yoga for beginners','Tap the play sign beside an exercise to see it on YouTube']],
  ['1.1',['A 50+ plan built from what you can do, how long, and how last week felt','Rehab plans for knee, back, shoulder, neck, ankle and elbow','Thali now updates itself when you open it']],
  ['1.0',['15 new workout programs, from calisthenics to Hyrox','Goal, target weight and pace on the first screen','A Done button in Profile']],
];
const NEWS_KEY = 'thali_news', newsSeen = ()=>{ try{ return localStorage.getItem(NEWS_KEY); }catch(e){ return NEWS[0][0]; } }, newsRead = ()=>{ try{ localStorage.setItem(NEWS_KEY,NEWS[0][0]); }catch(e){} };
const unread = ()=> newsSeen() !== NEWS[0][0];
const newsCard = ()=> `<section class="card news"><details data-news><summary>What’s new in ${NEWS[0][0]}</summary><ul class="dots">${NEWS[0][1].map(x=> `<li>${x}</li>`).join('')}</ul>${NEWS.slice(1).map(([v,l])=> `<p class="mute small" style="margin-top:12px"><b>${v}</b></p><ul class="dots">${l.map(x=> `<li>${x}</li>`).join('')}</ul>`).join('')}</details></section>`;
const updateCard = ()=> newer ? `<section class="card upcard"><h2 style="font-size:calc(19px*var(--fs))">Update available</h2><p style="margin:6px 0 12px">A new version of Thali is ready. Your diary stays as it is.</p><button class="btn main wide" data-act="update">Update now</button></section>` : '';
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

/* ---------- Switching profiles ---------- */
function enter(id){   // everything on screen, and any Undo still showing, belongs to the profile being left
  rtDraft = rxDraft = null;
  if(sheet) closeSheet(true); stopScan(); $('toasts').replaceChildren(); meFrom = null;
  draft = covering = coach = null; PROFILES.cur = id; saveProfiles(); STATE = loadState(); keepFace(); date = today(); setTimeout(keepCopy,1500); browse = newFilter(); stack = []; chartPick = null; folded.clear(); trendDays = 7;
  applyTheme(); go('today'); if(!STATE.seen.welcome && !STATE.profile.age && !Object.keys(STATE.diary).some(logged)) openSheet({type:'welcome'}); else { setTimeout(askProfile,900); setTimeout(askBackup,2500); setTimeout(askKey,1400); }
}
function addProfile(name,state){
  const id = 'p'+uid(); save();
  try{ localStorage.setItem(slot(id),JSON.stringify(state)); }catch(e){ toast('There isn’t enough space on this phone for another profile'); return; }
  PROFILES.list.push({id,name}); enter(id);
}
function dropProfile(id){
  try{ localStorage.removeItem(slot(id)); localStorage.removeItem(slot(id)+'_unreadable'); ['thali_backup_','thali_saved_','thali_asked_'].forEach(k=> localStorage.removeItem(k+id)); }catch(e){} fileDo('readwrite',f=> f.delete(id)).catch(()=>{}); dropCopies(id);
  PROFILES.list = PROFILES.list.filter(x=> x.id !== id);
  if(!PROFILES.list.length){ setAiKey(''); PROFILES.list.push({id:'main',name:''}); STATE = defaultState(); STATE.seen.welcome = STATE.seen.burn = true; PROFILES.cur = 'main'; save(); enter('main'); }
  // Move to a profile that still exists before anything is drawn: drawing for the deleted one stops the app.
  else if(id === PROFILES.cur){ const next = PROFILES.list[0].id; PROFILES.cur = next; STATE = loadState(); saveProfiles(); enter(next); toast(`Now using ${nameOf(here())}`); } else { saveProfiles(); closeSheet(true); render(); }
}

/* ---------- Profile photo ---------- */
/* A photo is moved and zoomed inside a circle first, so only what they choose is kept. x and y are the picture's centre, in parts of the circle's width. */
let crop = null;
async function setFace(file){
  let u = ''; try{
    let im; try{ im = await createImageBitmap(file,{imageOrientation:'from-image'}); }catch(e){ u = URL.createObjectURL(file); im = new Image(); im.src = u; await im.decode(); }
    const w = im.naturalWidth||im.width, h = im.naturalHeight||im.height, k = Math.min(1,1400/Math.max(w,h)); if(!w || !h) throw 0; const c = document.createElement('canvas'); c.width = Math.max(1,Math.round(w*k)); c.height = Math.max(1,Math.round(h*k)); c.getContext('2d').drawImage(im,0,0,c.width,c.height); if(im.close) im.close();
    crop = {c,z:1,x:0,y:0}; openSheet({type:'crop'}); drawCrop();
  }catch(e){ crop = null; toast('That picture can’t be opened. Try another.'); }finally{ if(u) URL.revokeObjectURL(u); }
}
function paintCrop(g,size){ const {c,z,x,y} = crop, k = z/Math.min(c.width,c.height)*size, w = c.width*k, h = c.height*k; g.fillStyle = '#fff'; g.fillRect(0,0,size,size); g.imageSmoothingQuality = 'high'; g.drawImage(c,size/2+x*size-w/2,size/2+y*size-h/2,w,h); }
/* The circle is always full: the picture can't be dragged off its edge or made smaller than it. */
function moveCrop(z,x,y){ const m = Math.min(crop.c.width,crop.c.height); z = clamp(z,1,4); const a = (crop.c.width/m*z-1)/2, b = (crop.c.height/m*z-1)/2; crop.z = z; crop.x = clamp(x,-a,a); crop.y = clamp(y,-b,b); drawCrop(); }
function drawCrop(){ const e = $('cropc'); if(!e || !crop) return; paintCrop(e.getContext('2d'),e.width); const r = $('cropz'); if(+r.value !== crop.z) r.value = crop.z; }
{ const on = new Map(); let was = null; const start = ()=>{ const p = [...on.values()]; was = crop && p.length ? {z:crop.z,x:crop.x,y:crop.y,cx:p.reduce((n,q)=> n+q[0],0)/p.length,cy:p.reduce((n,q)=> n+q[1],0)/p.length,d:p.length > 1 ? Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])||1 : 0} : null; };
  document.addEventListener('pointerdown',e=>{ if(e.target.id !== 'cropc') return; e.preventDefault(); try{ e.target.setPointerCapture(e.pointerId); }catch(z){} on.set(e.pointerId,[e.clientX,e.clientY]); start(); });
  document.addEventListener('pointermove',e=>{ if(!on.has(e.pointerId) || !crop || !was) return; on.set(e.pointerId,[e.clientX,e.clientY]); const el = $('cropc'); if(!el) return; const r = el.getBoundingClientRect(), p = [...on.values()], cx = p.reduce((n,q)=> n+q[0],0)/p.length, cy = p.reduce((n,q)=> n+q[1],0)/p.length, z = was.d ? clamp(was.z*Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])/was.d,1,4) : was.z, k = z/was.z, at = (c,l)=> (c-l)/r.width-.5, ox = at(was.cx,r.left), oy = at(was.cy,r.top);
    moveCrop(z,at(cx,r.left)-(ox-was.x)*k,at(cy,r.top)-(oy-was.y)*k); });
  ['pointerup','pointercancel'].forEach(n=> document.addEventListener(n,e=>{ if(on.delete(e.pointerId)) start(); })); }

/* ---------- Automatic copies ----------
   Every change is saved at once in localStorage. On top of that, one copy a day goes into a separate store on the phone, so a
   mistake can be undone later. Copies belong to one profile, are never sent anywhere, and go when that profile is deleted. */
const COPIES = 14;
const copyDb = ()=> new Promise((ok,no)=>{ const r = indexedDB.open('thali_copies',1); r.onupgradeneeded = ()=> r.result.createObjectStore('c',{keyPath:'key'}); r.onsuccess = ()=> ok(r.result); r.onerror = ()=> no(r.error); });
async function copyDo(mode,fn){ const db = await copyDb(); try{ return await new Promise((ok,no)=>{ const t = db.transaction('c',mode), out = fn(t.objectStore('c')); t.oncomplete = ()=> ok(out && out.result); t.onerror = t.onabort = ()=> no(t.error); }); }finally{ db.close(); } }
const copyRange = id=> IDBKeyRange.bound(id+'|',id+'|~');
async function listCopies(id = PROFILES.cur){ try{ return (await copyDo('readonly',s=> s.getAll(copyRange(id)))||[]).sort((a,b)=> a.date < b.date ? 1 : -1); }catch(e){ return []; } }
async function dropCopies(id){ try{ await copyDo('readwrite',s=> s.delete(copyRange(id))); }catch(e){} }
async function keepCopy(){
  const id = PROFILES.cur, n = Object.keys(STATE.diary).filter(logged).length, text = JSON.stringify(STATE), k = today(); if(!n && !STATE.weightLog.length) return;
  try{ const have = await listCopies(id); if(!PROFILES.list.some(x=> x.id === id)) return; const now = have.find(c=> c.date === k); if(now && now.n > n+2) return;   // don't let a wiped diary replace a full one
    if(!now || now.text !== text) await copyDo('readwrite',s=> s.put({key:id+'|'+k,date:k,n,at:Date.now(),text})); const old = have.filter(c=> c.date !== k).slice(COPIES-1); if(old.length) await copyDo('readwrite',s=>{ old.forEach(c=> s.delete(c.key)); }); }catch(e){}
}
/* A file outside the app is the only thing that survives deleting it. */
/* ---------- Backup ---------- */
/* One small file with the whole diary in it, packed with gzip. It always has the same name, so a new one replaces the last. */
const lsGet = k=>{ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }, lsSet = (k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
const sigOf = t=>{ let h = 5381; for(let i = 0; i < t.length; i++) h = (h*33^t.charCodeAt(i))>>>0; return h.toString(36)+t.length.toString(36); };
const textOf = id=> id === PROFILES.cur ? JSON.stringify(STATE) : lsGet(slot(id))||JSON.stringify(defaultState());
const savedOn = id=> lsGet('thali_saved_'+id).split(' ')[0], savedSig = id=> lsGet('thali_saved_'+id).split(' ')[1]||'';
const squeeze = (blob,way)=> new Response(blob.stream().pipeThrough(way)).blob();
let packed = null;
async function packBackup(id){
  const text = textOf(id); if(packed && packed.id === id && packed.text === text) return packed;
  const slug = x=> nameOf(x).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'profile', me = PROFILES.list.find(p=> p.id === id), twin = PROFILES.list.filter(x=> slug(x) === slug(me)).indexOf(me), who = slug(me)+(twin > 0 ? '-'+(twin+1) : ''), plain = new Blob([text],{type:'application/json'}); let file;
  try{ file = new File([await squeeze(plain,new CompressionStream('gzip'))],`thali-${who}.json.gz`,{type:'application/gzip'}); }catch(e){ file = new File([plain],`thali-${who}.json`,{type:'application/json'}); }
  return packed = {id,text,file};
}
const loggedDays = ()=> Object.keys(STATE.diary).filter(logged).length;
function backedUp(p){ lsSet('thali_saved_'+p.id,`${today()} ${sigOf(p.text)}${p.id === PROFILES.cur ? ' '+loggedDays() : ''}`); if(p.id === PROFILES.cur){ dropAsk(); if(!sheet) render(); } }
/* On Android, Chrome can hold on to the file itself and write to it again. While it still has permission that needs no tap at all. */
const fileDb = ()=> new Promise((ok,no)=>{ const r = indexedDB.open('thali_files',1); r.onupgradeneeded = ()=> r.result.createObjectStore('f'); r.onsuccess = ()=> ok(r.result); r.onerror = ()=> no(r.error); });
const fileDo = async(how,run)=>{ const db = await fileDb(); try{ return await new Promise((ok,no)=>{ const q = run(db.transaction('f',how).objectStore('f')); q.onsuccess = ()=> ok(q.result); q.onerror = ()=> no(q.error); }); }finally{ db.close(); } };
const isApple = ()=> /iPhone|iPad/.test(navigator.userAgent);
/* For a short while an iPhone shortcut could save the file. Nobody could be sure it had, so forget it and the dates it claimed. */
try{ Object.keys(localStorage).forEach(k=>{ const m = /^thali_(quick|short|quickseen)_(.+)$/.exec(k); if(!m) return; localStorage.removeItem(k); if(m[1] !== 'quickseen') localStorage.removeItem('thali_saved_'+m[2]); }); }catch(e){}
/* Runs once they are back from Shortcuts. */
function onReturn(fn){ const f = ()=>{ if(document.hidden) return; document.removeEventListener('visibilitychange',f); fn(); }; document.addEventListener('visibilitychange',f); }
/* Replacing happens without a question, except when the diary has shrunk since the last file. */
const shrunk = id=> id === PROFILES.cur && loggedDays() < (+lsGet('thali_saved_'+id).split(' ')[2]||0)-2;
const canHold = ()=> /Android/.test(navigator.userAgent) && 'showSaveFilePicker' in window;
async function writeTo(h,p){ const w = await h.createWritable(); await w.write(p.file); await w.close(); backedUp(p); }
async function keepFile(){
  if(!canHold()) return; const id = PROFILES.cur; if(shrunk(id)) return;   // a wiped diary never replaces a full file by itself
  try{ if(savedSig(id) === sigOf(textOf(id))) return; const h = await fileDo('readonly',f=> f.get(id)); if(h && await h.queryPermission({mode:'readwrite'}) === 'granted') await writeTo(h,await packBackup(id)); }catch(e){}
}
async function exportData(id = PROFILES.cur, how = ''){
  const p = await packBackup(id), {file} = p;
  if(how !== 'sure' && shrunk(id) && canHold()) return confirmDo('Replace your fuller backup?','This diary has fewer days than the backup file you saved last. Saving now replaces that file.','Replace it',()=> exportData(id,'sure'));
  try{
    if(canHold()) try{
      let h = await fileDo('readonly',f=> f.get(id)).catch(()=> null); if(h && await h.requestPermission({mode:'readwrite'}) !== 'granted') h = null;
      if(h) try{ await writeTo(h,p); toast('Backup saved'); return; }catch(e){ h = null; }   // the old file was moved or deleted
      h = await window.showSaveFilePicker({suggestedName:file.name}); await writeTo(h,p); await fileDo('readwrite',f=> f.put(h,id)).catch(()=>{}); toast('Backup saved'); return;
    }catch(e){ if(e && e.name === 'AbortError') return; }
    if(/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); backedUp(p); toast('Backup saved'); return; }
    if(window.Capacitor || standalone()) throw new Error('no downloads here');
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(()=> URL.revokeObjectURL(a.href),4000); backedUp(p); toast('Backup saved');
  }catch(e){ if(e && e.name === 'AbortError') return; if(e && e.name === 'NotAllowedError'){ toast('Tap Save once more'); return; } openSheet({type:'backup',text:p.text}); }
}
/* The first time Thali is opened in a day, for five seconds, when something has changed since the last file. */
async function askBackup(){
  const id = PROFILES.cur, days = Object.keys(STATE.diary).length; if(sheet || view !== 'today' || !Object.keys(STATE.diary).some(logged) || lsGet('thali_asked_'+id) === today()) return;
  if(document.querySelector('.upbar')){ setTimeout(askBackup,2000); return; }
  lsSet('thali_asked_'+id,today());
  await keepFile(); const p = await packBackup(id); if(id !== PROFILES.cur || sheet || view !== 'today' || savedSig(id) === sigOf(p.text) || document.querySelector('.upbar')) return; const kb = Math.max(1,Math.round(p.file.size/1024));
  const el = document.createElement('div'); el.className = 'upbar profbar'; el.setAttribute('role','status'); el.innerHTML = `<span class="ask"><b>Back up your diary</b><small><span>${days === 1 ? '1 day' : `All ${days} days`}</span>, <span>${kb} KB</span></small></span><button data-act="export">Save</button><button class="shut" data-act="backlater" aria-label="Not today">${ICON.x}</button>`; document.body.append(el);
  setTimeout(()=> el.remove(),5000);
}
async function importFile(file){
  try{
    let b = file; const h = new Uint8Array(await file.slice(0,2).arrayBuffer()); if(file.size > 3e7) throw 0; if(h[0] === 31 && h[1] === 139){ const rd = file.stream().pipeThrough(new DecompressionStream('gzip')).getReader(), got = []; let n = 0; for(;;){ const {value,done} = await rd.read(); if(done) break; n += value.length; if(n > 6e7) throw 0; got.push(value); } b = new Blob(got); }
    let text = await b.text(); const code = text.trim()[0] !== '{' && /THALI(?:1:|2 )([\w-]+)/.exec(text); if(code) return importFile(new Blob([Uint8Array.from(atob(code[1].replace(/-/g,'+').replace(/_/g,'/')),c=> c.charCodeAt(0))]));
    const s = sanitize(JSON.parse(text)); if(!Object.keys(s.diary).length && !s.weightLog.length && !s.customFoods.length) throw 0; openSheet({type:'restore',s});
  }catch(e){ toast('That file isn’t a Thali backup'); }
}
/* ---------- Colour ---------- */
const rgb = h=> [1,3,5].map(i=> parseInt(h.slice(i,i+2),16)), hex = c=> '#'+c.map(v=> Math.round(v).toString(16).padStart(2,'0')).join('');
const mix = (a,b,t)=>{ const x = rgb(a), y = rgb(b); return hex(x.map((v,i)=> v*t+y[i]*(1-t))); };
const lum = h=>{ const [r,g,b] = rgb(h).map(v=>{ v /= 255; return v <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const contrast = (a,b)=>{ const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
/* Any colour can be picked, so nudge it until text in it is readable (4.5:1) on the card. */
function readable(c,card,towards){ let t = 1, out = c; while(contrast(out,card) < 4.6 && t > .05){ t -= .05; out = mix(c,towards,t); } return out; }
function paint(){
  const st = document.documentElement.style, a = STATE.goals.accent, navy = a.toUpperCase() === ORANGE, dark = STATE.goals.theme === 'dark' || STATE.goals.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches;
  const set = o=> Object.keys(o).forEach(k=> o[k] ? st.setProperty('--'+k,o[k]) : st.removeProperty('--'+k));
  const keys = ['leaf','leaf-ink','leaf-soft','ground','card','well','line','steel-1','steel-2','steel-3','steel-4'];
  if(!a){ set(Object.fromEntries(keys.map(k=> [k,'']))); return; }
  document.documentElement.toggleAttribute('data-dark',dark);
  // tint of the chosen colour in: page, card, field, line, then the four steel shades
  const plain = navy, [base,t] = dark ? [navy ? ['#12141F','#1D2130','#282D3F','#363C50','#434647','#2A2C2D','#606364','#303334'] : ['#101112','#1B1C1D','#262829','#343738','#434647','#2A2C2D','#606364','#303334'],plain ? 0 : .07] : [plain ? ['#F1F3F7','#FFFFFF','#F3F5F9','#DEE2EA','#FEFEFE','#DCDFDE','#B8BCBB','#F2F3F3'] : ['#EFF0F0','#FFFFFF','#F5F6F6','#DDDFDF','#FEFEFE','#DCDFDE','#B8BCBB','#F2F3F3'],plain ? 0 : .06];
  const [ground,card,well,line,...st4] = base.map((c,i)=> !dark && i === 1 ? c : mix(a,c,t)), l = readable(a,card,dark ? '#FFFFFF' : '#000000');
  const ink = contrast(l,'#0C1210') > contrast(l,'#FFFFFF') ? '#0C1210' : '#FFFFFF';
  set({leaf:l,'leaf-ink':ink,'leaf-soft':mix(l,card,dark ? .2 : .14),ground,card,well,line,'steel-1':st4[0],'steel-2':st4[1],'steel-3':st4[2],'steel-4':st4[3]});
}
function applyTheme(){
  const t = STATE.goals.theme, el = document.documentElement; if(t === 'system') el.removeAttribute('data-theme'); else el.setAttribute('data-theme',t); if(STATE.goals.accent.toUpperCase() === ORANGE) el.setAttribute('data-tone','orange'); else el.removeAttribute('data-tone'); el.style.setProperty('--fs',TEXT_SIZE[STATE.goals.size]); paint();
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(el).getPropertyValue('--ground').trim();
}

/* ---------- Actions ---------- */
const filterNow = ()=> sheet && sheet.type === 'add' ? sheet.f : browse;
/* Raw ingredients have their own kinds; between cuisines, Snacks or Breakfast stays chosen. */
function setCuisine(r){ const f = filterNow(); if(f.region === RAW || r === RAW) f.kind = ''; f.region = r; f.more = 60; redrawList(); const c = chipBar(); if(c && !f.kind) c.scrollLeft = 0; }
const chipBar = ()=> document.querySelector((sheet ? '#sheet' : '#view')+' .chips');
/* The row of kinds stays where it was, so what's chosen in it stays in sight. */
const redrawList = ()=>{ const was = chipBar(), x = was ? was.scrollLeft : 0; if(sheet && ['add','mine'].includes(sheet.type)) drawSheet(); else render(); const now = chipBar(); if(!now) return; now.scrollLeft = x; const on = now.querySelector('[aria-pressed=true]'); if(on){ const a = on.getBoundingClientRect(), b = now.getBoundingClientRect(); if(a.right > b.right-16) now.scrollLeft += a.right-b.right+16; else if(a.left < b.left+16) now.scrollLeft -= b.left+16-a.left; } };
const redrawAll = ()=>{ if(sheet) drawSheet(); render(); };
const reform = ()=>{ save(); if(sheet) drawSheet(); else render(); };
const ACT = {
  back(){ if(sheet) closeSheet(true); go(came,true); }, go(d){ if(sheet) closeSheet(true); if(d.v === 'today') date = today(); if(d.v === 'trends') trendTab = d.t||(view === 'trends' ? trendTab : ''); cyEdit = false; go(d.v); }, tome(){ closeSheet(true); go('me'); },
  day(d){ date = addDays(date,+d.n); render(); }, cal(){ openSheet({type:'cal',ym:date.slice(0,7)}); }, calmove(d){ const [y,m] = sheet.ym.split('-').map(Number); sheet.ym = keyOf(new Date(y,m-1+(+d.n),1)).slice(0,7); drawSheet(); },
  setday(d){ date = d.d; if(sheet) closeSheet(true); else render(); }, close(){ closeSheet(); }, closeall(){ if(sheet && sheet.type === 'add' && sheet.recipe) closeSheet(); else closeSheet(true); },
  seen(d){ STATE.seen[d.k] = true; save(); render(); }, energy(){ openSheet({type:'energy'}); },
  add(d){ openSheet({type:'add',meal:d.meal||slotNow(),f:newFilter(),added:[],focus:!recent(1).length}); },
  anycuisine(){ setCuisine(''); }, diet(d){ const f = filterNow(); f.diet = f.diet === d.v ? '' : d.v; f.more = 60; redrawList(); },
  kind(d){ const f = filterNow(); f.kind = f.kind === d.k ? '' : d.k; f.more = 60; redrawList(); },
  unfilter(){ const f = filterNow(); f.kind = f.region = f.diet = ''; f.more = 60; if(sheet) drawSheet(true); else render(); }, clearq(){ const f = filterNow(); f.q = ''; f.more = 60; const e = $('q'); e.value = ''; $res().innerHTML = results(f,!!sheet && !sheet.link); e.focus(); },
  more(){ const f = filterNow(); f.more += 100; $res().innerHTML = results(f, !!sheet && !sheet.link); },
  food(d){
    const ref = {type:d.t,id:d.id};
    if(sheet && sheet.link){ STATE.barcodeMap[sheet.link] = keep(ref); save(); openSheet(foodSheet(ref,{meal:slotNow()})); toast('Saved. Scanning this packet will now find it.'); return; }
    if(sheet && sheet.recipe){ openSheet(foodSheet(ref,{unit:'g',amt:1,pickFor:sheet.recipe}),true); return; }
    const add = sheet && (sheet.type === 'add' ? sheet : stack.find(x=> x.type === 'add')); openSheet(foodSheet(ref,{amt:d.q ? +d.q : 1,unit:d.u||'s',from:add||null,...(add ? {meal:add.meal} : {})}),!!sheet);
  },
  quick(d,el){ if(sheet && sheet.sayFor){ sayPicked(sheet.sayFor,{type:d.t,id:d.id},+d.q || 1); return; }
    const s = sheet, ref = {type:d.t,id:d.id}, qty = +d.q, v = s.recipe ? null : fit(resolve(ref),qty,totals(date));
    if(v && LEVELS[v.level] >= LEVELS.limit){ ACT.food(d); return; }   // show why, and what else, before adding
    if(s.recipe){ s.recipe.items.push({ref:keep(ref),qty}); el.classList.add('done'); el.innerHTML = ICON.check; $('count').innerHTML = `<b>${s.recipe.items.length} in the meal</b>`; return; }
    const a = addEntry(ref,qty,s.meal,d.u); s.added.push(...a); el.classList.add('done'); el.innerHTML = ICON.check; $('count').innerHTML = countText(s);
    setTimeout(()=>{ if(el.isConnected){ el.classList.remove('done'); el.innerHTML = ICON.plus; } },1100);
    toast(`${resolve(ref).name} added${v && v.level === 'watch' ? '. Watch the portion' : ''}`,()=>{ a.forEach(e=> removeEntry(e,s.meal)); s.added = s.added.filter(e=> !a.includes(e)); if($('count')) $('count').innerHTML = countText(s); if(!sheet) render(); });
  },
  entry(d){ const e = day(date)[d.meal][+d.i]; openSheet(foodSheet(e.ref,{amt:e.qty,unit:e.u||'s',meal:d.meal,edit:{e,meal:d.meal}})); },
  step(d){ const b = resolve(sheet.ref), st = sheet.unit === 'g' ? 10 : sheet.unit === 'ml' ? 50 : measure(b,sheet.unit).g < 12 && sheet.unit === 'piece' ? 1 : .5; sheet.amt = Math.max(st,Math.round((sheet.amt+st*d.n)*100)/100); $('amt').value = sheet.amt; refreshAmount(); },
  amt(d){ sheet.amt = +d.v; $('amt').value = sheet.amt; refreshAmount(); },
  unit2(d){ if(d.v === sheet.unit) return; const b = resolve(sheet.ref), g = qtyOf(sheet,b)*(b.grams||1), to = measure(b,d.v); if(weighed(d.v) || weighed(sheet.unit)) sheet.amt = weighed(d.v) ? Math.max(1,Math.round(g/to.g)) : Math.max(.01,Math.round(g/to.g*100)/100); sheet.unit = d.v; drawSheet(); },
  commit(){
    const s = sheet, b = resolve(s.ref), qty = qtyOf(s,b), how = s.unit === 's' ? '' : s.unit;
    if(!(qty > 0)){ toast('Enter an amount first'); return; }
    if((qty*(b.grams||0) > 3000 || b.n.kcal*qty > 5000) && s.sure !== qty){ s.sure = qty; toast(`That’s ${nf(b.n.kcal*qty)} kcal. Check the amount, or tap again to add it.`); return; }
    const sf = stack.find(z=> z.sayFor); if(sf){ sayPicked(sf.sayFor,s.ref,qty); return; }
    if(s.pickFor){ const r = s.pickFor; if(s.ri != null) r.items[s.ri].qty = qty; else r.items.push({ref:keep(s.ref),qty}); stack = []; sheet = r; drawSheet(true); return; }
    if(s.edit){ const {e,meal} = s.edit; e.qty = qty; if(how) e.u = how; else delete e.u; e.ref = {...keep(s.ref)}; if(meal !== s.meal){ removeEntry(e,meal); delete e.g; day(date)[s.meal].push(e); } save(); closeSheet(true); toast(`${b.name} changed`); return; }
    const a = addEntry(s.ref,qty,s.meal,how);
    if(s.from){ s.from.added.push(...a); while(stack.length && stack[stack.length-1] !== s.from) stack.pop(); closeSheet(); } else { closeSheet(true); if(view !== 'today') go('today'); }
    toast(`${b.name} added to ${slotName(s.meal)}${onDay()}`);
  },
  shut(d){ const m = STATE.mealSlots.find(x=> x.id === d.meal); if(m.shut) delete m.shut; else m.shut = true; save(); render(); }, hush(d){ hushed.add(today()+d.meal); render(); }, notime(){ delete STATE.mealSlots.find(x=> x.id === sheet.id).time; reform(); }, tocal(){ toCalendar(); },
  fold(d){ if(folded.has(d.g)) folded.delete(d.g); else folded.add(d.g); render(); },
  split(d){ const l = day(date)[d.meal], e = l[+d.i], m = STATE.customMeals.find(x=> x.id === e.ref.id); if(!m) return; l.splice(+d.i,1,...unpack(m,e.qty)); save(); render(); },
  delgroup(d){ const k = date, was = day(k)[d.meal].slice(), n = was.find(e=> e.g && e.g.id === d.g).g.name; day(k)[d.meal] = was.filter(e=> !(e.g && e.g.id === d.g)); save(); render(); toast(`${n} removed`,()=>{ day(k)[d.meal] = was; save(); render(); }); },
  share(){ shareOut({title:'Thali',text:'Thali: a free food and workout diary with Indian dishes and packaged foods. Open it in Safari, then Share, Add to Home Screen.',url:location.origin+location.pathname}); },
  sharemeal(){ shareOut({text:mealsText([STATE.customMeals.find(m=> m.id === sheet.ref.id)])}); }, sharemeals(){ shareOut({text:mealsText(STATE.customMeals.filter(m=> !m.gone))}); },
  delentry(){ const {e,meal} = sheet.edit; const i = day(date)[meal].indexOf(e), k = date; removeEntry(e,meal); closeSheet(true); toast('Removed',()=>{ day(k)[meal].splice(i,0,e); save(); render(); }); },
  copyday(){ const a = STATE.diary[addDays(date,-1)], d = day(date); STATE.mealSlots.forEach(s=> d[s.id] = cleanItems(a[s.id])); save(); render(); toast('Copied',()=>{ STATE.mealSlots.forEach(s=> d[s.id] = []); save(); render(); }); },
  watersheet(){ openSheet({type:'water'}); },
  trend(d){ chartPick = null; openSheet({type:'trend',k:d.k}); },
  wtab(d){ if(sheet) closeSheet(true); wTab = d.v; wAll = false; planCat = ''; render(); window.scrollTo(0,0); if(wTab === 'plans') planTop(); }, wall(){ wAll = !wAll; render(); },
  ttab(d){ trendTab = d.v; cyEdit = false; render(); window.scrollTo(0,0); },
  cyall(){ openCal(false); },
  cytick(d){ const k = d.d; if((STATE.cycle.days[k]||{}).f){ openSheet({type:'cydel',d:k},true); return; } setFlow(k,2); save(); drawSheet(); if(!periodsOf(STATE.cycle.days).some(p=> p.s <= dayNo(k) && dayNo(k) <= p.e)) toast('Logged as bleeding between periods, because another period is under 15 days away'); }, cyday(d){ openSheet({type:'cyday',d:d.d},!!sheet); }, cyset(){ openSheet({type:'cyset'}); },
  cyfirst(){ openSheet({type:'cyfirst',m:today().slice(0,7),days:new Set()}); }, cyfkeep(){ const v = parseInt(($('cyflen')||{}).value,10); sheet.len = v >= 15 && v <= 60 ? v : null; },
  cyfmove(d){ ACT.cyfkeep(); const [y,m] = sheet.m.split('-').map(Number), x = new Date(y,m-1+(+d.n),1); sheet.m = `${x.getFullYear()}-${pad(x.getMonth()+1)}`; drawSheet(); },
  /* The first tap is the first day, with five days suggested. The next tap is the last day, or an earlier first day. */
  cyfpick(d){ ACT.cyfkeep(); const l = [...sheet.days].sort(), k = d.d, from = l[0], span = (a,b)=> dayNo(b)-dayNo(a)+1, fill = (a,n)=>{ sheet.days = new Set(Array.from({length:n},(_,x)=> addDays(a,x)).filter(z=> z <= today())); }; if(!from) fill(k,5); else if(k === from && !(l.length > 1)) sheet.days = new Set(); else if(k >= from) span(from,k) <= 14 ? fill(from,span(from,k)) : fill(k,5); else span(k,l[l.length-1]) <= 14 ? fill(k,span(k,l[l.length-1])) : fill(k,5); drawSheet(); },
  cyfsave(){ const typed = String(($('cyflen')||{}).value||'').trim(); ACT.cyfkeep(); if(typed && !sheet.len){ toast('Use 15 to 60 days, or leave it empty'); return; } const c = STATE.cycle, l = [...sheet.days].sort(), was = {len:c.len,plen:c.plen,f:l.map(k=> [k,(c.days[k]||{}).f||0])}; if(!l.length) return; if(l[l.length-1] < addDays(today(),-1)) c.plen = Math.min(14,l.length); if(sheet.len) c.len = sheet.len; l.forEach(k=> setFlow(k,2)); cyMonth = today().slice(0,7); trendTab = 'cycle'; save(); closeSheet(true); go('trends'); toast('Your calendar is ready',()=>{ c.len = was.len; c.plen = was.plen; was.f.forEach(([k,f])=> setFlow(k,f)); save(); render(); }); },
  cyflow(d){ setFlow(sheet.d,+d.v); save(); drawSheet(); }, cysign(d){ const x = cycDay(sheet.d), l = x[d.l], n = l.indexOf(d.k); if(n < 0) l.push(d.k); else l.splice(n,1); tidyDay(sheet.d); save(); drawSheet(); },
  cyon(d){ STATE.cycle.off = !d.v; save(); render(); }, cybc(){ STATE.cycle.bc = !STATE.cycle.bc; save(); drawSheet(); },
  htab(d){ if(healthTab === 'app' && d.v !== 'app') newsRead(); healthTab = d.v; render(); window.scrollTo(0,0); }, health(){ openSheet({type:'health'}); },
  hrun(){ const a = document.createElement('a'); a.href = 'shortcuts://run-shortcut?name=Thali'; a.click(); onReturn(()=>{ if(sheet && sheet.type === 'health') toast('Now tap Paste from Apple Health'); }); },
  hcopy(){ const no = ()=> toast('Copy wasn’t allowed. Type the lines shown in the box above.'); if(!navigator.clipboard) return no(); navigator.clipboard.writeText(HEALTH_TEXT).then(()=> toast('Copied'),no); }, async hpaste(){ let t = ''; try{ t = await navigator.clipboard.readText(); }catch(e){ toast('Paste wasn’t allowed. Type the numbers instead.'); return; } const got = readHealth(t); if(!got.length){ toast(onlyNA(t) ? 'Every line is empty or NA, so there’s nothing to add' : 'There’s nothing from Health on the clipboard. Run the shortcut first.'); return; } if(got.length === 1 && got[0].k === 'active'){ $('hval').value = got[0].v; SUBMIT['f-health'](new FormData($('f-health'))); return; } const last = t.split('\n').map(l=> (/^\s*([a-z][a-z ]{1,24})[:=]/i.exec(l)||[])[1]).filter(Boolean).pop()||''; openSheet({type:'hcheck',last,got:got.map(x=>({...x,on:true}))}); },
  async steppaste(){ let t = ''; try{ t = await navigator.clipboard.readText(); }catch(e){ toast('Paste wasn’t allowed. Type the steps instead.'); return; } const v = readSteps(t); if(!v){ toast('There’s no number to paste. Copy your steps first.'); return; } $('stepval').value = v; }, fillin(){ const m = missing()[0]; if(sheet) closeSheet(true); go('me'); const e = m && document.querySelector('#view '+m[1]); if(e) setTimeout(()=> scrollTo({top:e.getBoundingClientRect().top+scrollY-140,behavior:'smooth'}),60); }, hfile(){ openSheet({type:'hfile',stage:'pick',off:{},span:90},!!sheet); }, hpick(){ $('phonefile').click(); }, hspan(d){ sheet.span = +d.v; drawSheet(true); }, hkind(d){ sheet.off[d.k] = !sheet.off[d.k]; drawSheet(true); },
  /* Saved in one go, or not at all: if the phone has no room, the diary goes back to exactly what it was. */
  hbring(){ const x = sheet, id = PROFILES.cur, was = JSON.stringify(STATE), cut = addDays(today(),1-x.span), have = new Set(STATE.metrics.map(m=> m.k+m.date)), days = new Set(), on = k=> x.off[k] ? [] : Object.entries(x.r.days[k]||{}).filter(([d])=> d >= cut && d <= today()).sort(), at = d=>{ days.add(d); return d; };
    const follow = followSuggested(), top = new Map(STATE.metrics.filter(m=> m.k === 'steps' || m.k === 'dist').map(m=> [m.k+m.date,m]));
    Object.keys(PHONE_KINDS).forEach(k=> on(k).forEach(([d,v])=>{
      if(k === 'active'){ day(at(d)).active = Math.max(v,day(d).active||0); }
      else if(k === 'weight'){ if(!STATE.weightLog.some(w=> w.date === d)) setWeight(at(d),v); }
      else if(k === 'bp'){ if(!STATE.tests.some(t=> t.k === 'bp' && t.date === d)) putTest({k:'bp',v:v[0],v2:v[1],unit:'mmHg',lo:null,hi:null,date:at(d)}); }
      else { const old = top.get(k+d); if(old) old.v = Math.max(old.v,v); else if(!have.has(k+d)) STATE.metrics.push({k,date:d,v}); at(d); } }));
    follow(); STATE = sanitize(JSON.parse(JSON.stringify(STATE))); try{ localStorage.setItem(slot(id),JSON.stringify(STATE)); }catch(e){ STATE = sanitize(JSON.parse(was)); save(); toast('There isn’t room for that much. Choose a shorter time.'); drawSheet(true); return; }
    closeSheet(true); render(); toast(`${days.size} ${days.size === 1 ? 'day' : 'days'} added`,()=>{ if(PROFILES.cur !== id) return; STATE = sanitize(JSON.parse(was)); save(); render(); }); },
  watch(){ STATE.goals.watch = !STATE.goals.watch; save(); if(sheet && sheet.type === 'health'){ const v = $('hval').value; sheet.setup = true; drawSheet(); $('hval').value = v; } render(); },
  htick(d){ const x = sheet.got[+d.i]; x.on = !x.on; drawSheet(); },
  hsaveall(){ const was = JSON.stringify(STATE), id = PROFILES.cur, n = sheet.got.filter(x=> x.on); n.forEach(x=>{ if(x.k === 'active') day(date).active = x.v; else if(x.k === 'weight') weighIn(date,x.v); else if(x.k === 'bp') putTest({k:'bp',v:x.v,v2:x.v2,unit:'mmHg',lo:null,hi:null,date}); else { STATE.metrics = STATE.metrics.filter(m=> !(m.k === x.k && m.date === date)); STATE.metrics.push({k:x.k,date,v:x.v}); } }); save(); closeSheet(true); toast(`${n.length} number${n.length === 1 ? '' : 's'} added from Health`,()=>{ if(PROFILES.cur !== id) return; STATE = sanitize(JSON.parse(was)); save(); render(); }); },
  fast(){ const f = STATE.fast; openSheet({type:'fast',v:f && !day(date).fasted && date === today() ? Math.min(72,Math.max(0,Math.round((Date.now()-f.start)/6e4)/60)) : undefined}); }, fastset(d){ sheet.v = +d.v; $('fh').value = d.v; $('fm').value = ''; document.querySelectorAll('[data-act=fastset]').forEach(b=> b.setAttribute('aria-pressed',b.dataset.v === d.v)); }, fastdrop(){ const x = day(date), was = x.fasted; delete x.fasted; save(); closeSheet(true); toast('Removed',()=>{ x.fasted = was; save(); render(); }); },
  metrics(){ openSheet({type:'metrics'}); }, metric(d){ openSheet({type:'metric',k:d.k},true); }, delmetric(d){ const was = STATE.metrics; STATE.metrics = was.filter(m=> !(m.k === d.k && m.date === d.d)); reform(); toast('Deleted',()=>{ STATE.metrics = was; save(); if(sheet) drawSheet(); else render(); }); },
  jump(d){ const e = $(d.to); if(e) window.scrollTo({top:e.getBoundingClientRect().top+window.scrollY-($('view').querySelector('.bar')||{offsetHeight:70}).offsetHeight-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); },
  trenddays(d){ trendDays = +d.v; redrawAll(); },
  quick15(d){ const f = progForm(d.k); f.when = 'this'; const w = progWeekOf(progFrom(f),0), x = w[WEEKORDER.find(i=> w[i])]; day(date).session = {rid:'quick',name:x.name,kg:bodyKg(),ex:x.ex.map(e=>({...e,done:Array(e.sets).fill(false),log:Array(e.sets).fill(null)}))}; save(); afterFirstLog(); render(); window.scrollTo(0,0); },
  sstart(d){ const x = routine(d.id); if(date > today()) return; startWorkout(x.name,x.ex,x.id); openSet(0,0); },
  set(d){ openSet(+d.i,+d.j); }, exnext(d){ const e = day(date).session.ex[+d.i], j = e.done.indexOf(false); openSet(+d.i,j < 0 ? e.sets-1 : j); },
  exall(d){ const e = day(date).session.ex[+d.i], j = e.done.indexOf(false); if(j >= 0){ openSet(+d.i,j); return; } const was = [e.done,e.log]; e.done = e.done.map(()=> false); e.log = e.log.map(()=> null); save(); render(); toast(`${e.name} cleared`,()=>{ [e.done,e.log] = was; save(); render(); }); },
  nudge(d){ const v = Math.max(0,Math.round(((parseFloat($(d.for).value)||0)+(+d.n))*100)/100); sheet[d.for] = v; $(d.for).value = v; platesNow(); },
  rpe(d,el){ sheet.rpe = +d.v; el.parentNode.querySelectorAll('button').forEach(b=> b.setAttribute('aria-pressed',b === el)); $('rpe-t').textContent = rpeText(sheet.rpe,day(date).session.ex[sheet.i].kind === 'cardio'); },
  setsave(){ const s = sheet, e = day(date).session.ex[s.i], c = e.kind === 'cardio'; if(c ? !(s.min > 0) : !(s.reps > 0)){ toast(c ? 'Enter the minutes' : holds(e.name) ? 'Enter the seconds' : 'Enter the reps'); return; } if(!s.rpe){ toast('Choose how hard it was, 1 to 10'); return; }
    e.log[s.j] = c ? {kg:null,reps:null,rpe:s.rpe,min:Math.min(600,s.min)} : {kg:s.kg > 0 ? Math.min(1000,readW(s.kg)) : null,reps:clamp(Math.round(s.reps),1,500),rpe:s.rpe,min:null}; const was = c ? null : bestBefore(e.name); e.done[s.j] = true; save(); const mate = partner(day(date).session.ex,s.i), m = mate >= 0 ? day(date).session.ex[mate] : null, mj = m ? m.done.indexOf(false) : -1; if(mj >= 0 && mj <= s.j){ openSet(mate,mj); toast(`Straight to ${m.name}, no rest`); } else { if(!c) restStart(e.kind); if(m && mj >= 0 && e.ss){ openSet(mate,mj); } else ACT.setgo(); } if(was){ const l = e.log[s.j], v = was.weighted ? oneRep(l.kg && r1(showW(l.kg)),l.reps,bodyPart(e.name,showW(day(date).session.kg))) : l.kg ? null : l.reps; if(v && v > was.v+(was.weighted ? .4 : 0)) toast(`New best on ${e.name}: ${was.weighted ? `about ${r1(v)} ${wUnit()} for one rep` : `${v} reps`}`); } },
  setskip(){ const s = sheet, e = day(date).session.ex[s.i]; e.log[s.j] = null; e.done[s.j] = !e.done[s.j]; save(); if(e.done[s.j]){ restStart(e.kind); ACT.setgo(); } else closeSheet(true); },
  setgo(){ const s = sheet, e = day(date).session.ex[s.i], j = e.done.indexOf(false); if(j < 0){ closeSheet(true); toast(`${e.name} done, ${nf(exKcal(e,day(date).session.kg))} kcal`); } else openSet(s.i,j); },
  sedit(){ const s = day(date).session, sets = e=> e.done.map((z,j)=> z ? j : -1).filter(j=> j >= 0).map(j=>{ const l = (e.log||[])[j]||{}; return {kg:l.kg ? r1(showW(l.kg)) : null,reps:l.reps||null,min:l.min||(e.kind === 'cardio' ? e.min : null),rpe:l.rpe||null}; }); openSheet({type:'sedit',name:s.name,ex:s.ex.map(e=>({...e,l:sets(e),undone:e.done.filter(z=> !z).length})).filter(e=> e.l.length),later:s.ex.filter(e=> !e.done.some(Boolean))}); },
  sedel(d){ const s = sheet, [x] = s.ex.splice(+d.i,1); drawSheet(); toast(`${x.name} removed`,()=>{ if(sheet === s){ s.ex.splice(+d.i,0,x); drawSheet(); } }); }, sedset(d){ const e = sheet.ex[+d.i]; e.l.splice(+d.j,1); if(!e.l.length) sheet.ex.splice(+d.i,1); drawSheet(); }, sedplus(d){ const e = sheet.ex[+d.i]; if(e.l.length < 20) e.l.push({...(e.l[e.l.length-1]||{kg:null,reps:null,min:null,rpe:null})}); drawSheet(); },
  sedsave(){ const s = sheet, dd = day(date), was = dd.session, num = (v,b)=> v > 0 ? Math.min(b,+v) : null, made = s.ex.filter(e=> e.l.length).map(e=>{ const {l,undone,...x} = e, log = l.map(z=>{ const o = {kg:e.kind === 'cardio' || !(z.kg > 0) ? null : num(readW(+z.kg),1000),reps:num(Math.round(z.reps||0),500),rpe:z.rpe||null,min:e.kind === 'cardio' ? num(Math.round(z.min||0),600) : null}; return o.reps || o.min || o.kg ? o : null; }), more = Math.max(0,Math.min(undone||0,20-log.length)); return {...x,sets:log.length+more,done:[...log.map(()=> true),...Array(more).fill(false)],log:[...log,...Array(more).fill(null)]}; }), ex = [...made,...s.later];
    if(!made.length){ ACT.sdrop(); return; } dd.session = {...was,name:s.name.trim().slice(0,60)||was.name,ex}; save(); closeSheet(true); render(); toast('Workout changed',()=>{ dd.session = was; save(); render(); }); },
  wedit(d){ openSheet({type:'wedit',i:+d.i}); },
  sfill(d){ const i = $('sown'); i.value = d.n+' 3 x 10'; i.focus({preventScroll:true}); },
  sreset(){ ACT.restend(); const s = day(date).session, was = s.ex.map(e=> [e.done,e.log]); s.ex.forEach(e=>{ e.done = e.done.map(()=> false); e.log = e.log.map(()=> null); }); save(); render(); toast('Workout reset',()=>{ s.ex.forEach((e,i)=>{ [e.done,e.log] = was[i]; }); save(); render(); }); },
  schange(){ openSheet({type:'schange'}); }, sown(){ openSheet({type:'sown'}); }, exedit(d){ openSheet({type:'exedit',i:+d.i}); },
  exdrop(){ const dd = day(date), s = dd.session, was = s.ex, i = sheet.i, x = was[i]; if(was.length < 2){ ACT.sdrop(); return; } s.ex = was.map((e,j)=> j === i+1 && e.ss && !x.ss ? {...e,ss:false} : e).filter((e,j)=> j !== i); save(); closeSheet(true); render(); toast(`${x.name} removed`,()=>{ s.ex = was; save(); render(); }); }, sfinish(){ const s = day(date).session; if(!doneSets(s)){ toast('Tick the sets you did first'); return; } ACT.restend(); s.fin = true; save(); render(); window.scrollTo(0,0); toast('Well done. Workout saved.',()=>{ delete s.fin; save(); render(); }); }, scontinue(){ delete day(date).session.fin; save(); render(); },
  sadd(){ openSheet({type:'sadd'}); }, sswap(d){ const x = d.id ? routine(d.id) : null, f = d.k && progForm(d.k); let n = x; if(f){ f.when = 'this'; const w = progWeekOf(progFrom(f),0); n = w[WEEKORDER.find(i=> w[i])]; } if(n) startWorkout(n.name,n.ex,x ? x.id : 'quick'); },
  sdrop(){ ACT.restend(); const dd = day(date), s = dd.session; delete dd.session; save(); closeSheet(true); render(); toast(`${s.name} removed`,()=>{ dd.session = s; save(); render(); }); },
  lift(d){ openSheet({type:'lift',name:d.name},!!sheet); }, planview(d){ openSheet({type:'planview',id:d.id},!!sheet); },
  planuse(){ wTab = 'mine'; const p = PLANS.find(x=> x.id === sheet.id), was = [STATE.routines,STATE.week,STATE.prog], ids = {}; if(!p.solo) STATE.prog = null; STATE.routines = STATE.routines.slice(); Object.keys(p.r).forEach(k=>{ const [name,text] = p.r[k], ex = parseRoutine(text), same = x=> routineText(x.ex).replace(/\babs\b/gi,'ab').toLowerCase(), old = STATE.routines.find(x=> (p.solo || x.name === name) && same(x) === same({ex})); ids[k] = old ? old.id : 'routine-'+uid()+k.toLowerCase(); if(!old) STATE.routines.push({id:ids[k],name:p.solo && STATE.routines.some(x=> x.name === name) ? name+' (Sanju)' : name,ex}); });
    if(!p.solo) STATE.week = Object.fromEntries([0,1,2,3,4,5,6].map(d=> [d,p.days[d] ? ids[p.days[d]] : 'rest'])); save(); closeSheet(true); toast(p.solo ? 'Added to your workouts' : 'Plan added to your week',()=>{ [STATE.routines,STATE.week,STATE.prog] = was; save(); render(); }); },
  restby(d){ if(!rest) return; const n = clamp(STATE.rest[rest.kind]+(+d.n),15,600), by = n-STATE.rest[rest.kind]; STATE.rest[rest.kind] = n; rest.end += by*1000; save(); if(restLeft() <= 0) ACT.restend(); else restDraw(); }, restend(){ rest = null; document.querySelectorAll('[data-rest]').forEach(e=> e.remove()); },
  mic(d){ const m = mic, on = m && m.id === d.for; micStop(); if(!on) micStart(d.for); else saidEnough(m); }, voice(d){ micStop(); STATE.goals.voice = d.v; save(); drawSheet(); },
  lang(d){ if(STATE.goals.lang === d.v) return; STATE.goals.lang = d.v; if(d.v === 'hi') STATE.goals.voice = 'hi'; save(); location.reload(); },
  speak(){ openSheet({type:'speak',text:'',items:[],unknown:[],meal:slotNow()}); }, saydel(d){ sheet.items.splice(+d.i,1); drawSheet(); }, sayqty(d){ const i = sheet.items[+d.i]; if(i.min){ i.min += +d.n; i.guess = false; if(i.min <= 0) sheet.items.splice(+d.i,1); else i.min = Math.min(600,i.min); drawSheet(); return; } const q = i.q+(+d.n); if(q <= 0) sheet.items.splice(+d.i,1); else i.q = Math.min(20,q); drawSheet(); },
  repeat(){ openSheet({type:'repeat'}); }, explain(d){ openSheet({type:'explain',k:d.k === 'protein' ? 'protein' : 'calories'},!!sheet); }, explained(d){ STATE.seen['fw'+d.k] = true; save(); closeSheet(); if(!sheet) render(); }, fwoff(){ STATE.seen.fwoff = true; save(); render(); toast('Hidden',()=>{ STATE.seen.fwoff = false; save(); render(); }); },
  repday(d){ const k = date, dd = day(k), added = []; STATE.mealSlots.forEach(m=> cleanItems((STATE.diary[d.d]||{})[m.id]).forEach(e=>{ dd[m.id].push(e); added.push([m.id,e]); })); save(); closeSheet(true); render(); toast(`${added.length} food${added.length > 1 ? 's' : ''} added`,()=>{ added.forEach(([m,e])=>{ dd[m] = dd[m].filter(z=> z !== e); }); save(); render(); }); },
  usual(d){ const u = usualMeal(d.meal); if(!u) return; const l = day(date)[d.meal]; u.l.forEach(e=> l.push(e)); save(); render(); toast(`${u.l.length} food${u.l.length > 1 ? 's' : ''} added`,()=>{ u.l.forEach(e=> l.splice(l.indexOf(e),1)); save(); render(); }); },
  credits(){ openSheet({type:'credits'}); },
  mine(d){ openSheet({type:'mine',k:d.k}); }, kitchen(){ kitQ = ''; openSheet({type:'kitchen'}); }, rxkind(d){ rxKind = rxKind === d.v ? '' : d.v; redrawList(); }, rxopen(d){ openSheet({type:'rx',id:d.id,n:2},!!sheet); }, rxserve(d){ sheet.n = +d.v; drawSheet(); },
  sayfind(d){ const s = sheet, m = s.missed[+d.i], f = newFilter(); f.q = m.w; openSheet({type:'add',meal:s.meal,f,added:[],focus:true,sayFor:{s,miss:m}},true); },
  saypick(d){ const s = sheet; openSheet({type:'add',meal:s.meal,f:newFilter(),added:[],focus:true,sayFor:{s,i:+d.i}},true); },
  saysave(){ micStop(); if(sheet && sheet.type === 'speak' && !sheet.done && (sheet.items.length || (sheet.missed||[]).length)) sayAdd(sheet); },
  sayamt(d){ const r = sheet.done.rows[+d.i], n = r.q+(+d.n); if(n > 0) r.set(Math.min(20,n)); else r.undo(); save(); drawSheet(); }, sayout1(d){ sheet.done.rows[+d.i].undo(); save(); drawSheet(); }, sayundo(){ const d = sheet.done; d.off = true; d.wait = 0; d.asked = []; d.rows.forEach(r=> r.undo()); save(); sheet = {type:'speak',text:'',items:[],unknown:[],missed:[],meal:sheet.meal}; drawSheet(true); toast('Taken out'); },
  saymore(){ sheet = {type:'speak',text:'',items:[],unknown:[],missed:[],meal:sheet.meal}; drawSheet(true); micStart('saybox'); }, sayseek(d){ const f = newFilter(); f.q = sheet.done.miss[+d.i].w; openSheet({type:'add',meal:sheet.meal,f,added:[],focus:true},true); },
  easy(){ const was = coach && coach.said; coach = null; openSheet({type:'easy',...(was||{pain:'',like:'',place:'home',level:0})}); }, 'easy-place'(d){ sheet.place = d.v; drawSheet(); }, 'easy-level'(d){ sheet.level = +d.v; drawSheet(); },
  easygo(){ micStop(); const s = sheet; if(!STATE.life.diet){ toast('Choose what you eat'); return; } if(!hear(s.like||'').items.length){ toast('Name a few foods you like first'); return; } coach = easyPlan(s); coach.said = {pain:s.pain,like:s.like,place:s.place,level:s.level,can:s.can,mins:s.mins,floor:s.floor,band:s.band,cansay:s.cansay}; openSheet({type:'coach'}); },
  progopen(d){ openSheet(progForm(d.k),!!sheet); }, ptick(d){ const t = sheet.o.t, i = t.indexOf(d.k); if(i < 0) t.push(d.k); else t.splice(i,1); drawSheet(); }, pwhen(d){ sheet.when = d.v; drawSheet(); },
  popt(d){ sheet.o[d.k] = d.v; if(d.k === 'area') sheet.clear = false; drawSheet(); }, plancat(d){ const e = document.querySelector(`#view [data-cat="${d.v}"]`); jumping = Date.now(); window.scrollTo({top:scrollY+e.getBoundingClientRect().top-planTop()-2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); lightCat(d.v); },
  'popt-pace'(d){ sheet.o.pace = +d.v; drawSheet(); }, 'popt-place'(d){ sheet.o.place = d.v; drawSheet(); }, 'popt-level'(d){ sheet.o.level = +d.v; drawSheet(); }, 'popt-days'(d){ sheet.o.days = +d.v; drawSheet(); },
  progweeks(){ openSheet({type:'progall',p:progFrom(sheet)},true); }, progsee(){ openSheet({type:'progall',p:STATE.prog}); },
  progstart(){ const p = progFrom(sheet), was = STATE.prog; if(!p) return; STATE.prog = p; save(); closeSheet(true); go('workout'); wTab = 'mine'; render(); window.scrollTo(0,0); toast(p.start > today() ? `Starts on ${shortDate(p.start)}` : 'Program started',()=>{ STATE.prog = was; save(); render(); }); },
  feel(d){ const p = STATE.prog; p.fb = {...(p.fb||{}),[d.w]:d.v}; save(); render(); },
  pcan(d){ const c = sheet.o ? sheet.o.can : sheet.can, i = c.indexOf(d.k); if(i < 0) c.push(d.k); else c.splice(i,1); drawSheet(); }, 'popt-mins'(d){ sheet.o.mins = +d.v; drawSheet(); }, 'popt-floor'(d){ sheet.o.floor = d.v; drawSheet(); }, 'popt-band'(d){ sheet.o.band = d.v; drawSheet(); }, 'easy-mins'(d){ sheet.mins = +d.v; drawSheet(); }, 'easy-band'(d){ sheet.band = d.v; drawSheet(); }, 'easy-floor'(d){ sheet.floor = d.v; drawSheet(); }, pclear(){ sheet.clear = !sheet.clear; drawSheet(); },
  progrepeat(){ const p = STATE.prog, was = p.rep, n = nextMonday(), on = (was||[]).includes(n); p.rep = on ? was.filter(x=> x !== n) : (was||[]).concat(n); save(); render(); toast(on ? 'Next week moves on as planned' : 'This week repeats from Monday',()=>{ p.rep = was; if(!was) delete p.rep; save(); render(); }); },
  progstop(){ const was = STATE.prog; STATE.prog = null; save(); render(); toast('Program stopped',()=>{ STATE.prog = was; save(); render(); }); },
  routine(d){ if(/^prog:/.test(d.id||'')){ openSheet({type:'progday',d:d.id.slice(5)}); return; } const x = d.id && routine(d.id), w = !x && rtDraft; if(w) rtDraft = null; openSheet({type:'routine',id:x ? x.id : '',name:x ? x.name : w ? w.name : '',text:x ? routineText(x.ex) : w ? w.text : ''}); },
  rtsave(){ const s = sheet, name = s.name.trim(), ex = parseRoutine(s.text); if(!name){ toast('Give the workout a name'); $('rtname').focus(); return; } if(!ex.length){ toast('Add at least one exercise'); $('rttext').focus(); return; } const x = s.id && routine(s.id); if(x){ x.name = name; x.ex = ex; } else STATE.routines.push({id:'routine-'+uid(),name,ex}); s.saved = true; save(); closeSheet(true); toast('Workout saved'); },
  rtdel(){ const x = routine(sheet.id), i = STATE.routines.indexOf(x), wk = {...STATE.week}; STATE.routines.splice(i,1); Object.keys(STATE.week).forEach(k=>{ if(STATE.week[k] === x.id) delete STATE.week[k]; }); save(); closeSheet(true); toast(`${x.name} deleted`,()=>{ STATE.routines.splice(i,0,x); STATE.week = wk; save(); render(); }); },
  meal(d){ openSheet({type:'meal',id:d.meal}); }, mealname(d){ STATE.mealSlots.find(m=> m.id === d.id).name = d.v; save(); $('mname').value = d.v; document.querySelectorAll('[data-act=mealname]').forEach(b=> b.setAttribute('aria-pressed',b.dataset.v === d.v)); if(!sheet.fresh) $('sheet-title').textContent = d.v; }, slotnew(){ const m = {id:'meal-'+uid(),name:nextMeal(),emoji:''}; STATE.mealSlots.push(m); save(); openSheet({type:'meal',id:m.id,fresh:true}); },
  slotkeep(){ const m = STATE.mealSlots.find(x=> x.id === sheet.id); sheet.kept = true; placeMeal(m); save(); closeSheet(true); toast(`${m.name} added`); },
  savemeal(){ // a saved meal inside another one is unpacked, so meals never nest
    const items = day(date)[sheet.id].flatMap(e=>{ if(e.ref.type !== 'meal') return [{ref:{...e.ref},qty:e.qty}]; const m = STATE.customMeals.find(x=> x.id === e.ref.id); return m ? m.items.map(i=>({ref:{...i.ref},qty:i.qty*e.qty/(m.serves||1)})) : []; }); openSheet({type:'savemeal',items},true); },
  copymeal(){ const id = sheet.id, a = cleanItems(STATE.diary[addDays(date,-1)][id]), l = day(date)[id]; l.push(...a); save(); closeSheet(true); toast('Copied',()=>{ a.forEach(e=> l.splice(l.indexOf(e),1)); save(); render(); }); },
  accent(d){ STATE.goals.accent = d.v; STATE.seen.tone = true; applyTheme(); reform(); }, update(d,el){ update(el); },
  async keypaste(){ let t = ''; try{ t = await navigator.clipboard.readText(); }catch(e){ toast('Paste wasn’t allowed. Press and hold in the box, then tap Paste.'); $('aikeyin').focus(); return; } t = t.trim(); if(!t){ toast('Nothing is copied yet. Copy the key on Google’s page first.'); return; } $('aikeyin').value = t; SUBMIT['f-aikey'](new FormData($('f-aikey'))); },
  aikey(){ dropAsk(); openSheet({type:'aikey'},!!sheet && ['report','coach'].includes(sheet.type)); }, aiforget(){ setAiKey(''); closeSheet(); toast('Key removed'); },
  ai(){ const q = (sheet && sheet.type === 'online' ? sheet.q : filterNow().q).trim().slice(0,120); if(!aiKey()){ openSheet({type:'aikey',q},!!sheet); return; } openSheet({type:'ai',q,state:'load'},!!sheet); runAi(); }, airetry(){ runAi(); }, aimanual(){ openSheet({type:'newfood',name:sheet.q},true); },
  aicopy(){ const t = aiPrompt(sheet.q); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=> toast('Copied. Paste it into any AI app.'),()=> toast('Copying wasn’t allowed')); },
  aisave(){ const f = sheet.food; delete f.doubt; STATE.customFoods.push(f); if(sheet.code) STATE.barcodeMap[sheet.code] = {type:'custom',id:f.id}; save(); const ref = {type:'custom',id:f.id}, from = stack.find(x=> x.type === 'add');
    if(from && !from.link && !from.recipe && !stack.some(z=> z.sayFor || z.pickFor)){ const m = from.meal, k = date, added = addEntry(ref,1,m); from.added.push(...added); while(stack[stack.length-1] !== from) stack.pop(); from.f.q = ''; closeSheet(); toast(`${f.name} added to ${slotName(m)}`,()=>{ day(k)[m] = day(k)[m].filter(e=> !added.includes(e)); from.added = from.added.filter(e=> !added.includes(e)); save(); if(sheet) drawSheet(true); else render(); }); return; }
    sheet = foodSheet(ref,{meal:prevMeal(),from}); drawSheet(true); toast('Saved to My foods'); },
  aiedit(){ const f = sheet.food; openSheet({type:'newfood',draft:f,code:sheet.code},true); },
  water(d){ const w = day(date); w.water = Math.max(0,w.water+(+d.n)); save(); buzz(); drawWater(+d.n); },
  /* The panel stays open, so several glasses can be added, and the last one taken back. */
  wfill(d,el){ const i = $('wml'); i.value = d.n; document.querySelectorAll('#f-water [data-act=wfill]').forEach(x=> x.setAttribute('aria-pressed',x === el)); i.focus({preventScroll:true}); },
  wadd(d){ const n = +d.n; day(date).water += n; (sheet.adds||(sheet.adds = [])).push(n); save(); buzz(); if(d.typed){ $('wml').value = ''; document.querySelectorAll('#f-water [aria-pressed=true]').forEach(x=> x.setAttribute('aria-pressed',false)); } ACT.wshow(); },
  wundo(){ const n = (sheet.adds||[]).pop(); if(!n) return; const w = day(date); w.water = Math.max(0,w.water-n); save(); ACT.wshow(); },
  wshow(){ const last = sheet.adds.slice(-1)[0], u = $('wundo'); $('wnow').innerHTML = waterSoFar(); u.hidden = !last; u.textContent = last ? `Undo ${nf(last)} ml` : ''; render(); },
  workout(){ openSheet({type:'workout',mi:1,min:30,kcal:moveNow(1,30)}); }, delworkout(d){ const l = day(date).workouts, [w] = l.splice(+d.i,1); save(); render(); toast('Removed',()=>{ l.splice(+d.i,0,w); save(); render(); }); },
  weigh(){ openSheet({type:'weigh'},!!sheet); }, delweight(d){ const w = STATE.weightLog.find(x=> x.date === d.d); STATE.weightLog = STATE.weightLog.filter(x=> x !== w); save(); redrawAll(); toast('Weigh-in deleted',()=>{ STATE.weightLog.push(w); save(); redrawAll(); }); },
  pick(d){ chartPick = chartPick && chartPick.c === d.c && chartPick.i === +d.i ? null : {c:d.c,i:+d.i}; redrawAll(); },
  pickw(d,el,ev){ const log = weights().slice(-60), r = el.getBoundingClientRect(), f = clamp((ev.clientX-r.left)/r.width*330-6,0,280)/280, t0 = +dateOf(log[0].date), t1 = +dateOf(log[log.length-1].date); let best = 0; log.forEach((w,i)=>{ if(Math.abs((dateOf(w.date)-t0)/(t1-t0)-f) < Math.abs((dateOf(log[best].date)-t0)/(t1-t0)-f)) best = i; }); chartPick = {c:'kg',i:best}; render(); },
  slots(){ openSheet({type:'slots'}); },
  slotadd(){ STATE.mealSlots.push({id:'meal-'+uid(),name:nextMeal(),emoji:''}); reform(); },
  slotdel(d){ const m = STATE.mealSlots[+d.i], used = Object.values(STATE.diary).reduce((n,x)=> n+(x[m.id] ? x[m.id].length : 0),0); const run = ()=>{ STATE.mealSlots = STATE.mealSlots.filter(x=> x !== m); Object.values(STATE.diary).forEach(x=>{ delete x[m.id]; }); save(); };
    const back = sheet.type === 'meal';
    if(used) confirmDo(`Delete ${m.name}?`,`This also deletes the ${used} food${used > 1 ? 's' : ''} logged under it.`,'Delete',()=>{ run(); if(back){ stack = []; closeSheet(true); } }); else { run(); if(back) closeSheet(true); else drawSheet(); } },
  yes(){ const fn = sheet.fn; closeSheet(); fn(); if(sheet) drawSheet(); else render(); },
  newfood(){ const f = filterNow(); openSheet({type:'newfood',name:f.q},!!sheet); }, newrecipe(){ const w = rxDraft; rxDraft = null; openSheet(w||{type:'recipe',name:'',serves:1,items:[]},!!sheet); },
  editmine(){ const r = sheet.ref; if(r.type === 'custom') openSheet({type:'newfood',food:STATE.customFoods.find(f=> f.id === r.id),within:!!sheet.pickFor},!!sheet.pickFor); else { const m = STATE.customMeals.find(x=> x.id === r.id); openSheet({type:'recipe',id:m.id,name:m.name,serves:m.serves||1,split:splits(m),items:m.items.map(i=>({...i}))}); } },
  swap(d){ const s = sheet; sheet = foodSheet({type:'db',id:d.id},{meal:s.meal,from:s.from,edit:s.edit}); drawSheet(true); },
  forget(d){ const list = d.t === 'meal' ? STATE.customMeals : STATE.customFoods, x = list.find(f=> f.id === d.id); if(!x) return; x.gone = true; save(); if(sheet && sheet.type === 'food') closeSheet(!stack.some(z=> z.type === 'mine')); else redrawList();
    toast(`${x.name} deleted. Days you logged it stay the same.`,()=>{ delete x.gone; save(); redrawList(); }); },
  fav(d,el){ const ref = {type:d.t,id:d.id}, on = !isFav(ref); if(on) STATE.favs.push(keep(ref)); else STATE.favs = STATE.favs.filter(x=> !sameRef(x,ref)); save(); el.setAttribute('aria-pressed',on); toast(on ? 'Added to favourites' : 'Removed from favourites'); if(sheet && sheet.type === 'mine') drawSheet(); },
  lock(d){ const k = d.k, on = !STATE.locks.includes(k); STATE.locks = on ? STATE.locks.concat(k) : STATE.locks.filter(x=> x !== k); save(); render(); },
  conds(){ openSheet({type:'conds',q:''}); },
  cond(d,el){ const on = !STATE.conds.includes(d.c); STATE.conds = CONDITIONS.map(c=> c[0]).filter(c=> c === d.c ? on : STATE.conds.includes(c)); if(!on) STATE.condNo = STATE.condNo.filter(c=> c !== d.c); save(); el.setAttribute('aria-pressed',on); },
  condon(d){ STATE.conds = CONDITIONS.map(c=> c[0]).filter(c=> c === d.c || STATE.conds.includes(c)); save(); render(); toast(`${COND[d.c][1]} is on. Foods are checked for it.`,()=>{ STATE.conds = STATE.conds.filter(c=> c !== d.c); save(); render(); }); }, condno(d){ STATE.condNo.push(d.c); save(); render(); toast('Won’t ask again',()=>{ STATE.condNo = STATE.condNo.filter(c=> c !== d.c); save(); render(); }); },
  condtext(){ const q = sheet.q.trim().slice(0,80); if(q && STATE.condText.length < 10 && !STATE.condText.some(c=> c.toLowerCase() === q.toLowerCase())) STATE.condText.push(q); sheet.q = ''; reform(); if(q) ACT.condai({i:STATE.condText.findIndex(c=> c.toLowerCase() === q.toLowerCase())}); }, condrm(d){ const q = STATE.condText.splice(+d.i,1)[0]; STATE.condAi = Object.fromEntries(Object.entries(STATE.condAi).filter(([k])=> k !== condKey(q||''))); reform(); },
  testadd(d){ const k = d.k||'', last = k && testsOf(k === 'x' ? 'x:'+d.name.toLowerCase() : k).pop(); openSheet({type:'test',k,name:k === 'x' ? d.name : '',unit:last ? last.unit : k && k !== 'x' ? unitsOf(TEST[k])[0] : '',lo:last ? last.lo : null,hi:last ? last.hi : null,v:null,v2:null,date:today()},!!sheet); },
  testsave(){ const s = sheet, bad = badResult(s); if(bad){ toast(bad); return; } if(s.rep != null){ const r = draft && draft.rows[s.rep]; if(!r){ closeSheet(true); return; } Object.assign(r,repResult(s),{name:TEST[s.k] ? TEST[s.k].n : tidy(s.name,60),raw:num2(s.v),ok:true,note:''}); closeSheet(); return; }
    if(!DATE_RE.test(s.date) || s.date > today()){ toast('Check the date'); return; } const p = putTest(s); save(); stack = []; sheet = {type:'testinfo',id:testKey(p)}; drawSheet(true); },
  coach(){ if(!coach) coach = {stage:'form',msg:''}; if(coach.stage === 'form') coach.ctx = null; openSheet({type:'coach'}); }, coachgo(){ if(!navigator.onLine){ toast('You’re offline. Connect to the internet first.'); return; } if(!STATE.life.diet){ toast('Choose what you eat'); return; } coach.ctx = null; coach.r = null; runCoach(); },
  coachpaste(){ if(!STATE.life.diet){ toast('Choose what you eat'); return; } coach.ctx = null; coach.r = null; runCoach(true); }, coachback(){ coach.stage = coach.r ? 'review' : 'form'; coach.msg = ''; drawSheet(true); },
  coachcopy(){ (navigator.clipboard ? navigator.clipboard.writeText(coach.prompt) : Promise.reject()).then(()=> toast('Copied. Paste it into ChatGPT or Claude.'),()=> toast('Copying wasn’t allowed')); },
  coachchange(){ if(!(coach.change||'').trim()){ toast('Say what you’d like changed'); return; } runCoach(minor() || !aiKey()); }, coachtab(d){ coach.tab = d.v; drawSheet(); $('sheet').querySelector('.body').scrollTop = 0; }, coachday(d){ coach.day = +d.i; drawSheet(); }, coachincl(d){ coach[d.k] = !coach[d.k]; drawSheet(); },
  coachqty(d){ const m = coach.r.days[coach.day].meals[+d.m], i = m.items[+d.i], q = i.q+(+d.n); if(q > 8) return; if(q > i.q && LEVELS[levelOf(i.f.ref,q)] >= LEVELS.limit){ toast('More than this would break your food rules'); return; } if(q <= 0) m.items.splice(+d.i,1); else i.q = q; coach.r.days[coach.day].meals = coach.r.days[coach.day].meals.filter(z=> z.items.length); if(!coach.r.days[coach.day].meals.length){ coach.r.days.splice(coach.day,1); coach.day = 0; if(!coach.r.days.length){ coach.food = false; coach.tab = coach.r.work.length ? 'work' : 'tips'; } } drawSheet(); },
  coachdrop(){ const was = coach; coach = null; closeSheet(true); toast('Plan thrown away',()=>{ coach = was; render(); }); },
  coachsave(){ const c = coach, r = c.r, was = [STATE.customMeals,STATE.routines,STATE.week,STATE.plan,STATE.prog,STATE.conds,{...STATE.goals},{...STATE.profile}], old = STATE.plan||{meals:[],routines:[]}, plan = {date:today(),advice:r.advice,ask:r.ask,meals:old.meals,routines:old.routines};
    if(c.food){ const gone = new Set(old.meals.flat()); STATE.customMeals = STATE.customMeals.map(m=> gone.has(m.id) ? {...m,gone:true} : m); plan.meals = r.days.map((d,i)=> d.meals.map(m=>{ const id = 'meal-'+uid(); STATE.customMeals.push({id,name:`Day ${i+1} ${m.meal}`.slice(0,80),serves:1,split:true,items:m.items.map(z=>({ref:keep({...z.f.ref}),qty:z.q}))}); return id; })); }
    if(c.local){ STATE.conds = c.local.conds; if(c.work) STATE.prog = c.local.prog; if(c.food){ STATE.profile.goalType = c.local.lose ? 'cut' : 'maintain'; if(c.local.lose) STATE.profile.weeklyRateKg = c.local.rate; applySuggested(c.local.goal); } }
    else if(c.work){ STATE.prog = null; STATE.routines = STATE.routines.filter(x=> !old.routines.includes(x.id)); plan.routines = []; STATE.week = {0:'rest',1:'rest',2:'rest',3:'rest',4:'rest',5:'rest',6:'rest'}; r.work.forEach(w=>{ const id = 'routine-'+uid(); STATE.routines.push({id,name:w.name,ex:w.ex}); STATE.week[w.d] = id; plan.routines.push(id); }); }
    STATE.plan = plan; coach = null; save(); closeSheet(true); go('health'); toast(STATE.goals.calorieGoal !== was[6].calorieGoal ? `Plan saved. Your target is now ${nf(STATE.goals.calorieGoal)} kcal` : 'Plan saved',()=>{ [STATE.customMeals,STATE.routines,STATE.week,STATE.plan,STATE.prog,STATE.conds,STATE.goals,STATE.profile] = was; coach = c; save(); render(); }); },
  planday(d){ const ms = STATE.plan.meals[+d.i].map(id=> STATE.customMeals.find(m=> m.id === id && !m.gone)).filter(Boolean), dd = day(date), added = []; if(!ms.length){ toast('Those meals were deleted'); return; } ms.forEach((m,i)=>{ const slot_ = STATE.mealSlots.find(z=> m.name.toLowerCase().endsWith(' '+z.name.toLowerCase())) || STATE.mealSlots[Math.min(i,STATE.mealSlots.length-1)]; unpack(m,1).forEach(e=>{ dd[slot_.id].push(e); added.push([slot_.id,e]); }); }); save(); go('today'); toast(`Day ${+d.i+1} added`,()=>{ added.forEach(([k,e])=>{ dd[k] = dd[k].filter(z=> z !== e); }); save(); render(); }); },
  lookfold(){ lookOpen = !lookOpen; render(); }, 'life-per'(d){ STATE.life.per = d.v; STATE.cycle.off = false; reform(); }, 'life-gym'(d){ STATE.life.gym = d.v; if(d.v === 'n' && STATE.life.place === 'gym') STATE.life.place = 'home'; reform(); }, 'life-exp'(d){ STATE.life.exp = d.v; reform(); },
  'life-diet'(d){ STATE.life.diet = d.v; browse = newFilter(); rxKind = ''; reform(); }, 'life-train'(d){ STATE.life.train = d.v; save(); drawSheet(); }, 'life-place'(d){ STATE.life.place = d.v; save(); drawSheet(); }, 'life-days'(d){ STATE.life.days = d.v; save(); drawSheet(); },
  report(){ openSheet({type:'report'}); }, reppick(){ $('repfile').click(); }, repcover(d){ covering = covering && covering.i === +d.i ? null : {i:+d.i}; drawSheet(); }, repundo(d){ draft.pages[+d.i].cover.pop(); drawSheet(); },
  repremove(d){ draft.pages.splice(+d.i,1); covering = null; if(!draft.pages.length) draft = null; drawSheet(); }, async repgroup(d){ const x = draft; covering = null; try{ await pdfPages(x,+d.n); }catch(e){ toast('Those pages couldn’t be opened'); } if(draft === x && sheet) drawSheet(); },
  repocr(){ covering = null; photosToText(); }, reppics(){ draft.pics = true; draft.stage = 'pick'; draft.msg = ''; drawSheet(true); }, repback(d){ draft.text = `${draft.text.trimEnd()}\n${draft.out.splice(+d.i,1)[0]}`; draft.found++; drawSheet(); },
  repread(){ covering = null; if(!navigator.onLine){ toast('You’re offline. Connect to the internet first.'); return; } runReport(); }, repview(){ openSheet({type:'repview'},true); },
  repcopy(){ (navigator.clipboard ? navigator.clipboard.writeText(draft && draft.stage === 'text' ? `${TEXT_PROMPT}\n\nREPORT TEXT\n"""\n${draft.text}\n"""` : REPORT_PROMPT) : Promise.reject()).then(()=> toast(draft && draft.stage === 'text' ? 'Copied. Paste it into ChatGPT or Claude.' : 'Copied. Paste it into ChatGPT or Claude with your report.'),()=> toast('Copying wasn’t allowed')); },
  repok(d){ const r = draft.rows[+d.i], bad = badResult(r); if(!r.ok && bad){ ACT.repedit(d); toast(bad); return; } r.ok = !r.ok; drawSheet(); },
  repedit(d){ const r = draft.rows[+d.i]; openSheet({type:'test',rep:+d.i,...repResult(r),printed:r.printed,raw:r.raw,unit0:r.unit},true); },
  repdrop(){ const was = draft; draft = covering = null; if(was && was.stage === 'check'){ closeSheet(true); toast('Reading thrown away',()=>{ draft = was; render(); }); } else drawSheet(true); },
  rplan(){ openSheet({type:'rplan'},!!sheet); }, rpconds(){ const l = offerConds(), was = STATE.conds; STATE.conds = CONDITIONS.map(c=> c[0]).filter(c=> l.includes(c) || was.includes(c)); save(); drawSheet(); toast('Food checks are on',()=>{ STATE.conds = was; reform(); }); },
  finddel(d){ const f = STATE.finds.find(z=> z.id === d.id); STATE.finds = STATE.finds.filter(z=> z !== f); reform(); toast('Result deleted',()=>{ STATE.finds.push(f); reform(); }); },
  rpshare(){ const {plan} = myReport(), out = [`Report findings, ${yearDate(today())}`]; ['doctor','retest','self'].forEach(s=>{ const l = plan.list.filter(f=> f.st === s); if(l.length) out.push('',FIND_TAG[s][0].toUpperCase(),...l.flatMap(f=> ['',f.t,...f.facts.map(z=> '  '+z),...f.do.map(z=> '- '+z),'Doctor: '+f.doc])); }); Object.keys(plan.ask).forEach(k=> out.push('',`ASK THE ${k.toUpperCase()} FOR`,...plan.ask[k].map(z=> '- '+z))); if(plan.minor.length) out.push('','SLIGHTLY OUT OF RANGE',...plan.minor.map(z=> '- '+z)); out.push('','General guidance by fixed rules. Not a diagnosis.'); shareFile(new File([out.join('\n')],'report-plan.txt',{type:'text/plain'}),'Saved as a file'); },
  repword(d){ const z = draft[d.l][+d.i]; z.ok = !z.ok; drawSheet(); }, repai(){ draft.stage = 'text'; draft.msg = ''; drawSheet(true); }, repfold(){ repOpen = !repOpen; render(); },
  repsave(){ const d = draft, ok = d.rows.filter(r=> r.ok), was = STATE.tests, had = STATE.finds, rows = d.rows; if(!DATE_RE.test(d.date) || d.date > today()){ toast('Enter the date on your report'); const i = document.querySelector('[data-repdate]'); if(i) i.focus(); return; }
    const twice = ok.find((r,i)=> ok.some((z,j)=> j < i && testKey(z) === testKey(r))); if(twice){ toast(`${twice.name} is ticked twice. Keep the right one.`); return; } const wrong = ok.find(badResult); if(wrong){ wrong.ok = false; drawSheet(); toast(badResult(wrong)); return; }
    const said = [...d.words.filter(z=> z.ok).map(z=>({id:uid(),t:'w',n:z.n,v:z.v,r:z.r,date:d.date})),...d.scans.filter(z=> z.ok).map(z=>({id:uid(),t:'s',n:z.n,v:z.v,r:'',date:d.date,...(z.main ? {main:true} : {})}))], same = (x,y)=> x.t === y.t && x.date === y.date && x.n === y.n && (x.t === 'w' || x.v === y.v);
    ok.forEach(r=>{ const p = putTest({...repResult(r),date:d.date}); if(p.due && p.due < addDays(d.date,75)) p.due = addDays(d.date,90); }); STATE.finds = STATE.finds.filter(x=> !said.some(y=> same(x,y))).concat(said); save(); const all = ok.length+said.length, left = rows.length-ok.length+d.words.concat(d.scans).filter(z=> !z.ok).length; draft = null; closeSheet(true); go('health'); openSheet({type:'rplan'});
    toast(`Saved ${all} result${all > 1 ? 's' : ''}${left ? `. ${left} not ticked` : ''}`,()=>{ STATE.tests = was; STATE.finds = had; draft = d; closeSheet(true); save(); render(); }); },
  testinfo(d){ openSheet({type:'testinfo',id:d.id}); },
  testdel(d){ const t = STATE.tests.find(z=> z.id === d.id); STATE.tests = STATE.tests.filter(z=> z !== t); save(); if(testsOf(testKey(t)).length) drawSheet(); else closeSheet(true); toast('Result deleted',()=>{ STATE.tests.push(t); reform(); }); },
  testask(){ const t = testsOf(sheet.id).pop(); (navigator.clipboard ? navigator.clipboard.writeText(askText(t,testStatus(t,whoAmI()))) : Promise.reject()).then(()=> toast('Copied. Paste it into ChatGPT or Claude.'),()=> toast('Copying wasn’t allowed')); },
  nut(d){ openSheet({type:'nut',k:d.k}); }, guide(d){ openSheet({type:'guide',k:d.k},!!sheet); }, rules(){ openSheet({type:'rules'}); },
  fixpack(){ const id = sheet.ref.id, f = packNow(id), k = 100/f.servingGrams, o = {...f,name:f.brand && !f.name.toLowerCase().includes(f.brand.toLowerCase()) ? `${f.brand} ${f.name}` : f.name}; openSheet({type:'newfood',draft:o,code:id},true); },
  label(){ if(!aiKey()){ openSheet({type:'aikey'},!!sheet); toast('Add a free AI key first, then photograph the label'); return; } $('photo').click(); },
  async online(){ const q = (sheet && sheet.type === 'online' ? sheet.q : filterNow().q).trim(), s = {type:'online',q,state:'load',hits:[]}; if(sheet && sheet.type === 'online'){ sheet = s; drawSheet(true); } else openSheet(s,!!sheet);
    try{ const a = await offSearch(q), good = a.filter(x=> !x.bad && x.code); s.bad = a.length-good.length; s.hits = good.map(addPack); s.state = 'done'; }catch(e){ s.state = 'off'; } if(sheet === s) drawSheet(true); },
  plan(){ openSheet({type:'plan',text:''},!!sheet); }, planback(){ sheet.p = null; drawSheet(true); }, planread(){ sheet.text = $('plantext').value; sheet.p = readPlan(sheet.text); if(!sheet.p.meals.length){ toast('No foods with numbers found. Check the example above.'); return; } drawSheet(true); },
  plansave(){ const p = sheet.p, was = [STATE.customFoods.slice(),STATE.customMeals.slice()], ids = new Map();
    p.meals.forEach(m=>{ const items = m.items.map(i=>{ let id = ids.get(i.food); if(!id){ const old = STATE.customFoods.find(f=> f.plan && !f.gone && f.name === i.food.name && ![...ids.values()].includes(f.id)); id = old ? old.id : 'custom-'+uid(); const f = {...i.food,id,diet:'',ai:false,plan:true}; if(old) STATE.customFoods[STATE.customFoods.indexOf(old)] = f; else STATE.customFoods.push(f); ids.set(i.food,id); } return {ref:{type:'custom',id},qty:i.qty}; }), old = STATE.customMeals.find(x=> !x.gone && x.name === m.name); if(old){ old.items = items; old.serves = 1; old.split = true; } else STATE.customMeals.push({id:'meal-'+uid(),name:m.name,serves:1,split:true,items}); });
    save(); browse = newFilter(); closeSheet(true); go('foods'); openSheet({type:'mine',k:'My meals'}); toast(`${p.meals.length} meals saved`,()=>{ [STATE.customFoods,STATE.customMeals] = was; save(); redrawAll(); }); },
  radd(){ openSheet({type:'add',meal:slotNow(),f:newFilter(),added:[],recipe:sheet,focus:true},true); $('count').innerHTML = ''; },
  ringr(d){ const it = sheet.items[+d.i]; openSheet(foodSheet(it.ref,{unit:'g',amt:it.qty,pickFor:sheet,ri:+d.i}),true); },
  rdel(d){ sheet.items.splice(+d.i,1); drawSheet(); },
  rsplit(d){ sheet.split = d.v === '1'; drawSheet(); },
  rsave(){ const s = sheet, name = s.name.trim(); if(!name){ toast('Give the meal a name'); $('rname').focus(); return; } if(!s.items.length){ toast('Add at least one food'); return; }
    const m = {id:s.id||'meal-'+uid(),name,serves:s.serves > 0 ? s.serves : 1,items:s.items,split:!!s.split}, i = STATE.customMeals.findIndex(x=> x.id === m.id); if(i >= 0) STATE.customMeals[i] = m; else STATE.customMeals.push(m); save(); s.saved = true; openSheet(foodSheet({type:'meal',id:m.id},{meal:slotNow()})); toast('Meal saved'); },
  scan(){ openSheet({type:'scan'},!!sheet); startScan(); }, rescan(){ sheet.code = ''; drawSheet(true); startScan(); },
  scanlog(){ openSheet(foodSheet(codeRef(sheet.code),{meal:prevMeal()})); }, scanlink(){ openSheet({type:'add',link:sheet.code,meal:slotNow(),f:newFilter(),added:[],focus:true},true); }, scannew(){ openSheet({type:'newfood',code:sheet.code},true); },
  delcode(d){ delete STATE.barcodeMap[d.c]; save(); drawSheet(); },
  sex(d){ STATE.profile.sex = d.v; if(d.v === 'male'){ STATE.conds = STATE.conds.filter(c=> c !== 'pregnant'); STATE.life.mum = ''; } reform(); }, hunit(d){ STATE.profile.heightUnit = d.v; reform(); }, goal(d){ if(sheet) sheet.picked = true; STATE.profile.goalType = d.v; if(!STATE.profile.weeklyRateKg) STATE.profile.weeklyRateKg = .5; reform(); }, rate(d){ STATE.profile.weeklyRateKg = +d.v; reform(); },
  phone(d){ STATE.goals.phone = d.v; reform(); }, unit(d){ STATE.goals.unit = d.v; reform(); }, theme(d){ STATE.goals.theme = d.v; applyTheme(); reform(); }, textsize(d){ STATE.goals.size = d.v; applyTheme(); reform(); },
  medone(){ if(document.activeElement && document.activeElement.blur) document.activeElement.blur(); if(Date.now()-badAt < 1500) return;   // the entry was refused and put back, so stay to fix it
    const bad = goalNote(); if(bad){ toast(bad); const e = $('goalnote'); if(e) e.scrollIntoView({block:'center'}); return; } save(); go('today'); if(!sheet) toast('Saved'); },
  retkeep(){ closeSheet(true); toast('Saved'); }, retuse(){ const ok = applySuggested(); save(); closeSheet(true); render(); toast(ok ? 'Saved, with new daily targets' : 'Saved. Your locked targets didn’t leave room for the new ones'); },
  usetargets(){ if(!applySuggested()){ toast('The suggestion doesn’t fit the numbers you’ve locked'); return; } save(); render(); toast(STATE.locks.length ? 'Targets updated, locked ones kept' : 'Targets updated'); },
  start(){ if(!STATE.life.diet){ toast('Choose what you eat'); const e = $('sheet').querySelector('[data-act=life-diet]'); if(e) e.scrollIntoView({block:'center'}); return; } if(!STATE.life.exp){ toast('Choose your exercise experience'); const e = $('sheet').querySelector('[data-act=life-exp]'); if(e) e.scrollIntoView({block:'center'}); return; } if(!sheet.picked){ toast('Choose your goal: lose, maintain or gain'); const e = $('sheet').querySelector('[data-act=goal]'); if(e) e.scrollIntoView({block:'center'}); return; } applySuggested(); STATE.seen.welcome = STATE.seen.burn = true; save(); closeSheet(true); }, skip(){ STATE.seen.welcome = STATE.seen.burn = true; save(); closeSheet(true); },
  pinfo(d){ openSheet({type:'profile',id:d.id}); }, padd(){ openSheet({type:'newprofile'}); }, pgo(d){ save(); enter(d.id); toast(`Switched to ${nameOf(here())}`); }, puse(){ const id = sheet.id; save(); enter(id); toast(`Switched to ${nameOf(here())}`); },
  pexport(){ exportData(sheet.id); }, pdel(){ const x = PROFILES.list.find(p=> p.id === sheet.id), n = nameOf(x); confirmDo(`Delete ${n}?`,'Its diary, workouts, weights, meals and settings will be deleted from this phone. This cannot be undone, so export it first if you might want it.','Delete',()=> dropProfile(x.id)); },
  restorenew(){ const s = sheet.s; s.seen.welcome = true; addProfile(s.profile.name||'Restored',s); toast('Backup added as a new profile'); }, restorehere(){ const s = sheet.s; closeSheet(true); $('toasts').replaceChildren(); STATE = s; if(s.profile.name){ here().name = s.profile.name; saveProfiles(); } keepFace(); save(); applyTheme(); lsSet('thali_asked_'+PROFILES.cur,today()); go('today'); toast('Backup restored'); },
  cropsave(){ if(!crop) return; const c = document.createElement('canvas'), had = !!STATE.profile.photo; c.width = c.height = 192; paintCrop(c.getContext('2d'),192); let d = ''; for(const q of [.82,.7,.55,.4]){ d = c.toDataURL('image/jpeg',q); if(PHOTO_RE.test(d)) break; } if(!PHOTO_RE.test(d)){ toast('That picture can’t be opened. Try another.'); return; } STATE.profile.photo = d; crop = null; keepFace(); save(); closeSheet(true); render(); toast(had ? 'Photo changed' : 'Photo added'); },
  facepick(){ $('facefile').click(); }, facedrop(){ const was = STATE.profile.photo; STATE.profile.photo = ''; keepFace(); save(); render(); toast('Photo removed',()=>{ STATE.profile.photo = was; keepFace(); save(); render(); }); },
  async copies(){ openSheet({type:'copies',list:await listCopies()}); },
  copyback(d){ const c = sheet.list[+d.i]; confirmDo(`Go back to ${shortDate(c.date)}?`,'Everything in this profile becomes what it was then. You can undo this straight away.','Go back',()=>{ const was = STATE, id = PROFILES.cur, use = z=>{ if(PROFILES.cur !== id) return; STATE = z; keepFace(); save(); applyTheme(); go('today'); }; let z; try{ z = sanitize(JSON.parse(c.text)); }catch(e){ toast('That copy can’t be read'); return; } stack = []; closeSheet(true); use(z); toast('Copy restored',()=> use(was)); }); },
  copytext(d){ (navigator.clipboard ? navigator.clipboard.writeText(d.t) : Promise.reject()).then(()=> toast('Copied'),()=> toast('Copying wasn’t allowed')); },
  backlater(){ dropAsk(); },
  export(){ exportData(); }, import(){ $('file').click(); },
  copy(){ const t = $('btext'); t.select(); const ok = ()=> toast('Copied'); if(navigator.clipboard) navigator.clipboard.writeText(t.value).then(ok,()=>{ if(document.execCommand('copy')) ok(); }); else if(document.execCommand('copy')) ok(); },
  reset(){ sheet || openSheet({type:'profile',id:PROFILES.cur}); ACT.pdel(); },
};
const moveNow = (i,min)=> MOVES[i] && min > 0 ? Math.round(moveKcal(MOVES[i][1],min,bodyKg())) : 0;
const $res = ()=> (sheet && sheet.type === 'add' ? $('sheet') : $('view')).querySelector('#res');
const prevMeal = ()=>{ const a = stack.find(s=> s.type === 'add'); return a ? a.meal : slotNow(); };

/* Entering one target moves the unlocked others in proportion, so that calories = 4P + 4C + 9F. Locked numbers and
   fibre never move. Returns false when the locked numbers leave no way to make it add up. */
function fitTargets(k,was){
  const g = STATE.goals, per = {proteinGoal:4,carbGoal:4,fatGoal:9}, macros = Object.keys(per), held = x=> x === k || STATE.locks.includes(x), kcal = (o,l)=> l.reduce((n,x)=> n+o[x]*per[x],0);
  const free = macros.filter(x=> !held(x)), fixed = kcal(g,macros.filter(held)), base = kcal(was,free);
  if(held('calorieGoal')){
    const left = g.calorieGoal-fixed; if(left < -9 || !free.length && left > 9) return false;
    free.forEach(x=>{ g[x] = Math.max(0,Math.round(base ? was[x]*left/base : left/free.length/per[x])); });
    return true;
  }
  const f = was[k] > 0 ? g[k]/was[k] : 0, all = fixed+base*f;
  if(all >= 1000 && all <= 6000) free.forEach(x=>{ g[x] = Math.round(was[x]*f); });   // otherwise only the calories are added up again
  const sum = kcal(g,macros); if(sum < 800 || sum > 8000) return false; g.calorieGoal = sum; return true;
}
function balance(k,was){
  const g = STATE.goals, ok = fitTargets(k,was); if(!ok) ENERGY.forEach(x=> g[x] = was[x]);
  const names = {calorieGoal:['Calories','kcal'],proteinGoal:['protein','g'],carbGoal:['carbs','g'],fatGoal:['fat','g']}, all = Object.keys(names), moved = all.filter(x=> x !== k && g[x] !== was[x]);
  const show = ()=> all.forEach(x=>{ const e = document.querySelector(`[data-bind="goals.${x}"]`); if(e) e.value = e.defaultValue = g[x]; }); show();
  if(!ok){ toast(STATE.locks.some(x=> x !== k && ENERGY.includes(x)) ? 'That can’t add up with the numbers you’ve locked. Unlock one first.' : 'That doesn’t add up to a sensible day'); return; }
  if(moved.length){ const t = moved.map(x=> `${names[x][0]} ${nf(g[x])} ${names[x][1]}`).join(', '); toast(t[0].toUpperCase()+t.slice(1),()=>{ all.forEach(x=> g[x] = was[x]); save(); show(); const fe = $('fc'), fo = forecast(); if(fe && fo) fe.textContent = forecastText(fo); }); }
}
/* Settings save as you type them; there is no Save button to forget. */
function bind(el){
  const b = el.dataset.bind, num = el.type === 'number', v = num ? parseFloat(el.value) : el.value;
  if(num && el.value !== '' && !(v >= +el.min && v <= +el.max)){ badAt = Date.now(); toast(`Enter a number from ${el.min} to ${nf(+el.max)}`); el.value = el.defaultValue; return; }
  const val = num && !finite(v) ? null : v, p = STATE.profile, before = {...STATE.goals};
  if(b === 'weight'){ if(val) setWeight(today(),readW(val)); }
  else if(b === 'goalweight') STATE.goals.weightGoalKg = val ? readW(val) : null;
  else if(b === 'ft' || b === 'in'){ const q = n=>{ const e = document.querySelector(`[data-bind="${n}"]`); return parseFloat(e && e.value)||0; }; const t = q('ft')*12+q('in'); p.heightCm = t >= 36 ? Math.round(t*2.54) : null; const c = document.querySelector('[data-bind="profile.heightCm"]'); if(c) c.value = c.defaultValue = p.heightCm||''; }
  else { const [o,k] = b.split('.'); if(o === 'goals' && val == null) STATE.goals[k] = DEFAULT_GOALS[k]; else STATE[o][k] = val;
    if(k === 'heightCm'){ const inch = val ? Math.round(val/2.54) : 0; [['ft',inch ? Math.floor(inch/12) : ''],['in',inch ? inch%12 : '']].forEach(([n,x])=>{ const e = document.querySelector(`[data-bind="${n}"]`); if(e) e.value = e.defaultValue = x; }); }
    if(k === 'activityLevel') STATE.seen.burn = true; if(b === 'profile.name'){ here().name = val.trim(); saveProfiles(); } }
  if(/^goals\.(calorie|protein|carb|fat)Goal$/.test(b)) balance(b.slice(6),before);
  el.defaultValue = el.value; save();
  // Update only what depends on this field: a full redraw here would destroy the control being tapped next.
  const sg = $('suggest'); if(sg) sg.innerHTML = suggestHtml();
  const gn = $('goalnote'), said = goalNote(); if(gn) gn.textContent = said; const fe = $('fc'), fo = forecast(); if(fe) fe.textContent = fo && !said && !(sheet && sheet.type === 'welcome') ? forecastText(fo) : '';
  const st = $('startbtn'); if(st) st.textContent = startText();
}
const SUBMIT = {
  'f-workout'(fd){ const m = MOVES[+fd.get('move')], name = m ? m[0] : String(fd.get('name')||'').trim(), min = parseInt(fd.get('min'),10), k = parseFloat(fd.get('kcal')); if(!name || !(min > 0)) return; const dd = day(date), w = {name,duration:min,kcal:k > 0 ? Math.round(k) : 0}; dd.workouts.push(w); save(); closeSheet(true); toast(`${name} added`,()=>{ dd.workouts = dd.workouts.filter(x=> x !== w); save(); render(); }); },
  'f-fast'(fd){ const v = (+fd.get('h')||0)+(+fd.get('m')||0)/60; if(!(v > 0) || v > 72){ toast('Enter your fasting hours, up to 72'); return; } day(date).fasted = v; STATE.fast = null; save(); closeSheet(true); toast('Saved'); },
  'f-steps'(fd){ const v = readSteps(fd.get('v')), d = day(date); if(v > 0) d.steps = Math.min(100000,v); else delete d.steps; STATE.metrics = STATE.metrics.filter(m=> !(m.k === 'steps' && m.date === date)); if(v > 0) STATE.metrics.push({k:'steps',date,v:d.steps}); save(); closeSheet(); toast(v > 0 ? 'Steps saved' : 'Steps removed'); },
  'f-health'(fd){ const t = String(fd.get('v')).trim(), got = readHealth(t), d = day(date); if(t && !got.length){ toast(onlyNA(t) ? 'Every line is empty or NA, so there’s nothing to add' : 'Write it like this: Active: 320'); return; } if(got.length > 1 || got.length && got[0].k !== 'active'){ openSheet({type:'hcheck',got:got.map(x=>({...x,on:true}))}); return; } const v = got.length ? got[0].v : 0; if(v > 0) d.active = Math.min(15000,Math.round(v)); else delete d.active; save(); drawSheet(true); toast(v > 0 ? 'Active energy saved' : 'Active energy removed'); },
  'f-water'(fd){ const v = parseFloat(fd.get('ml'))||GLASS; if(v > 0) ACT.wadd({n:v,typed:true}); },
  'f-savemeal'(fd){ const name = String(fd.get('name')).trim(); if(!name) return; STATE.customMeals.push({id:'meal-'+uid(),name,serves:1,split:true,items:sheet.items}); save(); closeSheet(true); toast(`${name} saved to My meals`); },
  'f-metric'(fd){ const k = sheet.k, v = parseFloat(fd.get('v')), d = String(fd.get('date')); if(!finite(v) || !DATE_RE.test(d) || d > today()) return; STATE.metrics = STATE.metrics.filter(m=> !(m.k === k && m.date === d)); STATE.metrics.push({k,date:d,v}); save(); closeSheet(); toast('Saved'); },
  'f-coach'(fd){ coachTake(String(fd.get('text')),'paste'); },
  'f-sedadd'(fd){ const l = parseRoutine(String(fd.get('t')||'').trim()); if(!l.length){ toast('Write the exercise first'); return; } l.forEach(e=> sheet.ex.push({...e,undone:0,l:Array.from({length:e.kind === 'cardio' ? 1 : e.sets},()=>({kg:null,reps:e.lo||null,min:e.min,rpe:null}))})); drawSheet(); },
  'f-wedit'(fd){ const w = day(date).workouts[sheet.i], was = {...w}, min = parseInt(fd.get('min'),10), k = Math.round(parseFloat(fd.get('kcal'))||0), mi = MOVES.findIndex(m=> m[0] === w.name); if(!(min > 0)){ toast('Enter the minutes'); return; } w.duration = min; w.kcal = k !== (was.kcal||0) ? k : min === was.duration ? k : mi >= 0 && was.kcal ? Math.round(moveNow(mi,min)) : was.duration ? Math.round(k*min/was.duration) : k; save(); closeSheet(true); render(); toast('Changed',()=>{ Object.assign(w,was); save(); render(); }); },
  'f-exedit'(fd){ const s = day(date).session, i = sheet.i, e = s.ex[i], name = String(fd.get('name')||'').trim().slice(0,60), c = e.kind === 'cardio', n = {...e,name,done:[...e.done],log:e.done.map((z,j)=> (e.log||[])[j]||null)}; if(!name){ toast('Write the exercise first'); return; }
    if(c){ const v = parseInt(fd.get('min'),10); if(!(v > 0)){ toast('Enter the minutes'); return; } n.min = Math.min(600,v); }
    else { const v = Math.min(20,parseInt(fd.get('sets'),10)), r = /^(\d{1,3})(?:\D+(\d{1,3}))?$/.exec(String(fd.get('reps')||'').trim()); if(!(v > 0)){ toast('Enter the sets'); return; } if(String(fd.get('reps')||'').trim() && !(r && +r[1] > 0)){ toast('Write reps like 10, or 8-12'); return; } n.sets = v; n.lo = r ? +r[1] : null; n.hi = r ? Math.max(+r[1],+(r[2]||0)) : null;
      while(n.done.length > v){ const k = n.done.lastIndexOf(false), at = k < 0 ? n.done.length-1 : k; n.done.splice(at,1); n.log.splice(at,1); } while(n.done.length < v){ n.done.push(false); n.log.push(null); }
      if(name !== e.name){ const k = parseRoutine(`${name} 3 x 10`)[0]; if(k && k.kind !== 'cardio') n.kind = k.kind; } }
    s.ex[i] = n; delete s.fin; save(); closeSheet(true); render(); toast('Changed',()=>{ s.ex[s.ex.indexOf(n)] = e; save(); render(); }); },
  'f-sown'(fd){ const t = String(fd.get('t')||'').trim(), ex = parseRoutine(t); if(!t || !ex.length){ toast('Write at least one exercise'); return; } const name = String(fd.get('n')||'').trim().slice(0,60)||'My workout', id = 'routine-'+uid(), keep = !!fd.get('keep'); if(keep) STATE.routines = [...STATE.routines,{id,name,ex:ex.map(x=>({...x}))}]; startWorkout(name,ex,keep ? id : 'own'); },
  'f-sadd'(fd){ const ex = parseRoutine(String(fd.get('t')||'').trim()), s = day(date).session; if(!ex.length){ toast('Write the exercise first'); return; } const add = ex.map(e=>({...e,done:Array(e.sets).fill(false),log:Array(e.sets).fill(null)})); s.ex.push(...add); delete s.fin; save(); closeSheet(true); render(); toast(`${ex[0].name} added`,()=>{ s.ex = s.ex.filter(z=> !add.includes(z)); save(); render(); }); },
  'f-repnote'(fd){ const v = String(fd.get('v')||'').trim().slice(0,200); if(!v) return; draft.scans.push({n:'Other test',v:v.charAt(0).toUpperCase()+v.slice(1),main:true,ok:true}); drawSheet(); },
  async 'f-reppw'(fd){ const d = draft; d.stage = 'open'; redraw(d); try{ await openPdf(d,String(fd.get('pw'))); if(d.stage !== 'pw'){ d.stage = 'pick'; await pdfToText(d); } }catch(e){ if(draft === d) draft = null; toast('That PDF couldn’t be opened. Try screenshots of it instead.'); if(sheet) drawSheet(true); return; } d.msg = d.stage === 'pw' ? d.msg : ''; redraw(d); },
  'f-reppaste'(fd){ if(!draft) draft = {stage:'pick',pages:[],rows:[],left:[],date:'',msg:''}; runReport(String(fd.get('text'))); },
  async 'f-aikey'(fd){ const s = sheet, k = String(fd.get('key')).replace(/\s+/g,''); if(s.busy) return; s.busy = true; s.msg = ''; drawSheet(); $('aikeyin').value = k; const bad = await keyBad(k); s.busy = false; if(sheet !== s) return; if(bad){ s.msg = 'That key was refused. Copy the whole key again from Google’s page and paste it.'; drawSheet(); $('aikeyin').value = k; $('aikeyin').scrollIntoView({block:'center'}); return; }
    setAiKey(k); toast('AI is ready'); if(s.q){ sheet = {type:'ai',q:s.q,state:'load'}; drawSheet(true); runAi(); } else closeSheet(); },
  'f-aireply'(fd){ try{ const food = readAiFood(fd.get('text')); sheet = {type:'ai',q:sheet.q,state:'done',food}; drawSheet(true); }catch(e){ toast(e.message); } },
  'f-weight'(fd){ const w = parseFloat(fd.get('w')), d = String(fd.get('date')); if(!(w > 0) || !DATE_RE.test(d) || d > today()){ toast('Check the weight and date'); return; } const n = weighIn(d,readW(w)); save(); closeSheet(); toast(n.kcal ? `Weight saved. Your daily target is now ${nf(n.kcal)} kcal` : 'Weight saved',n.undo); },
  'f-profile'(fd){ const name = String(fd.get('name')).trim(); if(!name) return; const s = defaultState(); s.profile.name = name; s.goals.theme = STATE.goals.theme; addProfile(name,s); },
  'f-code'(fd){ foundCode(String(fd.get('code')).replace(/\D/g,'')); },
  'f-food'(fd){
    const name = String(fd.get('name')).trim(), g = parseFloat(fd.get('servingGrams')); if(!name || !(g > 0)){ toast('Add a name and a serving weight'); return; }
    const num = n=> Math.max(0,parseFloat(fd.get(n))||0), sum = Math.round(num('protein')*4+num('carbs')*4+num('fat')*9); if(String(fd.get('kcal')||'').trim() === ''){ toast('Add the calories. Type 0 if it has none.'); return; }
    if(sum > num('kcal')*1.4+30 && sheet.sure !== sum){ sheet.sure = sum; toast(`Protein, carbs and fat add up to about ${nf(sum)} kcal. Check the numbers, or tap Save again to keep them.`); return; }
    const old = sheet.food, src = old || sheet.draft || {}, code = sheet.code, k = fd.get('per') === '100' ? g/100 : 1, f = {id:old ? old.id : 'custom-'+uid(),name,servingLabel:String(fd.get('servingLabel')).trim()||'1 serving',servingGrams:g,diet:src.diet||'',ai:src.ai === true}; if(src.url){ f.url = src.url; f.site = src.site; } if(src.photo) f.photo = true; if(src.plan) f.plan = true;
    NUTRIENT_KEYS.forEach(n=>{ const v = parseFloat(fd.get(n)); f[n] = v > 0 ? v*k : 0; });
    if(old) STATE.customFoods[STATE.customFoods.indexOf(old)] = f; else STATE.customFoods.push(f);
    const ref = {type:'custom',id:f.id}; if(code) STATE.barcodeMap[code] = ref; save();
    if(sheet.within){ closeSheet(); toast('Food saved'); return; }   // back to the meal being edited
    openSheet(foodSheet(ref,{meal:prevMeal()})); toast('Food saved');
  },
};

/* ---------- Events ---------- */
/* Tapping a quick choice while typing keeps the keyboard open. */
document.addEventListener('mousedown',e=>{ const p = e.target.closest('.keepkb'); if(p && e.target.closest('button') && p.contains(document.activeElement)) e.preventDefault(); });
/* A tap on the bottom bar belongs to the bar, even if the phone hands it to something underneath. */
const onBar = e=>{ if(sheet || !e.clientY || e.target.closest('#tabs,.upbar,.toasts,#lock,#tour')) return null; const n = $('tabs'), r = n.getBoundingClientRect(); if(!r.height || getComputedStyle(n).visibility === 'hidden' || e.clientY < r.top) return null; return [...n.children].find(b=>{ const x = b.getBoundingClientRect(); return e.clientX >= x.left && e.clientX < x.right; })||n; };
document.addEventListener('click', e=>{ const bar = onBar(e), t = bar ? bar.closest('[data-act]') : e.target.closest('[data-act]'); if(t && !t.disabled && ACT[t.dataset.act]) ACT[t.dataset.act](t.dataset,t,e); });
document.addEventListener('input', e=>{ const el = e.target; if(el.id === 'cropz'){ if(crop) moveCrop(+el.value,crop.x*el.value/crop.z,crop.y*el.value/crop.z); return; }
  if(el.id === 'q'){ const f = filterNow(); f.q = el.value; f.more = 60; $res().innerHTML = results(f, !!sheet && !sheet.link); const b = sheet && $('sheet').querySelector('.body'); if(b) b.scrollTop = 0; }
  else if(el.id === 'amt'){ const v = parseFloat(el.value); sheet.amt = v > 0 ? Math.min(v,100000) : 0; refreshAmount(); }
  else if(el.id === 'rname') sheet.name = el.value;
  else if(el.id === 'pname'){ const x = PROFILES.list.find(p=> p.id === sheet.id); x.name = el.value.trim(); saveProfiles(); if(x.id === PROFILES.cur){ STATE.profile.name = x.name; save(); } }
  else if(el.id === 'rtname') sheet.name = el.value;
  else if(el.id === 'rttext'){ sheet.text = el.value; $('rtsum').innerHTML = el.value.trim() ? rtSum(parseRoutine(el.value)) : 'You can paste a list. Add reps like 3 x 8-12 if you want to aim for them. Start a line with + to pair it with the one above, as a superset.'; }
  else if(el.id === 'cq'){ sheet.q = el.value; const h = SHEETS.conds(sheet).body, m = document.createElement('div'); m.innerHTML = h; $('cres').replaceWith(m.firstChild); }
  else if(el.dataset.pl){ const v = parseFloat(el.value); sheet.o[el.dataset.pl] = v > 0 ? v : null; const o = document.createElement('div'), s = SHEETS.prog(sheet); o.innerHTML = s.body; $('wk1').innerHTML = o.querySelector('#wk1').innerHTML; $('sheet').querySelector('[data-act=progstart]').disabled = !progFrom(sheet); }
  else if('say' in el.dataset){ sheet.text = el.value; heard(sheet); $('sayout').innerHTML = sayRows(sheet); $('saygo').disabled = !sheet.items.length && !sheet.missed.length; $('saysum').innerHTML = sheet.items.some(i=> i.ref) ? `<b>${nf(sheet.items.reduce((t,i)=> t+(i.ref ? resolve(i.ref).n.kcal*i.q : 0),0))}</b> kcal` : ''; }
  else if(el.dataset.easy){ sheet[el.dataset.easy] = el.value; $('painout').innerHTML = painPills(sheet); $('likeout').innerHTML = likePills(sheet); if(el.dataset.easy === 'cansay'){ const c = hearCan(el.value); if(c.can.length) sheet.can = c.can; if(c.mins) sheet.mins = c.mins; if(c.floor) sheet.floor = c.floor; $('canout').innerHTML = canOut(sheet); } }
  else if('reptext' in el.dataset){ draft.text = el.value; }
  else if(el.dataset.life){ STATE.life[el.dataset.life] = el.value; save(); }
  else if('coachchg' in el.dataset){ coach.change = el.value; }
  else if(el.dataset.se && sheet && sheet.type === 'sedit'){ const [i,j,k] = el.dataset.se.split(','); sheet.ex[i].l[j][k] = el.value === '' ? null : +el.value; }
  else if('sename' in el.dataset && sheet){ sheet.name = el.value; }
  else if(el.dataset.tf && el.tagName === 'INPUT'){ const k = el.dataset.tf; sheet[k] = el.type === 'number' ? (el.value === '' ? null : parseFloat(el.value)) : el.value; }
  else if(el.dataset.set){ const v = parseFloat(el.value); sheet[el.dataset.set] = v >= 0 ? v : null; platesNow(); }
  else if(el.id === 'wmin'){ sheet.min = parseInt(el.value,10)||0; if(!sheet.own && sheet.mi >= 0){ sheet.kcal = moveNow(sheet.mi,sheet.min); $('wkcal').value = sheet.kcal||''; } }
  else if(el.id === 'wkcal'){ sheet.own = el.value !== ''; sheet.kcal = parseFloat(el.value)||0; }
  else if('accent' in el.dataset){ STATE.goals.accent = el.value; applyTheme(); }
  else if(el.id === 'rserves'){ sheet.serves = parseFloat(el.value) || 0; $('rsum').innerHTML = recipeSum(sheet,sheet.items.reduce((t,i)=>{ const b = resolve(i.ref); return b ? plus(t,scale(b.n,i.qty)) : t; },zero())); }
  else if(el.dataset.slot){ const s = STATE.mealSlots.find(x=> x.id === el.dataset.slot); s.name = el.value.trim() || 'Meal'; save(); }
});
document.addEventListener('change', e=>{ const el = e.target;
  if(el.dataset.bind) bind(el);
  else if(el.id === 'wsel'){ sheet.mi = el.value === 'other' ? -1 : +el.value; sheet.own = false; sheet.kcal = moveNow(sheet.mi,sheet.min); drawSheet(); }
  else if(el.dataset.tf && el.tagName === 'SELECT'){ const k = el.dataset.tf; sheet[k] = el.value; if(k === 'k'){ sheet.unit = TEST[el.value] ? unitsOf(TEST[el.value])[0] : ''; if(sheet.rep == null) sheet.lo = sheet.hi = sheet.v = sheet.v2 = null; else if(TEST[el.value]) sheet.unit = unitFor(el.value,sheet.unit0); else sheet.unit = sheet.unit0; drawSheet(); } }
  else if(el.dataset.mtime){ const m = STATE.mealSlots.find(x=> x.id === el.dataset.mtime); if(el.value) m.time = el.value.slice(0,5); else delete m.time; reform(); }
  else if(el.dataset.due){ const t = STATE.tests.find(z=> z.id === el.dataset.due); if(t){ t.due = el.value; save(); } }
  else if(el.dataset.week){ if(el.value) STATE.week[el.dataset.week] = el.value; else delete STATE.week[el.dataset.week]; save(); render(); }
  else if('accent' in el.dataset){ STATE.goals.accent = el.value; applyTheme(); reform(); }
  else if(el.dataset.chg === 'region') setCuisine(el.value);
  else if(el.dataset.chg === 'meal'){ sheet.meal = el.value; drawSheet(); }
  else if('repdate' in el.dataset){ if(draft){ draft.date = el.value; drawSheet(); } }
  else if(el.id === 'repfile' && el.files.length){ addReport([...el.files]); el.value = ''; }
  else if(el.id === 'photo' && el.files[0]){ readPhoto(el.files[0]); el.value = ''; }
  else if(el.id === 'phonefile' && el.files[0]) openPhoneFile(el.files[0]);
  else if(el.id === 'facefile' && el.files[0]){ setFace(el.files[0]); el.value = ''; }
  else if(el.id === 'file' && el.files[0]){ importFile(el.files[0]); el.value = ''; }
});
document.addEventListener('submit', e=>{ e.preventDefault(); if(SUBMIT[e.target.id]) SUBMIT[e.target.id](new FormData(e.target)); });
document.addEventListener('keydown', e=>{
  if(e.target.id === 'cropc' && crop){ const st = .04, d = {ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key], k = {'+':1.1,'=':1.1,'-':1/1.1}[e.key]; if(d || k){ e.preventDefault(); moveCrop(crop.z*(k||1),crop.x*(k||1)+(d ? d[0] : 0),crop.y*(k||1)+(d ? d[1] : 0)); return; } }
  if(!sheet) return;
  if(e.key === 'Escape') closeSheet();
  if(e.key === 'Tab'){ const f = [...$('sheet').querySelectorAll('button:not([disabled]),input:not([hidden]),select,textarea,summary')].filter(x=> x.offsetParent), a = f[0], z = f[f.length-1];
    if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } }
});
$('scrim').addEventListener('click', ()=> closeSheet());   // one step back, like the arrow
// iOS ignores user-scalable=no, so stop pinch and double-tap zoom here.
['gesturestart','gesturechange'].forEach(n=> document.addEventListener(n, e=> e.preventDefault(), {passive:false}));
// Keep sheets above the on-screen keyboard.
/* With the keyboard up, everything is placed by what can actually be seen. iPhones slide the page and may change innerHeight, so neither is trusted. */
if(window.visualViewport){
  const vv = window.visualViewport, root = document.documentElement, full = {}, typing = ()=>{ const e = document.activeElement; return !!e && (e.tagName === 'TEXTAREA' || e.isContentEditable || e.tagName === 'INPUT' && !/^(checkbox|radio|range|file|button|submit|color|date|time)$/.test(e.type)); };
  let up = false;
  const fit = ()=>{ const w = Math.round(vv.width); full[w] = Math.max(full[w]||0,vv.height); const was = up; up = typing() && full[w]-vv.height > 120;
    root.style.setProperty('--vvh',vv.height+'px'); root.style.setProperty('--vvt',Math.max(0,vv.offsetTop)+'px'); root.classList.toggle('keys',up);
    if(up && !was) setTimeout(()=>{ const e = document.activeElement, body = $('sheet').querySelector('.body'); if(!up || !e || !body || !body.contains(e)) return; const r = e.getBoundingClientRect(), b = body.getBoundingClientRect(); if(r.top < b.top+34 || r.bottom > b.bottom-12) body.scrollTop += r.top-b.top-40; },60);
    if(was && !up) settle(); };
  ['resize','scroll'].forEach(n=> vv.addEventListener(n,fit)); ['focusin','focusout'].forEach(n=> document.addEventListener(n,()=>{ [50,350,700].forEach(t=> setTimeout(fit,t)); })); fit();
}
// An installed app stays in memory overnight; roll over to the new day when it comes back.
function wake(){ if(document.visibilityState !== 'visible') return; const t = today(); if(t !== lastToday){ if(date === lastToday) date = t; lastToday = t; if(!sheet) render(); } }
document.addEventListener('visibilitychange', wake); window.addEventListener('pageshow', wake);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState === 'hidden' && cam && sheet && sheet.type === 'scan'){ stopScan(); $('cam-msg').textContent = 'Paused. Close and scan again.'; } });

setInterval(()=>{ if(!rest) return; if(restLeft() <= 0){ if(Date.now()-rest.end < 60000) restDone(); else ACT.restend(); } else restDraw(); },500);
let told = '';
setInterval(()=>{ // countdowns on Today, and a nudge the moment a meal is due
  if(document.visibilityState !== 'visible' || !STATE.mealSlots.some(m=> m.time)) return; const due = mealsDue().map(m=> m.id).join(), fresh = mealsDue().find(m=> !told.split(',').includes(m.id)); if(fresh && minuteNow()-minutesOf(fresh.time) < 3) toast(`Time for ${fresh.name}`); told = due;
  if(!sheet && view === 'today' && !(document.activeElement && document.activeElement.matches('input,select,textarea'))) render();
},20000);

/*__MORE__*/
if(!Object.keys(STATE.diary).some(logged) && !STATE.profile.age) newsRead();   // nothing is new to someone new
try{ const b = JSON.parse(sessionStorage.getItem('thali_back')); sessionStorage.removeItem('thali_back'); if(b && ['today','workout','trends','foods','health','me','nutrients'].includes(b.view)){ view = b.view; if(DATE_RE.test(b.date) && b.date <= today()) date = b.date; setTimeout(()=> scrollTo(0,+b.y||0),60); } }catch(e){}
applyTheme(); render(true); setTimeout(loadPacks,400);
if(!STATE.seen.welcome && !Object.keys(STATE.diary).some(logged) && !STATE.profile.age && !installNote()) openSheet({type:'welcome'});
if('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor || /^(localhost|127\.)/.test(location.hostname) && 'serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(()=>{});
let leftAt = 0; setTimeout(askProfile,900); setTimeout(askBackup,2500); setTimeout(askKey,1400); document.addEventListener('visibilitychange',()=>{ if(document.hidden) leftAt = Date.now(); else if(leftAt && Date.now()-leftAt > 3e4){ askProfile(); setTimeout(askBackup,2500); setTimeout(askKey,1400); } });   // phones often reopen the app without loading it again
keepFace(); setTimeout(()=>{ keepCopy(); keepFile(); },3000); document.addEventListener('visibilitychange',()=>{ if(document.hidden){ keepCopy(); keepFile(); } }); setInterval(()=>{ keepCopy(); keepFile(); },6e5);
setTimeout(lookForUpdate,600); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) lookForUpdate(); }); ['online','pageshow','focus'].forEach(e=> addEventListener(e,()=> lookForUpdate())); setInterval(()=>{ if(!document.hidden) lookForUpdate(); },3e5);
})();
