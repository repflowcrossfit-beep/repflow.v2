-- Consulta SOLO para movements_detailed
-- Ejecuta esto en Supabase para ver todos los detalles

-- Ver la estructura completa de movements_detailed
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'movements_detailed' 
ORDER BY ordinal_position;

-- Ver TODOS los movimientos disponibles en movements_detailed
SELECT * FROM movements_detailed 
ORDER BY category, name;
