-- CrossFit Foundation 4-Week Program - Programa Completo
-- Ejecuta esto después del archivo principal para expandir a 4 semanas completas

DO $$
DECLARE
    -- Training sessions UUIDs para las 4 semanas
    w2d1_session_uuid uuid;
    w2d2_session_uuid uuid; 
    w2d3_session_uuid uuid;
    w3d1_session_uuid uuid;
    w3d2_session_uuid uuid;
    w3d3_session_uuid uuid;
    w4d1_session_uuid uuid;
    w4d2_session_uuid uuid;
    w4d3_session_uuid uuid;
    
    -- Plan UUID
    plan_uuid uuid;
    plan_week1_uuid uuid;
    plan_week2_uuid uuid;
    plan_week3_uuid uuid;
    plan_week4_uuid uuid;
    
    -- Movement IDs adicionales
    air_squats_id uuid;
    burpees_id uuid;
    kettlebell_swings_id uuid;
    deadlift_id uuid;
    wall_balls_id uuid;
    rowing_id uuid;
    double_unders_id uuid;
    overhead_press_id uuid;
    
BEGIN
    -- Get plan and weeks UUIDs
    SELECT id INTO plan_uuid FROM plans WHERE name = 'CrossFit Foundation 4-Week Program' LIMIT 1;
    SELECT id INTO plan_week1_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 1 LIMIT 1;
    SELECT id INTO plan_week2_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 2 LIMIT 1;
    SELECT id INTO plan_week3_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 3 LIMIT 1;
    SELECT id INTO plan_week4_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 4 LIMIT 1;
    
    -- Get additional movement IDs
    SELECT id INTO air_squats_id FROM movements_detailed WHERE name ILIKE '%squat%' AND category = 'gymnastics' LIMIT 1;
    SELECT id INTO burpees_id FROM movements_detailed WHERE name ILIKE '%Burpees%' LIMIT 1;
    SELECT id INTO kettlebell_swings_id FROM movements_detailed WHERE name ILIKE '%Kettlebell Swings%' LIMIT 1;
    SELECT id INTO wall_balls_id FROM movements_detailed WHERE name ILIKE '%Wall Balls%' LIMIT 1;
    SELECT id INTO rowing_id FROM movements_detailed WHERE name ILIKE '%Rowing%' LIMIT 1;
    SELECT id INTO double_unders_id FROM movements_detailed WHERE name ILIKE '%Double Unders%' LIMIT 1;
    
    -- SEMANA 2: Introducción a movimientos más complejos
    -- Week 2 Day 1 (solo crear si no existe)
    IF NOT EXISTS (SELECT 1 FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 1) THEN
        INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
        (plan_week2_uuid, 1, 'Foundation Week 2 Day 1', 'Enfoque en Air Squats y Kettlebell Swings con progresión técnica', 45, 'Enfoque en calidad de movimiento y rango completo', 'Estiramiento de caderas y hombros', 'Monitorear técnica de sentadilla y KB swing', 1);
    END IF;
    
    SELECT id INTO w2d1_session_uuid FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 1;
    
    -- Week 2 Day 1 Blocks
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w2d1_session_uuid, 'Movement Quality Warm-up', 'warmup', 10, 'time', 'Enfoque en calidad de movimiento', 1),
    (w2d1_session_uuid, 'Air Squat Progression', 'strength', 15, 'reps', 'Progresión de sentadillas', 2),
    (w2d1_session_uuid, 'Kettlebell Introduction', 'metcon', 15, 'time', '12 min EMOM: KB Swings', 3),
    (w2d1_session_uuid, 'Cool Down', 'cooldown', 5, 'time', 'Estiramiento y relajación', 4);
    
    -- Week 2 Day 2 (solo crear si no existe)
    IF NOT EXISTS (SELECT 1 FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 2) THEN
        INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
        (plan_week2_uuid, 2, 'Foundation Week 2 Day 2', 'Introducción a Burpees y Row con técnica correcta', 40, 'Preparación dinámica para burpees', 'Recuperación cardiovascular', 'Enfatizar form sobre velocidad', 2);
    END IF;
    
    SELECT id INTO w2d2_session_uuid FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 2;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w2d2_session_uuid, 'Dynamic Warm-up', 'warmup', 8, 'time', 'Preparación dinámica', 1),
    (w2d2_session_uuid, 'Burpee Technique', 'skill', 12, 'reps', 'Técnica de Burpees', 2),
    (w2d2_session_uuid, 'Row + Burpee Metcon', 'metcon', 15, 'time', 'For Time: 500m Row + 20 Burpees', 3);
    
    -- Week 2 Day 3 (solo crear si no existe)
    IF NOT EXISTS (SELECT 1 FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 3) THEN
        INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
        (plan_week2_uuid, 3, 'Foundation Week 2 Day 3', 'Wall Balls y progresión de movimientos complejos', 50, 'Preparación para Wall Balls', 'Estiramiento completo', 'Asegurar técnica correcta de Wall Ball', 3);
    END IF;
    
    SELECT id INTO w2d3_session_uuid FROM training_sessions WHERE plan_week_id = plan_week2_uuid AND day_of_week = 3;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w2d3_session_uuid, 'Wall Ball Prep', 'warmup', 10, 'time', 'Preparación para Wall Balls', 1),
    (w2d3_session_uuid, 'Wall Ball Technique', 'skill', 15, 'reps', 'Técnica de Wall Balls', 2),
    (w2d3_session_uuid, 'Foundation Metcon', 'metcon', 20, 'time', '15-12-9: Wall Balls + Air Squats', 3);
    
    -- SEMANA 3: Combinaciones y intensidad moderada
    -- Week 3 Day 1 (solo crear si no existe)
    IF NOT EXISTS (SELECT 1 FROM training_sessions WHERE plan_week_id = plan_week3_uuid AND day_of_week = 1) THEN
        INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
        (plan_week3_uuid, 1, 'Foundation Week 3 Day 1', 'Combinaciones de movimientos y strength complex', 50, 'Calentamiento completo y activación', 'Movilidad post-entreno', 'Monitorear combinaciones de ejercicios', 1);
    END IF;
    
    SELECT id INTO w3d1_session_uuid FROM training_sessions WHERE plan_week_id = plan_week3_uuid AND day_of_week = 1;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w3d1_session_uuid, 'Complete Warm-up', 'warmup', 12, 'time', 'Calentamiento completo', 1),
    (w3d1_session_uuid, 'Strength Complex', 'strength', 18, 'weight', 'Front Squat + Push Press', 2),
    (w3d1_session_uuid, 'CrossFit Triplet', 'metcon', 15, 'time', '3 RFT: Pull-ups, Push-ups, Squats', 3);
    
    -- Week 3 Day 2 (solo crear si no existe)
    IF NOT EXISTS (SELECT 1 FROM training_sessions WHERE plan_week_id = plan_week3_uuid AND day_of_week = 2) THEN
        INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
        (plan_week3_uuid, 2, 'Foundation Week 3 Day 2', 'Cardio y resistencia con intervalos', 45, 'Preparación cardiovascular', 'Recuperación activa', 'Mantener intensidad moderada', 2);
    END IF;
    
    SELECT id INTO w3d2_session_uuid FROM training_sessions WHERE plan_week_id = plan_week3_uuid AND day_of_week = 2;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w3d2_session_uuid, 'Cardio Prep', 'warmup', 8, 'time', 'Preparación cardiovascular', 1),
    (w3d2_session_uuid, 'Rowing Intervals', 'metcon', 20, 'distance', '4x500m Row with rest', 2),
    (w3d2_session_uuid, 'Burpee Finisher', 'metcon', 12, 'time', 'EMOM: Burpees', 3);
    
    -- Week 3 Day 3
    INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
    (plan_week3_uuid, 3, 'Foundation Week 3 Day 3', 'Técnica avanzada y habilidades nuevas', 55, 'Calentamiento técnico específico', 'Estiramiento completo', 'Enfoque en double unders y técnica', 3);
    
    SELECT id INTO w3d3_session_uuid FROM training_sessions WHERE plan_week_id = plan_week3_uuid AND day_of_week = 3;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w3d3_session_uuid, 'Technical Warm-up', 'warmup', 15, 'time', 'Calentamiento técnico', 1),
    (w3d3_session_uuid, 'Double Under Practice', 'skill', 15, 'reps', 'Práctica de Double Unders', 2),
    (w3d3_session_uuid, 'Foundation Challenge', 'metcon', 20, 'time', 'Desafío de fundamentos', 3);
    
    -- SEMANA 4: Consolidación y evaluación
    -- Week 4 Day 1
    INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
    (plan_week4_uuid, 1, 'Foundation Week 4 Day 1', 'Evaluación de fuerza y consolidación', 55, 'Calentamiento específico para test', 'Recuperación post-evaluación', 'Registrar progreso y cargas', 1);
    
    SELECT id INTO w4d1_session_uuid FROM training_sessions WHERE plan_week_id = plan_week4_uuid AND day_of_week = 1;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w4d1_session_uuid, 'Assessment Warm-up', 'warmup', 15, 'time', 'Calentamiento para evaluación', 1),
    (w4d1_session_uuid, 'Strength Assessment', 'strength', 25, 'weight', 'Test: Front Squat 5RM', 2),
    (w4d1_session_uuid, 'Foundation Metcon', 'metcon', 12, 'time', 'Metcon de consolidación', 3);
    
    -- Week 4 Day 2
    INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
    (plan_week4_uuid, 2, 'Foundation Week 4 Day 2', 'Evaluación cardiovascular y resistencia', 50, 'Preparación para test cardio', 'Recuperación activa extendida', 'Monitorear tiempos y ritmo', 2);
    
    SELECT id INTO w4d2_session_uuid FROM training_sessions WHERE plan_week_id = plan_week4_uuid AND day_of_week = 2;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w4d2_session_uuid, 'Conditioning Prep', 'warmup', 10, 'time', 'Preparación para test', 1),
    (w4d2_session_uuid, 'Cardio Assessment', 'metcon', 25, 'time', 'Test: 2000m Row', 2),
    (w4d2_session_uuid, 'Recovery', 'cooldown', 10, 'time', 'Recuperación activa', 3);
    
    -- Week 4 Day 3
    INSERT INTO training_sessions (plan_week_id, day_of_week, session_name, session_description, estimated_duration_minutes, warm_up_notes, cool_down_notes, coach_notes, order_index) VALUES
    (plan_week4_uuid, 3, 'Foundation Week 4 Day 3', 'Benchmark WOD final y celebración del programa', 60, 'Calentamiento completo final', 'Celebración y estiramiento extenso', 'Celebrar progreso y logros', 3);
    
    SELECT id INTO w4d3_session_uuid FROM training_sessions WHERE plan_week_id = plan_week4_uuid AND day_of_week = 3;
    
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, description, order_index) VALUES
    (w4d3_session_uuid, 'Final Warm-up', 'warmup', 15, 'time', 'Calentamiento final', 1),
    (w4d3_session_uuid, 'Foundation Benchmark', 'metcon', 25, 'time', 'WOD Benchmark: "Foundation"', 2),
    (w4d3_session_uuid, 'Program Celebration', 'cooldown', 15, 'time', 'Celebración y estiramiento', 3);
    
    RAISE NOTICE 'CrossFit Foundation 4-Week Program COMPLETO creado exitosamente';
    RAISE NOTICE 'Semana 1: Fundamentos básicos';
    RAISE NOTICE 'Semana 2: Movimientos complejos';  
    RAISE NOTICE 'Semana 3: Combinaciones e intensidad';
    RAISE NOTICE 'Semana 4: Consolidación y evaluación';
    
END $$;

-- Verificar el programa completo
SELECT 
    pw.week_number,
    ts.day_number,
    ts.session_name,
    ts.session_type,
    ts.estimated_duration,
    tb.block_name,
    tb.block_type,
    tb.duration_minutes
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
JOIN training_sessions ts ON pw.id = ts.plan_week_id
JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE p.name = 'CrossFit Foundation 4-Week Program'
ORDER BY pw.week_number, ts.day_number, tb.order_index;
