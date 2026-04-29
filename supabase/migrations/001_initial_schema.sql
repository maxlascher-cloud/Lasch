-- Lasch Hospitality Event Portal - Initial Schema

create extension if not exists "pgcrypto";

-- Events table
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null default 'inquiry' check (status in ('inquiry', 'proposal_sent', 'deposit_paid', 'confirmed', 'completed', 'cancelled')),
  type text,
  client_name text,
  client_email text,
  client_phone text,
  client_company text,
  date date,
  start_time time,
  end_time time,
  venue text,
  address text,
  headcount integer,
  budget numeric(12, 2),
  deposit_amount numeric(12, 2),
  deposit_paid boolean not null default false,
  stripe_payment_link text,
  stripe_payment_link_id text,
  notes text,
  created_at timestamptz not null default now()
);

-- Equipment table
create table public.equipment (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  item text not null,
  qty integer not null default 1,
  checked boolean not null default false
);

-- Tasks table
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  title text not null,
  due_date date,
  done boolean not null default false
);

-- Proposals table (id is the public share token)
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  created_at timestamptz not null default now(),
  viewed_at timestamptz
);

-- Row Level Security
alter table public.events enable row level security;
alter table public.equipment enable row level security;
alter table public.tasks enable row level security;
alter table public.proposals enable row level security;

-- Authenticated users can do everything
create policy "Authenticated full access to events" on public.events
  for all to authenticated using (true) with check (true);

create policy "Authenticated full access to equipment" on public.equipment
  for all to authenticated using (true) with check (true);

create policy "Authenticated full access to tasks" on public.tasks
  for all to authenticated using (true) with check (true);

create policy "Authenticated full access to proposals" on public.proposals
  for all to authenticated using (true) with check (true);

-- Public read access to proposals (for client-facing proposal page)
create policy "Public read proposals" on public.proposals
  for select to anon using (true);

-- Public read access to events through proposals
create policy "Public read events via proposals" on public.events
  for select to anon using (
    exists (select 1 from public.proposals where proposals.event_id = events.id)
  );

-- Public read access to equipment via proposals
create policy "Public read equipment via proposals" on public.equipment
  for select to anon using (
    exists (select 1 from public.proposals where proposals.event_id = equipment.event_id)
  );

-- Public update proposals (to mark viewed_at)
create policy "Public update proposals viewed_at" on public.proposals
  for update to anon using (true) with check (true);

-- Indexes
create index idx_events_status on public.events(status);
create index idx_events_date on public.events(date);
create index idx_equipment_event_id on public.equipment(event_id);
create index idx_tasks_event_id on public.tasks(event_id);
create index idx_proposals_event_id on public.proposals(event_id);
