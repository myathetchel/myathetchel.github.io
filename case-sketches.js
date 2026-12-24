/* Original conceptual sketches. No project screenshot or underlying production UI is used. */
const caseSketches=(()=>{
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const txt=(x,y,t,cls='body',anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(t)}</text>`;
 const rect=(x,y,w,h,cls='frame',r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
 const line=(x,y,x2,y2,cls='rule')=>`<path d="M${x} ${y}L${x2} ${y2}" class="${cls}"/>`;
 const path=(d,cls='outline')=>`<path d="${d}" class="${cls}"/>`;
 const circle=(x,y,r,cls='outline')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
 const chip=(x,y,w,label,cls='chip')=>rect(x,y,w,26,cls,13)+txt(x+w/2,y+17,label,cls==='accent-chip'?'accent-text':'small','middle');
 const button=(x,y,w,label,cls='button')=>rect(x,y,w,34,cls,4)+txt(x+w/2,y+22,label,cls==='accent-button'?'accent-text':'small strong','middle');
 const tick=(x,y)=>path(`M${x-5} ${y}l4 4 8-9`,'accent-line');
 const arrow=(x,y,x2,y2,accent=false)=>{const a=Math.atan2(y2-y,x2-x);return line(x,y,x2,y2,accent?'accent-line':'outline')+path(`M${x2-8*Math.cos(a-.55)} ${y2-8*Math.sin(a-.55)}L${x2} ${y2}L${x2-8*Math.cos(a+.55)} ${y2-8*Math.sin(a+.55)}`,accent?'accent-line':'outline')};
 const label=(x,y,t)=>txt(x,y,t,'eyebrow');
 const image=(x,y,w,h,marked=false)=>rect(x,y,w,h,'soft',4)+path(`M${x+9} ${y+h-10}l${w*.23} ${-h*.33} ${w*.18} ${h*.17} ${w*.21} ${-h*.37} ${w*.19} ${h*.53}`,'thin')+circle(x+w*.74,y+h*.25,Math.max(4,w*.045),'thin')+(marked?rect(x+w*.48,y+h*.30,w*.25,h*.30,'accent-dash',2):'');
 const browser=(x,y,w,h,title)=>rect(x,y,w,h,'frame',10)+line(x,y+36,x+w,y+36)+circle(x+17,y+18,3,'rule')+circle(x+29,y+18,3,'rule')+circle(x+41,y+18,3,'rule')+txt(x+58,y+22,title,'small strong');
 const wrap=(name,body,h=490)=>`<svg class="case-sketch" viewBox="0 0 760 ${h}" role="img" aria-label="${esc(name)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

 const inspection=()=>{
  let o=label(24,24,'INSPECTION WORKSPACE · FICTIONAL RECORDS')+browser(24,40,712,408,'Inspection workspace');
  o+=line(177,76,177,448)+label(40,98,'COLLECTIONS')+rect(37,111,126,32,'accent-soft')+circle(51,127,4,'accent-line')+txt(64,132,'Sample site','small strong')+txt(48,165,'All media','small')+txt(48,197,'To review','small')+txt(48,229,'Reviewed','small')+line(39,251,161,251)+label(40,278,'FILTERS')+txt(48,307,'Media type','small')+rect(40,320,120,30,'frame',4)+txt(49,340,'All media','small')+path('M141 332l5 5 5-5','thin')+txt(48,379,'Review status','small')+rect(40,392,120,30,'frame')+txt(49,412,'Any status','small');
  o+=txt(194,100,'Inspection media','head')+txt(194,121,'Sample collection · 3 items','muted')+rect(194,137,171,30,'frame',4)+circle(208,152,5,'outline')+path('M212 156l5 5','thin')+txt(224,157,'Search media','small muted');
  o+=line(194,181,717,181)+label(200,198,'FILE')+label(349,198,'STATUS')+label(476,198,'REVIEW');
  for(const [i,title,state,selected] of [[0,'Sample 01','To review',true],[1,'Sample 02','Reviewed',false],[2,'Sample 03','To review',false]]){
   const y=211+i*68;
   if(selected)o+=rect(192,y-5,523,65,'accent-soft',2);
   o+=image(201,y,63,48,false)+txt(275,y+20,title,'small strong')+txt(275,y+39,'Photo','small muted')+chip(344,y+11,92,state,selected?'accent-chip':'chip')+button(478,y+7,76,selected?'Selected':'Open',selected?'accent-button':'button')+line(193,y+60,714,y+60);
  }
  o+=rect(567,200,150,221,'frame',5)+label(580,218,'MEDIA PREVIEW')+image(580,231,124,88,true)+txt(580,338,'Mark an area','small strong')+txt(580,358,'Add a note','small muted')+rect(580,368,124,34,'soft',4)+path('M589 378h94m-94 9h71','thin')+txt(24,475,'Consistent list patterns, review states and an illustrative marking tool.','muted');
  return wrap('Conceptual inspection media list with fictional records, review filters and marked image preview',o)
 };
 const inspectionFlow=()=>{
  let o=label(24,24,'REVIEW FLOW · CONCEPTUAL');
  const nodes=[[26,'Organize','Choose a collection'],[207,'Review','Open a media item'],[388,'Mark','Identify an area'],[569,'Record','Save a review note']];
  nodes.forEach(([x,t,d],i)=>{o+=rect(x,65,162,132,'frame',8)+txt(x+81,88,t,'head','middle')+txt(x+81,183,d,'small muted','middle'); if(i===0)o+=rect(x+35,104,90,55,'soft')+path(`M${x+45} 117h32l7 8h20v21h-59z`,'outline'); if(i===1)o+=image(x+39,103,84,57);if(i===2)o+=image(x+39,103,84,57,true);if(i===3)o+=rect(x+44,103,74,58,'soft')+path(`M${x+54} 116h53m-53 9h45m-45 9h39`,'thin')+tick(x+87,149);if(i<3)o+=arrow(x+164,132,x+179,132,true)});
  o+=rect(26,226,705,60,'accent-soft')+txt(43,251,'Shared UI foundation','head')+txt(43,272,'Reusable layout, components and status patterns support each step.','small muted');
  return wrap('High-level inspection review flow using generic records',o,310)
 };

 const library=()=>{
  let o=label(24,24,'COMPONENT LIBRARY · ILLUSTRATIVE PATTERNS')+browser(24,40,712,420,'Shared component library')+line(174,76,174,460)+label(40,101,'FOUNDATIONS')+txt(40,131,'Color & spacing','small')+txt(40,158,'Typography','small')+label(40,192,'COMPONENTS')+rect(36,204,124,34,'accent-soft')+txt(48,226,'Buttons','small strong')+txt(40,260,'Inputs','small')+txt(40,287,'Tooltip','small')+txt(40,314,'Feedback','small')+txt(40,341,'Navigation','small');
  o+=txt(194,105,'Buttons & states','head')+txt(194,126,'Hierarchy and feedback across variants','muted')+label(195,158,'PRIMARY')+label(376,158,'SECONDARY')+label(555,158,'DISABLED')+button(194,172,157,'Save changes','accent-button')+button(375,172,157,'Cancel')+button(555,172,157,'Unavailable','disabled-button')+line(194,225,715,225)+txt(194,251,'Inputs & validation','head')+label(194,278,'DEFAULT')+label(376,278,'FOCUS')+label(555,278,'FEEDBACK');
  o+=rect(194,289,157,39,'frame')+txt(207,314,'Enter value','small muted')+rect(375,289,157,39,'accent-outline')+txt(388,314,'Example value','small')+line(482,299,482,316,'accent-line')+rect(555,289,157,39,'frame')+txt(567,314,'Example value','small')+tick(692,309);
  o+=line(194,347,715,347)+txt(194,373,'Spacing & consistency','head')+rect(194,386,520,55,'soft',4)+rect(204,396,34,34,'frame')+rect(246,396,34,34,'frame')+rect(296,396,34,34,'frame')+line(238,413,246,413,'accent-line')+line(280,413,296,413,'accent-line')+txt(351,409,'Repeatable spacing and state rules','small strong')+txt(351,425,'Illustrative tokens, not production specifications','small muted');
  return wrap('Conceptual component library for buttons, input states, and spacing',o)
 };
 const componentDecision=()=>{
  let o=label(24,25,'DESIGN-TO-CODE HANDOFF · CONCEPTUAL');
  const cells=[[26,'Research','Compare patterns','Identify shared requirements'],[274,'Review','Component decisions','Align with design lead'],[522,'Implement','Vue + Storybook','Document and maintain']];
  for(const [i,[x,t,one,two]] of cells.entries()){o+=rect(x,60,212,154,'frame',8)+circle(x+26,89,11,'accent-circle')+tick(x+25,89)+txt(x+47,94,t,'head')+line(x+16,115,x+196,115)+txt(x+16,143,one,'body strong')+txt(x+16,168,two,'small muted');if(i<2)o+=arrow(x+218,137,x+243,137,true)}
  o+=rect(26,246,708,57,'accent-soft')+txt(44,270,'Design lead owns Figma components.','body strong')+txt(44,290,'Team reviews decisions; my focus is reusable implementation, guidance and maintenance.','small muted');
  return wrap('Illustrative design-to-code collaboration and ownership',o,326)
 };

 const tablet=(x,y,w,h,title,manual)=>{
  let o=rect(x,y,w,h,'frame',16)+rect(x+10,y+10,w-20,h-20,'soft',8)+txt(x+24,y+38,title,'small strong')+chip(x+w-103,y+19,79,manual?'Manual':'Auto','accent-chip')+line(x+13,y+51,x+w-13,y+51);
  let a=x+27,b=y+70,ww=w-54,hh=h-142;
  o+=rect(a,b,ww,hh,'page',5)+path(`M${a+19} ${b+hh-32}L${a+ww*.42} ${b+hh*.21}L${a+ww-21} ${b+hh*.34}L${a+ww*.62} ${b+hh-19}Z`,'thin')+path(`M${a+19} ${b+hh-32}L${a+19} ${b+hh*.33}L${a+ww*.42} ${b+13}L${a+ww*.42} ${b+hh*.21}M${a+ww*.42} ${b+13}L${a+ww-21} ${b+hh*.2}V${b+hh*.34}`,'muted-line');
  const pts=[[a+19,b+hh-32],[a+ww*.42,b+hh*.21],[a+ww-21,b+hh*.34]];
  o+=path('M'+pts.map(p=>p.join(' ')).join('L'),'accent-line');
  pts.forEach(([px,py],i)=>o+=circle(px,py,5,'accent-point')+txt(i===2?px-9:px+9,py-8,'P'+(i+1),'tiny accent-text',i===2?'end':'start'));
  const px=a+ww*.62,py=b+hh-19;o+=circle(px,py,manual?8:7,'accent-dash')+path(`M${px-5} ${py}h10m-5-5v10`,'accent-line')+txt(px+12,py-3,manual?'Add next':'Target','tiny accent-text');
  o+=txt(x+22,y+h-39,'3 points retained','small strong')+button(x+w-117,y+h-61,94,manual?'Add point':'Switch mode',manual?'accent-button':'button');
  return o
 };
 const ar=()=>{
  let o=label(24,25,'AR MEASUREMENT · CONCEPTUAL SCREEN STATES')+tablet(24,47,331,326,'Building measurement',false)+tablet(405,47,331,326,'Building measurement',true)+arrow(363,205,396,205,true)+txt(189,402,'Automatic detection','head','middle')+txt(571,402,'Manual placement','head','middle')+txt(189,424,'Points are already placed','small muted','middle')+txt(571,424,'Same points; add the next point','small muted','middle')+rect(24,447,712,30,'accent-soft',4)+txt(380,467,'Switching modes does not reset the measurement.','body strong','middle');
  return wrap('Conceptual automatic and manual AR measurement states; three sample points remain unchanged',o,496)
 };
 const arFlow=()=>{
  let o=label(24,25,'MODE-SWITCH CONFIRMATION · CONCEPTUAL');
  o+=rect(24,62,183,122,'frame',8)+txt(115,91,'Automatic mode','head','middle')+txt(115,119,'Existing points','small muted','middle')+circle(78,148,5,'accent-point')+circle(115,148,5,'accent-point')+circle(152,148,5,'accent-point');
  o+=arrow(216,123,254,123,true)+rect(263,48,234,162,'frame',9)+txt(280,77,'Switch measurement mode?','body strong')+txt(280,104,'Retain your placed points.','small muted')+button(279,132,91,'Cancel')+button(380,132,101,'Continue','accent-button')+txt(280,189,'Illustrative confirmation','tiny muted');
  o+=arrow(505,123,552,123,true)+rect(560,62,176,122,'frame',8)+txt(648,91,'Manual mode','head','middle')+txt(648,119,'Keep existing points','small muted','middle')+circle(615,148,5,'accent-point')+circle(648,148,5,'accent-point')+circle(681,148,5,'accent-point')+path('M115 184v43h264v-12','muted-dash')+txt(234,245,'Cancel → stay in current mode','small muted','middle');
  o+=rect(24,266,712,46,'accent-soft')+txt(380,294,'Confirm → retain progress → continue manually','body strong','middle');
  return wrap('Conceptual mode switch confirmation flow preserving sample measurement points',o,336)
 };

 const robot=()=>{
  let o=label(24,25,'HOTEL ROBOT OPERATIONS · FICTIONAL RECORDS')+browser(24,40,712,420,'Operations workspace')+txt(43,105,'Fleet overview','head')+txt(43,126,'Example floor and robot status','muted')+label(43,161,'ROBOT')+label(196,161,'STATUS')+label(307,161,'FLOOR');
  for(const [i,name,state,floor,active] of [[0,'Robot A','Standby','Floor 2',true],[1,'Robot B','Cleaning','Floor 1',false],[2,'Robot C','Charging','Floor 3',false]]){
   let y=175+i*63;if(active)o+=rect(38,y-5,365,56,'accent-soft',4);
   o+=rect(49,y+5,28,33,'frame',6)+circle(63,y+15,5,'thin')+path(`M55 ${y+32}h16`,'thin')+txt(88,y+18,name,'small strong')+txt(88,y+35,'Sample unit','tiny muted')+chip(189,y+8,91,state,active?'accent-chip':'chip')+txt(308,y+25,floor,'small')+line(42,y+55,403,y+55)
  }
  o+=rect(420,88,299,354,'frame',8)+txt(438,115,'Send cleaning command','head')+txt(438,137,'Robot A · fictional example','small muted')+label(438,167,'FLOOR')+rect(438,179,263,33,'frame')+txt(451,201,'Floor 2','body')+path('M678 192l6 6 6-6','outline')+label(438,238,'CLEANING AREA');
  o+=rect(438,248,263,123,'soft')+rect(452,261,105,96,'frame',0)+rect(558,261,129,48,'frame',0)+rect(558,310,129,47,'accent-soft',0)+txt(503,312,'Area A','small','middle')+txt(622,290,'Area B','small','middle')+txt(622,338,'Area C','small strong','middle')+circle(573,336,5,'accent-point');
  o+=button(438,391,263,'Review cleaning command','accent-button')+txt(43,411,'Location and status before action.','small muted');
  return wrap('Fictional hotel robot operations dashboard with status, floor, area selection, and review command',o)
 };
 const robotFlow=()=>{
  let o=label(24,25,'OPERATIONAL DECISION PATH · CONCEPTUAL');
  const nodes=[['Locate','Identify robot and floor'],['Understand','Check current robot status'],['Choose','Select cleaning area'],['Act','Review the command']];
  nodes.forEach(([title,sub],i)=>{const x=24+i*180;o+=rect(x,65,162,128,'frame',8)+circle(x+81,98,15,'accent-circle')+txt(x+81,103,String(i+1),'accent-text','middle')+txt(x+81,137,title,'head','middle')+txt(x+81,164,sub,'tiny muted','middle');if(i!==3)o+=arrow(x+164,126,x+179,126,true)});
  o+=rect(24,223,702,49,'accent-soft')+txt(375,253,'Make the next available action clear to the operator.','body strong','middle');
  return wrap('High-level decision sequence for a robot operator',o,296)
 };

 const responsive=()=>{
  let o=label(24,25,'RESPONSIVE WEB DELIVERY · CONCEPTUAL SITE')+browser(24,46,533,374,'Example service website');
  o+=txt(43,108,'EXAMPLE STUDIO','small strong')+txt(334,108,'Services    About    Contact','small muted')+line(42,121,538,121)+rect(42,136,496,143,'soft',3)+txt(62,172,'A service for','display')+txt(62,200,'working teams.','display')+path('M63 216h128m-128 9h98','thin')+button(62,238,118,'Explore service','accent-button')+image(338,151,183,113,false)+txt(43,310,'What we offer','head');
  for(let i=0;i<3;i++){let x=42+i*169;o+=rect(x,324,158,78,'frame',4)+rect(x+12,338,32,25,'soft',3)+path(`M${x+12} 374h90m-90 10h64`,'thin')}
  o+=rect(579,80,156,340,'frame',17)+rect(588,92,138,315,'page',11)+txt(599,112,'EXAMPLE','tiny strong')+path('M707 104h10m-10 5h10m-10 5h10','thin')+line(597,122,717,122)+rect(597,133,120,149,'soft',3)+txt(606,155,'A service for','small strong')+txt(606,172,'working teams.','small strong')+image(606,182,102,55,false)+button(606,243,102,'Explore','accent-button')+txt(600,304,'What we offer','small strong')+rect(598,315,117,71,'frame',4)+path('M607 333h34m-34 19h94m-94 10h77','thin')+txt(290,451,'Desktop layout','small strong','middle')+txt(657,451,'Mobile layout','small strong','middle');
  return wrap('Original conceptual desktop and mobile responsive wireframes with generic example service content',o,475)
 };
 const webFlow=()=>{
  let o=label(24,25,'WEB DELIVERY · CONCEPTUAL WORKFLOW');
  const nodes=[['Design','Responsive layouts'],['Implement','HTML / CSS / JS'],['Test','Desktop and mobile'],['Publish','CMS and updates']];
  nodes.forEach(([title,sub],i)=>{const x=24+i*180;o+=rect(x,65,162,128,'frame',8)+txt(x+81,104,title,'head','middle')+path(`M${x+40} 123h82m-82 10h54`,'thin')+txt(x+81,164,sub,'small muted','middle');if(i!==3)o+=arrow(x+164,127,x+179,127,true)});
  o+=rect(24,223,702,49,'accent-soft')+txt(375,253,'Maintain content and support future launches.','body strong','middle');
  return wrap('High-level responsive web delivery workflow from design through ongoing updates',o,296)
 };
 return {
  'inspection':inspection,'inspection-flow':inspectionFlow,
  'components':library,'component-handoff':componentDecision,
  'ar-states':ar,'ar-flow':arFlow,'robot-dashboard':robot,'robot-flow':robotFlow,
  'responsive':responsive,'web-flow':webFlow
 }
})();
