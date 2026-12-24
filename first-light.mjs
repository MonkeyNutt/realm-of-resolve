// Pixel panorama. The horizon and castle stay centered as the viewport changes.
const clamp=x=>Math.min(1,Math.max(0,x));
export function panorama(canvas,seconds,line,quiet,few){
  const c=canvas.getContext("2d"),ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const h=Math.round(Math.min(420,Math.max(150,330/Math.sqrt(ratio)))),w=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const t=quiet?20:seconds,pan=clamp(t/20),cx=Math.floor(w*.5),base=Math.floor(h*(.47-.09*pan));
  let seed=21;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function rect(color,x,y,a=1,b=1){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
  function disc(col,x,y,r){
    for(let j=-r;j<=r;j++){
      const dx=Math.round(Math.sqrt(r*r-j*j));
      rect(col,x-dx,y+j,dx*2+1);
    }
  }
  function glow(x,y,r,col){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,"transparent");
    rect(grad,x-r,y-r,r*2,r*2);
  }
  const sky=c.createLinearGradient(0,0,0,base+10);
  ["#080b27","#20215c","#534383","#a76591","#ffb486"].forEach((col,i)=>sky.addColorStop(i/4,col));
  rect(sky,0,0,w,h);
  const mx=cx+Math.min(w*.24,h*.35),my=base*.43;
  glow(mx,my,60,"#ffefa967");disc("#ffedcb",mx,my,13);
  disc("#ffe1b6",mx-6,my+4,3);disc("#ffe1b6",mx+2,my-7,2);
  for(let i=0;i<w*.57;i++){
    const x=rand()*w,y=rand()*base*.86;
    if(i>w*t*.26||Math.hypot(x-mx,y-my)<16)continue;
    rect("#d6edff",x,y);
    if(!few&&Math.sin(i*43+t*2)>.96){rect("#bcbcea",x-1,y,3);rect("#fff4bc",x,y-1,1,3)}
  }
  for(let i=0;i<30;i++){
    const x=(rand()*(w+90)+t*.8)%(w+90)-60,y=base*(.48+rand()*.48);
    rect("#fdbbdd38",x,y,rand()*52+9,2);rect("#ebb2e629",x+7,y-2,rand()*26,2);
  }
  function ridge(k,y0,col,bright){
    let noise=0;
    for(let x=0;x<w;x++){
      const a=x-cx+k*t*.46;
      noise=noise*.92+rand()*2-1;
      const y=y0-12*Math.sin(a*.052+k)-7*Math.sin(a*.105)-Math.abs(x-cx)*.07+noise;
      rect(col,x,y,1,h);rect(bright,x,y,1,1+rand()*3);
    }
  }
  ridge(1,base+3,"#695385","#e8a6ae");
  ridge(2,base+17,"#353663","#896692");
  // Central keep, gilded roofs and a final window answering Elowen.
  const flash=line>=9,stone="#211f49";
  function tower(dx,height,r){
    const x=cx+dx,y=base-height;
    rect(stone,x-r,y,2*r,height+4);rect("#48416b",x+1,y,r-1,height);
    rect("#997297",x+r-1,y,1,height);rect("#151735",x-r-1,y,2*r+2,3);
    for(let i=0;i<r*2+2;i++){
      const a=Math.floor(i/2);rect("#121537",x-a,y-r*2-2+i,2*a+1);
      rect("#bf88a0",x+a,y-r*2-2+i);
    }
    for(let j=4;j<height-2;j+=6)for(let i=-r+2;i<r;i+=4)
      rect((j+i)%3?"#121431":"#ffa582",x+i,y+j,1,3);
    if(dx===0){
      rect("#e8c383",x,y-r*2-9,1,8);rect("#e96272",x+1,y-r*2-9,7,3);
      if(flash){glow(x,y+6,24,"#ffca51");rect("#fffeca",x-1,y+4,3,5)}
    }
  }
  rect(stone,cx-29,base-10,58,14);
  for(const [x,y,r] of [[-14,25,4],[11,29,4],[0,39,6],[-24,17,4],[24,20,4],[-8,13,4],[7,12,4]])tower(x,y,r);
  rect("#0d102a",cx-3,base-6,6,9);
  const lake=base+23;
  for(let x=0;x<w;x++)rect("#191c42",x,base+Math.max(0,Math.abs(cx-x)-27)*.56-rand()*3,1,h);
  rect("#434679",0,lake,w,h);
  for(let y=lake;y<h;y++){
    const spread=5+(y-lake)*.28;
    rect(y%3?"#7874ac":"#f6a595",mx+(rand()-.5)*spread+Math.sin(y+t)*3,y,rand()*spread);
    for(let i=0;i<4;i++)rect("#938fc556",rand()*w,y,rand()*16);
  }
  function pine(x,y,size,col){
    rect(col,x,y-size,2,size+3);
    for(let j=1;j<size;j++){
      const a=Math.round(j*.22*(.7+rand()*.45));
      rect(col,x-a,y-size+j,2*a+1);
    }
  }
  for(let k=0;k<3;k++){
    const col=["#252550","#121936","#080e25"][k];
    for(let x=-10;x<w+16;x+=3){
      const px=x-(k+1)*pan*5;
      const y=lake+18+k*h*.12-Math.abs(px-cx)*.21+Math.sin(px*.06+k)*6;
      rect(col,px,y,4,h);
      if(Math.abs(px-cx)>w*.17)pine(px,y,Math.floor(8+rand()*12+k*13),col);
    }
  }
  if(line>=3&&line<9)rect("#b7c4dc25",0,0,w,h);
  if(!few)for(let i=0;i<32;i++){
    const x=rand()*w+Math.sin(i+t*.6)*4,y=base+(rand()*h-t*3+h*4)%h;
    rect("#f7c27b",x,y);
  }
  if(line>=6&&line<9){
    const x=cx+w*.18*Math.sin(t*.4),y=h*.47+Math.sin(t)*9;
    glow(x,y,16,"#ffbf49");rect("#fffbd1",x-3,y,7);rect("#fffbd1",x,y-3,1,7);
  }
  rect("rgba(0,0,0,"+(1-clamp(t/1.4))+")",0,0,w,h);
}
