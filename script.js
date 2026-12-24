'use strict';
const $ = (s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const mobileViewport=matchMedia('(max-width:760px)');
// The portfolio now always opens on the light notebook paper.
document.documentElement.dataset.theme='light';
try{localStorage.removeItem('mya-ink-theme')}catch{}
const themeColor=(name)=>getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const board=$('#board'), svg=$('#character'), canvas=$('#drawCanvas'), ctx=canvas.getContext('2d');
let mode='build', hair=0,mood=0,extra=0, strokes=[], current=null, drawId=null;
const options={
 hair:[['Long'],['Short'],['Ponytail']],
 mood:[['Happy'],['Surprise'],['Playful']],
 extra:[['None'],['Glasses','avatarGlasses'],['Headphones','avatarHeadphones'],['Ribbon','avatarRibbon']]
};
const avatarFrame=$('#portraitFrame'),originalPortrait=$('#originalPortrait'),avatarInk=$('#portraitInk');
// Each image cell is the same 341⅓ × 512. Accessories are anchored to the real
// eye positions of that hairstyle, not to a fixed canvas position.
const avatarAnchors=[
 {eyes:[183,177,256,185],ribbon:[120,101,-22]},
 {eyes:[174,199,246,207],ribbon:[111,124,-24]},
 {eyes:[173,199,244,207],ribbon:[103,103,-18]}
];
const frameWidth=1024/3,frameHeight=1536/3;
const preloadedSprites=new Image();preloadedSprites.src='assets/mya-character-states.png';
const featureAnimations=new Map();
let shuffleTimers=[];
const stopShuffle=()=>{shuffleTimers.forEach(clearTimeout);shuffleTimers=[]};
function animateOne(el,keyframes,settings,scope){
 if(!el||reduced||!el.animate)return;
 const anim=el.animate(keyframes,settings);
 if(!featureAnimations.has(scope))featureAnimations.set(scope,[]);
 featureAnimations.get(scope).push(anim);
 anim.onfinish=()=>{const list=featureAnimations.get(scope)||[];const i=list.indexOf(anim);if(i>=0)list.splice(i,1)};
}
function clearFeatureAnimation(feature){
 const list=featureAnimations.get(feature)||[];list.forEach(a=>a.cancel());featureAnimations.set(feature,[]);
}
function renderAvatar(){
 const useOriginal=hair===0&&mood===0;
 originalPortrait.style.display=useOriginal?'':'none';
 avatarFrame.style.display=useOriginal?'none':'';
 avatarFrame.setAttribute('viewBox',`${hair*frameWidth} ${mood*frameHeight} ${frameWidth} ${frameHeight}`);
 const a=avatarAnchors[hair],[x,y,x2,y2]=a.eyes,scale=Math.hypot(x2-x,y2-y)/100,angle=Math.atan2(y2-y,x2-x)*180/Math.PI;
 $('#accessoryPose').setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
 $('#ribbonPose').setAttribute('transform',`translate(${a.ribbon[0]} ${a.ribbon[1]}) rotate(${a.ribbon[2]}) scale(.56)`);
 options.extra.slice(1).forEach((v,i)=>{$('#'+v[1]).style.display=extra===i+1?'':'none'});
 svg.setAttribute('aria-label',`Mya Chel portrait: ${options.hair[hair][0]} hair, ${options.mood[mood][0]} expression, ${options.extra[extra][0]==='None'?'no accessories':options.extra[extra][0]}`);
}
function animateFeature(feature,index){
 if(reduced)return;
 const duration=feature==='hair'?540:feature==='mood'?440:620;
 const ease='cubic-bezier(.23,.85,.25,1.1)';
 if(feature==='hair'||feature==='mood'){
  clearFeatureAnimation('portrait');
  // Same face and same scale throughout; only a tiny ink reveal and elastic motion.
  animateOne(avatarInk,feature==='hair'?
   [{opacity:.38,transform:'translateY(-5px) scale(.985)'},{opacity:1,transform:'translateY(2px) scale(1.012)',offset:.62},{opacity:1,transform:'none'}]:
   [{opacity:.48,transform:'scale(.985)'},{opacity:1,transform:'scale(1.012)',offset:.60},{opacity:1,transform:'none'}],
   {duration,easing:ease},'portrait');
 }else if(index){
  const obj=$('#'+options.extra[index][1]+' .accessory-motion');
  animateOne(obj,[{transform:'translateY(-34px) scale(.83)',opacity:0},{transform:'translateY(3px) scale(1.04)',opacity:1,offset:.64},{transform:'none',opacity:1}],{duration,easing:ease},feature);
 }
 clearFeatureAnimation('motion');
 animateOne($('#portraitMotion'),[{opacity:0},{opacity:.9,offset:.23},{opacity:.8,offset:.58},{opacity:0}],{duration:760,easing:'ease-out'},'motion');
 const choice=$('[data-feature="'+feature+'"][data-choice="'+index+'"]');
 animateOne(choice,[{transform:'scale(.96)'},{transform:'scale(1.04)',offset:.55},{transform:'none'}],{duration:350,easing:ease},feature);
}
function updateFeature(feature,index,motion=false){
 const oldIndex={hair,mood,extra}[feature],list=options[feature];
 clearFeatureAnimation(feature);
 if(feature==='extra'&&oldIndex!==0&&index===0&&motion&&!reduced){
  const outgoing=$('#'+list[oldIndex][1]);
  const ghost=outgoing.cloneNode(true);ghost.removeAttribute('id');ghost.classList.add('departing-extra');ghost.setAttribute('aria-hidden','true');outgoing.parentNode.insertBefore(ghost,outgoing);
  const anim=ghost.animate([{transform:'none',opacity:1},{transform:'translate(9px,-16px) scale(.5)',opacity:0}],{duration:340,easing:'ease-in'});
  anim.finished.then(()=>ghost.remove()).catch(()=>ghost.remove());
 }
 if(feature==='hair')hair=index;if(feature==='mood')mood=index;if(feature==='extra')extra=index;
 renderAvatar();
 $$('[data-feature="'+feature+'"]').forEach(b=>{const active=Number(b.dataset.choice)===index;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});
 if(motion){animateFeature(feature,index);$('#featureStatus').textContent=feature.charAt(0).toUpperCase()+feature.slice(1)+': '+list[index][0];}
}
renderAvatar();
let wardrobeDrag=null, suppressWardrobeClick=null, suppressClickUntil=0;
function svgPoint(clientX,clientY){
 const m=svg.getScreenCTM();if(!m)return null;
 return new DOMPoint(clientX,clientY).matrixTransform(m.inverse());
}
function dropIsOnCharacter(x,y){
 const p=svgPoint(x,y);if(!p)return false;
 // Permit a drop anywhere on the illustrated person, then snap to the right feature.
 return p.x>=14&&p.x<=330&&p.y>=9&&p.y<=505;
}
function dropTarget(feature,index){
 const m=svg.getScreenCTM();if(!m)return null;
 const a=avatarAnchors[hair],pt=feature==='hair'?[174,82]:feature==='mood'?[205,a.eyes[1]+28]:index===3?a.ribbon.slice(0,2):[a.eyes[0]+35,a.eyes[1]];
 return new DOMPoint(...pt).matrixTransform(m);
}
function applyChoice(b){if(mode!=='build')setMode('build');stopShuffle();updateFeature(b.dataset.feature,Number(b.dataset.choice),true)}
function moveGhost(d,x,y){
 d.x=x;d.y=y;
 const over=dropIsOnCharacter(x,y);
 d.over=over;d.ghost.classList.toggle('over-target',over);
 svg.classList.toggle('wardrobe-over',over);
 d.ghost.style.transform='translate3d('+(x-38)+'px,'+(y-38)+'px,0) rotate('+ (over?0:-7) +'deg) scale('+(over?1.13:1)+')';
}
function finishWardrobeDrag(e,accept){
 const d=wardrobeDrag;if(!d||e.pointerId!==d.id)return;
 wardrobeDrag=null;
 d.b.classList.remove('is-grabbed');svg.classList.remove('wardrobe-dragging','wardrobe-over');document.body.classList.remove('sticker-grab');
 if(!d.ghost)return;
 suppressWardrobeClick=d.b;suppressClickUntil=performance.now()+500;
 const over=accept&&dropIsOnCharacter(e.clientX,e.clientY);
 if(over){
  const feature=d.b.dataset.feature,index=Number(d.b.dataset.choice),target=dropTarget(feature,index);
  applyChoice(d.b);
  if(!reduced&&target){
   const from=d.ghost.style.transform,to='translate3d('+(target.x-38)+'px,'+(target.y-38)+'px,0) rotate(0) scale(.24)';
   const animation=d.ghost.animate([{transform:from,opacity:1},{transform:to,opacity:0}],{duration:240,easing:'cubic-bezier(.2,.8,.25,1)'});
   animation.finished.then(()=>d.ghost.remove()).catch(()=>d.ghost.remove());
  }else d.ghost.remove();
 }else if(!reduced){
  const r=d.b.getBoundingClientRect();const end='translate3d('+(r.left+r.width/2-38)+'px,'+(r.top+r.height/2-38)+'px,0) rotate(0) scale(.62)';
  const a=d.ghost.animate([{transform:d.ghost.style.transform,opacity:1},{transform:end,opacity:0}],{duration:235,easing:'ease-out'});
  a.finished.then(()=>d.ghost.remove()).catch(()=>d.ghost.remove());
 }else d.ghost.remove();
}
$$('.wardrobe-choice').forEach(b=>{
 b.addEventListener('pointerdown',e=>{
  if(mobileViewport.matches||mode!=='build'||(e.button!==0&&e.pointerType==='mouse')||wardrobeDrag)return;
  wardrobeDrag={b,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,ghost:null,over:false};
  b.setPointerCapture(e.pointerId);
 });
 b.addEventListener('pointermove',e=>{
  const d=wardrobeDrag;if(!d||d.id!==e.pointerId)return;
  if(!d.ghost&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>7){
   const ghost=document.createElement('div');ghost.className='wardrobe-ghost';ghost.setAttribute('aria-hidden','true');
   ghost.append(b.querySelector('svg').cloneNode(true));document.body.append(ghost);
   d.ghost=ghost;b.classList.add('is-grabbed');svg.classList.add('wardrobe-dragging');document.body.classList.add('sticker-grab');
  }
  if(d.ghost){e.preventDefault();moveGhost(d,e.clientX,e.clientY)}
 },{passive:false});
 b.addEventListener('pointerup',e=>finishWardrobeDrag(e,true));
 b.addEventListener('pointercancel',e=>finishWardrobeDrag(e,false));
 b.addEventListener('lostpointercapture',e=>finishWardrobeDrag(e,false));
 b.addEventListener('click',e=>{
  if(e.detail&&suppressWardrobeClick===b&&performance.now()<suppressClickUntil){suppressWardrobeClick=null;return}
  applyChoice(b);
 });
 b.addEventListener('dragstart',e=>e.preventDefault());
});
function shuffleCharacter(trigger){
 if(mode!=='build')setMode('build');stopShuffle();clearFeatureAnimation('shuffle');
 if(!reduced)animateOne(trigger.querySelector('.shuffle-glyph'),[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'},'shuffle');
 Object.entries(options).forEach(([f,v],i)=>{
  const apply=()=>{const previous={hair,mood,extra}[f];updateFeature(f,(previous+1+Math.floor(Math.random()*(v.length-1)))%v.length,true)};
  if(reduced)apply();else shuffleTimers.push(setTimeout(apply,120*i));
 });
}
$('#shuffle').addEventListener('click',e=>shuffleCharacter(e.currentTarget));
$('#mobileShuffle').addEventListener('click',e=>shuffleCharacter(e.currentTarget));
function mobileOptions(open){
 $('.studio').classList.toggle('mobile-wardrobe-open',open);
 $('#mobileCustomize').setAttribute('aria-expanded',String(open));
 $('#mobileCustomize span').textContent=open?'Hide options':'Customize';
 requestAnimationFrame(makeThread);
}
$('#mobileCustomize').addEventListener('click',()=>{const open=!$('.studio').classList.contains('mobile-wardrobe-open');setMode('build');mobileOptions(open)});

mobileViewport.addEventListener('change',e=>{if(e.matches&&mode==='draw'){setMode('build');setBlank(false)}requestAnimationFrame(makeThread)});
$$('.mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
function setMode(next){
 stopShuffle();mode=next;if(next==='build')setBlank(false);
 $$('.mode').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode))});
 board.classList.toggle('draw-mode',mode==='draw');canvas.classList.toggle('enabled',mode==='draw');$('#buildTools').hidden=mode!=='build';$('#drawTools').hidden=mode!=='draw';

}
function resizeDraw(){
 const box=board.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(box.width*ratio);canvas.height=Math.round(box.height*ratio);
 redraw();
}
function paintStroke(c,points,w,h){
 if(!points.length)return;
 c.lineWidth=Math.max(1.5,w/320);c.lineCap='round';c.lineJoin='round';c.strokeStyle=themeColor('--ink');c.fillStyle=themeColor('--ink');
 c.beginPath();c.moveTo(points[0].x*w,points[0].y*h);
 if(points.length===1){c.arc(points[0].x*w,points[0].y*h,c.lineWidth/2,0,Math.PI*2);c.fill();return}
 for(let i=1;i<points.length;i++){
 const a=points[i-1],b=points[i];
 c.quadraticCurveTo(a.x*w,a.y*h,(a.x+b.x)*w/2,(a.y+b.y)*h/2)
 }
 const last=points.at(-1);c.lineTo(last.x*w,last.y*h);c.stroke();
}
function redraw(){
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);for(const s of strokes)paintStroke(ctx,s,w,h);if(current)paintStroke(ctx,current,w,h);
 $('#undo').disabled=!strokes.length;$('#clear').disabled=!strokes.length;
}
function pointerPoint(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
canvas.addEventListener('pointerdown',e=>{if(mode!=='draw'||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();drawId=e.pointerId;canvas.setPointerCapture(e.pointerId);current=[pointerPoint(e)];redraw()});
canvas.addEventListener('pointermove',e=>{if(drawId!==e.pointerId||!current)return;e.preventDefault();const events=e.getCoalescedEvents?.()||[e];for(const ev of events)current.push(pointerPoint(ev));redraw()});
function finishDraw(e){if(drawId!==e.pointerId||!current)return;strokes.push(current);current=null;drawId=null;redraw()}
canvas.addEventListener('pointerup',finishDraw);canvas.addEventListener('pointercancel',finishDraw);canvas.addEventListener('lostpointercapture',finishDraw);
$('#undo').addEventListener('click',()=>{strokes.pop();redraw()});
$('#clear').addEventListener('click',()=>{strokes=[];current=null;redraw()});
const assetData=new Map();
async function assetAsData(url){
 if(!assetData.has(url))assetData.set(url,(async()=>{
  const response=await fetch(url);if(!response.ok)throw Error('Art could not be loaded');
  const blob=await response.blob();return new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=reject;fr.readAsDataURL(blob)});
 })());
 return assetData.get(url);
}
$('#save').addEventListener('click',async()=>{
 const w=canvas.width,h=canvas.height,b=board.getBoundingClientRect(),out=document.createElement('canvas');out.width=w;out.height=h;const x=out.getContext('2d');x.fillStyle=themeColor('--page');x.fillRect(0,0,w,h);
 try{
 if(!board.classList.contains('blank')){
 for(const original of [$('.hero-scene'),svg]){
 const r=original.getBoundingClientRect(),copy=original.cloneNode(true);
 copy.querySelectorAll('.departing-extra,#wardrobeDropGuide,#portraitMotion').forEach(el=>el.remove());
 copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width',r.width);copy.setAttribute('height',r.height);
 copy.style.cssText='color:'+themeColor('--muted')+';';
 for(const name of ['--line','--page','--soft','--muted','--sketch-muted','--ink','--avatar-accent'])copy.style.setProperty(name,themeColor(name));
 copy.querySelectorAll('.hero-ink').forEach(el=>{el.removeAttribute('pathLength');el.style.strokeDasharray='none';el.style.strokeDashoffset='0'});
 if(original===svg){
  const unused=copy.querySelector(hair===0&&mood===0?'#portraitFrame':'#originalPortrait');unused?.remove();
  for(const art of copy.querySelectorAll('image'))art.setAttribute('href',await assetAsData(art.getAttribute('href')));
  const dark=document.documentElement.dataset.theme==='dark';
  x.save();x.globalCompositeOperation=dark?'screen':'multiply';if(dark)x.filter='invert(1)';
 }
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
 await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{x.drawImage(image,(r.left-b.left)*w/b.width,(r.top-b.top)*h/b.height,r.width*w/b.width,r.height*h/b.height);URL.revokeObjectURL(url);resolve()};image.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Sketch could not be rendered'))};image.src=url});
 if(original===svg)x.restore();
 }
 }
 x.drawImage(canvas,0,0,w,h);out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='my-little-ink-sketch.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png');
 }catch(e){$('#paperStatus').textContent='Unable to save the sketch. Please try again.';console.warn(e)}
});
if('ResizeObserver'in window)new ResizeObserver(resizeDraw).observe(board);else window.addEventListener('resize',resizeDraw);resizeDraw();window.__myaSketchReady=true;

