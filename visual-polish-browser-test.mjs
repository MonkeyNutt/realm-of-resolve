import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,click,ready,wait,js,shot,errors})=>{
 const open=async page=>{await visit("?polish="+page);await ready(".inside");await wait(220)};
 const action=a=>click('[data-a="'+a+'"]');
 const fits=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
 await size(360,800);await open("inventory");await shot("items");await fits();
 const result=await js(`(async()=>{
   const {hero}=await import("./art.js"),{drawPet}=await import("./sanctuary/display.mjs");
   const g=JSON.parse(localStorage.getItem(demoSlot)).game;
   const c=document.createElement("canvas");c.width=c.height=48;
   for(const [back,side] of [[false,0],[true,0],[false,1],[false,-1]]){
     for(const role of [0,2,4,9]){
       const pixels=new Set();
       for(let hair=0;hair<7;hair++){
         hero(c,{...g,hair,dye:hair%6,role,worn:role?{}:{0:g.gear[0]}},500,back,side);
         pixels.add(c.toDataURL());
       }
       if(pixels.size!==1)return "hair leak "+role+" "+side;
     }
   }
   for(const size of [48,96]){
     c.width=c.height=size;
     for(let id=0;id<18;id++)for(let tier=0;tier<5;tier++){
       drawPet(c,id+"/"+tier,0,{silhouette:"#77ccff",bg:1});
       const bytes=c.getContext("2d").getImageData(0,0,size,size).data;
       let rim=0,body=0;
       for(let i=3;i<bytes.length;i+=4){
         if(bytes[i]===255)body++;
         else if(bytes[i]>0)rim++;
       }
       if(!rim||!body||bytes[3]||body+rim>size*size*.9)return "invalid mask "+id+"/"+tier;
     }
   }
   return "ok";
 })()`);
 assert.equal(result,"ok");
 await action("viewItem 0");await action("wear 0");await shot("helmet");
 await js("document.querySelector('details').open=true");await action("viewWorn 0");await action("removeGear 0");
 assert(await js("JSON.parse(localStorage.getItem(demoSlot)).game.hair===2"));
 await open("pets");await shot("species");await action("san view:2/0");await action("san view:2/4");await wait(300);await shot("locked");
 assert(await js("document.querySelector('.unseen').getContext('2d').getImageData(0,0,1,1).data[3]===0"));
 await action("san tab:2");await action("san tab:4");await fits();
 await size(320,640);await open("stores");await fits();await shot("materials");
 assert.equal(await js("document.querySelectorAll('.benchCard .itemStamp').length"),18);
 await open("shop");await fits();await open("alchemy");await fits();await open("dungeons");await action("start 0");await fits();await shot("packing");
 await size(1280,800);await open("inventory");await fits();
 assert(!errors.length,errors.join(" "));console.log("PASS covered hair in four directions, unequip, 180 silhouette renders, Sanctuary, 18 materials, shops, preparation, mobile and desktop");
});
