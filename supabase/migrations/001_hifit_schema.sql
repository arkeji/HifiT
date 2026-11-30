-- ============================================================================
-- HIFIT — Sistema de Entrenamiento Integral
-- Fase 1: Esquema Completo de Base de Datos, Storage y Row Level Security (RLS)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'client' check (role in ('client', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. SUBSCRIPTIONS
-- ----------------------------------------------------------------------------
-- cycle_number:
--   1  => mes inicial (semanas 1–2 acondicionamiento Full Body, semanas 3–4 división muscular)
--   >=2 => meses siguientes (división por grupos musculares las 4 semanas)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_name text not null,
  status text not null default 'inactive' check (status in ('active', 'inactive', 'past_due')),
  start_date timestamptz not null default now(),
  end_date timestamptz,
  cycle_number integer not null default 1 check (cycle_number >= 1),
  payment_reference text,
  created_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);
create index if not exists idx_subscriptions_status on public.subscriptions(status);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS & PRODUCT VARIANTS
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  category text not null check (category in ('book', 'accessory', 'apparel', 'supplement')),
  base_price numeric(10, 2) not null check (base_price >= 0),
  is_digital boolean not null default false,
  is_preorder boolean not null default false,
  images text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_active on public.products(active);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  name text not null,
  price_modifier numeric(10, 2) not null default 0,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id on public.product_variants(product_id);

-- ----------------------------------------------------------------------------
-- 4. ORDERS & ORDER ITEMS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  payment_method text not null,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  payment_proof_url text,
  shipping_address jsonb,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_payment_status on public.orders(payment_status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  item_type text not null default 'product' check (item_type in ('product', 'subscription')),
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- ----------------------------------------------------------------------------
-- 5. EXERCISES (Catálogo cerrado HIFIT)
-- ----------------------------------------------------------------------------
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  muscle_group text not null check (
    muscle_group in (
      'pectoral',
      'piernas',
      'espalda',
      'hombros',
      'triceps',
      'biceps',
      'core',
      'calentamiento',
      'flexibilidad'
    )
  ),
  video_url text,
  hifit_technique text not null default 'Standard' check (
    hifit_technique in ('Altres', 'Relay', 'Raping', '4 All', 'Bionic', 'Sempli', 'Steel', 'Standard')
  ),
  difficulty text not null default 'intermedio' check (
    difficulty in ('principiante', 'intermedio', 'avanzado')
  ),
  progression_chain text,
  progression_order integer not null default 1 check (progression_order >= 1),
  is_conditioning boolean not null default false,
  required_equipment text[] not null default '{}',
  contraindications text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_exercises_muscle_group on public.exercises(muscle_group);
create index if not exists idx_exercises_difficulty on public.exercises(difficulty);
create index if not exists idx_exercises_progression on public.exercises(progression_chain, progression_order);

-- ----------------------------------------------------------------------------
-- 6. USER CLINICAL PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.user_clinical_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  level text not null default 'principiante' check (level in ('principiante', 'intermedio', 'avanzado')),
  goal text not null default 'acondicionamiento_integral',
  days_per_week integer not null default 4 check (days_per_week = 4),
  available_equipment text[] not null default '{}',
  active_injuries text[] not null default '{}',
  medical_conditions text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_clinical_profiles_updated_at on public.user_clinical_profiles;
create trigger trg_clinical_profiles_updated_at
  before update on public.user_clinical_profiles
  for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 7. TRAINING CYCLES & WORKOUT LOGS (Hoja de Control)
-- ----------------------------------------------------------------------------
-- Ciclos de 4 semanas (4 días/semana = 16 sesiones)
create table if not exists public.training_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  cycle_number integer not null default 1 check (cycle_number >= 1),
  start_date date not null default current_date,
  end_date date not null default (current_date + interval '28 days')::date,
  sessions_plan jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_training_cycles_user_id on public.training_cycles(user_id);

-- Registro de sesión individual (warmup, main_workout, cooldown) + Hoja de Control
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.training_cycles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_number integer not null check (week_number between 1 and 4),
  day_number integer not null check (day_number between 1 and 4),
  session_payload jsonb not null default '{"warmup": [], "main_workout": [], "cooldown": []}'::jsonb,
  completed_exercises integer not null default 0 check (completed_exercises >= 0),
  total_exercises integer not null default 0 check (total_exercises >= 0),
  weights_or_progression_notes jsonb not null default '{}'::jsonb,
  completed_at timestamptz
);

create index if not exists idx_workout_logs_user_id on public.workout_logs(user_id);
create index if not exists idx_workout_logs_cycle_id on public.workout_logs(cycle_id);
create unique index if not exists uq_workout_logs_cycle_week_day
  on public.workout_logs(cycle_id, week_number, day_number);

-- ----------------------------------------------------------------------------
-- 8. BLOG POSTS & CURIOSITIES
-- ----------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  category text not null default 'Biomecánica',
  cover_image text,
  read_time_minutes integer not null default 5 check (read_time_minutes > 0),
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_published on public.blog_posts(published, published_at desc);

create table if not exists public.curiosities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  fact text not null,
  metric_highlight text,
  source_reference text,
  category text not null default 'Fisiología',
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.exercises enable row level security;
alter table public.user_clinical_profiles enable row level security;
alter table public.training_cycles enable row level security;
alter table public.workout_logs enable row level security;
alter table public.blog_posts enable row level security;
alter table public.curiosities enable row level security;

-- PROFILES
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- SUBSCRIPTIONS
create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins manage subscriptions"
  on public.subscriptions for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS & VARIANTS
create policy "Anyone can view active products"
  on public.products for select
  using (active = true or public.is_admin());

create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Anyone can view variants of active products"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.active = true or public.is_admin())
    )
  );

