import {guardians} from "./divine.mjs";
import {might,stage} from "./might.mjs";
import {life} from "./life.mjs";
export const domains=["Might","Life","Tempest","Wisdom","Order","Fate","Harmony"];
export const virtues=["Strength","Vitality","Dexterity","Intelligence","Discipline","Luck","Charisma"];
export const colors=["#ff8946","#73f7ad","#64dbff","#cd9bff","#ffcc65","#fa88dd","#ffe3cd"];
export const titles=["Worldshaker","Eternal Bloom","Stormborn","The Enlightened","Keeper of Time","Fateweaver","The Equilibrium"];
export const arenas=["Forge","Garden Between Seasons","Skybreak Expanse","Infinite Athenaeum","Clockwork Cathedral","Observatory of Possibility","Celestial Amphitheater"];
export const finishers=["Titan's Awakening","Genesis Bloom","Heaven's Velocity","Infinite Revelation","Absolute Command","Destiny Rewritten","Perfect Unity"];
export const forms=[["starbone","sundering"],["heartwood","genesis"],["eclipse","tempest"],["iris","infinity"],["reverse","epoch"],["fracture","singularity"],["division","balance"]];
const records=[
  ["elaris","A bud opens in a ring of floating petals and antlers branch overhead.",["Petal Dart","Budburst"],["Blossom Cascade"],""],
  ["thornmaw","A root breaks the soil, followed by six heavy paws and a canopy of luminous mushrooms.",["Briar Tusk","Spore Cloud","Root Lash"],["Rootquake"],""],
  ["nymara","Two jellyfish draw a curtain of rain. The tide lifts her through it.",["Foam Lance","Undertow","Brine Spiral","Reef Veil"],["Ocean's Embrace"],""],
  ["veskar","Black flowers open in reverse, revealing a beak and a cloud of luminous butterflies.",["Nightshade","Black Pollen","Wither","Bone Rake"],["Garden of Decay","Carrion Bloom"],""],
  ["aurellion","A white feather ignites in emerald flame and unfurls into wings.",["Cinder Plume","Dawn Talon","Ashfall","Sun Pinion","Emerald Wake"],["Eternal Rebirth","Emerald Pyre"],""],
  ["ydraeth","A trickle of water reveals a whole forest breathing on a dragon’s back.",["Wild Canopy","Heartwood","Sap Rise","Root Arch","Leaf Storm","Seedfall"],["Cycle of Creation","Winter of Ages","First Spring"],""],
  ["zephriel","A ribbon traces an empty mask before a curved sword cuts it loose.",["Gust","Slipstream"],["Whispering Cut"],"Follow the thread of my scarf. The blade is slower than the wind."],
  ["raikora","Lightning draws stripes first. The saber teeth snap shut as the tiger lands.",["Static Paw","Forked Pounce","Afterimage"],["Thunderstep"],"Count my steps, little thunder. One of them is a lie."],
  ["sylphara","Four rings spin into a dancer’s silhouette and stop on four open palms.",["Arc Step","Returning Ring","Updraft","Golden Shear"],["Cyclone Waltz"],"My rings return. Will you remember the order?"],
  ["kharvex","Pairs of eyes blink behind mist, then wings peel away like glass.",["Wing Needle","Blind Angle","Mirror Wing","Hunter’s Mark"],["Vanishing Horizon","Prism Ambush"],"Watch the shadow that does not move."],
  ["voltrion","A coil parts the clouds, revealing silver plumes lit from within.",["Coil","Hail Lance","Pressure Drop","Static Crown","Lightning Rod"],["Thousand Bolts","Crown of Thunder"],"I have gathered a storm for you. Give it somewhere to land."],
  ["aetherion","A small skipping shadow grows until it eclipses the platform.",["Fin Sweep","Slipstream","Starwake","High Pressure","Falling Sky","Vortex"],["Heavenfall","Star Current","Eye of Collapse"],"Ever tried to race your own shadow across the stars?"],
  ["orwyn","A constellation unfolds into an owl whose wing reveals a tiny seated elder.",["Ink Dart","Quill Ward"],["Wisdom's Judgment"],"A wise owl reads the margins first."],
  ["luneth","A moonstone reflects an empty sky, then reveals the blindfolded oracle.",["Moonbeam","Crescent Guard","Tidal Ink"],["Lunar Revelation"],"I see the moon more clearly with my eyes closed."],
  ["thessara","Threads sew six loose pages into orbiting books.",["Thread Lash","Page Turn","Crystal Key","Binding Script"],["Written Destiny"],"Two runes make a word. What will yours be?"],
  ["malachar","A book rises and its pages become eyes around a faceless scholar.",["Ink Veil","Witness","Sealed Word","Margin Thorn"],["Knowledge Unbound","The Unwritten Page"],"You opened the book. Now it reads you."],
  ["ilyndra","A fallen city rebuilds in a mirror and steps out as a woman.",["Glass Echo","Lost City","Refraction","Silver Thread","Forgotten Name"],["Echoes of Eternity","Mirror of Ages"],"I remember what the mirrors forgot."],
  ["omnyth","Detached hands unroll a horizon beneath a crown of sleeping eyes.",["Iris Ray","Thought Knot","Spiral Script","Null Line","Orbit","Paradox"],["Final Revelation","Inner Library","Thousandfold Sight"],"If a thought could see itself, which eye would open first?"],
  ["ferron","Shield plates lock around a vacant suit of armor. A sword draws an oath across the floor.",["Shield Check","Sword Line"],["Unbroken Formation"],"Show me the shape of a promise kept."],
  ["caldira","A column of rising sand pours itself into an hourglass torso.",["Grainfall","Brass Halo","Dune Veil"],["Sands of Restraint"],"No grain is wasted. Even the last one has its hour."],
  ["kronvek","Gears assemble in midair around one golden eye.",["Cog Shot","Clamping Hand","Gear Train","Piston"],["Mechanical Judgment"],"Sequence recorded. Begin the next revolution."],
  ["vaelith","A throne climbs an invisible staircase. Executioners kneel on either side.",["Edict","Tax","Gavel","Dismissal"],["Royal Decree","Court of Silence"],"Two decrees. Choose whose justice you will answer."],
  ["pendrith","Twelve blades light up around a clock face as six steel wings open.",["Minute Hand","Dial Cut","Gear Shift","Brass Wind","Bell Toll"],["The Twelfth Hour","Midnight Chime"],"When the bell tolls, which hand will you follow?"],
  ["axiom","Loose brass filings draw a compass arc and lock into nested ticking rings.",["Pendulum","Ratchet","Lost Second","Split Hour","Clock Teeth","Epoch"],["End of Time","Reverse Hour","Century Break"],"You returned when motivation abandoned you. That is the nature of discipline."],
  ["piphras","Playing cards tumble into a tiny cap. A grin appears beneath it.",["Joker Cut","Lucky Draw"],["Wild Fortune"],"Pick a card. I promise to show you both sides."],
  ["veloura","A web connects six distant stars and its weaver descends a golden strand.",["Silk Needle","Golden Thread","Star Snare"],["Tangled Destiny"],"Pull one thread and watch a star change course."],
  ["kismet","Nine comet trails curl into a fox’s tails.",["Tail Fan","Comet Paw","Star Ember","Foxfire"],["Nine Possibilities"],"Nine paths. One set of footprints."],
  ["drazhul","Two dice land on edge and a cracked porcelain face appears in their reflection.",["Ivory Edge","Dead Man’s Hand","Bone Toss","Split Pair"],["Final Wager","Loaded Silence"],"A wager without a price. How refreshing."],
  ["moirath","Three ages of one oracle walk out of the same shadow.",["Yesterday","Crossroads","Golden Knot","Tomorrow","Severance"],["Threads of Tomorrow","Unspun Hour"],"Yesterday is ours. Tomorrow is still yours."],
  ["nihlyx","A distant planet blinks and its moons become floating hands.",["Tender Grasp","Blink","Rift Pulse","Unlikely Star","Deep Orbit","False Horizon"],["Probability Collapse","Many Selves","Only World"],"Of all the countless possibilities, you chose to try. How wonderfully improbable."],
  ["meliora","A string of dawn light vibrates into a harp and draws the bard into view.",["Sun Chord","Falling Note"],["Resonant Hymn"],"The harp is missing a note. I think you brought it."],
  ["corvane","A flock folds into a cloak before the ambassador bows.",["Feather Writ","Raven Wing","Velvet Shadow"],["Parliament of Shadows"],"A good ambassador knows when to answer in silence."],
  ["thetwinflames","Two candles cast opposing silhouettes which collide and split into Sol and Nox.",["Solar Flare","Nightfall","Crossing Sparks","Twin Guard"],["Convergence"],"Sol speaks first. Nox listens. Then we trade places."],
  ["belladrya","A rose breaks through marble. Its thorns lift a crown onto crimson wings.",["Briar Crown","Petal Blade","Thorn Wall","Crystal Lance"],["Crimson Command","Throne of Thorns"],"A crown can prick the hand that holds it."],
  ["caeloria","Porcelain masks take a collective breath and reveal the wings behind them.",["Solo","Refrain","High Voice","Rest","Coda"],["Symphony of Souls","Last Requiem"],"Listen for the voice that is missing."],
  ["equinox","A radiant figure and a silhouette of stars collide on a marble stage.",["Daybreak","Night Tide","Halo","Umbra","Twin Verdict","Quiet Sky"],["Perfect Equilibrium","Two Horizons","Crown of Eclipse"],"Harmony is the courage to stand beside what you do not understand."]
];
const thanks=["","Even the wildest storm has a rhythm. You found it.","You left a question in the margins. I will treasure it.","A promise kept, one turn at a time.","You chose your path and made it real.","I hear your voice in the chorus now."];
export const roster=guardians.map((row,stat)=>row.map((label,rank)=>{
  if(!stat)return might[rank];
  const [name,title]=label.split(/, (?:the )?/);
  const [id,entrance,attacks,specials,greeting]=records[(stat-1)*6+rank];
  return {...might[rank],color:colors[stat],name,title,id,seal:"Seal of "+(id==="thetwinflames"?"":"the ")+title,
    greeting,win:thanks[stat-1],rise:"You rose again. Take this seal, "+virtues[stat].toLowerCase()+" made visible.",
    ...(stat===1?life[rank]:{}),entrance,attacks,specials};
}));
export const guardian=v=>roster[v.stat||0][v.rank||0];
export const figureId=b=>b.rank===5&&stage(b)?forms[b.stat||0][stage(b)-1]:guardian(b).id;
export function honors(d){
  const wins=new Map(d.victories.filter(v=>v.seal).map(v=>[v.stat*6+v.rank,v]));
  const count=wins.size,mastered=[...wins.values()].filter(v=>v.unassisted).length;
  const passed=(pairs,n)=>pairs.filter(([k])=>n>=k).map(([,s])=>s);
  const complete=domains.map((_,i)=>[0,1,2,3,4,5].every(j=>wins.has(i*6+j)));
  const earned=passed([[1,"Divine Initiate"],[6,"Guardianbreaker"],[21,"Keeper of Balance"],[42,"The Ascendant"]],count);
  const mastery=passed([[1,"Unshaken"],[6,"Unyielding"],[12,"Indomitable"],[24,"Eternal Resolve"],[42,"Beyond Divinity"]],mastered);
  const borders=passed([[3,"Celestial Bronze"],[14,"Celestial Silver"],[28,"Celestial Gold"]],count);
  const backgrounds=passed([[10,"Starfall"],[35,"Beyond the Stars"]],count);
  const auras=domains.filter((_,i)=>complete[i]).map(a=>a.toLowerCase());
  if(count===42)auras.push("equilibrium");
  return {titles:[...earned,...mastery,...titles.filter((_,i)=>complete[i])],borders,backgrounds,auras,complete,count,mastered};
}
export function award(d){
  const h=honors(d);
  d.titles=h.titles;d.volcanic=h.complete[0];d.border=h.borders.at(-1)||null;
  if(h.count===42&&!d.endingSeen)d.endingPending=true;
}
export function publicHonors(d,visible){
  if(!visible||!d?.victories)return null;
  const h=honors(d),p=d.display||{};
  const owned=new Set(d.victories.filter(v=>v.seal).map(v=>v.stat*6+v.rank));
  return {count:h.count,mastered:h.mastered,domains:domains.filter((_,i)=>h.complete[i]),
    seals:[...new Set(p.seals||[])].filter(k=>owned.has(k)&&Number.isInteger(k)&&k>=0&&k<42).slice(0,3),
    aura:h.auras.includes(d.aura)?d.aura:null,title:h.titles.includes(p.title)?p.title:null,
    background:h.backgrounds.includes(p.background)?p.background:null,border:h.borders.includes(p.border)?p.border:null};
}
