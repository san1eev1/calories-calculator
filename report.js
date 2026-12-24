/* ---------- Reading a lab report ----------
   The AI only copies text off the page. Everything it returns is untrusted: this code decides which test a line is, whether
   the unit is one we know, and what the printed range means. Anything uncertain keeps the lab's own name, unit and range,
   so a wrong guess can never pick the wrong limits. Nothing here saves; the person confirms each value first. */
const REPORT_PROMPT = `This is a medical laboratory report. Copy the results out of it; do not interpret them, and do not add advice.
Reply with one JSON object and nothing else: {"date":"YYYY-MM-DD","tests":[{"name":"","value":"","unit":"","range":""}],"error":""}
- date: the day the sample was collected. If that isn't shown, the reported date. Indian dates are day/month/year. "" if there is none.
- tests: one entry for every result line, in the order printed, from every page.
- name: exactly as printed. If the sample is urine or anything other than blood, add it in brackets, such as "Creatinine (urine)".
- value: the result exactly as printed, as text, including any < or > sign. Copy every digit and the decimal point. Never round, convert or calculate.
- unit: exactly as printed, or "".
- range: this line's reference range exactly as printed, or "". If it differs by sex or age, copy all of it.
- If you can't read a value clearly, use "" for it. Never guess a digit.
- Leave out the person's name, age, phone number, ID, doctor and laboratory.
If this isn't a lab report, reply {"date":"","tests":[],"error":"not a report"}. If it can't be read, use "error":"unreadable".`;

