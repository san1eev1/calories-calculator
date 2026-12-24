/* ---------- Health knowledge ----------
   Plain rules written from published guidance. No AI decides anything here: the same input always gives the same answer.
   Every rule names its source, and "See every rule" in the app lists them all.
   When no published limit was confirmed for a test, the range printed on the lab report is used instead.
   Last checked against the sources: December 2026. */
const RULES_CHECKED = 'December 2026';
const SOURCES = {
  teenlift:['American Academy of Pediatrics 2020, resistance training','https://pubmed.ncbi.nlm.nih.gov/32457216/'],
  teendiet:['Stanford Medicine on the American Academy of Pediatrics advice about teens and dieting','https://med.stanford.edu/news/all-news/2016/08/new-guidelines-offer-one-approach-to-prevent-teen-obesity-eating-disorders.html'],
  teenmove:['World Health Organization, activity for ages 5 to 17','https://www.ncbi.nlm.nih.gov/books/NBK566046/'],
  teensleep:['Australian Government, movement and sleep for ages 5 to 17','https://www.health.gov.au/topics/physical-activity-and-exercise/physical-activity-and-exercise-guidelines-for-all-australians/for-children-and-young-people-5-to-17-years'],
  gain:['Iraki 2019, eating to build muscle','https://pubmed.ncbi.nlm.nih.gov/31247944/'],
  cutting:['Helms 2014, losing fat and keeping muscle','https://pubmed.ncbi.nlm.nih.gov/24864135/'],
  volume:['Baz-Valle 2022, weekly sets and muscle growth','https://pubmed.ncbi.nlm.nih.gov/35291645/'],
  resttime:['Rest between sets and muscle growth, 2024 review','https://pubmed.ncbi.nlm.nih.gov/39205815/'],
  sleep:['American Academy of Sleep Medicine, adult sleep','https://pubmed.ncbi.nlm.nih.gov/25979105/'],
  creatine:['International Society of Sports Nutrition, creatine','https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z'],
  caffeine:['European Food Safety Authority, caffeine','https://www.efsa.europa.eu/en/topics/topic/caffeine'],
  ada:['American Diabetes Association, Standards of Care','https://pmc.ncbi.nlm.nih.gov/articles/PMC12690183'],
  plate:['American Diabetes Association, nutrition questions','https://professional.diabetes.org/sites/dpro/files/2023-12/nutritionfaqs.pdf'],
  aha:['American Heart Association, 2025 blood pressure guideline','https://newsroom.heart.org/news/new-high-blood-pressure-guideline-emphasizes-prevention-early-treatment-to-reduce-cvd-risk'],
  harvardbp:['Harvard Health, blood pressure guideline explained','https://www.health.harvard.edu/heart-health/the-new-blood-pressure-guidelines-what-you-need-to-know'],
  satfat:['American Heart Association, saturated fats','https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/saturated-fats'],
  lipids:['MedlinePlus, cholesterol levels','https://medlineplus.gov/cholesterollevelswhatyouneedtoknow.html'],
  ldl:['MedlinePlus, LDL','https://medlineplus.gov/ldlthebadcholesterol.html'],
  hdl:['MedlinePlus, HDL test','https://medlineplus.gov/ency/article/007810.htm'],
  who:['World Health Organization, healthy diet','https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
  whofat:['World Health Organization, fats and carbohydrates','https://www.who.int/news/item/17-07-2023-who-updates-guidelines-on-fats-and-carbohydrates'],
  nin:['ICMR-National Institute of Nutrition, Dietary Guidelines for Indians 2024','https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf'],
  fda:['US FDA, low and high on food labels','https://www.fda.gov/food/nutrition-facts-label/lows-and-highs-percent-daily-value-nutrition-facts-label'],
  gout:['American College of Rheumatology, gout guideline','https://pubmed.ncbi.nlm.nih.gov/32391934/'],
  mayogout:['Mayo Clinic, gout diet','https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/gout-diet/art-20048524'],
  liver:['European liver, diabetes and obesity associations, fatty liver guideline 2024','https://link.springer.com/article/10.1007/s00125-024-06196-3'],
  kdigo:['KDIGO, chronic kidney disease guideline 2024','https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf'],
  kidney:['NIDDK, kidney disease tests','https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/tests-diagnosis'],
  stones:['NIDDK, eating for kidney stones','https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones/eating-diet-nutrition'],
  oxalate:['National Kidney Foundation, kidney stone diet','https://www.kidney.org/node/154344'],
  vitd:['US National Institutes of Health, vitamin D','https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/'],
  b12:['American Family Physician 2025, vitamin B12 deficiency','https://www.aafp.org/pubs/afp/issues/2025/0900/vitamin-b12-deficiency.html'],
  hb:['World Health Organization, haemoglobin guideline 2024','https://www.who.int/publications-detail-redirect/9789240088542'],
  ferritin:['World Health Organization, ferritin guideline','https://www.ncbi.nlm.nih.gov/books/NBK569877/'],
  iron:['NHS (Coventry), diet for iron deficiency','https://www.uhcw.nhs.uk/download/clientfiles/files/Patient%20Information%20Leaflets/Medicine/Haematology/Dietary%20advice%20for%20iron%20deficiency%20anaemia.pdf'],
  tsh:['MedlinePlus, TSH test','https://medlineplus.gov/ency/article/003684.htm'],
  racgp:['Royal Australian College of GPs, subclinical hypothyroidism','https://www.racgp.org.au/clinical-resources/clinical-guidelines/key-racgp-guidelines/view-all-racgp-guidelines/first-do-no-harm/gp-resources/management-of-subclinical-hypothyroidism'],
  thyroid:['Mayo Clinic, hypothyroidism and diet','https://www.mayoclinic.org/diseases-conditions/hypothyroidism/expert-answers/hypothyroidism-diet/faq-20058554'],
  alt:['MedlinePlus, ALT test','https://medlineplus.gov/ency/article/003473.htm'],
  bili:['MedlinePlus, bilirubin test','https://medlineplus.gov/ency/article/003479.htm'],
  creat:['MedlinePlus, creatinine test','https://medlineplus.gov/ency/article/003475.htm'],
  cmp:['MedlinePlus, metabolic panel','https://medlineplus.gov/ency/article/003468.htm'],
  crp:['American Heart Association, hsCRP toolkit','https://professional.heart.org/en/-/media/PHD-Files/Education/hsCRP-Toolkit-for-Professionals.pdf'],
  celiac:['NIDDK, coeliac disease','https://www.niddk.nih.gov/health-information/digestive-diseases/celiac-disease/treatment'],
  lactose:['NIDDK, lactose intolerance','https://www.niddk.nih.gov/health-information/digestive-diseases/lactose-intolerance/eating-diet-nutrition'],
  reflux:['NIDDK, acid reflux','https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/eating-diet-nutrition'],
  pregnancy:['NHS, foods to avoid in pregnancy','https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/'],
  warfarin:['NHS, warfarin','https://www.nhs.uk/medicines/warfarin/'],
  tef:['Calcagno 2019, thermic effect of food','https://pubmed.ncbi.nlm.nih.gov/31021710/'],
  app:['Set by this app, not by a guideline',''],
};

/* ---------- Tests ----------
   u: units, first is the one rules use, others as [name, convert to first]. ok: values that can exist; anything else is a typing slip.
   r: bands from low to high as [below this, status], last one open-ended. men/women override r. lab: the report's own range comes first.
   in = in range, self = fix yourself, retest = start then retest, doctor = doctor needed. now: contact a doctor today. */
const STATUS = {in:['In range','ok'],self:['Fix yourself','low'],retest:['Start, then retest','mid'],doctor:['Doctor needed','high'],none:['Needs a range','none']};
const x = k=> v=> v*k, INF = Infinity;
const TESTS = [
  ['Sugar',[
    {k:'a1c',n:'HbA1c',a:'glycated haemoglobin, a1c, hba1c',u:['%',['mmol/mol',v=> v*.09148+2.152]],ok:[3,20],r:[[5.7,'in'],[6.5,'retest'],[INF,'doctor']],t:'Below 5.7',d:90,s:'ada',c:'sugar'},
    {k:'fpg',n:'Fasting glucose',a:'fasting blood sugar, fbs, fpg',u:['mg/dL',['mmol/L',x(18.016)]],ok:[20,900],r:[[70,'doctor'],[100,'in'],[126,'retest'],[INF,'doctor']],now:v=> v < 54 || v >= 300,t:'70 to 99',d:90,s:'ada',c:'sugar'},
    {k:'ogtt',n:'Glucose, 2 hours after glucose drink',a:'ogtt, gtt',u:['mg/dL',['mmol/L',x(18.016)]],ok:[20,900],r:[[70,'doctor'],[140,'in'],[200,'retest'],[INF,'doctor']],now:v=> v < 54 || v >= 300,t:'Below 140',d:90,s:'ada',c:'sugar'},
    {k:'ppbs',n:'Glucose after a meal (PP)',a:'ppbs, post prandial',u:['mg/dL',['mmol/L',x(18.016)]],ok:[20,900],now:v=> v < 54 || v >= 300},
    {k:'rbs',n:'Random glucose',a:'rbs',u:['mg/dL',['mmol/L',x(18.016)]],ok:[20,900],now:v=> v < 54 || v >= 300},
    {k:'insulin',n:'Fasting insulin',a:'',u:['µIU/mL'],ok:[0,1000]}]],
  ['Heart and cholesterol',[
    {k:'bp',n:'Blood pressure',a:'bp',u:['mmHg'],ok:[60,280],ok2:[30,180],two:true,r:[[120,'in'],[130,'self'],[140,'retest'],[INF,'doctor']],r2:[[80,'in'],[90,'retest'],[INF,'doctor']],now:(v,w)=> v > 180 || w > 120,t:'Below 120/80',d:30,s:'aha',c:'bp'},
    {k:'chol',n:'Total cholesterol',a:'cholesterol',u:['mg/dL',['mmol/L',x(38.67)]],ok:[50,1000],r:[[200,'in'],[240,'retest'],[INF,'doctor']],t:'Below 200',d:90,s:'lipids',c:'ldl'},
    {k:'ldl',n:'LDL cholesterol',a:'bad cholesterol',u:['mg/dL',['mmol/L',x(38.67)]],ok:[5,800],r:[[100,'in'],[130,'self'],[160,'retest'],[INF,'doctor']],t:'Below 100',d:90,s:'ldl',c:'ldl'},
    {k:'nonhdl',n:'Non-HDL cholesterol',a:'',u:['mg/dL',['mmol/L',x(38.67)]],ok:[10,900],r:[[130,'in'],[160,'retest'],[INF,'doctor']],t:'Below 130',d:90,s:'lipids',c:'ldl'},
    {k:'hdl',n:'HDL cholesterol',a:'good cholesterol',u:['mg/dL',['mmol/L',x(38.67)]],ok:[5,200],men:[[40,'self'],[INF,'in']],women:[[50,'self'],[INF,'in']],tm:'40 or more',tw:'50 or more',d:90,s:'hdl'},
    {k:'tg',n:'Triglycerides',a:'tg',u:['mg/dL',['mmol/L',x(88.57)]],ok:[10,8000],r:[[150,'in'],[200,'retest'],[INF,'doctor']],now:v=> v >= 1000,t:'Below 150',d:90,s:'ldl',c:'tg'},
    {k:'hscrp',n:'hs-CRP',a:'high sensitivity crp',u:['mg/L'],ok:[0,500],r:[[1,'in'],[3.0001,'self'],[10.0001,'retest'],[INF,'doctor']],t:'Below 1',d:14,s:'crp'}]],
  ['Liver',[
    {k:'alt',n:'ALT (SGPT)',a:'sgpt, alanine',u:['U/L'],ok:[0,20000],lab:1,r:[[36.0001,'in'],[72.0001,'retest'],[INF,'doctor']],now:v=> v >= 500,t:'36 or less',d:90,s:'alt',c:'liver'},
    {k:'bili',n:'Bilirubin, total',a:'',u:['mg/dL',['µmol/L',x(.05848)]],ok:[0,60],lab:1,r:[[1.2001,'in'],[INF,'doctor']],now:v=> v >= 5,t:'1.2 or less',s:'bili'},
    {k:'ast',n:'AST (SGOT)',a:'sgot',u:['U/L'],ok:[0,20000],now:v=> v >= 500},{k:'ggt',n:'GGT',a:'gamma gt',u:['U/L'],ok:[0,10000]},{k:'alp',n:'Alkaline phosphatase',a:'alp',u:['U/L'],ok:[0,10000]},{k:'alb',n:'Albumin',a:'',u:['g/dL'],ok:[.5,8]},{k:'tp',n:'Total protein',a:'',u:['g/dL'],ok:[1,15]}]],
  ['Kidney and salts',[
    {k:'creat',n:'Creatinine',a:'',u:['mg/dL',['µmol/L',x(.01131)]],ok:[.1,30],lab:1,men:[[.7,'doctor'],[1.3001,'in'],[INF,'doctor']],women:[[.5,'doctor'],[.9501,'in'],[INF,'doctor']],tm:'0.7 to 1.3',tw:'0.5 to 0.95',now:v=> v >= 4,s:'creat',c:'kidney',note:'Creatine supplements, a lot of muscle and hard training can raise creatinine without kidney damage. Tell your doctor if you use creatine.'},
    {k:'egfr',n:'eGFR',a:'gfr',u:['mL/min'],ok:[1,200],r:[[60,'doctor'],[INF,'in']],now:v=> v <= 15,t:'60 or more',s:'kidney',c:'kidney'},
    {k:'uacr',n:'Urine albumin/creatinine ratio',a:'uacr, acr, microalbumin',u:['mg/g'],ok:[0,20000],r:[[30.0001,'in'],[INF,'doctor']],t:'30 or less',s:'kidney',c:'kidney'},
    {k:'k',n:'Potassium',a:'',u:['mmol/L'],ok:[1,12],lab:1,r:[[3.7,'doctor'],[5.2001,'in'],[INF,'doctor']],now:v=> v < 3 || v >= 6,t:'3.7 to 5.2',s:'cmp'},
    {k:'uric',n:'Uric acid',a:'urate',u:['mg/dL',['µmol/L',x(.01681)]],ok:[.2,30],c:'uric'},
    {k:'urea',n:'Urea',a:'blood urea',u:['mg/dL'],ok:[1,500]},{k:'bun',n:'Urea nitrogen (BUN)',a:'',u:['mg/dL'],ok:[1,300]},{k:'na',n:'Sodium',a:'',u:['mmol/L'],ok:[90,200],now:v=> v < 125 || v > 155},{k:'cl',n:'Chloride',a:'',u:['mmol/L'],ok:[50,160]},{k:'ca',n:'Calcium',a:'',u:['mg/dL',['mmol/L',x(4.008)]],ok:[3,20],now:v=> v < 7 || v > 13},{k:'phos',n:'Phosphorus',a:'phosphate',u:['mg/dL'],ok:[.3,20]},{k:'mgs',n:'Magnesium',a:'',u:['mg/dL'],ok:[.3,10]}]],
  ['Blood count and iron',[
    {k:'hb',n:'Haemoglobin',a:'hb, hemoglobin',u:['g/dL',['g/L',x(.1)]],ok:[2,25],men:[[13,'doctor'],[INF,'in']],women:[[12,'doctor'],[INF,'in']],tm:'13 or more',tw:'12 or more',now:v=> v < 8,s:'hb',c:'iron'},
    {k:'ferritin',n:'Ferritin',a:'',u:['ng/mL'],ok:[0,50000],r:[[15,'doctor'],[INF,'in']],t:'15 or more',s:'ferritin',c:'iron',note:'Ferritin rises with infection or inflammation, so a normal result during an illness can hide low iron.'},
    {k:'fe',n:'Iron',a:'serum iron',u:['µg/dL'],ok:[1,1000]},{k:'tibc',n:'TIBC',a:'',u:['µg/dL'],ok:[50,1000]},{k:'wbc',n:'White cells (WBC)',a:'tlc, total leucocyte',u:['×10³/µL',['/µL',x(.001)]],ok:[.1,500],now:v=> v < 1 || v > 50},{k:'plt',n:'Platelets',a:'',u:['×10³/µL',['lakh/µL',x(100)],['/µL',x(.001)]],ok:[1,3000],now:v=> v < 50},{k:'rbc',n:'Red cells (RBC)',a:'',u:['million/µL'],ok:[.5,12]},{k:'hct',n:'Haematocrit (PCV)',a:'pcv',u:['%'],ok:[5,80]},{k:'mcv',n:'MCV',a:'',u:['fL'],ok:[40,160]},{k:'esr',n:'ESR',a:'',u:['mm/hr'],ok:[0,200]},{k:'crp',n:'CRP',a:'',u:['mg/L'],ok:[0,700]}]],
  ['Vitamins and hormones',[
    {k:'vitd',n:'Vitamin D (25-OH)',a:'25 hydroxy vitamin d',u:['ng/mL',['nmol/L',x(.4006)]],ok:[1,300],r:[[12,'doctor'],[20,'retest'],[50.0001,'in'],[INF,'doctor']],t:'20 to 50',d:90,s:'vitd',c:'vitd',note:'If this is above 50 and you take vitamin D, show your doctor the dose.'},
    {k:'b12',n:'Vitamin B12',a:'cobalamin',u:['pg/mL',['pmol/L',x(1.355)]],ok:[10,20000],r:[[180,'doctor'],[350.0001,'retest'],[INF,'in']],t:'Above 350',d:90,s:'b12',c:'b12'},
    {k:'tsh',n:'TSH',a:'thyroid',u:['µIU/mL'],ok:[0,500],lab:1,r:[[.4,'doctor'],[4.8001,'in'],[10.0001,'retest'],[INF,'doctor']],t:'0.4 to 4.8',d:75,s:'tsh',c:'thyroid'},
    {k:'fol',n:'Folate',a:'folic acid',u:['ng/mL'],ok:[.1,100]},{k:'ft4',n:'Free T4',a:'',u:['ng/dL'],ok:[.05,20]},{k:'ft3',n:'Free T3',a:'',u:['pg/mL'],ok:[.1,50]},{k:'t4',n:'T4, total',a:'thyroxine',u:['µg/dL'],ok:[.1,50]},{k:'t3',n:'T3, total',a:'',u:['ng/dL'],ok:[5,1000]},{k:'testo',n:'Testosterone',a:'',u:['ng/dL'],ok:[1,5000]},{k:'prl',n:'Prolactin',a:'',u:['ng/mL'],ok:[.1,10000]},{k:'psa',n:'PSA',a:'',u:['ng/mL'],ok:[0,5000]}]],
];
const TEST = Object.fromEntries(TESTS.flatMap(g=> g[1]).map(t=> [t.k,t]));
const SELF = {self:'Food and activity may bring this back by themselves.',retest:'Start with food and activity now, then test again by the date below. If it hasn’t improved, see a doctor.',doctor:'Show this result to a doctor. This app can’t tell you the cause.',in:'Keep doing what you’re doing.',none:'Add the range printed on your report, and it will be checked against that.'};
const unitsOf = t=> t.u.map(z=> Array.isArray(z) ? z[0] : z);
const toBase = (t,v,unit)=>{ const z = t.u.find(q=> Array.isArray(q) && q[0] === unit); return z ? z[1](v) : v; };
const bandOf = (r,v)=> r.find(b=> v < b[0])[1];
const WORST = ['in','self','retest','doctor'];
/* The one place a status is decided. p: {k, v, v2, unit, lo, hi}, who: {sex, age, conds}. */
function testStatus(p,who){
  const t = TEST[p.k], v = t ? toBase(t,p.v,p.unit) : p.v, range = p.lo != null || p.hi != null, inside = (p.lo == null || p.v >= p.lo) && (p.hi == null || p.v <= p.hi), has = c=> who.conds.includes(c);
  const now = !!(t && t.now && t.now(v,p.v2)), out = (st,why,target)=> ({st:now ? 'doctor' : st,now,why:now ? 'This is far outside the usual range. Contact a doctor today.' : why || SELF[st],target:target||''});
  const labTarget = range ? p.lo == null ? `${p.hi} or less` : p.hi == null ? `${p.lo} or more` : `${p.lo} to ${p.hi}` : '';
  const bands = t && (t.r || (who.sex === 'male' ? t.men : who.sex === 'female' ? t.women : null)), target = t ? t.t || (who.sex === 'male' ? t.tm : who.sex === 'female' ? t.tw : '') || '' : '';
  // Adult limits don't fit children or pregnancy, so only the report's own range can clear a result.
  if(has('pregnant') || who.age && who.age < 18) return range && inside ? out('in','Inside the range on your report.',labTarget) : out('doctor',`The usual adult limits don’t apply ${has('pregnant') ? 'in pregnancy' : 'under 18'}. Ask your doctor about this result.`,labTarget);
  if(p.k === 'uric' && has('uric')) return v < 6 ? out('in','',"Below 6 (gout treatment target)") : out('doctor','With gout, the usual aim is below 6. Ask your doctor.','Below 6 (gout treatment target)');
  if(t && (t.k === 'a1c' || t.k === 'fpg' || t.k === 'ogtt') && has('diabetes')) return range && inside ? out('in','Inside the range on your report.',labTarget) : bandOf(t.r,v) === 'in' ? out('in','',target) : out('doctor','You already have diabetes, so your doctor sets the target for this.','Set by your doctor');
  if(t && (t.k === 'ldl' || t.k === 'nonhdl') && (has('heart') || has('diabetes'))) return bandOf(t.r,v) === 'in' ? out('in','In the usual range. With diabetes or heart disease your own goal may be lower, so ask.',target) : out('doctor','With diabetes or heart disease the goal is lower than usual, so your doctor should see this.','Set by your doctor');
  if(!bands){
    if(t && (t.men || t.women) && !range) return out('none','Add your sex on the Me page. The limits differ for men and women.');
    return range ? inside ? out('in','Inside the range on your report.',labTarget) : out('doctor','Outside the range on your report. There’s no general rule for this one, so ask a doctor.',labTarget) : out('none');
  }
  let st = bandOf(bands,v); if(t.two && p.v2 != null) st = WORST[Math.max(WORST.indexOf(st),WORST.indexOf(bandOf(t.r2,p.v2)))];
  if(range && t.lab) return inside ? out('in','Inside the range on your report.',labTarget) : out(st === 'retest' ? 'retest' : 'doctor','',labTarget);
  if(range && !inside && st === 'in') return out('doctor','Inside the usual limits but outside the range on your report, so ask a doctor.',labTarget);
  return out(st,'',target);
}

/* ---------- Conditions ----------
   [id, name, group, other words people type]. Turning one on switches on its food rules. It is never a diagnosis. */
const CONDITIONS = [
  ['diabetes','Diabetes','Conditions','type 2 type 1 diabetic sugar problem madhumeh'],['sugar','High blood sugar or prediabetes','Conditions','prediabetes insulin resistance pcos pcod borderline sugar'],['bp','High blood pressure','Conditions','hypertension bp'],['ldl','High cholesterol','Conditions','ldl hyperlipidemia dyslipidemia lipid'],['tg','High triglycerides','Conditions','triglyceride'],['heart','Heart disease','Conditions','cardiac heart attack angina stent bypass coronary stroke'],['liver','Fatty liver','Conditions','nafld masld steatosis'],['uric','Gout or high uric acid','Conditions','urate'],['kidney','Kidney disease','Conditions','ckd renal nephropathy dialysis'],['stones','Kidney stones','Conditions','calculi oxalate stone pathri'],['iron','Low iron or anaemia','Conditions','anemia haemoglobin hemoglobin ferritin'],['b12','Low vitamin B12','Conditions','cobalamin'],['vitd','Low vitamin D','Conditions','vitamin d deficiency'],['thyroid','Underactive thyroid','Conditions','hypothyroid hypothyroidism hashimoto'],['reflux','Acid reflux or acidity','Conditions','gerd heartburn gas gastritis acidity'],
  ['celiac','Coeliac disease','Food reactions','celiac gluten intolerance gluten free'],['lactose','Lactose intolerance','Food reactions','dairy intolerance'],
  ['a-peanut','Peanut allergy','Food reactions','groundnut'],['a-nuts','Tree nut allergy','Food reactions','almond cashew walnut pistachio'],['a-milk','Milk allergy','Food reactions','dairy allergy'],['a-egg','Egg allergy','Food reactions',''],['a-soy','Soy allergy','Food reactions','soya'],['a-gluten','Wheat allergy','Food reactions',''],['a-fish','Fish allergy','Food reactions',''],['a-shell','Shellfish allergy','Food reactions','prawn crab shrimp'],['a-sesame','Sesame allergy','Food reactions','til'],
  ['pregnant','Pregnant','Ask your doctor first','pregnancy expecting'],['warfarin','Taking warfarin (blood thinner)','Ask your doctor first','anticoagulant acitrom acenocoumarol blood thinner'],
];
const COND = Object.fromEntries(CONDITIONS.map(c=> [c[0],c]));
const CAUTIOUS = ['kidney','pregnant','warfarin'];   // never answered with "Good fit"

/* ---------- What is in a food ----------
   Recipes carry tags from their ingredients. Anything else is read from its name, which can show that something is there but never that it isn't. */
const NAME_TAGS = {
  gluten:/wheat|\batta\b|maida|sooji|\bsuji\b|semolina|\brava\b|\bbreads?\b|\bbuns?\b|\bpav\b|pizza|burger|pasta|macaroni|spaghetti|noodles?|maggi|yippee|biscuits?|cookies?|crackers?|\brusks?\b|\bcakes?\b|barley|\bmalt|\bbeer\b|\broti\b|chapati|phulka|paratha|parotta|\bnaan\b|\bpuris?\b|poori|samosa|croissant|bagel|waffle|pancake|khakhra|vermicelli|seviyan|bournvita|horlicks|soya? sauce|\bwafer (biscuit|roll)|\btoast\b|\boreo\b|parle.?g|\bmarie\b|digestive|bourbon|bulgur|couscous|\bfrankie\b|\bwrap\b|\bmomos?\b/,
  milk:/milk|\bcurd\b|\bdahi\b|yogh?urt|paneer|cheese|butter(?!scotch|fly)|\bghee\b|cream\b|\blassi\b|chaas|\bkhoy?a\b|\bmawa\b|kulfi|whey|raita|shrikhand|rabri|\bkheer\b|casein|lactose|rasmalai|\bbarfi\b|gulab jamun/,
  lactose:/milk|cream\b|\bkhoy?a\b|\bmawa\b|kulfi|rabri|\bkheer\b|rasmalai|condensed/,
  egg:/\beggs?\b|omelette|mayonnaise|\banda\b/, fish:/\bfish\b|salmon|\btuna\b|sardine|mackerel|anchov|rohu|hilsa|pomfret|surmai|bangda/, shell:/prawn|shrimp|\bcrab|lobster|\bsquid|\bclam|oyster|mussel/,
  peanut:/peanut|groundnut|moongfali|chikki/, nuts:/almond|badam|cashew|\bkaju\b|walnut|akhrot|pista|pistachio|hazelnut|mixed nuts|dry ?fruit|\bnuts\b/, soy:/\bsoya?\b|tofu|edamame|\bmiso\b|soybean|nutrela/, sesame:/sesame|\btil\b|tahini|gingelly|hummus/,
  organ:/\bliver\b|kidney (?!bean)|\bbrain\b|gizzard|\bkaleji\b/, purine:/sardine|anchov|mackerel|bangda|herring/, red:/mutton|\blamb\b|\bbeef\b|\bpork\b|bacon|\bham\b|sausage|salami|pepperoni/, cured:/bacon|\bham\b|sausage|salami|pepperoni/,
  oxalate:/spinach|palak|beet(root)?|almond|cashew|peanut|\bnuts\b|cocoa|chocolate|wheat bran|rhubarb|\btea\b|chai\b/, alcohol:/\bbeer\b|\bwine\b|whisk|\brum\b|vodka|\bgin\b|brandy|breezer/, beer:/\bbeer\b/, tea:/\btea\b|\bchai\b|coffee|nescaf/,
  sweetdrink:/\bcola\b|pepsi|\bcoke\b|thums up|sprite|\bfanta\b|limca|mountain dew|mirinda|frooti|maaza|slice mango|\bsoda\b(?! water)|energy drink|red bull|sting energy|appy fizz|sharbat|nectar|squash|\bjuice\b|lemonade|rose syrup|iced tea/, trans:/vanaspati|dalda|hydrogenated|margarine/, chocolate:/chocolate|cocoa|\bchoco/, spicy:/chilli|spicy|vindaloo|schezwan|pepper fry|chicken 65/,
};
const NOT_IT = /(?:coconut|almond|soya?|oat|rice|cashew|peanut|nut) (?:milk|butter|cream)|(?:cocoa|shea) butter|cream of tartar|egg ?less|egg ?plant|gluten.?free|dairy.?free|lactose.?free|milk.?free|nut.?free|butter ?beans?|water ?chestnuts?|no added soya?|wheat.?free|ginger ale|non.?hydrogenated|not hydrogenated/g;
function nameTags(text){
  const raw = String(text).toLowerCase(), t = raw.replace(NOT_IT,' '), out = Object.keys(NAME_TAGS).filter(k=> NAME_TAGS[k].test(t));
  if(/almond (milk|butter)|cashew (milk|butter|cream)/.test(raw)) out.push('nuts'); if(/peanut butter/.test(raw)) out.push('peanut','oxalate'); if(/soya? (milk|butter|cream)/.test(raw)) out.push('soy'); if(/oat milk/.test(raw)) out.push('oats');
  if(/\boats?\b|oatmeal/.test(raw) && !/gluten.?free/.test(raw)) out.push('oats');
  return [...new Set(out)];
}

/* ---------- Food rules ----------
   A portion is "high" at 20% of a day's limit and "very high" at 40%, the FDA's label rule doubled for the stronger warning. */
const LEVELS = {good:0,unknown:1,okay:1.5,ask:2,watch:3,limit:4,avoid:5};
const VERDICT = {good:['Good fit','ok'],okay:['Okay now and then','none'],unknown:['Not enough information','none'],ask:['Ask your doctor','none'],watch:['Watch the portion','mid'],limit:['Limit','high'],avoid:['Avoid','high']};
const HIGH = {sodium:[460,920,2300,'mg','sodium'],satFat:[4,8,20,'g','saturated fat'],added:[5,10,50,'g','added sugar']};
const round1 = v=> v >= 10 ? Math.round(v) : Math.round(v*10)/10;
/* f: {name, n (nutrients in this portion), tags, miss, dish, whole}, conds: ids. today: what has been eaten, limits: the person's own daily limits. */
function checkFood(f,conds,today,limits){
  const n = f.n, has = t=> f.tags.includes(t), reasons = [], miss = new Set(), add = (c,level,text,s,k)=> reasons.push({c,level,text,s,k});
  const on = (...l)=> l.find(c=> conds.includes(c)), needs = k=>{ if(f.miss.includes(k)){ miss.add(k); return false; } return true; };
  // When a packet gives only total sugar, count it as added unless the food is plain milk or fruit.
  const plain = f.fruit || has('milk') && !has('chocolate') && !/sweet|flavou?r|mango|strawberry|vanilla|shake|ice cream|kulfi/i.test(f.name), added = f.miss.includes('addedSugar') && !f.miss.includes('sugar') ? plain ? 0 : n.sugar : n.addedSugar;
  const high = (c,k,why,s,strict)=>{ if(k === 'added' ? f.miss.includes('addedSugar') && f.miss.includes('sugar') && !has('sweetdrink') && n.carbs > 5 ? (miss.add('addedSugar'),true) : false : !needs(k)) return; const h = HIGH[k], v = k === 'added' ? added : n[k], lv = v >= h[1] ? 'limit' : v >= h[0]*(strict||1) ? 'watch' : ''; if(lv && !reasons.some(z=> z.k === k && LEVELS[z.level] >= LEVELS[lv])) add(c,lv,`${lv === 'limit' ? 'Very high' : 'High'} in ${h[4]}: ${round1(v)} ${h[3]} in this portion. ${why}`,s,k); };
  const refined = (c,why,s)=>{ if(n.carbs < 25) return; if(n.carbs >= 75) add(c,'watch',`A large carb portion: ${Math.round(n.carbs)} g. ${why}`,s); else if(needs('fiber') && n.fiber < n.carbs*.08 && !f.fruit) add(c,'watch',`Mostly refined carbs: ${Math.round(n.carbs)} g with only ${round1(n.fiber)} g fibre. ${why}`,s); };
  let c;
  if(c = on('diabetes','sugar')){
    high(c,'added','Sugar raises blood glucose quickly.','plate'); refined(c,'Whole grains, dal and vegetables raise blood sugar less.','plate');
    if(has('sweetdrink')) add(c,'limit','Sweet drinks, juice included, raise blood sugar fast.','plate');
  }
  if(c = on('bp')) high(c,'sodium','Too much salt raises blood pressure.','aha');
  if(c = on('heart')){ high(c,'sodium','Less salt protects the heart.','who'); high(c,'satFat','It can raise LDL cholesterol.','satfat'); }
  if(c = on('ldl')) high(c,'satFat','It can raise LDL cholesterol.','satfat');
  if((c = on('heart','ldl','bp')) && has('trans')) add(c,'limit','Contains hydrogenated fat, which can be a source of trans fat.','who');
  if((c = on('heart','ldl')) && has('cured')) add(c,'limit','Cured meats are high in salt and saturated fat.','satfat');
  if(c = on('tg')){ high(c,'added','Sugar can raise triglycerides.','who'); if(has('sweetdrink')) add(c,'limit','Sweet drinks are mostly sugar.','who'); if(has('alcohol')) add(c,'limit','Alcohol can raise triglycerides.','ldl'); }
  if(c = on('liver')){ high(c,'added','Sugar adds to liver fat.','liver'); high(c,'satFat','Limiting it is advised in fatty liver.','liver'); if(has('sweetdrink')) add(c,'avoid','Sugary drinks should be avoided with fatty liver.','liver'); if(has('alcohol')) add(c,'avoid','Alcohol is discouraged with fatty liver.','liver'); }
  if(c = on('bp','diabetes')) if(has('alcohol')) add(c,'limit','Drinking less, or not at all, is advised.','aha');
  if(c = on('uric')){
    if(has('organ')) add(c,'avoid','Organ meats are very high in purines, which become uric acid.','mayogout'); if(has('purine')) add(c,'limit','This fish is high in purines.','mayogout'); else if(has('shell') || /\btuna\b/i.test(f.name)) add(c,'watch','Shellfish and tuna are higher in purines.','mayogout');
    if(has('beer')) add(c,'avoid','Beer raises the risk of gout attacks.','mayogout'); else if(has('alcohol')) add(c,'limit','Limiting alcohol is advised with gout.','gout'); if(has('red')) add(c,'watch','Red meat is higher in purines than dal, eggs or milk.','mayogout'); if(has('sweetdrink')) add(c,'limit','Sweet drinks and juices can raise uric acid.','mayogout');
  }
  if(c = on('stones')){ if(has('oxalate')) add(c,'watch','High in oxalate, which forms the most common kind of stone. Ask which kind yours was.','stones'); high(c,'sodium','More salt raises the chance of stones.','stones'); }
  if(c = on('kidney')){ high(c,'sodium','Below 2,000 mg a day is advised.','kdigo'); if(n.protein >= 20) add(c,'ask',`${Math.round(n.protein)} g protein. How much is right depends on your kidney stage.`,'kdigo'); if(n.potassium >= 400) add(c,'ask',`${Math.round(n.potassium)} mg potassium. Some people with kidney disease must limit it, others shouldn’t.`,'kdigo'); }
  if(c = on('iron')) if(has('tea')) add(c,'watch','Tea and coffee cut iron absorption. Keep them an hour away from meals.','iron');
  if(c = on('reflux')){ if(n.fat >= 20) add(c,'watch',`High in fat: ${Math.round(n.fat)} g. Fatty meals trigger reflux in some people.`,'reflux'); [['spicy','Spicy food'],['chocolate','Chocolate'],['alcohol','Alcohol'],['tea','Tea and coffee']].forEach(([t,w])=>{ if(has(t)) add(c,'watch',`${w} can trigger reflux in some people. Notice whether it does for you.`,'reflux'); }); }
  if(c = on('lactose')) if(has('lactose')) add(c,'limit','Contains milk with its lactose. Curd and hard cheese are usually easier.','lactose');
  if(c = on('pregnant')){ if(has('alcohol')) add(c,'avoid','It’s safest to avoid alcohol in pregnancy.','pregnancy'); if(has('organ')) add(c,'avoid','Liver has too much vitamin A for pregnancy.','pregnancy'); if(n.caffeine >= 50) add(c,'watch',`${Math.round(n.caffeine)} mg caffeine. The limit in pregnancy is 200 mg a day.`,'pregnancy'); if(has('shell') || has('fish')) add(c,'watch','Only if it’s fully cooked.','pregnancy'); }
  if(c = on('warfarin')){ if(n.vitK >= 60) add(c,'ask',`High in vitamin K: ${Math.round(n.vitK)} mcg. Don’t suddenly eat much more or less of foods like this.`,'warfarin'); if(has('alcohol')) add(c,'ask','Ask your doctor about alcohol with this medicine.','warfarin'); }
  // Reactions: finding it is certain enough to say avoid; not finding it is not enough to say it's safe.
  const REACT = {celiac:['gluten','gluten','celiac'],'a-gluten':['gluten','wheat','app'],'a-peanut':['peanut','peanut','app'],'a-nuts':['nuts','tree nuts','app'],'a-milk':['milk','milk','app'],'a-egg':['egg','egg','app'],'a-soy':['soy','soy','app'],'a-fish':['fish','fish','app'],'a-shell':['shell','shellfish','app'],'a-sesame':['sesame','sesame','app']};
  const unsure = []; Object.keys(REACT).forEach(k=>{ if(!conds.includes(k)) return; const [tag,word,s] = REACT[k]; if(has(tag)) add(k,'avoid',`Usually contains ${word}.`,s); else if(k === 'celiac' && has('oats')) add(k,'watch','Oats are often mixed with wheat. Choose ones labelled gluten-free.',s); else if(!f.whole) unsure.push(word); });
  if(unsure.length) reasons.push({c:'',level:'unknown',text:f.dish ? `The usual recipe has no ${unsure.join(' or ')}, but recipes and kitchens vary. Check before eating.` : `There’s no sign of ${unsure.join(' or ')} in its name, but only the label can tell you. Check before eating.`,s:'app',react:true});
  // The rest of the day, against the person's own limits.
  if(today && limits) [['sodium','sodiumLimit',['bp','heart','kidney','stones']],['satFat','satFatLimit',['ldl','heart','liver']],['added','addedSugarLimit',['diabetes','sugar','tg','liver']]].forEach(([k,g,cs])=>{ const who = on(...cs), lim = limits[g], v = k === 'added' ? added : n[k], had = k === 'added' ? today.addedSugar : today[k]; if(who && lim > 0 && v >= HIGH[k][0]*.4 && had+v > lim && !reasons.some(q=> q.level === 'limit' && q.text.includes(HIGH[k][4]))) add(who,'watch',`It would take today’s ${HIGH[k][4]} to ${Math.round(had+v)} ${HIGH[k][3]}, over your limit of ${lim}.`,'app'); });
  // Good points, only said when they matter to this person.
  const plus = []; if(on('iron') && n.iron >= 3) plus.push(`${round1(n.iron)} mg iron`); if(on('b12') && n.vitB12 >= .5) plus.push(`${round1(n.vitB12)} mcg vitamin B12`); if(on('vitd') && n.vitD >= 2) plus.push(`${round1(n.vitD)} mcg vitamin D`); if(on('diabetes','sugar','ldl','liver','heart','tg') && n.fiber >= 5) plus.push(`${round1(n.fiber)} g fibre`); if(on('diabetes','sugar','liver') && n.protein >= 12 && !on('kidney')) plus.push(`${Math.round(n.protein)} g protein`);
  const words = {sodium:'salt',satFat:'saturated fat',addedSugar:'added sugar',fiber:'fibre',sugar:'sugar'}; if(miss.size) reasons.push({c:'',level:'unknown',text:`Its label doesn’t give ${[...miss].map(k=> words[k]||k).join(' or ')}, so this can’t be fully checked.`,s:'app'});
  // Passing the rules isn't the same as being a healthy food, so say so when it's rich, salty or sweet.
  const dense = f.grams > 0 && n.kcal/f.grams > 4.3 && n.kcal > 30 && !has('nuts') && !has('peanut'), rich = [n.sodium >= 700 && 'salty',n.satFat >= HIGH.satFat[0] && 'high in saturated fat',added >= HIGH.added[0] && 'sugary',dense && 'packed with calories'].filter(Boolean);
  if(rich.length && !reasons.some(z=> LEVELS[z.level] >= LEVELS.watch)) reasons.push({c:'',level:'okay',text:`It doesn’t break your food rules at this amount, but it’s ${rich.join(' and ')}. Keep it small and occasional.`,s:'app'});
  let level = reasons.reduce((m,q)=> LEVELS[q.level] > LEVELS[m] ? q.level : m,'good'); const care = conds.filter(k=> CAUTIOUS.includes(k)); if(LEVELS[level] < LEVELS.ask && care.length) { level = 'ask'; reasons.push({c:care[0],level:'ask',text:`Nothing stands out, but what’s right for you depends on your own case (${care.map(k=> COND[k][1].toLowerCase()).join(', ')}).`,s:'app'}); }
  return {level,reasons:reasons.sort((a,b)=> LEVELS[b.level]-LEVELS[a.level]),plus};
}

/* ---------- Guides ---------- eat more, go easy, move, see a doctor, sources */
const GUIDES = {
  sugar:['High blood sugar and diabetes',['Fill half the plate with vegetables, a quarter with dal, egg, fish, chicken or paneer, and a quarter with roti, rice or millets.','Choose whole grains and pulses over maida and polished rice. Their fibre slows the rise in blood sugar.','Water, plain chaas or unsweetened tea in place of sweet drinks.'],['Sweets, sugary tea, soft drinks and juice.','Large helpings of rice, potato, bread and noodles.'],['Regular walking and strength training both help the body use glucose.'],['HbA1c of 6.5% or more, or fasting glucose of 126 or more.','Great thirst, passing urine often, weight loss without trying, or blurred vision.','If you take diabetes medicine, ask before big changes to food, fasting or exercise: sugar can drop too low.'],['plate','ada']],
  bp:['High blood pressure',['Vegetables, fruit, pulses, nuts and low-fat curd.','Flavour food with lemon, herbs, garlic and spices in place of some salt.'],['Pickle, papad, namkeen, instant noodles, chips, sauces and restaurant gravies.','Aim below 2,300 mg sodium a day, and ideally towards 1,500 mg. A teaspoon of salt is about 2,300 mg.','Alcohol.'],['Regular moderate activity such as brisk walking lowers blood pressure.'],['A reading of 140/90 or more, more than once.','Above 180/120: contact a doctor straight away. With chest pain, breathlessness, weakness or trouble speaking, go to emergency.'],['aha','harvardbp','who']],
  ldl:['High cholesterol and heart health',['Oats, dal, beans, vegetables and fruit for fibre.','Unsaturated oils such as groundnut, mustard, sesame and sunflower in place of ghee, butter and vanaspati.','Nuts, seeds and fatty fish.'],['Ghee, butter, cream, full-fat paneer and cheese, coconut oil, fatty and cured meat. Aim for under 6% of calories from saturated fat, about 13 g on 2,000 kcal.','Anything made with vanaspati or hydrogenated fat.'],['Staying active helps raise HDL.'],['LDL of 160 or more, or 100 or more with diabetes or heart disease.','Chest pain or breathlessness needs emergency care.'],['satfat','ldl','hdl']],
  tg:['High triglycerides',['Whole foods, vegetables, pulses and fish.'],['Sugar, sweet drinks, sweets and refined flour.','Alcohol.'],['Regular activity and losing extra weight both help.'],['A result of 200 or more.','Severe stomach pain with very high triglycerides needs emergency care.'],['ldl','who']],
  liver:['Fatty liver',['A Mediterranean-style pattern: vegetables, pulses, whole grains, nuts, fish and unsaturated oils.','Coffee without sugar has been linked with less liver damage in observational studies. That isn’t proof.'],['Sugary drinks: avoid them.','Ultra-processed food high in sugar and saturated fat.','Alcohol.'],['More than 150 minutes a week of moderate activity, or 75 minutes of hard activity.'],['Liver tests that stay high, yellow eyes or skin, or a swollen belly.'],['liver']],
  uric:['Gout and high uric acid',['Dal, eggs, low-fat milk and curd for protein. High-purine vegetables such as spinach haven’t been shown to raise gout risk.','Plenty of water.'],['Liver, kidney and other organ meats.','Sardines, anchovies, shellfish and large amounts of red meat.','Beer, spirits and sweet drinks.'],['Lose extra weight gradually.'],['A hot, swollen, very painful joint, especially with fever.','Food alone is often not enough for gout, so see a doctor.'],['gout','mayogout']],
  kidney:['Kidney disease',['Your plan depends on your stage and your blood tests, so make it with a doctor or renal dietitian.'],['Salt: below 2,000 mg sodium a day is advised.','High-protein diets. In moderate to severe kidney disease about 0.8 g protein per kg of body weight is suggested, and no more than 1.3 g.','Don’t limit potassium or phosphorus unless you’ve been told to.'],['Ask what kind and how much is right for you.'],['eGFR below 60, or urine albumin above 30.','Less urine, swelling, or breathlessness.'],['kdigo','kidney']],
  stones:['Kidney stones',['Enough water: it’s the most important step.','Normal amounts of calcium from food. It doesn’t cause the common stones and can help prevent them.'],['Salt.','For calcium oxalate stones: spinach, nuts, peanuts and wheat bran.','Large amounts of meat.'],['No special limits once you’re well.'],['Severe pain, fever, or blood in urine.'],['stones','oxalate']],
  iron:['Low iron and anaemia',['Lean meat, eggs, dal, chana, soybean, greens and iron-fortified foods.','Add vitamin C, such as lemon, amla, guava or tomato, with plant sources of iron.'],['Tea and coffee within an hour of meals.'],['Take it gently if you feel breathless or dizzy.'],['Haemoglobin below 13 for men or 12 for women, or ferritin below 15. The cause has to be found, not just the iron topped up.','Black stools, heavy periods, chest pain or fainting.'],['hb','ferritin','iron']],
  b12:['Low vitamin B12',['Milk, curd, paneer, eggs, fish and meat. Plants have almost none, so vegetarians and vegans are at higher risk.','Cereals or soy milk fortified with B12.'],['Nothing in particular.'],['No special limits.'],['A result below 180.','Numbness, tingling, poor balance or memory trouble: don’t wait.'],['b12']],
  vitd:['Low vitamin D',['Oily fish, egg yolk and fortified milk or oil. Food rarely supplies enough by itself.'],['High-dose vitamin D without testing. Too much can be harmful.'],['Being outdoors helps the skin make vitamin D.'],['A result below 12, or above 50.','Bone pain or muscle weakness.'],['vitd']],
  thyroid:['Underactive thyroid',['A normal balanced diet. No food has been shown to make the thyroid work better.','Iodised salt, in normal amounts.'],['Iodine or kelp supplements.','Soy close to the time you take thyroid medicine. Ask your pharmacist how to space it, and calcium and iron too.'],['Regular activity helps with energy and weight.'],['TSH above 10, or any abnormal TSH if you’re pregnant or trying to be.'],['thyroid','racgp','tsh']],
  reflux:['Acid reflux',['Smaller meals, at least 3 hours before lying down.'],['Your own triggers. Common ones are fatty and spicy food, tomato, citrus, chocolate, coffee, mint and alcohol.'],['Avoid hard exercise straight after eating.'],['Trouble swallowing, vomiting blood, black stools, weight loss, or chest pain.'],['reflux']],
  celiac:['Coeliac disease',['Naturally gluten-free foods: rice, millets such as jowar, bajra and ragi, maize, dal, vegetables, fruit, milk, eggs, fish and meat.'],['All wheat, barley and rye, for life: atta, maida, sooji, bread, biscuits, noodles and most beer.','Hidden sources such as soy sauce, malt and some spice mixes. Read every label.'],['No special limits.'],['Before you stop gluten, if you haven’t been tested: stopping early can hide the disease.'],['celiac']],
  lactose:['Lactose intolerance',['Curd and hard cheese, which have less lactose, and lactose-free milk.','Other calcium sources if you avoid milk.'],['Large amounts of milk, cream, kheer, kulfi and khoya at one time.'],['No special limits.'],['Weight loss, blood in stools, or symptoms that don’t settle.'],['lactose']],
  pregnant:['Pregnancy',['Regular balanced meals, and the supplements your doctor gives you.'],['Alcohol. Liver. Raw shellfish. Supplements that contain vitamin A.','More than 200 mg caffeine a day, about two mugs of instant coffee.'],['Ask your doctor what’s right for you.'],['Any abnormal test. The limits used for other adults don’t apply.'],['pregnancy']],
  warfarin:['Taking warfarin',['Keep the amount of green leafy vegetables about the same from week to week. You don’t need to stop them.'],['Sudden big changes in diet.','New supplements or herbal products without asking.'],['Avoid activities with a high risk of injury.'],['Unusual bleeding or bruising, or a blow to the head.'],['warfarin']],
  'x-muscle':['Building muscle',['Protein at every meal: dal, curd, paneer, soy, eggs, fish or chicken. Three to six meals a day works well.','Slightly more food than you burn. Aim to gain about 0.25 to 0.5% of your weight a week.','Carbs before training, for energy.'],['A big surplus. Past that pace, more of what you gain is fat.'],['10 to 20 hard sets a week for each muscle, spread over two or more days.','Stop with 1 to 3 reps left in you on most sets, and add reps or weight over time.','Rest more than a minute between sets, and sleep 7 hours or more.'],['Before you start, if you have heart, kidney, joint or blood pressure trouble.','Sharp pain, chest pain, fainting, or very dark urine after training needs urgent care.'],['gain','volume','resttime','sleep']],
  'x-cut':['Losing fat, keeping muscle',['Lose about 0.5 to 1% of your weight a week.','Keep protein high and fill up on vegetables, pulses and fruit.'],['Crash diets. Faster loss costs more muscle.'],['Keep lifting as heavy as you can. Walking is an easy way to burn more.'],['Before dieting if you’re under 18, pregnant, underweight, on diabetes medicine, or have had an eating disorder.'],['cutting']],
  'x-supp':['Supplements worth knowing',['Creatine: 3 to 5 g a day helps with lifting and sprints. It’s well studied in healthy people.','Caffeine: up to 200 mg before training is considered safe for healthy adults.','Whey: just a handy way to reach your protein. Food works as well.'],['Fat burners, testosterone boosters and anything that hides its amounts.','More than 400 mg of caffeine a day, or any close to bedtime.'],['Food, sleep and steady training matter far more than any supplement.'],['Before creatine if you have kidney disease. It can also raise a creatinine blood test, so tell the lab or doctor.','Before any supplement if you’re pregnant or take medicine.'],['creatine','caffeine']],
  'x-teen':['Eating and training as a teenager',['Regular meals, breakfast included. A growing body needs plenty of food.','Protein, grains, vegetables, fruit, and milk, curd or another calcium food every day.','Sleep 8 to 10 hours a night.'],['Dieting, skipping meals and diet pills. In teenagers they raise the risk of eating disorders and of gaining weight later.','Supplements and energy drinks. Food does the job.'],['An hour of activity a day on average, with something that strengthens muscle on 3 days a week.','Learn to lift from a trained adult. Get the movement right with light weights first, and don’t test your heaviest single lift.'],['If you’re worried about your weight, or food or your body is on your mind a lot. Tell a parent or doctor early.','Fainting, missed periods, chest pain, or pain that doesn’t go away.','Before lifting, if you have a heart condition, high blood pressure or seizures.'],['teenlift','teendiet','teenmove','teensleep']],
  'x-base':['A healthy plate',['At least 25 g of fibre a day from vegetables, fruit, pulses and whole grains.','A mix of dal, milk or curd, eggs, fish, meat or soy for protein.'],['Added sugar: below 10% of calories, and below 5% is better.','Saturated fat: below 10% of calories.','Salt: below 5 g a day, about a teaspoon, and iodised.'],['Move every day, and strength train if you’ve been cleared to.'],['Anything new, severe or lasting.'],['who','whofat','nin']],
  'x-label':['Reading a food label',['Look at the serving size first. All the numbers depend on it.','Choose products with more fibre and protein for the same calories.'],['5% of the daily value or less is low; 20% or more is high.','20% means about 460 mg sodium, 4 g saturated fat or 10 g added sugar.'],[],[],['fda']],
  'x-energy':['Where calories go',['Protein costs the most energy to digest, about 20 to 30% of its calories. Carbs cost 5 to 10% and fat 0 to 3%.'],['Relying on that alone. It’s a small part of the day.'],['Everyday movement often burns more than a workout does.'],['Before a very low calorie diet.'],['tef']],
};
const GUIDE_FOR = {diabetes:'sugar',heart:'ldl'};

/* ---------- Nutrients ----------
   w: what it does, lo: too little, hi: too much. rda: [men, women] for adults; est: true when it's an "adequate intake", used when there isn't enough evidence for an RDA.
   ul: safe upper limit for adults. only: what that limit counts, when it isn't everything eaten. no: why there is no limit. */
const ODS = p=> `https://ods.od.nih.gov/factsheets/${p}-HealthProfessional/`, NINRDA = ['ICMR-NIN, nutrient requirements for Indians 2020','https://www.nin.res.in/rdabook/brief_note.pdf'], NIH = (n,p)=> [`US National Institutes of Health, ${n}`,ODS(p)];
const NOUL = 'No upper limit has been set, because high intakes haven’t been shown to cause harm.';
const NUTRIENTS = {
  protein:{w:'Builds and repairs muscle, skin, hair, enzymes and hormones, and keeps you full.',lo:'Muscle loss, slow healing and frequent illness.',hi:'Usually fine for healthy people. With kidney disease, ask your doctor how much is right.',no:'No upper limit has been set for healthy adults.',s:[SOURCES.nin]},
  carbs:{w:'The body’s main fuel, for the brain and for hard exercise.',lo:'Tiredness and weaker workouts.',hi:'The type matters more than the amount: choose whole grains, pulses, fruit and vegetables.',no:'No upper limit has been set.',s:[SOURCES.whofat]},
  fat:{w:'Carries vitamins A, D, E and K, builds cell walls, and stores energy.',lo:'Dry skin and poor absorption of some vitamins.',hi:'Fat has more than twice the calories of protein or carbs, so it adds up quickly.',no:'No upper limit has been set. The World Health Organization suggests about 30% of calories or less.',s:[SOURCES.who]},
  fiber:{w:'Feeds good gut bacteria, keeps bowels regular, and slows the rise in blood sugar.',rda:[25,25],atleast:1,lo:'Constipation and quicker hunger.',hi:'A sudden jump can cause gas and bloating, so increase it slowly with water.',no:'No upper limit has been set.',s:[SOURCES.whofat]},
  sugar:{w:'Quick energy. This counts natural sugar in fruit and milk as well as added sugar.',lo:'Your body doesn’t need sugar itself.',hi:'It’s added sugar that matters most.',no:'No limit is set for total sugar, only for added sugar.',s:[SOURCES.fda]},
  addedSugar:{w:'Sugar put in during cooking or manufacturing, honey and jaggery included. It gives calories and little else.',lo:'There’s no need for any.',hi:'Weight gain, tooth decay and higher triglycerides.',limit:1,s:[SOURCES.who]},
  satFat:{w:'A type of fat, solid at room temperature. The body makes all it needs.',lo:'There’s no need for any from food.',hi:'It can raise LDL cholesterol.',limit:1,s:[SOURCES.satfat,SOURCES.whofat]},
  mufa:{w:'An unsaturated fat that can help LDL cholesterol when it replaces saturated fat.',no:'No separate target or limit has been set.',s:[SOURCES.satfat]},
  pufa:{w:'Unsaturated fats, including omega-3 and omega-6, that the body can’t make itself.',no:'No separate limit has been set.',s:[SOURCES.satfat]},
  omega3Ala:{w:'A plant omega-3 the body can’t make. A little is turned into EPA and DHA.',rda:[1.6,1.1],est:1,lo:'Rough, scaly skin, though a true shortage is rare.',no:'No upper limit has been set.',s:[NIH('omega-3','Omega3FattyAcids')]},
  omega3Epa:{w:'An omega-3 found in oily fish that supports the heart.',no:'No RDA has been set. The US FDA advises no more than 5 g a day of EPA and DHA together from supplements.',s:[NIH('omega-3','Omega3FattyAcids')]},
  omega3Dha:{w:'An omega-3 found in oily fish. It’s part of the brain and eyes.',no:'No RDA has been set. The US FDA advises no more than 5 g a day of EPA and DHA together from supplements.',s:[NIH('omega-3','Omega3FattyAcids')]},
  omega6La:{w:'An essential omega-6 fat, common in seed oils and nuts, used in skin and cell walls.',no:'No upper limit has been set.',s:[SOURCES.satfat]},
  cholesterol:{w:'A waxy substance found only in animal foods. The liver makes all the body needs.',lo:'There’s no need for any from food.',no:'No RDA or upper limit is given here. For most people saturated fat affects blood cholesterol more.',s:[SOURCES.satfat]},
  vitA:{w:'Eyesight, especially in dim light, plus skin and immunity.',rda:[1000,840],ul:3000,only:'ready-made vitamin A from liver, other animal foods and supplements. The beta-carotene in carrots, greens and mango has no upper limit',lo:'Trouble seeing in the dark, dry eyes and more infections.',hi:'Headache, liver damage, and harm to an unborn baby.',s:[NINRDA,NIH('vitamin A','VitaminA')]},
  vitB1:{w:'Turns carbs into energy and keeps nerves working.',rda:[1.2,1.1],lo:'Tiredness, confusion, and tingling hands or feet.',no:NOUL,s:[NIH('thiamin','Thiamin')]},
  vitB2:{w:'Releases energy from food and keeps skin and eyes healthy.',rda:[1.3,1.1],lo:'Cracks at the corners of the mouth and a sore tongue.',no:NOUL,s:[NIH('riboflavin','Riboflavin')]},
  vitB3:{w:'Turns food into energy and supports skin and nerves.',rda:[16,14],ul:35,only:'niacin from supplements and fortified food, not what’s naturally in food',lo:'Rash, diarrhoea and confusion in severe shortage.',hi:'Flushing, and at high doses liver damage.',s:[NIH('niacin','Niacin')]},
  vitB5:{w:'Helps make energy, hormones and cholesterol.',rda:[5,5],est:1,lo:'Rare: numb, burning hands and feet.',no:NOUL,s:[NIH('pantothenic acid','PantothenicAcid')]},
  vitB6:{w:'Used in over 100 reactions, including making brain chemicals and haemoglobin.',rda:[1.3,1.3],ul:100,lo:'Anaemia, rash and low mood.',hi:'Nerve damage from high-dose supplements. Europe sets a much lower limit of 12 mg.',s:[NIH('vitamin B6','VitaminB6')]},
  vitB7:{w:'Helps the body use fat, carbs and protein.',rda:[30,30],est:1,lo:'Rare: thinning hair and a rash.',no:'No upper limit has been set. High doses can give wrong lab results, so tell your doctor if you take it.',s:[NIH('biotin','Biotin')]},
  vitB9:{w:'Makes DNA and red blood cells. It’s vital in early pregnancy.',rda:[300,220],ul:1000,only:'folic acid from supplements and fortified food, not the folate naturally in food',lo:'Anaemia, tiredness and mouth sores.',hi:'Too much folic acid can hide a lack of vitamin B12.',s:[NINRDA,NIH('folate','Folate')]},
  vitB12:{w:'Keeps nerves healthy and makes red blood cells and DNA. Plants have almost none.',rda:[2.2,2.2],lo:'Tiredness, tingling, poor balance and memory trouble.',no:'No upper limit has been set, because it has a low risk of harm.',s:[NINRDA,NIH('vitamin B12','VitaminB12')]},
  vitC:{w:'Makes collagen for skin and healing, and helps absorb iron from plants.',rda:[80,65],ul:2000,lo:'Bleeding gums, bruising and slow healing.',hi:'Diarrhoea and stomach cramps.',s:[NINRDA,NIH('vitamin C','VitaminC')]},
  vitD:{w:'Helps absorb calcium for bones, and supports muscles. Skin makes it in sunlight.',rda:[15,15],ul:100,lo:'Weak bones and muscle weakness.',hi:'Too much calcium in the blood: nausea, confusion and kidney damage.',s:[NIH('vitamin D','VitaminD')]},
  vitE:{w:'Protects cells from damage.',rda:[15,15],ul:1000,only:'vitamin E from supplements, not from food',lo:'Rare: nerve and muscle damage.',hi:'A higher chance of bleeding.',s:[NIH('vitamin E','VitaminE')]},
  vitK:{w:'Lets blood clot and supports bones.',rda:[120,90],est:1,lo:'Easy bruising and bleeding.',no:'No upper limit has been set. With warfarin, keep your intake steady.',s:[NIH('vitamin K','VitaminK')]},
  calcium:{w:'Builds bones and teeth, and lets muscles and nerves work.',rda:[1000,1000],ul:2500,ul51:2000,lo:'Weaker bones over the years.',hi:'Constipation, and a higher chance of kidney stones.',s:[NINRDA,NIH('calcium','Calcium')]},
  iron:{w:'Carries oxygen in the blood and muscles.',rda:[19,29],ul:45,lo:'Tiredness, breathlessness and pale skin.',hi:'Stomach pain and constipation. Very large doses are poisonous, so keep tablets away from children.',s:[NINRDA,NIH('iron','Iron')]},
  magnesium:{w:'Used in over 300 reactions, including muscles, nerves and blood sugar.',rda:[440,370],ul:350,only:'magnesium from supplements and medicines, not from food',lo:'Cramps, weakness and tiredness.',hi:'Diarrhoea, from supplements.',s:[NINRDA,NIH('magnesium','Magnesium')]},
  potassium:{w:'Balances sodium, lowers blood pressure, and keeps muscles and the heart working.',rda:[3400,2600],est:1,lo:'Weakness and cramps.',no:'No limit is given for food in healthy people. With kidney disease, ask your doctor.',s:[NIH('potassium','Potassium')]},
  sodium:{w:'Controls fluid and lets nerves and muscles work. Most comes from salt.',lo:'Rare from food. Long, sweaty exercise can cause it.',hi:'Higher blood pressure.',limit:1,s:[SOURCES.who,SOURCES.aha]},
  zinc:{w:'Immunity, healing, taste and making DNA.',rda:[17,13],ul:40,lo:'Slow healing, more infections and loss of taste.',hi:'Nausea, and over time too little copper.',s:[NINRDA,NIH('zinc','Zinc')]},
  phosphorus:{w:'Builds bones and teeth, and stores energy in cells.',rda:[700,700],ul:4000,lo:'Rare: weakness and bone pain.',hi:'Mainly a problem with kidney disease.',s:[NIH('phosphorus','Phosphorus')]},
  chloride:{w:'Works with sodium to balance fluid, and makes stomach acid.',rda:[2300,2300],est:1,ul:3600,lo:'Rare, except after a lot of vomiting.',hi:'It usually comes with too much salt.',s:[['National Academies, water, potassium, sodium and chloride','https://www.nationalacademies.org/read/10925/chapter/3']]},
  copper:{w:'Makes energy, connective tissue and red blood cells.',rda:[.9,.9],ul:10,lo:'Anaemia and more infections.',hi:'Stomach pain and liver damage.',s:[NIH('copper','Copper')]},
  manganese:{w:'Helps make energy and bone, and protects cells.',rda:[2.3,1.8],est:1,ul:11,lo:'Very rare.',hi:'High intakes are common on diets rich in whole grains, nuts and tea, and harm has mostly been seen from contaminated water or workplace dust. Take care with supplements.',s:[NIH('manganese','Manganese')]},
  selenium:{w:'Supports the thyroid and protects cells.',rda:[55,55],ul:400,lo:'Rare: muscle weakness and thyroid trouble.',hi:'Hair and nail loss and garlic breath. Europe sets a lower limit of 255 mcg.',s:[NIH('selenium','Selenium')]},
  iodine:{w:'Makes thyroid hormones, which control how fast the body works.',rda:[150,150],ul:1100,lo:'A swollen thyroid and an underactive thyroid.',hi:'It can also upset the thyroid.',s:[NIH('iodine','Iodine')]},
  chromium:{w:'May help insulin work. How much it matters isn’t clear.',rda:[35,25],est:1,no:'No upper limit has been set, because there isn’t enough evidence.',s:[NIH('chromium','Chromium')]},
  molybdenum:{w:'Helps enzymes break down proteins and harmful substances.',rda:[45,45],ul:2000,lo:'Almost never happens.',hi:'Joint pain at very high intakes.',s:[NIH('molybdenum','Molybdenum')]},
  leucine:{w:'The amino acid that most strongly signals muscle to grow.',no:'No upper limit is given here. About 39 mg per kg of body weight a day is the estimated need.',kg:.039,s:[['UNU, adult leucine requirement','https://archive.unu.edu/unupress/food/8F173e/8F173E04.htm']]},
  bcaa:{w:'Leucine, isoleucine and valine: three essential amino acids used in muscle. Enough protein covers them.',no:'No separate target or limit has been set.',s:[SOURCES.nin]},
  eaa:{w:'The nine amino acids the body can’t make. Mixing dal with rice or roti gives a good balance.',no:'No separate limit has been set.',s:[SOURCES.nin]},
  choline:{w:'Used in the brain, muscles, liver and cell walls.',rda:[550,425],est:1,ul:3500,lo:'Muscle and liver damage in rare cases.',hi:'Fishy body smell, sweating and low blood pressure.',s:[NIH('choline','Choline')]},
  caffeine:{w:'A stimulant that makes you more alert and can help exercise.',lo:'There’s no need for any.',hi:'Poor sleep, jitters and a fast heartbeat. In pregnancy the limit is 200 mg.',limit:1,fixed:400,s:[['European Food Safety Authority, caffeine','https://www.efsa.europa.eu/en/topics/topic/caffeine']]},
  solubleFiber:{w:'The kind that forms a gel. It helps lower LDL cholesterol and steadies blood sugar.',no:'No separate target or limit has been set.',s:[SOURCES.whofat]},
  creatine:{w:'Helps muscles make quick energy for lifting and sprints. The body makes some itself.',no:'No RDA or upper limit has been set. Studies commonly use 3 to 5 g a day. It can raise a creatinine blood test.',s:[['International Society of Sports Nutrition, creatine','https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z']]},
};
/* Natural sources are ranked by a usual helping, so a pinch of spice can't beat a bowl of dal. */
const HELPING = {Pulses:40,Grains:50,'Nuts & seeds':30,'Leafy greens':100,Vegetables:120,Fruits:150,'Meat & poultry':100,'Fish & seafood':100,'Oils & fats':10,'Dairy & eggs':0};
const SMALL = [[/dried|dry |raisin|dates|khajoor|copra/i,30],[/tamarind|chilli|ginger|garlic|dried.*mushroom|mushroom.*dried/i,10],[/seeds?\b/i,15],[/egg yolk/i,17]];
