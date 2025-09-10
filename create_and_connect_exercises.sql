-- Crear la tabla training_block_exercises y conectar movimientos
-- Ejecuta esto directamente en Supabase

-- Primero crear la tabla training_block_exercises si no existe
CREATE TABLE IF NOT EXISTS training_block_exercises (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    training_block_id uuid NOT NULL REFERENCES training_blocks(id) ON DELETE CASCADE,
    movement_id uuid NOT NULL REFERENCES movements_detailed(id) ON DELETE CASCADE,
    reps integer,
    sets integer,
    weight_kg numeric,
    rest_seconds integer,
    distance_meters integer,
    time_seconds integer,
    order_index integer NOT NULL DEFAULT 1,
    notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Crear índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_training_block_exercises_block_id ON training_block_exercises(training_block_id);
CREATE INDEX IF NOT EXISTS idx_training_block_exercises_movement_id ON training_block_exercises(movement_id);
CREATE INDEX IF NOT EXISTS idx_training_block_exercises_order ON training_block_exercises(training_block_id, order_index);

-- Ahora conectar los movimientos con los bloques
DO $$
DECLARE
    -- Training blocks UUIDs
    w1_warmup_uuid uuid;
    w1_strength_uuid uuid;
    w1_metcon_uuid uuid;
    
    w1d2_warmup_uuid uuid;
    w1d2_strength_uuid uuid;
    w1d2_metcon_uuid uuid;
    
    w1d3_warmup_uuid uuid;
    w1d3_strength_uuid uuid;
    w1d3_metcon_uuid uuid;
    
    -- Movement IDs
    mountain_climbers_id uuid;
    push_ups_id uuid;
    front_squat_id uuid;
    pull_ups_id uuid;
    box_jumps_id uuid;
    running_id uuid;
BEGIN
    -- Get training block UUIDs
    SELECT id INTO w1_warmup_uuid FROM training_blocks WHERE block_name = 'General Warm-up' LIMIT 1;
    SELECT id INTO w1_strength_uuid FROM training_blocks WHERE block_name = 'Back Squat 5x5' LIMIT 1;
    SELECT id INTO w1_metcon_uuid FROM training_blocks WHERE block_name = '12 Minute AMRAP' LIMIT 1;
    
    SELECT id INTO w1d2_warmup_uuid FROM training_blocks WHERE block_name = 'Movement Prep' LIMIT 1;
    SELECT id INTO w1d2_strength_uuid FROM training_blocks WHERE block_name = 'Overhead Press 5x3' LIMIT 1;
    SELECT id INTO w1d2_metcon_uuid FROM training_blocks WHERE block_name = '4 x 200m Sprints' LIMIT 1;
    
    SELECT id INTO w1d3_warmup_uuid FROM training_blocks WHERE block_name = 'Hip Hinge Prep' LIMIT 1;
    SELECT id INTO w1d3_strength_uuid FROM training_blocks WHERE block_name = 'Deadlift 1RM' LIMIT 1;
    SELECT id INTO w1d3_metcon_uuid FROM training_blocks WHERE block_name = '15-12-9 For Time' LIMIT 1;

    -- Get movement IDs from movements_detailed
    SELECT id INTO mountain_climbers_id FROM movements_detailed WHERE name ILIKE '%Mountain Climbers%' LIMIT 1;
    SELECT id INTO push_ups_id FROM movements_detailed WHERE name ILIKE '%Push-ups%' LIMIT 1;
    SELECT id INTO front_squat_id FROM movements_detailed WHERE name ILIKE '%Front Squat%' LIMIT 1;
    SELECT id INTO pull_ups_id FROM movements_detailed WHERE name ILIKE '%Pull-ups%' LIMIT 1;
    SELECT id INTO box_jumps_id FROM movements_detailed WHERE name ILIKE '%Box Jumps%' LIMIT 1;
    SELECT id INTO running_id FROM movements_detailed WHERE name ILIKE '%Running%' LIMIT 1;

    -- Week 1 Day 1 Warm-up Exercises
    IF w1_warmup_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index) VALUES 
        (w1_warmup_uuid, mountain_climbers_id, 20, 1, 1),
        (w1_warmup_uuid, push_ups_id, 10, 1, 2);
    END IF;

    -- Week 1 Day 1 Strength Exercise  
    IF w1_strength_uuid IS NOT NULL AND front_squat_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index) VALUES 
        (w1_strength_uuid, front_squat_id, 5, 5, 180, 1);
    END IF;

    -- Week 1 Day 1 Metcon Exercises
    IF w1_metcon_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index) VALUES 
        (w1_metcon_uuid, pull_ups_id, 5, 1),
        (w1_metcon_uuid, push_ups_id, 10, 2);
    END IF;

    -- Week 1 Day 2 Warm-up Exercises
    IF w1d2_warmup_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index) VALUES 
        (w1d2_warmup_uuid, push_ups_id, 8, 1, 1);
    END IF;

    -- Week 1 Day 2 Metcon Exercise
    IF w1d2_metcon_uuid IS NOT NULL AND running_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, distance_meters, sets, rest_seconds, order_index) VALUES 
        (w1d2_metcon_uuid, running_id, 200, 4, 90, 1);
    END IF;

    -- Week 1 Day 3 Metcon Exercises
    IF w1d3_metcon_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index) VALUES 
        (w1d3_metcon_uuid, box_jumps_id, 15, 3, 1);
    END IF;

    RAISE NOTICE 'CrossFit Foundation 4-Week Program - Ejercicios conectados exitosamente para Semana 1';
    RAISE NOTICE 'Programa incluye: Warm-ups, Strength Training, Metcons y técnica básica';
    RAISE NOTICE 'Progresión semanal diseñada para principiantes en CrossFit';
END $$;

-- Verificar que todo se creó correctamente
SELECT 
    tb.block_name,
    md.name as movement_name,
    md.category,
    tbe.reps,
    tbe.sets,
    tbe.rest_seconds,
    tbe.distance_meters,
    tbe.order_index
FROM training_block_exercises tbe
JOIN training_blocks tb ON tbe.training_block_id = tb.id
JOIN movements_detailed md ON tbe.movement_id = md.id
ORDER BY tb.block_name, tbe.order_index;
