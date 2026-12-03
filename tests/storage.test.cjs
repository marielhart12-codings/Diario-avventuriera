const assert=require('node:assert/strict'),fs=require('node:fs');
const {migrate36,load36,persist36,restore36}=require('../storage36.js');
const defaults={missions:[],rewards:[],log:[],profile:{theme:'blue'},events:[],ach:[],notes:[]};
for(const path of process.argv.slice(2)){
 const raw=JSON.parse(fs.readFileSync(path,'utf8')),copy=JSON.stringify(raw),out=migrate36(raw,defaults);
 for(const k of ['missions','rewards','events','ach','notes','log','profile','categories','rewardCategories'])assert.deepEqual(out[k],raw[k],k);
 assert.equal(JSON.stringify(raw),copy);assert.deepEqual(migrate36(out,defaults),out);
 console.log('PASS migration, preservation, idempotence:',path.split('/').pop());
}
let data={'avventura-v2':'broken'};const storage={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};
load36(storage,defaults);assert.throws(()=>persist36(storage,defaults));assert.equal(data['avventura-v2'],'broken');
assert.throws(()=>restore36(storage,{},defaults));assert.equal(data['avventura-v2'],'broken');
restore36(storage,defaults,defaults);persist36(storage,defaults);assert.deepEqual(load36(storage,defaults),migrate36(defaults,defaults));
assert.throws(()=>migrate36({...defaults,schema36:999},defaults));console.log('PASS corrupt storage, restore, future schema');
