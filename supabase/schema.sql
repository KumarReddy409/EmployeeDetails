-- Employees
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  department text not null,
  joiningDate date not null,
  email text,
  remainingLeaves int
);

-- Tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  employeeId uuid not null references public.employees(id) on delete cascade,
  description text not null,
  startDate date not null,
  dueDate date not null,
  status text not null,
  completionDate date
);

-- Leaves
create table if not exists public.leaves (
  id uuid primary key default gen_random_uuid(),
  employeeId uuid not null references public.employees(id) on delete cascade,
  type text not null,
  startDate date not null,
  endDate date not null,
  status text not null
);

-- Enable realtime
alter publication supabase_realtime add table employees, tasks, leaves;