const NAMES = {
  a1c:'hba1c|a1c|hb a1c|hemoglobin a1c|glycated hemoglobin|glycosylated hemoglobin|glyco hemoglobin|glycohemoglobin|hba1c glycated hemoglobin|hba1c glycosylated hemoglobin',
  fpg:'fasting glucose|fasting sugar|fbs|fpg|fasting plasma glucose|glucose f|fasting blood sugar fbs',
  ogtt:'ogtt|gtt 2 hours|glucose 2 hours after 75 g glucose', ppbs:'ppbs|pp glucose|post prandial glucose|postprandial glucose|post prandial sugar|postprandial sugar|glucose pp|sugar pp|glucose post prandial 2 hours|glucose postprandial 2 hours',
  rbs:'rbs|random glucose|random sugar', insulin:'fasting insulin|insulin fasting', bp:'blood pressure|bp',
  chol:'total cholesterol|cholesterol|cholesterol total', ldl:'ldl|ldl cholesterol|ldl c|ldl direct|ldl cholesterol direct|ldl cholesterol calculated|low density lipoprotein|low density lipoprotein cholesterol', nonhdl:'non hdl|non hdl cholesterol|non hdl c',
  hdl:'hdl|hdl cholesterol|hdl c|hdl direct|hdl cholesterol direct|high density lipoprotein|high density lipoprotein cholesterol', tg:'triglycerides|triglyceride|tg|trigs', hscrp:'hs crp|hscrp|high sensitivity crp|high sensitivity c reactive protein|c reactive protein high sensitivity|cardio crp',
  alt:'alt|sgpt|alt sgpt|alanine aminotransferase|alanine transaminase|alanine aminotransferase alt|alanine transaminase alt|alanine transaminase sgpt|alanine aminotransferase sgpt|alanine aminotransferase alt sgpt', ast:'ast|sgot|ast sgot|aspartate aminotransferase|aspartate transaminase|aspartate aminotransferase ast|aspartate transaminase sgot|aspartate aminotransferase sgot|aspartate aminotransferase ast sgot',
  bili:'total bilirubin|bilirubin total', ggt:'ggt|gamma gt|ggtp|gamma glutamyl transferase|gamma glutamyl transpeptidase|gamma glutamyl transferase ggt', alp:'alp|alkaline phosphatase|alkaline phosphatase alp', alb:'albumin', tp:'total protein|protein total|total proteins|proteins total',
  creat:'creatinine', egfr:'egfr|gfr estimated|estimated glomerular filtration rate|glomerular filtration rate estimated|egfr ckd epi|gfr', uacr:'uacr|urine albumin creatinine ratio|albumin creatinine ratio urine|microalbumin creatinine ratio urine|urine microalbumin creatinine ratio|albumin creatinine ratio|microalbumin creatinine ratio',
  k:'potassium|potassium k', na:'sodium|sodium na', cl:'chloride|chloride cl', uric:'uric acid|urate', urea:'urea', bun:'bun|urea nitrogen|blood urea nitrogen|blood urea nitrogen bun', ca:'calcium|calcium total|total calcium',
  phos:'phosphorus|phosphate|phosphorous|inorganic phosphorus|phosphorus inorganic', mgs:'magnesium',
  hb:'hemoglobin|hb|hgb|hemoglobin hb', ferritin:'ferritin', fe:'iron|iron fe', tibc:'tibc|total iron binding capacity|total iron binding capacity tibc', wbc:'wbc|tlc|total leucocyte count|total leukocyte count|total wbc count|wbc count|white cell count|white blood cell count|total leucocyte count tlc|total leukocyte count tlc|leucocyte count|leukocyte count', plt:'platelets|platelet count|plt|platelet',
  rbc:'rbc|rbc count|red cell count|red blood cell count|total rbc count|erythrocyte count', hct:'hct|pcv|hematocrit|packed cell volume|packed cell volume pcv|hematocrit pcv|pcv hct', mcv:'mcv|mean corpuscular volume|mean cell volume|mean corpuscular volume mcv', esr:'esr|erythrocyte sedimentation rate|erythrocyte sedimentation rate esr', crp:'crp|c reactive protein|c reactive protein crp',
  vitd:'vitamin d|25 oh vitamin d|vitamin d 25 oh|25 hydroxy vitamin d|vitamin d 25 hydroxy|vitamin d total|25 oh vitamin d total|25 hydroxyvitamin d|vitamin d total 25 oh|25 hydroxy vitamin d total', b12:'vitamin b12|b12|vit b12|cobalamin|vitamin b 12|cyanocobalamin|vitamin b12 cyanocobalamin',
  tsh:'tsh|thyroid stimulating hormone|tsh ultrasensitive|ultrasensitive tsh|thyroid stimulating hormone tsh|tsh 3rd generation', fol:'folate|folic acid|vitamin b9', ft4:'ft4|free t4|free thyroxine|free thyroxine ft4|free thyroxine t4', ft3:'ft3|free t3|free triiodothyronine|free triiodothyronine ft3|free triiodothyronine t3', t4:'t4|total t4|t4 total|thyroxine t4 total|thyroxine total|total thyroxine|total thyroxine t4|thyroxine t4', t3:'t3|total t3|t3 total|triiodothyronine total|total triiodothyronine|total triiodothyronine t3|triiodothyronine t3 total|triiodothyronine t3',
  testo:'testosterone total|total testosterone|testosterone', prl:'prolactin', psa:'psa|total psa|psa total|prostate specific antigen|prostate specific antigen total|prostate specific antigen psa',
};
/* Word order and filler words don't matter; every other word does. "Cholesterol/HDL ratio" must never become cholesterol. */
const FILLER = /^(serum|plasma|blood|level|levels|test|value|result|s|p|of|by|the|edta|whole|hplc|clia|eclia|cmia|method|in)$/;
const wordsOf = n=>{ const w = String(n).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/haem/g,'hem').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(z=> z && !FILLER.test(z)); return [...new Set(w)].sort().join(' '); };
const NAME_TO = new Map(Object.entries(NAMES).flatMap(([k,l])=> l.split('|').map(n=> [wordsOf(n),k])));
function testFor(name){
  const all = NAME_TO.get(wordsOf(name)); if(all) return all;
  // "HbA1c (Glycated Hemoglobin)" or "SGPT/ALT": every part must name the same test, or it isn't matched.
  const parts = String(name).split(/[()[\]/,;:]|\s-\s/).map(wordsOf).filter(Boolean), ks = new Set(parts.map(z=> NAME_TO.get(z)||'')); return parts.length > 1 && ks.size === 1 ? [...ks][0] : '';
}
const UNIT_WORDS = {'%':'%|percent','mmol/mol':'mmol/mol','mg/dL':'mg/dl|mg%|mg/100ml|mgs/dl','mmol/L':'mmol/l|mmols/l','µIU/mL':'uiu/ml|miu/l|mu/l|uu/ml','mmHg':'mmhg|mm/hg|mmofhg','mg/L':'mg/l','U/L':'u/l|iu/l|units/l','µmol/L':'umol/l','g/dL':'g/dl|gm/dl|gms/dl|g%|gm%|gms%','mg/g':'mg/g|mg/gcreatinine|mg/gcreat|mg/gmcreatinine|mg/gmofcreatinine|mg/gofcreatinine|ug/mg|ug/mgcreatinine','g/L':'g/l|gm/l','ng/mL':'ng/ml|ug/l','µg/dL':'ug/dl',
  '×10³/µL':'x103/ul|103/ul|x103/cumm|103/cumm|x103/mm3|103/mm3|k/ul|thou/ul|thou/mm3|thou/cumm|thousand/ul|thousand/cumm|thousands/cumm|x109/l|109/l','/µL':'/ul|cells/ul|/cumm|cells/cumm|/mm3|cells/mm3|cell/cumm|/cmm|cells/cmm','lakh/µL':'lakh/ul|lakhs/ul|lakh/cumm|lakhs/cumm|lac/cumm|lacs/cumm|lakh/mm3|lakhs/mm3|lac/ul|lacs/ul','million/µL':'million/ul|millions/ul|million/cumm|millions/cumm|mill/cumm|mil/cumm|mill/ul|million/mm3|mill/mm3|m/ul|x106/ul|106/ul|x106/cumm|106/cumm|x1012/l|1012/l',
  'fL':'fl|cu.micron|femtolitre','mm/hr':'mm/hr|mm/h|mm/1sthr|mm/1sthour|mm1sthr|mm1sthour|mm/hour|mmin1sthr|mmin1sthour|mmafter1hr','nmol/L':'nmol/l','pg/mL':'pg/ml|ng/l','pmol/L':'pmol/l','ng/dL':'ng/dl'};
