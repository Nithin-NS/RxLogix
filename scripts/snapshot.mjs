import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,existsSync,cpSync,writeFileSync,readFileSync,readdirSync,mkdtempSync} from 'node:fs'
import {resolve,relative,join,isAbsolute} from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'

function manifest(root,folder=root){
 const values={}
 for(const item of readdirSync(folder,{withFileTypes:true})){
   const path=join(folder,item.name)
   if(item.isSymbolicLink())throw Error('Linked files are not supported')
   if(item.isDirectory())Object.assign(values,manifest(root,path))
   else if(item.isFile())values[relative(root,path)]=createHash('sha256').update(readFileSync(path)).digest('hex')
 }
 return values
}
function separate(a,b){
 for(const [x,y] of [[a,b],[b,a]]){
   const path=relative(x,y)
   if(!isAbsolute(path)&&!/^\.\.[/\\]/.test(path))throw Error('Use separate directories')
 }
}
export function snapshot(source,destination){
 separate(source,destination)
 mkdirSync(destination,{recursive:true,mode:0o700})
 const folder=mkdtempSync(join(destination,'snapshot-'))
 const data=join(folder,'data')
 mkdirSync(data,{mode:0o700})
 for(const name of ['website.sqlite','leads.sqlite','analytics.sqlite']){
   const path=join(source,name)
   if(name!=='website.sqlite'&&!existsSync(path))continue
   const db=new DatabaseSync(path,{readOnly:true})
   try{db.prepare('VACUUM INTO ?').run(join(data,name))}finally{db.close()}
 }
 if(existsSync(join(source,'uploads')))cpSync(join(source,'uploads'),join(data,'uploads'),{recursive:true})
 writeFileSync(join(folder,'manifest.json'),JSON.stringify(manifest(data)),{mode:0o600})
 return folder
}
export function restore(folder,target){
 separate(folder,target)
 const data=join(folder,'data')
 const expected=JSON.parse(readFileSync(join(folder,'manifest.json'),'utf8'))
 const verify=path=>{
   const actual=manifest(path)
   if(!actual['website.sqlite']||Object.keys(actual).length!==Object.keys(expected).length||
     Object.keys(actual).some(k=>actual[k]!==expected[k]))throw Error('Verification failed')
 }
 verify(data)
 mkdirSync(target,{mode:0o700})
 for(const name of readdirSync(data))cpSync(join(data,name),join(target,name),{recursive:true,errorOnExist:true,force:false})
 verify(target)
 const db=new DatabaseSync(join(target,'website.sqlite'),{readOnly:true})
 try{if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Integrity check failed')}finally{db.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,action,source,target]=process.argv
 try{
   if(!source||!target)throw Error('Supply source and target')
   if(action==='save')console.log(snapshot(resolve(source),resolve(target)))
   else if(action==='restore'){restore(resolve(source),resolve(target));console.log('Restore verified')}
   else throw Error('Use save or restore')
 }catch{
   console.error('RXLOGIX_SNAPSHOT_FAILED',new Date().toISOString())
   process.exitCode=1
 }
}
