-- ===================================================================
-- MIGRACIÓN MANUAL PARA ESTRUCTURA MEJORADA DE CROSSFIT
-- Ejecutar en Supabase Dashboard > SQL Editor
-- ===================================================================

-- 1. AGREGAR NUEVAS COLUMNAS A LA TABLA PLANS
-- ===================================================================

-- Tipo de entrenamiento (mixed, strength, metcon, gymnastics)
ALTER TABLE plans ADD COLUMN IF NOT EXISTS training_type text DEFAULT 'mixed';

-- Áreas de enfoque como JSON array
ALTER TABLE plans ADD COLUMN IF NOT EXISTS focus_areas jsonb DEFAULT '[]'::jsonb;

-- Equipamiento requerido como JSON array
ALTER TABLE plans ADD COLUMN IF NOT EXISTS equipment_required jsonb DEFAULT '[]'::jsonb;

-- Días de entrenamiento de la semana
ALTER TABLE plans ADD COLUMN IF NOT EXISTS workout_days jsonb DEFAULT '["monday", "wednesday", "friday"]'::jsonb;

-- Días de descanso
ALTER TABLE plans ADD COLUMN IF NOT EXISTS rest_days jsonb DEFAULT '["tuesday", "thursday", "saturday", "sunday"]'::jsonb;

-- Tipo de progresión
ALTER TABLE plans ADD COLUMN IF NOT EXISTS progression_type text DEFAULT 'linear';

-- Objetivos del plan
ALTER TABLE plans ADD COLUMN IF NOT EXISTS target_goals jsonb DEFAULT '[]'::jsonb;

-- Distribución de intensidad
ALTER TABLE plans ADD COLUMN IF NOT EXISTS intensity_distribution jsonb DEFAULT '{"low": 60, "moderate": 30, "high": 10}'::jsonb;

-- Tags para categorización
ALTER TABLE plans ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- Duración estimada en minutos
ALTER TABLE plans ADD COLUMN IF NOT EXISTS estimated_duration_minutes integer DEFAULT 60;

-- Nivel de prerequisito
ALTER TABLE plans ADD COLUMN IF NOT EXISTS prerequisite_level text DEFAULT 'beginner';

-- Notas del coach
ALTER TABLE plans ADD COLUMN IF NOT EXISTS coach_notes text;

-- Plan activo o no
ALTER TABLE plans ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT false;

-- ===================================================================
-- 2. CREAR TABLA TRAINING_SESSIONS (SESIONES DE ENTRENAMIENTO)
-- ===================================================================

CREATE TABLE IF NOT EXISTS training_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
  session_name text NOT NULL,
  session_description text,
  estimated_duration_minutes integer DEFAULT 60,
  difficulty_override text CHECK (difficulty_override IN ('RX', 'Scaled', 'Beginner')),
  warm_up_notes text,
  cool_down_notes text,
  coach_notes text,
  equipment_override jsonb,
  order_index integer NOT NULL DEFAULT 0,
  is_rest_day boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Constraints
  UNIQUE(plan_week_id, day_of_week)
);

-- ===================================================================
-- 3. CREAR TABLA TRAINING_BLOCKS (BLOQUES DE ENTRENAMIENTO)
-- ===================================================================

CREATE TABLE IF NOT EXISTS training_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_session_id uuid NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
  block_type text NOT NULL CHECK (block_type IN ('warmup', 'strength', 'metcon', 'wod', 'gymnastics', 'cooldown', 'mobility')),
  block_name text NOT NULL,
  block_description text,
  duration_minutes integer,
  rest_between_exercises integer DEFAULT 0,
  rounds integer DEFAULT 1,
  time_cap_minutes integer,
  scoring_type text CHECK (scoring_type IN ('time', 'reps', 'weight', 'distance', 'calories')),
  equipment_required jsonb DEFAULT '[]'::jsonb,
  intensity_level text CHECK (intensity_level IN ('low', 'moderate', 'high')),
  order_index integer NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ===================================================================
-- 4. CREAR TABLA BLOCK_EXERCISES (EJERCICIOS ESPECÍFICOS)
-- ===================================================================

