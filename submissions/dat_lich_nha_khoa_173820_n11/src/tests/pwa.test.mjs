import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

function publicFile(file) {
  return readFileSync(new URL('../public/'+file,import.meta.url))
}

test('Manifest trỏ đến các biểu tượng PNG có kích thước khớp', () => {
  const manifest = JSON.parse(publicFile('manifest.webmanifest'))
  assert.equal(manifest.display,'standalone')
  for (const icon of manifest.icons) {
    const bytes = publicFile(icon.src)
    assert.equal(icon.sizes,bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20))
  }
})

test('Push thông báo tối giản và chỉ mở đúng tài khoản cùng tên miền', async () => {
  const events = {}
  const origin = 'https://n11.example'
  let shown, opened, updated
  const self = {
    addEventListener(name,fn) { events[name]=fn },
    registration:{ showNotification:async (title,options) => { shown={title,...options} } },
    clients:{
      matchAll:async () => [{postMessage:msg => { updated=msg.type }}],
      openWindow:async url => { opened=url },
    },
    location:{origin},
  }
  runInNewContext(publicFile('sw.js').toString(),{ self, URL })
  const dispatch=(name,extra)=>new Promise((resolve,reject)=>{
    try { events[name]({ ...extra, waitUntil:promise=>resolve(promise) }) }
    catch(e) { reject(e) }
  })
  const id='01234567-89ab-cdef-0123-456789abcdef'
  await dispatch('push',{data:{json:()=>({id,title:'Có lịch hẹn mới',phone:'không hiện',url:'https://other.example'})}})
  assert.equal(shown.body,'Có lịch hẹn mới')
  assert.equal(updated,'inbox-refresh')
  assert.equal(JSON.stringify(shown).includes('không hiện'),false)
  await dispatch('notificationclick',{notification:{...shown,close() {}}})
  assert.equal(opened,origin+'/thanh-vien?notice='+id)
  assert.equal(events.fetch,undefined)
})