const projects={
 datastore:{title:'DataStore',category:'Product design · SENSYN ROBOTICS',description:'A product-wide UI update for a live inspection platform used to organize drone-captured media and maintenance workflows.',role:'Product UI/UX design · Figma · PM and engineering collaboration',details:[['Challenge','The product predated its design system. UI and Figma layouts varied between screens, and the workflow was not mapped. Ongoing feature enhancements and new pages were also needed to address evolving stakeholder requirements.'],['My contribution','Reviewed the inherited product and handoff, updated existing Figma screens, and created missing components and variants. Designed new features, pages, and user workflows based on stakeholder requirements while improving existing functionality.'],['Key decision','Adopt shared patterns across existing screens while designing photo-marking features in parallel. Balance design system adoption with ongoing feature development to maintain consistency.'],['Delivery','Delivered updated UI and workflow designs, new feature designs, page layouts, and reusable Figma components, with scope discussions, design reviews and staging checks. The product remained ongoing.']],sketches:[['inspection','Inspection workspace','Conceptual interface showing consistent media organization, status filters and a marking tool. All records are fictional.'],['inspection-flow','Review flow','High-level illustration of the review task and where shared patterns support the workflow.']]},
 systems:{title:'SENSYN Design System',category:'Design engineering · SENSYN ROBOTICS',description:'Branded Vue and TypeScript components, built on Vuetify and documented in Storybook.',role:'Component research, implementation, guidance and maintenance · Vue 3 · Vuetify · TypeScript · SCSS',details:[['Challenge','Build reusable components on Vuetify that fit product needs and the company brand.'],['My contribution','Researched patterns across design systems, wrote usage guidance, reviewed the design lead’s Figma components, and implemented most Vuetify-category components.'],['Key decision','Evaluated the technical feasibility of approved Figma components, researching Vuetify APIs and custom CSS classes to determine suitable implementation approaches. For example, used the tooltip contentClass hook to implement reusable CSS arrows for top, bottom, left and right placements.'],['Delivered','Customized and extended Vuetify components across the library to align with Figma specifications, reducing repetitive CSS adjustments and helping engineers build interfaces more efficiently. The tooltip extension was released and used in products, including global navigation. I investigated component issues and worked with engineers on fixes; custom SENSYN components and global navigation were built by developers.']],sketches:[['components','Component library','Conceptual examples of component hierarchy, states and spacing. These are not the production components or brand specifications.'],['tooltip-demo','Directional tooltip demo','An interactive, original demonstration of the four-placement extension concept, not the company’s released code.'],['component-handoff','Design-to-code collaboration','Illustrates team research and review, the design lead’s ownership of Figma, and my implementation and maintenance role.']],links:[['View Storybook','https://sensyn-robotics.github.io/sensyn-design-system-vue-3/?path=/docs/vuetify-tooltip--docs']]},
 ar:{title:'Daiwa House AR',category:'Product design · Client project',description:'An iPad AR measurement app for building geometry, floor plans and door and window mapping.',role:'Research, PM workshops, user story mapping, flows, mockups and design review',details:[['Challenge','Design an intuitive building measurement experience with context-appropriate tools and controls. AR automatic point detection could fail; users needed a way to continue measuring without restarting.'],['My contribution','Researched AR apps and Apple guidance, mapped stories with the PM, and designed camera, measurement and result states with engineers. Explored real-world scenarios with the PM to define required functions, capture buttons, zoom controls, measurement tools, and when each feature should appear.'],['Key decision','Determine which tools and controls should appear at each stage of the measurement workflow based on usage scenarios. For example, keep existing measurement points when changing between automatic and manual placement, after explicit confirmation. Clarify available controls for each mode.'],['Project status','The work was still in progress when I left the company. Final product outcomes are unknown.']],sketches:[['ar-states','Automatic and manual measurement','Illustrative screen states demonstrating the same three fictional points before and after a mode change.'],['ar-flow','Mode-switch confirmation','A simplified explanation of how confirmation preserves progress. Does not reproduce the original product flow.']]},
 robot:{title:'Robot Platform',category:'Product design · SENSYN ROBOTICS',description:'A hotel robot operations interface focused on location, status and cleaning commands.',role:'Product UI/UX design, prototyping and engineering collaboration',details:[['Challenge','Hotel staff needed to understand robot location and status before issuing commands, within a limited budget and short timeline.'],['My contribution','Designed operational views and command flows; worked with engineers to prioritize sprints and releases.'],['Key decision','Organize the task around floor location, current robot state (running, standby, error or battery), then cleaning area and action.'],['Design output','I created Figma views and a prototype covering operational states and command flows. No measured operational outcomes are claimed.']],sketches:[['robot-dashboard','Operational workspace','A conceptual interface for choosing a robot, checking status, selecting a floor and reviewing a cleaning command. All records and locations are fictional.'],['robot-flow','Operator decision path','A high-level illustration of the design priority: location, status, then action.']]},
 web:{title:'Corporate & product web',category:'Web design · Front-end delivery',description:'Bringing corporate website, recruitment and service-launch delivery in-house at SENSYN ROBOTICS.',role:'Web design and development · Figma · HTML/CSS/JavaScript · HubSpot',details:[['Starting point','The company had previously relied mainly on external services for new websites.'],['My contribution','Designed and developed new service-launch landing pages and website pages from initial Figma design through implementation and release. Maintained corporate and recruitment sites and handled monthly news publishing.'],['Delivery','Designed responsive layouts, implemented and tested pages using HTML, CSS and JavaScript, and published through HubSpot while supporting ongoing updates.'],['Design output','Responsive corporate, recruitment and service-launch pages, with public website links below.']],sketches:[['responsive','Responsive service website','Original conceptual desktop and mobile wireframes using fictional service copy; not a reproduction of any company website.'],['web-flow','Web delivery workflow','Illustrates the design-to-publishing lifecycle and ongoing content maintenance.']],links:[['SENSYN Academy','https://academy.sensyn-robotics.com/'],['Rakuraku Drone','https://www.sensyn-robotics.com/service/rakurakudrone/'],['GEMBA Connect','https://gembaconnect.sensyn-robotics.com/'],['Document RPA','https://shoruira.sensyn-robotics.com/preregistration/']]}
};
const dlg=$('#caseDialog'), projectButtons=$$('.project');
let selectedProject=0;
const sketchDlg=$('#sketchDialog');
$('#closeSketchDialog').addEventListener('click',()=>sketchDlg.close());
function openSketch(key,name){
 $('#sketchDialogTitle').textContent=name;
 $('#sketchDialogBody').innerHTML=caseSketches[key]();
 sketchDlg.showModal();
}
function createTooltipDemo(){
 const wrap=document.createElement('div');wrap.className='tooltip-demo';
 const stage=document.createElement('div');stage.className='tooltip-stage';
 stage.innerHTML='<span class="tooltip-stage-label">Illustrative component behavior</span><div class="tooltip-anchor" data-placement="top"><button type="button" class="tooltip-trigger" aria-label="Example tooltip trigger">i</button><span class="sample-tooltip" role="tooltip">Example guidance</span></div>';
 const controls=document.createElement('div');controls.className='tooltip-placements';controls.setAttribute('aria-label','Tooltip placement');
 for(const p of ['top','right','bottom','left']){
  const button=document.createElement('button');button.type='button';button.textContent=p[0].toUpperCase()+p.slice(1);button.setAttribute('aria-pressed',String(p==='top'));
  button.addEventListener('click',()=>{stage.querySelector('.tooltip-anchor').dataset.placement=p;controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))});
  controls.append(button);
 }
 const code=document.createElement('p');code.className='tooltip-code';code.textContent='A reusable placement pattern using a custom class.';
 wrap.append(stage,controls,code);return wrap;
}
function renderProject(index, opening=false){
 selectedProject=(index+projectButtons.length)%projectButtons.length;
 const b=projectButtons[selectedProject], p=projects[b.dataset.project], art=b.querySelector('.project-art').cloneNode(true);
 art.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 const root=$('#caseContent');root.replaceChildren();
 const intro=document.createElement('div');intro.className='case-intro';
 const label=document.createElement('p');label.className='case-category';label.textContent=p.category;
 const title=document.createElement('h2');title.textContent=p.title;
 const desc=document.createElement('p');desc.textContent=p.description;const mini=document.createElement('div');mini.className='case-cover-mini';mini.setAttribute('aria-hidden','true');mini.append(art);intro.append(label,title,desc,mini);
 const visual=document.createElement('div');visual.className='case-visual case-primary';
 const content=document.createElement('div');content.className='case-details';
 const role=document.createElement('div');role.innerHTML='<h3>My role</h3>';const rp=document.createElement('p');rp.textContent=p.role;role.append(rp);content.append(role);
 for(const [name,copy] of p.details){const block=document.createElement('div');const h=document.createElement('h3');h.textContent=name;const text=document.createElement('p');text.textContent=copy;block.append(h,text);content.append(block)}
 if(p.links){const block=document.createElement('div');block.className='case-links';for(const [name,url] of p.links){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=name;block.append(a)}content.append(block)}
 const supporting=document.createElement('section');supporting.className='case-evidence';
 const heading=document.createElement('h3');heading.textContent='Design decisions';supporting.append(heading);
 const gallery=document.createElement('div');gallery.className='evidence-gallery sketch-gallery';
 for(const [i,[key,name,caption]] of p.sketches.entries()){
  const f=document.createElement('figure'), cap=document.createElement('figcaption'), title=document.createElement('strong'), text=document.createElement('span');
  if(key==='tooltip-demo'){f.append(createTooltipDemo())}
  else {
   const frame=document.createElement('div');frame.className='case-sketch-frame';
   frame.innerHTML=caseSketches[key]();
   const expand=document.createElement('button');expand.className='expand-sketch';expand.type='button';expand.setAttribute('aria-label','Enlarge '+name);expand.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5"/></svg>';expand.addEventListener('click',()=>openSketch(key,name));frame.append(expand);
   f.append(frame);
  }
  title.textContent=name;text.textContent=caption;cap.append(title,text);f.append(cap);if(i===0)visual.append(f);else gallery.append(f);
 }
 supporting.append(gallery);
 const disclaimer=document.createElement('p');disclaimer.className='case-confidentiality';disclaimer.textContent='Privacy note: These are original conceptual illustrations, not production screenshots or exact recreations. Example records, layouts and labels are fictional or generalized to explain my design approach.';
 root.append(intro,visual,content,supporting,disclaimer);
 $('#projectCount').textContent=(selectedProject+1)+' / '+projectButtons.length;
 if(opening){dlg.showModal();document.body.style.overflow='hidden'}
 dlg.scrollTo({top:0,behavior:'instant'});
}
projectButtons.forEach((b,i)=>b.addEventListener('click',()=>renderProject(i,true)));
$('#prevProject').addEventListener('click',()=>renderProject(selectedProject-1));
$('#nextProject').addEventListener('click',()=>renderProject(selectedProject+1));
$('#closeDialog').addEventListener('click',()=>dlg.close());
$('#dialogBrand').addEventListener('click',e=>{e.preventDefault();dlg.close()});
dlg.addEventListener('close',()=>document.body.style.overflow='');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=v=>v*v*(3-2*v);
const processLayout=$('#processLayout'), processConnector=$('#processConnector'), processPath=$('#processPath'), processInk=$('#processInk'), processPen=$('#processPen'), processStages=$$('.process-stage');
let processLen=0,processValue=0,processTarget=0,processChoice=-1,manualProcess=null,processStops=[.18,.5,.83];
function makeProcessPath(){
 const rect=processLayout.getBoundingClientRect(),w=processLayout.clientWidth,h=processLayout.clientHeight;
 if(!w||!h)return;
 processConnector.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const nodes=processStages.map(el=>{const r=el.querySelector('.stage-anchor').getBoundingClientRect();return [r.left-rect.left+r.width/2,r.top-rect.top+r.height/2]});
 const [a,b,c]=nodes;
 let d;
 if(mobileViewport.matches){
  d=`M ${a[0]+7} 0 C ${a[0]-8} ${a[1]*.43} ${a[0]+2} ${a[1]-24} ${a[0]} ${a[1]} S ${b[0]+7} ${b[1]-31} ${b[0]} ${b[1]} S ${c[0]-6} ${c[1]-20} ${c[0]} ${c[1]} Q ${c[0]+6} ${h-20} ${c[0]+29} ${h}`;
 }else{
  d=`M 0 ${a[1]-18} C ${a[0]*.48} ${a[1]-39} ${a[0]*.62} ${a[1]+8} ${a[0]} ${a[1]} S ${b[0]-47} ${b[1]-34} ${b[0]} ${b[1]} S ${c[0]-48} ${c[1]+25} ${c[0]} ${c[1]} Q ${c[0]+68} ${c[1]-30} ${w} ${c[1]-15}`;
 }
 processPath.setAttribute('d',d);processInk.setAttribute('d',d);processLen=processPath.getTotalLength();
 processInk.style.strokeDasharray=String(processLen);
 // Locate the actual anchor positions along the generated line (works with stacked phone layout too).
 processStops=nodes.map(([x,y])=>{let best=Infinity,bestT=0;for(let i=0;i<=180;i++){const t=i/180,p=processPath.getPointAtLength(processLen*t),distance=(p.x-x)**2+(p.y-y)**2;if(distance<best){best=distance;bestT=t}}return bestT});
}
function selectProcess(index){
 if(processChoice===index)return;
 processChoice=index;
 processStages.forEach((b,j)=>{const active=j===index;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
}
function drawProcess(p){
 if(!processLen)return;
 processInk.style.strokeDashoffset=String((1-p)*processLen);
 const pos=processPath.getPointAtLength(processLen*p),next=processPath.getPointAtLength(Math.min(processLen,processLen*p+2));
 const angle=Math.atan2(next.y-pos.y,next.x-pos.x)*180/Math.PI;
 processPen.setAttribute('transform',`translate(${pos.x} ${pos.y}) rotate(${angle*.25})`);
 processPen.style.opacity=(!reduced&&!mobileViewport.matches&&p>.015&&p<.985)?'1':'0';
 let nearest=-1;
 if(p>.015)nearest=processStops.reduce((n,t,i)=>Math.abs(t-p)<Math.abs(processStops[n]-p)?i:n,0);
 selectProcess(nearest);
 processStages.forEach((el,i)=>{
  const q=reduced?1:clamp((p-(processStops[i]-.20))/.23);
  el.style.setProperty('--stage-progress',ease(q).toFixed(3));
  el.classList.toggle('drawn',q>.98);
 });
}
processStages.forEach((b,i)=>b.addEventListener('click',()=>{
 if(reduced){selectProcess(i);return}
 manualProcess={y:window.scrollY,value:clamp(processStops[i]+.055)};scheduleScroll();
}));
$$('[data-trace]').forEach(p=>p.setAttribute('pathLength','1'));

const thread=$('#thread'), threadGhost=$('#threadGhost'),threadInk=$('#threadInk'),threadTip=$('#threadTip'),main=$('#page'),plane=$('#plane'),route=$('.route'),journeyArt=$('.journey-art'),landmarks=$$('.landmark'),routeLen=route.getTotalLength();
let threadLength=0,threadSamples=[],threadValue=0,scrollYFiltered=window.scrollY,scrollFrame=0,lastTick=0,planeValue=0;
function makeThread(){
 const w=main.clientWidth,h=main.scrollHeight;thread.setAttribute('width',w);thread.setAttribute('height',h);thread.setAttribute('viewBox','0 0 '+w+' '+h);
 const r=main.getBoundingClientRect(),local=id=>{const b=$(id).getBoundingClientRect();return {top:b.top-r.top,bottom:b.bottom-r.top,height:b.height}};
 const a=local('#about'),work=local('#work'),process=local('#process'),journey=local('#journey'),contact=local('#contact'),hero=local('#top');
 const narrow=w<=760,left=narrow?10:Math.max(18,(w-1240)/2+15),right=w-left,x1=narrow?w-10:Math.min(w-24,w*.88);
 const d=narrow?`M ${w*.7} ${hero.bottom-18} Q ${right+4} ${hero.bottom+5} ${right} ${a.top+42} C ${right+3} ${a.top+150},${right-6} ${a.bottom-110},${right} ${a.bottom-28} Q ${right-5} ${a.bottom-8} ${w*.55} ${a.bottom-12} T ${left} ${work.top+17} C ${left-6} ${work.top+200},${left+7} ${work.bottom-120},${left} ${work.bottom-35} Q ${left} ${work.bottom-7} ${w*.48} ${work.bottom-14} T ${right} ${process.top+22} C ${right+8} ${process.top+100},${right-7} ${process.bottom-120},${right} ${process.bottom-29} Q ${right} ${process.bottom-8} ${w*.48} ${process.bottom-10} T ${left} ${journey.top+25} C ${left-4} ${journey.top+150},${left+3} ${journey.bottom-100},${left} ${journey.bottom-25} Q ${left+2} ${journey.bottom-8} ${w*.46} ${journey.bottom-10} T ${right} ${contact.top+24} Q ${right+5} ${contact.bottom-36} ${w*.72} ${contact.bottom-20}`:`M ${w*.62} ${hero.bottom-25} C ${w*.83} ${hero.bottom-30},${right} ${hero.bottom+5},${right} ${a.top+46} C ${right+4} ${a.top+110},${left} ${a.top+7},${left} ${a.top+130} C ${left-22} ${a.top+220},${left+12} ${a.bottom-65},${left+6} ${a.bottom-38} Q ${w*.25} ${a.bottom+4},${w*.61} ${work.top+2} T ${right} ${work.top+53} C ${right+18} ${work.top+205},${right-2} ${work.bottom-125},${right} ${work.bottom-75} Q ${right-5} ${work.bottom-8},${w*.55} ${work.bottom-10} T ${left} ${process.top+64} C ${left-16} ${process.top+200},${left-12} ${process.bottom-45},${left+56} ${process.bottom-30} S ${w*.84} ${journey.top+18},${x1} ${journey.top+70} Q ${right+48} ${journey.top+185},${right} ${journey.bottom-35} C ${right-10} ${journey.bottom+34},${left} ${contact.top-10},${left} ${contact.top+103} Q ${left-10} ${contact.bottom-41},${w*.51} ${contact.bottom-21} T ${w*.78} ${contact.bottom-4}`;
 threadGhost.setAttribute('d',d);threadInk.setAttribute('d',d);threadLength=threadInk.getTotalLength();threadInk.style.strokeDasharray=String(threadLength);
 // Map vertical page position to path length, keeping the ink tip around the viewport rather than pre-drawing distant sections.
 threadSamples=[];let maxY=-Infinity;for(let i=0;i<=500;i++){const p=threadInk.getPointAtLength(threadLength*i/500);maxY=Math.max(maxY,p.y);threadSamples.push(maxY)}
 makeProcessPath();scheduleScroll()
}
function threadPosition(y){if(!threadSamples.length||y<=threadSamples[0])return 0;if(y>=threadSamples.at(-1))return 1;let lo=0,hi=threadSamples.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(threadSamples[mid]<y)lo=mid;else hi=mid}const a=threadSamples[lo],b=threadSamples[hi];return (lo+(b>a?(y-a)/(b-a):0))/(threadSamples.length-1)}
function scrollUpdate(now){
 scrollFrame=0;
 const dt=lastTick?Math.min(48,now-lastTick):16.7;lastTick=now;
 const alpha=reduced?1:1-Math.exp(-dt/105),actual=window.scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 if(Math.abs(scrollYFiltered-actual)<.3)scrollYFiltered=actual;else scrollYFiltered+=(actual-scrollYFiltered)*alpha;
 const delta=actual-scrollYFiltered, viewportY=el=>{const r=el.getBoundingClientRect();return {top:r.top+delta,bottom:r.bottom+delta,height:r.height}},pct=clamp(scrollYFiltered/max);
 $('.progress').style.width=pct*100+'%';
 const mainTop=main.getBoundingClientRect().top+actual;
 const targetThread=reduced?1:actual>=max-2?1:threadPosition(scrollYFiltered+innerHeight*.80-mainTop);
 threadValue+= (targetThread-threadValue)*(reduced?1:Math.min(1,alpha*1.25));if(Math.abs(targetThread-threadValue)<.0012)threadValue=targetThread;
 threadInk.style.strokeDashoffset=String(threadLength*(1-threadValue));
 const tip=threadInk.getPointAtLength(threadLength*threadValue);threadTip.setAttribute('cx',tip.x);threadTip.setAttribute('cy',tip.y);threadTip.style.opacity=!reduced&&threadValue>.002&&threadValue<.999?'1':'0';
 let targetPlane=0;
 // Start flying only when the architecture is in view; the heading never starts the flight.
 if(!mobileViewport.matches&&route&&plane){
  const j=viewportY(journeyArt),start=Math.max(innerHeight*.34,Math.min(innerHeight*.60,innerHeight-j.height-58)),finish=Math.max(64,innerHeight*.14);
  const raw=reduced?1:clamp((start-j.top)/Math.max(100,start-finish));
  targetPlane=ease(raw);planeValue+=(targetPlane-planeValue)*(reduced?1:Math.min(1,alpha*1.15));if(Math.abs(targetPlane-planeValue)<.001)planeValue=targetPlane;
  const p=route.getPointAtLength(routeLen*planeValue),n=route.getPointAtLength(Math.min(routeLen,routeLen*planeValue+2)),angle=Math.atan2(n.y-p.y,n.x-p.x)*180/Math.PI;
  plane.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`);
  plane.style.opacity=raw>.005&&planeValue<.998||reduced?'1':'0';
  const land=ease(clamp((innerHeight*.97-j.top)/Math.max(80,innerHeight*.97-start)));
  landmarks.forEach((g,i)=>{const value=reduced?1:clamp((land-i*.07)/(1-i*.07));g.querySelectorAll('path').forEach(path=>{path.style.strokeDashoffset=String(1-value)})});
 }else{planeValue=0}
 if(manualProcess&&Math.abs(actual-manualProcess.y)>18)manualProcess=null;
 const pr=viewportY(processLayout),scrollProcess=clamp((innerHeight*.82-pr.top)/Math.max(innerHeight*.68,pr.height*.88));
 processTarget=reduced?1:manualProcess?manualProcess.value:ease(scrollProcess);
 processValue+=(processTarget-processValue)*(reduced?1:Math.min(1,alpha*1.3));if(Math.abs(processTarget-processValue)<.001)processValue=processTarget;drawProcess(processValue);
 if(!reduced){
  const hr=viewportY($('#top'));$('.hero-scene').style.setProperty('--scene-y',Math.max(-55,Math.min(70,-hr.top*.11))+'px');
  for(const el of $$('.about-art,.contact-illustration')){const r=viewportY(el);el.style.setProperty('--art-y',Math.max(-19,Math.min(19,(innerHeight*.5-(r.top+r.height*.5))*.045))+'px')}
  for(const el of $$('.project')){const r=viewportY(el);el.style.setProperty('--project-y',Math.max(-12,Math.min(12,(innerHeight*.5-(r.top+r.height*.5))*.028))+'px')}
  const heroProgress=clamp(-hr.top/Math.max(1,hr.height));$('#top').style.setProperty('--hero-progress',heroProgress.toFixed(3));board.style.setProperty('--character-drift',Math.min(35,heroProgress*45)+'px');
  for(const art of $$('.about-art,.project-art,.contact-illustration')){const r=viewportY(art),p=ease(clamp((innerHeight-r.top)/(Math.min(innerHeight*.56,r.height+64))));art.style.setProperty('--ink-reveal',p.toFixed(3))}
 }
 $$('.header nav a').forEach(a=>{const s=$(a.getAttribute('href')).getBoundingClientRect();a.classList.toggle('active',s.top<innerHeight*.42&&s.bottom>innerHeight*.42)});
 const stillMoving=Math.abs(scrollYFiltered-actual)>.3||Math.abs(targetThread-threadValue)>.0012||Math.abs(processTarget-processValue)>.001||Math.abs(targetPlane-planeValue)>.001;
 if(stillMoving)scrollFrame=requestAnimationFrame(scrollUpdate);else lastTick=0;
}
function scheduleScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollUpdate)}
window.addEventListener('scroll',scheduleScroll,{passive:true});
if(!reduced)landmarks.forEach(g=>g.querySelectorAll('path').forEach(p=>{p.setAttribute('pathLength','1');p.style.strokeDasharray='1';p.style.strokeDashoffset='1'}));
window.addEventListener('resize',makeThread);window.addEventListener('load',makeThread);makeThread();

if('IntersectionObserver'in window&&!reduced){
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}})},{threshold:.045,rootMargin:'0px 0px -4% 0px'});
 $$('.about-copy,.about-art,.section-heading,.project,.process-layout,.journey-art,.journey-grid,.contact-inner').forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--reveal-delay',el.classList.contains('project')?((i%2)*100)+'ms':'0ms');observer.observe(el)});
}
const cursorCanvas=$('#cursorCanvas'),cursor=cursorCanvas.getContext('2d'), pen=$('#penCursor');
let trail=[], pointer={x:-100,y:-100}, trailFrame=null;
function sizeCursor(){const d=Math.min(devicePixelRatio||1,2);cursorCanvas.width=innerWidth*d;cursorCanvas.height=innerHeight*d;cursor.setTransform(d,0,0,d,0,0)}
function animateTrail(t){
 cursor.clearRect(0,0,innerWidth,innerHeight);trail=trail.filter(p=>t-p.time<560);
 for(let i=1;i<trail.length;i++){
 const a=trail[i-1],b=trail[i],age=(t-b.time)/560;if(Math.abs(b.x-a.x)>180||Math.abs(b.y-a.y)>180)continue;
 cursor.beginPath();cursor.moveTo(a.x,a.y);cursor.lineTo(b.x,b.y);cursor.strokeStyle=(document.documentElement.dataset.theme==='dark'?'rgba(241,233,219,':'rgba(217,131,39,')+Math.max(0,.37*(1-age))+')';cursor.lineWidth=.6+1.65*(1-age);cursor.lineCap='round';cursor.stroke()
 }
 if(trail.length){trailFrame=requestAnimationFrame(animateTrail)}else{trailFrame=null}
}
if(fine&&!reduced){
 sizeCursor();window.addEventListener('resize',sizeCursor);
 document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;pointer={x:e.clientX,y:e.clientY};pen.style.display='block';pen.style.left=e.clientX+'px';pen.style.top=e.clientY+'px';pen.classList.toggle('hot',!!e.target.closest('a,button'));const drawing=mode==='draw'&&board.contains(e.target);pen.classList.toggle('drawing',drawing);
 if(!drawing&&!e.target.closest('dialog')){trail.push({x:e.clientX,y:e.clientY,time:performance.now()});if(trail.length>85)trail.shift();if(!trailFrame)trailFrame=requestAnimationFrame(animateTrail)}
 const b=svg.getBoundingClientRect();const dx=Math.max(-3,Math.min(3,(e.clientX-(b.left+b.width*.5))/140));const dy=Math.max(-3,Math.min(3,(e.clientY-(b.top+b.height*.4))/150));board.style.setProperty('--avatar-x',dx+'px');board.style.setProperty('--avatar-y',dy+'px');
 },{passive:true});
 document.addEventListener('pointerleave',()=>{pen.style.display='none';board.style.setProperty('--avatar-x','0px');board.style.setProperty('--avatar-y','0px')});
}


const corner=$('#tearCorner'),tearBtn=$('#tearPaper'),status=$('#paperStatus'),blankBtn=$('#blank');
let throwing=false,tearGesture=null,suppressClick=false;
function setBlank(blank){board.classList.toggle('blank',blank);blankBtn.textContent=blank?'Restore sketch':'Blank page';blankBtn.title=blank?'Restore sketch':'Switch to blank sheet';blankBtn.setAttribute('aria-pressed',String(blank));}
blankBtn.addEventListener('click',()=>{const blank=!board.classList.contains('blank');setBlank(blank);status.textContent=blank?'A blank sheet, ready for your drawing.':'Sketch restored.'});
document.querySelector('[data-mode="build"]').addEventListener('click',()=>setBlank(false));
function tearAndToss(dx=120,dy=-70){
 if(throwing)return;stopShuffle();throwing=true;tearBtn.disabled=true;corner.disabled=true;
 const r=board.getBoundingClientRect(), snapshot=board.cloneNode(true);
 snapshot.querySelectorAll('.feature-effects,.departing-extra,#wardrobeDropGuide,#portraitMotion').forEach(el=>el.remove());
 snapshot.removeAttribute('id');snapshot.className='drawing-board paper-flight'+(board.classList.contains('blank')?' blank':'');snapshot.setAttribute('aria-hidden','true');snapshot.inert=true;
 const snapScene=snapshot.querySelector('.hero-scene'),snapCharacter=snapshot.querySelector('#character');
 const preserve=(source,target)=>{if(!source||!target)return;const q=source.getBoundingClientRect();target.style.cssText='position:absolute;left:'+(q.left-r.left)+'px;top:'+(q.top-r.top)+'px;width:'+q.width+'px;height:'+q.height+'px;z-index:2;padding:0;pointer-events:none;'+(board.classList.contains('blank')?'visibility:hidden;':'')};
 preserve($('.hero-scene'),snapScene);preserve($('.portrait-decor'),snapshot.querySelector('.portrait-decor'));preserve(svg,snapCharacter);
 if(snapScene)snapScene.style.zIndex='1';

 // Preserve SVG IDs for its internal references but namespace them to avoid duplicate IDs.
 snapshot.querySelectorAll('[id]').forEach(e=>{const id=e.id;e.id='flight-'+id;['fill','stroke','filter','mask','clip-path'].forEach(attr=>snapshot.querySelectorAll('['+attr+'="url(#'+id+')"]').forEach(x=>x.setAttribute(attr,'url(#flight-'+id+')')))});
 const copyCanvas=snapshot.querySelector('canvas');copyCanvas.width=canvas.width;copyCanvas.height=canvas.height;copyCanvas.getContext('2d').drawImage(canvas,0,0);
 snapshot.querySelector('.tear-corner')?.remove();
 const dir=dx<-20?-1:1, cx=r.left+r.width*.70,cy=r.top+r.height*.62;
 Object.assign(snapshot.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,transformOrigin:'70% 62%',animation:'none'});
 document.body.append(snapshot);
 const ball=document.createElement('div');ball.className='paper-ball';ball.setAttribute('aria-hidden','true');
 ball.innerHTML='<svg viewBox="0 0 100 100"><defs><linearGradient id="crumpleShade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf5"/><stop offset="1" stop-color="#c6bca4"/></linearGradient></defs><path d="M51 5 70 11 87 23 92 39 98 54 86 78 69 90 52 96 28 89 11 74 4 54 9 33 20 15 36 11Z" fill="url(#crumpleShade)" stroke="#aaa18e" stroke-width="1.4"/><path d="M20 15 36 11 45 29 20 39 9 33Z" fill="#f9f6ee"/><path d="M45 29 70 11 64 42 87 23 92 39 64 42Z" fill="#e4dfd1"/><path d="M20 39 45 29 51 54 29 67 9 54Z" fill="#fffef6"/><path d="M51 54 64 42 92 39 98 54 69 71Z" fill="#bab2a0"/><path d="M29 67 51 54 69 71 52 96 28 89Z" fill="#eae4d6"/><path d="M20 15 45 29 70 11M9 33 20 39 45 29 51 54 64 42 87 23M4 54 29 67 51 54 69 71 98 54M11 74 29 67 28 89M52 96 69 71 86 78M20 39 29 67" fill="none" stroke="#938a76" stroke-width="1.2" stroke-linejoin="round"/><path d="M34 19 43 26M73 48 81 47M34 73 43 80" stroke="#d98327" stroke-width="1.8" stroke-linecap="round"/></svg>';
 ball.style.left=(cx-55)+'px';ball.style.top=(cy-55)+'px';
 ball.style.setProperty('--ball-x1',dir*Math.min(280,innerWidth*.20)+'px');
 ball.style.setProperty('--ball-x2',dir*(innerWidth*.50+100)+'px');
 ball.style.setProperty('--ball-y1',-Math.min(220,innerHeight*.26)+'px');
 ball.style.setProperty('--ball-y2',Math.max(230,innerHeight-cy+180)+'px');
 document.body.append(ball);
 strokes=[];current=null;drawId=null;redraw();updateFeature('hair',0);updateFeature('mood',0);updateFeature('extra',0);
 setBlank(mode==='draw');board.classList.remove('fresh');void board.offsetWidth;board.classList.add('fresh');status.textContent='Fresh page, ready to sketch.';
 if(!reduced)requestAnimationFrame(()=>{snapshot.style.animation='';snapshot.classList.add('tossed');ball.classList.add('throw')});
 setTimeout(()=>{snapshot.remove();ball.remove();throwing=false;tearBtn.disabled=false;corner.disabled=false},reduced?25:1520);
}
tearBtn.addEventListener('click',()=>tearAndToss());
corner.addEventListener('pointerdown',e=>{if(throwing)return;tearGesture={x:e.clientX,y:e.clientY,id:e.pointerId};suppressClick=false;corner.classList.add('grabbing');corner.setPointerCapture(e.pointerId)});
corner.addEventListener('pointermove',e=>{if(tearGesture&&tearGesture.id===e.pointerId&&Math.hypot(e.clientX-tearGesture.x,e.clientY-tearGesture.y)>8){corner.style.transform='scale(1.15) rotate(-8deg)';status.textContent='Release to tear and toss.'}});
corner.addEventListener('pointerup',e=>{if(!tearGesture)return;const dx=e.clientX-tearGesture.x,dy=e.clientY-tearGesture.y;tearGesture=null;corner.classList.remove('grabbing');corner.style.transform='';if(Math.hypot(dx,dy)>8){suppressClick=true;tearAndToss(dx,dy)}});
corner.addEventListener('pointercancel',()=>{tearGesture=null;corner.classList.remove('grabbing');corner.style.transform=''});
corner.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return}tearAndToss()});
