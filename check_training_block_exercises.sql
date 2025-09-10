-- Check the complete structure of training_block_exercises
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'training_block_exercises' 
ORDER BY ordinal_position;

-- Also check what data already exists
SELECT COUNT(*) as existing_exercises FROM training_block_exercises;

-- Check a sample of existing data if any
SELECT * FROM training_block_exercises LIMIT 5;
