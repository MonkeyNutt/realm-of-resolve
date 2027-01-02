// Original pixel stamps. Each row uses . for air, 1–4 for shade to shine,
// 5–6 for brass and 7 for the translucent glass highlights.
const flask="...5555/...6115/....77/....77/...7777/..744227/.74222217/.73322217/.73222117/..721117/...7777";
const shapes={
 potion:flask,ether:"...5555/...6115/....77/....77/..777777/..742217/..732217/..732217/..722117/..721117/..777777",
 herb:"........33/..33...342/..243.3421/...221321/....211/..3..13.33/.342.13221/.3222111/...112/....1/....1",
 gold:"...33333/..3444322/.342222321/.321331221/.321241221/.321241221/.321111221/.322222121/..3222121/...11111",
 energy:"......333/.....343/....343/...342/..3422222/.3322221/....221/...221/..21/.1",
 egg:"....33/...3432/..343322/..355622/.33566521/.32255221/.35322221/.32522321/..322221/...1111",
 dust:".....4/..3.343/.....4..3/...5555/...7117/..722337/.73442317/.73324317/.73233217/..711117/...7777",
 loot:"..555555/ .56655551/.552662551/.511551151/.555555551/..1116611/..5215515/..5211115/..5555555",
 gem:"....33/...3432/..334321/.32343211/.32243211/..223211/...2211/....11",
 wood:".......33/......321/..3..321/..21321/...321/..32121/.343112/.4231/.231",
 ore:".....33/...33322/..3422221/..32213321/.321134321/.211132211/..1111111",
 silk:"...555555/....1332/...344332/..34433321/..33222321/..23333221/...122221/....1111/...555555",
 ash:"......3/...2/.......2/....33/..332132/.34223221/3321132111",
 bone:".......33/......3432/......3321/.....321/....321/...321/..321/.3321/3432/.221",
 resin:".....3/....33/....322/...3422/..342221/..322221/.33222211/.32221121/..221111/...1111",
 root:".......3/...3..32/....232/.....21/...33211/..321..21/.21....21/..1...21/.1.....1",
 fur:"..33..33/..2323321/...34221/..3432321/.332322221/.322322121/..2122121/..11.11.1",
 bar:"....333333/...3444432/..33333321/.322222211/122222211/11111111",
 ice:".....33/...33432/..3433221/.34233321/.32332221/.23322211/..222211/...1111",
 bloom:"....33/.33.42.33/.34222321/..226521/3325652233/..225521/..321321/..21..21",
 fire:".....3/.....23/..3..232/..232232/.23223221/.32234221/.22344211/..234211/...1211",
 reed:".....33.3/...3.42.2/...2.32.2/.3.2.2.2/..22.2.2/...2121/....21/....21/....1",
 scale:"...33333/..3422332/.342322221/.323232121/.232322211/..2232211/...22211/....111",
 helm:"...33333/..3425222/.342252221/.333565333/.211151112/.21..5..12/.21.....12/.1.......1",
 chest:"..33...33/.342555232/34222522232/12233533221/..3235322/..3225221/..2225221/..5555555",
 legs:"..5556555/..3332221/..3422221/..3221221/..321.221/..321.221/..221.121/..111.111",
 boots:"..33..33/..52..52/..32..32/..21..21/.321.321/3421.3421/1111.1111",
 glove:"...3.3.3/.3.3.3.3/.3232322/.3423222.3/.332222221/..2222211/...55551/...32221",
 blade:"........33/.......343/......3431/.....3431/....3431/.5.3431/..5531/...55/..21.5/.51",
 shield:"....55/.55566555/.53255215/.53255215/.55566555/.53255215/..525515/...5555/....55",
 jewel:"5........5/.5......5/..5....5/...5555/....65/...3432/..342221/...2221/....11",
 ring:"...3333/..344322/.55222155/65.1111.51/65......51/.65....51/..555551",
 cape:"...55655/...33221/..343221/..3232221/..3232121/.322321221/.322221221/33221122111"
};
const materials=[
 ["wood","ac7751"],["ore","8fac9c"],["gem","ceadff"],
 ["ash","bfb3ce"],["bone","edcf9a"],["silk","91cddd"],
 ["root","97c456"],["resin","f5ad3c"],["gem","41ecad"],
 ["fur","a1d8f5"],["bar","6abef7"],["ice","6af0ff"],
 ["bloom","ff644e"],["ore","956ab2"],["fire","ff9239"],
 ["reed","f4cf84"],["bar","bc96fc"],["scale","ed684f"]
];
const slots=["helm","chest","legs","boots","glove","blade","shield","jewel","ring","ring","cape"];
const palette={potion:"f33c5c",ether:"368cff",herb:"68ce5a",gold:"ffb437",energy:"ffd02e",egg:"a587ed",dust:"cf81fa",loot:"b77041"};
const cache=new Map();
export function item(key,tint){
 if(!Object.hasOwn(shapes,key))return "";
 const color=tint||palette[key]||"99b4d9",id=key+color;
 if(cache.has(id))return cache.get(id);
 const shade=n=>"#"+color.match(/../g).map(v=>Math.max(0,Math.min(255,parseInt(v,16)+n)).toString(16).padStart(2,"0")).join("");
 const colors=["#110d21",shade(-80),shade(-22),shade(27),"#fffada","#d68735","#ffe187","#c1eefc"];
 const rows=shapes[key].split("/").map(s=>s.trim()),w=Math.max(...rows.map(s=>s.length));
 const paths=colors.map(()=>[]);
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{
   if(v===".")return;
   const a=x+Math.floor((14-w)/2),b=y+Math.floor((14-rows.length)/2);
   paths[0].push("M"+(a-1)+" "+(b-1)+"h3v3h-3z");
   paths[+v].push("M"+a+" "+b+"h1v1h-1z");
 }));
 const svg='<svg aria-hidden="true" class="itemStamp" data-item="'+key+'" viewBox="0 0 14 14" shape-rendering="crispEdges">'+
   paths.map((p,i)=>p.length?'<path fill="'+colors[i]+'" d="'+p.join("")+'"/>':"").join("")+'</svg>';
 cache.set(id,svg);
 return svg;
}
export const material=id=>materials[id]?item(...materials[id]):"";
import {sampleIndex,sprite} from "./weapon-samples.mjs";
import {piece} from "./armor.mjs";
import {icon as armorIcon} from "./armor-art.mjs";
const stamps=new Map();
let soft=false;
export function armorSafety(value){soft=!!value}
export function armorStamp(p){
 const key=(soft?"soft/":"")+p.id;
 if(!stamps.has(key))stamps.set(key,armorIcon(p.set.art,p.index,soft).toDataURL());
 return '<img class="itemStamp" style="image-rendering:pixelated" alt="" src="'+stamps.get(key)+'">';
}
export function equipment(it){
 const p=piece(it);
 if(p&&typeof document!=="undefined")return armorStamp(p);
 const id=it.slot===5&&it.weaponId?sampleIndex(it.weaponId):-1;
 if(id>=0&&typeof document!=="undefined"){
   if(!stamps.has(id)){
     const c=Object.assign(document.createElement("canvas"),{width:32,height:32});
     sprite(c,id);stamps.set(id,c.toDataURL());
   }
   return '<img class="itemStamp" style="image-rendering:pixelated" alt="" src="'+stamps.get(id)+'">';
 }
 return generic(it);
}
const generic=it=>item(slots[it.slot],["acbada","7ddf89","64afff","c489ff","ffab43"][it.tier]);
