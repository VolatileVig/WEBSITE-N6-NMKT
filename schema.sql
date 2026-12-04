-- Chạy một lần trong Supabase → SQL Editor (xóa bảng teams của bản cũ nếu có)
drop table if exists teams cascade;
create table teams(id uuid primary key default gen_random_uuid(),code text unique not null,name text not null,data jsonb not null default '{}',version int not null default 1,updated_at timestamptz default now());
create table members(team_id uuid references teams on delete cascade,user_id uuid references auth.users on delete cascade,name text,role text not null default 'editor' check(role in('owner','editor','viewer')),primary key(team_id,user_id));
create table history(id bigserial primary key,team_id uuid references teams on delete cascade,user_id uuid,name text,action text,at timestamptz default now());
alter table teams enable row level security;alter table members enable row level security;alter table history enable row level security;
create function is_member(t uuid) returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from members where team_id=t and user_id=auth.uid())$$;
create function role_of(t uuid) returns text language sql security definer stable set search_path=public as $$select role from members where team_id=t and user_id=auth.uid()$$;
create policy t_sel on teams for select using(is_member(id));
create policy t_upd on teams for update using(role_of(id) in('owner','editor')) with check(role_of(id) in('owner','editor'));
create policy m_sel on members for select using(is_member(team_id));
create policy m_upd on members for update using(role_of(team_id)='owner') with check(role_of(team_id)='owner');
create policy m_del on members for delete using(role_of(team_id)='owner' or user_id=auth.uid());
create policy h_sel on history for select using(is_member(team_id));
create policy h_ins on history for insert with check(role_of(team_id) in('owner','editor') and user_id=auth.uid());
create function create_team(p_name text,p_name_user text) returns teams language plpgsql security definer set search_path=public as $$
declare t teams;begin insert into teams(code,name) values(upper(substr(md5(random()::text||clock_timestamp()::text),1,6)),p_name) returning * into t;insert into members values(t.id,auth.uid(),p_name_user,'owner');return t;end$$;
create function join_team(p_code text,p_name_user text) returns teams language plpgsql security definer set search_path=public as $$
declare t teams;begin select * into t from teams where code=upper(p_code);if not found then raise exception 'Mã nhóm không tồn tại';end if;insert into members values(t.id,auth.uid(),p_name_user,'editor') on conflict do nothing;return t;end$$;
