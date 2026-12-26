/* ---------- Training rules ----------
   Plain data and pure functions, like health.js: no AI and no storage. Every figure has a source in TRAIN_SOURCES. */
const TRAIN_SOURCES = {
  volume:['Schoenfeld 2017, weekly sets and muscle growth','https://pubmed.ncbi.nlm.nih.gov/27433992/'],
  volume2:['Baz-Valle 2022, 12 to 20 weekly sets','https://pubmed.ncbi.nlm.nih.gov/35291645/'],
  rest:['Rest between sets and muscle growth, 2024 review','https://pubmed.ncbi.nlm.nih.gov/39205815/'],
  gain:['Iraki 2019, eating to build muscle','https://pubmed.ncbi.nlm.nih.gov/31247944/'],
  cut:['Helms 2014, losing fat and keeping muscle','https://pubmed.ncbi.nlm.nih.gov/24864135/'],
  move:['World Health Organization, physical activity 2020','https://www.who.int/europe/publications/i/item/9789240014886'],
  sleep:['American Academy of Sleep Medicine, adult sleep','https://pubmed.ncbi.nlm.nih.gov/25979105/'],
};
const MUSCLES = ['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'], BIG_MUSCLES = ['Chest','Back','Shoulders','Quads','Hamstrings'];
/* First match wins. A muscle that only helps counts as half a set. */
const WORKS = [
  [/laterals?.*shrug/i,{Shoulders:1,Back:1}],
  [/cal(f|ves).*face ?pull/i,{Calves:1,Shoulders:1,Back:.5}],
  [/side laterals?/i,{Shoulders:1}],
  [/stick the landing|curtsy|single-leg squat/i,{Quads:1,Glutes:.5}],
  [/donkey kick/i,{Glutes:1}],
  [/wrist push/i,{}],
  [/shrug in a plank/i,{Shoulders:.5}],
  [/pike hold/i,{Shoulders:1}],
  [/pelvic floor/i,{}],
  [/heel drop/i,{Calves:1}],
  [/small jump|stamping/i,{Quads:.5,Calves:.5}],
  [/shrug/i,{Back:1}],
  [/wrist|forearm|farmer|\bcarry\b|chin tuck|footwork/i,{}],
  [/handstand|wall walk/i,{Shoulders:1,Triceps:.5}],
  [/muscle-?\s?up/i,{Back:1,Chest:.5,Triceps:.5}],
  [/wall sit|sled push|wall ball/i,{Quads:1,Glutes:.5}],
  [/sled pull|skierg|^row,|dead hang|scapular|superman|snow angel/i,{Back:1}],
  [/burpee/i,{Chest:.5,Quads:.5}],
  [/climber|bear crawl|march|step touch/i,{Abs:.5}],
  [/external rotation|wall angel|wall slide|table slide|pendulum/i,{Shoulders:1}],
  [/blade squeeze|shrug|suitcase|neck press/i,{Back:.5}],
  [/grip squeeze|forearm|towel scrunch/i,{}],
  [/hip extension|pelvic tilt|side steps/i,{Glutes:1}],
  [/quad set|knee extension|heel slide/i,{Quads:1}],
  [/knee lift|shape changes/i,{Abs:1}],
  [/hamstring slide/i,{Hamstrings:1,Glutes:.5}],
  [/face ?pull|rear delt|rear fly|reverse (fly|pec|cable)/i,{Shoulders:1,Back:.5}],
  [/leg curl|hamstring|nordic/i,{Hamstrings:1}],
  [/sit to stand|step-?\s?up, low/i,{Quads:1,Glutes:.5}],
  [/straight leg raise/i,{Quads:1}],
  [/side leg raise|clam|hip hinge/i,{Glutes:1}],
  [/^balance/i,{}],
  [/pull-?apart/i,{Shoulders:1,Back:.5}],
  [/leg raise|knee raise|bird ?dog|crunch|plank|\babs?\b|\bcore\b|twist|sit-?\s?up|roll-?\s?out|woodchop|dead ?bug|hollow|l-sit hold/i,{Abs:1}],
  [/calf|calves|ankle/i,{Calves:1}],
  [/leg extension/i,{Quads:1}],
  [/hip thrust|glute|hip abduct/i,{Glutes:1,Hamstrings:.5}],
  [/back extension|hyperextension|romanian|\brdl\b|stiff|good ?morning/i,{Hamstrings:1,Glutes:1,Back:.5}],
  [/deadlift/i,{Hamstrings:1,Glutes:1,Back:1}],
  [/thruster/i,{Quads:1,Glutes:.5,Shoulders:1}],
  [/squat|leg press|lunge|step-?\s?up|\bhack\b/i,{Quads:1,Glutes:.5}],
  [/tricep|skull|push-?\s?down|overhead extension|close-?\s?grip (bench|press)/i,{Triceps:1}],
  [/upright row|(lateral|side|front) raise/i,{Shoulders:1}],
  [/overhead press|shoulder|military|arnold|\bohp\b|push press|pike push/i,{Shoulders:1,Triceps:.5}],
  [/pull-?\s?up|chin-?\s?up|pull-?\s?down|\brows?\b|rowing|shrug|pull-?\s?over|\blat\b/i,{Back:1,Biceps:.5}],
  [/curl|bicep/i,{Biceps:1}],
  [/\bdips?\b/i,{Chest:1,Triceps:1}],
  [/bench|chest|\bfl(y|ye|yes|ies)\b|push-?\s?up|\bpec\b|incline|decline|press/i,{Chest:1,Triceps:.5,Shoulders:.5}],
];
const works = e=>{ if(e.kind === 'cardio') return {}; const w = WORKS.find(x=> x[0].test(e.name)); if(!w) return null; return /\bfl(y|ye|yes|ies)\b|\bpec\b|cross-?over/i.test(e.name) && w[1].Chest ? {Chest:1} : w[1]; };
/* Held for a time: the number logged for a set is seconds, not reps. */
const holds = name=> /^balance|plank(?! ?(up|jack|tap|row))|\bhold(?!ing)|hollow|wall ?sit|dead ?hang/i.test(name);
const timed = name=> /^balance|pike hold|bird ?dog|dead ?bug|plank|hold(?!ing)|hollow|wall ?sit|superman|snow angel|climber|bear crawl|march|step touch|dead ?hang|\bcarry/i.test(name);
const barbell = name=> !/\bdb\b|dumb|machine|cable|smith|goblet|bulgarian|split|sissy|hack|kettle|\bkb\b/i.test(name) && /barbell|\bbench press|\bsquat|deadlift|overhead press|military/i.test(name);
const legLift = name=> /squat|deadlift|leg press|hip thrust/i.test(name) && !/split|goblet|pistol/i.test(name);

