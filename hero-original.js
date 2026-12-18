(()=>{
  const hero=document.querySelector('.original-hero');
  const scene=hero.querySelector('.character-scene');
  const on=()=>!document.documentElement.classList.contains('motion-off')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.addEventListener('pointermove',e=>{
    if(!on()||e.pointerType==='touch')return;
    const b=hero.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    hero.style.setProperty('--cursor-x',x*100+'%');hero.style.setProperty('--cursor-y',y*100+'%');
    scene.style.setProperty('--figure-x',(x-.5)*7+'px');scene.style.setProperty('--figure-y',(y-.5)*5+'px');scene.style.setProperty('--figure-r',(x-.5)*1.1+'deg');
  });
  function reset(){for(const key of ['--figure-x','--figure-y','--figure-r'])scene.style.removeProperty(key);}
  hero.addEventListener('pointerleave',reset);
  new MutationObserver(()=>{if(!on())reset();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();


// Natural gaze: shared fixation, limited soft pursuit and brief asynchronous blinks.
(()=>{
  const hero=document.querySelector('.original-hero'), art=hero?.querySelector('[data-character]');
  if(!art || !art.getScreenCTM) return;
  const left=art.querySelector('[data-iris="left"]'),right=art.querySelector('[data-iris="right"]');
  const lidL=art.querySelector('[data-blink="left"]'),lidR=art.querySelector('[data-blink="right"]');
  if(!left||!right||!lidL||!lidR)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer: fine)');
  const enabled=()=>fine.matches&&!reduced.matches&&!document.documentElement.classList.contains('motion-off');
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  let aimX=0,aimY=0,x=0,y=0,frame=0,last=0,looking=false,visible=true;
  let point=null,blinkTimer=0,blinkFrame=0;
  function aim(){
    if(!looking||!point)return;
    const matrix=art.getScreenCTM();if(!matrix)return;
    const p=art.createSVGPoint();p.x=point.x;p.y=point.y;
    const q=p.matrixTransform(matrix.inverse());
    const dx=q.x-488,dy=q.y-294;
    // Directional soft limits reproduce the smaller vertical range of the eyes.
    const hx=dx/Math.sqrt(dx*dx+250*250),vy=dy/Math.sqrt(dy*dy+300*300);
    const nx=clamp(9+10.3*hx,-1.3,19.3);
    const ny=clamp(6.3*vy,-5.7,6.1);
    // Ignore microscopic motion between fixations instead of making pupils tremble.
    if(Math.abs(nx-aimX)+Math.abs(ny-aimY)>.19){aimX=nx;aimY=ny}
  }
  function paint(t){
    frame=0;
    aim();
    const dt=Math.min(45,last?t-last:16);last=t;
    const distance=Math.hypot(aimX-x,aimY-y);
    // Large changes settle briskly, small adjustments are more gradual.
    const ease=1-Math.exp(-dt/(distance>5?60:96));
    x+=(aimX-x)*ease;y+=(aimY-y)*ease;
    const foreshorten=1-.045*Math.abs((x-9)/10);
    left.setAttribute('transform',`translate(${(430.8+x*.87).toFixed(2)} ${(286+y*.88).toFixed(2)}) scale(${foreshorten.toFixed(3)} 1)`);
    right.setAttribute('transform',`translate(${(529.2+x).toFixed(2)} ${(302+y).toFixed(2)}) scale(${(1.09*foreshorten).toFixed(3)} 1)`);
    if(distance>.07)frame=requestAnimationFrame(paint);
    else if(!looking)art.classList.remove('is-looking');
  }
  function schedule(){if(!frame){last=0;frame=requestAnimationFrame(paint)}}
  // Upper lids close along a curved arc, inside the original painted outlines.
  const lids=[
    {node:lidL,open:[417.8,289,418.8,280.4,425,271.4,434.6,270.9,448.3,270.2,461.4,288.5,464.5,309.2],closed:[417.8,289,420.5,298,428,305,437.5,307,447,310,458,310,464.5,309.2],y:255},
    {node:lidR,open:[512.7,317.8,516.5,307.5,523.5,295.2,534.6,289.4,545,284,567,300.6,574.1,316],closed:[512.7,317.8,522,321,536,325,546,325,557,325,569,323,574.1,316],y:275}
  ];
  function blinkShape(amount){
    for(const l of lids){
      const n=l.open.map((v,i)=>lerp(v,l.closed[i],amount).toFixed(2));
      const line=`M${n[0]} ${n[1]} C${n.slice(2,8).join(' ')} C${n.slice(8,14).join(' ')}`;
      l.node.setAttribute('opacity',amount>.025?Math.min(1,amount*5).toFixed(2):'0');
      l.node.querySelector('[data-lid-line]').setAttribute('d',line);
      l.node.querySelector('[data-lid-fill]').setAttribute('d',`${line} L${n[12]} ${l.y} L${n[0]} ${l.y}Z`);
    }
  }
  function stopBlink(){clearTimeout(blinkTimer);blinkTimer=0;if(blinkFrame)cancelAnimationFrame(blinkFrame);blinkFrame=0;blinkShape(0)}
  function planBlink(){
    if(blinkTimer||blinkFrame||!looking||!visible||!enabled()||document.hidden)return;
    blinkTimer=setTimeout(()=>{
      blinkTimer=0;if(!looking||!enabled()||!visible||document.hidden)return;
      let start=0;
      function blink(t){
        if(!start)start=t;
        if(!looking||!enabled()||!visible){stopBlink();return}
        const elapsed=t-start;
        // Closing is faster than reopening, like a natural blink.
        const close=elapsed<80?Math.sin(Math.PI*.5*elapsed/80):Math.max(0,1-(elapsed-80)/120);
        blinkShape(Math.min(1,close)*.94);
        if(elapsed<200)blinkFrame=requestAnimationFrame(blink);
        else{blinkFrame=0;blinkShape(0);planBlink()}
      }
      blinkFrame=requestAnimationFrame(blink);
    },4000+Math.random()*3100);
  }
  function reset(){
    looking=false;point=null;aimX=0;aimY=0;stopBlink();
    if(!enabled()||!visible||document.hidden){art.classList.remove('is-looking');if(frame)cancelAnimationFrame(frame);frame=0;x=0;y=0;return}
    schedule();
  }
  function gaze(e){
    if(!enabled()||!visible||e.pointerType==='touch')return;
    if(point&&Math.hypot(e.clientX-point.x,e.clientY-point.y)<2)return;
    point={x:e.clientX,y:e.clientY};
    if(!looking){looking=true;art.classList.add('is-looking');planBlink()}
    schedule();
  }
  hero.addEventListener('pointermove',gaze,{passive:true});
  hero.addEventListener('pointerleave',reset,{passive:true});
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)reset()},{threshold:.1}).observe(hero);
  reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  new MutationObserver(()=>{if(!enabled())reset()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
