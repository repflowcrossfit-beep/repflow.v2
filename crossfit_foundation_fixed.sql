-- CrossFit Foundation Complete Program - Versión Corregida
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
    
    -- Training blocks UUIDs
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
    
BEGIN
    -- 1. CREAR EL PLAN PRINCIPAL (solo campos básicos)
    INSERT INTO plans (
        name, 
        description
    ) VALUES (
        'CrossFit Foundation Complete 2024',
        'Programa completo de fundamentos de CrossFit de 4 semanas diseñado para principiantes. Progresión sistemática desde movimientos básicos hasta WODs complejos.'
    ) RETURNING id INTO new_plan_uuid;
    
    -- 2. CREAR LAS 4 SEMANAS DEL PLAN
    -- Semana 1
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        week_name, 
        week_description, 
        week_focus
    ) VALUES (
        new_plan_uuid, 
        1, 
        'Fundamentos Básicos', 
        'Establecer patrones de movimiento básicos y técnica correcta',
        'Técnica y forma correcta'
    ) RETURNING id INTO week1_uuid;
    
    -- Semana 2
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        week_name, 
        week_description, 
        week_focus
    ) VALUES (
        new_plan_uuid, 
        2, 
        'Movimientos Complejos', 
        'Introducción a movimientos más avanzados y combinaciones',
        'Progresión de habilidades'
    ) RETURNING id INTO week2_uuid;
    
    -- Semana 3
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        week_name, 
        week_description, 
        week_focus
    ) VALUES (
        new_plan_uuid, 
        3, 
        'Intensidad y Combinaciones', 
        'Aumento de intensidad y combinaciones de movimientos',
        'Intensidad moderada'
    ) RETURNING id INTO week3_uuid;
    
    -- Semana 4
    INSERT INTO plan_weeks (
        plan_id, 
        week_number, 
        week_name, 
        week_description, 
        week_focus
    ) VALUES (
        new_plan_uuid, 
        4, 
        'Evaluación y Consolidación', 
        'Tests de progreso y consolidación de habilidades aprendidas',
        'Evaluación y benchmark'
    ) RETURNING id INTO week4_uuid;
    
    -- 3. OBTENER IDs DE MOVIMIENTOS
    SELECT id INTO mountain_climbers_id FROM movements_detailed WHERE name ILIKE '%Mountain Climbers%' LIMIT 1;
    SELECT id INTO push_ups_id FROM movements_detailed WHERE name ILIKE '%Push-ups%' LIMIT 1;
    SELECT id INTO pull_ups_id FROM movements_detailed WHERE name ILIKE '%Pull-ups%' LIMIT 1;
    SELECT id INTO front_squat_id FROM movements_detailed WHERE name ILIKE '%Front Squat%' LIMIT 1;
    SELECT id INTO air_squats_id FROM movements_detailed WHERE name ILIKE '%Air Squats%' LIMIT 1;
    SELECT id INTO burpees_id FROM movements_detailed WHERE name ILIKE '%Burpees%' LIMIT 1;
    SELECT id INTO kettlebell_swings_id FROM movements_detailed WHERE name ILIKE '%Kettlebell Swings%' LIMIT 1;
    SELECT id INTO wall_balls_id FROM movements_detailed WHERE name ILIKE '%Wall Balls%' LIMIT 1;
    SELECT id INTO box_jumps_id FROM movements_detailed WHERE name ILIKE '%Box Jumps%' LIMIT 1;
    SELECT id INTO running_id FROM movements_detailed WHERE name ILIKE '%Running%' LIMIT 1;
    SELECT id INTO rowing_id FROM movements_detailed WHERE name ILIKE '%Rowing%' LIMIT 1;
    SELECT id INTO double_unders_id FROM movements_detailed WHERE name ILIKE '%Double Unders%' LIMIT 1;
    
    -- 4. CREAR SESIONES DE ENTRENAMIENTO (solo campos básicos)
    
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
    
    -- 5. CREAR BLOQUES DE ENTRENAMIENTO PARA SEMANA 1 DAY 1 (EJEMPLO COMPLETO)
    
    -- Week 1 Day 1 - Warm-up Block
    INSERT INTO training_blocks (
        training_session_id,
        block_name,
        block_type,
        duration_minutes,
        scoring_type,
        description,
        order_index
    ) VALUES (
        w1d1_session_uuid,
        'Movilidad y Activación',
        'warmup',
        12,
        'time',
        'Calentamiento dinámico enfocado en movilidad articular y activación muscular',
        1
    ) RETURNING id INTO w1d1_warmup_uuid;
    
    -- Week 1 Day 1 - Strength Block
    INSERT INTO training_blocks (
        training_session_id,
        block_name,
        block_type,
        duration_minutes,
        scoring_type,
        description,
        order_index
    ) VALUES (
        w1d1_session_uuid,
        'Técnica de Sentadillas',
        'strength',
        20,
        'reps',
        'Progresión de sentadillas: bodyweight, goblet, front squat',
        2
    ) RETURNING id INTO w1d1_strength_uuid;
    
    -- Week 1 Day 1 - MetCon Block
    INSERT INTO training_blocks (
        training_session_id,
        block_name,
        block_type,
        duration_minutes,
        scoring_type,
        description,
        order_index
    ) VALUES (
        w1d1_session_uuid,
        'Foundation MetCon',
        'metcon',
        15,
        'time',
        'AMRAP 12: 5 Pull-ups (asistidas), 10 Push-ups (escaladas), 15 Air Squats',
        3
    ) RETURNING id INTO w1d1_metcon_uuid;
    
    -- 6. CREAR EJERCICIOS PARA LOS BLOQUES
    
    -- Warm-up exercises
    IF w1d1_warmup_uuid IS NOT NULL AND mountain_climbers_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
        (w1d1_warmup_uuid, mountain_climbers_id, 20, 2, 1, 'Mantener posición de plancha');
    END IF;
    
    IF w1d1_warmup_uuid IS NOT NULL AND push_ups_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, order_index, notes) VALUES 
        (w1d1_warmup_uuid, push_ups_id, 5, 2, 2, 'Knee push-ups si es necesario');
    END IF;
    
    -- Strength exercises
    IF w1d1_strength_uuid IS NOT NULL AND front_squat_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, sets, rest_seconds, order_index, notes) VALUES 
        (w1d1_strength_uuid, front_squat_id, 8, 3, 120, 1, 'Empezar solo con bodyweight, progresar a goblet squat');
    END IF;
    
    -- MetCon exercises
    IF w1d1_metcon_uuid IS NOT NULL AND pull_ups_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
        (w1d1_metcon_uuid, pull_ups_id, 5, 1, 'Banda elástica o ring rows');
    END IF;
    
    IF w1d1_metcon_uuid IS NOT NULL AND push_ups_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
        (w1d1_metcon_uuid, push_ups_id, 10, 2, 'Knee push-ups si es necesario');
    END IF;
    
    IF w1d1_metcon_uuid IS NOT NULL AND air_squats_id IS NOT NULL THEN
        INSERT INTO training_block_exercises (training_block_id, movement_id, reps, order_index, notes) VALUES 
        (w1d1_metcon_uuid, air_squats_id, 15, 3, 'Técnica perfecta, amplitud completa');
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
    pw.week_name,
    ts.day_of_week,
    ts.session_name,
    ts.estimated_duration_minutes,
    COUNT(tb.id) as total_blocks
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
JOIN training_sessions ts ON pw.id = ts.plan_week_id
LEFT JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE p.name = 'CrossFit Foundation Complete 2024'
GROUP BY p.name, pw.week_number, pw.week_name, ts.day_of_week, ts.session_name, ts.estimated_duration_minutes
ORDER BY pw.week_number, ts.day_of_week;
