import test from 'node:test';
import assert from 'node:assert/strict';
import {canEditSample,sampleToken,sampleCookie} from '../src/server/sample-auth.mjs';
import {createFarm,mutateFarm,today} from '../src/farm/model.mjs';
const req=(token='')=>new Request('https://example.test/',{headers:{cookie:'sample_editor_session='+token}});
test('S01: editor denies absent/short secret and forged cookie',async()=>{
 assert.equal(await canEditSample(req()),false);
 assert.equal(await canEditSample(req(await sampleToken('short')),'short'),false);
 assert.equal(await canEditSample(req('fake'),'synthetic-config-only-abcdef'),false);
});
test('S02: configured strong editor secret accepts matching session only',async()=>{
 const secret='synthetic-config-only-abcdef';
 assert.equal(await canEditSample(req(await sampleToken(secret)),secret),true);
 assert.equal(await canEditSample(req(await sampleToken(secret)),secret+'rotated'),false);
 assert.match(sampleCookie('synthetic'),/HttpOnly; SameSite=Strict/);
});
test('S03: worker cannot save a barn or approve a request',()=>{
 const d=createFarm({sample:true}),a={role:'WORKER',workerId:d.workers[0].id,name:'Demo worker'};
 for(const type of ['barn.save','approval.resolve']) assert.throws(()=>mutateFarm(d,{type,payload:{}},a),e=>e.status===403);
});
test('S04: excessive feed cannot create negative stock after approval',()=>{
 const d=createFarm({sample:true}),owner={role:'FARM_OWNER',name:'Demo owner'};
 const w=d.workers[0],f=d.flocks.find(f=>w.flockIds.includes(f.id)),item=d.inventory.find(i=>i.type==='FEED');
 const payload={flockId:f.id,itemId:item.id,inputUnit:'BAG',bags:Math.ceil(item.quantity/item.bagKg)+1,date:today(),waterMode:'CLEAN',weight:1};
 const before=JSON.stringify(d);
 assert.throws(()=>mutateFarm(d,{type:'feeding.create',payload},owner));
 assert.equal(JSON.stringify(d),before);
 const pending=mutateFarm(d,{type:'feeding.create',payload},{role:'WORKER',workerId:w.id,name:'Demo worker'}).data;
 const record=pending.feeding[0];
 assert.equal(record.status,'PENDING');
 const snapshot=JSON.stringify(pending);
 assert.throws(()=>mutateFarm(pending,{type:'approval.resolve',payload:{kind:'feeding',id:record.id,decision:'APPROVED'}},owner));
 assert.equal(JSON.stringify(pending),snapshot);
});
