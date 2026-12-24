-- Review before deployment. Only future profile projections change.
-- Preserve the existing private preview function's validation and access rules.
do $patch$
declare
  definition text := pg_get_functiondef('realm_data.preview(jsonb)'::regprocedure);
  old_field text := $f$'hair',least(3,greatest(0,(g->>'hair')::int))$f$;
  new_fields text := $f$'hair',case when g->>'hair' ~ '^[0-6]$' then (g->>'hair')::int else 0 end,
    'expression',case when g->>'expression' ~ '^[0-4]$' then (g->>'expression')::int else 0 end$f$;
begin
  if position(old_field in definition)=0 or position('''expression''' in definition)>0 then
    raise exception 'Inspect the current profile projection before applying this change';
  end if;
  execute replace(definition,old_field,new_fields);
end
$patch$;
