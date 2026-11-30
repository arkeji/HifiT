-- ============================================================================
-- HIFIT — Script SQL Consolidado e Idempotente (Fases 1, 2 y 3)
-- Copia y pega TODO este archivo en el SQL Editor de Supabase y ejecútalo.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. CORRECCIÓN DEFINITIVA DE RLS EN PROFILES Y SUBSCRIPTIONS
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Admins can view all profiles" on public.profiles;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

drop policy if exists "Users can view own subscriptions" on public.subscriptions;
drop policy if exists "Admins manage subscriptions" on public.subscriptions;

create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Admins manage subscriptions"
  on public.subscriptions for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. AJUSTES DE ESQUEMA Y FUNCIÓN RPC (FASES 2 Y 3)
-- ----------------------------------------------------------------------------
alter table public.subscriptions
  drop constraint if exists subscriptions_status_check;

alter table public.subscriptions
  add constraint subscriptions_status_check
  check (status in ('active', 'inactive', 'past_due', 'pending'));

create or replace function public.decrement_stock(
  p_variant_id uuid,
  p_quantity integer
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_stock integer;
begin
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'La cantidad a descontar debe ser mayor a 0';
  end if;

  update public.product_variants
  set stock_quantity = stock_quantity - p_quantity
  where id = p_variant_id
    and stock_quantity >= p_quantity
  returning stock_quantity into v_new_stock;

  if not found then
    raise exception 'Stock insuficiente o variante no encontrada (%)', p_variant_id;
  end if;

  return v_new_stock;
end;
$$;

grant execute on function public.decrement_stock(uuid, integer) to authenticated, service_role;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'uq_exercises_name'
  ) then
    alter table public.exercises add constraint uq_exercises_name unique (name);
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 3. SEED IDEMPOTENTE DEL CATÁLOGO OFICIAL HIFIT (FASE 2)
-- ----------------------------------------------------------------------------
insert into public.products (name, slug, description, category, base_price, is_digital, is_preorder, images, active)
values
  (
    'HIFIT: Sistema de Entrenamiento Integral',
    'hifit-sistema-de-entrenamiento-integral',
    'Obra oficial de Iván Hamilton. Reúne la base científica, fisiología del ejercicio, cadenas musculares, efecto EPOC, las 7 técnicas propias (Altres, Relay, Raping, 4 All, Bionic, Sempli, Steel), rutinas de 4 semanas y la Hoja de Control.',
    'book',
    29.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Guía Básica de Biomecánica Muscular: Principios Fundamentales, Anatomía en Movimiento y Análisis del Ejercicio',
    'guia-basica-de-biomecanica-muscular',
    'Próximo lanzamiento de Iván Hamilton. Estudio profundo de palancas óseas, ejes y planos anatómicos, vectores de fuerza y análisis mecánico aplicado a la prevención de lesiones y máximo rendimiento.',
    'book',
    34.00,
    false,
    true,
    '{}',
    true
  ),
  (
    'Kit de Entrenamiento en Suspensión HIFIT Pro',
    'kit-suspension-hifit-pro',
    'Sistema profesional de cuerdas y anclajes de alta resistencia para entrenamiento multidimensional con peso corporal, estabilización del Core y ejercicios HIFIT en suspensión.',
    'accessory',
    68.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Set de Ligas y Bandas de Resistencia Biomecánica',
    'set-ligas-resistencia-biomecanica',
    'Bandas elásticas de látex natural grado profesional para trabajo de tensión continua, activación escapular, Press with Band, Rainbow y rehabilitación articular.',
    'accessory',
    24.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Plataforma de Propiocepción Balance Board / Bosu HIFIT',
    'plataforma-propiocepcion-balance-board-bosu',
    'Superficie inestable diseñada para retar el equilibrio estático y dinámico, fortalecer tobillos, rodillas y Core, y potenciar las posturas unipodales HIFIT.',
    'accessory',
    54.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Franela Técnica Dry-Fit HIFIT',
    'franela-tecnica-dry-fit-hifit',
    'Camiseta deportiva de corte atlético con tecnología de evaporación rápida, costuras planas ergonómicas y emblema oficial HIFIT.',
    'apparel',
    28.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Short Deportivo de Alto Rendimiento HIFIT',
    'short-deportivo-alto-rendimiento-hifit',
    'Short ligero con elasticidad en 4 direcciones para máxima amplitud en sentadillas profundas, lunges, pliometría y posturas unipodales.',
    'apparel',
    32.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Beta-Alanina Pura HIFIT Performance',
    'beta-alanina-pura-hifit-performance',
    'Respaldada en la bibliografía de HIFIT para elevar los niveles de carnosina intramuscular, retrasar la fatiga en intervalos HIIT y potenciar el desarrollo muscular.',
    'supplement',
    36.00,
    false,
    false,
    '{}',
    true
  ),
  (
    'Creatina Monohidratada Micronizada HIFIT',
    'creatina-monohidratada-micronizada-hifit',
    'Monohidrato de creatina micronizada de máxima pureza para optimizar la resíntesis de ATP y fosfocreatina en esfuerzos máximos de 5 a 8 segundos y series de alta intensidad.',
    'supplement',
    34.00,
    false,
    false,
    '{}',
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  base_price = excluded.base_price,
  is_digital = excluded.is_digital,
  is_preorder = excluded.is_preorder,
  active = excluded.active;

insert into public.product_variants (product_id, sku, name, price_modifier, stock_quantity)
select p.id, v.sku, v.name, v.price_modifier, v.stock_quantity
from (
  values
    ('hifit-sistema-de-entrenamiento-integral', 'HIFIT-BOOK-01-PDF', 'Edición Digital PDF', 0.00, 999),
    ('hifit-sistema-de-entrenamiento-integral', 'HIFIT-BOOK-01-IMP', 'Edición Impresa (Tapa Blanda)', 15.00, 45),
    ('guia-basica-de-biomecanica-muscular', 'HIFIT-BOOK-02-PRE-PDF', 'Preventa Edición Digital PDF', 0.00, 500),
    ('guia-basica-de-biomecanica-muscular', 'HIFIT-BOOK-02-PRE-IMP', 'Preventa Edición Impresa', 16.00, 120),
    ('kit-suspension-hifit-pro', 'HIFIT-ACC-SUSP-PRO', 'Kit Pro (Cuerdas + Anclaje Puerta/Barra + Bolso)', 0.00, 25),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-LIG', 'Tensión Ligera (15–25 lbs)', 0.00, 40),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-MED', 'Tensión Media (25–45 lbs)', 4.00, 35),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-ALT', 'Tensión Alta (45–70 lbs)', 8.00, 30),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-KIT', 'Kit Completo (3 Niveles + Anclaje)', 22.00, 20),
    ('plataforma-propiocepcion-balance-board-bosu', 'HIFIT-ACC-BAL-BRD', 'Balance Board Madera/Grip', 0.00, 18),
    ('plataforma-propiocepcion-balance-board-bosu', 'HIFIT-ACC-BOSU-PRO', 'Mini Bosu Pro HIFIT', 14.00, 15),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-S-NEG', 'Talla S • Negro Obsidiana', 0.00, 20),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-M-NEG', 'Talla M • Negro Obsidiana', 0.00, 30),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-L-AZU', 'Talla L • Azul Biomecánico', 0.00, 25),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-XL-AZU', 'Talla XL • Azul Biomecánico', 0.00, 15),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-S', 'Talla S • Negro Carbón', 0.00, 18),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-M', 'Talla M • Negro Carbón', 0.00, 26),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-L', 'Talla L • Negro Carbón', 0.00, 22),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-XL', 'Talla XL • Negro Carbón', 0.00, 12),
    ('beta-alanina-pura-hifit-performance', 'HIFIT-SUP-BA-250', '250g (Sin Sabor)', 0.00, 30),
    ('beta-alanina-pura-hifit-performance', 'HIFIT-SUP-BA-500', '500g (Cítricos)', 20.00, 18),
    ('creatina-monohidratada-micronizada-hifit', 'HIFIT-SUP-CR-300', '300g (60 servicios)', 0.00, 35),
    ('creatina-monohidratada-micronizada-hifit', 'HIFIT-SUP-CR-500', '500g (100 servicios)', 16.00, 24)
) as v(product_slug, sku, name, price_modifier, stock_quantity)
join public.products p on p.slug = v.product_slug
on conflict (sku) do nothing;

