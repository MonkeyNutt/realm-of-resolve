// Run from project root with node sanctuary/build-review.mjs
import fs from "node:fs";
const read=f=>fs.readFileSync(f,"utf8").replaceAll("\r","");
const html=read("sanctuary/review.html");
const art=read("art.js").split("export function creature")[0].replace(/^import .*$/gm,"").replaceAll("export ","");
const renderer=read("sanctuary/art.mjs").replaceAll("export ","");
const source=html.replace(/^import .*$/gm,"").replace('<script type="module">',()=>`<script type="module">
const hero=(()=>{const colors=["#fff8e0","#86ee82","#71c5ff","#dc96ff","#ffab52"];
${art}
return hero;})();
const fresh=()=>({skin:0,hair:0,dye:0,outfit:0,role:0,worn:{}});
${renderer}`);
fs.writeFileSync("sanctuary/review-offline.html",source);
