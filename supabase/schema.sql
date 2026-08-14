-- ============================================================
-- DailyTask Manager — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

-- ------------------------------------------------------------
-- Helpers
-- ------------------------------------------------------------

-- Is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users where id = auth.uid() and role = 'admin'
  );
$$;

-- The employee record linked to the current auth user (null for admins)
create or replace function public.current_employee_id()
returns uuid
language sql
security definer
set search_path = public
as $$
  select employee_id from public.users where id = auth.uid();
$$;

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'employee' check (role in ('admin','employee')),
  full_name text not null default '',
  email text not null,
  phone text,
  profile_photo text,
  department text,
  designation text,
  employee_id uuid,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

create policy "users: admins can read all, self can read own"
  on public.users for select
  using (id = auth.uid() or public.is_admin());

create policy "users: self can update own"
  on public.users for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "users: self or admins can insert"
  on public.users for insert
  with check (id = auth.uid() or public.is_admin());

-- ------------------------------------------------------------
-- employees
-- ------------------------------------------------------------
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  uid uuid references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text not null default '',
  department text not null default '',
  designation text not null default '',
  profile_photo text,
  status text not null default 'active' check (status in ('active','inactive')),
  joining_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.employees enable row level security;

create policy "employees: admins read all, self reads own"
  on public.employees for select
  using (public.is_admin() or uid = auth.uid());

create policy "employees: admins insert"
  on public.employees for insert
  with check (public.is_admin());

create policy "employees: admins update all, self updates own"
  on public.employees for update
  using (public.is_admin() or uid = auth.uid())
  with check (public.is_admin() or uid = auth.uid());

create policy "employees: admins delete"
  on public.employees for delete
  using (public.is_admin());

-- ------------------------------------------------------------
-- tasks
-- ------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  assigned_to uuid not null references public.employees(id),
  assigned_to_name text not null default '',
  assigned_by text not null default '',
  assigned_by_name text not null default '',
  department text not null default '',
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  status text not null default 'pending' check (status in ('pending','in_progress','completed','overdue')),
  task_type text not null default 'one_time' check (task_type in ('one_time','daily','weekly','monthly')),
  start_date date,
  due_date date,
  due_time text,
  estimated_hours numeric,
  notes text,
  progress integer not null default 0,
  checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  completed_by text,
  completed_by_name text,
  attachment_count integer not null default 0,
  comment_count integer not null default 0,
  recurring_id uuid,
  recurring_instance_id uuid,
  deadline_notified_at timestamptz,
  overdue_notified_at timestamptz,
  deleted boolean not null default false
);

create index if not exists tasks_assigned_to_due_idx on public.tasks (assigned_to, due_date);
create index if not exists tasks_department_idx on public.tasks (department);
create index if not exists tasks_status_idx on public.tasks (status);

alter table public.tasks enable row level security;

create policy "tasks: admins read all, assignee reads own"
  on public.tasks for select
  using (public.is_admin() or assigned_to = public.current_employee_id());

create policy "tasks: admins insert"
  on public.tasks for insert
  with check (public.is_admin());

create policy "tasks: admins update all, assignee updates own"
  on public.tasks for update
  using (public.is_admin() or assigned_to = public.current_employee_id())
  with check (public.is_admin() or assigned_to = public.current_employee_id());

create policy "tasks: admins delete"
  on public.tasks for delete
  using (public.is_admin());

-- ------------------------------------------------------------
-- task_comments
-- ------------------------------------------------------------
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id text not null default '',
  user_name text not null default '',
  user_photo text,
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists task_comments_task_idx on public.task_comments (task_id);

alter table public.task_comments enable row level security;

