-- Read-only catalog inventory for the SongKeyFinder application-access rollout.
-- Run in the intended project using an authorized database operator session.
-- Results contain schema metadata only. Review and store them privately.
begin transaction read only;

-- Existing Data API hook settings can be set globally or per database.
select coalesce(d.datname, '(all databases)') as database_scope,
       r.rolname as role_name, setting as pre_request_setting
from pg_db_role_setting s
left join pg_database d on d.oid = s.setdatabase
left join pg_roles r on r.oid = s.setrole
cross join lateral unnest(s.setconfig) as setting
where setting like 'pgrst.db_pre_request=%'
order by database_scope, role_name;

-- Inventory exposed public relations, grants and RLS status.
select n.nspname as schema_name, c.relname as object_name,
       c.relkind as object_kind, c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced, c.reloptions as view_options,
       has_table_privilege('anon', c.oid, 'SELECT') as anon_select,
       has_table_privilege('authenticated', c.oid, 'SELECT') as authenticated_select,
       has_table_privilege('authenticated', c.oid, 'INSERT') as authenticated_insert,
       has_table_privilege('authenticated', c.oid, 'UPDATE') as authenticated_update,
       has_table_privilege('authenticated', c.oid, 'DELETE') as authenticated_delete,
       has_any_column_privilege('anon', c.oid, 'SELECT') as anon_any_column_select,
       has_any_column_privilege('authenticated', c.oid, 'SELECT') as authenticated_any_column_select,
       has_any_column_privilege('authenticated', c.oid, 'INSERT') as authenticated_any_column_insert,
       has_any_column_privilege('authenticated', c.oid, 'UPDATE') as authenticated_any_column_update,
       (select count(*) from pg_policy p where p.polrelid = c.oid) as policy_count
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm', 'f')
order by c.relname;

-- Review policy definitions privately when fingerprints differ.
select n.nspname as schema_name, c.relname as table_name, p.polname,
       p.polcmd, p.polpermissive,
       array(select case when role_oid = 0 then 'PUBLIC' else pg_get_userbyid(role_oid)::text end
             from unnest(p.polroles) role_oid order by 1) as policy_roles,
       md5(coalesce(pg_get_expr(p.polqual, p.polrelid), '')) as using_hash,
       md5(coalesce(pg_get_expr(p.polwithcheck, p.polrelid), '')) as check_hash
from pg_policy p join pg_class c on c.oid = p.polrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
order by c.relname, p.polname;

-- SECURITY DEFINER functions require explicit review because they can bypass RLS.
select n.nspname as schema_name, p.proname,
       pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
       has_function_privilege('service_role', p.oid, 'EXECUTE') as service_execute,
       md5(pg_get_functiondef(p.oid)) as definition_hash
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind = 'f'
  and (p.prosecdef or has_function_privilege('authenticated', p.oid, 'EXECUTE'))
order by p.proname, arguments;

-- A missing ledger requires a separate schema reconciliation before any CLI push.
select to_regclass('supabase_migrations.schema_migrations') is not null as ledger_exists;

rollback;
