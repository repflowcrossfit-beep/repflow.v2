-- Check that training sessions and blocks were created successfully
SELECT 
    p.name as plan_name,
    pw.week_number,
    COUNT(ts.id) as sessions_count,
    COUNT(tb.id) as blocks_count
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id  
LEFT JOIN training_sessions ts ON pw.id = ts.plan_week_id
LEFT JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE p.name = 'CrossFit Foundation 4-Week Program'
GROUP BY p.name, pw.week_number
ORDER BY pw.week_number;

-- Also check session details
SELECT 
    pw.week_number,
    ts.day_of_week,
    ts.session_name,
    ts.session_description,
    COUNT(tb.id) as blocks_per_session
FROM plans p
JOIN plan_weeks pw ON p.id = pw.plan_id  
JOIN training_sessions ts ON pw.id = ts.plan_week_id
LEFT JOIN training_blocks tb ON ts.id = tb.training_session_id
WHERE p.name = 'CrossFit Foundation 4-Week Program'
GROUP BY pw.week_number, ts.day_of_week, ts.session_name, ts.session_description, ts.order_index
ORDER BY pw.week_number, ts.order_index;
