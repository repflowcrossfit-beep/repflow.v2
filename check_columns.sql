SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'block_exercises' 
ORDER BY ordinal_position;
