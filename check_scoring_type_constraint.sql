-- Check scoring_type constraint values
SELECT conname, consrc 
FROM pg_constraint 
WHERE conname LIKE '%scoring_type%';

-- Also check what values exist in training_blocks already
SELECT DISTINCT scoring_type FROM training_blocks WHERE scoring_type IS NOT NULL;
