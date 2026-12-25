export const mailKinds:Record<string,string>={demo:'Demo request',registration:'Webinar registration',careers:'Job inquiry',partner:'Partner inquiry',support:'Support request',document:'Document request'}
export const tokens=['name','email','reference','organization','product','resource','country','request','date']
export type Variant=Template&{id:string;name:string}
export type Library=Record<string,{active:string;variants:Variant[]}>
export type Template={format:'text'|'html'|'auto';subject:string;body:string;enabled:boolean;recipient:string}
export type Smtp={enabled:boolean;host:string;port:number;secure:boolean;username:string;from:string;sender:string;admin:string}
export function defaultTemplate(kind:string,audience:string):Template{
  const request=mailKinds[kind]||'Request'
  const client=audience==='client'
  return {format:'auto',enabled:true,recipient:'',
    subject:client?request+' received · {{reference}}':'New '+request.toLowerCase()+' · {{reference}}',
    body:client?'Hello {{name}},\n\nThank you for your '+request.toLowerCase()+'. We have received it and our team will review it.\n\nYour reference is {{reference}}.\n\nRxLogix':
      'A new '+request.toLowerCase()+' was submitted on {{date}}.\n\nName: {{name}}\nEmail: {{email}}\nOrganization: {{organization}}\n'+(kind==='demo'?'Product: {{product}}\nCountry: {{country}}\n':'Resource: {{resource}}\n')+'Reference: {{reference}}\n\nOpen the dashboard to review the request.'}
}
export function renderMail(text:string,values:Record<string,unknown>){
  return text.replace(/{{\s*(\w+)\s*}}/g,(_,k)=>tokens.includes(k)?String(values[k]||''):'')
}
export const exampleMail={name:'Alex Morgan',organization:'Example Company',email:'alex@example.test',country:'Japan',date:'2026-03-12',reference:'SAMPLE-101',product:'PV Signal',resource:'Workflow review'}


export function isHtml(item:Pick<Template,'format'|'body'>){
  return item.format==='html'||item.format==='auto'&&/<[a-z][\w-]*(?:\s[^>]*)?\/?>/i.test(item.body)
}
