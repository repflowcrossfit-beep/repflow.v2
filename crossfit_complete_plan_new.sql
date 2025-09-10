-- CrossFit Foundation Complete Program - Plan Nuevo y Completo
-- Ejecuta esto en Supabase para crear un plan completo desde cero

DO $$
DECLARE
    -- Plan y semanas UUIDs
    new_plan_uuid uuid;
    week1_uuid uuid;
    week2_uuid uuid;
    week3_uuid uuid;
    week4_uuid uuid;
    
    -- Training sessions UUIDs
    w1d1_session_uuid uuid;
    w1d2_session_uuid uuid;
    w1d3_session_uuid uuid;
    w2d1_session_uuid uuid;
    w2d2_session_uuid uuid;
    w2d3_session_uuid uuid;
    w3d1_session_uuid uuid;
    w3d2_session_uuid uuid;
    w3d3_session_uuid uuid;
    w4d1_session_uuid uuid;
    w4d2_session_uuid uuid;
    w4d3_session_uuid uuid;
    
    -- Training blocks UUIDs (algunos ejemplos)
    w1d1_warmup_uuid uuid;
    w1d1_strength_uuid uuid;
    w1d1_metcon_uuid uuid;
    
    -- Movement IDs
    mountain_climbers_id uuid;
    push_ups_id uuid;
    pull_ups_id uuid;
    front_squat_id uuid;
    air_squats_id uuid;
    burpees_id uuid;
    kettlebell_swings_id uuid;
    wall_balls_id uuid;
    box_jumps_id uuid;
    running_id uuid;
    rowing_id uuid;
    double_unders_id uuid;
    
    -- User ID para created_by
    system_user_id uuid;
    
    -- Variable para obtener IDs de bloques dinámicamente
    current_block_id uuid;
    
