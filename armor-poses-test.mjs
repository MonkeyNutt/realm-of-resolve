import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,visit,ready,js,errors,size})=>{
 await size(390,844);await visit("?arsenal=armor-final");await ready("#gearFilter");
 const data=await js(`(async()=>{
  const {ready,applySet}=await import("./armor.mjs"),{render}=await import("./armor-art.mjs"),{hero}=await import("./art.js");
  const g=JSON.parse(localStorage.getItem(demoSlot)).game;
  const canvas=w=>Object.assign(document.createElement("canvas"),{width:w,height:w});
  const e=canvas(80),actor=canvas(48),edges=[],blank=[],same=[];
  const start=performance.now();
  for(const d of ready){
   if(!applySet(g,d))throw Error("Could not equip "+d.id);g.armor.helmet=false;
   const views=new Set();
   for(let dir=0;dir<4;dir++){
    render(e,Array(6).fill(d.art),{dir,t:1,fx:false});
    views.add(e.toDataURL());
    const px=e.getContext("2d").getImageData(0,0,80,80).data;
    if(!px.some(v=>v))blank.push(d.id);
    if(px.some((v,i)=>i%4===3&&v&&(i<320||i>=25280||i%320===3||i%320===319)))edges.push([d.id,dir]);
    render(e,Array(6).fill(d.art),{dir,t:.5,safe:true,walking:true,burst:.9});
    const portrait=(hair,dye)=>{
     hero(actor,{...g,hair,dye},1050,dir===2,[0,1,0,-1][dir],2,1.1);
     return actor.toDataURL();
    };
    const covered=portrait(2,0);
    if(covered!==portrait(4,5))throw Error("Hair visible: "+d.id+" "+dir);
    if(d===ready[20]){
     // The compact town sprite used to expose the scalp above the helmet.
     const crown=skin=>{
      hero(actor,{...g,skin},1200,dir===2,[0,1,0,-1][dir]);
      return actor.getContext("2d").getImageData(12,0,24,11).data.join();
     };
     if(crown(0)!==crown(1))throw Error("Scalp above helmet: "+dir);
    }
    if(d===ready[0]){
     g.armor.helmet=true;
     if(portrait(2,0)===portrait(4,5))throw Error("Hair missing without helmet");
     g.armor.helmet=false;
    }
   }
   if(views.size<4)same.push(d.id);
  }
  const draw=who=>{
   const begin=performance.now();
   for(let j=0;j<240;j++)hero(actor,who,j*16,false,0,j%3-1);
   return (performance.now()-begin)/240;
  };
  return {sets:ready.length,ms:performance.now()-start,edges,blank,same,base:draw({...g,armor:null}),armored:draw(g),heap:performance.memory?.usedJSHeapSize};
 })()`);
 console.log(data);assert.equal(data.sets,209);assert.deepEqual(data.blank,[]);assert.deepEqual(data.edges,[]);assert.deepEqual(errors,[]);
});
