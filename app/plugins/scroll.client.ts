// Native scrolling handles touch, touchpads, controls and nested scroll areas.
// Ease discrete wheel ticks without moving the document into a virtual scroller.
export default defineNuxtPlugin(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,start=0,origin=0,target=0,last=0
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
  }
  function draw(now:number){
    if(reduced.matches||Math.abs(scrollY-last)>2){stop();return}
    const t=Math.min(1,Math.max(0,(now-start)/270))
    window.scrollTo({top:origin+(target-origin)*(1-(1-t)**3),behavior:'instant'})
    last=scrollY
    frame=t<1?requestAnimationFrame(draw):0
  }
  function wheel(e:WheelEvent){
    if(e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||e.deltaX||!e.deltaY||
       reduced.matches||(!e.deltaMode&&Math.abs(e.deltaY)<45)||
       document.querySelector('dialog[open],[aria-modal="true"]')||getComputedStyle(document.body).overflowY==='hidden'){
      stop();return
    }
    for(const node of e.composedPath()){
      if(node===document.body)break
      if(node instanceof HTMLElement&&(node.matches('select,textarea,input,[contenteditable]')||
        (node.scrollHeight>node.clientHeight&&/scroll|auto/.test(getComputedStyle(node).overflowY)))){stop();return}
    }
    const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1)
    const base=frame&&Math.abs(scrollY-last)<=2&&Math.sign(target-scrollY)===Math.sign(delta)?target:scrollY
    stop()
    origin=last=scrollY
    target=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,base+delta))
    if(target===origin)return
    e.preventDefault()
    start=performance.now()
    frame=requestAnimationFrame(draw)
  }
  window.addEventListener('wheel',wheel,{passive:false})
  reduced.addEventListener('change',stop)
  const interrupts=['keydown','pointerdown','touchstart','resize','hashchange','blur']
  for(const type of interrupts)window.addEventListener(type,stop,{passive:true})
  const unregister=useRouter().beforeEach(()=>{stop()})
  if(import.meta.hot)import.meta.hot.dispose(()=>{
    stop();unregister()
    reduced.removeEventListener('change',stop)
    window.removeEventListener('wheel',wheel)
    for(const type of interrupts)window.removeEventListener(type,stop)
  })
})
