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


// A restrained gaze rig: both eyes share one direction, with a limited range.
(()=>{
  const hero=document.querySelector('.original-hero'), art=hero?.querySelector('[data-character]');
  if(!art || !art.getScreenCTM) return;
  const left=art.querySelector('[data-iris="left"]'),right=art.querySelector('[data-iris="right"]');
  if(!left||!right)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');
  const enabled=()=>fine.matches&&!reduced.matches&&!document.documentElement.classList.contains('motion-off');
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  let aimX=0,aimY=0,x=0,y=0,frame=0,last=0,looking=false;
  function paint(t){
    frame=0;
    const ease=1-Math.exp(-Math.min(50,last?t-last:16)/115);last=t;
    x+=(aimX-x)*ease;y+=(aimY-y)*ease;
    left.setAttribute('transform',`translate(${(430.8+x*.86).toFixed(2)} ${(286+y*.86).toFixed(2)})`);
    right.setAttribute('transform',`translate(${(529.2+x).toFixed(2)} ${(302+y).toFixed(2)}) scale(1.09 1)`);
    if(Math.abs(aimX-x)+Math.abs(aimY-y)>.055)frame=requestAnimationFrame(paint);
  }
  function schedule(){if(!frame){last=0;frame=requestAnimationFrame(paint)}}
  function reset(){
    looking=false;art.classList.remove('is-looking');aimX=0;aimY=0;schedule();
  }
  function gaze(e){
    if(!enabled()||e.pointerType==='touch')return;
    const ctm=art.getScreenCTM();if(!ctm)return;
    const p=art.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const q=p.matrixTransform(ctm.inverse());
    // A common gaze vector prevents crossed eyes. The pupils stay in the original eyelid shapes.
    const dx=q.x-488,dy=q.y-294;
    const horizontal=dx/Math.sqrt(dx*dx+210*210);
    const vertical=dy/Math.sqrt(dy*dy+250*250);
    aimX=clamp(9+12*horizontal,-2,21);
    aimY=clamp(4*vertical,-3.5,4);
    if(!looking){looking=true;art.classList.add('is-looking')}
    schedule();
  }
  hero.addEventListener('pointermove',gaze,{passive:true});
  hero.addEventListener('pointerleave',reset,{passive:true});
  window.addEventListener('blur',reset);
  reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  new MutationObserver(()=>{if(!enabled())reset()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