const unitWord = u=> String(u).toLowerCase().normalize('NFKC').replace(/[μµ]|mcg/g,m=> m === 'mcg' ? 'ug' : 'u').replace(/[×✕*]/g,'x').replace(/[\s^]/g,'').replace(/litre|liter/,'l').replace(/\.$/,'');
function unitFor(k,unit){
  const w = unitWord(unit); if(!w) return ''; if(k === 'egfr' && /^ml\/min/.test(w)) return 'mL/min'; if(['k','na','cl'].includes(k) && w === 'meq/l') return 'mmol/L';
  return unitsOf(TEST[k]).find(u=> (UNIT_WORDS[u]||'').split('|').includes(w)) || '';
}
/* A plain number only. "<0.01", "Trace", "5,6" and "12 H" all come back null, so they are never saved as something they aren't. */
function plainNumber(s){ const t = String(s).trim(); if(/^\d+(\.\d+)?$/.test(t)) return +t; return /^\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(t) ? +t.replace(/,/g,'') : null; }
/* One simple range, or nothing. Ranges with several bands, or one for each sex, are shown to the person but not used. */
function readRange(text,unit){
  let t = String(text).normalize('NFKC').toLowerCase().replace(/[μµ]/g,'u'); const u = String(unit).normalize('NFKC').toLowerCase().replace(/[μµ]/g,'u').trim(); if(u) t = t.split(u).join(' ');
  t = t.replace(/^\s*(bio\.? ?)?(normal|desirable|optimal|optimum|reference|ref\.?|interval|range)( range)?\s*[:=-]?\s*/,'').trim(); const N = '(\\d[\\d,]*(?:\\.\\d+)?)', none = {lo:null,hi:null}; let m;
  if((m = new RegExp(`^\\[?\\(?${N}\\s*(?:-|–|—|~|to)\\s*${N}\\)?\\]?\\s*$`).exec(t))){ const a = plainNumber(m[1]), b = plainNumber(m[2]); return a !== null && b !== null && a < b ? {lo:a,hi:b} : none; }
  if((m = new RegExp(`^(?:<|<=|≤|=<|up\\s?to|less than|below|under)\\s*=?\\s*${N}\\s*$`).exec(t))) return {lo:null,hi:plainNumber(m[1])};
  if((m = new RegExp(`^(?:>|>=|≥|=>|more than|greater than|above|over)\\s*=?\\s*${N}\\s*$`).exec(t))) return {lo:plainNumber(m[1]),hi:null};
  return none;
}
const tidy = (s,n)=> String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]+/g,' ').replace(/\s{2,}/g,' ').trim().slice(0,n);
/* Why a value can't be ticked as it stands, or ''. The same check runs on results typed in by hand. */
function badResult(s){
  const t = TEST[s.k]; if(!t && !tidy(s.name,60)) return 'Give the test a name'; if(!(s.v >= 0) || t && t.two && !(s.v2 > 0)) return 'Enter the result'; if(t && !unitsOf(t).includes(s.unit)) return 'Choose the unit';
  if(s.lo != null && s.hi != null && s.lo > s.hi) return 'The range is the wrong way round';
  if(t){ const v = toBase(t,s.v,s.unit); if(v < t.ok[0] || v > t.ok[1] || t.two && (s.v2 < t.ok2[0] || s.v2 > t.ok2[1] || s.v2 >= s.v)) return 'That value doesn’t look possible. Check the number and the unit.'; } return '';
}
/* pageText is the PDF's own text when it has any, used only to double-check that a value really is on the page. */
function readReport(text,now,pageText){
  const m = /\{[\s\S]*\}/.exec(String(text)); let o; try{ o = JSON.parse(m[0]); }catch(e){ return {error:'The answer wasn’t in a form Thali can read. Try again, with fewer pages at a time.'}; }
  const list = Array.isArray(o.tests) ? o.tests.filter(z=> z && typeof z === 'object').slice(0,200) : []; if(!list.length) return {error:o.error === 'unreadable' ? 'The report wasn’t readable. Take the photo closer, flat and in good light.' : 'No lab results were found. Check that you chose the right pages.'};
  const flat = pageText && String(pageText).replace(/\s+/g,' '), rows = [], left = [], day = /^\d{4}-\d{2}-\d{2}$/.test(o.date) && !isNaN(new Date(o.date)) && new Date(o.date).toISOString().slice(0,10) === o.date && o.date <= now && o.date > '1990-01-01' ? o.date : '';
  list.forEach(z=>{
    const printed = tidy(z.name,60), raw = tidy(z.value,30), unit = tidy(z.unit,20), range = tidy(z.range,160); if(!printed) return; let k = testFor(printed), v, v2 = null;
    if(k === 'bp'){ const b = /^(\d{2,3})\s*\/\s*(\d{2,3})$/.exec(raw); v = b ? +b[1] : null; v2 = b ? +b[2] : null; } else v = plainNumber(raw);
    if(v === null){ left.push({name:printed,value:raw}); return; }
    const known = k && (unitFor(k,unit) || k === 'bp' && 'mmHg'); if(k && !known && unit) k = '';   // a unit we can't convert: the lab's range is used, not ours
    const r = {k:k||'x',name:k ? TEST[k].n : printed,printed,raw,v,v2,unit:k ? known||'' : unit,range,...readRange(range,unit),ok:false,note:''};
    if(flat && !new RegExp('(^|[^\\d.])'+raw.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'(?![\\d]|\\.\\d)').test(flat)) r.note = 'This number wasn’t found in the PDF’s text. Look closely.';
    rows.push(r);
  });
  const key = r=> r.k === 'x' ? r.name.toLowerCase() : r.k; rows.forEach((r,i)=>{ if(rows.some((q,j)=> j !== i && key(q) === key(r))) r.note = r.note||'This test appears twice. Tick the right one.'; });
  return rows.length || left.length ? {date:day,rows,left} : {error:'No lab results were found. Check that you chose the right pages.'};
}
