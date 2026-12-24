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

/* Profile-aware continue-watching shelf. Uses the existing history store. */
(()=>{
  'use strict';
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const init=()=>{
    const section=document.getElementById('jc-continue-section');
    const rail=document.getElementById('jc-continue-rail');
    if(!section||!rail)return;
    let profile={};
    try{profile=JSON.parse(localStorage.getItem('ac_active_profile_v1')||'{}')||{}}catch{}
    const key='adham_saved_'+(profile.name||'Adham');
    let history=[];
    try{history=JSON.parse(localStorage.getItem(key)||'[]')||[]}catch{}
    const items=history.filter(item=>item&&item.id&&item.title)
      .sort((a,b)=>(Number(b.updatedAt)||0)-(Number(a.updatedAt)||0)).slice(0,10);
    if(!items.length)return;
    rail.innerHTML=items.map(item=>{
      const custom=item.media_type==='custom'||item.custom;
      const href=custom?'watch.html?custom='+encodeURIComponent(item.id):'watch.html?type='+encodeURIComponent(item.media_type==='tv'?'tv':'movie')+'&id='+encodeURIComponent(item.id);
      const poster=item.poster_path&&String(item.poster_path).startsWith('/')?'https://image.tmdb.org/t/p/w185'+item.poster_path:(item.poster_url||'');
      const image=poster?'<img src="'+esc(poster)+'" alt="" loading="lazy">':'<div class="jc-resume-poster"></div>';
      const kind=item.media_type==='tv'?'مسلسل':custom?'من مكتبة JustCinema':'فيلم';
      return '<article class="jc-resume-card">'+image+'<div class="jc-resume-info"><strong>'+esc(item.title)+'</strong><span>'+kind+'</span><a href="'+href+'">استكمال العمل ←</a></div></article>';
    }).join('');
    section.hidden=false;
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Discovery shortcuts deliberately coexist with the original navigation handlers. */
document.addEventListener('click',event=>{
  const search=event.target.closest('[data-jc-search]');
  if(search){const panel=document.getElementById('search-panel');panel?.classList.add('open');document.getElementById('search-input')?.focus();panel?.scrollIntoView({behavior:'smooth',block:'center'});return;}
  const jump=event.target.closest('[data-jc-jump]');
  if(jump){document.getElementById(jump.dataset.jcJump)?.scrollIntoView({behavior:'smooth',block:'start'});}
});


/* Accessible reveal motion for content sections; respects reduced-motion preferences. */
(()=>{
 'use strict';
 const init=()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets=[...document.querySelectorAll('main section, .jc-editorial, .cartoon-entry, .panel')].filter(el=>!el.closest('[hidden]')).slice(0,70);
  if(reduceMotion||!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('jc-in-view'));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('jc-in-view');observer.unobserve(entry.target)}}),{threshold:.04,rootMargin:'0px 0px 80px 0px'});
  targets.forEach(el=>{el.classList.add('jc-reveal');observer.observe(el)});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Keep off-screen artwork from competing with the first screen for bandwidth. */
(()=> {
 'use strict';
 const init=()=>{
  const images=[...document.images];
  images.forEach((img,index)=>{
   if(img.closest('.hero-banner,.hero,.player-box,.video-container,.topbar,.top,.dock,.jc-profile-gate')) return;
   if(!img.hasAttribute('loading')) img.loading='lazy';
   if(!img.hasAttribute('decoding')) img.decoding='async';
   if(index>8 && !img.hasAttribute('fetchpriority')) img.fetchPriority='low';
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
