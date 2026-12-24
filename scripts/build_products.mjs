// Builds products.json: labels of packaged foods sold in India, from the Open Food Facts data file (ODbL).
//
//   curl -sL https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz | python3 scripts/india_products.py > india.jsonl
//   node scripts/build_products.mjs india.jsonl [--report]
//
// The checks are offFood() in app.js, the same ones the app applies to a live barcode lookup.
import fs from 'fs';
const health = fs.readFileSync('health.js','utf8'), js = fs.readFileSync('app.js','utf8'), cut = (a,b)=> js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const {offFood} = new Function(`${health}
${cut('const PACK_COLS','function packFood').replace(/\/\*[^*]*\*\/\s*$/,'')};return {offFood}`)();
const raw = fs.readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)), report = process.argv.includes('--report');
const key = t=> t.toLowerCase().replace(/[^a-z0-9]/g,'');
// Foreign products get tagged India when a traveller scans them. Keep Indian barcodes (890), brands that also have
// Indian barcodes, and anything sold only in India.
const local = new Map(); raw.forEach(p=>{ if(/^890\d{10}$/.test(p.code)){ const b = key((p.brands||'').split(',')[0]); if(b) local.set(b,(local.get(b)||0)+1); } });
const why = {}, best = new Map(); let kept = 0;
for(const p of raw){
  const drop = r=>{ why[r] = (why[r]||0)+1; if(report && why[r] <= 6) console.log(r.padEnd(55),p.code,p.brands,'|',p.product_name,'|',p['energy-kcal_100g'],p['proteins_100g'],p['carbohydrates_100g'],p['fat_100g']); };
  const b = key((p.brands||'').split(',')[0]);
  if(!/^\d{8,14}$/.test(p.code)){ drop('not a barcode'); continue; }
  if(!/^890\d{10}$/.test(p.code) && !(b && local.get(b) >= 2) && p.countries_tags !== 'en:india'){ drop('not an Indian product'); continue; }
  const x = offFood(p); if(x.bad){ drop(x.bad); continue; }
  const plain = x.name.replace(/[^\x20-\x7e]/g,''); if(plain.length < 3 || plain.length < x.name.length*.6){ drop('no name'); continue; }
  // Same brand and name: keep the one most people have scanned, then the newest. Different pack sizes share a label.
  const k = key(x.brand)+'|'+key(x.name).replace(key(x.brand),'').replace(/\d+(g|gm|gms|ml|kg|l|ltr|rs|grams)$/,''), rank = (+p.unique_scans_n||0)*1e6+(+p.last_modified_t||0)/1e4, old = best.get(k);
  if(!old || rank > old.rank){ best.set(k,{x,rank}); }
  kept++;
}
const items = [...best.values()].sort((a,b)=> b.rank-a.rank).map(v=> v.x), brands = [...new Set(items.map(x=> x.brand))];
const rows = items.map(x=>{ const v = [...x.v]; while(v.length > 4 && v[v.length-1] === null) v.pop(); return [x.code,x.name,brands.indexOf(x.brand),x.label,x.grams,x.diet,x.tags.join(),...v]; });   // null means the label doesn't say
fs.writeFileSync('products.json',JSON.stringify({source:'Open Food Facts, https://world.openfoodfacts.org, Open Database License (ODbL) 1.0. Values per 100 g or 100 ml.',brands,rows}).replace(/\],\[/g,'],\n['));
console.log(raw.length,'read;',kept,'passed;',rows.length,'after merging duplicates;',fs.statSync('products.json').size,'bytes'); console.log(why);
