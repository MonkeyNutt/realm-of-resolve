set local lock_timeout='3s';
create table if not exists realm_data.divine_receipts (
  hero text not null references realm_data.heroes(code) on delete cascade,
  generation text not null,
  command_id text not null,
  accepted_revision bigint not null,
  command jsonb not null,
  accepted_at timestamptz not null default transaction_timestamp(),
  primary key (hero,generation,command_id)
);
create table if not exists realm_data.divine_checkpoints (
  hero text not null references realm_data.heroes(code) on delete cascade,
  generation text not null,
  revision bigint not null,
  prior_game jsonb not null,
  prior_profile jsonb,
  saved_at timestamptz not null default transaction_timestamp(),
  primary key (hero,generation,revision)
);
alter table realm_data.divine_receipts enable row level security;
alter table realm_data.divine_checkpoints enable row level security;
revoke all on realm_data.divine_receipts,realm_data.divine_checkpoints from public,anon,authenticated;
create or replace function realm_data.guard_divine_ledger() returns trigger
language plpgsql set search_path='' as $$
begin
  if old.game->'progressGeneration' is distinct from new.game->'progressGeneration' then
    return new; -- administrator resets use a different generation
  end if;
  if old.game->'divine' is distinct from new.game->'divine'
     and current_setting('realm.guardian_verified',true) is distinct from 'yes' then
    raise exception 'Guardian ledger requires verified sync';
  end if;
  if new.game#>'{share,2}' is distinct from 'true'::jsonb then
    new.profile:=new.profile-'divine';
  elsif old.profile?'divine' and current_setting('realm.guardian_verified',true) is distinct from 'yes' then
    new.profile:=new.profile||jsonb_build_object('divine',old.profile->'divine');
  end if;
  return new;
end $$;
create or replace trigger guard_divine_ledger before update of game on realm_data.heroes
for each row execute function realm_data.guard_divine_ledger();

create or replace function public.realm_verified(token text, payload jsonb, projection jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  h realm_data.heroes%rowtype;
  result jsonb;
  cmd jsonb:=payload->'receipt';
  request_id text:=cmd->>'id';
  generation_id text;
begin
  if token is null or token !~ '^[a-f0-9]{64}$' then return '{"error":"Invalid key","status":401}'; end if;
  select * into h from realm_data.heroes where token_hash=sha256(convert_to(token,'UTF8'))
    and code=payload->>'owner' for update;
  if not found then return '{"error":"Invalid owner","status":401}';end if;
  if h.rev is distinct from (payload->>'rev')::bigint then return '{"error":"Save conflict","status":409}';end if;
  generation_id:=coalesce(h.game->>'progressGeneration','');
  if request_id is not null then
    if length(request_id) not between 1 and 128 then raise exception 'Invalid receipt';end if;
    insert into realm_data.divine_receipts(hero,generation,command_id,accepted_revision,command)
      values(h.code,generation_id,request_id,h.rev+1,cmd);
    if cmd->>'checkpoint'='true' then
      insert into realm_data.divine_checkpoints(hero,generation,revision,prior_game,prior_profile)
        values(h.code,generation_id,h.rev,h.game,h.profile);
    end if;
  end if;
  perform set_config('realm.guardian_verified','yes',true);
  result:=public.realm('save',token,payload);
  perform set_config('realm.guardian_verified','no',true);
  if result?'error' then raise exception 'Save rejected' using errcode='P4201';end if;
  if payload#>'{game,share,2}'='true'::jsonb and jsonb_typeof(projection)='object' then
    update realm_data.heroes set profile=profile||jsonb_build_object('divine',projection)
      where code=h.code;
  end if;
  return result;
exception
  when sqlstate 'P4201' then return result;
  when unique_violation then return '{"error":"Duplicate command","status":409}';
end $$;
revoke all on function public.realm_verified(text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.realm_verified(text,jsonb,jsonb) to service_role;
revoke all on function realm_data.guard_divine_ledger() from public,anon,authenticated;
