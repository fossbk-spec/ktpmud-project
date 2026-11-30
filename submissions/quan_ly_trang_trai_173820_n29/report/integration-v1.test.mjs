// Week 13 integration checks on a disposable SQLite database (no production access).
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { registerFarm, resolveFarmIdentity } from '../src/server/farm-auth.mjs';
import { loginAccount, logoutWorker, cookie } from '../src/server/worker-auth.mjs';
import { loadFarm, updateFarm } from '../src/farm/service.mjs';
import { createFarm, mutateFarm, visibleData } from '../src/farm/model.mjs';
const schema = readFileSync(new URL('../src/scripts/local-schema.sql', import.meta.url), 'utf8');
function setup(t) {
  const sql = new DatabaseSync(':memory:'); t.after(() => sql.close());
  sql.exec(schema); sql.exec(schema);
  // Implement the small D1 statement interface used by the service.
  const db = {
    prepare(query) { return { bind(...args) { return {
      async first() { return sql.prepare(query).get(...args) ?? null; },
      async run() { return { meta: { changes: Number(sql.prepare(query).run(...args).changes) } }; }
    }; } }; },
    async batch(statements) {
      sql.exec('BEGIN'); try { const results = []; for (const s of statements) results.push(await s.run()); sql.exec('COMMIT'); return results; }
      catch (error) { sql.exec('ROLLBACK'); throw error; }
    }
  };
  return { db, sql };
}
const password = 'synthetic-test-only-123';
const input = code => ({farmCode:code,farmName:'Test farm '+code,fullName:'Owner test',username:'owner',password,sample:true});
const request = token => new Request('http://127.0.0.1:8787', {headers:{cookie:cookie(token,false).split(';')[0]}});
const owner = {role:'FARM_OWNER', name:'Owner test'};
const barnAction = {type:'barn.save',payload:{code:'A1',name:'Test barn',capacity:1000,area:100,zone:'A',status:'READY'}};

test('I01: local schema is repeatable; registration persists a blank farm, hashed password and session', async t => {
 const {db,sql}=setup(t), token=await registerFarm(db,input('TEST_A'),'test');
 const actor=await resolveFarmIdentity(db,request(token)); const state=await loadFarm(db,actor.farmId);
 assert.equal(actor.role,'FARM_OWNER'); assert.equal(state.revision,1); assert.equal(state.data.sample,false); assert.equal(state.data.flocks.length,0);
 const user=sql.prepare('SELECT password_hash FROM auth_users').get(); assert.match(user.password_hash,/^pbkdf2:/); assert.notEqual(user.password_hash,password);
});
test('I02: correct login works, wrong password is rejected, logout invalidates session',async t=>{
 const {db}=setup(t); await registerFarm(db,input('TEST_A'),'test');
 await assert.rejects(loginAccount(db,{...input('TEST_A'),password:'incorrect-test'},'test'),e=>e.status===401);
 const token=await loginAccount(db,input('TEST_A'),'test'); assert.equal((await resolveFarmIdentity(db,request(token))).role,'FARM_OWNER');
 await logoutWorker(db,request(token)); await assert.rejects(resolveFarmIdentity(db,request(token)),e=>e.status===401);
});
test('I03: two farm identities use separate stored documents',async t=>{
 const {db}=setup(t); const a=await resolveFarmIdentity(db,request(await registerFarm(db,input('TEST_A'),'test'))); const b=await resolveFarmIdentity(db,request(await registerFarm(db,input('TEST_B'),'test')));
 assert.notEqual(a.farmId,b.farmId); await updateFarm(db,a.farmId,{revision:1,action:barnAction},a);
 assert.equal((await loadFarm(db,a.farmId)).data.barns.length,1); assert.equal((await loadFarm(db,b.farmId)).data.barns.length,0);
});
test('I04: stale revision is rejected without overwriting stored data',async t=>{
 const {db}=setup(t); const a=await resolveFarmIdentity(db,request(await registerFarm(db,input('TEST_A'),'test')));
 const next=await updateFarm(db,a.farmId,{revision:1,action:barnAction},a); assert.equal(next.revision,2);
 await assert.rejects(updateFarm(db,a.farmId,{revision:1,action:barnAction},a),e=>e.status===409);
 assert.equal((await loadFarm(db,a.farmId)).revision,2);
});
test('I05: audit entry is persisted with action, actor and timestamp',async t=>{
 const {db}=setup(t); const a=await resolveFarmIdentity(db,request(await registerFarm(db,input('TEST_A'),'test')));
 await updateFarm(db,a.farmId,{revision:1,action:barnAction},a); const {data}=await loadFarm(db,a.farmId);
 assert.equal(data.audit[0].type,'barn.save'); assert.equal(data.audit[0].by,a.name); assert.ok(Number.isFinite(Date.parse(data.audit[0].date))); assert.ok(data.audit[0].text);
});
test('I06: worker view is restricted to assigned flocks and hides finance and audit',()=>{
 const d=createFarm({sample:true}),w=d.workers[0]; const actor={role:'WORKER',workerId:w.id,name:'Worker test'}; const view=visibleData(d,actor);
 assert.equal(view.flocks.length,w.flockIds.length); assert.ok(view.flocks.every(f=>w.flockIds.includes(f.id)&&!('purchasePrice' in f))); assert.equal(view.finance.length,0); assert.equal(view.audit.length,0);
 assert.throws(()=>mutateFarm(d,barnAction,actor),e=>e.status===403);
});
