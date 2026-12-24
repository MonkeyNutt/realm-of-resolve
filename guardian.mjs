// Aurel is drawn in integer rows on a 48 × 48 sprite grid.
export const forms=["Dormant","Corrupted","Enraged","Purified"];
const plate=document.createElement("canvas");
plate.width=plate.height=48;
const pen=plate.getContext("2d");
function box(color,x,y,w=1,h=1){
  pen.fillStyle=color;pen.fillRect(Math.round(x),Math.round(y),w,h);
}
function diamond(col,x,y,r){
  for(let i=-r;i<=r;i++)box(col,x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1);
}
export function drawSpirit(c,x,y,t,form,large=false,pose=null){
  pen.clearRect(0,0,48,48);
  const stone=form===0,rage=form===2,clean=form===3,wisp=form===-1;
  const dark="#101329",base=stone?"#454b56":"#343057",rim=stone?"#969c92":"#faf2da";
  const steel=stone?"#717772":"#9dabbf",shade=stone?"#525862":"#546487";
  const gold=stone?"#747563":"#d79342",sun=stone?"#a2a58d":"#ffe797";
  const spark=stone?shade:rage?"#ff546e":"#31f6df",pale="#e5e0ec";
  const sway=Math.round(1.5*Math.sin(t/210));
  if(wisp){
    for(let j=0;j<5;j++)for(let i=0;i<15;i++){
      const a=Math.round(15+j*4+Math.sin(i/4+j+t/270)*(2+i/6));
      box(j%2?pale:"#998ed1",a,30+i,Math.max(1,6-Math.floor(i/3)));
    }
    for(let i=0;i<25;i++){
      const w=Math.round(Math.sqrt(1-Math.pow((i-12)/13,2))*14);
      box(dark,24-w,10+i,w*2);
      box(i<7?"#fffaf2":i<16?pale:"#aaa2cc",25-w,10+i,w*2-2);
    }
    for(const k of [-1,1]){
      for(let j=0;j<13;j++)box(j<6?"#d2c9da":"#988fbc",22+k*(10+Math.floor(j/3)),15-j,4-Math.floor(j/4),2);
      diamond("#fff9b4",23+k*19,14+sway*k,1);
    }
    diamond(dark,24,23,10);diamond("#594172",24,23,7);
    box("#fff4cf",22,18,4,11);box("#fb93e5",23,20,2,6);
    box("#fffef9",19,12,5,2);
  }else{
    const both=(color,l,y,w,h)=>{box(color,l,y,w,h);box(color,48-l-w,y,w,h)};
    // Crescent crown, broken while corrupted.
    for(let i=0;i<110;i++){
      if(!clean&&(i%29>23||i<11))continue;
      const a=i*Math.PI/55;
      box(gold,23+15*Math.cos(a),13+12*Math.sin(a),2,2);
      box(sun,23+15*Math.cos(a),13+12*Math.sin(a));
    }
    if(clean)diamond("#fffde3",24,2,2);
    for(let i=0;i<22;i++){
      const a=8-Math.floor(i/4);
      both(dark,a,22+i,14,1);
      both(clean?"#227782":rage?"#883355":base,a+1,22+i,13,1);
      if(i%6<4)both(gold,a+2,22+i,1,1);
    }
    both(dark,13,32,10,14);both(base,14,33,8,12);
    both(steel,14,36,7,4);both(shade,17,37,4,3);both(rim,14,36,3,1);
    both(dark,11,42,11,5);both(shade,12,43,9,2);both(gold,13,43,5,1);
    box(dark,12,18,24,15);box(steel,13,19,22,11);
    for(let j=0;j<5;j++){
      both(shade,13+j,23+2*j,7,2);both(rim,13+j,23+2*j,6,1);
    }
    both(dark,6,23,8,12);both(shade,7,23,6,11);
    both(gold,7,29,6,2);both(steel,7,26,4,2);both(base,8,32,5,3);
    for(let j=0;j<10;j++){
      const a=Math.max(3,10-j);
      both(dark,a-1,15+j,17-a,2);
      both(j<3?rim:j<6?steel:shade,a,15+j,15-a,1);
      both(gold,a,15+j,2,1);
    }
    both(sun,4,23,11,1);both(dark,10,20,2,1);
    both(gold,11,16,3,3);both(sun,12,16,1,2);
    box(dark,16,6,16,15);box(dark,18,4,12,17);
    box(steel,17,7,14,11);box(steel,19,5,10,4);
    box(shade,25,6,4,12);box(rim,19,6,4,1);box(rim,18,7,1,4);
    box(dark,17,11,14,6);box(base,19,16,10,4);
    both(spark,18,13,5,2);both(rim,19,13,3,1);
    box(gold,23,4,2,15);box(sun,23,5,1,9);
    both(shade,20,16,1,4);both(gold,16,10,2,8);
    for(let j=0;j<8;j++){
      both(gold,16-Math.floor(j/2),11-j,2,2);
      both(sun,16-Math.floor(j/2),11-j,1,1);
    }
    diamond(dark,24,25,7);diamond(gold,24,25,6);diamond(sun,24,25,5);
    diamond(base,24,25,4);diamond(spark,24,25,3);
    if(!stone)diamond("#faffdf",24,24,1);
    box(dark,18,33,12,7);box(gold,19,33,10,2);box(base,21,35,6,6);
    box(sun,23,34,2,6);
    // Long silver sword, held point down.
    if(!pose?.disarmed){
    box(dark,5,26,5,19);box(gold,6,26,3,7);box(dark,1,31,13,4);
    box(sun,2,32,11,1);box(gold,3,33,9,1);diamond(spark,7,32,1);
    box(rim,6,35,2,10);box(steel,8,35,1,9);box(rim,7,45);
    }
    if(pose?.offering){
      box(dark,1,22,10,6);box(steel,2,23,8,4);box(sun,2,23,8,1);
      box(gold,6,23,2,4);box(rim,1,21,2,4);
    }
    if(pose?.bow){box(steel,17,10,14,3);box(gold,18,13,12,1);box(spark,19,14,4,1);box(spark,25,14,4,1)}
    if(pose?.kneel){
      pen.clearRect(0,38,48,10);
      both(dark,11,36,12,4);both(steel,12,36,10,2);box(rim,12,36,7,1);
    }
    if(!stone&&!clean)for(let k=0;k<(rage?4:2);k++){
      for(let j=0;j<19;j++){
        const a=32+(k%3)*5+Math.round(3*Math.sin(j*.48+k+t/460))-Math.floor(j/4);
        const b=34-j-k*3;
        box("#897893",a-1,b,3,2);box(pale,a,b,2,1);
        if(j%6===2)box(rim,a+1,b-2,1,3);
      }
    }
    if(rage){
      for(const x of [6,39])for(let j=0;j<10;j++){
        const a=x+Math.round(Math.sin(t/120+j*.56)*1.6);
        box("#d33562",a,17-j,3,2);box("#ffc390",a+1,18-j,1,2);
      }
    }
    if(!stone)for(let j=0;j<12;j++){
      const a=(j*17+3)%46,b=45-(j*13+Math.floor(t/95))%44;
      if(a<7||a>40)box(clean?sun:rage?spark:pale,a,b,1,2);
    }
  }
  const size=large?(wisp?57:88):(wisp?21:32);
  if(pose?.dissolve)for(let j=0;j<48;j++)for(let i=0;i<48;i++){
    if(((i*73+j*53+i*j)%101)/101<pose.dissolve)pen.clearRect(i,j,1,1);
  }
  c.imageSmoothingEnabled=false;
  c.drawImage(plate,Math.round(x-size/2),Math.round(y-size+(wisp?sway:0)),size,size);
}

export function rays(c,t,width,height,restored=false,low=false){
  c.save();
  for(let n=0;n<4;n++){
    c.fillStyle=restored?"#ffed9238":"#ffd57a1e";
    const a=width*(.17+n*.27)+Math.sin(t/1100+n)*4;
    c.beginPath();c.moveTo(a,0);c.lineTo(a+11,0);
    c.lineTo(a-height*.4+25,height);c.lineTo(a-height*.4,height);c.fill();
  }
  for(let i=0;i<(low?5:42);i++){
    c.fillStyle=i%3?"#fff5b598":"#fffdef";
    c.fillRect((i*137)%width,Math.floor((i*23+height-t/95%height)%height),1,2);
  }
  c.restore();
}
