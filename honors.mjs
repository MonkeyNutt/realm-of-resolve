import {domains,colors,honors,guardian,roster} from "./domains.mjs";
function add(parent,tag,text="",cls=""){
  const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e;
}
export function finale(parent,done,still=false){
  const d=add(parent,"dialog","","ascension"),art=add(d,"div","","constellation");
  const h=add(d,"h2"),p=add(d,"p"),next=add(d,"button","Continue");
  const chapters=[["The seven awaken","Seven monuments answer. The Celestial Scales come to rest."],
    ["The Ascendant","Forty-two voices speak as one. We remember every time you returned."],
    ["Perfect Equilibrium","One radiant wing. One of shadow. Both are yours to carry."],
    ["Realm of Resolve","Divine Guardians / The Celestial Balance\nWith thanks to the adventurer who walked these bridges."],
    ["Beyond the last bridge","In the silence beyond the seventh domain, something draws breath."]];
  let i=0;
  function draw(){
    art.replaceChildren();h.textContent=chapters[i][0];p.textContent=chapters[i][1];
    d.dataset.chapter=i;d.classList.toggle("still",still);
    if(i===1)for(const [n,m]of roster.flat().entries()){
      const img=add(art,"img");img.src="divine/"+m.id+"-portrait.png";img.alt=m.name;img.style.animationDelay=n*.045+"s";
    }
    else if(i===0)for(const [j,domain] of domains.entries()){
      const rune=add(art,"span",domain);rune.style.color=colors[j];rune.style.animationDelay=j*.21+"s";
    }
    else add(art,"div","","horizon");
    if(i===4)next.textContent="Return";
  }
  next.onclick=()=>{if(++i<chapters.length)draw();else{d.remove();done()}};
  d.oncancel=()=>d.remove();draw();d.showModal();
}
export function collection(parent,d,save,still=false){
  const h=honors(d),display=d.display||{};
  const box=add(parent,"details","","divineCollection");add(box,"summary","Honors / "+h.count+" of 42");
  box.open=!!h.endingPending;
  if(h.count===42){
    const replay=add(box,"button",d.endingSeen?"Replay the ending":"Witness the balance");
    replay.onclick=()=>finale(parent,()=>save({endingSeen:true,endingPending:false}),still);
  }
  function choose(key,label,values,current){
    const line=add(box,"label",label+" "),sel=add(line,"select");
    for(const v of ["",...values]){const o=add(sel,"option",v||"None");o.value=v;o.selected=current===v}
    sel.onchange=()=>save(key==="aura"?{aura:sel.value||null}:{display:{...display,[key]:sel.value||null}});
  }
  choose("aura","Aura",h.auras,d.aura);
  choose("title","Title",h.titles,display.title);
  choose("background","Background",h.backgrounds,display.background);
  choose("border","Border",h.borders,display.border);
  const selected=display.seals||[];
  add(box,"p","Featured seals / "+selected.length+" of 3");
  const grid=add(box,"div","","sealGrid");
  for(const v of d.victories.filter(v=>v.seal)){
    const k=v.stat*6+v.rank,on=selected.includes(k);
    const btn=add(grid,"button");btn.disabled=!on&&selected.length>=3;
    btn.setAttribute("aria-pressed",on);
    const img=add(btn,"img");img.alt=v.seal;img.src="divine/"+guardian(v).id+"-portrait.png";
    add(btn,"small",guardian(v).name+(v.unassisted?" *":""));
    btn.onclick=()=>save({display:{...display,seals:on?selected.filter(id=>id!==k):[...selected,k]}});
  }
  add(box,"small","* Mastered without intervention. Profile visibility follows your privacy settings.");
}
