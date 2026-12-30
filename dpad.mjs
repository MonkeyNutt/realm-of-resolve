// Single-thumb cross. A press can roll onto the next direction without lifting.
export function dpad(el,on,move,grid=false){
  const dirs=[["up",0,-1],["right",1,0],["down",0,1],["left",-1,0]];
  el.classList.add("dpad");
  el.setAttribute("role","group");
  el.setAttribute("aria-label","Movement");
  el.innerHTML=dirs.map(([name],i)=>'<button type="button" data-dir="'+i+'" aria-label="Move '+name+'"></button>').join("");
  let active=-1,pointer=null,timer;
  function set(i){
    if(i===active)return;
    clearTimeout(timer);
    el.children[active]?.classList.remove("pushed");
    active=i;
    el.children[i]?.classList.add("pushed");
    move(i<0?[0,0]:dirs[i].slice(1),dirs[i]?.[0]);
  }
  function reset(){pointer=null;set(-1)}
  function track(e){
    if(e.pointerId!==pointer)return;
    const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
    const r=Math.max(Math.abs(x),Math.abs(y));
    set(r<.13||r>.58?-1:Math.abs(x)>Math.abs(y)?x<0?3:1:y<0?0:2);
  }
  on(el,"pointerdown",e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();pointer=e.pointerId;el.setPointerCapture(pointer);track(e);
  });
  on(el,"pointermove",track);
  on(el,"pointerup",e=>{
    if(e.pointerId!==pointer)return;
    pointer=null;
    if(grid)reset();else timer=setTimeout(reset,35);
  });
  for(const event of ["pointercancel","lostpointercapture"])on(el,event,e=>{if(e.pointerId===pointer)reset()});
  on(el,"click",e=>{
    if(e.detail||pointer!==null||!e.target.hasAttribute("data-dir"))return;
    set(Number(e.target.dataset.dir));timer=setTimeout(reset,grid?45:120);
  });
  on(el,"contextmenu",e=>e.preventDefault());
  on(window,"blur",reset);
  return reset;
}
