-- ============================================================================
-- HIFIT — Fase 3: Seed de Catálogo Cerrado de Ejercicios HIFIT (32 ejercicios)
-- Basado en HIFIT: Sistema de Entrenamiento Integral (Iván Hamilton)
-- ============================================================================

-- Evitar duplicados si se re-ejecuta el seed
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'uq_exercises_name'
  ) then
    alter table public.exercises add constraint uq_exercises_name unique (name);
  end if;
end $$;

insert into public.exercises (
  name,
  muscle_group,
  video_url,
  hifit_technique,
  difficulty,
  progression_chain,
  progression_order,
  is_conditioning,
  required_equipment,
  contraindications
)
values
  -- ==========================================================================
  -- CALENTAMIENTO (Calistenia Inicial HIFIT)
  -- ==========================================================================
  (
    'Calistenia Articular: Press de Hombros y Rotaciones Sin Peso',
    'calentamiento',
    'https://videos.hifit.com/placeholder/calentamiento-hombros',
    'Standard',
    'principiante',
    'warmup_upper',
    1,
    true,
    '{}',
    '{}'
  ),
  (
    'Elevaciones Frontales/Laterales + Elevación de Rodillas Dinámica',
    'calentamiento',
    'https://videos.hifit.com/placeholder/calentamiento-dinamico',
    'Standard',
    'principiante',
    'warmup_fullbody',
    1,
    true,
    '{}',
    '{}'
  ),

  -- ==========================================================================
  -- PECTORAL (Cadena pushup_horizontal & fly_press)
  -- ==========================================================================
  (
    'Push-ups con Rodillas Apoyadas (Acondicionamiento)',
    'pectoral',
    'https://videos.hifit.com/placeholder/pushups-rodillas',
    'Standard',
    'principiante',
    'pushup_horizontal',
    1,
    true,
    '{}',
    '{}'
  ),
  (
    'Push-ups Estándar HIFIT (Manos a Altura Media del Pectoral)',
    'pectoral',
    'https://videos.hifit.com/placeholder/pushups-estandar',
    'Bionic',
    'intermedio',
    'pushup_horizontal',
    2,
    true,
    '{}',
    '{"hombro"}'
  ),
  (
    'Asimetric / Twister Push-ups',
    'pectoral',
    'https://videos.hifit.com/placeholder/asimetric-twister-pushups',
    '4 All',
    'avanzado',
    'pushup_horizontal',
    3,
    false,
    '{}',
    '{"hombro","lumbar"}'
  ),
  (
    'Power / Clapping Push-ups Pliométricos',
    'pectoral',
    'https://videos.hifit.com/placeholder/power-pushups',
    'Sempli',
    'avanzado',
    'pushup_horizontal',
    4,
    false,
    '{}',
    '{"hombro","embarazo"}'
  ),
  (
    'Stand Fly en Sagital Balance (Mancuerna Unilateral)',
    'pectoral',
    'https://videos.hifit.com/placeholder/stand-fly-sagital',
    'Altres',
    'intermedio',
    'pec_fly',
    1,
    true,
    '{"mancuernas"}',
    '{"tobillo"}'
  ),
  (
    'Disk Press / Press Isométrico entre Palmas',
    'pectoral',
    'https://videos.hifit.com/placeholder/disk-press',
    '4 All',
    'intermedio',
    'pec_press',
    1,
    false,
    '{"mancuernas"}',
    '{"hipertension"}'
  ),
  (
    'Fly Press Asimétrico en Suspensión / Piso (Electric Push-ups)',
    'pectoral',
    'https://videos.hifit.com/placeholder/electric-pushups',
    'Relay',
    'avanzado',
    'pec_fly',
    2,
    false,
    '{"suspension"}',
    '{"hombro","lumbar"}'
  ),

  -- ==========================================================================
  -- PIERNAS (Cadena squat_pattern & lunge_pattern)
  -- ==========================================================================
  (
    'Squat Básico Controlado (Peso hacia Talones)',
    'piernas',
    'https://videos.hifit.com/placeholder/squat-basico',
    'Standard',
    'principiante',
    'squat_pattern',
    1,
    true,
    '{}',
    '{}'
  ),
  (
    'Squat Unlevel / Squat Kick Alterno',
    'piernas',
    'https://videos.hifit.com/placeholder/squat-kick',
    'Altres',
    'intermedio',
    'squat_pattern',
    2,
    true,
    '{}',
    '{"rodilla"}'
  ),
  (
    'Explosive Squat 4 All (Isometría 4s + Salto)',
    'piernas',
    'https://videos.hifit.com/placeholder/explosive-squat-4all',
    '4 All',
    'avanzado',
    'squat_pattern',
    3,
    false,
    '{}',
    '{"rodilla","lumbar","embarazo","hipertension"}'
  ),
  (
    'Power Squat Pliométrico con Plataforma de Absorción',
    'piernas',
    'https://videos.hifit.com/placeholder/power-squat',
    'Sempli',
    'avanzado',
    'squat_pattern',
    4,
    false,
    '{}',
    '{"rodilla","tobillo","embarazo"}'
  ),
  (
    'Reverse Lunges Controlados (Sin Impacto)',
    'piernas',
    'https://videos.hifit.com/placeholder/reverse-lunges',
    'Standard',
    'principiante',
    'lunge_pattern',
    1,
    true,
    '{}',
    '{}'
  ),
  (
    'Dead Lift 1 Leg en Sagital Balance',
    'piernas',
    'https://videos.hifit.com/placeholder/deadlift-1leg',
    'Steel',
    'intermedio',
    'hinge_pattern',
    2,
    false,
    '{"mancuernas"}',
    '{"lumbar","tobillo"}'
  ),
  (
    'Cuatripodal Flex (Cadena Cerrada de Cuádriceps)',
    'piernas',
    'https://videos.hifit.com/placeholder/cuatripodal-flex',
    'Raping',
    'intermedio',
    'quad_closed',
    1,
    false,
    '{}',
    '{"rodilla","hipertension"}'
  ),

  -- ==========================================================================
  -- ESPALDA (Cadena pull_row)
  -- ==========================================================================
  (
    'Press with Band / Remo Escapular con Liga',
    'espalda',
    'https://videos.hifit.com/placeholder/press-with-band',
    'Standard',
    'principiante',
    'pull_row',
    1,
    true,
    '{"ligas"}',
    '{}'
  ),
  (
    'Row en Sagital Balance con Mancuernas',
    'espalda',
    'https://videos.hifit.com/placeholder/row-sagital-balance',
    'Relay',
    'intermedio',
    'pull_row',
    2,
    true,
    '{"mancuernas"}',
    '{"lumbar","tobillo"}'
  ),
  (
    'Remo en Suspensión Static Walk (4 Pasos)',
    'espalda',
    'https://videos.hifit.com/placeholder/remo-suspension-walk',
    'Raping',
    'intermedio',
    'pull_suspension',
    2,
    false,
    '{"suspension"}',
    '{"hipertension"}'
  ),
  (
    'Pull Ups Side/Side en Suspensión o Barra',
    'espalda',
    'https://videos.hifit.com/placeholder/pullups-sideside',
    'Steel',
    'avanzado',
    'pull_suspension',
    3,
    false,
    '{"suspension"}',
    '{"hombro"}'
  ),

  -- ==========================================================================
  -- HOMBROS (Cadena shoulder_press_raise)
  -- ==========================================================================
  (
    'Elevación Frontal en Frontal Balance con Rotación',
    'hombros',
    'https://videos.hifit.com/placeholder/elevacion-frontal-balance',
    'Standard',
    'principiante',
    'shoulder_raise',
    1,
    true,
    '{"mancuernas"}',
    '{"tobillo"}'
  ),
  (
    'Press "I" / "Y" Asimétrico con Mancuernas',
    'hombros',
    'https://videos.hifit.com/placeholder/press-iy',
    'Relay',
    'intermedio',
    'shoulder_press',
    2,
    true,
    '{"mancuernas"}',
    '{"hombro"}'
  ),
  (
    'Elevación Lateral Semi-Flexionada en Bosu / Unipodal',
    'hombros',
    'https://videos.hifit.com/placeholder/elevacion-lateral-bosu',
    '4 All',
    'intermedio',
    'shoulder_raise',
    2,
    false,
    '{"mancuernas","bosu"}',
    '{"hombro","tobillo"}'
  ),

  -- ==========================================================================
  -- TRÍCEPS (Cadena triceps_ext)
  -- ==========================================================================
  (
    'Extensión Atrás con Mancuernas en Sagital Balance / Lunges',
    'triceps',
    'https://videos.hifit.com/placeholder/extension-atras-triceps',
    'Standard',
    'principiante',
    'triceps_ext',
    1,
    true,
    '{"mancuernas"}',
    '{}'
  ),
  (
    'Push Up Francés (Media Plancha a Plancha)',
    'triceps',
    'https://videos.hifit.com/placeholder/pushup-frances',
    'Bionic',
    'intermedio',
    'triceps_ext',
    2,
    false,
    '{}',
    '{"hombro"}'
  ),
  (
    'Pressover Combinado (Press Francés + Pullover)',
    'triceps',
    'https://videos.hifit.com/placeholder/pressover',
    'Sempli',
    'avanzado',
    'triceps_ext',
    3,
    false,
    '{"mancuernas"}',
    '{"hombro"}'
  ),

  -- ==========================================================================
  -- BÍCEPS (Cadena biceps_curl)
  -- ==========================================================================
  (
    'Curl Básico en Bipedestación / Frontal Balance',
    'biceps',
    'https://videos.hifit.com/placeholder/curl-basico-balance',
    'Altres',
    'principiante',
    'biceps_curl',
    1,
    true,
    '{"mancuernas"}',
    '{}'
  ),
  (
    'Curl Concentrado en Sagital Balance',
    'biceps',
    'https://videos.hifit.com/placeholder/curl-concentrado-sagital',
    'Bionic',
    'intermedio',
    'biceps_curl',
    2,
    false,
    '{"mancuernas"}',
    '{"tobillo"}'
  ),
  (
    'Tribilunges (Súper-Ejercicio Bíceps + Tríceps en Lunges)',
    'biceps',
    'https://videos.hifit.com/placeholder/tribilunges',
    'Steel',
    'avanzado',
    'biceps_curl',
    3,
    false,
    '{"mancuernas"}',
    '{"rodilla","lumbar"}'
  ),

  -- ==========================================================================
  -- CORE (Cadena core_plank)
  -- ==========================================================================
  (
    'Media Plancha Isométrica Alineada (Retroversión Pélvica)',
    'core',
    'https://videos.hifit.com/placeholder/media-plancha',
    'Standard',
    'principiante',
    'core_plank',
    1,
    true,
    '{}',
    '{}'
  ),
  (
    'Mountain Climber Circle / Elevación de Rodillas Lateral',
    'core',
    'https://videos.hifit.com/placeholder/mountain-climber-circle',
    'Bionic',
    'intermedio',
    'core_plank',
    2,
    true,
    '{}',
    '{"hombro","embarazo"}'
  ),
  (
    'Assassin Knee Up / Worm Dinámico',
    'core',
    'https://videos.hifit.com/placeholder/assassin-knee-up',
    'Sempli',
    'avanzado',
    'core_plank',
    3,
    false,
    '{}',
    '{"rodilla","lumbar","hipertension","embarazo"}'
  ),

  -- ==========================================================================
  -- FLEXIBILIDAD (Vuelta a la Calma / FNP)
  -- ==========================================================================
  (
    'Estiramiento FNP de Cadena Posterior y Pectoral (10s + 10s + 15s)',
    'flexibilidad',
    'https://videos.hifit.com/placeholder/flexibilidad-fnp',
    'Standard',
    'principiante',
    'cooldown_fnp',
    1,
    true,
    '{}',
    '{}'
  )
on conflict (name) do nothing;
