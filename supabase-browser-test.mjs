import {serve} from "./supabase-local.mjs";
import {runBrowser} from "./guardian-browser.mjs";
const server=await serve();
await runBrowser(false,async({device,size,visit,js,send,click,ready,wait,assert,errors})=>{
  const phone=await device(),tablet=await device(),friend=await device();
  const invoke=code=>js("(async()=>{const S=await import('./save.js');"+code+"})()");
  const sync=async()=>{
    for(let i=0;i<100;i++){
      if(await invoke("return S.status==='Synced'&&!S.read().dirty"))return;
      await wait(80);
    }
    throw Error("Unexpected sync status: "+await invoke("return S.status"));
  };
  const profile=async(name)=>{
    await size(390,844);await visit("");await ready("#heroName");
    const code=await invoke(`
      const {remote}=await import('./remote.js'),R=await import('./rules.js'),M=await import('./sanctuary/model.mjs');
      const {owner}=await remote("register",{});
      const game=M.upgrade(R.fresh());game.name='${name}';R.rollover(game);
      game.awakening={version:1,status:'skipped'};game.divineCalling={version:1,stage:"open"};game.share=[true,true,true];
      game.sanctuary.progress.quests=1500;
      const monthly=await import('./monthly.mjs');
      monthly.state(game).history.push({...monthly.templates[2],id:'walk',eligible:true,completed:Date.now()-2000});
      game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
      Object.assign(game.sanctuary,{equipped:"0/0",bg:2,fx:12});
      game.sanctuary.slots[0]={id:0,tier:0,uid:1,start:Date.now(),end:Date.now()+3600000,paid:0};
      await remote("save",{owner,game,rev:0});
      localStorage.setItem("owner",owner);sessionStorage.removeItem("resolve.new");
      return owner;`);
    await visit("");await wait(1200);if(errors.length)console.log(errors.map(x=>x.slice(0,350)));await ready('[data-a="go friends"]');await sync();
    return code;
  };
  const openTrial=()=>invoke(`
    const {monument}=await import("./monuments.mjs"),{islands}=await import("./sanctum-art.mjs");
    const board=document.createElement("div");board.id="eve";document.body.append(board);
    monument(board,islands[1],false,S.game,()=>S.store(S.game),()=>board.remove());`);
  phone();const a=await profile("Alder");
  const key=await js("localStorage.getItem('resolve.cloud.v1')");
  const end=await invoke("return S.game.sanctuary.slots[0].end");
  friend();const b=await profile("Briar");
  assert.notEqual(a,b);
  await click('[data-a="go friends"]');await ready("#code");
  await js("document.querySelector('#code').value="+JSON.stringify(a));
  await click('[data-a="lookup"]');await click('[data-a^="request "]');
  phone();await click('[data-a="go friends"]');await click('[data-a^="accept "]');
  await ready('[data-a^="inspect "]');await sync();
  console.log("PASS two independent registrations, Friends search, request and acceptance");
  const gift=()=>invoke(`
    const G=await import('./divine-weapons.mjs'),W=await import('./workshop.mjs');
    return S.claimWeapon(S.game,next=>{W.state(next);return G.claim(next,1,"singularity")});`);
  const before=await invoke("return S.game.gear.length");
  await invoke(`const write=Storage.prototype.setItem;
    window.restoreStorage=()=>Storage.prototype.setItem=write;
    Storage.prototype.setItem=function(k,v){if(k==='realm.'+S.owner)throw Error("Interrupted");return write.call(this,k,v)}`);
  await assert.rejects(gift(),/Interrupted/);
  await invoke("restoreStorage()");
  assert.equal(await invoke("return S.game.gear.length"),before);
  await visit("");await wait(1600);await sync();
  assert.equal(await invoke("return S.game.gear.filter(it=>it.weaponId==='singularity').length"),1);
  assert.equal(await gift(),false);
  console.log("PASS interrupted local write after cloud commit, reconnect and no duplicate on retry");
  await openTrial();await click(".offering");await click(".confirm");
  await click("#sentinel .skip");await ready("[data-move]");await sync();
  await send("Network.enable");
  const offline=state=>send("Network.emulateNetworkConditions",{offline:state,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  await offline(true);await click('[data-move="attack"]');await wait(300);
  assert(await invoke("return S.read().dirty&&S.read().commands.length>0"));
  await offline(false);await invoke("await S.sync()");await sync();
  tablet();await size(1024,768);await visit("");await ready("#heroName");
  await invoke("const {remote}=await import('./remote.js');const {owner}=await remote('login',{password:"+JSON.stringify(key)+"});localStorage.setItem('owner',owner)");
  await visit("");await wait(1200);if(errors.length)console.log(errors.map(x=>x.slice(0,350)));await ready('[data-a="go friends"]');await sync();
  assert.equal(await invoke("return S.game.sanctuary.slots[0].end"),end);
  assert.equal(await invoke("return S.game.divine.active.battle.turn"),1);
  assert.equal(await invoke("return S.game.gear.filter(it=>it.weaponId===\u0027singularity\u0027).length"),1);
  console.log("PASS offline queue, second login, exact turn and hatch timer");
  await openTrial();await click(".resume");await ready("[data-move]");
  await js("window.setTimeout=((timer)=>(f,ms,...args)=>timer(f,Math.min(ms,80),...args))(window.setTimeout.bind(window))");
  for(let i=0;i<36;i++){
    await ready("[data-move],#sentinel .skip,#sentinel[data-mode=reward]");
    if(await js("!!document.querySelector('#sentinel[data-mode=reward]')"))break;
    await js("document.querySelector('#sentinel .skip,[data-move]')?.click()");await wait(100);
  }
  await ready("#sentinel[data-mode=reward]");await click("#sentinel section button");await sync();
  await invoke("const d=S.game.divine;S.game.divine={...d,display:{seals:[6],title:'Divine Initiate'},revision:d.revision+1};S.store(S.game)");
  await sync();
  friend();await visit("");await click('[data-a="go friends"]');await click('[data-a^="inspect "]');
  await ready(".publicSeals img");
  assert(await js("document.querySelector('.publicSeals').innerText.includes('Divine Initiate')"));
  assert(await js("!document.body.innerText.includes('Valley Wanderer')"));
  tablet();await invoke("S.game.share[2]=false;S.store(S.game)");await sync();
  friend();await visit("");await click('[data-a="go friends"]');await click('[data-a^="inspect "]');
  assert(!await js("!!document.querySelector('.publicSeals')"));
  assert.equal(await invoke("return S.game.name"),"Briar");
  phone();await visit("");await wait(1500);await sync();
  assert.equal(await invoke("return S.game.divine.victories.length"),1);
  assert.equal(await invoke("return S.game.sanctuary.slots[0].end"),end);
  assert(!errors.length,"Unexpected browser exception");
  console.log("PASS resume, victory, friend seal and title, hidden progress and separate hero");
},server);
