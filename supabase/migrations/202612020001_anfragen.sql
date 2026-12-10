begin;

create table public.anfragen (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  role text not null check (role in ('lehrling', 'betrieb')),
  course text not null check (course in ('medien', 'ecommerce', 'reisebuero')),
  format text check (format in ('gruppe', 'simulation', 'einzel')),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  company text check (char_length(company) between 1 and 160),
  message text check (char_length(message) <= 2000),
  check ((role = 'betrieb') = (company is not null))
);

alter table public.anfragen enable row level security;
revoke all on table public.anfragen from public, anon, authenticated, service_role;
grant insert (role, course, format, name, email, company, message)
  on table public.anfragen to service_role;

commit;
