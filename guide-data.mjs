// Authored, local guide content. Demo controls use these labels only.
export const chapters=["Starting out","Adventuring","Ever-Eve","Connections"];
export const pages={
 start:[0,"Your first day","Choose a small activity you can do today. Open the Quest Board in Riverside Valley to record it. The sign leads to real quests. The portal leads to dungeons.","Try a practice lesson in Settings whenever you like. Your hero can grow without finishing the story.",["Quest Board","Custom quest","Review the target"]],
 quests:[0,"Real-life quests","Use Quest library to choose activities or add a custom quest. Give it a measurable target, stat, difficulty and schedule. Five eligible activities are drawn randomly at 3 AM in your game timezone. Finish all five board quests for a Normal Chest. One-time quests are for today. Confirm only after doing the activity.","Try walking for Vitality, reading for Intelligence or finishing a work task for Discipline. The stat is your choice.",["Custom quest","Read five pages","Intelligence","One time today","Save activity"]],
 trials:[0,"Weekly Trials","Choose up to three trials. Use a template or set your own goal. Each completed trial opens a chest. Finish all three for a Legendary Chest. The week starts Monday at 3 AM in your game time zone.","Match the activity name and stat across boards to share progress. Enter actual amounts for distance or time. Difficulty locks after 24 hours. Auto-renew starts a fresh trial each Monday.",["Choose a trial","Strength training","Log progress","Record progress"]],
 endeavors:[0,"Monthly Endeavors","Choose up to two different stats. Each endeavor lasts 30 days from acceptance. At 25%, 50% and 75% you earn extra XP, a Normal Chest and extra gold. Finish on time to qualify for a Divine Guardian encounter in the matching domain.","An early finish locks the slot until its deadline. Late goals keep their progress but lose Divine eligibility and 5% of final rewards per day, down to 25%. Abandoning starts a 24-hour cooldown.",["Choose an endeavor","Select a stat","Accept endeavor","Log progress"]],
 guardians:[0,"Divine Guardians","Finish a Monthly Endeavor on time. Walk behind the book in The Chronicle and cross into the Sanctum. The Scales show which islands match your achievements.","One Blessing renews each calendar month. After using it, spend at most one Favor on another goal. Intervention protects your victory. Free rematches can earn mastery. Pick your aura and up to three seals in Honors.",["The Chronicle","Celestial Scales","Choose a monument","Confirm the trial"]],
 xp:[0,"XP and leveling","Real activities grant stat XP, energy and gold. Three completed quests on a day earn bonus energy and Luck XP. Stat levels and Adventurer levels progress separately. Bring dungeon XP back by extracting.","A full stat bar advances that stat. Practice examples do not add XP to your hero.",["90 / 100 XP","Easy quest · +10 XP","Level 2 · 0 XP"]],
 stats:[0,"Stats and classes","Strength boosts physical damage. Vitality raises maximum HP. Dexterity improves speed, dodge and criticals. Intelligence aids spells and mana. Discipline improves armor, Luck helps loot and Charisma helps prices.","Check Character for the class list and its bonuses. Dungeon expeditions use their own balance. Try different looks in Appearance.",["Character","Choose a class","Review its bonus"]],
 dungeon:[1,"Dungeon exploration","Enter through Dungeons. A new run costs 10 energy. Tap explored tiles, move with arrows or WASD, or use the mobile D-pad. Check the map for the stairs. Red spikes strike next step. Wait to change the timing.","When the required foes are gone, reach the golden stairs. Extract to bank loot or descend when available. Retreat outside combat to keep loot. Defeat loses run loot and closes this dungeon for 30 minutes.",["Dungeons","Start a run","Reach golden stairs","Extract"]],
 combat:[1,"Combat and defense","Approach a foe. Fight opens basic attacks, Defend and Counter. Watch the incoming move before committing. Defend cuts damage and restores up to 5 MP. Skills list their element and mana cost.","Defend against a heavy strike. Counter is especially effective against twin blades. Pack five bottles at most. Drinking in battle costs a turn. Found bottles unlock on exit.",["Heavy strike incoming","Fight","Defend","Damage reduced"]],
 gear:[1,"Equipment and rarity","Open Inventory to inspect equipment. Sets keeps every armor appearance you discover, even after selling it. Mix pieces in Equipped. Matching weapons and full sets unlock cosmetic effects. Rarity runs from Common through Uncommon, Rare, Epic and Divine. Visual effects do not increase attack damage.","Check the slot and level before equipping. Real-world accomplishments are the path to Divine equipment.",["Inventory","Inspect gear","Compare appearance","Equip"]],
 eggs:[1,"Companion eggs and incubation","Regular eggs come from dungeon bosses, very rare hidden walls or a lucky Rare or better Daily Chest. Extract or retreat before defeat to keep your eggs. Real-life milestones are the only Divine exception. Eggs determine rarity before hatching.","In Ever-Eve, open Sanctuary → Vault → Incubate. Visit Hatchery when the timer finishes. Real quests reduce only the priority timer. Companions are cosmetic.",["Sanctuary","Vault","Incubate","Hatchery","Hatch when ready"]],
 town:[2,"Exploring Ever-Eve","Enter Town from Riverside Valley. Follow the signs to shops, the Guild, Sanctuary, your house or Hall of Heroes. Walk up to a door and use the action prompt, then approach the counter inside.","The Item Shop sells supplies. Visit Alchemy for brews, the Blacksmith for equipment and the Carpenter for furnishings.",["Town","Approach a door","Enter","Visit the counter"]],
 home:[2,"Housing and decoration","Visit My House in Ever-Eve. Choose an interior, select an item to move and tap a free square. Leave a clear route to the door. Use storage to manage furnishings.","Check your sharing preference before opening your home to friends. Guests cannot rearrange your rooms.",["My House","Select furniture","Move","Choose a free tile"]],
 guild:[2,"Guild contracts","Visit the Adventurers Guild counter to accept postings. Check the task and time period before accepting. Up to three daily and three weekly postings can be taken per period. Track progress and return for completed work.","Browsing the board away from the Guild helps you plan. Accept the contract at the counter before working on it.",["Guild counter","Browse postings","Read objective","Accept","Track progress"]],
 craft:[2,"Crafting and alchemy","Visit Alchemy to brew a potion with two herbs or an ether with three. For crafting, check Materials, extract the supplies you need, then inspect the recipe and costs at the appropriate counter.","Check your supply count before spending gold. A recipe preview is a good place to start.",["Alchemy","2 herbs","Brew potion","1 potion"]],
 friends:[3,"Friends and privacy","A cloud hero can exchange friend codes. Use Friends to look up the other player, send a request and wait for acceptance. Inspect a friend to see their shared appearance and companion.","Your friend code is for sharing. Your private sync key is only for you. Keep quest details private.",["Friends","Enter friend code","Review profile","Send request"]],
 cloud:[3,"Cloud saves and recovery","Settings → Save & sync lets you create a cloud save or load one with its private key. Import your guest hero into an empty account when prompted. Copy the key to a password manager before changing devices.","A guest save lives in this browser. On another device choose Cloud saves and load with the private key. There is no password reset. If saves conflict, inspect both before choosing.",["Save & sync","Copy private sync key","Other device · Cloud saves","Load cloud save"]],
 titles:[3,"Achievements and titles","Open Journal and choose Titles & achievements, or visit Hall of Heroes. Select an earned title to display it. Check milestones there for your own progress.","Some discoveries stay private until you encounter them. Keep exploring at your own pace.",["Journal","Titles & achievements","Choose an earned title"]],
 faq:[3,"Frequently asked questions","Out of energy? Complete a real quest. Missing run loot? Check whether you extracted. Missing a friend? Verify the friend code and request status. Want to change your look? Visit Character → Appearance.","Tutorials and personal goals are available in Settings. You can leave a lesson and return without starting a new hero.",["Settings","Personal goals","Review selections"]]
};

