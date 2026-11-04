(()=>{
  'use strict';
  const $=selector=>document.querySelector(selector);
  const hero=$('#hero'),canvas=$('.flight-smoke'),plane=$('.plane-cursor'),context=canvas.getContext('2d');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const motionOn=()=>!document.documentElement.classList.contains('motion-off')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inside=false,previous=null,lastTrailAt=0,heading=0,trail=[],frame=0,width=0,height=0;
  function size(){const box=hero.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,2);width=box.width;height=box.height;canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);context.setTransform(scale,0,0,scale,0,0);}
  function stop(){inside=false;previous=null;trail=[];hero.classList.remove('plane-active');cancelAnimationFrame(frame);frame=0;context.clearRect(0,0,width,height);}
  function draw(now){
    if(!motionOn()||!fine.matches){stop();return;}
    trail=trail.filter(dash=>now-dash.time<1200).slice(-80);
    context.clearRect(0,0,width,height);
    for(const dash of trail){
      context.save();context.translate(dash.x,dash.y);context.rotate(dash.angle);context.globalAlpha=Math.pow(1-(now-dash.time)/1200,1.2);context.strokeStyle='rgba(88,105,78,.55)';context.lineWidth=1.3;context.lineCap='round';context.beginPath();context.moveTo(-4.5,0);context.lineTo(4.5,0);context.stroke();context.restore();
    }
    frame=trail.length?requestAnimationFrame(draw):0;
  }
  hero.addEventListener('pointermove',event=>{
    if(!motionOn()||!fine.matches||event.pointerType==='touch')return;
    const box=hero.getBoundingClientRect(),x=event.clientX-box.left,y=event.clientY-box.top,now=performance.now();
    if(!inside){inside=true;previous={x,y};hero.classList.add('plane-active');}
    const dx=x-previous.x,dy=y-previous.y,distance=Math.hypot(dx,dy);
    if(distance>1)heading=Math.atan2(dy,dx);
    plane.style.transform=`translate(${x-18}px,${y-18}px) rotate(${heading*180/Math.PI}deg)`;
    if(distance>9&&now-lastTrailAt>26){trail.push({x:x-Math.cos(heading)*21,y:y-Math.sin(heading)*21,angle:heading,time:now});lastTrailAt=now;if(!frame)frame=requestAnimationFrame(draw);}
    previous={x,y};
  });
  hero.addEventListener('pointerleave',()=>{inside=false;previous=null;hero.classList.remove('plane-active');});
  window.addEventListener('resize',size);size();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new MutationObserver(()=>{if(!motionOn())stop();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
