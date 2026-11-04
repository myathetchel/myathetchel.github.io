(()=>{
  const hero=document.querySelector('.original-hero');
  const scene=hero.querySelector('.character-scene');
  const on=()=>!document.documentElement.classList.contains('motion-off')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.addEventListener('pointermove',e=>{
    if(!on()||e.pointerType==='touch')return;
    const b=hero.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    hero.style.setProperty('--cursor-x',x*100+'%');hero.style.setProperty('--cursor-y',y*100+'%');
    scene.style.setProperty('--figure-x',(x-.5)*12+'px');scene.style.setProperty('--figure-y',(y-.5)*8+'px');scene.style.setProperty('--figure-r',(x-.5)*2+'deg');
  });
  function reset(){for(const key of ['--figure-x','--figure-y','--figure-r'])scene.style.removeProperty(key);}
  hero.addEventListener('pointerleave',reset);
  new MutationObserver(()=>{if(!on())reset();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