CREATE TABLE IF NOT EXISTS block_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_block_id uuid NOT NULL REFERENCES training_blocks(id) ON DELETE CASCADE,
  movement_id uuid REFERENCES movements(id),
  exercise_name text NOT NULL,
  reps integer,
  weight_kg numeric,
  distance_meters integer,
  duration_seconds integer,
  calories integer,
  percentage_1rm numeric CHECK (percentage_1rm > 0 AND percentage_1rm <= 150),
  rpe integer CHECK (rpe >= 1 AND rpe <= 10),
  tempo text,
  rest_seconds integer DEFAULT 0,
  order_index integer NOT NULL DEFAULT 0,
  notes text,
  scaling_options jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ===================================================================
-- 5. CREAR ÍNDICES PARA OPTIMIZAR CONSULTAS
-- ===================================================================

-- Índices para training_sessions
CREATE INDEX IF NOT EXISTS idx_training_sessions_plan_week_id ON training_sessions(plan_week_id);
CREATE INDEX IF NOT EXISTS idx_training_sessions_day_of_week ON training_sessions(day_of_week);

-- Índices para training_blocks
CREATE INDEX IF NOT EXISTS idx_training_blocks_session_id ON training_blocks(training_session_id);
CREATE INDEX IF NOT EXISTS idx_training_blocks_type ON training_blocks(block_type);

-- Índices para block_exercises
CREATE INDEX IF NOT EXISTS idx_block_exercises_block_id ON block_exercises(training_block_id);
CREATE INDEX IF NOT EXISTS idx_block_exercises_movement_id ON block_exercises(movement_id);

-- ===================================================================
-- 6. CONFIGURAR ROW LEVEL SECURITY (RLS)
-- ===================================================================

-- Habilitar RLS en las nuevas tablas
ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE block_exercises ENABLE ROW LEVEL SECURITY;

-- Políticas para training_sessions
CREATE POLICY "Users can view training_sessions of their plans" ON training_sessions
  FOR SELECT USING (
    plan_week_id IN (
      SELECT pw.id FROM plan_weeks pw
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid() OR p.is_public = true
    )
  );

CREATE POLICY "Users can manage training_sessions of their plans" ON training_sessions
  FOR ALL USING (
    plan_week_id IN (
      SELECT pw.id FROM plan_weeks pw
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid()
    )
  );

-- Políticas para training_blocks
CREATE POLICY "Users can view training_blocks of their plans" ON training_blocks
  FOR SELECT USING (
    training_session_id IN (
      SELECT ts.id FROM training_sessions ts
      JOIN plan_weeks pw ON ts.plan_week_id = pw.id
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid() OR p.is_public = true
    )
  );

CREATE POLICY "Users can manage training_blocks of their plans" ON training_blocks
  FOR ALL USING (
    training_session_id IN (
      SELECT ts.id FROM training_sessions ts
      JOIN plan_weeks pw ON ts.plan_week_id = pw.id
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid()
    )
  );

-- Políticas para block_exercises
CREATE POLICY "Users can view block_exercises of their plans" ON block_exercises
  FOR SELECT USING (
    training_block_id IN (
      SELECT tb.id FROM training_blocks tb
      JOIN training_sessions ts ON tb.training_session_id = ts.id
      JOIN plan_weeks pw ON ts.plan_week_id = pw.id
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid() OR p.is_public = true
    )
  );

CREATE POLICY "Users can manage block_exercises of their plans" ON block_exercises
  FOR ALL USING (
    training_block_id IN (
      SELECT tb.id FROM training_blocks tb
      JOIN training_sessions ts ON tb.training_session_id = ts.id
      JOIN plan_weeks pw ON ts.plan_week_id = pw.id
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid()
    )
  );

-- ===================================================================
-- 7. VERIFICACIÓN: MOSTRAR ESTRUCTURA ACTUALIZADA
-- ===================================================================

-- Verificar columnas de la tabla plans
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'plans' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificar que las nuevas tablas se crearon
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('training_sessions', 'training_blocks', 'block_exercises');

-- ===================================================================
-- MIGRACIÓN COMPLETADA ✅
-- 
-- Esto agrega:
-- ✅ 13 nuevas columnas a la tabla 'plans'
-- ✅ Tabla 'training_sessions' para sesiones completas
-- ✅ Tabla 'training_blocks' para bloques (warmup, strength, WOD, etc.)
-- ✅ Tabla 'block_exercises' para ejercicios específicos
-- ✅ Índices optimizados para consultas rápidas
-- ✅ Políticas RLS para seguridad
-- ✅ Verificación de la estructura
-- ===================================================================
