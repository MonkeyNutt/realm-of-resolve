// Legacy equipment is a visual overlay. The inventory and stat gear stay intact.
export const title="Keeper of the First Light";
export const names=["Dawn Shard","Daybreak Greatsword","Sunrise Recurve","Beacon Staff","Dawnspire Lance","Twin Embers","Morningstar","Sunsplitter","Rune of Dawn","Warden’s Crook","Sunwoven Wraps","First Light Lyre"];
export const claimId="awakening.first-light.v1";
export const owned=g=>g.awakening?.claim?.id===claimId;
export const equipped=g=>owned(g)&&g.awakening.showLegacy?(g.armor?.paths?.[g.armor.path]?g.armor.path:g.awakening.claim.role):null;
export function restore(g){
  const a=g.awakening;
  if(!a||a.lightStage!=="restored"||a.checkpoint!=="restoration"||a.status!=="active"||owned(g))return false;
  a.claim={id:claimId,role:names[g.role]?g.role:0};
  a.status="completed";a.checkpoint="rewards";
  g.gold+=100;
  g.story={...g.story,awakening:{completed:true,guardianFreed:true,gateRequest:true,shrineRestored:true,tower:true,shadow:true}};
  return true;
}
const ink="#11132f",silver="#b3cce3",white="#fffcec",gold="#ecad46",amber="#a75e29",ice="#31f5ee";
export function weapon(c,id,t=0){
  // Upright 32px icons, also used at the hero's hand.
  function dot(x,y,col,n=1){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),n,n)}
  function line(x,y,X,Y,col,n=1){
    const len=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=len;i++)dot(x+(X-x)*i/len-n/2,y+(Y-y)*i/len-n/2,col,n);
  }
  function stroke(x,y,X,Y,col,n=2){
    line(x,y,X,Y,ink,n+2);line(x,y,X,Y,col,n);
  }
  function gem(x,y,r=3){
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const d=Math.abs(i)+Math.abs(j);
      if(d<=r)dot(x+i,y+j,d===r?gold:d===r-1?"#147795":i+j<0?white:ice);
    }
  }
  function blade(x,y,w,h){
    for(let j=0;j<h;j++){
      const b=Math.min(w,Math.floor(j*.64));
      line(x-b-1,y+j,x+b+1,y+j,ink);
      line(x-b,y+j,x,y+j,white);line(x,y+j,x+b,y+j,silver);
      if(j>w+1)dot(x,y+j,j%5?gold:ice);
    }
    stroke(x-w-4,y+h,x+w+4,y+h,gold);
    for(const s of [-1,1])line(x+s*(w+4),y+h,x+s*(w+5),y+h-2,white);
    gem(x,y+h,2);
  }
  if(id===2){
    for(const d of [-1,1]){
      stroke(11,16,17,16+8*d,gold,3);stroke(17,16+8*d,23,16+13*d,silver,2);
      line(12,16,18,16+8*d,white);line(23,16+13*d,21,16+10*d,gold,2);
    }
    line(23,3,23,29,white);line(4,16,27,16,gold);gem(7,16,3);gem(12,16,2);
  }else if(id===5){
    for(const [x,y] of [[10,2],[22,7]]){
      stroke(x,y+13,x,y+22,amber,2);blade(x,y,2,14);gem(x,y+21,2);
    }
  }else if(id===10){
    for(const [x,y] of [[6,4],[16,11]]){
      for(let i=0;i<13;i++)line(x,y+i,x+9,y+i,ink,3);
      for(let i=0;i<12;i+=2)line(x,y+i,x+9,y+i+2,i%4?gold:silver,2);
      gem(x+5,y+6,4);
    }
  }else if(id===11){
    for(const s of [-1,1]){
      stroke(16,26,16+s*9,20,gold,4);stroke(16+s*9,19,16+s*11,6,silver,3);
      gem(16+s*11,6,3);
    }
    for(let i=-2;i<=2;i++)line(16+i*3,11,16+i*2,22,white);
    stroke(6,10,26,10,gold);gem(16,24,4);
  }else{
    stroke(16,7,16,29,amber,3);line(15,8,15,29,gold);
    gem(16,28,2);
    if(id===7){
      for(const s of [-1,1])for(let y=4;y<19;y++){
        const b=Math.floor(Math.abs(y-11)*.55);
        line(16+s*(4+b),y,16+s*(13-b/2),y,silver,2);
        dot(16+s*(13-b/2),y,white);
        dot(16+s*(5+b),y,gold);
      }
      gem(16,11,5);
    }else if([3,6,9].includes(id)){
      for(let i=0;i<24;i++){
        if(id===9&&i>7&&i<15)continue;
        const a=i*Math.PI/12,x=16+Math.cos(a)*7,y=10+Math.sin(a)*7;
        dot(x-1,y-1,i%2?gold:silver,3);
        if(id===6&&i%3===0)line(x,y,x+Math.cos(a)*3,y+Math.sin(a)*3,white,2);
      }
      if(id===3)for(const s of [-1,1])line(16+7*s,9,16+9*s,2,white,2);
      if(id===9)stroke(16,22,10,14,gold);
      gem(16,10,id===3?5:4);
    }else{
      blade(16,id===0?6:1,id===1?5:id===4?2:3,id===4?11:id===0?15:20);
      if(id===8)for(let i=0;i<3;i++)gem(16,6+i*5,2);
      if(id===4)line(16,13,16,25,silver,2);
    }
  }
  if(id>=0)for(let i=0;i<5;i++)dot(3+(i*13)%27,29-(i*7+Math.floor(t/120))%27,i%2?ice:white);
}
export function trail(c,id,u,x,y){
  if(id==null)return;
  for(let i=0;i<28;i++){
    const k=u-i/44;
    if(k<0)continue;
    const a=k*Math.PI*2;
    let dx=0,dy=0;
    switch(id){
      case 0:dx=Math.sin(k*Math.PI)*19;dy=20-42*k;break;
      case 1:dx=k*60-30;dy=16*Math.sin(k*Math.PI);break;
      case 2:dx=(k-1)*105;dy=-dx*.4;break;
      case 3:dx=Math.cos(a)*u*32;dy=Math.sin(a)*u*32;break;
      case 4:dx=(k-1)*75;dy=4;break;
      case 5:dx=(k-.5)*40;dy=dx*(i%2?1:-1);break;
      case 6:dx=Math.cos(a)*22;dy=Math.sin(a)*8-16;break;
      case 7:dx=Math.cos(k*3)*28;dy=Math.sin(k*3)*19;break;
      case 8:dx=k*40-20;dy=-dx+(i%4)*2;break;
      case 9:dx=Math.cos(a*2)*k*24;dy=Math.sin(a*2)*k*24;break;
      case 10:dx=Math.cos(a)*14;dy=Math.sin(a)*14+(i%2?9:-9);break;
      case 11:dx=k*54-27;dy=Math.sin(a*3)*5+4*(i%3);break;
    }
    c.fillStyle=i%4?gold:ice;c.fillRect(Math.round(x+dx),Math.round(y+dy),2,2);
    if(i%6===0){c.fillStyle=ice;c.fillRect(Math.round(x+dx-3),Math.round(y+dy-4),2,2)}
  }
}
