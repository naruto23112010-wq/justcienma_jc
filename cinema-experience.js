/* JustCinema lightweight UX enhancements. No dependencies; does not replace existing app handlers. */
(()=>{
  'use strict';
  const start=()=>{
    if(document.querySelector('.jc-scroll-progress')) return;
    const progress=document.createElement('div');
    progress.className='jc-scroll-progress';
    progress.setAttribute('aria-hidden','true');
    const fill=document.createElement('span');
    progress.appendChild(fill);
    document.body.appendChild(progress);
    const top=document.createElement('button');
    top.className='jc-back-top';
    top.type='button';
    top.textContent='↑';
    top.setAttribute('aria-label','العودة إلى أعلى الصفحة');
    top.title='العودة للأعلى';
    top.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
    document.body.appendChild(top);
    let ticking=false;
    const update=()=>{
      const max=document.documentElement.scrollHeight-window.innerHeight;
      const ratio=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
      fill.style.width=(ratio*100)+'%';
      top.classList.toggle('is-visible',window.scrollY>480);
      ticking=false;
    };
    window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
    window.addEventListener('resize',update,{passive:true});
    update();
    document.addEventListener('keydown',(event)=>{
      if(event.key!=='/'||event.ctrlKey||event.metaKey||event.altKey) return;
      const el=event.target;
      if(el&&(/INPUT|TEXTAREA|SELECT/.test(el.tagName)||el.isContentEditable)) return;
      const search=document.querySelector('#search-input,input[type="search"],[name="search"]');
      if(search){event.preventDefault();search.focus();}
    });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();