/* Estimated heaviest single lift: weight x (1 + reps / 30), the Epley formula. Past 12 reps it drifts too far to use.
   For pull-ups and dips your own body is part of the weight, so it is added first and taken off after. */
const oneRep = (kg,reps,own_ = 0)=> kg > 0 && reps >= 1 && reps <= 12 ? reps === 1 ? kg : (kg+own_)*(1+reps/30)-own_ : null;

/* Reps to aim for: what the workout says, or what the exercise usually suits, moved to fit how you already train. */
const BANDS = [[3,6],[6,10],[10,15],[15,25]];
function repRange(e,logs){
  if(e.lo) return [e.lo,e.hi];
  const usual = e.kind === 'compound' ? [6,10] : [10,15], reps = logs.map(l=> l.reps).filter(Boolean).sort((a,b)=> a-b), mid = reps[reps.length>>1];
  return !mid || mid >= usual[0] && mid <= usual[1] ? usual : BANDS.find(b=> mid <= b[1]) || BANDS[3];
}
/* What to do next time, from the last sessions (newest first). Reps go up first; weight goes up once every set reaches the top.
   step is the smallest sensible jump, in the same unit as kg. */
function nextLift(e,past,step){
  const last = past[0] && past[0].log.filter(l=> l && l.reps); if(!last || !last.length || e.kind === 'cardio' || timed(e.name)) return null;
  const kg = Math.max(...last.map(l=> l.kg||0)), top = last.filter(l=> (l.kg||0) === kg), [lo,hi] = repRange(e,top), low = Math.min(...top.map(l=> l.reps)), hard = Math.max(...top.map(l=> l.rpe||0));
  const score = s=>{ const l = s.log.filter(x=> x && x.reps); return l.length ? Math.max(...l.map(x=> x.kg ? x.kg*(1+Math.min(x.reps,12)/30) : x.reps/100)) : 0; };
  if(past.length > 2 && score(past[0]) < score(past[1])*.99 && score(past[1]) < score(past[2])*.99) return kg ? {how:'back',kg:Math.max(step,Math.round(kg*.9/step)*step),reps:hi,lo,hi,why:'You’ve dropped two sessions in a row. Go about 10% lighter this time and build back up.'} : {how:'back',kg:null,reps:Math.max(1,Math.round(low*.8)),lo,hi,why:'You’ve dropped two sessions in a row. Do fewer reps this time and rest well.'};
  if(low >= hi && hard < 10) return kg ? {how:'up',kg:kg+step,reps:lo,lo,hi,why:`Every set reached ${hi} reps, so add weight, or the smallest jump you have.`} : {how:'up',kg:null,reps:low+1,lo,hi,why:`Every set reached ${hi} reps. Add a rep, or add some weight.`};
  if(hard >= 10) return {how:'hold',kg:kg||null,reps:clamp(low,1,hi),lo,hi,why:'Last time was all-out. Repeat it and leave a rep or two in reserve.'};
  return {how:'reps',kg:kg||null,reps:Math.min(low+1,hi),lo,hi,why:kg ? `Same weight, one more rep. Add weight when every set reaches ${hi}.` : `One more rep. Make it harder when every set reaches ${hi}.`};
}
/* Plates for each side of the bar, largest first. Returns null when they can't make the weight exactly. */
function plates(total,bar,sizes){ let left = (total-bar)/2; if(left < 0) return null; const out = []; sizes.forEach(p=>{ while(left >= p-1e-6){ out.push(p); left -= p; } }); return Math.abs(left) < 1e-6 ? out : null; }

