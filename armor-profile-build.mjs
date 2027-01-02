// Build a narrow trigger for the existing private hero save, without touching rows.
import {writeFileSync} from "node:fs";
import {sets,divines,legacies,milestones} from "./armor.mjs";
import {classes} from "./rules.js";
import {weapons} from "./weapon-catalog.mjs";
const json=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";
const overlay=[...weapons.values()].filter(d=>d.group==="legacy").map(d=>({slot:5,weaponId:d.id,name:d.name}));
const sql=`-- Generated with node armor-profile-build.mjs. No backfill.
create or replace function realm_data.armor_profile() returns trigger
language plpgsql set search_path='' as $$
declare
 a jsonb:=new.game->'armor';
 prev jsonb:=old.game->'armor';
 ids constant jsonb:=${json([...sets.keys()])};
 holy constant jsonb:=${json(divines.map(d=>d.id))};
 legacy constant jsonb:=${json(legacies.map(d=>d.id))};
 requirements constant jsonb:=${json(classes.map(c=>Object.keys(c[2])))};
 overlays constant jsonb:=${json(overlay)};
 milestones constant jsonb:=${json(milestones.map(m=>m.id))};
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
`;
writeFileSync("armor-review.sql",sql);