-- ----------------------------------------------------------------------------
-- 4. SEED IDEMPOTENTE DE EJERCICIOS HIFIT (FASE 3)
-- ----------------------------------------------------------------------------
insert into public.exercises (
  name, muscle_group, video_url, hifit_technique, difficulty,
  progression_chain, progression_order, is_conditioning, required_equipment, contraindications
)
values
  ('Calistenia Articular: Press de Hombros y Rotaciones Sin Peso', 'calentamiento', 'https://videos.hifit.com/placeholder/calentamiento-hombros', 'Standard', 'principiante', 'warmup_upper', 1, true, '{}', '{}'),
  ('Elevaciones Frontales/Laterales + Elevación de Rodillas Dinámica', 'calentamiento', 'https://videos.hifit.com/placeholder/calentamiento-dinamico', 'Standard', 'principiante', 'warmup_fullbody', 1, true, '{}', '{}'),
  ('Push-ups con Rodillas Apoyadas (Acondicionamiento)', 'pectoral', 'https://videos.hifit.com/placeholder/pushups-rodillas', 'Standard', 'principiante', 'pushup_horizontal', 1, true, '{}', '{}'),
  ('Push-ups Estándar HIFIT (Manos a Altura Media del Pectoral)', 'pectoral', 'https://videos.hifit.com/placeholder/pushups-estandar', 'Bionic', 'intermedio', 'pushup_horizontal', 2, true, '{}', '{"hombro"}'),
  ('Asimetric / Twister Push-ups', 'pectoral', 'https://videos.hifit.com/placeholder/asimetric-twister-pushups', '4 All', 'avanzado', 'pushup_horizontal', 3, false, '{}', '{"hombro","lumbar"}'),
  ('Power / Clapping Push-ups Pliométricos', 'pectoral', 'https://videos.hifit.com/placeholder/power-pushups', 'Sempli', 'avanzado', 'pushup_horizontal', 4, false, '{}', '{"hombro","embarazo"}'),
  ('Stand Fly en Sagital Balance (Mancuerna Unilateral)', 'pectoral', 'https://videos.hifit.com/placeholder/stand-fly-sagital', 'Altres', 'intermedio', 'pec_fly', 1, true, '{"mancuernas"}', '{"tobillo"}'),
  ('Disk Press / Press Isométrico entre Palmas', 'pectoral', 'https://videos.hifit.com/placeholder/disk-press', '4 All', 'intermedio', 'pec_press', 1, false, '{"mancuernas"}', '{"hipertension"}'),
  ('Fly Press Asimétrico en Suspensión / Piso (Electric Push-ups)', 'pectoral', 'https://videos.hifit.com/placeholder/electric-pushups', 'Relay', 'avanzado', 'pec_fly', 2, false, '{"suspension"}', '{"hombro","lumbar"}'),
  ('Squat Básico Controlado (Peso hacia Talones)', 'piernas', 'https://videos.hifit.com/placeholder/squat-basico', 'Standard', 'principiante', 'squat_pattern', 1, true, '{}', '{}'),
  ('Squat Unlevel / Squat Kick Alterno', 'piernas', 'https://videos.hifit.com/placeholder/squat-kick', 'Altres', 'intermedio', 'squat_pattern', 2, true, '{}', '{"rodilla"}'),
  ('Explosive Squat 4 All (Isometría 4s + Salto)', 'piernas', 'https://videos.hifit.com/placeholder/explosive-squat-4all', '4 All', 'avanzado', 'squat_pattern', 3, false, '{}', '{"rodilla","lumbar","embarazo","hipertension"}'),
  ('Power Squat Pliométrico con Plataforma de Absorción', 'piernas', 'https://videos.hifit.com/placeholder/power-squat', 'Sempli', 'avanzado', 'squat_pattern', 4, false, '{}', '{"rodilla","tobillo","embarazo"}'),
  ('Reverse Lunges Controlados (Sin Impacto)', 'piernas', 'https://videos.hifit.com/placeholder/reverse-lunges', 'Standard', 'principiante', 'lunge_pattern', 1, true, '{}', '{}'),
  ('Dead Lift 1 Leg en Sagital Balance', 'piernas', 'https://videos.hifit.com/placeholder/deadlift-1leg', 'Steel', 'intermedio', 'hinge_pattern', 2, false, '{"mancuernas"}', '{"lumbar","tobillo"}'),
  ('Cuatripodal Flex (Cadena Cerrada de Cuádriceps)', 'piernas', 'https://videos.hifit.com/placeholder/cuatripodal-flex', 'Raping', 'intermedio', 'quad_closed', 1, false, '{}', '{"rodilla","hipertension"}'),
  ('Press with Band / Remo Escapular con Liga', 'espalda', 'https://videos.hifit.com/placeholder/press-with-band', 'Standard', 'principiante', 'pull_row', 1, true, '{"ligas"}', '{}'),
  ('Row en Sagital Balance con Mancuernas', 'espalda', 'https://videos.hifit.com/placeholder/row-sagital-balance', 'Relay', 'intermedio', 'pull_row', 2, true, '{"mancuernas"}', '{"lumbar","tobillo"}'),
  ('Remo en Suspensión Static Walk (4 Pasos)', 'espalda', 'https://videos.hifit.com/placeholder/remo-suspension-walk', 'Raping', 'intermedio', 'pull_suspension', 2, false, '{"suspension"}', '{"hipertension"}'),
  ('Pull Ups Side/Side en Suspensión o Barra', 'espalda', 'https://videos.hifit.com/placeholder/pullups-sideside', 'Steel', 'avanzado', 'pull_suspension', 3, false, '{"suspension"}', '{"hombro"}'),
  ('Elevación Frontal en Frontal Balance con Rotación', 'hombros', 'https://videos.hifit.com/placeholder/elevacion-frontal-balance', 'Standard', 'principiante', 'shoulder_raise', 1, true, '{"mancuernas"}', '{"tobillo"}'),
  ('Press "I" / "Y" Asimétrico con Mancuernas', 'hombros', 'https://videos.hifit.com/placeholder/press-iy', 'Relay', 'intermedio', 'shoulder_press', 2, true, '{"mancuernas"}', '{"hombro"}'),
  ('Elevación Lateral Semi-Flexionada en Bosu / Unipodal', 'hombros', 'https://videos.hifit.com/placeholder/elevacion-lateral-bosu', '4 All', 'intermedio', 'shoulder_raise', 2, false, '{"mancuernas","bosu"}', '{"hombro","tobillo"}'),
  ('Extensión Atrás con Mancuernas en Sagital Balance / Lunges', 'triceps', 'https://videos.hifit.com/placeholder/extension-atras-triceps', 'Standard', 'principiante', 'triceps_ext', 1, true, '{"mancuernas"}', '{}'),
  ('Push Up Francés (Media Plancha a Plancha)', 'triceps', 'https://videos.hifit.com/placeholder/pushup-frances', 'Bionic', 'intermedio', 'triceps_ext', 2, false, '{}', '{"hombro"}'),
  ('Pressover Combinado (Press Francés + Pullover)', 'triceps', 'https://videos.hifit.com/placeholder/pressover', 'Sempli', 'avanzado', 'triceps_ext', 3, false, '{"mancuernas"}', '{"hombro"}'),
  ('Curl Básico en Bipedestación / Frontal Balance', 'biceps', 'https://videos.hifit.com/placeholder/curl-basico-balance', 'Altres', 'principiante', 'biceps_curl', 1, true, '{"mancuernas"}', '{}'),
  ('Curl Concentrado en Sagital Balance', 'biceps', 'https://videos.hifit.com/placeholder/curl-concentrado-sagital', 'Bionic', 'intermedio', 'biceps_curl', 2, false, '{"mancuernas"}', '{"tobillo"}'),
  ('Tribilunges (Súper-Ejercicio Bíceps + Tríceps en Lunges)', 'biceps', 'https://videos.hifit.com/placeholder/tribilunges', 'Steel', 'avanzado', 'biceps_curl', 3, false, '{"mancuernas"}', '{"rodilla","lumbar"}'),
  ('Media Plancha Isométrica Alineada (Retroversión Pélvica)', 'core', 'https://videos.hifit.com/placeholder/media-plancha', 'Standard', 'principiante', 'core_plank', 1, true, '{}', '{}'),
  ('Mountain Climber Circle / Elevación de Rodillas Lateral', 'core', 'https://videos.hifit.com/placeholder/mountain-climber-circle', 'Bionic', 'intermedio', 'core_plank', 2, true, '{}', '{"hombro","embarazo"}'),
  ('Assassin Knee Up / Worm Dinámico', 'core', 'https://videos.hifit.com/placeholder/assassin-knee-up', 'Sempli', 'avanzado', 'core_plank', 3, false, '{}', '{"rodilla","lumbar","hipertension","embarazo"}'),
  ('Estiramiento FNP de Cadena Posterior y Pectoral (10s + 10s + 15s)', 'flexibilidad', 'https://videos.hifit.com/placeholder/flexibilidad-fnp', 'Standard', 'principiante', 'cooldown_fnp', 1, true, '{}', '{}')
on conflict (name) do nothing;
