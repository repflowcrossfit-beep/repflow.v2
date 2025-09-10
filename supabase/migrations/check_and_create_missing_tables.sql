-- ===================================================================
-- MIGRACIÓN INTELIGENTE: CREAR SOLO LAS TABLAS QUE FALTAN
-- Ejecutar en Supabase Dashboard > SQL Editor
-- ===================================================================

-- 1. VERIFICAR QUÉ TABLAS YA EXISTEN
-- ===================================================================

DO $$
BEGIN
    RAISE NOTICE 'Verificando tablas existentes...';
    
    -- Verificar training_sessions
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_sessions') THEN
        RAISE NOTICE '✅ Tabla training_sessions ya existe';
    ELSE
        RAISE NOTICE '❌ Tabla training_sessions NO existe - se creará';
    END IF;
    
    -- Verificar training_blocks
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_blocks') THEN
        RAISE NOTICE '✅ Tabla training_blocks ya existe';
    ELSE
        RAISE NOTICE '❌ Tabla training_blocks NO existe - se creará';
    END IF;
    
    -- Verificar block_exercises
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'block_exercises') THEN
        RAISE NOTICE '✅ Tabla block_exercises ya existe';
    ELSE
        RAISE NOTICE '❌ Tabla block_exercises NO existe - se creará';
    END IF;
END $$;

-- ===================================================================
-- 2. CREAR TABLA TRAINING_SESSIONS (SOLO SI NO EXISTE)
-- ===================================================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_sessions') THEN
        CREATE TABLE training_sessions (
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
        
        RAISE NOTICE '✅ Tabla training_sessions creada exitosamente';
    ELSE
        RAISE NOTICE 'ℹ️  Tabla training_sessions ya existía - omitiendo creación';
    END IF;
END $$;

-- ===================================================================
-- 3. CREAR TABLA TRAINING_BLOCKS (SOLO SI NO EXISTE)
-- ===================================================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_blocks') THEN
        CREATE TABLE training_blocks (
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
        
        RAISE NOTICE '✅ Tabla training_blocks creada exitosamente';
    ELSE
        RAISE NOTICE 'ℹ️  Tabla training_blocks ya existía - omitiendo creación';
    END IF;
END $$;

-- ===================================================================
-- 4. CREAR TABLA BLOCK_EXERCISES (SOLO SI NO EXISTE)
-- ===================================================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'block_exercises') THEN
        CREATE TABLE block_exercises (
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
        
        RAISE NOTICE '✅ Tabla block_exercises creada exitosamente';
    ELSE
        RAISE NOTICE 'ℹ️  Tabla block_exercises ya existía - omitiendo creación';
    END IF;
END $$;

-- ===================================================================
-- 5. CREAR ÍNDICES (SOLO SI NO EXISTEN)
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
-- 6. HABILITAR RLS (SOLO SI LA TABLA EXISTE Y NO TIENE RLS)
-- ===================================================================

DO $$
BEGIN
    -- Habilitar RLS en training_sessions
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_sessions') THEN
        ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE '✅ RLS habilitado en training_sessions';
    END IF;
    
    -- Habilitar RLS en training_blocks
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'training_blocks') THEN
        ALTER TABLE training_blocks ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE '✅ RLS habilitado en training_blocks';
    END IF;
    
    -- Habilitar RLS en block_exercises
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'block_exercises') THEN
        ALTER TABLE block_exercises ENABLE ROW LEVEL SECURITY;
        RAISE NOTICE '✅ RLS habilitado en block_exercises';
    END IF;
END $$;

-- ===================================================================
-- 7. CREAR POLÍTICAS RLS (SOLO SI NO EXISTEN)
-- ===================================================================