// Each ID has independent discovery and replay state.
export const lessons={
 quest:["quests","First quest","Your real activity earned stat XP, energy and gold. Open the board to see today’s progress."],
 level:["xp","Stat level-up","That stat gained a level. See Character for its benefit."],
 dungeon:["dungeon","First expedition","Reach the golden stairs and extract to keep your haul."],
 defeat:["combat","After a defeat","Your stored gold is safe. Expedition loot was lost. This dungeon reopens in 30 minutes. Try another unlocked dungeon while you wait."],
 extract:["dungeon","Safe return","You brought your haul home. Check Inventory and Materials."],
 gear:["gear","First gear","Inspect your item in Inventory before choosing whether to equip it."],
 rare:["gear","Rare equipment","A special look for your collection. Rarity changes appearance without replacing your real-life progress."],
 egg:["eggs","First egg","Protect one egg in Bag. Extract to keep all finds, then check the Sanctuary Vault."],
 hatch:["eggs","First hatch","Visit the Sanctuary Hall to choose your companion. It travels with you without changing combat."],
 divine:["titles","Divine milestone","That milestone came from your real-life work. Visit the Sanctuary Shrine for your record."],
 town:["town","Ever-Eve","Follow a sign to a door, then approach the counter inside."],
 guild:["guild","First contract","Your contract is active. Check the tracker for the next objective."],
 home:["home","First decoration","You made this space your own. Keep a clear path to the door."],
 friend:["friends","First friend","You can now inspect a friend’s shared hero and companion."],
 account:["cloud","Cloud save created","Copy the private sync key to a password manager. Never send it as a friend code."],
 wall:["dungeon","Hidden passage","Search a sparkling crack from an adjacent tile. Not every wall holds a reward."],
 shop:["gear","Item Shop","Check the cost and preview the selection before buying."],
 alchemy:["craft","Alchemy","Two herbs make a potion. Three make an ether."],
 forge:["craft","Blacksmith","Check the material list before making equipment."],
 wood:["home","Carpenter","Check your storage and choose furnishings for an open space."],
 boutique:["eggs","Sanctuary Boutique","Dust buys cosmetic backgrounds and effects. Eggs cannot be purchased."]
};
export function discover(g,id){
  if(!lessons[id]||!g.name||!g.day)return false;
  const book=g.guide??={};
  const seen=book.seen??={};
  if(seen[id])return false;
  seen[id]=true;
  if(!book.disabled){
    const queue=book.queue??=[];
    const tip={id,day:g.day};
    const pair={level:"quest",rare:"gear",defeat:"dungeon",extract:"dungeon",egg:"wall",hatch:"egg"};
    const at=queue.findIndex(a=>a.id===pair[id]);
    if(at>=0)queue[at]=tip;
    else queue.push(tip);
  }
  return true;
}
export function takeTip(g){
  const book=g.guide;
  if(!book||book.disabled||!book.queue?.length)return;
  book.queue=book.queue.filter(a=>a.day===g.day&&Object.hasOwn(lessons,a.id));
  return book.queue.shift()?.id;
}
export function resetTips(book){
  book.seen={};book.queue=[];
}
export function snapshot(g){
  const s=g.sanctuary;
  const gear=[...g.gear,...Object.values(g.worn)].filter(Boolean);
  return {quest:g.total,level:g.stats.reduce((a,b)=>a+b.lv,0),
    gear:gear.length,rare:gear.filter(it=>it.tier>=2).length,
    wall:(g.run?.guildCounts?.secret||0)+(g.run?.finds||[]).filter(e=>e.source==="wall").length,
    egg:g.run?.finds?.length||0,hatch:Object.values(s?.owned||{}).reduce((n,it)=>n+it.count,0),
    divine:Object.keys(s?.claims||{}).length};
}
export function changes(g,before){
  const after=snapshot(g);
  for(const id of Object.keys(after))if(after[id]>before[id])discover(g,id);
  return after;
}
export function advice(g){
  const recent=g.done.map(id=>g.templates[id]?.stat).filter(Number.isInteger);
  const stat=recent.at(-1);
  if(stat===0)return "You have been tending to your strength lately. Perhaps today is a good day to nourish your mind as well.";
  if(stat!=null)return "You’ve made progress today. Take a moment to appreciate it, or choose a different kind of task.";
  if(g.run)return "Your expedition is waiting. Check the field pack before your next encounter.";
  if(g.sanctuary?.vault.length)return "There’s an egg in your Vault. Take a look when you’re ready.";
  return "Choose one small task that matters to you today. A few focused minutes count.";
}
