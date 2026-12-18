(()=>{
 'use strict';
 const $=(s,root=document)=>root.querySelector(s);
 const $$=(s,root=document)=>[...root.querySelectorAll(s)];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let motion=!reduced.matches;
 function setMotion(value){motion=value;document.documentElement.classList.toggle('motion-off',!motion);document.documentElement.classList.toggle('motion-enabled',motion);}
 setMotion(motion);
 reduced.addEventListener('change',e=>setMotion(!e.matches));
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target);}}),{threshold:.08});
 $$('.reveal').forEach(el=>revealObserver.observe(el));
 const worldNotes={design:'Product design: turning requirements and “what if?” questions into clear flows.',code:'Design engineering: bringing approved Figma designs into Vue and Storybook.',connect:'Connecting people, design, and code — shaped by working across Myanmar, Japan, and the U.S.'};
 const stickers=$$('.sticker');
 stickers.forEach(sticker=>{
  let start=null,dx=0,dy=0,moved=false,skipClick=false;
  function position(x,y){const scene=$('.hero-play');dx=Math.max(-scene.clientWidth*.25,Math.min(scene.clientWidth*.25,x));dy=Math.max(-120,Math.min(100,y));sticker.style.setProperty('--drag-x',dx+'px');sticker.style.setProperty('--drag-y',dy+'px');}
  sticker.addEventListener('pointerdown',e=>{if(e.button!==0)return;start={x:e.clientX,y:e.clientY,dx,dy};moved=false;sticker.setPointerCapture(e.pointerId);});
  sticker.addEventListener('pointermove',e=>{if(!start)return;const mx=e.clientX-start.x,my=e.clientY-start.y;if(Math.abs(mx)+Math.abs(my)>5)moved=true;position(start.dx+mx,start.dy+my);});
  const end=()=>{if(!start)return;skipClick=moved;start=null;};
  sticker.addEventListener('pointerup',end);sticker.addEventListener('pointercancel',()=>{start=null;skipClick=false;});
  sticker.addEventListener('click',()=>{if(skipClick){skipClick=false;return;}stickers.forEach(el=>el.setAttribute('aria-pressed',String(el===sticker)));$('#world-note').textContent=worldNotes[sticker.dataset.world];});
  sticker.addEventListener('keydown',e=>{const n={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(n){e.preventDefault();position(dx+n[0],dy+n[1]);}});
  sticker.resetPosition=()=>{position(0,0);sticker.setAttribute('aria-pressed','false');};
 });
 $('#reset-stickers')?.addEventListener('click',()=>{stickers.forEach(s=>s.resetPosition());$('#world-note').textContent='A designer who likes to get her hands into the code.';});
 $$('.placement-controls button').forEach(button=>button.addEventListener('click',()=>{$$('.placement-controls button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('#tooltip-label').dataset.direction=button.dataset.placement;}));
 const cards=$$('.project-card'),indexLinks=$$('.work-index a');
 let framePending=false;
 function updatePage(){const max=document.documentElement.scrollHeight-innerHeight;$('.page-progress span').style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;let current=0;cards.forEach((card,i)=>{if(card.getBoundingClientRect().top<innerHeight*.4)current=i;});indexLinks.forEach((link,i)=>{link.classList.toggle('active',i===current);if(i===current)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});framePending=false;}
 window.addEventListener('scroll',()=>{if(!framePending){framePending=true;requestAnimationFrame(updatePage);}},{passive:true});window.addEventListener('resize',updatePage);updatePage();
 const dialog=$('#case-dialog'),content=$('#case-content');
 let lastTrigger=null,previousHash='#work',chapterLinks=[],dialogAnimation=null,closing=false;
 function cancelDialogAnimation(){if(dialogAnimation){dialogAnimation.cancel();dialogAnimation=null;}closing=false;dialog.classList.remove('is-closing');}
 function revealDialog(){cancelDialogAnimation();if(!motion)return;dialogAnimation=dialog.animate([{transform:'translate3d(0, 100%, 0)',opacity:.92},{transform:'translate3d(0, 0, 0)',opacity:1}],{duration:660,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});const active=dialogAnimation;active.finished.then(()=>{if(dialogAnimation===active){active.cancel();dialogAnimation=null;}},()=>{});}
 function initModeDemo(){const switcher=$('#mode-switch');if(!switcher)return;let manual=false;const confirm=$('#mode-confirm');switcher.addEventListener('click',()=>{confirm.hidden=false;$('#mode-accept').focus();});$('#mode-cancel').addEventListener('click',()=>{confirm.hidden=true;switcher.focus();});$('#mode-accept').addEventListener('click',()=>{manual=!manual;$('#mode-name').textContent=manual?'Manual mode':'Automatic mode';switcher.textContent=manual?'Switch to automatic ↗':'Switch to manual ↗';$('#mode-message').textContent=`${manual?'Manual':'Automatic'} mode is active. All four example points are still here.`;confirm.hidden=true;switcher.focus();});}
 function updateStudyProgress(){const max=dialog.scrollHeight-dialog.clientHeight;$('.case-progress span').style.transform=`scaleX(${max>0?Math.min(1,dialog.scrollTop/max):0})`;let active=0;chapterLinks.forEach((a,i)=>{const section=document.getElementById(a.dataset.chapter);if(section&&section.getBoundingClientRect().top<190)active=i;});chapterLinks.forEach((a,i)=>{a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 function openCase(id,trigger=null,push=true){const p=STUDIES[id];if(!p)return;if(closing)cancelDialogAnimation();if(!dialog.open){lastTrigger=trigger||document.activeElement;previousHash=location.hash.startsWith('#case/')?'#work':location.hash||'#work';}$('#case-toolbar-title').textContent=p.name;$('#case-chapters').innerHTML=p.chapters.map(([key,label],i)=>`<a href="#study-${key}" data-chapter="study-${key}"><span>${String(i+1).padStart(2,'0')}</span>${label}</a>`).join('');content.innerHTML=`<header class="study-hero"><p class="eyebrow">${p.category}</p><h2 id="case-title">${p.title}</h2><p class="study-summary">${p.summary}</p><section class="study-brief" aria-label="Case study at a glance"><p class="eyebrow">THE SHORT VERSION</p><dl>${CASE_BRIEFS[id].map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></section><details class="study-details"><summary>Project details & collaboration</summary><dl class="study-meta">${p.meta.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></details></header><div class="study-lede ${p.ledeClass||''}">${p.lede}</div>${p.body()}<div class="study-next"><div><span>KEEP EXPLORING / NEXT STORY</span><h3>${STUDIES[p.next].name}</h3></div><button data-case="${p.next}" aria-label="Read ${STUDIES[p.next].name}">↗</button></div>`;chapterLinks=$$('#case-chapters a');chapterLinks.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.getElementById(a.dataset.chapter).scrollIntoView({behavior:motion?'smooth':'instant',block:'start'});}));if(!dialog.open){dialog.showModal();document.body.classList.add('no-scroll');revealDialog();}else if(motion){content.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});}dialog.scrollTop=0;document.title=p.name+' — Mya Chel';if(push)history.pushState({case:id},'', '#case/'+id);$('#case-close').focus({preventScroll:true});initModeDemo();requestAnimationFrame(updateStudyProgress);}
 function closeCase(updateRoute=true){
   if(closing)return;
   function finish(){cancelDialogAnimation();if(dialog.open)dialog.close();document.body.classList.remove('no-scroll');document.title='Mya Chel — UI/UX Designer & Design Engineer';if(updateRoute&&location.hash.startsWith('#case/'))history.replaceState(null,'',previousHash);lastTrigger?.focus({preventScroll:true});}
   if(!dialog.open||!motion){finish();return;}
   const current=getComputedStyle(dialog).transform;
   cancelDialogAnimation();closing=true;dialog.classList.add('is-closing');
   dialogAnimation=dialog.animate([{transform:current==='none'?'translate3d(0,0,0)':current,opacity:1},{transform:'translate3d(0,100%,0)',opacity:.96}],{duration:370,easing:'cubic-bezier(.55,0,.8,.35)',fill:'both'});
   const active=dialogAnimation;
   active.finished.then(()=>{if(dialogAnimation===active)finish();},()=>{});
  }
 document.addEventListener('click',e=>{const trigger=e.target.closest('[data-case]');if(trigger)openCase(trigger.dataset.case,trigger);});
 $('#case-close').addEventListener('click',()=>closeCase());$('#case-home').addEventListener('click',e=>{e.preventDefault();closeCase();});dialog.addEventListener('cancel',e=>{e.preventDefault();closeCase();});dialog.addEventListener('scroll',updateStudyProgress,{passive:true});dialog.addEventListener('close',()=>document.body.classList.remove('no-scroll'));
 window.addEventListener('popstate',()=>{const id=location.hash.match(/^#case\/(.+)$/)?.[1];if(id&&STUDIES[id])openCase(id,null,false);else closeCase(false);});
 const initialCase=location.hash.match(/^#case\/(.+)$/)?.[1];if(initialCase&&STUDIES[initialCase])openCase(initialCase,null,false);
})();

