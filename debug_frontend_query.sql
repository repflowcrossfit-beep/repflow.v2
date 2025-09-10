-- DEBUG: Verificar qué ve el frontend
-- Esta consulta simula exactamente lo que hace enhancedPlansUIService.getSessionsForWeek

-- 1. Encontrar el plan "CrossFit Foundation Test 2024"
SELECT 
    p.id as plan_id,
    p.name as plan_name,
    pw.id as plan_week_id,
    pw.week_number
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
WHERE p.name = 'CrossFit Foundation Test 2024';

-- 2. Verificar las sesiones para esa semana específica
SELECT 
    ts.*,
    COUNT(tb.id) as blocks_count
FROM training_sessions ts
LEFT JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE ts.plan_week_id IN (
    SELECT pw.id 
    FROM plans p
    JOIN plan_weeks pw ON p.id = pw.plan_id
    WHERE p.name = 'CrossFit Foundation Test 2024'
)
GROUP BY ts.id
ORDER BY ts.day_of_week;

-- 3. Verificar la estructura completa
SELECT 
    p.name as plan_name,
    pw.week_number,
    ts.session_name,
    ts.day_of_week,
    ts.order_index as session_order,
    tb.block_name,
    tb.block_type,
    tb.order_index as block_order,
    COUNT(tbe.id) as exercises_count
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id
JOIN training_sessions ts ON pw.id = ts.plan_week_id
JOIN training_blocks tb ON ts.id = tb.training_session_id
LEFT JOIN training_block_exercises tbe ON tb.id = tbe.training_block_id
WHERE p.name = 'CrossFit Foundation Test 2024'
GROUP BY p.name, pw.week_number, ts.session_name, ts.day_of_week, ts.order_index, tb.block_name, tb.block_type, tb.order_index
ORDER BY pw.week_number, ts.day_of_week, ts.order_index, tb.order_index;
