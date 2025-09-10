-- Consultas para revisar la estructura y contenido de las tablas

-- 1. Ver la estructura de la tabla training_sessions
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_sessions' 
ORDER BY ordinal_position;

-- 2. Ver la estructura de la tabla training_blocks  
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_blocks' 
ORDER BY ordinal_position;

-- 3. Ver el contenido actual de training_sessions
SELECT * FROM training_sessions LIMIT 10;

-- 4. Ver el contenido actual de training_blocks
SELECT * FROM training_blocks LIMIT 10;

-- 5. Ver si hay datos en plan_weeks para nuestro plan
SELECT pw.*, p.name as plan_name 
FROM plan_weeks pw 
JOIN plans p ON pw.plan_id = p.id 
WHERE p.name = 'CrossFit Foundation 4-Week Program';

-- 6. Ver las relaciones entre tablas - foreign keys
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
WHERE 
    tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name IN ('training_sessions', 'training_blocks');

-- 7. Ver las restricciones CHECK en block_type (versión corregida)
SELECT 
    tc.constraint_name,
    cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc 
    ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name = 'training_blocks' 
    AND tc.constraint_type = 'CHECK';
