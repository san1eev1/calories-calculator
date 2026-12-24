/* ---------- The phone's own health file ----------
   Apple Health's "Export All Health Data": a zip with export.xml inside. Android's steps are pasted in instead.
   Everything is read here on the phone. Several apps and a watch often record the same walk, so steps and energy take the source with the most, never the sum of them all. */
const PHONE_KINDS = {steps:['Steps','',1,100000],active:['Active energy','kcal',1,15000],dist:['Walking distance','km',.01,300],weight:['Weight','kg',20,400],fat:['Body fat','%',2,70],waist:['Waist','cm',30,250],sleep:['Sleep','hours',.3,24],rhr:['Resting heart rate','bpm',25,200],hrv:['Heart rate variability','ms',1,400],vo2:['Cardio fitness (VO₂ max)','ml/kg/min',5,100],spo2:['Blood oxygen','%',50,100],resp:['Breathing rate','a minute',4,60],bp:['Blood pressure','mmHg',60,280]};
const bytesOf = async(f,a,b)=> new DataView(await f.slice(a,b).arrayBuffer());
async function zipList(f){
  const tail = Math.max(0,f.size-66000), v = await bytesOf(f,tail,f.size); let e = v.byteLength-22; while(e >= 0 && v.getUint32(e,true) !== 0x06054b50) e--; if(e < 0) throw Error('zip');
  let n = v.getUint16(e+10,true), size = v.getUint32(e+12,true), at = v.getUint32(e+16,true); const big = (d,o)=> Number(d.getBigUint64(o,true));
  if((at === 0xffffffff || n === 0xffff || size === 0xffffffff) && e >= 20 && v.getUint32(e-20,true) === 0x07064b50){ const p = big(v,e-12), z = await bytesOf(f,p,p+56); n = big(z,32); size = big(z,40); at = big(z,48); }
  const c = await bytesOf(f,at,at+size), out = [], dec = new TextDecoder(); let o = 0;
  for(let i=0;i<n && o+46 <= c.byteLength && c.getUint32(o,true) === 0x02014b50;i++){ const nl = c.getUint16(o+28,true), xl = c.getUint16(o+30,true), cl = c.getUint16(o+32,true), x = {how:c.getUint16(o+10,true),packed:c.getUint32(o+20,true),size:c.getUint32(o+24,true),at:c.getUint32(o+42,true),name:dec.decode(new Uint8Array(c.buffer,o+46,nl))};
    for(let q=o+46+nl,end=q+xl;q+4 <= end;){ const id = c.getUint16(q,true), l = c.getUint16(q+2,true); if(id === 1){ let r = q+4; ['size','packed','at'].forEach(k=>{ if(x[k] === 0xffffffff && r+8 <= q+4+l){ x[k] = big(c,r); r += 8; } }); } q += 4+l; }
    out.push(x); o += 46+nl+xl+cl; }
  return out;
}
async function unzip(f,x){ const h = await bytesOf(f,x.at,x.at+30), s = x.at+30+h.getUint16(26,true)+h.getUint16(28,true), body = f.slice(s,s+x.packed).stream(); if(x.how === 0) return body; if(x.how !== 8 || typeof DecompressionStream === 'undefined') throw Error('old'); return body.pipeThrough(new DecompressionStream('deflate-raw')); }

/* Collects readings by day. add: many small amounts from one source. last: the latest reading of the day. mean: the day's average. */
function dayBook(){
  const sum = {}, last = {}, mean = {}, nights = {};
  return {add(k,day,src,v){ const d = (sum[k] = sum[k]||{})[day] = sum[k][day]||{}; d[src] = (d[src]||0)+v; }, last(k,day,t,v){ const d = last[k] = last[k]||{}; if(!d[day] || t >= d[day][0]) d[day] = [t,v]; }, mean(k,day,v){ const d = (mean[k] = mean[k]||{})[day] = mean[k][day]||[0,0]; d[0] += v; d[1]++; }, night(day,src,a,b){ const d = nights[day] = nights[day]||{}; (d[src] = d[src]||[]).push([a,b]); },
    close(){ const out = {}, put = (k,day,v)=>{ (out[k] = out[k]||{})[day] = v; };
      Object.entries(sum).forEach(([k,ds])=> Object.entries(ds).forEach(([day,s])=> put(k,day,Math.max(...Object.values(s))))); Object.entries(last).forEach(([k,ds])=> Object.entries(ds).forEach(([day,x])=> put(k,day,x[1]))); Object.entries(mean).forEach(([k,ds])=> Object.entries(ds).forEach(([day,x])=> put(k,day,x[0]/x[1])));
      Object.entries(nights).forEach(([day,s])=> put('sleep',day,Math.max(...Object.values(s).map(list=>{ let t = 0, end = -Infinity; list.sort((a,b)=> a[0]-b[0]).forEach(([a,b])=>{ if(b > end){ t += b-Math.max(a,end); end = b; } }); return t/36e5; })))); return out; }};
}
/* Units are settled and anything impossible is dropped. */
function tidyDays(got){
  const out = {}; Object.entries(got).forEach(([k,ds])=>{ const [,,lo,hi] = PHONE_KINDS[k], dp = ['weight','sleep','fat','waist','vo2','resp','dist'].includes(k) ? 10 : 1; Object.entries(ds).forEach(([day,v])=>{ if(k === 'bp' ? !(v[0] >= 60 && v[0] <= 280 && v[1] >= 30 && v[1] <= 180 && v[1] < v[0]) : !(v >= lo && v <= hi)) return; (out[k] = out[k]||{})[day] = k === 'bp' ? v.map(Math.round) : Math.round(v*dp)/dp; }); }); return out;
}