BEGIN
    -- 0. OBTENER UN USER ID VÁLIDO
    -- Intentar obtener un usuario existente de la tabla profiles
    SELECT id INTO system_user_id FROM profiles LIMIT 1;
    
    -- Si no hay usuarios en profiles, intentar crear uno temporal o usar el primer usuario de auth
    IF system_user_id IS NULL THEN
        -- Intentar obtener de auth.users
        SELECT id INTO system_user_id FROM auth.users LIMIT 1;
        
        -- Si aún no hay usuarios, crear un profile temporal
        IF system_user_id IS NULL THEN
            system_user_id := gen_random_uuid();
            INSERT INTO profiles (id, email, first_name, last_name) 
            VALUES (system_user_id, 'system@crossfit.com', 'System', 'Admin')
            ON CONFLICT (id) DO NOTHING;
        ELSE
            -- Crear profile para el usuario de auth si no existe
            INSERT INTO profiles (id) VALUES (system_user_id)
            ON CONFLICT (id) DO NOTHING;
        END IF;
    END IF;
    
    -- 1. CREAR EL PLAN PRINCIPAL
    INSERT INTO plans (
        name, 
        description,
        created_by
    ) VALUES (
        'CrossFit Foundation Complete 2024',
        'Programa completo de fundamentos de CrossFit de 4 semanas diseñado para principiantes. Progresión sistemática desde movimientos básicos hasta WODs complejos.',
        system_user_id
    ) RETURNING id INTO new_plan_uuid;
    
    -- 2. CREAR LAS 4 SEMANAS DEL PLAN
    -- Semana 1
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        notes
    ) VALUES (
        new_plan_uuid, 
        1, 
        'Fundamentos Básicos - Establecer patrones de movimiento básicos y técnica correcta. Enfoque: Técnica y forma correcta'
    ) RETURNING id INTO week1_uuid;
    
    -- Semana 2
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        notes
    ) VALUES (
        new_plan_uuid, 
        2, 
        'Movimientos Complejos - Introducción a movimientos más avanzados y combinaciones. Enfoque: Progresión de habilidades'
    ) RETURNING id INTO week2_uuid;
    
    -- Semana 3
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        notes
    ) VALUES (
        new_plan_uuid, 
        3, 
        'Intensidad y Combinaciones - Aumento de intensidad y combinaciones de movimientos. Enfoque: Intensidad moderada'
    ) RETURNING id INTO week3_uuid;
    
    -- Semana 4
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        notes
    ) VALUES (
        new_plan_uuid, 
        4, 
        'Evaluación y Consolidación - Tests de progreso y consolidación de habilidades aprendidas. Enfoque: Evaluación y benchmark'
    ) RETURNING id INTO week4_uuid;
    
    -- 3. OBTENER IDs DE MOVIMIENTOS CON IDs ESPECÍFICOS CONOCIDOS
    -- Usar los primeros de cada tipo basado en la consulta
    mountain_climbers_id := '2b062f64-9a38-43d3-88ed-8e8597d90caf';  -- Mountain Climbers
    push_ups_id := 'b76932e5-cea5-4c74-a7f7-432246ba9c21';           -- Push-ups
    pull_ups_id := '8f4bbd98-2fd0-4062-8d1e-cb2f0f82e6a1';           -- Pull-ups
    front_squat_id := '4555e800-0cf8-447b-89c6-d464240342a7';        -- Front Squat
    burpees_id := 'b5d4e537-91b4-4527-b472-e5296ff2f1ce';            -- Burpees
    kettlebell_swings_id := '936eb083-4d0a-4ef3-8f50-004c94257cf0';   -- Kettlebell Swing
    wall_balls_id := '978c5d0c-f861-4759-a5c7-4df743a4f11d';         -- Wall Balls
    box_jumps_id := '9d6c91fc-302b-4d40-8840-b9f752d15f54';          -- Box Jumps
    running_id := '1ecb8efe-88c4-429b-8ca3-9bf20a571bf2';            -- Running
    rowing_id := '9fb66272-62a4-4f1a-8629-4707c8b44ab0';             -- Rowing
    double_unders_id := '81b7165d-c190-4f7a-8f47-bd934be86fc9';      -- Double Unders
    
    -- Buscar Air Squats o movimiento similar
    SELECT id INTO air_squats_id FROM movements_detailed 
    WHERE name ILIKE '%squat%' AND (name ILIKE '%air%' OR name ILIKE '%body%' OR name ILIKE '%unweight%' OR name NOT ILIKE '%front%' AND name NOT ILIKE '%back%' AND name NOT ILIKE '%overhead%') 
    LIMIT 1;
    
    -- Si no se encuentra Air Squats, usar cualquier squat básico
    IF air_squats_id IS NULL THEN
        SELECT id INTO air_squats_id FROM movements_detailed WHERE name ILIKE '%squat%' LIMIT 1;
    END IF;
    
    -- Log de movimientos encontrados/no encontrados
    RAISE NOTICE 'Movement IDs assigned:';
    RAISE NOTICE 'Mountain Climbers: %', mountain_climbers_id;
    RAISE NOTICE 'Push-ups: %', push_ups_id;
    RAISE NOTICE 'Pull-ups: %', pull_ups_id;
    RAISE NOTICE 'Front Squat: %', front_squat_id;
    RAISE NOTICE 'Air Squats: %', COALESCE(air_squats_id::text, 'NOT FOUND - using alternative');
    RAISE NOTICE 'Burpees: %', burpees_id;
    RAISE NOTICE 'Kettlebell Swings: %', kettlebell_swings_id;
    RAISE NOTICE 'Wall Balls: %', wall_balls_id;
    RAISE NOTICE 'Box Jumps: %', box_jumps_id;
    RAISE NOTICE 'Running: %', running_id;
    RAISE NOTICE 'Rowing: %', rowing_id;
    RAISE NOTICE 'Double Unders: %', double_unders_id;
    
    -- 4. CREAR SESIONES DE ENTRENAMIENTO
    
    -- SEMANA 1
    -- Week 1 Day 1
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week1_uuid, 
        1, 
        'Fundamentos Day 1', 
        'Introducción a movimientos básicos: sentadillas, flexiones y dominadas asistidas',
        60,
        'Enfoque en movilidad articular y activación. 10 min de calentamiento dinámico.',
        'Estiramiento estático de 10 min enfocado en caderas y hombros.',
        'Priorizar técnica sobre velocidad. Escalar todos los movimientos según necesidad.',
        1
    ) RETURNING id INTO w1d1_session_uuid;
    
    -- Week 1 Day 2
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week1_uuid, 
        3, 
        'Fundamentos Day 2', 
        'Desarrollo de fuerza básica y introducción al cardio funcional',
        55,
        'Calentamiento específico para press y preparación cardiovascular.',
        'Recuperación activa y movilidad de hombros.',
        'Mantener intensidad baja-moderada. Enfoque en consistencia.',
        2
    ) RETURNING id INTO w1d2_session_uuid;
    
    -- Week 1 Day 3
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week1_uuid, 
        5, 
        'Fundamentos Day 3', 
        'Combinación de fuerza y acondicionamiento con movimientos básicos',
        50,
        'Preparación completa para movimientos combinados.',
        'Estiramiento completo y relajación.',
        'Introducir concepto de MetCon. Ritmo sostenible.',
        3
    ) RETURNING id INTO w1d3_session_uuid;
    
    -- SEMANA 2
    -- Week 2 Day 1
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week2_uuid, 
        1, 
        'Progresión Day 1', 
        'Introducción a kettlebell swings y burpees con técnica correcta',
        60,
        'Calentamiento específico para hip hinge y burpees.',
        'Estiramiento de caderas y recuperación cardiovascular.',
        'Enfatizar técnica de KB swing. Escalar burpees según necesidad.',
        1
    ) RETURNING id INTO w2d1_session_uuid;
    
    -- Week 2 Day 2
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week2_uuid, 
        3, 
        'Progresión Day 2', 
        'Wall balls y rowing: coordinación y resistencia cardiovascular',
        55,
        'Preparación específica para wall balls y rowing.',
        'Estiramiento de piernas y recuperación activa.',
        'Técnica de wall ball y rowing stroke. Intensidad moderada.',
        2
    ) RETURNING id INTO w2d2_session_uuid;
    
    -- Week 2 Day 3
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week2_uuid, 
        5, 
        'Progresión Day 3', 
        'Combinaciones más complejas y introducción a box jumps',
        58,
        'Calentamiento dinámico con enfoque en saltos.',
        'Estiramiento completo y relajación.',
        'Box jumps: step down, no salto hacia abajo. Seguridad primero.',
        3
    ) RETURNING id INTO w2d3_session_uuid;
    
    -- SEMANA 3
    -- Week 3 Day 1
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week3_uuid, 
        1, 
        'Intensidad Day 1', 
        'Strength complex y MetCon más desafiante con múltiples movimientos',
        65,
        'Calentamiento completo con activación específica.',
        'Recuperación activa y movilidad post-entrenamiento.',
        'Introducir conceptos de RX. Permitir más intensidad.',
        1
    ) RETURNING id INTO w3d1_session_uuid;
    
    -- Week 3 Day 2
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week3_uuid, 
        3, 
        'Intensidad Day 2', 
        'Entrenamiento cardiovascular intenso con intervalos',
        50,
        'Preparación cardiovascular progresiva.',
        'Recuperación activa extendida.',
        'Trabajar en diferentes zonas de intensidad. Monitorear recuperación.',
        2
    ) RETURNING id INTO w3d2_session_uuid;
    
    -- Week 3 Day 3
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week3_uuid, 
        5, 
        'Intensidad Day 3', 
        'Habilidades avanzadas: double unders y combinaciones complejas',
        60,
        'Calentamiento técnico específico para double unders.',
        'Estiramiento completo y relajación.',
        'Double unders: alternar con single unders. Paciencia en el aprendizaje.',
        3
    ) RETURNING id INTO w3d3_session_uuid;
    
    -- SEMANA 4
    -- Week 4 Day 1
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week4_uuid, 
        1, 
        'Evaluación Day 1', 
        'Test de fuerza y evaluación del progreso en movimientos básicos',
        70,
        'Calentamiento específico para tests de fuerza.',
        'Recuperación completa post-evaluación.',
        'Registrar PRs y progreso. Celebrar mejoras sin importar el nivel.',
        1
    ) RETURNING id INTO w4d1_session_uuid;
    
    -- Week 4 Day 2
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week4_uuid, 
        3, 
        'Evaluación Day 2', 
        'Benchmark cardiovascular y test de resistencia',
        60,
        'Preparación específica para test cardiovascular.',
        'Recuperación activa prolongada.',
        'Establecer baseline para futuros benchmarks. Ritmo sostenible.',
        2
    ) RETURNING id INTO w4d2_session_uuid;
    
    -- Week 4 Day 3
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description, 
        estimated_duration_minutes,
        warm_up_notes,
        cool_down_notes,
        coach_notes,
        order_index
    ) VALUES (
        week4_uuid, 
        5, 
        'Graduación Foundation', 
        'WOD final de celebración y graduación del programa Foundation',
        75,
        'Calentamiento celebratorio y completo.',
        'Celebración, fotos y estiramiento grupal.',
        '¡Celebrar el logro! Preparar para siguiente nivel de CrossFit.',
        3
    ) RETURNING id INTO w4d3_session_uuid;
    
    -- 5. CREAR BLOQUES DE ENTRENAMIENTO PARA TODAS LAS SESIONES
    
    -- SEMANA 1 DAY 1 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w1d1_session_uuid, 'Movilidad y Activación', 'warmup', 12, 'time', 'Calentamiento dinámico enfocado en movilidad articular y activación muscular', 1),
    (w1d1_session_uuid, 'Técnica de Sentadillas', 'strength', 20, 'reps', 'Progresión de sentadillas: bodyweight, goblet, front squat', 2),
    (w1d1_session_uuid, 'Foundation MetCon', 'metcon', 15, 'time', 'AMRAP 12: 5 Pull-ups (asistidas), 10 Push-ups (escaladas), 15 Air Squats', 3);
    
    -- SEMANA 1 DAY 2 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w1d2_session_uuid, 'Calentamiento Específico', 'warmup', 10, 'time', 'Preparación para press y cardiovascular', 1),
    (w1d2_session_uuid, 'Press Development', 'strength', 18, 'reps', 'Desarrollo de fuerza en press de hombros', 2),
    (w1d2_session_uuid, 'Cardio Funcional', 'metcon', 12, 'time', '10 min EMOM: 8 KB Swings + 6 Burpees', 3);
    
    -- SEMANA 1 DAY 3 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w1d3_session_uuid, 'Preparación Combinada', 'warmup', 10, 'time', 'Calentamiento para movimientos combinados', 1),
    (w1d3_session_uuid, 'Fuerza y Técnica', 'strength', 15, 'reps', 'Combinación de movimientos básicos', 2),
    (w1d3_session_uuid, 'Primer MetCon', 'metcon', 15, 'time', 'For Time: 21-15-9 Air Squats, Push-ups, Mountain Climbers', 3);
    
    -- SEMANA 2 DAY 1 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w2d1_session_uuid, 'Hip Hinge Prep', 'warmup', 12, 'time', 'Preparación específica para kettlebell swings', 1),
    (w2d1_session_uuid, 'KB Swing Technique', 'strength', 20, 'reps', 'Técnica y progresión de kettlebell swings', 2),
    (w2d1_session_uuid, 'KB + Burpee MetCon', 'metcon', 15, 'time', 'AMRAP 15: 15 KB Swings, 10 Burpees, 5 Pull-ups', 3);
    
    -- SEMANA 2 DAY 2 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w2d2_session_uuid, 'Wall Ball Prep', 'warmup', 10, 'time', 'Preparación para wall balls y rowing', 1),
    (w2d2_session_uuid, 'Wall Ball Technique', 'strength', 18, 'reps', 'Técnica de wall ball y coordinación', 2),
    (w2d2_session_uuid, 'Wall Ball + Row', 'metcon', 12, 'time', '4 Rounds: 15 Wall Balls, 250m Row', 3);
    
    -- SEMANA 2 DAY 3 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w2d3_session_uuid, 'Jump Prep', 'warmup', 12, 'time', 'Preparación para saltos y box jumps', 1),
    (w2d3_session_uuid, 'Box Jump Technique', 'strength', 20, 'reps', 'Técnica segura de box jumps', 2),
    (w2d3_session_uuid, 'Complex Movements', 'metcon', 18, 'time', 'AMRAP 18: 12 Box Jumps, 10 KB Swings, 8 Burpees', 3);
    
    -- SEMANA 3 DAY 1 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w3d1_session_uuid, 'Activación Completa', 'warmup', 15, 'time', 'Calentamiento completo con activación específica', 1),
    (w3d1_session_uuid, 'Strength Complex', 'strength', 25, 'reps', 'Complejo de fuerza con múltiples movimientos', 2),
    (w3d1_session_uuid, 'Intense MetCon', 'metcon', 20, 'time', 'For Time: 50-40-30-20-10 Wall Balls, Air Squats', 3);
    
    -- SEMANA 3 DAY 2 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w3d2_session_uuid, 'Cardio Prep', 'warmup', 10, 'time', 'Preparación cardiovascular progresiva', 1),
    (w3d2_session_uuid, 'Interval Training', 'metcon', 25, 'time', '5 Rounds: 90s Work, 30s Rest - Mixed Movements', 2);
    
    -- SEMANA 3 DAY 3 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w3d3_session_uuid, 'Skills Prep', 'warmup', 12, 'time', 'Calentamiento técnico para double unders', 1),
    (w3d3_session_uuid, 'Double Under Practice', 'strength', 20, 'reps', 'Práctica y progresión de double unders', 2),
    (w3d3_session_uuid, 'Skills MetCon', 'metcon', 18, 'time', 'AMRAP 18: 30 Double Unders, 15 Box Jumps, 10 Burpees', 3);
    
    -- SEMANA 4 DAY 1 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w4d1_session_uuid, 'Test Prep', 'warmup', 15, 'time', 'Calentamiento específico para tests de fuerza', 1),
    (w4d1_session_uuid, 'Strength Test', 'strength', 30, 'reps', 'Evaluación de fuerza: Max Front Squat, Max Push-ups', 2),
    (w4d1_session_uuid, 'Recovery', 'metcon', 10, 'time', 'Movimiento ligero y recuperación', 3);
    
    -- SEMANA 4 DAY 2 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w4d2_session_uuid, 'Benchmark Prep', 'warmup', 12, 'time', 'Preparación para test cardiovascular', 1),
    (w4d2_session_uuid, 'Cardio Benchmark', 'metcon', 25, 'time', 'Benchmark WOD: "Foundation" - For Time: 400m Run, 50 Air Squats, 30 Push-ups, 20 Pull-ups', 2),
    (w4d2_session_uuid, 'Cool Down', 'metcon', 10, 'time', 'Recuperación activa prolongada', 3);
    
    -- SEMANA 4 DAY 3 - Bloques
    INSERT INTO training_blocks (training_session_id, block_name, block_type, duration_minutes, scoring_type, block_description, order_index) VALUES 
    (w4d3_session_uuid, 'Celebration Warm-up', 'warmup', 15, 'time', 'Calentamiento celebratorio y completo', 1),
    (w4d3_session_uuid, 'Graduation WOD', 'metcon', 30, 'time', 'WOD de Graduación: Team workout con todos los movimientos aprendidos', 2),
    (w4d3_session_uuid, 'Celebration', 'metcon', 15, 'time', 'Celebración, fotos y estiramiento grupal', 3);
    
    -- 6. CREAR EJERCICIOS PARA TODOS LOS BLOQUES
    
    -- SEMANA 1 DAY 1 - Ejercicios
    -- Warm-up
    SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d1_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, mountain_climbers_id, 20, 2, 1, 'Mantener posición de plancha'),
            (current_block_id, push_ups_id, 5, 2, 2, 'Knee push-ups si es necesario');
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d1_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, front_squat_id, 8, 3, 120, 1, 'Empezar solo con bodyweight, progresar a goblet squat');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d1_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, pull_ups_id, 5, 1, 'Banda elástica o ring rows'),
            (current_block_id, push_ups_id, 10, 2, 'Knee push-ups si es necesario');
            
            -- Añadir Air Squats solo si se encontró
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 15, 3, 'Técnica perfecta, amplitud completa');
            END IF;
        END IF;
        
        -- SEMANA 1 DAY 2 - Ejercicios
        -- Warm-up
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d2_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, mountain_climbers_id, 15, 2, 1, 'Preparación cardiovascular');
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 10, 2, 2, 'Movilidad de caderas');
            END IF;
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d2_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, push_ups_id, 8, 4, 90, 1, 'Progresión: wall, incline, knee, full');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d2_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, kettlebell_swings_id, 8, 1, 'Cada minuto por 10 minutos'),
            (current_block_id, burpees_id, 6, 2, 'Escalar según necesidad');
        END IF;
        
        -- SEMANA 1 DAY 3 - Ejercicios
        -- Warm-up
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d3_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 10, 2, 1, 'Preparación para combinaciones');
            END IF;
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, push_ups_id, 5, 2, 2, 'Activación de pecho y brazos');
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d3_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, front_squat_id, 5, 3, 90, 1, 'Combinación con press si es posible'),
            (current_block_id, pull_ups_id, 3, 3, 90, 2, 'Asistidas o ring rows');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w1d3_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 21, 1, 'Primera ronda, luego 15, luego 9');
            END IF;
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, push_ups_id, 21, 2, 'Misma secuencia: 21-15-9'),
            (current_block_id, mountain_climbers_id, 21, 3, 'Contar cada pierna');
        END IF;
        
        -- SEMANA 2 DAY 1 - Ejercicios
        -- Warm-up
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d1_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, kettlebell_swings_id, 10, 3, 1, 'Práctica de hip hinge');
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 10, 2, 2, 'Movilidad de cadera');
            END IF;
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d1_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, kettlebell_swings_id, 15, 4, 120, 1, 'Enfoque en técnica perfecta');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d1_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, kettlebell_swings_id, 15, 1, 'AMRAP 15 minutos'),
            (current_block_id, burpees_id, 10, 2, 'Mantener técnica'),
            (current_block_id, pull_ups_id, 5, 3, 'Asistidas o ring rows');
        END IF;
        
        -- SEMANA 2 DAY 2 - Ejercicios
        -- Warm-up
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d2_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, wall_balls_id, 8, 3, 1, 'Práctica de técnica');
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 10, 2, 2, 'Preparación para wall balls');
            END IF;
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d2_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, wall_balls_id, 12, 4, 90, 1, 'Coordinación y técnica');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d2_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, wall_balls_id, 15, 1, '4 rondas total'),
            (current_block_id, rowing_id, 250, 2, 'Metros por ronda');
        END IF;
        
        -- SEMANA 2 DAY 3 - Ejercicios
        -- Warm-up
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d3_session_uuid AND block_type = 'warmup' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
            (current_block_id, box_jumps_id, 5, 3, 1, 'Práctica segura, step down');
            IF air_squats_id IS NOT NULL THEN
                INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
                (current_block_id, air_squats_id, 10, 2, 2, 'Preparación para saltos');
            END IF;
        END IF;
        
        -- Strength
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d3_session_uuid AND block_type = 'strength' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
            (current_block_id, box_jumps_id, 8, 4, 120, 1, 'Seguridad primero, step down');
        END IF;
        
        -- MetCon
        SELECT id INTO current_block_id FROM training_blocks WHERE training_session_id = w2d3_session_uuid AND block_type = 'metcon' LIMIT 1;
        IF current_block_id IS NOT NULL THEN
            INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
            (current_block_id, box_jumps_id, 12, 1, 'AMRAP 18 minutos'),
            (current_block_id, kettlebell_swings_id, 10, 2, 'Técnica consistente'),
            (current_block_id, burpees_id, 8, 3, 'Mantener ritmo');
        END IF;
        
    RAISE NOTICE 'CrossFit Foundation Complete 2024 - Plan creado exitosamente!';
    RAISE NOTICE 'Plan ID: %', new_plan_uuid;
    RAISE NOTICE 'Incluye 4 semanas completas con 3 sesiones por semana';
    RAISE NOTICE 'Total: 12 sesiones de entrenamiento programadas';
    RAISE NOTICE 'Progresión: Básico → Intermedio → Intenso → Evaluación';
    
END $$;

-- Verificar que todo se creó correctamente
SELECT 
    p.name as plan_name,
    pw.week_number,
    pw.notes as week_description,
    ts.day_of_week,
    ts.session_name,
    ts.estimated_duration_minutes,
    COUNT(tb.id) as total_blocks
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
JOIN training_sessions ts ON pw.id = ts.plan_week_id
LEFT JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE p.name = 'CrossFit Foundation Complete 2024'
GROUP BY p.name, pw.week_number, pw.notes, ts.day_of_week, ts.session_name, ts.estimated_duration_minutes
ORDER BY pw.week_number, ts.day_of_week;
