import { describe,expect,it } from 'vitest'
import { parseArticle,encodeArticle,articleField,pictureIds,validLink } from '../../shared/article'
describe('Rich article bodies',()=>{
  it('keeps old text and literal markup as text',()=>{
    const doc=parseArticle('First line\n<b>Second line</b>')
    expect(doc.content?.[1]?.content?.[0]?.text).toBe('<b>Second line</b>')
    expect(parseArticle(encodeArticle(doc))).toEqual(doc)
  })
  it('keeps supported local links and rejects unsafe schemes',()=>{
    expect(validLink('/insights/')).toBe(true)
    expect(validLink('https://example.test/')).toBe(true)
    for(const url of ['javascript:alert(1)','//external.test','data:text/html,abc','/\\example.test'])expect(validLink(url)).toBe(false)
  })
  it('accepts only owned image paths and requires descriptive text',()=>{
    const id='11111111-1111-1111-1111-111111111111'
    const doc=(src:string,alt:string)=>({type:'doc',content:[{type:'image',attrs:{src,alt}}]})
    const src='/api/admin/pictures/'+id
    expect(pictureIds(parseArticle(encodeArticle(doc(src,'Diagram'))))).toEqual([id])
    expect(()=>encodeArticle(doc(src,''))).toThrow()
    expect(()=>encodeArticle(doc('https://example.test/a.jpg','Diagram'))).toThrow()
  })
  it('allows localized descriptions and keeps the product workflow separate',()=>{
    expect(articleField('description_ja','locations')).toBe(true)
    expect(articleField('body','product')).toBe(false)
    expect(articleField('detail_overview','product')).toBe(true)
    expect(articleField('body','case-studies')).toBe(true)
  })
})
