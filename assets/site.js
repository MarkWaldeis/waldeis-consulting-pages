'use strict'
// Progressive enhancements only. Links and FAQ work without script.
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
if (!reduce.matches) document.documentElement.classList.add("motion")
const q=s=>document.querySelector(s)
const pressTimers=new WeakMap()
function pulse(el){
  if (!el) return
  clearTimeout(pressTimers.get(el))
  el.classList.add('press')
  pressTimers.set(el,setTimeout(()=>el.classList.remove('press'),145))
}
const pressable='a,button,summary'
document.addEventListener('pointerdown',e=>{
  if(e.isPrimary && e.button===0) pulse(e.target.closest(pressable))
},{passive:true})
document.addEventListener('keydown',e=>{
  if (!e.repeat && (e.key===' '||e.key==='Enter')) pulse(e.target.closest(pressable))
})
document.addEventListener('click',e=>{
  if (e.isTrusted && !reduce.matches && e.target.closest(pressable) && navigator.vibrate) navigator.vibrate(8)
})
const trigger=q('.mascots')
if(trigger) trigger.addEventListener('click',()=>{
  if(reduce.matches) return
  trigger.classList.remove('jump')
  void trigger.offsetWidth
  trigger.classList.add('jump')
  trigger.querySelector('.ball').addEventListener('animationend',()=>trigger.classList.remove('jump'),{once:true})
})
const picker=q('.switch')
if(picker){
  const cards=q('#catalog')
  const change=(list,animate)=>{
    picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.view==='list')===list)))
    const before=[...cards.children].map(c=>c.getBoundingClientRect())
    cards.classList.toggle('rows',list)
    if(animate && !reduce.matches){
      [...cards.children].forEach((el,i)=>{
        const now=el.getBoundingClientRect()
        const x=(before[i].left-now.left)*.11
        const y=(before[i].top-now.top)*.15
        el.animate([{opacity:.4,transform:'translate('+x+'px,'+y+'px) scale(.97)'},{opacity:1,transform:'none'}],{duration:320,delay:i*20,easing:'cubic-bezier(.16,.82,.22,1)',fill:'backwards'})
      })
    }
  }
  change(matchMedia('(max-width:620px)').matches,false)
  picker.hidden=false
  picker.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button&&button.getAttribute('aria-pressed')!=='true') change(button.dataset.view==='list',true)
  })
}
const modal=q('dialog')
if(modal && modal.showModal){
  const shots=[...document.querySelectorAll('.shot')]
  const preview=modal.querySelector('img')
  const caption=modal.querySelector('span')
  let index=0, start=null
  function select(n){
    index=(n+shots.length)%shots.length
    const source=shots[index].querySelector('img')
    preview.src=source.src
    preview.alt=source.alt
    caption.textContent=(index+1)+' / '+shots.length+' · '+source.alt
    if(!reduce.matches)preview.animate([{opacity:.6,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:190})
  }
  shots.forEach((a,i)=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return
    e.preventDefault()
    select(i)
    modal.showModal()
  }))
  q('.exit').onclick=()=>modal.close()
  q('.prev').onclick=()=>select(index-1)
  q('.forward').onclick=()=>select(index+1)
  modal.addEventListener('click',e=>{if(e.target===modal) modal.close()})
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')select(index+1)
    if(e.key==='ArrowLeft')select(index-1)
  })
  preview.addEventListener('pointerdown',e=>{start=e.clientX})
  preview.addEventListener('pointercancel',()=>{start=null})
  preview.addEventListener('pointerup',e=>{
    if(start!==null&&Math.abs(start-e.clientX)>45) select(index+Math.sign(start-e.clientX))
    start=null
  })
}

// Slide between options with a thumb while keeping links and keyboard controls native.
function slide(group,selector){
  if(!group) return
  const items=[...group.querySelectorAll(selector)]
  let start=null,target=null,dragged=false,blockClick=false
  const reset=()=>{
    group.classList.remove('drag-list','drag-grid','sliding')
    for(const item of items) item.classList.remove('over')
    start=null
    target=null
    dragged=false
  }
  group.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||reduce.matches||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey) return
    blockClick=false
    start={x:e.clientX,id:e.pointerId}
  })
  group.addEventListener('dragstart',e=>{if(start)e.preventDefault()})
  group.addEventListener('pointermove',e=>{
    if(!start||start.id!==e.pointerId||e.buttons!==1) return
    if(!dragged&&Math.abs(start.x-e.clientX)<8)return
    if(!dragged)group.setPointerCapture(start.id)
    dragged=true
    const box=group.getBoundingClientRect()
    const hit=items.find(item=>{
      const r=item.getBoundingClientRect()
      return e.clientX>=r.left-1&&e.clientX<=r.right+1&&e.clientY>=box.top-12&&e.clientY<=box.bottom+12
    })
    if(hit===target)return
    target=hit
    for(const item of items)item.classList.toggle('over',item===hit)
    group.classList.toggle('sliding',Boolean(hit))
    group.classList.toggle('drag-grid',hit?.dataset.view==='grid')
    group.classList.toggle('drag-list',hit?.dataset.view==='list')
    if(hit && e.isTrusted && navigator.vibrate)navigator.vibrate(6)
  })
  group.addEventListener('pointercancel',reset)
  group.addEventListener('pointerleave',()=>{if(!dragged)reset()})
  group.addEventListener('pointerup',e=>{
    if(!start||start.id!==e.pointerId) return
    const chosen=dragged&&target
    blockClick=dragged
    reset()
    if(chosen)chosen.click()
  })
  group.addEventListener('click',e=>{
    if(blockClick&&e.isTrusted&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
  },true)
}
slide(picker,'button')
slide(q('nav'),'a')
