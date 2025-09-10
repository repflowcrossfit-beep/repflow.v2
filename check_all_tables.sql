-- Check all existing tables in the database
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check if there are any movement or exercise related tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND (table_name LIKE '%movement%' OR table_name LIKE '%exercise%' OR table_name LIKE '%workout%')
ORDER BY table_name;
