-- CrossFit Foundation Simple - Script que funciona
-- Versión simplificada para asegurar que todo se cree correctamente

DO $$
DECLARE
    new_plan_uuid uuid;
    week1_uuid uuid;
    session1_uuid uuid;
    block1_uuid uuid;
    block2_uuid uuid;
    system_user_id uuid;
    
BEGIN
    -- 1. Obtener usuario válido
    SELECT id INTO system_user_id FROM profiles LIMIT 1;
    
    IF system_user_id IS NULL THEN
        SELECT id INTO system_user_id FROM auth.users LIMIT 1;
        
        IF system_user_id IS NULL THEN
            system_user_id := gen_random_uuid();
            INSERT INTO profiles (id, email, first_name, last_name) 
            VALUES (system_user_id, 'system@crossfit.com', 'System', 'Admin');
        ELSE
            INSERT INTO profiles (id) VALUES (system_user_id) ON CONFLICT (id) DO NOTHING;
        END IF;
    END IF;
    
    RAISE NOTICE 'Usuario encontrado/creado: %', system_user_id;
    
    -- 2. Crear plan
    INSERT INTO plans (name, description, created_by) 
    VALUES (
        'CrossFit Foundation Test 2024',
        'Plan de prueba simple para verificar funcionamiento',
        system_user_id
    ) RETURNING id INTO new_plan_uuid;
    
    RAISE NOTICE 'Plan creado: %', new_plan_uuid;
    
    -- 3. Crear semana
    INSERT INTO plan_weeks (plan_id, week_number, notes) 
    VALUES (
        new_plan_uuid, 
        1, 
        'Semana 1 - Fundamentos básicos'
    ) RETURNING id INTO week1_uuid;
    
    RAISE NOTICE 'Semana creada: %', week1_uuid;
    
    -- 4. Crear sesión
    INSERT INTO training_sessions (
        plan_week_id, 
        day_of_week, 
        session_name, 
        session_description,
        estimated_duration_minutes,
        order_index
    ) VALUES (
        week1_uuid,
        1,
        'Test Session 1',
        'Sesión de prueba',
        60,
        1
    ) RETURNING id INTO session1_uuid;
    
    RAISE NOTICE 'Sesión creada: %', session1_uuid;
    
    -- 5. Crear bloques
    INSERT INTO training_blocks (
        training_session_id,
        block_name,
        block_type,
        duration_minutes,
        scoring_type,
        block_description,
        order_index
    ) VALUES (
        session1_uuid,
        'Warm-up Test',
        'warmup',
        10,
        'time',
        'Calentamiento de prueba',
        1
    ) RETURNING id INTO block1_uuid;
    
    RAISE NOTICE 'Bloque 1 creado: %', block1_uuid;
    
    INSERT INTO training_blocks (
        training_session_id,
        block_name,
        block_type,
        duration_minutes,
        scoring_type,
        block_description,
        order_index
    ) VALUES (
        session1_uuid,
        'Strength Test',
        'strength',
        20,
        'reps',
        'Fuerza de prueba',
        2
    ) RETURNING id INTO block2_uuid;
    
    RAISE NOTICE 'Bloque 2 creado: %', block2_uuid;
    
    -- 6. Crear ejercicios
    INSERT INTO training_block_exercises (
        training_block_id,
        movement_id,
        reps,
        sets,
        order_index,
        notes
    ) VALUES (
        block1_uuid,
        'b76932e5-cea5-4c74-a7f7-432246ba9c21', -- Push-ups
        10,
        2,
        1,
        'Push-ups de calentamiento'
    );
    
    RAISE NOTICE 'Ejercicio 1 creado en bloque %', block1_uuid;
    
    INSERT INTO training_block_exercises (
        training_block_id,
        movement_id,
        reps,
        sets,
        rest_seconds,
        order_index,
        notes
    ) VALUES (
        block2_uuid,
        '4555e800-0cf8-447b-89c6-d464240342a7', -- Front Squat
        8,
        3,
        120,
        1,
        'Front squats de fuerza'
    );
    
    RAISE NOTICE 'Ejercicio 2 creado en bloque %', block2_uuid;
    
    RAISE NOTICE 'SCRIPT COMPLETADO EXITOSAMENTE!';
    RAISE NOTICE 'Plan: %, Semana: %, Sesión: %, Bloques: % y %', 
                 new_plan_uuid, week1_uuid, session1_uuid, block1_uuid, block2_uuid;
    
END $$;

-- Verificar resultados
SELECT 
    p.name as plan_name,
    pw.week_number,
    ts.session_name,
    ts.order_index as session_order,
    tb.block_name,
    tb.block_type,
    tb.order_index as block_order,
    COUNT(tbe.id) as ejercicios_count
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
JOIN training_sessions ts ON pw.id = ts.plan_week_id
JOIN training_blocks tb ON ts.id = tb.training_session_id
LEFT JOIN training_block_exercises tbe ON tb.id = tbe.training_block_id
WHERE p.name = 'CrossFit Foundation Test 2024'
GROUP BY p.name, pw.week_number, ts.session_name, ts.order_index, tb.block_name, tb.block_type, tb.order_index
ORDER BY pw.week_number, ts.order_index, tb.order_index;