const APPLE = {StepCount:'steps',ActiveEnergyBurned:'active',DistanceWalkingRunning:'dist',BodyMass:'weight',BodyFatPercentage:'fat',WaistCircumference:'waist',RestingHeartRate:'rhr',HeartRateVariabilitySDNN:'hrv',VO2Max:'vo2',OxygenSaturation:'spo2',RespiratoryRate:'resp',BloodPressureSystolic:'sys',BloodPressureDiastolic:'dia',SleepAnalysis:'sleep'};
const APPLE_RE = ()=> new RegExp(`<Record type="HK(?:Quantity|Category)TypeIdentifier(${Object.keys(APPLE).join('|')})"([^>]*)>|<ActivitySummary ([^>]*)>`,'g');
async function readApple(stream,from,tick){
  const book = dayBook(), rings = {}, bp = {}, dec = new TextDecoder(), rd = stream.getReader(), get = (s,k)=>{ const i = s.indexOf(' '+k+'="'); if(i < 0) return ''; const a = i+k.length+3; return s.slice(a,s.indexOf('"',a)); }, when = s=> Date.parse(s.replace(/^(\S+) (\S+) ([+-]\d\d)(\d\d)$/,'$1T$2$3:$4')); let left = '', real = false, seen = 0;
  for(;;){ const {value,done} = await rd.read(); left += done ? dec.decode() : dec.decode(value,{stream:true}); if(value){ seen += value.length; tick(seen); } if(!real && /<HealthData|<Record |<ActivitySummary /.test(left)) real = true;
    const cut = done ? left.length : left.lastIndexOf('<'), text = left.slice(0,Math.max(0,cut)); left = left.slice(Math.max(0,cut)); if(left.length > 5e6) throw Error('kind');
    for(const m of text.matchAll(APPLE_RE())){
      if(m[3]){ const s = ' '+m[3], day = get(s,'dateComponents'), v = parseFloat(get(s,'activeEnergyBurned')); if(day >= from && v > 0) rings[day] = /kj/i.test(get(s,'activeEnergyBurnedUnit')) ? v/4.184 : v; continue; }
      const k = APPLE[m[1]], s = m[2], a = get(s,'startDate'), day = a.slice(0,10); if(!(day >= from) || day.length !== 10) continue; const u = get(s,'unit').toLowerCase(), src = get(s,'sourceName'); let v = parseFloat(get(s,'value'));
      if(k === 'sleep'){ if(!/Asleep/.test(get(s,'value'))) continue; const t = when(a), e = when(get(s,'endDate')); if(!(e > t)) continue; const n = new Date(Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8,10),+a.slice(11,13)+6)); book.night(n.toISOString().slice(0,10),src,t,e); continue; }
      if(!Number.isFinite(v)) continue;
      if(k === 'active') v = u === 'kj' ? v/4.184 : v; else if(k === 'dist') v = u === 'mi' ? v*1.609344 : u === 'm' ? v/1000 : v; else if(k === 'weight') v = u === 'lb' ? v*.45359237 : u === 'st' ? v*6.35029318 : u === 'g' ? v/1000 : v; else if(k === 'waist') v = u === 'in' ? v*2.54 : u === 'm' ? v*100 : v; else if((k === 'fat' || k === 'spo2') && v <= 1) v *= 100;
      if(k === 'steps' || k === 'active' || k === 'dist') book.add(k,day,src,v); else if(k === 'sys' || k === 'dia') (bp[a] = bp[a]||{})[k] = v; else if(k === 'weight' || k === 'fat' || k === 'waist' || k === 'vo2') book.last(k,day,a,v); else book.mean(k,day,v);
    }
    if(done) break; }
  if(!real) throw Error('kind'); Object.keys(bp).forEach(a=>{ if(bp[a].sys && bp[a].dia) book.last('bp',a.slice(0,10),a,[bp[a].sys,bp[a].dia]); });
  const out = book.close(); if(Object.keys(rings).length) out.active = {...out.active,...rings}; return tidyDays(out);
}

/* The zip the Health app makes, or the export.xml inside it. */
async function readPhoneFile(f,from,tick){
  const head = new TextDecoder().decode(await f.slice(0,400).arrayBuffer());
  if(!head.startsWith('PK')){ if(!/<\?xml|<HealthData/.test(head)) throw Error('kind'); return {days:await readApple(f.stream(),from,n=> tick(n/f.size))}; }
  const list = await zipList(f), xml = list.filter(x=> /\.xml$/i.test(x.name) && !/cda/i.test(x.name)).sort((a,b)=> b.size-a.size)[0];
  if(xml) return {days:await readApple(await unzip(f,xml),from,n=> tick(n/xml.size))}; throw Error(list.length ? 'kind' : 'empty');
}
