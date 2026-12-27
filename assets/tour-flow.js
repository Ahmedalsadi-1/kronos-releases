(()=>{
 const names=['Overview','Agent','Workspace','Bots','Project room','Tools','Labs','Questions']
 let active=null
 function mount(){
  const intro=document.querySelector('main>.os-tour')
  if(active?.intro===intro)return
  if(active){active.destroy();active=null}
  if(!intro)return
  const sections=[...intro.parentNode.querySelectorAll(':scope>section')].slice(0,names.length)
  const nav=document.createElement('nav')
  nav.className='k-tour-nav'
  nav.setAttribute('aria-label','Tour chapters')
  nav.innerHTML='<button type="button" aria-label="Choose tour chapter" aria-controls="chapter-list" aria-expanded="false"></button><div id="chapter-list" hidden>'+sections.map((s,i)=>'<button type="button">'+names[i]+'</button>').join('')+'</div>'
  nav.hidden=true
  document.body.append(nav)
  const trigger=nav.firstElementChild,menu=nav.lastElementChild
  const c=new AbortController(),opt={signal:c.signal,passive:true}
  let frame=0,idle,current=-1
  function toggle(on){
   menu.hidden=!on
   trigger.setAttribute('aria-expanded',on)
   if(on)menu.children[current]?.focus({preventScroll:true})
  }
  function refresh(){
   frame=0
   const last=sections.at(-1).getBoundingClientRect().bottom
   nav.hidden=scrollY<innerHeight*.65||last<innerHeight*.2||!!document.querySelector('dialog[open],.os-mobile-nav')||getComputedStyle(document.body).overflow==='hidden'
   if(nav.hidden){toggle(false);return}
   let at=0
   sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)at=i})
   if(at!==current){
    current=at
    trigger.textContent=names[at]
    trigger.setAttribute('aria-label',names[at]+', choose tour chapter')
    for(const [i,b] of [...menu.children].entries()){
     if(i===at)b.setAttribute('aria-current','step')
     else b.removeAttribute('aria-current')
    }
   }
   nav.style.setProperty('--pct',Math.min(100,100*(scrollY+innerHeight*.45)/(last+scrollY))+'%')
  }
  function scroll(){
   if(!frame)frame=requestAnimationFrame(refresh)
   nav.setAttribute('data-moving','')
   clearTimeout(idle)
   idle=setTimeout(()=>nav.removeAttribute('data-moving'),1600)
  }
  trigger.onclick=()=>toggle(menu.hidden)
  ;[...menu.children].forEach((b,i)=>b.onclick=()=>{
   toggle(false);trigger.blur()
   const offset=document.querySelector('.os-header')?.offsetHeight||0
   const smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion==='live'
   window.scrollTo({top:scrollY+sections[i].getBoundingClientRect().top-offset,behavior:smooth?'smooth':'instant'})
  })
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))toggle(false)},opt)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);trigger.focus()}},opt)
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))toggle(false)})
  window.addEventListener('scroll',scroll,opt)
  window.addEventListener('resize',scroll,opt)
  active={intro,destroy(){c.abort();cancelAnimationFrame(frame);clearTimeout(idle);nav.remove()}}
  refresh()
 }
 const app=document.getElementById('root')
 if(app){new MutationObserver(()=>{if(!active||!active.intro.isConnected)mount()}).observe(app,{childList:true,subtree:true});mount()}
})()
