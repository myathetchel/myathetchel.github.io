'use strict';
(()=>{
 const $=id=>document.getElementById(id),hero=$('about'),canvas=$('footprint-canvas');
 if(!hero||!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 let w=0,h=0,dpr=1,viewY=0,agent={x:0,y:0,angle:0,step:0,side:1},prints=[],target=null,lastPointer=0,paused=reduced.matches,visible=true,last=0,freeTick=0,returning=false;
 // An invisible strolling motion: no roads, guide lines, pins, or cursor marker.
 // The roaming band follows the visible part of the full About section as it scrolls.
 function updateView(){const r=hero.getBoundingClientRect(),band=Math.min(h*.34,innerHeight*.26);viewY=clamp(innerHeight*.52-r.top,band+24,Math.max(band+24,h-band-24))}
 const loop=t=>({x:w*(.50+.43*Math.cos(t)),y:viewY+Math.min(h*.34,innerHeight*.26)*Math.sin(t+.75)});
 addEventListener('scroll',updateView,{passive:true});
 function print(x,y,angle,time){prints.push({x,y,angle,side:agent.side,time});agent.side*=-1;if(prints.length>95)prints.shift()}
 function scale(){return w<500?1.08:w<900?1.42:1.65}
 function shoe(p,alpha){const z=scale();ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.translate(0,p.side*6.6*z);ctx.rotate(p.side*.12);ctx.scale(z,z);
  ctx.fillStyle='rgba(64,93,59,'+alpha+')';
  ctx.beginPath();ctx.moveTo(8.8,-.15);ctx.bezierCurveTo(8.8,-3.8,3.4,-4.6,-1.15,-3.45);ctx.bezierCurveTo(-3.65,-2.7,-3.15,-1.5,-2.15,-.3);ctx.bezierCurveTo(-1.4,.8,-3.1,2.7,-.5,3.35);ctx.bezierCurveTo(3.5,4.15,8.8,2.5,8.8,-.15);ctx.fill();
  ctx.beginPath();ctx.roundRect(-8.3,-2.7,4.5,5.4,1.5);ctx.fill();
  // Imperfect ink impressions of the sole and heel.
  ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.28;
  ctx.fillRect(2.4,-3.1,.65,6.2);ctx.fillRect(5.6,-2.7,.5,5.4);ctx.fillRect(-6.45,-2.55,.75,5.1);
  ctx.restore()
 }
 function draw(t,freeze=false){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);if(!freeze)prints=prints.filter(p=>t-p.time<8800);
  for(let i=0;i<prints.length;i++){const p=prints[i],f=freeze?i/Math.max(1,prints.length-1):clamp(1-(t-p.time)/8800,0,1);shoe(p,freeze?.18+.52*f:.87*Math.pow(f,1.2))}
 }
 function walk(p,dt,speed,t){let dx=p.x-agent.x,dy=p.y-agent.y,dist=Math.hypot(dx,dy);if(dist<.8)return;let a=Math.atan2(dy,dx),delta=Math.atan2(Math.sin(a-agent.angle),Math.cos(a-agent.angle));agent.angle+=delta*Math.min(1,dt*15);let advance=Math.min(dist,speed*dt),nx=agent.x+Math.cos(a)*advance,ny=agent.y+Math.sin(a)*advance,gap=w<500?17:25;
  for(let k=gap-agent.step;k<=advance;k+=gap){let f=k/advance;print(lerp(agent.x,nx,f),lerp(agent.y,ny,f),agent.angle,t)}
  agent.step=(agent.step+advance)%gap;agent.x=nx;agent.y=ny
 }
 function size(){const r=hero.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);updateView();
  const now=performance.now();prints=[];freeTick=.58;const p=loop(freeTick),before=loop(freeTick-.02);agent={x:p.x,y:p.y,angle:Math.atan2(p.y-before.y,p.x-before.x),step:0,side:1};target=null;returning=false;
  // Seed the scene with an already-walking trail so it is never empty at first paint.
  let count=w<500?12:20;for(let i=count-1;i>=0;i--){let a=freeTick-i*.075,point=loop(a),prev=loop(a-.015);print(point.x,point.y,Math.atan2(point.y-prev.y,point.x-prev.x),now-i*200)}
  draw(now,paused)
 }
 function focusAt(e){const r=hero.getBoundingClientRect();target={x:clamp(e.clientX-r.left,10,w-10),y:clamp(e.clientY-r.top,10,h-10)};lastPointer=performance.now();returning=false}
 hero.addEventListener('pointermove',e=>{if(!paused&&e.pointerType!=='touch')focusAt(e)},{passive:true});
 hero.addEventListener('pointerdown',e=>{if(!paused&&!e.target.closest('button,a'))focusAt(e)},{passive:true});
 hero.addEventListener('pointerleave',()=>{lastPointer=performance.now()-2300});
 function setPause(value){paused=value;hero.classList.toggle('is-paused',value);if(value)draw(performance.now(),true);else{const t=performance.now();prints.forEach((p,i)=>p.time=t-(prints.length-i)*65)}}
 reduced.addEventListener('change',()=>setPause(reduced.matches));
 function tick(t){requestAnimationFrame(tick);let dt=Math.min((t-last)/1000,.045);last=t;if(paused||reduced.matches||!visible||!w)return;
   if(target&&t-lastPointer<3700){let dist=Math.hypot(target.x-agent.x,target.y-agent.y);walk(target,dt,clamp(150+dist*1.9,150,850),t)}
   else{if(target){target=null;returning=true;let best=0,bd=Infinity;for(let i=0;i<100;i++){let a=i/100*Math.PI*2,p=loop(a),dist=(p.x-agent.x)**2+(p.y-agent.y)**2;if(dist<bd){bd=dist;best=a}}freeTick=best}
    let p=loop(freeTick),dist=Math.hypot(p.x-agent.x,p.y-agent.y);if(returning&&dist>15)walk(p,dt,Math.min(330,140+dist),t);else{returning=false;freeTick=(freeTick+dt*.32)%(Math.PI*2);p=loop(freeTick);walk(p,dt,Math.max(160,dist*12),t)}}
   draw(t)
 }
 if('ResizeObserver'in window)new ResizeObserver(size).observe(hero);else window.addEventListener('resize',size);
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:.03}).observe(hero);
 size();setPause(paused);requestAnimationFrame(tick);
})();
