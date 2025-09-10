-- Verificar estructura de la tabla plans
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'plans' 
ORDER BY ordinal_position;
