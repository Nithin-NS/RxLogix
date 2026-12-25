import {SMTPServer} from 'smtp-server'
import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

import {setTimeout as wait} from 'node:timers/promises'
export async function localServer(dir,env){
  const cert=resolve(dir,'test.crt'),key=resolve(dir,'test.key')
  const exe='C:/Program Files/Git/usr/bin/openssl.exe'
  execFileSync(existsSync(exe)?exe:'openssl',['req','-x509','-nodes','-newkey','rsa:2048','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1'],{stdio:'ignore'})
  env.NODE_EXTRA_CA_CERTS=cert
  const received=[]
  const server=new SMTPServer({key:readFileSync(key),cert:readFileSync(cert),
    onAuth(auth,session,cb){if(auth.username==='test'&&auth.password==='local-password')cb(null,{user:'test'});else cb(Error('invalid'))},
    onData(stream,session,cb){
      let text=''
      stream.on('data',d=>text+=d.toString())
      stream.on('end',()=>{received.push(text);cb()})
    }})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))

  return {server,received,port:server.server.address().port}
}
export async function verifyManagement(page,url,smtp){
  const post=(path,data)=>page.request.post('/api/admin/'+path,{headers:{origin:url},data})
  const list=async (section,trash=0)=>(await (await page.request.get('/api/admin/records?section='+section+'&trash='+trash)).json()).items
  const act=(section,ids,action='trash')=>post('trash',{section,ids:ids.map(String),action})
  assert.equal((await act('users',[0])).status(),400)
  assert.equal((await act('locations',[(await list('job_posts'))[0].location])).status(),400)
  await page.goto('/admin/users')
  const select=page.getByRole('checkbox',{name:'Select all',exact:true})
  await select.check()
  await page.screenshot({path:'output/manage-users.png'})
  const click=name=>page.getByRole('button',{name,exact:true}).first().click()
  const confirm=async name=>{
    await page.getByRole('dialog').getByRole('button',{name,exact:true}).click()
    await page.getByRole('status').waitFor()
  }
  await click('Move to Trash')
  await confirm('Move to Trash')
  assert.equal((await list('users')).length,1)
  await click('Trash')
  await select.check()
  await click('Restore')
  await confirm('Restore')
  assert.equal((await list('users')).length,3)
  const blogs=await list('insights')
  assert.ok(blogs.length>=2)
  const ids=blogs.map(i=>i.id)
  assert.equal((await act('insights',[ids[0],'999999'])).status(),400)
  assert.equal((await list('insights')).length,ids.length)
  assert.equal((await act('insights',ids)).status(),200)
  assert.equal((await list('insights')).length,0)
  assert.equal((await list('insights',1)).length,ids.length)
  assert.equal((await act('insights',ids,'restore')).status(),200)
  assert.equal((await list('insights')).length,ids.length)
  await act('insights',ids)
  assert.equal((await act('insights',ids,'purge')).status(),200)
  assert.equal((await list('insights',1)).length,0)
  const product=(await list('product')).find(r=>r.slug==='pv-signal')
  assert.equal((await act('product',[product.id])).status(),200)
  assert.equal((await page.request.get('/platform/pv-signal/')).status(),404)
  await act('product',[product.id],'restore')
  assert.equal((await page.request.get('/platform/pv-signal/')).status(),200)
  console.log('Bulk actions verified')
  await page.goto('/admin/templates')
  await page.getByLabel('Subject').fill('Receipt {{reference}}')
  await page.getByLabel('Message',{exact:true}).fill('Thank you {{name}}')
  await click('Save template')
  await page.getByText('Template saved.').waitFor()
  await page.screenshot({path:'output/manage-templates.png'})
  await page.goto('/admin/smtp')
  await page.getByLabel('SMTP server').fill('127.0.0.1')
  await page.getByLabel('Port',{exact:true}).fill(String(smtp.port))
  await page.getByLabel('Username',{exact:true}).fill('test')
  await page.getByLabel('SMTP password').fill('local-password')
  await page.getByLabel('From address').fill('from@example.test')
  await page.getByLabel('Default admin address').fill('admin@example.test')
  await page.getByLabel('Enable delivery').check()
  await click('Save settings')
  await page.getByText('SMTP settings saved.').waitFor()
  await click('Verify connection')
  await page.screenshot({path:'output/manage-smtp.png'})
  await page.getByText('Connection verified.').waitFor()
  assert.ok(!(await (await page.request.get('/api/admin/mail')).text()).includes('local-password'))
  const data={name:'Example Person',email:'synthetic@example.test',organization:'Example',kind:'support',resource:'',locale:'en',key:crypto.randomUUID()}
  const submit=()=>page.request.post('/api/inquiry',{data})
  const receipt=await (await submit()).json()
  assert.ok(receipt.reference)
  await submit()
  for(let n=0;n<50&&smtp.received.length<2;n++)await wait(100)
  assert.equal(smtp.received.length,2)
  assert.ok(smtp.received.some(m=>m.includes('admin@example.test')))
  assert.ok(smtp.received.some(m=>m.includes('synthetic@example.test')))
  const demo={name:'Example Person',email:'visitor@example.test',organization:'Example',country:'JP',product:'pv-signal',domain:'',locale:'en',consent:false,source:'',campaign:'',utmSource:'',utmMedium:'',utmCampaign:'',key:crypto.randomUUID()}
  const response=await (await page.request.post('/api/demo',{data:demo})).json()
  for(let n=0;n<50&&smtp.received.length<4;n++)await wait(100)
  assert.equal(smtp.received.length,4)
  assert.ok(smtp.received.some(m=>m.includes('Receipt '+response.reference)&&m.includes('Thank you Example Person')))
  assert.equal((await act('support',[receipt.reference])).status(),200)
  assert.equal((await act('support',[receipt.reference],'purge')).status(),200)
  assert.ok(!(await list('support')).some(i=>i.id===receipt.reference))
  console.log('Local TLS SMTP verified')
}



