#!/usr/bin/env python3
"""Builds food_db.json from the sources in data/.

  ifct2017.json              lab-measured raw ingredients (per 100 g)
  raw_ingredients.txt        which of those are listed as foods in their own right
  recipes_*.txt              dishes, as raw grams per serving -> nutrients are summed
  legacy_foods.json          the app's original 332 foods; ids are kept because
                             existing diaries point at them

Every food carries src: m = measured, r = calculated from a recipe, e = estimate.
Run: python3 scripts/build_foods.py [--report]
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = ROOT / "data"
KEYS = ('kcal protein carbs fat satFat fiber sugar sodium potassium calcium iron vitA vitC addedSugar mufa pufa '
        'omega3Ala omega3Epa omega3Dha omega6La vitD vitE vitK vitB1 vitB2 vitB3 vitB5 vitB6 vitB7 vitB9 vitB12 '
        'magnesium phosphorus chloride zinc copper manganese selenium iodine chromium molybdenum choline caffeine '
        'solubleFiber creatine cholesterol leucine bcaa eaa').split()

ifct = json.loads((D / "ifct2017.json").read_text(encoding="utf-8"))
COL = {c: i for i, c in enumerate(ifct["columns"])}

# IFCT does not measure these, so they are set per food group (per 100 g).
GROUP = {
    'Milk and Milk Products': dict(vitB12=.45, choline=15, iodine=15),
    'Egg and Egg Products': dict(vitB12=1.1, choline=290, iodine=45),
    'Poultry': dict(vitB12=.35, choline=70, creatine=400),
    'Animal Meat': dict(vitB12=2.2, choline=75, creatine=430),
    'Marine Fish': dict(vitB12=2, choline=65, iodine=35, creatine=420),
    'Marine Shellfish': dict(vitB12=1.5, choline=80, iodine=40, creatine=120),
    'Marine Mollusks': dict(vitB12=3, choline=65, iodine=40),
    'Fresh Water Fish and Shellfish': dict(vitB12=1.8, choline=65, iodine=10, creatine=400),
    'Grain Legumes': dict(choline=90), 'Cereals and Millets': dict(choline=20),
    'Nuts and Oil Seeds': dict(choline=50), 'Mushrooms': dict(choline=17),
    'Green Leafy Vegetables': dict(choline=18), 'Other Vegetables': dict(choline=11),
    'Roots and Tubers': dict(choline=12), 'Fruits': dict(choline=7),
}
ANIMAL = ('Poultry', 'Animal Meat', 'Marine Fish', 'Marine Shellfish', 'Marine Mollusks', 'Fresh Water Fish and Shellfish')
OILS = {'T001': (.06, .02), 'T013': (.29, .04), 'T014': (.36, .05)}

def from_ifct(code):
    f = ifct["foods"][code]; v = lambda k: f["v"][COL[k]]
    g, animal = f["g"], f["g"] in ANIMAL or f["g"].startswith('Egg')
    mg, ug = 1e3, 1e6
    oil = g == 'Edible Oils and Fats'
    n = dict.fromkeys(KEYS, 0.0)
    n.update(kcal=900 if oil else v('enerc') / 4.184, protein=v('protcnt'), carbs=v('choavldf'), fat=v('fatce'),
             satFat=v('fasat'), fiber=v('fibtg'), sugar=v('fsugar'), sodium=v('na')*mg, potassium=v('k')*mg,
             calcium=v('ca')*mg, iron=v('fe')*mg, vitA=(v('retol') + v('cartbeq')/12)*ug, vitC=v('vitc')*mg,
             mufa=v('fams'), pufa=v('fapu'), omega3Ala=v('f18d3n3'), omega3Epa=v('f20d5n3'), omega3Dha=v('f22d6n3'),
             omega6La=v('facn6'), vitD=v('chocal')*ug if animal else 0, vitE=v('vite')*mg, vitK=v('vitk1')*ug,
             vitB1=v('thia')*mg, vitB2=v('ribf')*mg, vitB3=v('nia')*mg, vitB5=v('pantac')*mg, vitB6=v('vitb6c')*mg,
             vitB7=v('biot')*ug, vitB9=v('folsum')*ug, magnesium=v('mg')*mg, phosphorus=v('p')*mg, zinc=v('zn')*mg,
             copper=v('cu')*mg, manganese=v('mn')*mg, selenium=v('se')*ug, molybdenum=v('mo')*ug,
             solubleFiber=v('fibsol'), cholesterol=v('cholc')*mg if animal else 0, leucine=v('leu'), bcaa=v('bcaa'), eaa=v('eaa'))
    if g.startswith('Milk'): n['cholesterol'] = n['satFat'] * 4.2   # the tables leave milk cholesterol blank
    # The published file has these two columns 1,000 times too high for fish and shellfish.
    if n['vitB6'] > 10: n['vitB6'] /= 1000
    if n['vitB7'] > 200: n['vitB7'] /= 1000
    if g == 'Fruits' and n['molybdenum'] > 60: n['molybdenum'] = 0   # a few fruits are 50 times every other one; leave them out
    n['chloride'] = n['sodium'] * 1.5
    n.update(GROUP.get(g, {}))
    if code in ('N005', 'O008'): n.update(vitB12=17 if code == 'N005' else 60, choline=300)
    if g.startswith('Egg') and 'white' in f['n']: n.update(vitB12=.09, choline=1.1, iodine=1, vitB6=.005)   # the group values are for whole egg
    if code == 'M003': n.update(vitB12=1.95, choline=820, iodine=100)
    if animal: n['carbs'] = n['sugar'] = n['fiber'] = 0
    # Tables count carbohydrate as "available"; the app follows labels, where carbs include fibre.
    n['carbs'] += n['fiber']
    return n

# Ingredients IFCT does not cover. kcal P C(total) F sat fib sug Na K Ca Fe vitA vitC + extras
def X(row, added=0, **kw):
    v = [float(x) for x in row.split()]; v += [0] * (13 - len(v))
    n = dict.fromkeys(KEYS, 0.0); n.update(zip(KEYS[:13], v))
    p, f, fat = n['protein'], n['fiber'], max(0, n['fat'] - n['satFat'])
    n.update(addedSugar=n['sugar'] * added, mufa=fat*.45, pufa=fat*.4, omega6La=fat*.35, vitE=fat*.03,
             vitB1=p*.012, vitB2=p*.012, vitB3=p*.15, vitB5=p*.03, vitB6=p*.012, vitB9=f*6, magnesium=f*6+p*1.5,
             phosphorus=p*13, chloride=n['sodium']*1.5, zinc=p*.08, copper=f*.03, manganese=f*.08, selenium=p*.8,
             solubleFiber=f*.3, choline=p*2, leucine=p*.075, bcaa=p*.17, eaa=p*.38)
    if kw.get('vitB12') and not kw.get('creatine') and 'cholesterol' not in kw: n['cholesterol'] = n['satFat'] * 4.2   # dairy
    if kw.get('creatine') and 'cholesterol' not in kw: n['cholesterol'] = 75   # meat
    n.update(kw); return n
DAIRY = dict(vitB12=.5, iodine=15, choline=15, vitB2=.2)
MEAT = dict(vitB12=1.5, creatine=380, choline=75, zinc=3.5, vitB3=5)
EXTRA = {
 'salt': X('0 0 0 0 0 0 0 38758 8 24 .3', iodine=1500, chloride=59900),
 'sugar': X('387 0 100 0 0 0 100 1 2 1 .05', 1), 'honey': X('304 .3 82 0 0 .2 82 4 52 6 .4 0 .5', 1),
 'curd': X('61 3.5 4.7 3.3 2.1 0 4.7 46 155 121 .05 27 .5', **DAIRY),
 'hungcurd': X('110 9 5 6 3.8 0 5 40 150 115 .1 50', **DAIRY),
 'cream': X('240 2.6 3.5 25 16 0 3.4 40 95 80 .03 290 .6', **DAIRY),
 'butter': X('717 .9 .1 81 51 0 .1 576 24 24 0 684', vitB12=.2, vitD=.5, mufa=21, pufa=3, omega6La=2),
 'condensedmilk': X('321 7.9 54 8.7 5.5 0 54 127 371 284 .2 74 2.6', .75, **DAIRY),
 'milkpowder': X('496 26 38 27 17 0 38 371 1330 912 .5 258 8.6', vitB12=3.2, vitB2=1.2, iodine=60),
 'skimpowder': X('362 36 52 .8 .5 0 52 535 1794 1257 .3 300 7', vitB12=4, vitB2=1.5, iodine=70),
 'cheese': X('403 24 2 33 19 0 .5 653 76 710 .1 330', vitB12=1.1, zinc=3.6),
 'mozz': X('300 22 2.2 22 13 0 1 627 76 505 .4 179', vitB12=2.3, zinc=2.9),
 'parm': X('431 38 4 29 17 0 .9 1529 125 1109 .9 207', vitB12=1.4, zinc=2.8),
 'feta': X('264 14 4 21 15 0 4 917 62 493 .7 125', vitB12=1.7, zinc=2.9),
 'creamcheese': X('342 6 4 34 19 0 3 321 138 98 .4 366', vitB12=.2),
 'icecream': X('207 3.5 24 11 6.8 .7 21 80 199 128 .1 118 .6', .8, **DAIRY),
 'bread': X('265 9 49 3.2 .7 2.7 5 491 115 144 3.6', .8, vitB1=.45, vitB3=4.6, vitB9=60),
 'breadwhole': X('247 13 41 3.4 .7 7 6 450 250 107 2.5', .8, manganese=2.1),
 'breadroll': X('272 9 52 3 .6 2.3 3 550 110 50 2.8', .7, vitB1=.4), 'bun': X('279 9 49 4.5 1 2.3 6 480 130 140 3.4', .8),
 'pita': X('275 9 56 1.2 .2 2.2 1.3 536 120 86 2.6'),
 'tortillacorn': X('218 5.7 45 2.9 .5 6.3 .9 45 186 81 1.2'), 'tortillaflour': X('312 8 51 8 3 3 3 600 150 130 3'),
 'pasta': X('371 13 75 1.5 .3 3.2 2.7 6 223 21 3.3', vitB1=.5), 'noodles': X('365 11 74 2 .4 3 2 300 150 25 2.5'),
 'ricenoodle': X('364 6 80 .6 .2 1.6 .1 182 30 18 .7'), 'glassnoodle': X('351 .2 86 .1 0 .5 0 10 10 25 2.2'),
 'oats': X('379 13 68 6.5 1.1 10 1 6 362 52 4.3', solubleFiber=4.2, magnesium=138, manganese=3.6, vitB1=.46),
 'sabudana': X('358 .2 88.7 0 0 .9 3.3 1 11 20 1.6'), 'cornstarch': X('381 .3 91 .1 0 .9 0 9 3 2 .5'),
 'kuttu': X('335 12.6 70.6 3.1 .7 10 2.6 11 577 41 4.1', magnesium=251), 'sattu': X('380 22 60 6 .8 16 2.5 40 900 60 7', vitB9=120),
 'soyachunk': X('345 52 33 .5 .1 13 8 20 2000 350 20', vitB9=200, magnesium=280),
 'tofu': X('144 17 2.8 8.7 1.3 2.3 .6 14 237 300 2.7'), 'edamame': X('121 12 9 5.2 .6 5 2.2 6 436 63 2.3 15 6', vitB9=311),
 'papad': X('325 25 60 3.2 .5 18 0 1745 1000 140 7.8', vitB9=150),
 'soysauce': X('53 8 5 .6 .1 .8 .4 5493 435 33 1.5'), 'fishsauce': X('35 5 3.6 0 0 0 3.6 7851 288 43 .8'),
 'ketchup': X('101 1 27 .1 0 .3 21 907 281 15 .4 26 4', .8), 'mayo': X('680 1 .6 75 12 0 .6 635 20 8 .2 16', vitK=160),
 'tomatopaste': X('82 4.3 19 .5 .1 4.1 12 59 1014 36 3 76 22'), 'gochujang': X('200 4.5 43 1.5 .3 3 25 2500 300 40 2 30 2', .7),
 'miso': X('199 13 26 6 1 5.4 6 3728 210 57 2.5'), 'kimchi': X('15 1.1 2.4 .5 .1 1.6 1.1 498 151 33 2.5 5 6', vitK=44),
 'coconutmilk': X('197 2 2.8 21 19 0 2.8 13 220 18 1.6 0 1', mufa=.9, pufa=.2, omega6La=.2),
 'oliveoil': X('884 0 0 100 14', mufa=73, pufa=10.5, omega6La=9.8, omega3Ala=.8, vitE=14, vitK=60),
 'chicken': X('150 20 0 7.8 2 0 0 78 250 10 .9 14', vitB12=.35, creatine=400, choline=65, vitB3=7, zinc=1.5, vitB6=.4),
 'chickenbreast': X('120 22.5 0 2.6 .6 0 0 60 334 5 .4 7', vitB12=.25, creatine=420, choline=80, vitB3=9.6, vitB6=.8),
 'muttonm': X('200 19.5 0 13.5 6 0 0 70 320 11 2.2 5', **MEAT), 'beefmince': X('215 18.6 0 15 5.9 0 0 66 295 15 2.1 4', **MEAT),
 'salmon': X('208 20 0 13 3.1 0 0 59 363 9 .3 58', omega3Epa=.86, omega3Dha=1.1, vitD=11, vitB12=3.2, iodine=10),
 'bacon': X('541 37 1.4 42 14 0 0 1700 565 11 1.4', vitB12=1.2), 'ham': X('145 21 1.5 6 2 0 0 1200 290 8 .9', vitB12=.7),
 'sausage': X('301 12 2 27 9.5 0 1 750 250 14 1.2', vitB12=.9), 'dryfish': X('290 63 0 3.5 1 0 0 3000 900 400 4 20', vitB12=6, iodine=60),
 'chocdark': X('546 4.9 61 31 19 7 48 24 559 56 8', 1, caffeine=43, magnesium=146), 'cocoa': X('228 20 58 14 8 37 1.8 21 1524 128 13.9', caffeine=230, magnesium=499),
 'hazelnutspread': X('541 6.3 58 31 10 5.4 54 41 407 108 4.4', .95), 'cookie': X('475 5 70 20 7 3 38 420 180 25 6', 1),
 'jam': X('278 .4 69 .1 0 1.1 49 32 77 20 .5 0 9', .85), 'gelatin': X('335 86 0 .1 0 0 0 196 16 55 1.1'),
 'peanutbutter': X('588 25 20 50 10 6 9 430 650 43 1.9', .5, magnesium=154), 'tahini': X('595 17 21 54 7.5 9 .5 115 414 426 9'),
 'olives': X('115 .8 6 11 1.4 3.2 0 735 8 88 3.3 20 1'), 'seaweed': X('306 41 45 4 1 30 .5 530 2500 270 15 1500 60', iodine=2300, vitB9=1200),
 'makhana': X('347 9.7 77 .1 0 14.5 0 5 500 60 1.4'), 'chia': X('486 17 42 31 3.3 34 0 16 407 631 7.7', omega3Ala=17.8, magnesium=335),
 'blueberry': X('57 .7 14 .3 0 2.4 10 1 77 6 .3 3 10', vitK=19), 'broccoli': X('34 2.8 7 .4 0 2.6 1.7 33 316 47 .7 31 89', vitK=102, vitB9=63),
 'avocado': X('160 2 8.5 14.7 2.1 6.7 .7 7 485 12 .6 7 10', vitE=2.1, vitK=21, vitB9=81, mufa=9.8, pufa=1.8),
 'datesfresh': X('277 1.8 75 .2 0 6.7 66 1 696 64 .9 7'), 'sev': X('540 13 45 35 5 7 2 850 400 60 3.5'),
 'rosesyrup': X('290 0 72 0 0 0 70 20 5 5 .1', 1), 'chutney': X('60 2 10 1 .2 3 3 400 300 60 2 60 25'),
 'wheyprotein': X('390 78 9 5 2.5 1 5 250 500 450 1', vitB12=1.5), 'beansbaked': X('94 4.8 21 .4 .1 5 8 430 270 40 1.5 5 1', .6, vitB9=25),
 'tea': X('0 0 0 0 0 0 0 3 800 0 .5', caffeine=2000), 'coffee': X('100 5 15 .2 0 0 0 20 3000 100 3', caffeine=3000, vitB3=20),
 'melonseed': X('557 28 15 47 9.8 4 0 99 648 54 7.3', magnesium=515),
}
C = dict(rice='A015', parrice='A014', brownrice='A013', poha='A011', puffrice='A012', atta='A019', maida='A018', sooji='A022',
 vermicelli='A023', bulgur='A021', bajra='A003', jowar='A005', ragi='A010', maize='A006', corn='A008', barley='A004', samai='A016',
 amaranth='A002', chanadal='B001', besan='B001', kabuli='B002', chana='B002', urad='B003', lobia='B006', moong='B010', moongw='B011',
 uradw='B004', masoor='B013', mothbean='B016', peasdry='B017', blackbean='B018', rajma='B020', toor='B021', soy='B025', spinach='C033',
 methi='C020', collard='C014', cabbage='C015', taroleaf='C018', gongura='C022', lettuce='C025', mustardleaf='C026', parsley='C028',
 amaranthleaf='C002', ashgourd='D001', bamboo='D002', karela='D004', lauki='D007', baingan='D031', capsicum='D033', gobi='D036',
 clusterbean='D039', cucumber='D043', drumstick='D046', beans='D049', jackfruitraw='D051', tindora='D055', okra='D056', rawmango='D057',
 onionstalk='D058', papayaraw='D059', parwal='D060', peas='D061', bananaflower='D062', plantain='D063', bananastem='D064', pumpkin='D066',
 greentoor='D067', turai='D068', tinda='D073', tomato='D075', zucchini='D077', apple='E001', apricotdry='E005', banana='E012',
 cherry='E014', datesdry='E018', grapes='E026', limejuice='E033', lemon='E033', mango='E039', orange='E047', papaya='E049',
 pineapple='E053', pomegranate='E055', raisin='E058', strawberry='E063', tamarind='E064', watermelon='E065', beet='F001', carrot='F002',
 arbi='F004', lotus='F005', potato='F006', mooli='F010', yam='F017', chilli='G008', coriander='G009', curryleaf='G010', garlic='G011',
 ginger='G014', mint='G016', onion='G017', redchilli='G022', turmeric='G033', poppy='G032', almond='H001', cashew='H005',
 coconutdry='H006', coconut='H007', sesame='H010', peanut='H012', mustardseed='H013', pista='H018', walnut='H021', jaggery='I001',
 mushroom='J001', bufmilk='L001', milk='L002', paneer='L003', khoya='L004', egg='M001', eggwhite='M002', duck='N011',
 mutton='O001', goatliver='O008', lamb='O014', beef='O025', pork='O048', porkliver='O053', rohu='S006', catfish='S001', prawn='S008',
 hilsa='P017', betki='P005', bombil='P007', karimeen='P026', mackerel='P034', pomfret='P057', sardine='P071', tuna='P084',
 seerfish='P087', crab='Q001', squid='R004', clam='R001', oil='T012', mus='T006', coco='T001', ghee='T013', gingelly='T004')

def blend(parts):
    n = dict.fromkeys(KEYS, 0.0)
    for name, share in parts:
        for k in KEYS: n[k] += ING[name][k] * share
    return n
ING = {k: from_ifct(c) for k, c in C.items()}
for k in ('oil', 'mus', 'gingelly'): ING[k]['vitE'] = {'oil': 41, 'mus': 9, 'gingelly': 1.4}[k]
ING['ghee'].update(vitA=840, vitE=2.8); ING['jaggery']['addedSugar'] = ING['jaggery']['sugar']
ING.update(EXTRA)
for c, k in (('G024','_dh'),('G025','_je'),('G031','_kp')): ING[k] = from_ifct(c)
ING['mas'] = blend([('_dh', .4), ('_je', .2), ('redchilli', .2), ('turmeric', .15), ('_kp', .05)])
ING['gr'] = blend([('onion', .5), ('tomato', .4), ('ginger', .05), ('garlic', .05)])

MEATS = set('chicken chickenbreast muttonm beefmince salmon bacon ham sausage dryfish duck mutton goatliver lamb beef pork porkliver '
            'rohu catfish prawn hilsa betki bombil karimeen mackerel pomfret sardine tuna seerfish crab squid clam fishsauce gelatin'.split())
EGGS = {'egg', 'eggwhite', 'mayo'}
# What each recipe contains, for the app's food checks (allergies, gout, kidney stones and so on).
TAGS = {k: set(v.split()) for k, v in dict(
    gluten='atta maida sooji vermicelli bulgur barley bread breadwhole breadroll bun pita tortillaflour pasta noodles soysauce cookie gochujang',
    milk='milk bufmilk curd hungcurd cream butter paneer khoya condensedmilk milkpowder skimpowder cheese mozz parm feta creamcheese icecream ghee wheyprotein hazelnutspread',
    lactose='milk bufmilk cream khoya condensedmilk milkpowder skimpowder icecream creamcheese',
    egg='egg eggwhite mayo', fish='salmon dryfish rohu catfish hilsa betki bombil karimeen mackerel pomfret sardine tuna seerfish fishsauce',
    shell='prawn crab squid clam', peanut='peanut peanutbutter', nuts='almond cashew pista walnut hazelnutspread',
    soy='soy soyachunk tofu edamame soysauce miso gochujang', sesame='sesame gingelly tahini', organ='goatliver porkliver', purine='sardine mackerel dryfish',
    red='mutton muttonm lamb beef beefmince pork bacon ham sausage', cured='bacon ham sausage', oxalate='spinach beet almond cashew peanut peanutbutter cocoa chocdark tea',
    tea='tea coffee', chocolate='cocoa chocdark hazelnutspread').items()}
def tags_of(parts): return ','.join(t for t, ing in TAGS.items() if any(p[0] in ing and p[1] >= .2 for p in parts or []))
KEEP = dict(vitC=.5, vitB9=.65, vitB1=.75, vitB6=.85, vitB2=.9, vitB3=.9, vitB5=.85)   # retained after cooking

def slug(s): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')
def tidy(n): return [int(round(v)) if abs(v) >= 100 else float('%.3g' % v) if v else 0 for v in (n[k] for k in KEYS)]
def norm(s): return re.sub(r'[^a-z]', '', re.sub(r'\(.*?\)', '', s.lower()))

foods, ids, errors = [], set(), []
def add(id, name, aka, region, kind, diet, src, label, grams, n, parts=None):
    if id in ids: errors.append(f'duplicate id {id}')
    ids.add(id); foods.append(dict(id=id, name=name, aka=aka, region=region, kind=kind, diet=diet, src=src, label=label, grams=grams, n=n, parts=parts))

def cook(ings, where, raw):
    """Sum raw ingredients; unless eaten raw, apply vitamin losses from cooking."""
    n = dict.fromkeys(KEYS, 0.0); parts = []
    for tok in ings.split(','):
        ing, g = tok.strip().rsplit(' ', 1)
        if ing not in ING: errors.append(f'{where}: unknown ingredient {ing}'); continue
        parts.append((ing, float(g)))
        for k in KEYS: n[k] += ING[ing][k] * float(g) / 100
    if not raw:
        for k, r in KEEP.items(): n[k] *= r
    return n, parts

# ---- 1. original foods -------------------------------------------------------
legacy = json.loads((D / "legacy_foods.json").read_text(encoding="utf-8"))
LEGACY = {}
SWEETENED = set('chocolate-dark-70 croissant bagel-plain pancake waffle burger-beef-plain muesli-fruit-nut-branded peanut-butter'.split())
# Labels say otherwise: the original entries had less fat than the product's own name.
FIX = {'milk-toned-packaged-3-fat': dict(kcal=145, protein=7.8, carbs=11.8, fat=7.5, satFat=4.8, sugar=11.8),
       'milk-full-cream-packaged-6-fat': dict(kcal=217, protein=8, carbs=12.5, fat=15, satFat=9.7, sugar=12.5),
       'milk-double-toned-15-fat-packaged': dict(kcal=113, protein=8, carbs=12, fat=3.75, satFat=2.4, sugar=12)}
for line in (D / "legacy_map.txt").read_text(encoding="utf-8").splitlines():
    if line.strip() and line[0] != '#':
        fid, region, kind, diet, code, aka = (line.split('|') + [''] * 6)[:6]; LEGACY[fid] = (region, kind, diet, code, aka)
for f in legacy:
    if f['id'] not in LEGACY: errors.append('legacy food not mapped: ' + f['id']); continue
    region, kind, diet, code, aka = LEGACY[f['id']]
    n = {k: float(f.get(k, 0)) for k in KEYS}
    n.update(FIX.get(f['id'], {}))
    if f['id'] in SWEETENED and not n['addedSugar']: n['addedSugar'] = n['sugar'] * .8   # the original list left it out
    if not n['leucine']: n.update(leucine=n['protein']*.078, bcaa=n['protein']*.178, eaa=n['protein']*.4)
    if not n['cholesterol'] and diet != 'v' and kind != 'Sides': n['cholesterol'] = f['servingGrams'] * .75
    if not n['cholesterol'] and kind == 'Dairy & eggs' and 'plant' not in f['id'] and 'tofu' not in f['id'] and 'almond' not in f['id']: n['cholesterol'] = n['satFat'] * 4.2
    if ' ' in code:
        n, parts = cook(code, f['name'], raw=False)
        add(f['id'], f['name'], aka, region, kind, diet, 'r', f['servingLabel'], f['servingGrams'], n, parts); continue
    if code: n = {k: v * f['servingGrams'] / 100 for k, v in from_ifct(code).items()}
    add(f['id'], f['name'], aka, region, kind, diet, 'm' if code else 'e', f['servingLabel'], f['servingGrams'], n)

# ---- 2. dishes ---------------------------------------------------------------
KIND = dict(main='Meals', bread='Breads', rice='Rice', dal='Dals', veg='Vegetables', meat='Meat, fish & egg', snack='Snacks',
            sweet='Sweets', drink='Drinks', side='Sides', breakfast='Breakfast')
RAWOK = {'drink', 'side'}
seen = {norm(f['name']): f['name'] for f in foods}
for fn in ("recipes_subcontinent.txt", "recipes_world.txt"):
    region = ''
    for ln, line in enumerate((D / fn).read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line[0] == '#': continue
        if line[0] == '@': region = line[1:]; continue
        try: name, aka, kind, label, grams, ings = line.split('|')
        except ValueError: errors.append(f'{fn}:{ln} bad line'); continue
        n, parts = cook(ings, f'{fn}:{ln}', raw=kind in RAWOK)
        used = {p[0] for p in parts}
        diet = 'n' if used & MEATS else 'e' if used & EGGS else 'v'
        if norm(name) in seen: errors.append(f'{fn}:{ln} "{name}" repeats "{seen[norm(name)]}"')
        seen[norm(name)] = name
        add(slug(name), name, aka, region, KIND[kind], diet, 'r', label, float(grams), n, parts)

# ---- 3. raw ingredients ------------------------------------------------------
def local_names(s):
    """'H. Ramdana; Tam. Keerai vidai' -> searchable plain words"""
    return ', '.join(dict.fromkeys(x.strip(' .').lower() for x in re.split(r'[;,]', re.sub(r'\b[A-Z][a-z]{0,4}\.', ' ', s)) if 2 < len(x.strip(' .')) < 24))
for line in (D / "raw_ingredients.txt").read_text(encoding="utf-8").splitlines():
    if not line.strip() or line[0] == '#': continue
    code, name, aka, label, grams, kind = line.split('|')
    n = {k: v * float(grams) / 100 for k, v in from_ifct(code).items()}
    g = ifct["foods"][code]["g"]
    diet = 'n' if g in ANIMAL else 'e' if g.startswith('Egg') else 'v'
    add(slug(name), name, ', '.join(x for x in (aka, local_names(ifct["foods"][code]["l"])) if x), 'Ingredients', kind, diet, 'm', label, float(grams), n)
for f, code in [(f, LEGACY[f['id']][3]) for f in foods if f['id'] in LEGACY]:
    if code and ' ' not in code: f['aka'] = ', '.join(x for x in (f['aka'], local_names(ifct["foods"][code]["l"])) if x)

# ---- 4. products and supplements checked by hand -----------------------------
for line in (D / "label_products.txt").read_text(encoding="utf-8").splitlines():
    if not line.strip() or line[0] == '#': continue
    name, aka, kind, diet, label, grams, vals = line.split('|'); n = dict.fromkeys(KEYS, 0.0)
    for tok in vals.split(','):
        k, v = tok.split(); assert k in n, (name, k); n[k] = float(v)
    add(slug(name), name, aka, 'Packaged', kind, diet, 'l', label, float(grams), n)

# ---- checks ------------------------------------------------------------------
warn = []
for f in foods:
    n, g = f['n'], f['grams']; per = n['kcal'] / g * 100
    atw = 4*n['protein'] + 4*(n['carbs']-n['fiber']) + 2*n['fiber'] + 9*n['fat']
    if f['src'] == 'r':
        solids = sum(x[1] for x in f['parts'])
        dry = n['protein'] + n['carbs'] + n['fat']
        if dry > g: errors.append(f"{f['name']}: {dry:.0f} g of macros in a {g:.0f} g serving")
        if n['kcal'] and abs(atw - n['kcal']) / max(n['kcal'], 30) > .15: warn.append(f"{f['name']}: kcal {n['kcal']:.0f} vs macros {atw:.0f}")
        if n['sodium'] > 1700: warn.append(f"{f['name']}: sodium {n['sodium']:.0f}")
        if f['kind'] not in ('Drinks',) and solids > g * 1.9: warn.append(f"{f['name']}: {solids:.0f} g raw in {g:.0f} g cooked")
    if f['src'] in 'el' and f['kind'] != 'Supplements' and n['kcal'] > 25 and abs(atw - n['kcal']) / n['kcal'] > .17 and 'beer' not in f['id'] and 'wine' not in f['id']: print(f"check {f['id']}: {n['kcal']:.0f} kcal but macros make {atw:.0f}")
    if per > 910: errors.append(f"{f['name']}: {per:.0f} kcal/100 g")
if errors: print('\n'.join(errors)); sys.exit(f'{len(errors)} errors')
if '--report' in sys.argv:
    print('\n'.join(warn)); print()
    for f in foods:
        if f['src'] == 'r': print(f"{f['name'][:34]:35}{f['grams']:5.0f}g {f['n']['kcal']:5.0f}kcal {f['n']['kcal']/f['grams']*100:4.0f}/100g P{f['n']['protein']:4.0f} C{f['n']['carbs']:4.0f} F{f['n']['fat']:4.0f} {f['diet']}")
cols = ['id', 'name', 'aka', 'region', 'kind', 'diet', 'src', 'tags', 'servingLabel', 'servingGrams'] + KEYS
regions = list(dict.fromkeys(f['region'] for f in foods)); kinds = list(dict.fromkeys(f['kind'] for f in foods))
rows = [[f['id'], f['name'], f['aka'], regions.index(f['region']), kinds.index(f['kind']), f['diet'], f['src'], tags_of(f['parts']), f['label'],
         int(f['grams']) if f['grams'] == int(f['grams']) else f['grams']] + tidy(f['n']) for f in foods]
out = dict(cols=cols, regions=regions, kinds=kinds, rows=rows)
(ROOT / "food_db.json").write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],[', '],\n['), encoding="utf-8")
print(len(foods), 'foods;', {s: sum(f['src'] == s for f in foods) for s in 'mrel'}, (ROOT / "food_db.json").stat().st_size, 'bytes;', len(regions), 'regions')
