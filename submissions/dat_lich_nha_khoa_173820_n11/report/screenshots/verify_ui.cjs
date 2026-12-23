const {chromium}=require('playwright')
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path')
const dist=path.resolve('dist'), out=path.resolve(process.env.N11_SHOTS||'../report/screenshots')
fs.mkdirSync(out,{recursive:true})
const host='n11.example.invalid'
const errors=[]
const button=(p,name)=>p.getByRole('button',{name,exact:true})
async function page(b,w,role) {
 const p=await b.newPage({viewport:{width:w,height:w<500?844:880},timezoneId:'Asia/Ho_Chi_Minh',serviceWorkers:'block',hasTouch:w<500})
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept())
 const profile={id:'user-'+role,role,full_name:'Nhân sự mẫu',phone:'0000000000',points:0,email:'demo@example.org',created_at:'2035-01-15'}
 if(role!=='guest')await p.addInitScript(profile=>localStorage.setItem('sb-n11-auth-token',JSON.stringify({access_token:'mock',refresh_token:'mock',expires_in:3600,expires_at:4102444800,user:profile})),profile)
 const posts=[]
 let marked=false
 await p.route('**/*',async r=>{
 const req=r.request(),u=new URL(req.url()),f=u.pathname
 if(u.hostname==='localhost'){
  let name=/^\/(assets|img|icons)\//.test(f)?dist+f:dist+'/index.html'
  return fs.existsSync(name)?r.fulfill({path:name}):r.abort()
 }
 if(u.hostname!==host)return r.abort()
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type, prefer, content-profile, accept-profile, range, range-unit','Access-Control-Allow-Methods':'GET,POST,OPTIONS,HEAD'}
 const reply=json=>r.fulfill({json,headers})
 if(req.method()==='OPTIONS')return reply({})
 if(f.endsWith('/profiles'))return reply(u.searchParams.has('id')?[profile]:[profile])
 if(f.endsWith('/notifications'))return reply([])
 if(f.endsWith('/rpc/appointment_slot_blocks'))return reply([{slot:'09:00',account_taken:false}])
 if(f.endsWith('/appointments')&&req.method()==='POST'){
  const v=req.postDataJSON();posts.push(v)
  if(posts.length===1)return r.fulfill({status:400,json:{code:'P0001',message:'SLOT_FULL'},headers})
  return r.fulfill({status:201,headers,body:''})
 }
 if(f.endsWith('/rpc/mark_appointment_no_show')){
  posts.push(req.postDataJSON());marked=true;return r.fulfill({status:204,headers})
 }
 if(f.endsWith('/appointments'))return reply(['confirmed','pending','cancelled'].map(status=>({id:status,user_id:'guest-1',service:'Khám',name:'Khách mẫu',phone:'0000000000',status:marked&&status==='confirmed'?'no_show':status,appt_date:'2035-11-01',appt_time:'15:00'})))
 errors.push(f);return r.abort()
 })
 return {p,posts}
}
const shot=(p,n)=>p.screenshot({path:path.join(out,n+'.png'),animations:'disabled'})
async function guest(b,w){
 const {p,posts}=await page(b,w,'guest')
 await p.clock.setFixedTime(new Date('2035-11-01T09:00:00+07:00'))
 await p.goto('http://localhost/')
 await p.locator('button[aria-haspopup=dialog]:visible').first().waitFor()
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await shot(p,'Home_'+w)
 await p.locator('button[aria-haspopup=dialog]:visible').first().click()
 const dialog=p.locator('dialog[open]')
 await dialog.waitFor()
 assert.equal(await dialog.locator('.book__services').count(),0)
 await dialog.locator('input[autocomplete=name]').fill('Khách mẫu')
 await dialog.locator('input[type=tel]').fill('0900000000')
 await dialog.locator('input[type=date]').fill('2035-11-05')
 const full=button(p,'09:00 · Hết chỗ')
 await full.waitFor();assert.equal(await full.getAttribute('aria-disabled'),'true')
 await full.focus(); await p.locator('.slots__hint').waitFor()
 await shot(p,'Full_slot_'+w)
 await button(p,'10:00').click()
 await dialog.locator('button[type=submit],.book__submit').first().click()
 await dialog.locator('.slots__hint').filter({hasText:'hết chỗ'}).waitFor()
 await shot(p,'Slot_race_'+w)
 assert.equal(posts[0].service,'Khám & tư vấn tổng quát')
 assert.equal(posts[0].user_id,null)
 assert.equal(await dialog.locator('input[autocomplete=name]').inputValue(),'Khách mẫu')
 assert.equal(await dialog.locator('[aria-pressed=true]').count(),0)
 await button(p,'10:30').click()
 await dialog.locator('button[type=submit],.book__submit').first().click()
 await dialog.locator('.book__ok').waitFor();assert.equal(posts.length,2);await shot(p,'Booking_success_'+w)
 console.log('PASS',w,'guest modal, blocked 09:00, SLOT_FULL clears time and retains name, retry 10:30 -> success (mock API)')
 await p.goto('http://localhost/bang-gia')
 const first=p.locator('input[type=checkbox]').first()
 await first.waitFor({state:'attached'});await first.evaluate(el=>el.click())
 await p.locator('.pbar').getByText('Đã chọn 1 dịch vụ').waitFor()
 await shot(p,'Selected_'+w)
 await p.locator('.pbar button').last().click()
 await dialog.locator('.book__services li').first().waitFor()
 assert.equal(await dialog.locator('.book__services li').count(),1)
 await shot(p,'Price_modal_'+w)
 await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'})
 console.log('PASS',w,'price selection, optional service list, Escape')
 await p.close()
}
async function staff(b,w,role) {
 const {p,posts}=await page(b,w,role)
 await p.clock.install({time:new Date('2035-11-01T15:24:45+07:00')})
 await p.clock.pauseAt(new Date('2035-11-01T15:24:55+07:00'))
 await p.goto('http://localhost/thanh-vien');await p.clock.runFor(300)
 const no=button(p,'Không đến')
 await p.locator('.atbl--adm tbody tr').first().waitFor()
 await p.clock.runFor(4699);assert.equal(await no.count(),0)
 await p.clock.runFor(1);await no.waitFor();assert.equal(await no.count(),1)
 assert.equal(posts.length,0)
 await no.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
 await shot(p,'No_show_'+w)
 await no.click({force:true})
 await p.getByText('Đã ghi nhận khách không đến.').waitFor()
 assert.deepEqual(posts,[{aid:'confirmed',expected_date:'2035-11-01',expected_time:'15:00'}])
 await p.locator('.atbl--adm tbody').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await shot(p,'Marked_'+w)
 console.log('PASS',role,w,'no-show hidden at 24:59.999, visible at 25:00, manually calls RPC once')
 await p.close()
}
;(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 console.log('Edge',b.version(),'mock API only')
 for(const w of [390,1366]){
 for(const run of [()=>guest(b,w),()=>staff(b,w,w===390?'subadmin':'admin')])try{await run()}catch(e){console.error(e.stack.slice(0,720));process.exitCode=1}
 }assert.deepEqual(errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

