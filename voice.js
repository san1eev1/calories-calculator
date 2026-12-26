/* ---------- Spoken food ----------
   Turns a sentence in Hindi, English or a mix into foods and amounts. It all runs on the phone; nothing here goes online. */
/* Foods people name every day: id, name in Hindi, and other ways of saying it. The Hindi name is also shown when the app is in Hindi. */
const SAID = `roti-chapati-whole-wheat|रोटी|roti,chapati,fulka,phulka,chapathi
rice-cooked-white|चावल|chawal,rice,bhat,safed chawal
rice-cooked-brown|ब्राउन राइस|brown rice
paratha-plain|पराठा|paratha,parantha,sada paratha
aloo-paratha|आलू पराठा|aloo paratha
paneer-paratha|पनीर पराठा|paneer paratha
gobi-paratha|गोभी पराठा|gobhi paratha
methi-paratha|मेथी पराठा|methi paratha
mooli-paratha|मूली पराठा|mooli paratha
methi-thepla|थेपला|thepla
bajra-roti-pearl-millet|बाजरे की रोटी|bajra roti,bajre roti
jowar-roti-sorghum|ज्वार की रोटी|jowar roti,jwar roti
makki-di-roti|मक्के की रोटी|makki roti,makke roti
missi-roti|मिस्सी रोटी|missi roti
tandoori-roti|तंदूरी रोटी|tandoori roti
puri|पूरी|puri,poori
bread-white|सफ़ेद ब्रेड|white bread,bread,bred,double roti
bread-whole-wheat|ब्राउन ब्रेड|brown bread,atta bread
dal-tadka-toor|अरहर की दाल|dal,daal,arhar dal,toor dal,tuvar dal,dal tadka,peeli dal
moong-dal|मूंग की दाल|moong dal,mung dal
masoor-dal|मसूर की दाल|masoor dal,masur dal
chana-dal|चना दाल|chana dal
urad-dal-white|उड़द की दाल|urad dal
dal-makhani|दाल मखनी|dal makhani
dal-palak|दाल पालक|dal palak,palak dal
sabut-moong-dal|साबुत मूंग|sabut moong,hari moong dal
rajma|राजमा|rajma
rajma-chawal|राजमा चावल|rajma chawal
chana-masala-chole|छोले|chole,chhole,chana masala,kabuli chana
kala-chana-curry|काले चने|kala chana,kale chane
kadhi|कढ़ी|kadhi,karhi,kari
kadhi-chawal|कढ़ी चावल|kadhi chawal
khichdi|खिचड़ी|khichdi,khichri
sambar|सांभर|sambar,sambhar
mixed-vegetable-curry|मिली-जुली सब्ज़ी|sabji,sabzi,subzi,mix veg,mixed sabji,mix sabji,vegetables
bhindi-masala|भिंडी की सब्ज़ी|bhindi,bhindi sabji,okra
lauki-sabzi|लौकी की सब्ज़ी|lauki,lauki sabji,ghiya,ghiya sabji,doodhi
turai-sabzi|तोरी की सब्ज़ी|tori,turai,tori sabji,turai sabji
karela-sabzi|करेले की सब्ज़ी|karela,karele,karela sabji,karele sabji
kaddu-ki-sabzi|कद्दू की सब्ज़ी|kaddu,kaddu sabji
baingan-bharta|बैंगन का भर्ता|baingan bharta,bharta,baigan bharta
baingan-masala|बैंगन की सब्ज़ी|baingan,baigan,baingan sabji,baigan sabji
aloo-gobi|आलू गोभी|aloo gobhi,gobhi sabji,gobhi,aloo gobi sabji
aloo-matar|आलू मटर|aloo matar,aloo sabji,aloo ki sabji
aloo-methi|आलू मेथी|aloo methi,methi sabji
aloo-palak|आलू पालक|aloo palak
gajar-matar|गाजर मटर|gajar matar,gajar sabji
patta-gobhi-sabzi|पत्ता गोभी|patta gobhi,patta gobhi sabji,band gobhi,cabbage
spinach-cooked|पालक|palak,palak sabji,saag,spinach
matar-paneer|मटर पनीर|matar paneer
palak-paneer|पालक पनीर|palak paneer
paneer-bhurji|पनीर भुर्जी|paneer bhurji
soya-chunk-curry|सोयाबीन की सब्ज़ी|soyabean,soya bean,soyabean sabji,soya chunks,soya badi,nutri
mushroom-masala|मशरूम|mushroom,mushroom sabji
potato-boiled|उबला आलू|boiled potato,ubla aloo,uble aloo
kachumber-salad|सलाद|salad,salaad,kachumber,kheera tamatar
raita|रायता|raita,rayta
curd-dahi-plain|दही|dahi,curd,yogurt
buttermilk-chaas|छाछ|chaas,chhachh,chach,mattha,buttermilk
lassi-sweet|लस्सी|lassi,meethi lassi
milk-whole|दूध|doodh,milk
masala-chai-with-milk-sugar|चाय|chai,chay,tea,doodh chai,masala chai
tea-black-no-sugar|काली चाय|kali chai,black tea,green tea,neembu chai
coffee-black|ब्लैक कॉफ़ी|black coffee,kali coffee
filter-coffee-south-indian-with-milk-sugar|कॉफ़ी|coffee,kofi
egg-boiled|उबला अंडा|anda,ande,egg,eggs,boiled egg,ubla anda,uble ande
omelette-indian-style-2-eggs|ऑमलेट|omelette,omelet,amlet,aamlet
masala-omelette|मसाला ऑमलेट|masala omelette
egg-curry|अंडा करी|anda curry,ande sabji,egg curry
chicken-curry|चिकन करी|chicken,chicken curry,murga
fish-curry|मछली करी|fish,machhli,machli,fish curry
mutton-curry|मटन करी|mutton,mutton curry,gosht
macaroni-masala|मैकरोनी|macaroni,macroni,maicroni,makroni,maikaroni,pasta
poha|पोहा|poha
upma|उपमा|upma
sooji-halwa|सूजी का हलवा|halwa,suji halwa,sooji halwa
idli|इडली|idli
dosa-plain|डोसा|dosa,sada dosa
masala-dosa|मसाला डोसा|masala dosa
uttapam|उत्तपम|uttapam
besan-chilla|बेसन का चीला|chilla,cheela,chila,besan chilla,besan cheela
moong-dal-chilla|मूंग दाल चीला|moong dal chilla,moong chilla
dalia-vegetable|दलिया|daliya,dalia
oatmeal-cooked|ओट्स|oats,oatmeal
corn-flakes-cereal|कॉर्नफ्लेक्स|cornflakes,corn flakes
sprouts-salad|अंकुरित सलाद|sprouts,ankurit,ankurit moong,sprout
dhokla|ढोकला|dhokla
sabudana-khichdi|साबूदाना खिचड़ी|sabudana khichdi,sabudana
samosa|समोसा|samosa,samose
pakora-mixed-vegetable|पकौड़े|pakora,pakoda,pakode,pakaude,bhajiya
marie-biscuits-branded-4-pc|बिस्किट|biscuit,biskut,marie biscuit
sev-namkeen-branded|नमकीन|namkeen,sev,bhujia
roasted-chana|भुने चने|bhuna chana,bhune chane,chana,chane
roasted-makhana-fox-nuts-branded|मखाना|makhana,makhane
papad-roasted|पापड़|papad
pickle-achar-mixed|अचार|achar,aachar,pickle
green-chutney-mint-coriander|हरी चटनी|chutney,hari chutney
ghee|घी|ghee,ghi
butter|मक्खन|makkhan,makhan,butter
sugar-white-cheeni|चीनी|cheeni,chini,shakkar,sugar
banana|केला|kela,kele,banana
apple|सेब|seb,apple
orange|संतरा|santara,santra,orange,kinnu
papaya-raw-papita|पपीता|papita,papaya
guava-raw-amrud|अमरूद|amrud,amrood,guava
mango-sliced|आम|aam,mango
grapes|अंगूर|angoor,angur,grapes
pomegranate-raw-anar|अनार|anar,anaar,pomegranate
watermelon-raw-tarbooz|तरबूज़|tarbuj,tarbooz,watermelon
mixed-fruit-salad|फल|fruit,fruits,fal,phal,fruit salad
almonds|बादाम|badam,almonds
walnuts|अखरोट|akhrot,walnuts
peanuts-roasted|मूंगफली|moongfali,mungfali,moongphali,peanuts
cashews|काजू|kaju,cashews
kheer|खीर|kheer
besan-ladoo|बेसन का लड्डू|laddu,ladoo,laddoo
gajar-ka-halwa|गाजर का हलवा|gajar halwa
jalebi|जलेबी|jalebi
aloo-puri|आलू पूरी|aloo puri
chole-bhature|छोले भटूरे|chole bhature
vegetable-biryani|वेज बिरयानी|biryani,veg biryani
vegetable-pulao|वेज पुलाव|pulao,pulav,veg pulao
paneer-raw|पनीर|paneer
idli-sambar|इडली सांभर|idli sambar
tomato-soup-cream-of|टमाटर सूप|soup,tomato soup,tamatar soup`.split('\n').map(l=>{ const [id,hi,al] = l.split('|'); return {id,hi,al:al.split(',')}; });

