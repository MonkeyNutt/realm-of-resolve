// Coordinates are native sprite pixels. Each cut follows a joint or a free-floating part.
export const roster=[
  ["Valthor","Gilded Sentinel","Might","I","Heaven's Descent","#ffbf56",128,11,-2],
  ["Thornmaw","Verdant Beast","Life","II","Rootquake","#ace66c",192,0,-9],
  ["Raikora","Thunderfang","Tempest","II","Thunderstep","#68eaff",192,4,-6],
  ["Malachar","Forbidden Scholar","Wisdom","IV","Knowledge Unbound","#fa78c8",128,10,0],
  ["Kronvek","Iron Arbiter","Order","III","Mechanical Judgment","#ffad64",192,6,0],
  ["Nihlyx","Impossible One","Fate","VI","Probability Collapse","#ce93ff",256,10,-2],
  ["Equinox","Divided Sovereign","Harmony","VI","Perfect Equilibrium","#ffdda0",256,13,-2]
].map(([name,title,domain,rank,attack,color,n,x,y])=>({name,title,domain,rank,attack,color,n,x,y,id:name.toLowerCase()}));

const rigs={
  valthor:[
    [78,34,0,0,.075,[68,1,94,1,87,32,76,34,70,27]],
    [79,80,0,0,.052,[79,79,104,92,103,119,84,119,79,96]]
  ],
  thornmaw:[
    [45,111,0,0,.10,[17,105,34,113,46,107,46,119,29,130,17,122]],
    [98,74,0,0,.075,[88,69,91,56,119,56,117,74,99,72]]
  ],
  raikora:[
    [137,94,0,0,.13,[126,90,152,79,103,80,99,35,171,35,173,103,142,97]],
    [46,93,0,0,.14,[40,88,45,69,62,58,56,85]]
  ],
  malachar:[
    [27,31,0,3,.065,[1,13,42,13,38,40,16,39,2,36]],
    [74,63,0,0,.07,[78,54,102,58,101,114,77,101,82,81]]
  ],
  kronvek:[
    [34,108,3,5,.14,[2,74,39,78,61,98,55,142,2,140]],
    [147,108,-3,5,-.14,[122,99,145,78,181,76,181,141,121,141]]
  ],
  nihlyx:[
    [38,121,4,6,.09,[3,89,63,86,66,117,54,150,8,155]],
    [196,122,-4,6,-.11,[170,84,229,91,227,151,172,149]],
    [58,57,3,6,0,[46,44,68,44,66,66,46,66]],
    [176,61,-4,5,0,[166,48,190,48,190,73,166,73]],
    [40,162,2,5,0,[27,151,51,151,51,173,27,173]],
    [185,159,-3,4,0,[175,149,197,149,197,171,175,171]],
    [121,183,0,0,.13,[116,179,133,184,131,234,111,234,115,205]]
  ],
  equinox:[
    [72,71,0,0,.065,[2,1,87,1,81,39,63,66,52,95,28,113,8,170,2,170]],
    [154,71,0,0,-.065,[142,1,226,1,231,181,197,141,181,94,165,75,145,49]]
  ]
};
function surface(n){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=n;
  return canvas.getContext("2d");
}
export async function prepare(a){
  const img=new Image();
  img.src="sprites/"+a.id+".png";
  await img.decode();
  const body=surface(a.n);
  body.drawImage(img,0,0);
  a.body=body.canvas;
  a.parts=rigs[a.id].map(([x,y,dx,dy,angle,points])=>{
    const part=surface(a.n);
    for(const c of [part,body]){
      c.save();
      c.beginPath();
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.clip();
      if(c===part)c.drawImage(img,0,0);
      else c.clearRect(0,0,a.n,a.n);
      c.restore();
    }
    return {x,y,dx,dy,angle,img:part.canvas};
  });
}
const tau=2*Math.PI;
export function render(c,a,t,shadow,quiet,mature){
  const {id,n,color}=a,phase=t*tau/6;
  c.clearRect(0,0,n,n);
  c.save();
  c.imageSmoothingEnabled=false;
  c.translate(a.x,a.y+(/malachar|kronvek|nihlyx|equinox/.test(id)?Math.round(3*Math.sin(phase*2)):0));
  c.drawImage(a.body,0,0);
  a.parts.forEach(({x,y,dx,dy,angle,img},i)=>{
    const wave=Math.sin(phase*(id==="valthor"?5:2)+(id==="equinox"?0:i*1.65));
    c.save();
    c.translate(x+Math.round(dx*wave),y+Math.round(dy*wave));
    c.rotate(angle*wave);
    c.drawImage(img,-x,-y);
    c.restore();
  });
  const dot=(x,y,w=1,h=w,ink=color)=>{
    c.fillStyle=ink;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  };
  if(!mature&&!shadow&&id==="nihlyx")veil(c,false);
  if(shadow){
    c.globalCompositeOperation="source-in";
    dot(-n,-n,n*3,n*3,"#080818");
  }else if(!quiet){
    if(id==="kronvek"){
      for(const x of [64,117])for(let i=0;i<12;i++){
        const r=i*tau/12+phase*(x===64?1:-1);
        dot(x+20*Math.cos(r),58+20*Math.sin(r),2,2,"#ffdc85");
      }
    }
    if(id==="raikora"&&t%2<.38){
      for(let i=0;i<26;i++)dot(63+i,145-i*.47+Math.round(Math.sin(i*.54+t*18)*2),2,1,"#c5ffff");
    }
    if(id==="malachar")for(let i=0;i<5;i++){
      const r=phase+i*tau/5;
      dot(58+Math.sin(r)*5,29+Math.cos(r)*4,2,1);
    }
    if(id==="nihlyx")dot(117+Math.sin(phase)*3,78,2,10,"#320330");
    const [x,y]=({valthor:[78,20],thornmaw:[106,67],raikora:[145,68],malachar:[26,30],kronvek:[90,153],nihlyx:[115,205],equinox:[113,86]})[id];
    for(let i=0;i<12;i++){
      const f=(t/2+i/12)%1;
      c.globalAlpha=Math.sin(f*Math.PI)*.9;
      dot(x+Math.sin(i*17+f*3)*(id==="valthor"?9:22),y-f*Math.min(y,30),i%3?1:2,2,id==="equinox"&&i%2?"#dc8cff":color);
    }
  }
  c.restore();
}

// Replace the open maw with a star field in the reduced-horror version.
export function veil(c,portrait){
  const x=portrait?129:119,y=portrait?175:113,w=portrait?64:21,h=portrait?53:17;
  c.save();
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,tau);
  c.clip();
  const g=c.createRadialGradient(x,y,1,x,y,w);
  g.addColorStop(0,"#472a80");
  g.addColorStop(.6,"#090725");
  g.addColorStop(1,"#311546");
  c.fillStyle=g;
  c.fillRect(x-w,y-h,2*w,2*h);
  c.fillStyle="#b5faff";
  for(let i=0;i<w;i++)c.fillRect(x+i*43%(2*w)-w,y+i*31%(2*h)-h,1,1);
  c.fillRect(x-1,y-h*.4,2,h*.8);
  c.fillRect(x-w*.24,y-1,w*.48,2);
  c.restore();
}
