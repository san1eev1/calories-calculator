// Reads made-up Apple Health exports, zipped the way the iPhone does.  node tests/phonefile.test.mjs
import fs from 'fs'; import os from 'os'; import path from 'path'; import assert from 'assert'; import {execFileSync} from 'child_process';
const L = new Function(fs.readFileSync('phonefile.js','utf8')+';return {readPhoneFile,PHONE_KINDS};')(), dir = fs.mkdtempSync(path.join(os.tmpdir(),'phone-')), file = n=> new Blob([fs.readFileSync(path.join(dir,n))]);
execFileSync('python3',['tests/phone_exports.py',dir]);
const read = (n,from='2026-01-01')=> L.readPhoneFile(file(n),from,()=>{});
const want = {steps:{'2026-03-01':9000,'2026-03-02':4000},active:{'2026-03-01':520,'2026-03-02':210},dist:{'2026-03-01':6.2},weight:{'2026-03-01':71.8},fat:{'2026-03-01':18.4},sleep:{'2026-03-02':7.5},rhr:{'2026-03-01':58},bp:{'2026-03-01':[118,76]}};
for(const n of ['apple.zip','apple.xml']){ const r = await read(n); for(const k in want) assert.deepEqual(r.days[k],want[k],n+' '+k+' '+JSON.stringify(r.days[k])); assert(!r.days.steps['2020-01-01']); }
assert.equal((await read('apple.zip','2019-01-01')).days.steps['2020-01-01'],777);
for(const [n,e] of [['other.zip','kind'],['text.txt','kind'],['empty.zip','empty']]) await assert.rejects(read(n),x=> x.message === e || (console.log(n,x.message),false));
fs.rmSync(dir,{recursive:true}); console.log('ok phone files');
