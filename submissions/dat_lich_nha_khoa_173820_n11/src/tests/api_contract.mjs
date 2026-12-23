// Run from the application root with Node 24. No live database or external request.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createClient} from '@supabase/supabase-js'
const spec=JSON.parse(readFileSync(process.argv[2] || '../report/openapi.json','utf8'))
let calls=0
for(const [path,entry] of Object.entries(spec.paths)){
 const op=entry.post, body=op.requestBody.content['application/json'].example
 const ok=Number(Object.keys(op.responses).find(k=>k.startsWith('2')))
 const schema=op.requestBody.content['application/json'].schema
 for (const k of schema.required) assert.ok(Object.hasOwn(body,k))
 let observed
 const db=createClient('https://n11.example.invalid','mock-key',{
  auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},
  global:{fetch:async(input,opts)=>{
   observed={method:opts.method,path:new URL(String(input)).pathname,body:JSON.parse(opts.body)}
   calls++
   const reply=op.responses[ok].content?.['application/json'].example
   return new Response(reply===undefined?null:JSON.stringify(reply),{status:ok,headers:{'content-type':'application/json'}})
  }}
 })
 const out=path==='/appointments'?await db.from('appointments').insert(body):await db.rpc(op.operationId,body)
 assert.deepEqual(observed,{method:'POST',path:'/rest/v1'+path,body})
 assert.equal(out.status,ok);assert.equal(out.error,null)
 console.log('PASS POST',observed.path,'request keys',Object.keys(body).join(','),'expected mock response',ok)
}
assert.equal(calls,8)
console.log('8/8 request contracts; mock responses, no real HTTP server')

