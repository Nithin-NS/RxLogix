import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
const bin='.data/mailpit/mailpit.exe'
if(existsSync(bin)){
  const ready=async()=>fetch('http://127.0.0.1:8025/api/v1/info',{signal:AbortSignal.timeout(1000)}).then(r=>r.ok).catch(()=>false)
  if(!await ready()){
    const child=spawn(bin,['--listen','127.0.0.1:8025','--smtp','127.0.0.1:1025','--database','.data/mailpit.db','--max', '500'],{windowsHide:true,detached:true,stdio:'ignore'})
    child.unref()
    for(let i=0;i<25&&!await ready();i++)await new Promise(r=>setTimeout(r,200))
  }
  console.log(await ready()?'Mailpit inbox http://127.0.0.1:8025':'Mailpit unavailable. Check local ports 8025 and 1025.')
}else console.warn('Mailpit missing. See docs/operations.md for local email setup.')
