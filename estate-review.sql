-- Review-only migration for a staging copy of realm_data. Not used by the guest server.
-- Requires the schema referenced by sync-repair/upgrade.sql. Leave config.homeVisits off.
begin;
create table realm_data.home_views(
 owner_code text primary key references realm_data.heroes(code) on delete cascade,
 scene jsonb not null check(octet_length(scene::text)<=240000),
 changed timestamptz not null default now()
);
create table realm_data.home_notes(
 host text references realm_data.heroes(code) on delete cascade,
 author text references realm_data.heroes(code) on delete cascade,
 day date not null default (now() at time zone 'UTC')::date,
 message smallint not null check(message between 0 and 4),
 category smallint generated always as (least(message,2)) stored,
 created timestamptz not null default now(),
 primary key(host,author,day,category),check(host<>author)
);
alter table realm_data.home_views enable row level security;
alter table realm_data.home_notes enable row level security;
revoke all on realm_data.home_views,realm_data.home_notes from public,anon,authenticated;
-- No client table policies. Only this authenticated RPC may access the two tables.
create function public.realm_home(action text,token text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me text; target text; scene_data jsonb; h jsonb; entries jsonb; used jsonb; people jsonb;
begin
 if token is null or token !~ '^[a-f0-9]{64}$' then return '{"error":"Sign in required"}'; end if;
 select code into me from realm_data.heroes where token_hash=sha256(convert_to(token,'UTF8')) and code=payload->>'owner';
 if me is null then return '{"error":"Sign in required"}';end if;
 if action in ('home_share','home_update') then
   if action='home_share' and payload->'enabled'='false'::jsonb then
     delete from realm_data.home_views where owner_code=me;
     return '{}';
   end if;
   if payload->'enabled' is distinct from 'true'::jsonb then return '{"error":"Invalid setting"}';end if;
   h:=payload->'home';
   if jsonb_typeof(h->'pieces') is distinct from 'array' or octet_length(h::text)>240000
      or (h->>'unlocked')::integer not between 1 and 12 then return '{"error":"Invalid home"}'; end if;
   select jsonb_build_object(
     'name',left(regexp_replace(h->>'name','[^[:alnum:] -]','','g'),24),
     'unlocked',(h->>'unlocked')::integer,
     'style',array(select (v::integer) from jsonb_array_elements_text(h->'style') v where v~'^[0-3]$' limit 9),
     'pets',array(select v from jsonb_array_elements_text(h->'pets') v where v~'^([0-9]|1[0-7])/[0-4]$' limit 3),
     'pieces',coalesce((select jsonb_agg(jsonb_build_object(
       'x',(p->>'x')::integer,'y',(p->>'y')::integer,'room',(p->>'room')::integer,
       'kind',left(p->>'kind',12),'turn',(p->>'turn')::integer,'world',(p->>'world')::integer,
       'gear',case when jsonb_typeof(p->'gear')='object' then jsonb_build_object(
         'name',left(regexp_replace(p#>>'{gear,name}','[^[:alnum:] -]','','g'),24),
         'slot',(p#>>'{gear,slot}')::integer,'tier',(p#>>'{gear,tier}')::integer,
         'world',(p#>>'{gear,world}')::integer) end))
       from jsonb_array_elements(h->'pieces') p where (p->>'room')::integer between 0 and 11
       and (p->>'x')::integer between 0 and 10 and (p->>'y')::integer between 0 and 7),'[]'::jsonb))
   into scene_data;
   if action='home_share' then
     insert into realm_data.home_views(owner_code,scene) values(me,scene_data)
     on conflict(owner_code) do update set scene=excluded.scene,changed=now();
   else
     update realm_data.home_views set scene=scene_data,changed=now() where owner_code=me;
     if not found then return '{"error":"Home is private"}';end if;
   end if;
   return '{}';
 end if;
 target:=coalesce(nullif(payload->>'friend',''),me);
 if target<>me then
   select v.scene into scene_data from realm_data.home_views v join realm_data.links l
   on ((l.a=me and l.b=target) or (l.a=target and l.b=me)) and l.state='friend'
   where v.owner_code=target for share of v,l;
   if not found then return '{"error":"Visit unavailable"}';end if;
   if action='home_visit' then return jsonb_build_object('home',scene_data);end if;
   if action='home_access' then return '{}';end if;
   if action='home_note' and payload->>'type'~'^[0-4]$' then
     insert into realm_data.home_notes(host,author,message) values(target,me,(payload->>'type')::smallint);
     return '{}';
   end if;
 end if;
 if action<>'home_book' then return '{"error":"Unknown action"}';end if;
 select jsonb_agg(q) into entries from (
   select left(a.profile->>'name',24) as name,n.message as type,n.day
   from realm_data.home_notes n join realm_data.heroes a on n.author=a.code
   where n.host=target and (n.author=me or exists(select 1 from realm_data.links l where l.state='friend'
   and ((l.a=n.author and l.b=me) or (l.b=n.author and l.a=me)))) order by n.created desc limit 30
 ) q;
 select jsonb_agg(message) into used from realm_data.home_notes where host=target and author=me and day=(now() at time zone 'UTC')::date;
 select jsonb_agg(jsonb_build_object('code',a.code,'name',left(a.profile->>'name',24),'shared',v.owner_code is not null))
 into people from realm_data.links l join realm_data.heroes a on a.code=case when l.a=me then l.b else l.a end
 left join realm_data.home_views v on v.owner_code=a.code where l.state='friend' and me in (l.a,l.b);
 return jsonb_build_object('entries',coalesce(entries,'[]'),'friends',coalesce(people,'[]'),'used',coalesce(used,'[]'));
exception when unique_violation then return '{"error":"Already sent today"}';
 when others then return '{"error":"Home request unavailable"}';
end $$;
revoke all on function public.realm_home(text,text,jsonb) from public;
grant execute on function public.realm_home(text,text,jsonb) to anon,authenticated;
commit;
