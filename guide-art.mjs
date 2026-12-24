// Small guide illustrations use a 24-unit pixel grid.
export function illustration(el,key,t,step){
  const c=el.getContext("2d");
  const gold="#edac49",sun="#ffeca2",paper="#fff2d1",brown="#975944",sky="#aebbea",night="#2c2758",ice="#68ffe4",teal="#269b9a",red="#d45862";
  c.save();c.scale(2,2);c.clearRect(0,0,24,24);
  function box(col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function gem(x,y,r,col){
    for(let i=-r;i<=r;i++){
      const w=r-Math.abs(i);
      box(col,x-w,y+i,1+w*2);
    }
  }
  function star(x,y){box(sun,x-1,y,3);box(paper,x,y-1,1,3)}
  const tick=Math.floor(t/250)%4;
  if(key==="eggs"){
    for(let i=0;i<17;i++){
      const w=[2,3,4,5,5,6,6,7,7,7,7,7,7,6,6,5,3][i];
      box(teal,12-w,3+i,2*w+1);box(i<12?paper:sky,12-w,3+i,w*2-1);
    }
    gem(12,12,4,teal);gem(12,12,2,ice);
    box(ice,7,15,2,2);box(ice,14,6,2,2);box(paper,11,11);
    box(brown,4,19,17,3);box(gold,5,19,14,1);
    if(step>1)box(ice,4,21,Math.min(16,step*4));
    star(20,4+tick);
  }else if(key==="combat"){
    for(let i=0;i<14;i++){
      box(sky,19-i,2+i,3,3);box(paper,19-i,2+i);
      box(gold,2+i,2+i,3,3);box(sun,2+i,2+i);
    }
    for(let i=0;i<6;i++){
      box(brown,2+i,20-i,2,2);box(brown,20-i,20-i,2,2);
      box(ice,3+i,12+i,2,2);box(ice,19-i,12+i,2,2);
    }
    star(11,6-tick);
  }else if(key==="gear"){
    box(sky,6,4,12,16);box(paper,7,4,4,14);
    box(gold,8,3,8,3);box(night,9,3,6,2);
    for(let i=0;i<4;i++){
      box(sky,4-i,5+i,5);box(sky,15+i,5+i,5);
      box(teal,6,9+i*3,12);
    }
    box(gold,5,19,14,2);gem(12,12,4,gold);gem(12,12,2,ice);star(12,11);
  }else if(key==="dungeon"){
    for(let i=0;i<20;i++){
      const w=Math.round(9*Math.sqrt(1-((i-10)/10)**2));
      box("#6a43bc",12-w,i+2,w*2+1);
      if(w>2)box("#c08eff",13-w,i+2,w*2-1);
      if(w>4)box("#38236a",15-w,i+2,w*2-5);
    }
    gem(12,11,3,ice);star(11,10);star(5,6+tick);box(sky,4,21,17);
  }else if(key==="cloud"){
    box(teal,2,10,20,7);box(sky,2,9,20,6);box(sky,5,6,13,8);
    box(paper,7,4,8,6);box(paper,4,7,13,4);box(paper,2,10,5,3);
    gem(9,16,4,gold);gem(9,16,2,night);box(sun,12,15,10,2);box(gold,17,17,2,3);box(gold,20,17,2,2);
  }else if(key==="titles"){
    box(gold,4,10,16,8);box(sun,5,18,14,2);
    for(let j=0;j<6;j++)for(const x of [5,12,19])box(j%2?gold:sun,x-Math.floor(j/3),5+j,1+Math.floor(j/3)*2);
    gem(12,13,3,red);star(12,4);
  }else if(key==="xp"){
    for(let i=0;i<4;i++){const h=5+i*4;box(i===tick?sun:ice,3+i*5,21-h,3,h);box(teal,5+i*5,21-h,1,h)}
    star(6,5);
  }else{
    box(brown,5,3,14,19);box(gold,4,2,17,4);box(paper,6,4,12,15);
    box(gold,3,18,16,3);box(sun,3,18,15);
    for(let i=0;i<3;i++)box(brown,8,7+3*i,8-i);
    gem(15,16,3,red);box(sun,14,15,2,2);
  }
  c.restore();
}
