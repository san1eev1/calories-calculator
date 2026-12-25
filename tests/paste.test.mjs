// Pasted diet plans: every common way of writing the numbers.  node tests/paste.test.mjs
import fs from 'fs'; import assert from 'assert';
const a = fs.readFileSync('app.js','utf8'), cut = (x,y)=> a.slice(a.indexOf(x),a.indexOf(y,a.indexOf(x)));
const read = new Function(cut('const NUTRIENT_KEYS','const DEFAULT_GOALS')+';const titleCase = x=> x, own = (o,k)=> Object.prototype.hasOwnProperty.call(o,k);'+cut('const PLAN_KEYS','/* ---------- Updates')+';return readPlan')();
const one = t=>{ const i = read('== A ==\n'+t).meals[0].items[0]; return [i.food.kcal,i.food.protein,i.food.carbs,i.food.fat].map(v=> Math.round(v*i.qty*10)/10); }, want = [250,18.3,1.2,20.8];
for(const t of ['Kcal 250, Protein 18.3g, Carbs 1.2g, Fat 20.8g','Kcal 250,Protein 18.3g,Carbs 1.2g,Fat 20.8g','Calories: 250\nProtein: 18.3 g\nCarbs: 1.2 g\nFat: 20.8 g','Kcal: 250 | Protein: 18.3 g | Carbs: 1.2 g | Fat: 20.8 g','Kcal 250; Protein (g): 18.3; Carbs - 1.2g; Fat = 20.8g','Protein 18.3g, Carbs 1.2g, Fat 20.8g, Kcal 250','Macros: Kcal 250, Protein 18.3g, Carbs 1.2g, Fat 20.8g']) assert.deepEqual(one('Paneer - 100 g\n'+t),want,t);
assert.equal(one('Mix - 300 g\nKcal 1,265, Protein 40g, Carbs 100g, Fat 78g')[0],1265); assert.equal(read('== A ==\nProtein powder - 30 g\nKcal 120, Protein 24g, Carbs 3g, Fat 1g').meals[0].items[0].food.name,'Protein powder');
{ const m = read('== A ==\nMilk - 100 g\nKcal 60, Protein 3g, Carbs 5g, Fat 3g\n== B ==\nMilk - 200 g\nKcal 120, Protein 9g, Carbs 5g, Fat 6g\n== C ==\nMilk - 200 g\nKcal 120, Protein 6g, Carbs 10g, Fat 6g').meals.map(x=> x.items[0]); assert.deepEqual(m.map(i=> i.food.protein*i.qty),[3,9,6]); assert.equal(m[2].food,m[0].food,'the same food at two amounts is one food'); assert.notEqual(m[1].food,m[0].food); }
console.log('ok paste');
