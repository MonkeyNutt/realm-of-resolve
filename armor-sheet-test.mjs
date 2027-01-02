import {runBrowser} from "./guardian-browser.mjs";
import {writeFileSync} from "node:fs";
await runBrowser(false,async({visit,js,assert,ready,errors})=>{
 await visit("armor-review.html");await ready("#save[href]");
 const output=await js(`(async()=>{
  const {sets}=await import("./armor.mjs"),{icon,render}=await import("./armor-art.mjs");
  const page=document.createElement("canvas"),e=document.createElement("canvas");e.width=e.height=80;
  const all=[...sets.values()].filter(d=>["standard","seasonal","boss","divine","legacy","tutorial"].includes(d.group));
  all.sort((a,b)=>["standard","seasonal","boss","divine","legacy","tutorial"].indexOf(a.group)-["standard","seasonal","boss","divine","legacy","tutorial"].indexOf(b.group));
  const pairs=new Set();
  for(const d of all.filter(d=>d.group!=="standard")){
   const look=Array(6).fill(d.art),weapon=document.createElement("canvas");
   render(e,look,{t:1});const plain=e.toDataURL();
   render(e,look,{t:1,weapon});
   if(plain===e.toDataURL())throw Error("Missing Resonance "+d.id);
   pairs.add(d.visual.weapon);
  }
  const images=new Map(),dups=[],blanks=[],cut=[];
  for(const d of all)for(const p of d.parts){
   const tile=icon(d.art,p.index),key=tile.toDataURL();
   if(images.has(key))dups.push([images.get(key),p.id]);images.set(key,p.id);
   if(!tile.getContext("2d").getImageData(0,0,40,40).data.some(v=>v))blanks.push(p.id);
  }
  window.sheet=(start,end,cols,zoom)=>{
   const W=zoom*80,H=W+20;
   page.width=W*cols;page.height=H*Math.ceil((end-start)/cols);
   const c=page.getContext("2d");c.imageSmoothingEnabled=false;
   c.fillStyle="#15162b";c.fillRect(0,0,page.width,page.height);
   all.slice(start,end).forEach((d,i)=>{
    const x=i%cols*W,y=Math.floor(i/cols)*H;
    render(e,Array(6).fill(d.art),{t:1});
    c.drawImage(e,x,y,W,W);c.fillStyle="#ffe4b3";c.textAlign="center";c.font="16px label";
    c.fillText(d.name,x+W/2,y+W+6,W-5);
   });return page.toDataURL().split(",")[1];
  };
  return {n:all.length,pairs:pairs.size,icons:images.size,dups,blanks};
 })()`);
 console.log(output);
 for(const [name,a,b,n,z] of [["standard",0,140,7,2],["seasons",140,152,3,3],["boss",152,176,4,2],["divine",176,196,5,2],["legacy",196,209,4,2]]){
  const data=await js("sheet("+[a,b,n,z]+")");
  if(process.argv.includes("--shots"))writeFileSync("../armor-"+name+".png",Buffer.from(data,"base64"));
 }
 assert.equal(output.pairs,69);assert.equal(output.icons,1254);assert.deepEqual(output.blanks,[]);assert.deepEqual(errors,[]);
});
