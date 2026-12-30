-- Isolated test fixture only. No production rows, settings or keys.
create role anon;
create role authenticated;
create role service_role;
create schema realm_data;
create table realm_data.heroes(
 code text primary key default upper(left(replace(gen_random_uuid()::text,'-',''),16)),
 token_hash bytea unique not null, rev bigint not null default 0,game jsonb,profile jsonb
);
create table realm_data.links(
 a text references realm_data.heroes(code),b text references realm_data.heroes(code),
 state text not null check(state in ('request','friend','block')),primary key(a,b),check(a<>b)
);
alter table realm_data.heroes enable row level security;
alter table realm_data.links enable row level security;
CREATE OR REPLACE FUNCTION realm_data.preview(g jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
 v jsonb; gear jsonb; points jsonb; kills int;
begin
 if jsonb_typeof(g->'name') is distinct from 'string' or length(g->>'name') not between 1 and 20
 or jsonb_array_length(g->'stats') is distinct from 7
 or jsonb_array_length(g->'kills') is distinct from 18
 or (g->>'role')::int not between 0 and 11
 then raise exception 'Invalid hero'; end if;
 select coalesce(jsonb_object_agg(key,jsonb_build_object(
 'name',left(value->>'name',36),'tier',least(4,greatest(0,(value->>'tier')::int)),
 'power',(value->>'power')::int,'stat',least(6,greatest(0,(value->>'stat')::int)))), '{}'::jsonb)
 into gear from jsonb_each(g->'worn') where key ~ '^([0-9]|10)$';
 v:=jsonb_build_object('name',g->>'name','title',left(g->>'title',24),
 'skin',least(4,greatest(0,(g->>'skin')::int)),
 'hair',case when g->>'hair' ~ '^[0-6]$' then (g->>'hair')::int else 0 end,
    'expression',case when g->>'expression' ~ '^[0-4]$' then (g->>'expression')::int else 0 end,
 'dye',least(5,greatest(0,(g->>'dye')::int)),
 'role',coalesce((g->>'role')::int,0),
 'outfit',least(5,greatest(0,(g->>'outfit')::int)),
 'pet',least(6,greatest(-1,(g->>'pet')::int)),
 'wearHat',(g->>'wearHat')::boolean,'cloak',(g->>'cloak')::boolean,'aura',(g->>'aura')::boolean,'worn',gear);
 if g#>>'{share,0}'='true' then v:=v||jsonb_build_object('streak',(g->>'streak')::int); end if;
 if g#>>'{share,1}'='true' then
 select jsonb_agg(jsonb_build_object('lv',(val->>'lv')::int) order by pos) into points from jsonb_array_elements(g->'stats') with ordinality as s(val,pos);
 v:=v||jsonb_build_object('stats',points); end if;
 if g#>>'{share,2}'='true' then
 select sum(val::int) into kills from jsonb_array_elements_text(g->'kills') with ordinality as k(val,pos) where pos%3=0;
 v:=v||jsonb_build_object('lv',(g->>'lv')::int,'won',(g->>'won')::int,'depth',(g->>'depth')::int,'bosses',kills,
 'achievements',array_remove(array[case when (g->>'depth')::int>0 then 'Delver' end,case when (g->>'won')::int>0 then 'Kingslayer' end,case when (g->>'won')::int=6 then 'Realm Guardian' end,case when jsonb_array_length(g->'pets')>=3 then 'Beastfriend' end],null)); end if;
 return v;
end $function$;
CREATE OR REPLACE FUNCTION public.realm(action text, token text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 who realm_data.heroes%rowtype; other text:=payload->>'code'; relation realm_data.links%rowtype; digest bytea; target text; friends jsonb; g jsonb;
begin
 if token is null or token !~ '^[a-f0-9]{64}$' then return '{"error":"Invalid sync key","status":401}'; end if;
 digest:=sha256(convert_to(token,'UTF8'));
 if action='register' then
 insert into realm_data.heroes(token_hash) values(digest) returning * into who;
 else
 select * into who from realm_data.heroes where token_hash=digest;
 if not found or (action<>'login' and (payload->>'owner') is distinct from who.code) then
 return '{"error":"Check your sync key","status":401}'; end if;
 end if;
 if action in ('register','login','load') then
 return jsonb_build_object('owner',who.code,'rev',who.rev) ||
 case when action='load' and who.rev=(payload->>'rev')::bigint then '{}'::jsonb else jsonb_build_object('game',who.game) end;
 elsif action='save' then
 g:=payload->'game';
 if coalesce(g->>'version','') not in ('2','3') or octet_length(g::text)>1500000 then return '{"error":"Unsupported save","status":400}';end if;
 if g->>'version'='3' then
   if g->'version' is distinct from '3'::jsonb
     or jsonb_typeof(g#>'{sanctuary,owned}') is distinct from 'object'
     or jsonb_typeof(g#>'{sanctuary,vault}') is distinct from 'array'
     or jsonb_typeof(g#>'{sanctuary,slots}') is distinct from 'array'
     or jsonb_typeof(g#>'{sanctuary,progress}') is distinct from 'object'
     or jsonb_typeof(g#>'{sanctuary,reveals}') is distinct from 'array'
   then return '{"error":"Invalid Sanctuary","status":400}';end if;
   if jsonb_array_length(g#>'{sanctuary,slots}')<>5
    or exists(select 1 from jsonb_object_keys(g#>'{sanctuary,owned}') k where k !~ '^([0-9]|1[0-7])/[0-4]$')
    or exists(select 1 from jsonb_array_elements(g#>'{sanctuary,vault}') e
       where coalesce(e->>'uid','') !~ '^[0-9]+$' or coalesce(e->>'tier','') !~ '^[0-4]$' or coalesce(e->>'id','') !~ '^([0-9]|1[0-7])$')
    or exists(select 1 from jsonb_array_elements(g#>'{sanctuary,slots}') e where e<>'null'::jsonb and
       (coalesce(e->>'uid','') !~ '^[0-9]+$' or coalesce(e->>'tier','') !~ '^[0-4]$' or coalesce(e->>'id','') !~ '^([0-9]|1[0-7])$'
        or jsonb_typeof(e->'start') is distinct from 'number' or jsonb_typeof(e->'end') is distinct from 'number'))
   then return '{"error":"Invalid Sanctuary data","status":400}';end if;
 end if;
 update realm_data.heroes set game=g, profile=realm_data.preview(g) ||
 case when g->>'version'='3' and (g#>'{sanctuary,owned}') ? (g#>>'{sanctuary,equipped}') then
   jsonb_build_object('companion', jsonb_build_object(
    'variant',g#>>'{sanctuary,equipped}',
    'background',case when g#>>'{sanctuary,bg}' ~ '^([0-9]|1[01]|22|24|26|27)$' then (g#>>'{sanctuary,bg}')::int end,
    'effect',case when g#>>'{sanctuary,fx}' ~ '^(1[2-9]|2[01]|23|25)$' then (g#>>'{sanctuary,fx}')::int end))
 else '{}'::jsonb end,rev=rev+1
 where code=who.code and rev=(payload->>'rev')::bigint
 and (game->'progressGeneration') is not distinct from (g->'progressGeneration')
 and (g->>'version'='3' or game->>'version' is distinct from '3');
 if not found then return '{"error":"Save conflict","status":409}';end if;
 return jsonb_build_object('rev',who.rev+1);
 elsif action='friends' then
 select jsonb_agg(jsonb_build_object('code',h.code,'name',h.profile->>'name','status',
 case when l.state='request' then case when l.a=who.code then 'sent' else 'received' end else l.state end)
 ||case when l.state='friend' then jsonb_build_object('profile',h.profile) else '{}'::jsonb end)
 into friends from realm_data.links l join realm_data.heroes h on h.code=case when l.a=who.code then l.b else l.a end
 where l.a=who.code or (l.b=who.code and l.state<>'block');
 return jsonb_build_object('self',who.profile,'list',coalesce(friends,'[]'::jsonb));
 end if;
 if other is null or other=who.code or who.rev=0 then return '{"error":"Choose a different saved hero"}'; end if;
 select profile->>'name' into target from realm_data.heroes where code=other;
 select * into relation from realm_data.links where (a=who.code and b=other) or (b=who.code and a=other) for update;
 if action='unblock' and relation.state='block' and relation.a=who.code then
 delete from realm_data.links where a=who.code and b=other;
 elsif target is null or relation.state='block' then return '{"error":"No matching player"}';
 elsif action='lookup' then return jsonb_build_object('code',other,'name',target);
 elsif action='request' and relation.state is null then insert into realm_data.links values(who.code,other,'request');
 elsif action='accept' and relation.state='request' and relation.b=who.code then
 update realm_data.links set state='friend' where a=other and b=who.code;
 elsif action in ('remove','block') then
 delete from realm_data.links where a=relation.a and b=relation.b;
 if action='block' then insert into realm_data.links values(who.code,other,'block');end if;
 else return '{"error":"Request unavailable or already connected"}';end if;
 return '{}'::jsonb;
exception when unique_violation then return '{"error":"Already connected"}';
end $function$;
