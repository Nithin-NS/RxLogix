import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { createError, getCookie, getHeader, setCookie, setHeader, type H3Event } from 'h3'
import type { Identity } from '../../shared/admin'
import { cms, getRow, rows } from './cms'

const attempts = new Map<string,number[]>()
const hash = (token:string)=>createHash('sha256').update(token).digest('hex')
export function access(event:H3Event) {
  setHeader(event,'Cache-Control','private, no-store')
  const host=getHeader(event,'host') || ''
  const remote=event.node.req.socket.remoteAddress || (import.meta.dev ? getHeader(event,'x-forwarded-for')?.split(',').at(-1)?.trim() : '') || ''
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote) ||
    useRuntimeConfig(event).public.environment!=='development') throw createError({statusCode:403})
  if(event.method!=='GET' && getHeader(event,'origin')!=='http://'+host && getHeader(event,'origin')!=='https://'+host) throw createError({statusCode:403})
  const digest=hash(getCookie(event,'rx-admin')||'')
  const db=cms()
  const account=db.prepare('SELECT hash FROM account WHERE id=1').get()
  let user:Identity|undefined
  if(account && db.prepare('SELECT 1 FROM sessions WHERE digest=? AND expires>?').get(digest,Date.now())){
    user={admin:true,member:0,name:'admin',role:'Administrator',permissions:[]}
  }else{
    const session=db.prepare('SELECT member FROM member_sessions WHERE digest=? AND expires>?').get(digest,Date.now())
    const member=session&&getRow('members',Number(session.member))
    const role=member&&getRow('roles',Number(member.role))
    if(account&&member?.active&&role)user={admin:false,name:String(member.username),role:String(role.title),member:Number(member.id),permissions:String(role.permissions).split(',').filter(Boolean)}
  }
  return {db,digest,account,user,authenticated:!!user,remote}
}
export function requireAdmin(event:H3Event) {
  const {user}=access(event)
  if(!user) throw createError({statusCode:401,statusMessage:'Sign in again'})
  return user
}
export function passwordHash(password:string){
  if(password.trim().length<12||password.length>256)throw createError({statusCode:400,statusMessage:'Use 12 to 256 characters'})
  const salt=randomBytes(16).toString('hex')
  return salt+'.'+scryptSync(password,salt,64).toString('hex')
}
export function authenticate(event:H3Event,action:string,password:string,next:string,username:string) {
  const {db,account,digest,user,remote}=access(event)
  if(action==='logout'){
    for(const table of ['sessions','member_sessions'])db.prepare('DELETE FROM '+table+' WHERE digest=?').run(digest)
    setCookie(event,'rx-admin','',{path:'/api/admin',maxAge:0})
    return {authenticated:false}
  }
  const now=Date.now()
  const recent=(attempts.get(remote)||[]).filter(n=>n>now-60000)
  if(recent.length>=8) throw createError({statusCode:429,statusMessage:'Wait a minute before trying again'})
  attempts.set(remote,[...recent,now])
  if(action==='setup' && account || action==='change' && !user) throw createError({statusCode:403})
  const name=action==='change'?user!.name:action==='setup'?'admin':username.trim().toLowerCase()
  const member=name==='admin'?undefined:rows('members').find(r=>r.username===name&&r.active)
  if(action!=='setup'){
    const storedHash=name==='admin'?account?.hash:member?.hash
    const [salt,stored]=String(storedHash||'').split('.')
    const attempt=scryptSync(password,salt||'invalid',64)
    if(!account||!stored||!timingSafeEqual(attempt,Buffer.from(stored,'hex')))throw createError({statusCode:401,statusMessage:'Incorrect username or password'})
  }
  if(action==='setup'||action==='change'){
    const encoded=passwordHash(next)
    if(member){
      db.prepare("UPDATE records SET data=? WHERE section='members' AND id=?").run(JSON.stringify({...member,hash:encoded}),Number(member.id))
      db.prepare('DELETE FROM member_sessions WHERE member=?').run(Number(member.id))
    }else{
      db.prepare('INSERT OR REPLACE INTO account VALUES (1,?)').run(encoded)
      db.exec('DELETE FROM sessions')
    }
  }
  attempts.delete(remote)
  const token=randomBytes(32).toString('hex')
  for(const table of ['sessions','member_sessions'])db.prepare('DELETE FROM '+table+' WHERE expires<=?').run(now)
  if(member)db.prepare('INSERT INTO member_sessions VALUES (?,?,?)').run(hash(token),Number(member.id),now+28800000)
  else db.prepare('INSERT INTO sessions VALUES (?,?)').run(hash(token),now+28800000)
  setCookie(event,'rx-admin',token,{httpOnly:true,sameSite:'strict',path:'/api/admin',maxAge:28800})
  return {authenticated:true}
}
