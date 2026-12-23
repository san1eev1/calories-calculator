// Renders web/icon.svg to every icon size. Run: NODE_PATH=$(npm root -g) node scripts/make_icons.mjs
import {createRequire} from 'module'; import fs from 'fs';
const {chromium} = createRequire(import.meta.url)('playwright');
const svg = fs.readFileSync('web/icon.svg','utf8'), res = 'android/app/src/main/res/';
const plate = svg.replace(/<rect[^>]*>/,'');
const jobs = [['web/icon-180.png',180],['web/icon-192.png',192],['web/icon-512.png',512],['web/icon-maskable-512.png',512,.8],['ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png',1024]];
for(const [d,s,f] of [['mdpi',48,108],['hdpi',72,162],['xhdpi',96,216],['xxhdpi',144,324],['xxxhdpi',192,432]]) jobs.push([`${res}mipmap-${d}/ic_launcher.png`,s],[`${res}mipmap-${d}/ic_launcher_round.png`,s,1,'round'],[`${res}mipmap-${d}/ic_launcher_foreground.png`,f,.68,'fg']);
const b = await chromium.launch(), p = await b.newPage();
for(const [out,size,scale=1,kind] of jobs){
  await p.setViewportSize({width:size,height:size});
  let s = kind === 'fg' ? plate : svg; if(scale !== 1) s = s.replace('<g id="t">',`<g id="t" transform="translate(512 512) scale(${scale}) translate(-512 -512)">`);
  await p.setContent(`<style>*{margin:0}body{background:transparent}svg{display:block;width:${size}px;height:${size}px;${kind === 'round' ? 'border-radius:50%' : ''}}</style>${s}`);
  await p.screenshot({path:out,omitBackground:!!kind});
}
await b.close(); console.log(jobs.length,'icons');
