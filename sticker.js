(()=>{
  const section=document.querySelector('#about'),sticker=document.querySelector('#mya-photo-sticker');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
  const motion=()=>!reduced.matches&&!document.documentElement.classList.contains('motion-off');
  let pending=0,x=0,y=0,wave=null;
  function reset(){cancelAnimationFrame(pending);pending=0;sticker.style.setProperty('--sticker-x','0px');sticker.style.setProperty('--sticker-y','0px');sticker.style.setProperty('--sticker-r','-6deg');sticker.style.setProperty('--sticker-rx','0deg');}
  section.addEventListener('pointermove',event=>{
    if(!motion()||!fine.matches||event.pointerType==='touch')return;
    const box=section.getBoundingClientRect();x=Math.max(-1,Math.min(1,(event.clientX-box.left)/box.width*2-1));y=Math.max(-1,Math.min(1,(event.clientY-box.top)/box.height*2-1));
    if(!pending)pending=requestAnimationFrame(()=>{sticker.style.setProperty('--sticker-x',`${x*12}px`);sticker.style.setProperty('--sticker-y',`${y*8}px`);sticker.style.setProperty('--sticker-r',`${-6+x*4}deg`);sticker.style.setProperty('--sticker-rx',`${-y*5}deg`);pending=0;});
  });
  section.addEventListener('pointerleave',reset);
  sticker.addEventListener('click',()=>{
    if(!motion())return;wave?.cancel();
    wave=sticker.animate([{rotate:'0deg',scale:'1'},{rotate:'7deg',scale:'1.04',offset:.25},{rotate:'-7deg',scale:'1.04',offset:.5},{rotate:'4deg',scale:'1.02',offset:.75},{rotate:'0deg',scale:'1'}],{duration:650,easing:'ease-in-out'});
  });
  new MutationObserver(()=>{if(!motion()){wave?.cancel();reset();}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',()=>{if(reduced.matches){wave?.cancel();reset();}});
})();
