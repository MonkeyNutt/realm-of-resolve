-- Generated with node armor-profile-build.mjs. No backfill.
create or replace function realm_data.armor_profile() returns trigger
language plpgsql set search_path='' as $$
declare
 a jsonb:=new.game->'armor';
 prev jsonb:=old.game->'armor';
 ids constant jsonb:='["village-sentinel","footmans-regalia","silverwatch","redcrest","frostbound-sentinel","blackthorn","the-last-bastion","chapel-guard","oathkeeper","dawnbringer","ivory-vow","cathedral-sentinel","penitent-saint","the-fallen-seraph","wildhide","pit-fighter","wolfblood","bearbreaker","bloodmaw","frostborn-ravager","the-wendigo","ironclad","siegebreaker","bronzebound","deepforge","avalanche","furnaceheart","the-walking-citadel","wyrmling-hide","drakeskin","emberscale","azure-fang","venomwing","glacierwyrm","the-world-eater","woodland-scout","trailblazer","hawkeye","thornwalker","moonlit-hunter","marshstalker","the-wild-hunt","cutthroat","silent-hand","nightshade","crows-talon","crimson-veil","phantom-executioner","the-faceless","backstreet-thief","wayfarer","fortune-hunter","blackjack","gilded-fox","phantom-thief","the-kings-ransom","wandering-ronin","ashigaru","crimson-banner","jade-shogun","sakura-guardian","thunder-daimyo","the-crimson-oni","temple-initiate","traveling-hermit","iron-fist","lotus-disciple","sunfire-ascetic","spirit-walker","the-thousand-hands","apprentices-attire","hedge-wizard","emberweaver","tidecaller","glacial-savant","tempest-weaver","the-living-spellbook","academy-scholar","runekeeper","astronomer","chronomancer","nebula-sovereign","the-riftwalker","the-singularity","village-healer","pilgrim","candlekeeper","silver-choir","saint-of-roses","the-veiled-martyr","the-all-seeing-seraph","gravedigger","plague-apprentice","bone-collector","corpse-stitcher","soul-shepherd","the-flayed-king","the-ossuary","herbalist","oak-tender","honeykeeper","mushroom-sage","bloomheart","the-hollow-grove","the-ancient-one","deckhand","shipwreck-survivor","blackwater-buccaneer","privateer","ghost-captain","leviathan-hunter","the-drowned-admiral","village-shinobi","traveling-spy","scarlet-lotus","white-crane","nine-tailed-trickster","storm-shadow","the-hollow-shadow","court-attendant","young-noble","scarlet-regent","sapphire-monarch","the-ivory-sovereign","the-crimson-count","the-forgotten-emperor","arena-slave","sandpit-warrior","spartan","myrmidon","lionheart","medusas-champion","the-minotaur","cult-initiate","fortune-teller","ritualist","the-watcher","dream-eater","the-flesh-weaver","the-uninvited","crownslayer","ironjaw-enforcer","the-wishbound","grumwicks-greed","gravebreaker","the-last-pallbearer","the-choir-of-flesh","vareths-eternal-reign","fangharvester","mireborn-sentinel","the-evergrowing","vythrassas-brood","giantsbane","the-aurora-warden","the-frozen-star","haldreks-dominion","hellforged-executioner","the-ashen-commander","the-siege-vessel","azraths-ascension","the-dawnslayer","starwing-valkyrie","the-astral-parasite","orionis-reborn","the-first-light","the-hand-of-heaven","the-primordial-beast","atlas-eternal","aurelion-the-first-dragon","the-endless-horizon","the-twin-judgment","fortune-incarnate","the-timeless-shogun","the-awakened-creator","the-architect-of-creation","the-infinite","the-voice-of-eternity","death-incarnate","the-world-within","sovereign-of-the-endless-sea","the-unseen-god","the-crown-above-all","the-unconquered","the-thing-beyond","blossom-festival","sakura-ronin","the-verdant-phoenix","sunshore-voyager","the-solar-champion","sovereign-of-the-tempest","harvest-festival","the-headless-horseman","the-harvest-horror","hearthside-traveler","the-winterbloom-knight","the-keeper-of-the-longest-night","the-first-wanderer","the-dawnbreaker","the-dawnwatcher","the-lightweaver","the-sentinel-of-dawn","the-silent-sunrise","the-oath-of-morning","the-rising-fury","the-runebound-dawn","the-keeper-of-departed-light","the-enlightened-path","the-song-of-sunrise","gatekeepers-attire"]'::jsonb;
 holy constant jsonb:='["the-first-light","the-hand-of-heaven","the-primordial-beast","atlas-eternal","aurelion-the-first-dragon","the-endless-horizon","the-twin-judgment","fortune-incarnate","the-timeless-shogun","the-awakened-creator","the-architect-of-creation","the-infinite","the-voice-of-eternity","death-incarnate","the-world-within","sovereign-of-the-endless-sea","the-unseen-god","the-crown-above-all","the-unconquered","the-thing-beyond"]'::jsonb;
 legacy constant jsonb:='["the-first-wanderer","the-dawnbreaker","the-dawnwatcher","the-lightweaver","the-sentinel-of-dawn","the-silent-sunrise","the-oath-of-morning","the-rising-fury","the-runebound-dawn","the-keeper-of-departed-light","the-enlightened-path","the-song-of-sunrise"]'::jsonb;
 requirements constant jsonb:='[[],["0"],["2"],["3"],["0","4"],["2","5"],["0","1","4"],["0","1"],["0","3"],["3","5"],["2","4"],["3","6"]]'::jsonb;
 overlays constant jsonb:='[{"slot":5,"weaponId":"dawn-shard","name":"Dawn Shard"},{"slot":5,"weaponId":"daybreak-greatsword","name":"Daybreak Greatsword"},{"slot":5,"weaponId":"sunrise-recurve","name":"Sunrise Recurve"},{"slot":5,"weaponId":"beacon-staff","name":"Beacon Staff"},{"slot":5,"weaponId":"dawnspire-lance","name":"Dawnspire Lance"},{"slot":5,"weaponId":"twin-embers","name":"Twin Embers"},{"slot":5,"weaponId":"morningstar","name":"Morningstar"},{"slot":5,"weaponId":"sunsplitter","name":"Sunsplitter"},{"slot":5,"weaponId":"rune-of-dawn","name":"Rune of Dawn"},{"slot":5,"weaponId":"wardens-crook","name":"Warden’s Crook"},{"slot":5,"weaponId":"sunwoven-wraps","name":"Sunwoven Wraps"},{"slot":5,"weaponId":"first-light-lyre","name":"First Light Lyre"}]'::jsonb;
 milestones constant jsonb:='["quests-750","quests-2000","quests-5000","quests-10000","quests-20000","active-180","active-365","active-730","active-1095","active-1825","perfect-200","perfect-400","perfect-600","perfect-850","perfect-1250","legendary-200","legendary-500","legendary-1000","legendary-1500","legendary-2500"]'::jsonb;
 keys constant text[]:=array['head','chest','legs','boots','hands','back'];
 slots constant text[]:=array['0','1','2','3','4','10'];
 seen jsonb:=a->'seen';
 claims jsonb:=coalesce(a->'claims','{}');
 paths jsonb:=coalesce(a->'paths','{}');
 look jsonb:='{}'; visible jsonb:='{}';
 k text; v text; id text; s text; i int; n int; total int; chosen text[]:='{}';
