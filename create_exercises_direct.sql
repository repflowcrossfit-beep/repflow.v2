-- SQL directo para crear ejercicios en training_block_exercises
-- Ejecuta esto directamente en el editor SQL de Supabase

-- Primero verificamos la estructura de la tabla
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'training_block_exercises' 
ORDER BY ordinal_position;

-- Crear ejercicios para los bloques de entrenamiento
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
BEGIN
    -- Get training block UUIDs from the blocks we created
    SELECT id INTO w1_warmup_uuid FROM training_blocks WHERE block_name = 'General Warm-up' LIMIT 1;
    SELECT id INTO w1_strength_uuid FROM training_blocks WHERE block_name = 'Back Squat 5x5' LIMIT 1;
    SELECT id INTO w1_metcon_uuid FROM training_blocks WHERE block_name = '12 Minute AMRAP' LIMIT 1;
    
    SELECT id INTO w1d2_warmup_uuid FROM training_blocks WHERE block_name = 'Movement Prep' LIMIT 1;
    SELECT id INTO w1d2_strength_uuid FROM training_blocks WHERE block_name = 'Overhead Press 5x3' LIMIT 1;
    SELECT id INTO w1d2_metcon_uuid FROM training_blocks WHERE block_name = '4 x 200m Sprints' LIMIT 1;
    
    SELECT id INTO w1d3_warmup_uuid FROM training_blocks WHERE block_name = 'Hip Hinge Prep' LIMIT 1;
    SELECT id INTO w1d3_strength_uuid FROM training_blocks WHERE block_name = 'Deadlift 1RM' LIMIT 1;
    SELECT id INTO w1d3_metcon_uuid FROM training_blocks WHERE block_name = '15-12-9 For Time' LIMIT 1;

    -- Week 1 Day 1 Warm-up Exercises
    IF w1_warmup_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, order_index) VALUES 
        (w1_warmup_uuid, 'Air Squats', 15, 1, 1),
        (w1_warmup_uuid, 'Arm Circles', 20, 1, 2),
        (w1_warmup_uuid, 'Push-ups', 10, 1, 3),
        (w1_warmup_uuid, 'Mountain Climbers', 20, 1, 4);
    END IF;

    -- Week 1 Day 1 Strength Exercise
    IF w1_strength_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, rest_seconds, order_index) VALUES 
        (w1_strength_uuid, 'Back Squat', 5, 5, 180, 1);
    END IF;

    -- Week 1 Day 1 Metcon Exercises
    IF w1_metcon_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, order_index) VALUES 
        (w1_metcon_uuid, 'Pull-ups', 5, 1),
        (w1_metcon_uuid, 'Push-ups', 10, 2),
        (w1_metcon_uuid, 'Air Squats', 15, 3);
    END IF;

    -- Week 1 Day 2 Warm-up Exercises
    IF w1d2_warmup_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, order_index) VALUES 
        (w1d2_warmup_uuid, 'Arm Circles', 20, 1, 1),
        (w1d2_warmup_uuid, 'Shoulder Dislocates', 15, 1, 2),
        (w1d2_warmup_uuid, 'Push-ups', 8, 1, 3),
        (w1d2_warmup_uuid, 'Overhead Press', 10, 1, 4);
    END IF;

    -- Week 1 Day 2 Strength Exercise
    IF w1d2_strength_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, rest_seconds, order_index) VALUES 
        (w1d2_strength_uuid, 'Overhead Press', 3, 5, 180, 1);
    END IF;

    -- Week 1 Day 2 Metcon Exercise  
    IF w1d2_metcon_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, distance_meters, sets, rest_seconds, order_index) VALUES 
        (w1d2_metcon_uuid, 'Running', 200, 4, 90, 1);
    END IF;

    -- Week 1 Day 3 Warm-up Exercises
    IF w1d3_warmup_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, order_index) VALUES 
        (w1d3_warmup_uuid, 'Hip Circles', 20, 1, 1),
        (w1d3_warmup_uuid, 'Romanian Deadlifts', 10, 1, 2),
        (w1d3_warmup_uuid, 'Good Mornings', 10, 1, 3),
        (w1d3_warmup_uuid, 'Glute Bridges', 15, 1, 4);
    END IF;

    -- Week 1 Day 3 Strength Exercise
    IF w1d3_strength_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, rest_seconds, order_index) VALUES 
        (w1d3_strength_uuid, 'Deadlift', 1, 1, 300, 1);
    END IF;

    -- Week 1 Day 3 Metcon Exercises
    IF w1d3_metcon_uuid IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, exercise_name, reps, sets, order_index) VALUES 
        (w1d3_metcon_uuid, 'Deadlifts', 15, 3, 1),
        (w1d3_metcon_uuid, 'Box Jumps', 15, 3, 2);
    END IF;

END $$;

-- Verificar que los ejercicios se crearon correctamente
SELECT 
    tb.block_name,
    tbe.exercise_name,
    tbe.reps,
    tbe.sets,
    tbe.rest_seconds,
    tbe.distance_meters,
    tbe.order_index
FROM training_block_exercises tbe
JOIN training_blocks tb ON tbe.training_block_id = tb.id
ORDER BY tb.block_name, tbe.order_index;