const CONS = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','ळ':'l'};
const VOW = {'अ':'a','आ':'aa','इ':'i','ई':'i','उ':'u','ऊ':'u','ए':'e','ऐ':'ai','ओ':'o','औ':'au','ऋ':'ri','ऑ':'o','ऍ':'e'}, SIGN = {'ा':'aa','ि':'i','ी':'i','ु':'u','ू':'u','े':'e','ै':'ai','ो':'o','ौ':'au','ृ':'ri','ॉ':'o','ॅ':'e'};
/* Hindi letters to English ones, dropping the "a" that is written but not said: चावल is chaaval, इडली is idli. */
function latinWord(w){
  const s = []; for(const c of w.normalize('NFD').replace(/\u093c/g,'')){ const last = s[s.length-1]; if(CONS[c]) s.push({c:CONS[c],v:'a',own:true}); else if(VOW[c]) s.push({c:'',v:VOW[c]}); else if(SIGN[c] && last){ last.v = SIGN[c]; last.own = false; } else if(c === '\u094d' && last){ last.v = ''; last.own = false; } else if((c === '\u0902' || c === '\u0901') && last) last.n = 'n'; else if(/[a-z0-9]/i.test(c)) s.push({c,v:''}); }
  if(s.length > 1 && s[s.length-1].own && !s[s.length-1].n) s[s.length-1].v = '';
  for(let i = s.length-2; i > 0; i--) if(s[i].own && s[i].v && !s[i].n && s[i-1].v && s[i+1].v) s[i].v = '';
  return s.map(x=> x.c+x.v+(x.n||'')).join('');
}
const toLatin = t=> String(t).replace(/[०-९]/g,d=> '०१२३४५६७८९'.indexOf(d)).replace(/[।|]/g,' , ').replace(/[\u0900-\u097f]+/g,latinWord).toLowerCase();
const NUMS = {ek:1,do:2,tin:3,teen:3,char:4,panch:5,pach:5,che:6,chhe:6,chhah:6,chah:6,chhh:6,sat:7,ath:8,nau:9,das:10,gyarah:11,barah:12,adha:.5,adhi:.5,adhe:.5,ada:.5,half:.5,dedh:1.5,ded:1.5,dhai:2.5,dai:2.5,sava:1.25,paun:.75,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,an:1,a:1};
const UNITS = [[/^(katori|katoriyan|katoriya|katoriyon|bowl|bol)s?$/,'katori',150],[/^(kap|cup)s?$/,'cup',150],[/^(gilas|glas|glass|gilaas)(es)?$/,'glass',240],[/^(plet|plate|thali)s?$/,'plate',0],[/^(chamach|chammach|chammach|spoon|tablespoon|spun)s?$/,'spoon',15],[/^(mutthi|muthi|handful)$/,'handful',30],[/^(gram|grams|gm|g|graam)$/,'g',1],[/^(kilo|kg)$/,'g',1000],[/^(ml|mililitar|mililiter)$/,'g',1],[/^(litar|liter|litre)s?$/,'g',1000],[/^(tukda|tukde|pis|piece|pieces|pees|slice|slices|slais|packet|paket)$/,'piece',0]];
const WHEN = [[/^(subah|savere|nashta|nashte|nasta|breakfast|brekfast|morning)$/,0],[/^(dopahar|dophar|dopaher|lanch|lunch|afternoon)$/,1],[/^(sham|evening|snacks|snack|snaiks)$/,2],[/^(rat|dinar|dinner|night)$/,3]];
const NOISE = /^(maine|mainne|menne|mene|men|kuch|kuchh|nahi|nahin|nothing|dard|roj|roz|daily|main|mai|me|mein|hamne|humne|ne|mujhe|mera|meri|ke|ka|ki|ko|se|par|pe|to|toh|bhi|hi|tha|thi|the|hai|hain|h|hun|khaya|khaye|khai|khayi|khaa|kha|khana|khane|piya|pi|piye|liya|liye|li|lee|thoda|thodi|thode|sa|si|aj|aaj|kal|bad|baad|uske|usake|iske|sirf|bas|vala|vali|vale|wala|wali|wale|i|ate|had|have|eat|ate|drank|of|some|for|in|my|today|was|it|were|also|then|chhota|chhoti|bada|badi|bade|small|big|garam|thanda|thandi|taza|matlab|ji|haan|and|pasand|chahti|chahta|hoon|achha|achhi|lagta|lagti|like|love|want|khati|khata)$/;
const BREAKS = /^(aur|or|phir|fir|sath|saath|with|and|then|plus|evam|tatha|,)$/;
const squash = w=> w.replace(/aa+/g,'a').replace(/ii+|ee+/g,'i').replace(/oo+|uu+/g,'u');
/* dict: Map of folded phrase to {id or ref}. fold: the food search's own spelling folder. Returns foods in the order spoken. */
function hearFood(text,dict,fold,guess){
  const raw = toLatin(text).replace(/(\d)\s*(gm|gram|g|ml|kg)\b/g,'$1 $2').replace(/,/g,' , ').replace(/[^a-z0-9., ]+/g,' ').replace(/\.(?!\d)/g,' , ').split(/\s+/).filter(Boolean), items = [], unknown = [], missed = [];
  let qty = null, unit = null, when = null, junk = [], half = false, tiny = false; const flush = ()=>{ if(junk.length){ const g = guess && guess(junk.map(fold)); if(g) put(g); else if(junk.some(w=> w.length > 2)) { unknown.push(junk.join(' ')); missed.push({w:junk.join(' '),qty,unit,tiny,when}); } junk = []; } }, put = id=>{ items.push({id,qty,unit,tiny,when}); qty = unit = null; tiny = false; };
  for(let i = 0; i < raw.length; i++){
    const w = raw[i], s = squash(w); if(BREAKS.test(w)){ flush(); qty = unit = null; continue; }
    const u = UNITS.find(z=> z[0].test(s) || z[0].test(w)); if(u && !junk.length){ unit = {n:u[1],g:tiny && u[1] === 'spoon' ? 5 : u[2]}; continue; } if(s === 'sau' || s === 'hundred'){ qty = (qty||1)*100; continue; }
    // the longest known name starting here, skipping words like "ki" in the middle
    let best = null; const parts = []; for(let j = i, n = 0; j < raw.length && n < 4 && !BREAKS.test(raw[j]); j++){ if(j > i && /^(ki|ka|ke|di|wali|vali|vale|vala)$/.test(squash(raw[j]))) continue; parts.push(fold(raw[j])); n++; const id = dict.get(parts.join(' ')); if(id) best = {id,j}; }
    if(best && !/^\d/.test(w) && !(NUMS[s] && best.j === i)){ flush(); put(best.id); i = best.j; continue; }
    if(s === 'sadhe'){ half = true; continue; } const num = /^\d+(\.\d+)?$/.test(w) ? +w : own_(NUMS,s) ? NUMS[s] : null; if(num !== null){ if(s === 'a' && qty !== null) continue; flush(); if(qty !== null && items.length && unit === null && !junk.length){} qty = num+(half ? .5 : 0); half = false; unit = null; continue; }
    const t = WHEN.find(z=> z[0].test(s)); if(t){ flush(); when = t[1]; continue; } if(/^(chhoti|chhota|tea)$/.test(w) && /^ch?ammach|^chamach|^spoon/.test(raw[i+1]||'')){ tiny = true; continue; }
    if(NOISE.test(w) || NOISE.test(s)) continue; if(/^(pani|water)$/.test(s)){ flush(); put('water'); continue; }
    junk.push(w);
  }
  flush(); return {items,unknown,missed};
}
const own_ = (o,k)=> Object.prototype.hasOwnProperty.call(o,k);
/* How many servings that is. label and grams describe one serving of the food. */
function spokenQty(it,label,grams){
  const n = it.qty === null ? 1 : it.qty, u = it.unit; if(!u) return n; if(u.n === 'spoon' && /tbsp|tsp|spoon/i.test(label)) return u.g < 10 && /tbsp/i.test(label) ? Math.max(.25,Math.round(n/3*4)/4) : n; if(u.n === 'g') return n*u.g/(grams||100); const l = label.toLowerCase(); if(!u.g || l.includes(u.n) || u.n === 'katori' && /bowl/.test(l)) return n; if(/piece|medium|slice|large|small/.test(l) && u.n !== 'spoon') return n; return Math.max(.25,Math.round(n*u.g/(grams||100)*4)/4);
}
/* Aches and conditions from a sentence, as the ticks used by the joint program and the food rules. Something said with "no" is left out. */
const TROUBLE = [['knee',/ghutn|ghutan|\bknee/],['foot',/takhn|takhan|takhne|\bankle|\bedi|\bpair\b|\bpairon|\bpaon|\bpanv|\bfoot|\bfeet|\bheel/],['hip',/\bkul+h|\bhip/],['back',/\bkamar|\bpith\b|\bback/],['shoulder',/\bkandh|\bshoulder/],['thyroid',/th[aiy]*r[aoiy]*d/],['insulin',/insulin/],['sugar',/\bsugar|\bshugar|\bshugr|madhumeh|diab|da[iy]+[ae]?b/],['bp',/\bb ?p\b|\bbipi\b|\bbi pi\b|blood pres|blad pres|raktchap|raktachap/],['heart',/\bheart|\bhart\b|\bdil\b|hriday/],['heavy',/motap|\bmot[ai]\b|overweight|v[aj]+an (jyada|zyada|bad|bah)|\bobes/],['bones',/osteopor|haddi.{0,14}kam/],['unsteady',/chakkar|gir (jati|jata|gai|gaya|pad)|\bbalance|unstead/]];
function hearTrouble(text){ const out = new Set(); toLatin(text).replace(/aa+/g,'a').split(/,|\.|\baur\b|\blekin\b|\bpar\b|\band\b|\bbut\b/).forEach(c=>{ if(/\bnahi|\bnahin|\bno\b|\bnot\b|\bnhi\b/.test(c)) return; TROUBLE.forEach(([k,re])=>{ if(re.test(c)) out.add(k); }); }); return [...out]; }
/* Illnesses from the health list that were said, and words left over that nothing here knows, so they can be shown and never dropped silently. */
const SAID_ILL = [['kidney',/kidn|gurd[ae]|\bckd\b|dialys/],['ldl',/[kc]h?ol[ae]?st/],['liver',/\bliver|jigar/],['uric',/\bgout|uric|yuric/],['reflux',/acidit|asidit|reflu|heart ?burn|\bgas\b|\bgerd/],['stones',/pathri|kidney stone/],['iron',/an[ae]+mi|low iron|khun ki kami/],['pcos',/\bpco[sd]/],['pregnant',/pregnan|garbh/]];
function hearIll(text){ const conds = new Set(), unknown = []; toLatin(text).split(/,|\.|\n|\baur\b|\blekin\b|\band\b|\bbut\b|\bwith\b/).map(c=> c.replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean).forEach(c=>{ if(/\bnahi|\bnahin|\bno\b|\bnot\b|\bnhi\b/.test(c)) return; const x = c.replace(/aa+/g,'a'), stone = /stone|pathri/.test(x), l = SAID_ILL.filter(([k,re])=> re.test(x) && !(stone && k === 'kidney')).map(z=> z[0]); l.forEach(k=> conds.add(k)); if(!l.length && !TROUBLE.some(([,re])=> re.test(x)) && !/\bpain|\bdard|hurt|\bache|dukh|taklif|\bthik\b|\bfine\b/.test(x) && x.length > 2) unknown.push(c.slice(0,40)); }); return {conds:[...conds],unknown:[...new Set(unknown)].slice(0,6)}; }
/* What someone says they can do: kinds of movement, minutes, and getting down to the floor. */
function hearCan(text){ const t = toLatin(text).replace(/aa+/g,'a'), can = [], out = {}; if(/\bbahar|\bpark\b|outside|\bsair/.test(t)) can.push('out'); if(/\b(chal|chl|walk|tahal|tehal|ghum)/.test(t) && (!can.length || /\bghar|\bhome|house/.test(t))) can.unshift('walk'); if(/sa[iy]?i?k[ai]?l|cycl|\bbike/.test(t)) can.push('bike'); if(/\btair|\btera|swim|\bpool/.test(t)) can.push('pool'); if(/sidh|\bsidi|stair/.test(t) && !/(sidh|sidi|stair)\S*.{0,25}(nahi|\bnot\b|can ?t|mushkil)/.test(t)) can.push('stair'); out.can = can;
  const m = /(\S+)\s+min/.exec(t), tens = {pandrah:15,pandra:15,bis:20,bees:20,pachis:25,tis:30,tees:30,chalis:40,fifteen:15,twenty:20,thirty:30}, n = m && (/^\d+$/.test(m[1]) ? +m[1] : own_(tens,m[1]) ? tens[m[1]] : own_(NUMS,squash(m[1])) ? NUMS[squash(m[1])] : null); const v = /adha ghant|half (an )?hour/.test(t) ? 30 : n; if(v) out.mins = [5,10,15,20,30].reduce((a,b)=> Math.abs(b-v) < Math.abs(a-v) ? b : a); if(/(jamin|zamin|niche|neeche|farsh|floor).{0,30}(nahi|\bnot\b|can ?t|mushkil|dikkat)/.test(t)) out.floor = 'n'; return out; }
