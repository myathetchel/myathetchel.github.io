/* Native scroll, measured progress, compositor-only movement. */
(()=> {
  'use strict';
  const root=document.documentElement;
  const heroStory=document.querySelector('.hero-story');
  const hero=document.querySelector('#hero');
  const bridge=document.querySelector('.bridge-story');
  const bridgePin=document.querySelector('.bridge-pin');
  const cards=[...document.querySelectorAll('.project-card')];
  const links=[...document.querySelectorAll('.site-header nav a[href^="#"]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n));
  let queued=false;
  function paint(){
    queued=false;
    const h=window.innerHeight;
    const still=reduced.matches;
    const heroBox=heroStory.getBoundingClientRect();
    const heroTravel=Math.max(1,heroStory.offsetHeight-hero.offsetHeight);
    const heroP=still||heroTravel<=4?0:clamp(-heroBox.top/heroTravel);
    const bridgeBox=bridge.getBoundingClientRect();
    const travel=Math.max(1,bridge.offsetHeight-bridgePin.offsetHeight);
    const bridgeP=still?1:clamp((h*.27-bridgeBox.top)/(travel+h*.22));
    hero.style.setProperty('--hero-p',heroP.toFixed(4));
    hero.style.setProperty('--wipe',clamp((heroP-.65)/.35).toFixed(4));
    bridge.style.setProperty('--bridge-p',bridgeP.toFixed(4));
    for(const card of cards){
      const box=card.getBoundingClientRect();
      const p=still?1:clamp((h*.96-box.top)/(h*.69));
      card.style.setProperty('--art-p',p.toFixed(4));
    }
    let active='';
    for(const id of ['work','experience','about']){
      const el=document.getElementById(id);
      if(el.getBoundingClientRect().top<h*.42)active='#'+id;
    }
    for(const link of links){
      const isCurrent=link.getAttribute('href')===active;
      link.classList.toggle('is-current',isCurrent);
      if(isCurrent)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  reduced.addEventListener('change',schedule);
  window.addEventListener('pageshow',schedule);
  paint();
})();
