import {snapshot,restore} from './snapshot.mjs'
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root=mkdtempSync(join(tmpdir(),'rx-snapshot-'))
try{
 const src=join(root,'source'),target=join(root,'restored')
 mkdirSync(join(src,'uploads'),{recursive:true})
 const image='<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>'
 writeFileSync(join(src,'uploads','cover.svg'),image)
 const db=new DatabaseSync(join(src,'website.sqlite'))
 db.exec("PRAGMA journal_mode=WAL;CREATE TABLE records(section TEXT, data TEXT);INSERT INTO records VALUES('homepage','Training page'),('demo','Japan queue')")
 const copy=snapshot(src,join(root,'copies'))
 db.exec('DELETE FROM records')
 db.close()
 restore(copy,target)
 const recovered=new DatabaseSync(join(target,'website.sqlite'),{readOnly:true})
 assert.deepEqual(recovered.prepare('SELECT data FROM records ORDER BY section').all().map(r=>r.data),['Japan queue','Training page'])
 recovered.close()
 assert.equal(readFileSync(join(target,'uploads','cover.svg'),'utf8'),image)
 assert.throws(()=>restore(copy,target))
 writeFileSync(join(copy,'data','uploads','cover.svg'),'corrupt')
 assert.throws(()=>restore(copy,join(root,'invalid')))
 const failure=spawnSync(process.execPath,['scripts/snapshot.mjs','save',join(root,'missing'),join(root,'backups')],{encoding:'utf8'})
 assert.equal(failure.status,1)
 assert.match(failure.stderr,/RXLOGIX_SNAPSHOT_FAILED/)
 console.log('Restore matched page, image and form configuration. Corrupt copy and overwrite rejected. Failure signal verified.')
}finally{rmSync(root,{recursive:true,force:true})}