/* Ready-made weeks. Every one trains each big muscle at least twice, which is easier to recover from than one long day. */
const PLANS = [
  /* Single workouts to add to your own. They don't fill a week, so they never replace one. */
  {id:'sanju',solo:true,n:'Sanju’s workout routine',w:'Three days: chest and triceps, back and biceps, legs and shoulders. From the person who made Thali.',days:{},r:{A:['Chest + Triceps','Incline DB press 3 sets\nBench press 3 sets\nWeighted dips 2 sets\nCable fly 2 sets\nOverhead triceps extension / lying skull crushers + close grip bench press 3 sets\nTriceps pushdown 4 sets\nMachine abs crunches 4 sets'],B:['Back + Biceps','Weighted pull ups 2 sets\nWide / neutral grip lat pulldown 3 sets\nBB rows 3 sets\nV-bar rowing 2 sets\nBack extension 4 sets\nBarbell shrugs / farmer’s walk 3 sets\nSeated preacher curls 3 sets\nIncline DB curls 3 sets\nHammer curls 3 sets\nWrist curls + reverse wrist curls 2 sets\nLying leg raises 4 sets'],C:['Leg + Shoulder','BB / hack squats 3 sets\nRomanian deadlift 2 sets\nHamstring curls 4 sets\nLeg extension / Bulgarian split squats 3 sets\nLeg press calf raises 2 sets\n+ Seated calf raises 2 sets\nDB shoulder press 3 sets\nDB side lateral raises, 2 heavy and 2 light 4 sets\nFace pull 2 sets\n+ Reverse pec dec fly 2 sets\nCable twist 3 sets']},
    // earlier versions, so a copy nobody has edited can be brought up to date
    was:[{A:['Chest + Triceps','Incline DB press 3 sets\nBench press 3 sets\nWeighted dips 2 sets\nCable fly 2 sets\nOverhead triceps extension / lying skull crushers + close grip bench press 3 sets\nTriceps pushdown 3 sets\nMachine abs crunches 3 sets'],B:['Back + Biceps','Weighted pull ups 3 sets\nWide / neutral grip lat pulldown 3 sets\nBB rows 3 sets\nV-bar rowing 2 sets\nBarbell shrugs / farmer’s walk 3 sets\nSeated preacher curls 3 sets\nIncline DB curls 3 sets\nHammer curls 3 sets\nWrist curls + reverse wrist curls 2 sets\nLying leg raises 3 sets'],C:['Leg + Shoulder','BB / hack squats 3 sets\nRomanian deadlift 3 sets\nHamstring curls 2 sets\nLeg extension / Bulgarian split squats 3 sets\nLeg press calf raises, then seated calf raises 2 sets\nDB shoulder press 2 sets\nDB side lateral raises, 2 heavy and 2 light 4 sets\nFace pull 2 sets\nReverse pec dec fly 2 sets\nCable twist 3 sets',{A:['Chest + Triceps','Incline DB press 3 sets\nBench press 3 sets\nWeighted dips 2 sets\nCable fly 2 sets\nOverhead triceps extension / lying skull crushers + close grip bench press 3 sets\nTriceps pushdown 4 sets\nMachine abs crunches 4 sets'],B:['Back + Biceps','Weighted pull ups 2 sets\nWide / neutral grip lat pulldown 3 sets\nBB rows 3 sets\nV-bar rowing 2 sets\nBack extension 4 sets\nBarbell shrugs / farmer’s walk 3 sets\nSeated preacher curls 3 sets\nIncline DB curls 3 sets\nHammer curls 3 sets\nWrist curls + reverse wrist curls 2 sets\nLying leg raises 4 sets'],C:['Leg + Shoulder','BB / hack squats 3 sets\nRomanian deadlift 2 sets\nHamstring curls 4 sets\nLeg extension / Bulgarian split squats 3 sets\nLeg press calf raises, then seated calf raises 2 sets\nDB shoulder press 3 sets\nDB side lateral raises, 2 heavy and 2 light 4 sets\nFace pull, then reverse pec dec fly 2 sets\nCable twist 3 sets']}]},{A:['Chest + Triceps','Incline DB press 3 sets\nBench press 3 sets\nWeighted dips 2 sets\nCable fly 2 sets\nOverhead triceps extension / lying skull crushers + close grip bench press 3 sets\nTriceps pushdown 4 sets\nMachine abs crunches 4 sets'],B:['Back + Biceps','Weighted pull ups 2 sets\nWide / neutral grip lat pulldown 3 sets\nBB rows 3 sets\nV-bar rowing 2 sets\nBack extension 4 sets\nBarbell shrugs / farmer’s walk 3 sets\nSeated preacher curls 3 sets\nIncline DB curls 3 sets\nHammer curls 3 sets\nWrist curls + reverse wrist curls 2 sets\nLying leg raises 4 sets'],C:['Leg + Shoulder','BB / hack squats 3 sets\nRomanian deadlift 2 sets\nHamstring curls 4 sets\nLeg extension / Bulgarian split squats 3 sets\nLeg press calf raises, then seated calf raises 2 sets\nDB shoulder press 3 sets\nDB side lateral raises, 2 heavy and 2 light 4 sets\nFace pull 2 sets\nReverse pec dec fly 2 sets\nCable twist 3 sets']},{A:['Chest + Triceps','Incline DB press 3 sets\nBench press 3 sets\nWeighted dips 2 sets\nCable fly 2 sets\nOverhead triceps extension / lying skull crushers + close grip bench press 3 sets\nTriceps pushdown 4 sets\nMachine abs crunches 4 sets'],B:['Back + Biceps','Weighted pull ups 2 sets\nWide / neutral grip lat pulldown 3 sets\nBB rows 3 sets\nV-bar rowing 2 sets\nBack extension 4 sets\nBarbell shrugs / farmer’s walk 3 sets\nSeated preacher curls 3 sets\nIncline DB curls 3 sets\nHammer curls 3 sets\nWrist curls + reverse wrist curls 2 sets\nLying leg raises 4 sets'],C:['Leg + Shoulder','BB / hack squats 3 sets\nRomanian deadlift 2 sets\nHamstring curls 4 sets\nLeg extension / Bulgarian split squats 3 sets\nLeg press calf raises, then seated calf raises 2 sets\nDB shoulder press 3 sets\nDB side lateral raises, 2 heavy and 2 light 4 sets\nFace pull, then reverse pec dec fly 2 sets\nCable twist 3 sets']}]},
  {id:'full',n:'Full body, 3 days',w:'Best if you’re new, coming back, or short of time.',days:{1:'A',3:'B',5:'C'},r:{A:['Full body A','Squat 4 x 6-10\nBench press 4 x 6-10\nBarbell row 3 x 6-10\nLeg curl 3 x 10-15\nLateral raise 3 x 10-15\nPlank 3 sets'],B:['Full body B','Romanian deadlift 3 x 6-10\nOverhead press 3 x 6-10\nLat pulldown 3 x 8-12\nLeg press 3 x 8-12\nIncline DB press 3 x 8-12\nDB curl 3 x 10-15'],C:['Full body C','Leg press 3 x 8-12\nDB bench press 3 x 8-12\nCable row 3 x 8-12\nLeg curl 4 x 10-15\nFace pull 3 x 12-15\nTriceps pushdown 3 x 10-15\nCalf raise 3 x 10-15']}},
  {id:'ul',n:'Upper and lower, 4 days',w:'A good balance once you’ve trained for a few months.',days:{1:'A',2:'B',4:'C',5:'D'},r:{A:['Upper A','Bench press 4 x 6-10\nBarbell row 4 x 6-10\nOverhead press 3 x 6-10\nLat pulldown 3 x 8-12\nDB curl 3 x 10-15\nTriceps pushdown 3 x 10-15'],B:['Lower A','Squat 4 x 6-10\nRomanian deadlift 3 x 6-10\nLeg extension 3 x 10-15\nLeg curl 3 x 10-15\nCalf raise 4 x 10-15\nHanging leg raise 3 x 10-15'],C:['Upper B','Incline DB press 4 x 8-12\nPull-ups 4 x 6-10\nCable fly 3 x 10-15\nCable row 3 x 8-12\nLateral raise 4 x 12-15\nHammer curl 3 x 10-15\nOverhead extension 3 x 10-15'],D:['Lower B','Leg press 4 x 8-12\nHip thrust 3 x 8-12\nWalking lunge 3 x 8-12\nLeg curl 4 x 10-15\nCalf raise 4 x 10-15\nCable crunch 3 x 10-15']}},
  {id:'ppl',n:'Push, pull, legs, 6 days',w:'For experienced lifters who sleep and eat enough to recover.',days:{1:'A',2:'B',3:'C',4:'D',5:'E',6:'F'},r:{A:['Push A','Bench press 4 x 6-10\nOverhead press 3 x 6-10\nCable fly 3 x 10-15\nLateral raise 3 x 12-15\nTriceps pushdown 3 x 10-15'],B:['Pull A','Barbell row 4 x 6-10\nLat pulldown 3 x 8-12\nFace pull 3 x 12-15\nDB curl 3 x 10-15'],C:['Legs A','Squat 4 x 6-10\nRomanian deadlift 3 x 6-10\nLeg extension 3 x 10-15\nLeg curl 3 x 10-15\nCalf raise 4 x 10-15'],D:['Push B','Incline DB press 4 x 8-12\nDB shoulder press 3 x 8-12\nLateral raise 3 x 12-15\nOverhead extension 3 x 10-15'],E:['Pull B','Pull-ups 4 x 6-10\nCable row 3 x 8-12\nHammer curl 3 x 10-15\nHanging leg raise 3 x 10-15'],F:['Legs B','Leg press 4 x 8-12\nHip thrust 3 x 8-12\nLeg curl 4 x 10-15\nCalf raise 4 x 10-15\nCable crunch 3 x 10-15']}},
  {id:'home',n:'At home, 3 days',w:'No gym. A pair of dumbbells or a loaded bag is enough.',days:{1:'A',3:'B',5:'A'},r:{A:['Home A','Push-ups 4 x 8-15\nDB row 4 x 8-15\nGoblet squat 4 x 8-15\nGlute bridge 3 x 10-20\nSliding leg curl 3 x 8-15\nDB shoulder press 3 x 8-15\nPlank 3 sets'],B:['Home B','DB floor press 4 x 8-15\nDB Romanian deadlift 4 x 8-15\nSplit squat 3 x 8-15\nDB row 4 x 8-15\nLateral raise 3 x 12-20\nDB curl 3 x 10-15']}},
];
/* Weight change a week, as a share of body weight, that suits each goal. */
const PACE = {bulk:[.0025,.005],cut:[-.01,-.005],maintain:[-.0025,.0025]};
/* A slower pace is fine when it's the one you chose. */
function paceRange(goalType,wantKg,kg){ const [a,b] = PACE[goalType].map(x=> x*kg); return goalType === 'bulk' ? [Math.min(a,wantKg),b] : goalType === 'cut' ? [a,Math.max(b,-wantKg)] : [a,b]; }
/* Calories to add or take away, from what the scales have done. One small step at a time. */
function calorieStep(goalType,wantKg,kg,actual){
  const [a,b] = paceRange(goalType,wantKg,kg), aim = goalType === 'maintain' ? 0 : clamp(goalType === 'cut' ? -wantKg : wantKg,a,b);
  if(actual >= a-.02 && actual <= b+.02) return 0; return clamp(Math.round((aim-actual)*1100/50)*50,-250,250);
}