create policy "comments: task members read"
  on public.task_comments for select
  using (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

create policy "comments: task members insert"
  on public.task_comments for insert
  with check (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

-- ------------------------------------------------------------
-- task_attachments
-- ------------------------------------------------------------
create table if not exists public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  name text not null,
  url text not null,
  type text not null default '',
  size bigint not null default 0,
  uploaded_by text not null default '',
  uploaded_by_name text not null default '',
  uploaded_at timestamptz not null default now()
);

create index if not exists task_attachments_task_idx on public.task_attachments (task_id);

alter table public.task_attachments enable row level security;

create policy "attachments: task members read"
  on public.task_attachments for select
  using (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

create policy "attachments: task members insert"
  on public.task_attachments for insert
  with check (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

create policy "attachments: uploader or admin delete"
  on public.task_attachments for delete
  using (public.is_admin() or uploaded_by = auth.uid()::text);

-- ------------------------------------------------------------
-- task_history
-- ------------------------------------------------------------
create table if not exists public.task_history (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  action text not null default '',
  description text not null default '',
  actor_id text not null default '',
  actor_name text not null default '',
  at timestamptz not null default now()
);

create index if not exists task_history_task_idx on public.task_history (task_id);

alter table public.task_history enable row level security;

create policy "history: task members read"
  on public.task_history for select
  using (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

create policy "history: task members insert"
  on public.task_history for insert
  with check (
    public.is_admin()
    or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = public.current_employee_id())
  );

-- ------------------------------------------------------------
-- notifications
-- ------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  type text not null default '',
  title text not null default '',
  message text not null default '',
  task_id uuid,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications (user_id, read);

alter table public.notifications enable row level security;

create policy "notifications: self or admin read"
  on public.notifications for select
  using (user_id = auth.uid()::text or public.is_admin());

create policy "notifications: self or admin insert"
  on public.notifications for insert
  with check (user_id = auth.uid()::text or public.is_admin());

create policy "notifications: self or admin update"
  on public.notifications for update
  using (user_id = auth.uid()::text or public.is_admin())
  with check (user_id = auth.uid()::text or public.is_admin());

-- ------------------------------------------------------------
-- recurring_tasks
-- ------------------------------------------------------------
create table if not exists public.recurring_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  assigned_to uuid not null references public.employees(id),
  assigned_to_name text not null default '',
  department text not null default '',
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  task_type text not null default 'daily' check (task_type in ('daily','weekly','monthly')),
  start_date date not null,
  due_time text,
  estimated_hours numeric,
  notes text,
  checklist jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  last_generated date,
  due_offset_days integer,
  created_by text not null default '',
  created_by_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists recurring_assignee_idx on public.recurring_tasks (assigned_to);

alter table public.recurring_tasks enable row level security;

create policy "recurring: admins read all, assignee reads own"
  on public.recurring_tasks for select
  using (public.is_admin() or assigned_to = public.current_employee_id());

create policy "recurring: admins insert"
  on public.recurring_tasks for insert
  with check (public.is_admin());

create policy "recurring: admins update all, assignee updates own"
  on public.recurring_tasks for update
  using (public.is_admin() or assigned_to = public.current_employee_id())
  with check (public.is_admin() or assigned_to = public.current_employee_id());

create policy "recurring: admins delete"
  on public.recurring_tasks for delete
  using (public.is_admin());

-- ------------------------------------------------------------
-- activity_logs
-- ------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null default '',
  description text not null default '',
  user_id text not null default '',
  user_name text not null default '',
  task_id uuid,
  employee_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_user_idx on public.activity_logs (user_id, created_at desc);

alter table public.activity_logs enable row level security;

create policy "activity: admins read all"
  on public.activity_logs for select
  using (public.is_admin());

create policy "activity: admins insert"
  on public.activity_logs for insert
  with check (public.is_admin());

-- ------------------------------------------------------------
-- settings
-- ------------------------------------------------------------
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'My Company',
  company_logo text,
  admin_name text,
  admin_email text,
  admin_phone text,
  departments jsonb not null default '["Sales","Marketing","Development","Customer Support"]'::jsonb,
  priorities jsonb not null default '["low","medium","high","urgent"]'::jsonb,
  notifications_enabled boolean not null default true,
  work_start text not null default '09:00',
  work_end text not null default '18:00',
  default_deadline_days integer not null default 1,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

alter table public.settings enable row level security;

create policy "settings: admins read all"
  on public.settings for select
  using (public.is_admin());

create policy "settings: admins update"
  on public.settings for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "settings: admins insert"
  on public.settings for insert
  with check (public.is_admin());

-- ------------------------------------------------------------
-- Realtime
-- ------------------------------------------------------------
do $$
begin
  foreach tbl in array array['users','employees','tasks','task_comments','task_attachments','task_history','notifications','recurring_tasks','activity_logs','settings']
  loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = tbl) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

-- ------------------------------------------------------------
-- Storage bucket for task attachments
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', true)
on conflict (id) do nothing;

drop policy if exists "attachments bucket: public read" on storage.objects;
drop policy if exists "attachments bucket: authenticated upload" on storage.objects;
drop policy if exists "attachments bucket: authenticated update" on storage.objects;
drop policy if exists "attachments bucket: authenticated delete" on storage.objects;

create policy "attachments bucket: public read"
  on storage.objects for select
  using (bucket_id = 'attachments');

create policy "attachments bucket: authenticated upload"
  on storage.objects for insert
  with check (bucket_id = 'attachments' and auth.role() = 'authenticated');

create policy "attachments bucket: authenticated update"
  on storage.objects for update
  using (bucket_id = 'attachments' and auth.role() = 'authenticated');

create policy "attachments bucket: authenticated delete"
  on storage.objects for delete
  using (bucket_id = 'attachments' and auth.role() = 'authenticated');
