const GLOBE_MATH=(()=>{
  const rad=Math.PI/180;
  function project(lon,lat,centerLon,centerLat){
    const delta=(lon-centerLon)*rad,phi=lat*rad,tilt=centerLat*rad;
    return {x:Math.cos(phi)*Math.sin(delta),y:Math.cos(tilt)*Math.sin(phi)-Math.sin(tilt)*Math.cos(phi)*Math.cos(delta),z:Math.sin(tilt)*Math.sin(phi)+Math.cos(tilt)*Math.cos(phi)*Math.cos(delta)};
  }
  function arc(a,b){
    const vector=([lon,lat])=>[Math.cos(lat*rad)*Math.cos(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.sin(lon*rad)];
    const av=vector(a),bv=vector(b),omega=Math.acos(Math.max(-1,Math.min(1,av.reduce((sum,v,i)=>sum+v*bv[i],0)))),sine=Math.sin(omega);
    return Array.from({length:65},(_,i)=>{const t=i/64,f1=Math.sin((1-t)*omega)/sine,f2=Math.sin(t*omega)/sine,v=av.map((value,j)=>value*f1+bv[j]*f2);return [Math.atan2(v[2],v[0])/rad,Math.asin(Math.max(-1,Math.min(1,v[1])))/rad];});
  }
  return {project,arc};
})();
// Globe interaction
(()=>{
  'use strict';
  const $=selector=>document.querySelector(selector);
  const stage=$('#globe-stage'),canvas=$('#world-globe'),ctx=canvas.getContext('2d');
  const motionOn=()=>!document.documentElement.classList.contains('motion-off')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops=[
    {name:'Myanmar',location:[96.16,16.84],period:'2017 — 2018 / MYANMAR',title:'Where curiosity became a career.',copy:'My journey started at ITAMIARTS in Myanmar: analyzing business and project data for internal reporting, creating visual assets, and supporting website and digital-content production across teams.'},
    {name:'Japan',location:[138,36],period:'2018 — 2025 / JAPAN',title:'Where design met code.',copy:'From responsive websites to B2B products and a shared design system. Almost seven years of living in Japan shaped how I work across disciplines and teams.'},
    {name:'New York area',location:[-74.006,40.713],period:'NOW / NEW YORK CITY AREA',title:'A new place. More possibilities.',copy:'Bringing my product design, design-system, and front-end experience into the next chapter. I’m open to opportunities across the United States.'}
  ];
  const buttons=[...document.querySelectorAll('[data-stop]')],pins=[...document.querySelectorAll('[data-pin]')];
  const arcs=[GLOBE_MATH.arc(stops[0].location,stops[1].location),GLOBE_MATH.arc(stops[1].location,stops[2].location)];
  let centerLon=115,centerLat=25,selected=1,w=0,h=0,r=0,cx=0,cy=0,frame=0,drag=null,velocity={x:0,y:0};
  function project(point,scale=1){const p=GLOBE_MATH.project(point[0],point[1],centerLon,centerLat);return {x:cx+p.x*r*scale,y:cy-p.y*r*scale,z:p.z};}
  function line(points,color,width=1,dashes=[]){ctx.beginPath();let visible=false;for(const point of points){const p=project(point);if(p.z>.005){visible?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);visible=true;}else visible=false;}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashes);ctx.stroke();ctx.setLineDash([]);}
  function draw(){
    ctx.clearRect(0,0,w,h);const ocean=ctx.createRadialGradient(cx-r*.4,cy-r*.5,0,cx,cy,r);ocean.addColorStop(0,'#f2f3e5');ocean.addColorStop(.65,'#e3e8cd');ocean.addColorStop(1,'#c3cda7');
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=ocean;ctx.fill();ctx.clip();
    for(let lat=-60;lat<=60;lat+=30)line(Array.from({length:121},(_,i)=>[-180+i*3,lat]),'#8f9e6c25',.65);
    for(let lon=-180;lon<180;lon+=30)line(Array.from({length:91},(_,i)=>[lon,-90+i*2]),'#8f9e6c25',.65);
    for(const ring of WORLD_LAND.coasts)line(ring,'#76865850',.65);
    for(const point of WORLD_LAND.points){const p=project(point);if(p.z<0)continue;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.65,r/165)*(.6+p.z*.4),0,Math.PI*2);ctx.fillStyle=`rgba(83,105,53,${.37+p.z*.3})`;ctx.fill();}
    for(const arc of arcs)line(arc,'#b76848b3',1.3,[3,5]);
    ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='#9ba97c80';ctx.lineWidth=1;ctx.stroke();
    pins.forEach((pin,i)=>{const p=project(stops[i].location);pin.hidden=p.z<.08;pin.style.left=p.x+'px';pin.style.top=p.y+'px';pin.dataset.label=stops[i].name;pin.classList.toggle('is-selected',i===selected);});
  }
  function size(){const box=stage.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,2);w=box.width;h=box.height;if(!w||!h)return;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);cx=w/2;cy=h/2;r=Math.min(w,h)*.425;draw();}
  function cancel(){cancelAnimationFrame(frame);frame=0;velocity={x:0,y:0};}
  function focusPlace(index,animate=true){
    cancel();selected=index;const place=stops[index];buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));$('#journey-period').textContent=place.period;$('#journey-detail-title').textContent=place.title;$('#journey-detail-copy').textContent=place.copy;
    const [lon,lat]=place.location,startLon=centerLon,startLat=centerLat,delta=((lon-startLon+540)%360)-180;
    if(!animate||!motionOn()){centerLon=lon;centerLat=lat;draw();return;}
    const began=performance.now();const tick=now=>{const t=Math.min(1,(now-began)/950),ease=1-Math.pow(1-t,3);centerLon=startLon+delta*ease;centerLat=startLat+(lat-startLat)*ease;draw();if(t<1&&motionOn())frame=requestAnimationFrame(tick);else{centerLon=lon;centerLat=lat;draw();}};frame=requestAnimationFrame(tick);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>focusPlace(Number(b.dataset.stop))));pins.forEach(pin=>pin.addEventListener('click',()=>focusPlace(Number(pin.dataset.pin))));$('#globe-reset').addEventListener('click',()=>focusPlace(selected));
  stage.addEventListener('pointerdown',event=>{if(event.button!==0||event.target.closest('[data-pin]'))return;cancel();drag={x:event.clientX,y:event.clientY};stage.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');canvas.focus({preventScroll:true});});
  stage.addEventListener('pointermove',event=>{if(!drag)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;centerLon-=dx*.35;centerLat=Math.max(-70,Math.min(70,centerLat+dy*.3));velocity={x:-dx*.35,y:dy*.3};drag={x:event.clientX,y:event.clientY};draw();});
  function release(){if(!drag)return;drag=null;stage.classList.remove('is-dragging');if(!motionOn())return;const coast=()=>{velocity.x*=.9;velocity.y*=.9;centerLon+=velocity.x;centerLat=Math.max(-70,Math.min(70,centerLat+velocity.y));draw();if(Math.abs(velocity.x)+Math.abs(velocity.y)>.03)frame=requestAnimationFrame(coast);};frame=requestAnimationFrame(coast);}
  stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',()=>{drag=null;cancel();stage.classList.remove('is-dragging');});stage.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',event=>{const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[event.key];if(delta){event.preventDefault();cancel();centerLon+=delta[0];centerLat=Math.max(-70,Math.min(70,centerLat+delta[1]));draw();}else if(event.key==='Home'){event.preventDefault();focusPlace(selected);}});
  new MutationObserver(()=>{if(!motionOn()){cancel();draw();}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});new ResizeObserver(size).observe(stage);window.addEventListener('resize',size);size();
})();