-- Políticas para training_sessions
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'training_sessions' 
        AND policyname = 'Users can view training_sessions of their plans'
    ) THEN
        CREATE POLICY "Users can view training_sessions of their plans" ON training_sessions
          FOR SELECT USING (
            plan_week_id IN (
              SELECT pw.id FROM plan_weeks pw
              JOIN plans p ON pw.plan_id = p.id
              WHERE p.created_by = auth.uid() OR p.is_public = true
            )
          );
        RAISE NOTICE '✅ Política de lectura creada para training_sessions';
    ELSE
        RAISE NOTICE 'ℹ️  Política de lectura ya existe para training_sessions';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'training_sessions' 
        AND policyname = 'Users can manage training_sessions of their plans'
    ) THEN
        CREATE POLICY "Users can manage training_sessions of their plans" ON training_sessions
          FOR ALL USING (
            plan_week_id IN (
              SELECT pw.id FROM plan_weeks pw
              JOIN plans p ON pw.plan_id = p.id
              WHERE p.created_by = auth.uid()
            )
          );
        RAISE NOTICE '✅ Política de gestión creada para training_sessions';
    ELSE
        RAISE NOTICE 'ℹ️  Política de gestión ya existe para training_sessions';
    END IF;
END $$;

-- Políticas para training_blocks
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'training_blocks' 
        AND policyname = 'Users can view training_blocks of their plans'
    ) THEN
        CREATE POLICY "Users can view training_blocks of their plans" ON training_blocks
          FOR SELECT USING (
            training_session_id IN (
              SELECT ts.id FROM training_sessions ts
              JOIN plan_weeks pw ON ts.plan_week_id = pw.id
              JOIN plans p ON pw.plan_id = p.id
              WHERE p.created_by = auth.uid() OR p.is_public = true
            )
          );
        RAISE NOTICE '✅ Política de lectura creada para training_blocks';
    ELSE
        RAISE NOTICE 'ℹ️  Política de lectura ya existe para training_blocks';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'training_blocks' 
        AND policyname = 'Users can manage training_blocks of their plans'
    ) THEN
        CREATE POLICY "Users can manage training_blocks of their plans" ON training_blocks
          FOR ALL USING (
            training_session_id IN (
              SELECT ts.id FROM training_sessions ts
              JOIN plan_weeks pw ON ts.plan_week_id = pw.id
              JOIN plans p ON pw.plan_id = p.id
              WHERE p.created_by = auth.uid()
            )
          );
        RAISE NOTICE '✅ Política de gestión creada para training_blocks';
    ELSE
        RAISE NOTICE 'ℹ️  Política de gestión ya existe para training_blocks';
    END IF;
END $$;

-- Políticas para block_exercises
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'block_exercises' 
        AND policyname = 'Users can view block_exercises of their plans'
    ) THEN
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
        RAISE NOTICE '✅ Política de lectura creada para block_exercises';
    ELSE
        RAISE NOTICE 'ℹ️  Política de lectura ya existe para block_exercises';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM pg_policies 
        WHERE tablename = 'block_exercises' 
        AND policyname = 'Users can manage block_exercises of their plans'
    ) THEN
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
        RAISE NOTICE '✅ Política de gestión creada para block_exercises';
    ELSE
        RAISE NOTICE 'ℹ️  Política de gestión ya existe para block_exercises';
    END IF;
END $$;

-- ===================================================================
-- 8. VERIFICACIÓN FINAL
-- ===================================================================

-- Mostrar todas las tablas creadas
SELECT 
  table_name,
  CASE 
    WHEN table_name IN ('training_sessions', 'training_blocks', 'block_exercises') 
    THEN '✅ Nueva tabla de entrenamiento'
    ELSE 'ℹ️  Tabla existente'
  END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name LIKE '%training%' OR table_name LIKE '%block%' OR table_name = 'plans'
ORDER BY table_name;

-- Contar políticas RLS
SELECT 
  'RLS Policies' as tipo,
  COUNT(*) as total
FROM pg_policies 
WHERE tablename IN ('training_sessions', 'training_blocks', 'block_exercises');

-- ===================================================================
-- MIGRACIÓN INTELIGENTE COMPLETADA ✅
-- 
-- Esta migración:
-- ✅ Verifica qué tablas ya existen antes de crearlas
-- ✅ Solo crea lo que falta, evitando errores de duplicación
-- ✅ Verifica políticas RLS existentes antes de crearlas
-- ✅ Proporciona retroalimentación clara de qué se creó
-- ✅ Es 100% segura para ejecutar múltiples veces
-- ===================================================================
