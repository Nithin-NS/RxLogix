import { rows,initialized } from './cms'
import { products,domains,productPath,domainPath } from '../../shared/registry'
// The registry also supplies fallback content. Exclude withdrawn pages from that fallback.
export function removedPages(environment:string){
  if(environment!=='development'||!initialized())return []
  const existing=new Set(rows('content_items').filter(r=>r.locale==='en').map(r=>r.kind+'/'+String(r.slug)))
  return [...products.filter(p=>!existing.has('product/'+p.slug)).map(productPath),
    ...domains.filter(d=>!existing.has('domain/'+d.slug)).map(domainPath)]
}
