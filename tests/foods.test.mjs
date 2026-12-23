// Search behaviour and data integrity, without a browser.  node tests/foods.test.mjs
import fs from 'fs'; import assert from 'assert';
const js = fs.readFileSync('app.js','utf8'), db = fs.readFileSync('food_db.json','utf8');
const cut = js.slice(js.indexOf('/* ---------- Food database'), js.indexOf('/* ---------- View state')), keys = js.slice(js.indexOf('const NUTRIENT_KEYS'), js.indexOf('// [key, label'));
const {find,FOODS,sanitize,setS} = new Function(`"use strict";const FOOD_DB=${db};const localStorage={getItem(){return null},setItem(){}};const document={};const toast=()=>{};${keys}
const FIXED_TARGETS={};${js.slice(js.indexOf('const ACTIVITY ='),js.indexOf('/* ---------- Food database'))}${cut};return {find,FOODS,sanitize,setS:s=>{STATE=s}}`)();
const F = q=> find({q,kind:'',region:'',veg:false,more:60}).map(b=> b.name);
const cases = {chole:'Chana masala / Chole',chhole:'Chana masala / Chole',daal:'Dal',bindi:'Bhindi masala',poori:'Puri',dosai:'Dosa, plain',idly:'Idli',biriyani:'biryani',chapathi:'Roti / Chapati (whole wheat)',golgappa:'Pani puri',puchka:'Pani puri',rosogolla:'Rasgulla',ilish:'lish',machli:'Fish curry',momo:'omo',hopper:'opper',kothu:'Kottu',lhassi:'Lassi',panner:'aneer',samosaa:'Samosa',thayir:'urd',bhaat:'Rice, cooked (Chawal, white)',seekh:'eekh',maggi:'Instant noodles',doodh:'ilk',pizza:'Pizza',sushi:'Sushi',vendakkai:'Bhindi',murungai:'oringa',kaddu:'addu',jhinga:'rawn','butter chiken':'Butter chicken',nihari:'Nihari',haleem:'aleem','ema datshi':'Ema datshi',coke:'cola'};
let bad = 0;
for(const [q,want] of Object.entries(cases)){ if(!want) continue; const top = F(q).slice(0,3); if(!top.some(n=> n.includes(want))){ bad++; console.log('MISS',q,'->',top); } }
const ids = new Set(FOODS.map(f=> f.id)); assert.equal(ids.size, FOODS.length, 'unique ids');
for(const f of FOODS){ assert(f.servingGrams > 0 && f.kcal >= 0 && f.name && f.servingLabel, f.id); for(const k of ['kcal','protein','carbs','fat','iron','vitB9']) assert(Number.isFinite(f[k]) && f[k] >= 0, f.id+' '+k); assert('ven'.includes(f.diet)); }
const legacy = JSON.parse(fs.readFileSync('data/legacy_foods.json','utf8')); for(const f of legacy) assert(ids.has(f.id), 'old diary id lost: '+f.id);
// hostile and damaged backups
const evil = JSON.parse('{"__proto__":{"x":1},"goals":{"__proto__":{"polluted":1},"calorieGoal":"<img>","proteinGoal":80},"diary":{"2026-01-01":{"meal-1":[{"ref":{"type":"db","id":"idli"},"qty":2},{"ref":null,"qty":1},{"ref":{"type":"db","id":"x"},"qty":"9"},null],"water":"lots"},"__proto__":{"a":1},"junk":5},"mealSlots":[{"id":"meal-1","name":"A"},{"id":"\\"><script>","name":"B"}],"weightLog":[{"date":"2026-01-01","kg":70},{"date":"bad","kg":1}],"barcodeMap":{"<b>":{"type":"db","id":"idli"}}}');
const s = sanitize(evil); assert.equal(({}).polluted, undefined); assert.equal(s.goals.calorieGoal, 2000); assert.equal(s.goals.proteinGoal, 80); assert.equal(s.diary['2026-01-01']['meal-1'].length, 1); assert.equal(s.mealSlots.length, 1); assert.equal(s.weightLog.length, 1); assert.equal(Object.keys(s.barcodeMap).length, 0);
const old = sanitize({diary:{'2025-05-05':{breakfast:[{ref:{type:'db',id:'poha'},qty:1}],dinner:[{ref:{type:'db',id:'naan'},qty:2}]}}}); assert.equal(old.diary['2025-05-05']['meal-1'].length,1); assert.equal(old.diary['2025-05-05']['meal-4'][0].qty,2);
for(const junk of [null,5,[],'x']) assert.throws(()=> sanitize(junk));
if(fs.existsSync('docs/index.html') && !fs.readFileSync('docs/index.html','utf8').includes(js)){ bad++; console.log('docs/ is out of date: run npm run build:web'); }
console.log(bad ? `${bad} search misses` : 'ok', FOODS.length,'foods'); process.exit(bad ? 1 : 0);
