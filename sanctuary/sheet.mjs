import fs from "node:fs";
import {render,artKey} from "./art.mjs";
import {species,tiers} from "./model.mjs";
const html=`<!doctype html><meta charset="utf-8"><title>Sanctuary · 90 companions</title>
<style>body{background:#18172b;color:#f8d58f;font:15px Georgia;margin:16px}main{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}section{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;background:#302e49;border-radius:9px}b{grid-column:1/-1;padding-top:6px}canvas{width:100%;image-rendering:pixelated}small{font:12px Arial;color:white}</style>
<main>${species.map((name,i)=>'<section><b>'+name+'</b>'+tiers.map((tier,j)=>'<div><canvas width="96" height="96" data-i="'+i+'" data-t="'+j+'"></canvas><small>'+tier+'</small></div>').join('')+'</section>').join('')}</main>`;
const renderer=fs.readFileSync("sanctuary/art.mjs","utf8").replaceAll("export ","");
fs.writeFileSync("../Companion-Atlas.html",html+'<script type="module">'+renderer+`
for(const c of document.querySelectorAll('canvas'))c.getContext('2d').putImageData(new ImageData(render(artKey(+c.dataset.i),+c.dataset.t),96,96),0,0);
</script>`);
