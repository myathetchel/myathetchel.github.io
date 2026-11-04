(()=>{
  'use strict';
  const $=selector=>document.querySelector(selector),board=$('#path-board'),message=$('#game-message'),next=$('#game-next');
  let level=0,tiles=[],turns=0,won=false;
  function render(){
    const state=PATH_PUZZLE.trace(tiles);won=state.won;board.classList.toggle('path-complete',won);document.querySelector('.path-game').classList.toggle('is-solved',won);$('#path-status').textContent=won?'PATH COMPLETE':'FIND YOUR WAY';$('#path-chain').textContent=`${state.active.length} tiles linked`;next.hidden=!won;$('#game-hint').hidden=won;$('#path-moves').textContent=`${turns} ${turns===1?'turn':'turns'}`;
    tiles.forEach((tile,i)=>{const button=board.children[i];button.dataset.turns=String(tile.turns);button.setAttribute('aria-label',`Row ${Math.floor(i/4)+1}, column ${i%4+1}, ${tile.kind==='straight'?'straight':'curved'} path. Rotate clockwise.`);button.setAttribute('aria-pressed',String(state.active.includes(i)));button.classList.toggle('path-connected',state.active.includes(i));button.querySelector('svg').style.transform=`rotate(${tile.turns*90}deg)`;});
    if(won){message.textContent='できた！ You did it. The path is connected.';$('#game-instructions').textContent='One clear path, from start to finish.';}return state;
  }
  function start(){tiles=PATH_PUZZLE.build(level);turns=0;won=false;$('#game-progress').textContent=`Puzzle ${level+1} / ${PATH_PUZZLE.count}`;$('#game-instructions').textContent='Tap a tile to turn it. Join the start to the finish.';message.textContent='Find a way through. A little turn can make a connection.';board.innerHTML=tiles.map((tile,i)=>`<button class="path-tile" data-tile="${i}"><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path class="tile-road-bed" d="${tile.kind==='straight'?'M50 0V100':'M50 0V25Q50 50 75 50H100'}"/><path class="tile-road" d="${tile.kind==='straight'?'M50 0V100':'M50 0V25Q50 50 75 50H100'}"/></svg></button>`).join('');render();}
  board.addEventListener('click',event=>{const button=event.target.closest('[data-tile]');if(!button||won)return;const i=Number(button.dataset.tile);tiles[i].turns+=1;turns++;const state=render();if(!state.won)message.textContent=state.active.length?'You’re on your way. Keep the path connected.':'Start on the left. Turn a tile to let the path through.';if(state.won&&event.detail===0)next.focus();});
  board.addEventListener('keydown',event=>{const button=event.target.closest('[data-tile]');if(!button)return;const i=Number(button.dataset.tile),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[event.key];if(delta!==undefined){event.preventDefault();board.children[Math.max(0,Math.min(15,i+delta))].focus();}});
  $('#game-reset').addEventListener('click',()=>{start();board.children[0].focus({preventScroll:true});});
  $('#game-hint').addEventListener('click',()=>{if(won)return;const i=PATH_PUZZLE.hint(tiles,level);if(i<0)return;tiles[i].turns+=(tiles[i].solution-tiles[i].turns%4+4)%4;turns++;const state=render();board.children[i].classList.add('path-hint');if(!state.won)message.textContent='One tile is pointing the right way. Follow the connection from there.';});
  next.addEventListener('click',()=>{level=(level+1)%PATH_PUZZLE.count;start();board.children[0].focus({preventScroll:true});});
  start();
})();