/* A plain day of eating from foods someone likes. role(food) says what each is; gaps are filled from the everyday list. */
const LAYOUT = {morning:['breakfast','fruit|dairy'],noon:['bread|rice','dal|protein','veg','salad','dairy'],snack:['fruit','nuts|snack|drink'],night:['bread','veg','dal|protein','salad']};
const slotKind = (i,n)=> n < 2 ? 'noon' : i === 0 ? 'morning' : i === n-1 ? 'night' : i === 1 ? 'noon' : 'snack';
function likedDays(liked,rest,role,meals,days){
  const used = new Map(), take = (roles,day)=>{ for(const r of roles.split('|')){ const l = liked.filter(f=> role(f) === r); if(l.length) return l.reduce((a,b)=> (used.get(b)||0) < (used.get(a)||0) ? b : a); } for(const r of roles.split('|')){ const l = rest.filter(f=> role(f) === r); if(l.length) return l.slice(0,4).reduce((a,b)=> (used.get(b)||0) < (used.get(a)||0) ? b : a); } return null; };
  return Array.from({length:days},(_,d)=>({meals:meals.map((meal,i)=>{ const items = []; LAYOUT[slotKind(i,meals.length)].forEach(r=>{ const f = take(r,d); if(f && !items.some(z=> z.f === f)){ items.push({f,q:/bread/.test(role(f)) ? 2 : 1}); used.set(f,(used.get(f)||0)+1); } }); return {meal,items}; }).filter(m=> m.items.length)}));
}

