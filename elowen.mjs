// Original pixel shapes on a 48-unit grid. Scan lines keep all edges hard.
export const expressions=["Curious","Happy","Concerned","Serious","Excited","Mysterious"];
export const poses=["Hover","Talk","Point","Celebrate","Worry","Laugh","Think","Appear","Depart","Castle","Spin"];
function polygon(c,color,...points){
  const ys=points.filter((_,i)=>i%2);
  c.fillStyle=color;
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
    const xs=[];
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
      const a=points[i+1],b=points[j+1];
      if((a>y)!==(b>y))xs.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)));
    }
    xs.sort((a,b)=>a-b);
    for(let i=0;i<xs.length;i+=2)c.fillRect(xs[i],y,xs[i+1]-xs[i],1);
  }
}
export function spirit(canvas,t,face="Curious",pose="Hover",quiet=false,few=false,portrait=false){
  const c=canvas.getContext("2d"),w=canvas.width;
  c.clearRect(0,0,w,w);
  const time=quiet?1.4:t,cycle=time%3,blink=!quiet&&time%4.1<.13;
  const p=(color,...pts)=>polygon(c,color,...pts);
  const box=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const ink="#090a24",shade="#222052",blue="#403888",lit="#7063c7",rim="#a5adff",gold="#efab50",sun="#fff1a1",ice="#72fff0";
  const bob=quiet||portrait?0:Math.round(Math.sin(time*2.8)*1.5);
  const joy=pose==="Celebrate"||pose==="Laugh";
  c.save();
  if(portrait){c.scale(1.5,1.5);c.translate(-8,-4)}
  else if(w!==48)c.scale(w/48,w/48);
  c.translate(0,bob+(joy&&!quiet?Math.round(Math.sin(time*10)):0));
  if(pose==="Spin"&&!quiet){
    c.translate(24,0);c.scale(Math.cos(time*4),1);c.translate(-24,0);
  }
  const hem=quiet?0:Math.round(Math.sin(time*3)*2);
  // Split, wind-torn mantle and folded lining.
  p(ink,16,23,32,23,37,35,42+hem,40,34,39,35,44,28,41,25,46,20,42,13,45,15,39,6+hem,41,12,34);
  p(shade,17,25,31,25,36,36,39+hem,39,32,37,33,42,28,39,25,44,20,40,15,43,17,37,10+hem,39);
  p(blue,17,27,23,29,16,39,11+hem,38);
  p(lit,18,28,19,30,14+hem,37,11+hem,38);
  p(blue,26,29,31,27,36+hem,38,31,36,32,40);
  p(lit,22,30,25,31,22,40,19,39);
  p("#171438",24,32,28,40,25,44);
  for(const side of [-1,1]){
    c.save();
    if(side===-1){c.translate(48,0);c.scale(-1,1)}
    let y=joy?20:pose==="Point"&&side===1?26:33;
    let x=joy?42:pose==="Point"&&side===1?44:36;
    if(pose==="Think"&&side===1){x=29;y=26}
    p(ink,28,26,32,26,x+2,y-2,x+2,y+3,31,34);
    p(blue,30,27,32,27,x,y-1,x,y+2,31,33);
    box(gold,x-2,y-1,2,4);box(ice,x,y-2,3,4);box("#edfffc",x+1,y-2,2,2);
    c.restore();
  }
  // Hood peak bends to one side. Gold stitching follows the opening.
  p(ink,6,23,10,13,16,7,26,2,36,4,39,9,33,8,37,14,41,24,35,29,26,32,16,30,8,27);
  p(blue,7,23,11,13,17,7,26,3,35,5,37,8,30,7,36,15,40,24,34,28,25,31,16,29,9,26);
  p(lit,8,23,12,12,17,7,26,3,34,5,25,5,17,11);
  p(rim,11,15,17,7,26,3,27,4,18,8);
  p(shade,28,6,35,15,39,24,33,28,23,30,11,26,22,23);
  p(gold,9,24,15,15,23,9,31,14,38,24,25,30);
  p(sun,11,22,15,15,23,9,22,11);
  p(ink,10,24,16,16,23,11,31,16,37,24,25,29);
  p("#121337",13,24,23,18,34,24,25,28);
  p(gold,20,10,23,6,26,10,23,14);
  box(ice,22,9,2,3);box(sun,23,8,1,2);
  const gaze=pose==="Castle"?-3:pose==="Point"?2:0;
  for(const i of [-1,1]){
    const x=22+5*i+gaze,y=19+(face==="Curious"&&i===1?-1:0);
    const closed=face==="Happy"||pose==="Laugh";
    const tall=face==="Excited"?6:face==="Mysterious"?2:5;
    if(blink||closed){
      box(ice,x,y+2,4,1);
      if(closed){box(ice,x-1,y+3,1,2);box(ice,x+4,y+3,1,2)}
    }else{
      box("#155776",x-1,y-1,6,tall+2);
      box("#1fdaca",x,y,4,tall);
      box("#bcfff8",x+1,y,2,tall-1);
      if(["Concerned","Serious"].includes(face)||pose==="Worry"){
        const low=(i===1)===(face==="Serious");
        box(ink,x+(low?0:2),y-1,2,3);
      }
      if(face==="Excited"){box(sun,x-1,y+2,6,1);box(sun,x+2,y-1,1,7)}
    }
  }
  if(pose==="Talk")box(ice,23+gaze,25,2,quiet?1:1+Math.round((Math.sin(time*23)+1)/2));
  if(joy||face==="Happy"){box("#e989ad",15,24,3,1);box("#e989ad",30,24,3,1)}
  p(gold,14,28,24,30,34,27,25,33,23,33);
  p(sun,20,31,24,28,28,31,24,36);
  p("#1bc2c5",22,31,24,29,26,31,24,34);
  box("#fff",23,30,1,2);
  if(pose==="Think"){box(ice,27,26,3,3);box(sun,28,29,2,1)}
  if(!quiet&&(pose==="Appear"||pose==="Depart")){
    const edge=48*Math.min(1,cycle/2);
    if(pose==="Appear")c.clearRect(0,-2,48,50-edge);
    else c.clearRect(0,48-edge,48,50);
  }
  c.restore();
  if(!few&&!portrait)for(let i=0;i<12;i++){
    const x=(7+17*i+Math.round(Math.sin(time+i)*4))%46,y=45-Math.floor((time*7+i*13)%41);
    if(x>12&&x<36&&y<36)continue;
    box(sun,x,y,1,1);
    if(i%3===0){box(gold,x-1,y,3,1);box(sun,x,y-1,1,3)}
  }
}
