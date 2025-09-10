-- Consulta para encontrar la tabla correcta que conecta bloques con ejercicios
-- Ejecuta esto en Supabase primero para identificar la tabla correcta

-- Ver todas las tablas que contienen "block" o "exercise"
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND (table_name LIKE '%block%' OR table_name LIKE '%exercise%' OR table_name LIKE '%movement%')
ORDER BY table_name;

-- Ver la estructura de training_blocks para entender las relaciones
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'training_blocks' 
ORDER BY ordinal_position;

-- Ver todas las foreign keys relacionadas con training_blocks
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND (tc.table_name LIKE '%block%' OR tc.table_name LIKE '%exercise%' OR ccu.table_name LIKE '%block%');
