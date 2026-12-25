import {describe,it,expect} from 'vitest'
import {htmlMessage} from '../../server/services/mail-html'
import {defaultTemplate,isHtml} from '../../shared/mail'

describe('Email formats',()=>{
  it('keeps ordinary text as text and detects HTML unless overridden',()=>{
    expect(isHtml(defaultTemplate('demo','client'))).toBe(false)
    expect(isHtml({format:'auto',body:'<strong>Hello</strong>'})).toBe(true)
    expect(isHtml({format:'text',body:'<strong>Hello</strong>'})).toBe(false)
  })
  it('preserves layout, escapes submitted text and makes a readable alternative',()=>{
    const {html,text}=htmlMessage('<table><tr><td style="color:#123456;padding:10px">Hi {{name}}</td></tr></table><a href="https://example.test">Read</a>',{name:'<b>A & B</b>'})
    expect(html).toContain('#123456')
    expect(html).toContain('&lt;b&gt;A &amp; B&lt;/b&gt;')
    expect(text).toContain('Hi <b>A & B</b>')
    expect(text).toContain('https://example.test')
  })
  it('removes active content, unsafe URL schemes and event handlers',()=>{
    const {html}=htmlMessage('<script>bad()</script><a href="javascript:bad()">Click</a><img src="https://example.test/photo.png" onload="bad()"><div style="background:url(https://example.test)">Details</div>',{})
    expect(html).not.toMatch(/bad|script|onload|background/)
    expect(html).toContain('https://example.test/photo.png')
  })
})
