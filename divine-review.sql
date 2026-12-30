-- Review only. Never run on the live project during local development.
-- Run in a disposable copy after checking realm_data.heroes(code,rev,game,profile).
-- The trusted service derives the hero code from the existing authenticated
-- owner. These relations and this CAS helper are not client RPCs.
begin;
create table if not exists realm_data.divine_receipts (
  hero text not null,
  generation text not null,
  command_id text not null,
  accepted_revision bigint not null,
  command jsonb not null,
  accepted_at timestamptz not null default transaction_timestamp(),
  primary key (hero,generation,command_id)
);
create table if not exists realm_data.divine_checkpoints (
  hero text not null,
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
create or replace function realm_data.commit_divine(
  p_hero text,p_generation text,p_rev bigint,p_command jsonb,
  p_verified_game jsonb,p_verified_profile jsonb
) returns bigint language plpgsql security invoker set search_path='' as $$
declare
  current_hero realm_data.heroes%rowtype;
  prior realm_data.divine_receipts%rowtype;
  cmd text := p_command->>'id';
begin
  select * into strict current_hero from realm_data.heroes where code=p_hero for update;
  if coalesce(current_hero.game->>'progressGeneration','') is distinct from p_generation
    or coalesce(p_verified_game->>'progressGeneration','') is distinct from p_generation
    or cmd is null or length(cmd) not between 1 and 128 then
    raise exception 'Changed generation or invalid command';
  end if;
  select * into prior from realm_data.divine_receipts
    where hero=p_hero and generation=p_generation and command_id=cmd;
  if found then
    if prior.command is distinct from p_command then raise exception 'Command conflict';end if;
    return prior.accepted_revision;
  end if;
  if current_hero.rev is distinct from p_rev or jsonb_typeof(p_verified_game->'divine') is distinct from 'object'
    or octet_length(p_verified_game::text)>1500000
    or jsonb_typeof(p_verified_profile) is distinct from 'object' then
    raise exception 'Invalid or stale checkpoint';
  end if;
  insert into realm_data.divine_checkpoints(hero,generation,revision,prior_game,prior_profile)
    values(p_hero,p_generation,p_rev,current_hero.game,current_hero.profile);
  update realm_data.heroes set game=p_verified_game,profile=p_verified_profile,rev=p_rev+1
    where code=p_hero and rev=p_rev;
  if not found then raise exception 'Changed revision';end if;
  insert into realm_data.divine_receipts(hero,generation,command_id,accepted_revision,command)
    values(p_hero,p_generation,cmd,p_rev+1,p_command);
  return p_rev+1;
end $$;
revoke all on function realm_data.commit_divine(text,text,bigint,jsonb,jsonb,jsonb)
  from public,anon,authenticated;
commit;
-- Keep these records private and retained during rollback. Never restore a
-- snapshot over a newer generation. Rehearse with synthetic rows only.
