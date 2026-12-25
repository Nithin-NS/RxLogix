import sharp from 'sharp'
import { topics } from './demo-topics.mjs'

const colors=['#222222','#3881df','#db4897','#3daa83','#fa7229','#862258','#48b6c5','#ebae1b']
const repeat=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const label=(x,y,t,size=26,c='#171717')=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="bold" fill="${c}">${t}</text>`

// Original illustrations of sample safety workflows. Keep essential content out of the artwork.
export function artwork(seed,title,mode,fields){
 const ink=colors[seed%colors.length],other=colors[(seed+3)%colors.length]
 const background=rect(0,0,1280,720,ink)+(mode===1?rect(640,0,640,720,other):'')
 const tiles=repeat(180,i=>{
   const n=Math.floor(Math.abs(Math.sin((seed+5)*53+i*137))*1000)
   return n%3===0?'':rect(i%18*72,Math.floor(i/18)*72,72,72,['url(#check)','url(#dot)','url(#line)','white','black'][n%5])
 })
 const panel=(x,y,w,h)=>rect(x+5,y+14,w,h,'#00000020',20)+rect(x,y,w,h,'white',20)
 const header=(x,y,text)=>rect(x,y,48,48,ink,10)+label(x+7,y+33,'Rx',27,'white')+label(x+66,y+34,text,31)
 const rows=(x,y,w,items)=>items.map((t,i)=>rect(x,y+i*72,w,2,'#e8e8e8')+rect(x,y+i*72+21,30,30,['#fbd7bb','#bbf3d9','#cce2fc','#ffdbed'][i%4],7)+label(x+46,y+i*72+45,t,24)+rect(x+w-100,y+i*72+24,98,22,'#eeeeec',6)).join('')
 let card
 if(mode===1){
   card=['Source record','Case review'].map((t,i)=>{
     const x=84+i*640
     return panel(x+180,86,112,112)+label(x+201,162,'Rx',56)+`<path d="M${x+236} 206v94m-14-14 14 14 14-14" fill="none" stroke="white" stroke-width="5" stroke-dasharray="7 3"/>`+panel(x,315,472,335)+label(x+32,380,t,32)+rows(x+32,405,408,i?['Case ID','Reviewer','Follow-up']:['Report ID','Received','Product'])
   }).join('')
 }else if(mode===2){
   card=panel(266,116,748,488)+header(310,160,title)+repeat(4,i=>rect(316,270+i*78,644,2,'#e7e7e7'))+repeat(10,i=>{
     const h=76+Math.round(160*Math.abs(Math.cos(seed+i*1.2)))
     return rect(330+i*63,504-h,40,h,i===6?other:ink,4)
   })+label(316,561,'Review activity',23,'#555')
 }else if(mode===3){
   card=panel(218,122,844,476)+header(262,166,title)+rect(262,254,756,240,'#1b1b1b',10)+repeat(75,i=>{
     const h=12+Math.abs(Math.sin(seed+i*.18)*Math.cos(i*2))*150
     return rect(304+i*9,374-h/2,5,h,'#fff',2)
   })+'<path d="M270 522v40l33-20z"/>'+rect(328,539,676,7,'#eee')+rect(328,539,230,7,ink)
 }else{
   card=panel(248,110,784,500)+header(296,157,title)+rows(296,232,688,fields || (mode===4?['Agenda','Presenters','Questions','Recording','Transcript']:['Source documents','Case intake','Medical review','Follow-up','Decision history']))
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs>
 <pattern id="check" width="18" height="18" patternUnits="userSpaceOnUse"><path fill="white" d="M0 0h9v9H0zM9 9h9v9H9z"/></pattern>
 <pattern id="line" width="9" height="9" patternUnits="userSpaceOnUse"><path stroke="white" stroke-width="6" d="M0 0h9"/></pattern>
 <pattern id="dot" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="white"/></pattern></defs>
 ${background}<g opacity=".24">${tiles}</g>${card}</svg>`
 return sharp(Buffer.from(svg)).webp({quality:87}).toBuffer()
}
export function cover(i,news){
 const title=topics[i][1].split('-').map((s,k)=>k?s[0].toUpperCase()+s.slice(1):s.toUpperCase()).join(' ')
 return artwork(i+(news?11:0),title,[0,1,2][(i+(news?1:0))%3])
}