begin
 if new.game is null or old.game->'progressGeneration' is distinct from new.game->'progressGeneration' then return new; end if;
 if prev is not null and (a is null or not coalesce(seen @> (prev->'seen'),false)
    or not claims @> coalesce(prev->'claims','{}') or not paths @> coalesce(prev->'paths','{}'))
 then raise exception 'Armor progress conflict'; end if;
 if a is null then return new; end if;
 if a->>'version' is distinct from '1' or jsonb_typeof(seen) is distinct from 'object' then raise exception 'Invalid armor'; end if;
 for k,v in select * from jsonb_each_text(claims) loop
   if not milestones?k or not holy?v or v=any(chosen) or v is null then raise exception 'Invalid armor choice'; end if;
   if not coalesce(prev->'claims'?k,false) and coalesce((new.game#>>array['sanctuary','progress',split_part(k,'-',1)])::numeric,0)<split_part(k,'-',2)::int then raise exception 'Unearned armor'; end if;
   chosen:=array_append(chosen,v);
   foreach s in array keys loop
    if seen->(v||'.'||s) is distinct from 'true'::jsonb then raise exception 'Incomplete claim'; end if;
   end loop;
 end loop;
 for k,v in select * from jsonb_each_text(paths) loop
   if k !~ '^([0-9]|1[01])$' or v is distinct from 'true' or new.game#>>'{awakening,claim,id}' is distinct from 'awakening.first-light.v1' then raise exception 'Invalid Legacy path'; end if;
   if not coalesce(prev->'paths'?k,false) and k is distinct from new.game#>>'{awakening,claim,role}' then
    if k='0' then
     if not exists(select from jsonb_array_elements(new.game->'stats') t where (t->>'lv')::int>=15) then raise exception 'Adventurer locked'; end if;
    else
     for s in select jsonb_array_elements_text(requirements->(k::int)) loop
      if coalesce((new.game#>>array['stats',s,'lv'])::int,0)<15 then raise exception 'Legacy locked'; end if;
     end loop;
    end if;
   end if;
 end loop;
 for k,v in select * from jsonb_each_text(seen - array(select jsonb_object_keys(coalesce(prev->'seen','{}')))) loop
   id:=split_part(k,'.',1);
   if v is distinct from 'true' or not ids?id or k<>id||'.'||split_part(k,'.',2) or not split_part(k,'.',2)=any(keys)
    or (holy?id and not id=any(chosen)) or (legacy?id and not exists(select from jsonb_object_keys(paths) p where legacy->>(p::int)=id))
   then raise exception 'Invalid armor record'; end if;
 end loop;
 if new.profile is null then return new; end if;
 for i in 1..6 loop
   s:=slots[i];
   if (i=1 and a->>'helmet'='true') or (i=6 and a->>'cape'='true') then continue; end if;
   k:=coalesce(a#>>array['look',s],new.game#>>array['worn',s,'armorId']);
   if seen->k='true'::jsonb and split_part(k,'.',2)=keys[i] and ids?split_part(k,'.',1) then
    look:=look||jsonb_build_object(s,k);visible:=visible||jsonb_build_object(k,true);
   end if;
 end loop;
 total:=cardinality(chosen);
 new.profile:=new.profile||jsonb_build_object('armor',jsonb_build_object(
    'look',look,'seen',visible,'helmet',coalesce(a->>'helmet'='true',false),
    'cape',coalesce(a->>'cape'='true',false),'effects',coalesce(a->>'effects'<>'false',true),
    'eternal',total=20 and coalesce(new.game->>'eternalArsenal'='true',false),
    'aura',case when total=20 and (a->>'aura'='shades' or (a->>'aura'='eternal' and new.game->>'eternalArsenal'='true')) then a->>'aura' end));
 k:=a->>'path';
 if paths->k='true'::jsonb and new.game#>>'{awakening,showLegacy}'='true' then
   new.profile:=jsonb_set(new.profile,'{worn,5}',overlays->(k::int));
 end if;
 return new;
end $$;
revoke all on function realm_data.armor_profile() from public;
create or replace trigger zz_armor_profile before update of game on realm_data.heroes
for each row execute function realm_data.armor_profile();
