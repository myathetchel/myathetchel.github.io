(()=>{
  'use strict';
  const collage=document.querySelector('.globe-collage');
  if(!collage)return;
  const stickers=[...collage.querySelectorAll('.hobby-sticker')];
  const caption=document.querySelector('#hobby-caption');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>!reduced.matches&&!document.documentElement.classList.contains('motion-off');
  const animations=new Set();
  const effects=new Map();
  const layer=document.createElement('div');
  layer.className='hobby-effects';layer.setAttribute('aria-hidden','true');collage.append(layer);
  const status=document.createElement('span');status.className='hobby-effect-status';status.setAttribute('role','status');collage.append(status);
  let sequence=0;
  // Match the existing hand-drawn, ivory-edged sticker artwork.
  const artwork={
    camera:'<g transform="rotate(-8 80 75)"><rect x="36" y="18" width="88" height="112" rx="5" fill="#fffdf4"/><rect x="44" y="26" width="72" height="75" rx="2" fill="#d7ddba"/><circle cx="96" cy="44" r="9" fill="#e9ca92" stroke="none"/><path d="m45 90 24-31 19 22 12-13 15 22v10H45Z" fill="#8c9b70"/><path d="m58 116 10 3 26-4" fill="none"/></g><path d="M24 26v-9h10m92 0h10v9M24 102v10h9m103-10v10h-9" fill="none" stroke="#697657"/>',
    makeup:'<path d="M82 23q4 39 36 43-32 5-36 40-5-35-37-40 32-4 37-43Z" fill="#e9ca92"/><path d="M35 22q2 17 17 20-15 2-17 19-3-17-18-19 15-3 18-20Z" fill="#c1cba4"/><path d="M125 90q3 20 19 23-16 2-19 20-3-18-19-20 16-3 19-23Z" fill="#bb7959"/><path d="m120 35 6-8m-103 72-8 3m42 15-4 8" stroke="#697657"/>',
    headphones:'<path d="M52 89V38l63-14v51" stroke="#697657" stroke-width="8" fill="none"/><path d="m53 51 61-14" stroke="#697657" stroke-width="8"/><ellipse cx="39" cy="93" rx="19" ry="13" transform="rotate(-20 39 93)" fill="#697657"/><ellipse cx="102" cy="80" rx="19" ry="13" transform="rotate(-20 102 80)" fill="#bb7959"/><path d="m132 111 8-3v16m-8 2q-8 7-10 0 0-5 10-4M23 28l5 7m103 17 8 1" stroke="#bb7959" stroke-width="3" fill="none"/>',
    food:'<path d="M22 40q-8-15 7-21l20 4q30-14 55 0l22-3q22 5 13 24 18 20 0 41-7 16-32 14l-18 10-19-10q-35 9-44-12-21-9-9-31Z" fill="#e9ca92"/><text x="80" y="69" text-anchor="middle" stroke="none" fill="#56603c" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="600" font-size="30">yummy!</text><path d="m37 117-5 8m87-14 6 8" stroke="#bb7959"/>',
    painting:'<path d="M24 112V83a56 56 0 0 1 112 0v29" fill="none" stroke="#bb7959" stroke-width="15"/><path d="M39 112V83a41 41 0 0 1 82 0v29" fill="none" stroke="#e9ca92" stroke-width="15"/><path d="M54 112V83a26 26 0 0 1 52 0v29" fill="none" stroke="#aab98a" stroke-width="15"/><path d="M69 112V83a11 11 0 0 1 22 0v29" fill="none" stroke="#697657" stroke-width="15"/><path d="M16 111q-3-14 10-17 6-16 20-7 14-4 17 10 16-2 16 14 0 12-15 12H29q-17 0-13-12Zm70 0q-3-14 10-17 6-16 20-7 14-4 17 10 16-2 16 14 0 12-15 12H99q-17 0-13-12Z" fill="#fffdf4" stroke="#8c9b70" stroke-width="1.5"/>',
    travel:'<g stroke="#4e4234" stroke-width="3.4"><path d="M127 57c-2-13-16-18-26-10-8-17-32-15-38 3-17-8-34 5-32 20-20 2-26 25-12 37 10 10 25 8 33 1 11 15 32 9 36-3 18 8 35-5 32-20 12-4 18-17 12-27" fill="#dedbd0"/><path d="M37 77c-7-13 6-24 18-17-8 0-11 11-6 18 6 8 14 5 16 3-3 11-20 15-28-4Zm36-20c3-11 15-14 24-7-10-1-15 5-16 12Z" fill="#f5f1e6" stroke="none"/><path d="M32 70q0 12 9 16m22-36q9 1 12 10m26-13q-10 5-11 13m-38 48q7-6 6-15m30 12q1-10-7-16m39-4q-8 0-12-8m24-19 16-8m-13 23 14-1" fill="none"/></g>'
  };
  const messages={camera:'Snap! A little memory captured.',makeup:'A little makeover sparkle.',travel:'Off on another adventure.',headphones:'Music makes the day.',food:'Yummy!',painting:'A little rainbow for your day.'};
  function clearEffect(sticker){
    const effect=effects.get(sticker);if(!effect)return;
    clearTimeout(effect.timer);effect.node.remove();sticker.classList.remove('is-playing');effect.animations.forEach(a=>{a.cancel();animations.delete(a);});effects.delete(sticker);
  }
  function showEffect(sticker){
    clearEffect(sticker);
    const kind=sticker.dataset.hobby,box=sticker.getBoundingClientRect(),bounds=collage.getBoundingClientRect();
    const node=document.createElement('div'),id='hobby-cutout-'+(++sequence);
    node.className='hobby-effect hobby-effect-'+kind;
    node.style.left=Math.max(60,Math.min(bounds.width-60,box.left-bounds.left+box.width/2+(kind==='travel'?-56:0)))+'px';
    node.style.top=Math.max(60,Math.min(bounds.height-60,box.top-bounds.top+(kind==='travel'?box.height/2:-18)))+'px';
    node.innerHTML='<svg viewBox="0 0 160 150" focusable="false"><defs><filter id="'+id+'" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="edge"/><feFlood flood-color="#fffefa"/><feComposite in2="edge" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#'+id+')" stroke="#4e4234" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+artwork[kind]+'</g></svg>';
    layer.append(node);sticker.classList.add('is-playing');status.textContent=messages[kind];
    const effect={node,animations:[],timer:0};effects.set(sticker,effect);
    const duration=kind==='camera'?1000:1700;
    if(motion()){
      node.classList.add('is-animated');node.style.setProperty('--effect-duration',duration+'ms');
      const img=sticker.querySelector('img');
      const frames=kind==='travel'?[{transform:'translate(0,0) rotate(0)'},{transform:'translate(22px,-12px) rotate(-8deg)',offset:.3},{transform:'translate(32px,-16px) rotate(-5deg)',offset:.65},{transform:'translate(0,0) rotate(0)'}]:[{transform:'rotate(0) scale(1)'},{transform:'rotate(-9deg) scale(1.12)'},{transform:'rotate(7deg) scale(1.06)'},{transform:'rotate(0) scale(1)'}];
      const animation=img.animate(frames,{duration:kind==='travel'?1500:450,easing:'ease-in-out'});
      animations.add(animation);effect.animations.push(animation);animation.onfinish=()=>animations.delete(animation);
    }
    effect.timer=setTimeout(()=>clearEffect(sticker),duration);
  }
  stickers.forEach(sticker=>{
    let x=0,y=0,start=null,moved=false,skipClick=false;
    function position(nx,ny){
      const bound=collage.getBoundingClientRect();
      const box=sticker.getBoundingClientRect();
      // Keep the sticker inside the collage with a little room for its tilt.
      x+=Math.max(bound.left-box.left-12,Math.min(bound.right-box.right+12,nx-x));
      y+=Math.max(bound.top-box.top,Math.min(bound.bottom-box.bottom,ny-y));
      sticker.style.setProperty('--hobby-x',x+'px');sticker.style.setProperty('--hobby-y',y+'px');
    }
    function play(){
      showEffect(sticker);
    }
    sticker.addEventListener('pointerdown',e=>{if(e.button!==0)return;clearEffect(sticker);skipClick=false;start={x:e.clientX,y:e.clientY,ox:x,oy:y};moved=false;sticker.setPointerCapture(e.pointerId);sticker.classList.add('is-dragging');});
    sticker.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)>5)moved=true;if(moved)position(start.ox+dx,start.oy+dy);});
    function end(){if(!start)return;skipClick=moved;start=null;sticker.classList.remove('is-dragging');}
    sticker.addEventListener('pointerup',end);sticker.addEventListener('pointercancel',()=>{end();skipClick=false;});
    sticker.addEventListener('click',()=>{if(skipClick){skipClick=false;return;}play();});
    sticker.addEventListener('keydown',e=>{const offset={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(offset){e.preventDefault();position(x+offset[0],y+offset[1]);}});
    sticker.reset=()=>{clearEffect(sticker);x=0;y=0;start=null;sticker.style.removeProperty('--hobby-x');sticker.style.removeProperty('--hobby-y');sticker.classList.remove('is-dragging');};
  });
  document.querySelector('#hobby-reset').addEventListener('click',()=>{stickers.forEach(s=>s.reset());caption.textContent='Drag a sticker. Give it a little tap.';});
  function stop(){if(!motion()){stickers.forEach(clearEffect);animations.forEach(a=>a.cancel());animations.clear();}}
  reduced.addEventListener('change',stop);
  new MutationObserver(stop).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',()=>stickers.forEach(s=>s.reset()));
})();