create policy "Admins manage product variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS & ORDER ITEMS
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own pending orders or admin"
  on public.orders for update
  using ((auth.uid() = user_id and payment_status = 'pending') or public.is_admin())
  with check ((auth.uid() = user_id and payment_status = 'pending') or public.is_admin());

create policy "Users can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Users can insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- EXERCISES
create policy "Authenticated users can read exercises"
  on public.exercises for select
  using (auth.role() = 'authenticated' or public.is_admin());

create policy "Admins manage exercises"
  on public.exercises for all
  using (public.is_admin())
  with check (public.is_admin());

-- USER CLINICAL PROFILES
create policy "Users manage own clinical profile"
  on public.user_clinical_profiles for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- TRAINING CYCLES & WORKOUT LOGS
create policy "Users manage own training cycles"
  on public.training_cycles for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users manage own workout logs"
  on public.workout_logs for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- BLOG POSTS & CURIOSITIES
create policy "Anyone can read published blog posts"
  on public.blog_posts for select
  using (published = true or public.is_admin());

create policy "Admins manage blog posts"
  on public.blog_posts for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Anyone can read active curiosities"
  on public.curiosities for select
  using (active = true or public.is_admin());

create policy "Admins manage curiosities"
  on public.curiosities for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('products', 'products', true),
  ('blog', 'blog', true),
  ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

-- Public read for products & blog
create policy "Public read access for products bucket"
  on storage.objects for select
  using (bucket_id = 'products');

create policy "Admins upload products bucket"
  on storage.objects for insert
  with check (bucket_id = 'products' and public.is_admin());

create policy "Admins update/delete products bucket"
  on storage.objects for all
  using (bucket_id = 'products' and public.is_admin());

create policy "Public read access for blog bucket"
  on storage.objects for select
  using (bucket_id = 'blog');

create policy "Admins manage blog bucket"
  on storage.objects for all
  using (bucket_id = 'blog' and public.is_admin())
  with check (bucket_id = 'blog' and public.is_admin());

-- Private payment-proofs: users store under <user_id>/<filename>
create policy "Users upload own payment proofs"
  on storage.objects for insert
  with check (
    bucket_id = 'payment-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users and admins read own payment proofs"
  on storage.objects for select
  using (
    bucket_id = 'payment-proofs'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_admin()
    )
  );
