const PATH_PUZZLE=(()=>{
  const size=4;
  const directions=[[-1,0],[0,1],[1,0],[0,-1]];
  const routes=[
    [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3],[3,3]],
    [[0,0],[1,0],[1,1],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[3,2],[3,3]],
    [[0,0],[0,1],[0,2],[1,2],[1,1],[1,0],[2,0],[3,0],[3,1],[2,1],[2,2],[2,3],[3,3]]
  ];
  const ports=tile=>(tile.kind==='straight'?[0,2]:[0,1]).map(d=>(d+tile.turns)%4);
  const equal=(a,b)=>a.every(v=>b.includes(v));
  function build(level){
    const tiles=Array.from({length:16},(_,i)=>({kind:(i+level)%3===0?'straight':'corner',turns:(i*3+level)%4,solution:null}));
    const route=routes[level%routes.length];
    const direction=(from,to)=>directions.findIndex(([r,c])=>from[0]+r===to[0]&&from[1]+c===to[1]);
    route.forEach((cell,i)=>{
      const input=i===0?3:direction(cell,route[i-1]);
      const output=i===route.length-1?1:direction(cell,route[i+1]);
      const kind=(input+2)%4===output?'straight':'corner';
      let solution=0;while(!equal(ports({kind,turns:solution}),[input,output]))solution++;
      tiles[cell[0]*size+cell[1]]={kind,turns:(solution+(i%2?3:1))%4,solution};
    });
    return tiles;
  }
  function trace(tiles){
    let row=0,col=0,input=3;const active=[];
    for(let steps=0;steps<17;steps++){
      const index=row*size+col,p=ports(tiles[index]);
      if(!p.includes(input)||active.includes(index))return {active,won:false};
      active.push(index);const output=p.find(d=>d!==input);
      if(row===3&&col===3&&output===1)return {active,won:true};
      const [dr,dc]=directions[output];row+=dr;col+=dc;input=(output+2)%4;
      if(row<0||col<0||row>=size||col>=size)return {active,won:false};
    }
    return {active,won:false};
  }
  function hint(tiles,level){
    for(const [row,col] of routes[level%routes.length]){
      const index=row*size+col,tile=tiles[index];
      if(!equal(ports(tile),ports({...tile,turns:tile.solution})))return index;
    }
    return -1;
  }
  return {size,count:routes.length,build,trace,hint,ports};
})();
