// Loopback harness. Only loaded by preview.mjs. No sign-in or external requests.
const device=new URLSearchParams(location.search).get("device");
const cloud="quest-demo.server";
const offline="quest-demo.offline."+device;
export function setup(){
  if(!["A","B"].includes(device))return;
  const slot=globalThis.demoSlot="quest-demo."+device;
  if(!localStorage.getItem(cloud))localStorage.setItem(cloud,localStorage.getItem("preview.activity.run"));
  if(!localStorage.getItem(slot))localStorage.setItem(slot,localStorage.getItem(cloud));
  globalThis.demoOwner="demo-"+device;
  globalThis.demoTransport=async(action,body)=>{
    if(localStorage.getItem(offline))throw Error("Offline");
    return navigator.locks.request(cloud,()=>{
      const record=JSON.parse(localStorage.getItem(cloud));
      if(action==="load")return record;
      if(action!=="save")throw Error("Local save preview only");
      if(record.rev!==body.rev)throw Object.assign(Error("Conflict"),{status:409});
      const next={rev:record.rev+1,game:body.game};
      localStorage.setItem(cloud,JSON.stringify(next));
      return {rev:next.rev};
    });
  };
}
export async function controls(){
  if(!globalThis.demoOwner)return;
  const S=await import("./save.js");
  function refresh(){
    const tabs=document.querySelector(".trialTabs");
    if(!tabs)return;
    const live=document.querySelector("#questSync");
    if(live)live.hidden=true;
    let panel=document.querySelector("#syncPreview");
    if(!panel){
      panel=document.createElement("div");panel.id="syncPreview";panel.className="card trial";
      panel.innerHTML='<small></small><div class="row"><button id="toggleNetwork"></button><button id="switchDevice"></button></div>';
      tabs.before(panel);
      panel.querySelector("#toggleNetwork").onclick=async()=>{
        if(localStorage.getItem(offline)){
          localStorage.removeItem(offline);await S.sync();
        }else localStorage.setItem(offline,"1");
        refresh();
      };
      const other=device==="A"?"B":"A";
      panel.querySelector("#switchDevice").textContent="Device "+other+" →";
      panel.querySelector("#switchDevice").onclick=()=>location.search="?activity=run&device="+other;
    }
    const paused=!!localStorage.getItem(offline);
    const message="Local demo · Device "+device+" · "+(paused?(S.read().dirty?"Offline · pending":"Offline"):S.status);
    const status=panel.querySelector("small");
    if(status.textContent!==message)status.textContent=message;
    const toggle=panel.querySelector("#toggleNetwork"),label=paused?"Reconnect":"Go offline";
    if(toggle.textContent!==label)toggle.textContent=label;
  }
  new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
  setInterval(refresh,500);
  refresh();
}
