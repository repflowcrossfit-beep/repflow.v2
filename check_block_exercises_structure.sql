-- Check the actual structure of block_exercises table
\d block_exercises;

-- Check what constraints exist
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'block_exercises' 
ORDER BY ordinal_position;
