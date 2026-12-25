// Run with node --import tsx scripts/render-covers.mjs
import { products } from '../shared/registry.ts'
import { examples } from '../shared/examples.ts'
import { mkdirSync,writeFileSync } from 'node:fs'
import { artwork } from '../infrastructure/demo-covers.mjs'
mkdirSync('public/covers',{recursive:true})
const sets=['Case workspace','Record exchange','Signal review','Safety podcast','Live webinar','Review queue','Source data','Report activity','Team briefing','Workshop agenda']
for(const [i,title] of sets.entries()){
 for(let j=0;j<4;j++){
  writeFileSync('public/covers/'+i+'-'+j+'.webp',await artwork(i+3*j,title,i%5))
 }
}

for (const [index,p] of products.entries()) {
 const fields = ['Workspace', ...examples[p.slug].map(row=>row.label.en), 'Decision history']
 const mode = ['pv-signal','pv-analytics','pv-reports'].includes(p.slug) ? 2 :
   ['pv-gateway','pv-datahub'].includes(p.slug) ? 1 : 0
 writeFileSync('public/covers/'+p.slug+'.webp',await artwork(index+4,p.name,mode,fields))
}
