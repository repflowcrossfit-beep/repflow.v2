-- Consulta para ver la estructura exacta de training_sessions
-- Ejecuta esto en Supabase para ver los nombres correctos de las columnas

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'training_sessions' 
ORDER BY ordinal_position;

-- También ver algunos datos de ejemplo
SELECT * FROM training_sessions LIMIT 3;
