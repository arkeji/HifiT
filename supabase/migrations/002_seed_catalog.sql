-- ============================================================================
-- HIFIT — Fase 2: Seed de Catálogo Inicial, RPC de Inventario y Ajustes
-- ============================================================================

-- 1. Permitir estado 'pending' en subscriptions para pagos por comprobante
alter table public.subscriptions
  drop constraint if exists subscriptions_status_check;

alter table public.subscriptions
  add constraint subscriptions_status_check
  check (status in ('active', 'inactive', 'past_due', 'pending'));

-- 2. Función RPC atómica para descontar inventario y evitar sobreventas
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

-- 3. Seed de Productos Oficiales HIFIT (idempotente por slug / sku)

-- 3.1 LIBROS (book)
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
  -- 3.2 ACCESORIOS (accessory)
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
  -- 3.3 INDUMENTARIA (apparel)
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
  -- 3.4 SUPLEMENTACIÓN (supplement)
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
on conflict (slug) do nothing;

-- 4. Seed de Variantes (product_variants) con SKU y stock
insert into public.product_variants (product_id, sku, name, price_modifier, stock_quantity)
select p.id, v.sku, v.name, v.price_modifier, v.stock_quantity
from (
  values
    -- Libro 1: HIFIT
    ('hifit-sistema-de-entrenamiento-integral', 'HIFIT-BOOK-01-PDF', 'Edición Digital PDF', 0.00, 999),
    ('hifit-sistema-de-entrenamiento-integral', 'HIFIT-BOOK-01-IMP', 'Edición Impresa (Tapa Blanda)', 15.00, 45),

    -- Libro 2: Guía Básica de Biomecánica Muscular (Preventa)
    ('guia-basica-de-biomecanica-muscular', 'HIFIT-BOOK-02-PRE-PDF', 'Preventa Edición Digital PDF', 0.00, 500),
    ('guia-basica-de-biomecanica-muscular', 'HIFIT-BOOK-02-PRE-IMP', 'Preventa Edición Impresa', 16.00, 120),

    -- Kit Suspensión
    ('kit-suspension-hifit-pro', 'HIFIT-ACC-SUSP-PRO', 'Kit Pro (Cuerdas + Anclaje Puerta/Barra + Bolso)', 0.00, 25),

    -- Set de Ligas
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-LIG', 'Tensión Ligera (15–25 lbs)', 0.00, 40),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-MED', 'Tensión Media (25–45 lbs)', 4.00, 35),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-ALT', 'Tensión Alta (45–70 lbs)', 8.00, 30),
    ('set-ligas-resistencia-biomecanica', 'HIFIT-ACC-BAND-KIT', 'Kit Completo (3 Niveles + Anclaje)', 22.00, 20),

    -- Plataforma Propiocepción
    ('plataforma-propiocepcion-balance-board-bosu', 'HIFIT-ACC-BAL-BRD', 'Balance Board Madera/Grip', 0.00, 18),
    ('plataforma-propiocepcion-balance-board-bosu', 'HIFIT-ACC-BOSU-PRO', 'Mini Bosu Pro HIFIT', 14.00, 15),

    -- Franela Dry-Fit
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-S-NEG', 'Talla S • Negro Obsidiana', 0.00, 20),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-M-NEG', 'Talla M • Negro Obsidiana', 0.00, 30),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-L-AZU', 'Talla L • Azul Biomecánico', 0.00, 25),
    ('franela-tecnica-dry-fit-hifit', 'HIFIT-APP-TEE-XL-AZU', 'Talla XL • Azul Biomecánico', 0.00, 15),

    -- Short Deportivo
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-S', 'Talla S • Negro Carbón', 0.00, 18),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-M', 'Talla M • Negro Carbón', 0.00, 26),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-L', 'Talla L • Negro Carbón', 0.00, 22),
    ('short-deportivo-alto-rendimiento-hifit', 'HIFIT-APP-SHT-XL', 'Talla XL • Negro Carbón', 0.00, 12),

    -- Beta-Alanina
    ('beta-alanina-pura-hifit-performance', 'HIFIT-SUP-BA-250', '250g (Sin Sabor)', 0.00, 30),
    ('beta-alanina-pura-hifit-performance', 'HIFIT-SUP-BA-500', '500g (Cítricos)', 20.00, 18),

    -- Creatina
    ('creatina-monohidratada-micronizada-hifit', 'HIFIT-SUP-CR-300', '300g (60 servicios)', 0.00, 35),
    ('creatina-monohidratada-micronizada-hifit', 'HIFIT-SUP-CR-500', '500g (100 servicios)', 16.00, 24)
) as v(product_slug, sku, name, price_modifier, stock_quantity)
join public.products p on p.slug = v.product_slug
on conflict (sku) do nothing;
