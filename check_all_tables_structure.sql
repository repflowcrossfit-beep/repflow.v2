-- Verificar estructura de todas las tablas del programa de entrenamiento
-- Ejecuta esto primero para ver la estructura completa

-- Estructura de la tabla plans
SELECT 'PLANS TABLE' as table_info, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'plans' 
ORDER BY ordinal_position;

-- Estructura de la tabla plan_weeks
SELECT 'PLAN_WEEKS TABLE' as table_info, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'plan_weeks' 
ORDER BY ordinal_position;

-- Estructura de la tabla training_sessions
SELECT 'TRAINING_SESSIONS TABLE' as table_info, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_sessions' 
ORDER BY ordinal_position;

-- Estructura de la tabla training_blocks
SELECT 'TRAINING_BLOCKS TABLE' as table_info, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_blocks' 
ORDER BY ordinal_position;

-- Estructura de la tabla training_block_exercises
SELECT 'TRAINING_BLOCK_EXERCISES TABLE' as table_info, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_block_exercises' 
ORDER BY ordinal_position;