/* Movement said in the same breath as food: "walked 30 minutes and ate two rotis", "बीस मिनट वॉक की और दो रोटी खाई". Returns what was
   done, with minutes, and the words that are left for the food. The last number is minutes for one kilometre. */
const MOVED = [['Walking, brisk',/^(walk|walks|walked|walking|vok|vak|chala|chali|chale|chalna|chalne|tahla|tahli|tahle|tahalna|tahalne|tehla|tehli|tehalna|sair|ghuma|ghumi|ghume|ghumne|ghumna|paidal|stroll)$/,12],['Running, 8 km/h',/^(run|ran|running|raning|jog|jogged|jogging|joging|dauda|daudi|daude|daudna|daudne|daud)$/,7.5],['Cycling, easy',/^(cycle|cycled|cycling|bicycle|saikil|saikal|saikling|cykil|cykle)$/,4],['Surya namaskar',/^(namaskar|suryanamaskar)$/],['Yoga',/^(yoga|yog|yogasan|asan)$/],['Swimming, easy',/^(swim|swam|swimming|tairaki|taira|tairi|tairna|sviming)$/,40],['Stair climbing',/^(stairs|sidhi|sidhiyan|sidiyan|sidhiya)$/],['Skipping rope',/^(skipping|rassi|skiping)$/],['Badminton',/^(badminton|baidmintan)$/],['Cricket',/^(cricket|kriket|criket)$/],['Football',/^(football|futbol|futbal)$/],['Zumba or aerobics',/^(zumba|jumba|aerobics)$/],['Bollywood dancing',/^(dance|danced|dancing|dans|nacha|nachi|nachna)$/],['Weight training, general',/^(gym|jim|weights|workout|varkaut|kasrat)$/],['Stretching',/^(stretching|stretches|stretched|streching)$/],['Housework',/^(jhadu|pochha|pocha|housework|cleaning|safai)$/],['Gardening',/^(gardening|bagvani|garden)$/]];
const VAGUE = /^(chala|chali|chale|ghuma|ghumi|ghume|garden|run)$/, TENS = {pandrah:15,pandra:15,bis:20,bees:20,pachchis:25,pachis:25,tis:30,tees:30,paintis:35,chalis:40,paintalis:45,pachas:50,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,sixty:60};
function hearMoves(text){
  const t = toLatin(text).replace(/(\d)\s*(minutes?|mins?|hours?|hrs?|km|steps?)\b/g,'$1 $2').replace(/(\d),(\d{3})\b/g,'$1$2').replace(/,/g,' , ').replace(/[^a-z0-9., ]+/g,' ').replace(/\.(?!\d)/g,' , ').replace(/\b(one|ek|1) and a half (hours?|ghant\w*)|\bdedh ghant\w*/g,' 90 min ').replace(/\b(half (an )?hours?|aa?dha? ghant\w*|aa?dhe ghant\w*|a?adhaa ghant\w*)/g,' 30 min ').replace(/\ban hour\b/g,' 60 min ');
  const raw = t.split(/\s+/).filter(Boolean), clauses = [[]]; raw.forEach(w=>{ if(BREAKS.test(w)) clauses.push([]); else clauses[clauses.length-1].push(w); });
  const numOf = w=>{ if(w === undefined) return null; if(/^\d+(\.\d+)?$/.test(w)) return +w; const s = squash(w); return own_(TENS,s) ? TENS[s] : own_(NUMS,s) && s !== 'a' ? NUMS[s] : null; }, moves = [], rest = []; let open = null;
  clauses.forEach(c=>{
    const time = [], act = [], used = new Set();
    c.forEach((w,i)=>{ const n = numOf(c[i-1]), s = squash(w); let m = null; if(n !== null){ if(/^(min|mins|minute|minutes|minat|minut|mint)$/.test(s)) m = {min:n}; else if(/^(hour|hours|hr|hrs|ghanta|ghante)$/.test(s)) m = {min:n*60}; else if(/^(km|kilomitar|kilometer|kilometers|kilometre|kilometres)$/.test(s)) m = {km:n}; else if(/^(step|steps|kadam)$/.test(s) || s === 'hajar' && /^(step|steps|kadam)$/.test(squash(c[i+1]||''))) m = {steps:n*(s === 'hajar' ? 1000 : 1)}; } if(m){ time.push({...m,at:[i-1,i].concat(s === 'hajar' ? [i+1] : [])}); return; } const a = MOVED.find(z=> z[1].test(s) || z[1].test(w)); if(a && !act.some(z=> z.a === a)) act.push({a,i,s}); else if(a) used.add(i); });
    time.forEach(z=>{ if(z.steps && !act.length) act.push({a:MOVED[0],i:-1,s:'steps'}); });
    const add = (a,z)=>{ const min = z ? z.min || (z.km ? z.km*(a[2]||12) : z.steps/100) : null, m = {name:a[0],min:min ? Math.max(1,Math.min(600,Math.round(min))) : 30,guess:!min}; moves.push(m); return m; };
    if(act.length && c.some(w=> /^(nahi|nahin|nhi|not|didnt|didn|no|never)$/.test(squash(w)))){ act.forEach(x=> used.add(x.i)); time.forEach(z=> z.at.forEach(i=> used.add(i))); rest.push(c.filter((w,i)=> !used.has(i) && !/^(did|didn|not|no|t|ki+|kiya+)$/.test(w)).join(' ')); return; }
    if(act.length){ let hit = false; act.forEach((x,n)=>{ const z = time[n] || (act.length > 1 && time.length === 1 && n ? null : time[0]); if(!z && VAGUE.test(x.s)) return; hit = true; used.add(x.i); if(z) z.at.forEach(i=> used.add(i)); const m = add(x.a,z); open = z ? null : m; });
      if(!hit){ rest.push(c.join(' ')); return; }
      rest.push(c.filter((w,i)=> !used.has(i) && !/^(kiy?a+|kiye|ki|kari|karke|karne|did|went|go|going|gaya+|gayi|gai|for|after|before|baad|surya?|minutes?|outside|around|about|lagbhag|played|play|khela+|kheli|lagaya+|hui|hua+|climbed|to|office|home|ghar)$/.test(w)).join(' ')); return; }
    if(time.length && open && c.every((w,i)=> time.some(z=> z.at.includes(i)) || NOISE.test(w))){ const z = time[0]; open.min = Math.round(z.min || (z.km ? z.km*12 : z.steps/100)); open.guess = false; open = null; return; }
    rest.push(c.join(' '));
  });
  return moves.length || clauses.some(c=> c.some(w=> /^(nahi|nahin|nhi|not|didn)$/.test(w)) && c.some(w=> MOVED.some(z=> z[1].test(squash(w))))) ? {moves,rest:rest.filter(Boolean).join(' , ')} : {moves:[],rest:text};
}
