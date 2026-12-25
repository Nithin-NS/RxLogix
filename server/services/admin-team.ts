import { atomic, cms, getRow, put, rows } from './cms'
import { passwordHash } from './admin-auth'
import { fail } from './admin-records'
import { allowedActions, assignable, type FormRow } from '../../shared/admin'

export function teamRows(section:string){
  const roles=rows('roles')
  if(section==='roles')return roles
  return [{id:0,title:'admin',status:'Administrator',locked:true},...rows('members').map(m=>({
    id:m.id,title:m.username,byline:m.byline||'',role:m.role,active:m.active,
    status:m.active?'Active':'Disabled',summary:roles.find(r=>r.id===m.role)?.title
  }))]
}
export function saveTeam(section:string,input:FormRow){
  const id=Number(input.id||0)
  if(!Number.isSafeInteger(id)||id<0)fail('Invalid record')
  return atomic(()=>{
    if(section==='roles'){
      const title=String(input.title||'').trim()
      if(id&&!getRow('roles',id))fail('Role not found')
      if(!title||title.length>60||/^(admin|administrator)$/i.test(title)||rows('roles').some(r=>r.id!==id&&String(r.title).toLowerCase()===title.toLowerCase()))fail('Choose a unique role name')
      const permissions=new Set(String(input.permissions||'').split(',').filter(Boolean))
      const valid=assignable.flatMap(k=>allowedActions(k).map(a=>k+'.'+a))
      for(const p of permissions)if(!valid.includes(p))fail('Invalid permission')
      for(const k of assignable){
        if(permissions.has(k+'.edit')||permissions.has(k+'.delete'))permissions.add(k+'.view')
        if(permissions.has(k+'.publish')&&!permissions.has(k+'.create')&&!permissions.has(k+'.edit'))fail('Publishing requires create or edit access')
      }
      put('roles',{id,title,permissions:[...permissions].join(',')})
      for(const member of rows('members').filter(m=>m.role===id))dbRevoke(Number(member.id))
    }else{
      const username=String(input.title||'').trim().toLowerCase()
      const prior=id?getRow('members',id):undefined
      if(id&&!prior)fail('User not found')
      if(!/^[a-z0-9][a-z0-9_.@-]{2,59}$/.test(username)||username==='admin'||rows('members').some(m=>m.id!==id&&m.username===username))fail('Choose a unique username of 3 to 60 characters')
      const role=Number(input.role)
      if(!getRow('roles',role))fail('Choose a role')
      const hash=input.password?passwordHash(String(input.password)):prior?.hash
      if(!hash&&input.active)fail('Set a password before enabling this user')
      const byline=String(input.byline??prior?.byline??'').trim()
      if(byline.length>100)fail('Use a public author name of up to 100 characters')
      put('members',{id,username,byline,role,hash:hash||null,active:input.active===true})
      if(id)dbRevoke(id)
    }
  })
}
function dbRevoke(id:number){cms().prepare('DELETE FROM member_sessions WHERE member=?').run(id)}

