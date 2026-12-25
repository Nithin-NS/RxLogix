import {spawn} from 'node:child_process'
import {DatabaseSync,backup} from 'node:sqlite'
import {once} from 'node:events'
import {mkdtempSync,cpSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
const dir=mkdtempSync(resolve(tmpdir(),'company-test-'))
const db=new DatabaseSync('.data/website.sqlite',{readOnly:true})
await backup(db,resolve(dir,'website.sqlite'));db.close()
cpSync('.data/uploads',resolve(dir,'uploads'),{recursive:true})
const PORT=process.argv[2],baseURL='http://127.0.0.1:'+PORT
const env={...process.env,HOST:'127.0.0.1',PORT,NUXT_PUBLIC_SITE_URL:baseURL,PLAYWRIGHT_BASE_URL:baseURL,RX_CMS_DIR:dir,NUXT_PUBLIC_ENVIRONMENT:'development',NUXT_DATABASE_URL:''}
const server=spawn(process.execPath,[resolve('.output/server/index.mjs')],{cwd:dir,env})
server.stderr.pipe(process.stderr)
try{
 await once(server.stdout,'data')
 for(const job of process.argv.slice(3)){
 const args=job==='e2e'?['node_modules/@playwright/test/cli.js','test','--workers=1']:[job]
 const child=spawn(process.execPath,args,{env,stdio:'inherit'})
 const [status]=await once(child,'exit')
 console.log(job,status)
 if(status)process.exitCode=1
 }
}finally{server.kill()}
