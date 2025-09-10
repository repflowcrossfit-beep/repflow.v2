-- Create simple block exercises with correct field names
DO $$
DECLARE
    -- Training blocks UUIDs
    w1_warmup_uuid uuid;
    w1_strength_uuid uuid;
    w1_metcon_uuid uuid;
BEGIN
    -- Get training block UUIDs from the blocks we created
    SELECT id INTO w1_warmup_uuid FROM training_blocks WHERE block_name = 'General Warm-up' LIMIT 1;
    SELECT id INTO w1_strength_uuid FROM training_blocks WHERE block_name = 'Back Squat 5x5' LIMIT 1;
    SELECT id INTO w1_metcon_uuid FROM training_blocks WHERE block_name = '12 Minute AMRAP' LIMIT 1;

    -- Week 1 Day 1 Exercises
    IF w1_warmup_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, exercise_name, reps, sets, order_index, rx_description, scaled_description) VALUES 
        (w1_warmup_uuid, 'Air Squats', '15', 1, 1, '15 air squats', '10 air squats'),
        (w1_warmup_uuid, 'Arm Circles', '20', 1, 2, '10 each direction', '10 each direction'),
        (w1_warmup_uuid, 'Push-ups', '10', 1, 3, '10 push-ups', '5 knee push-ups'),
        (w1_warmup_uuid, 'Mountain Climbers', '20', 1, 4, '20 mountain climbers', '10 mountain climbers');
    END IF;

    IF w1_strength_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, exercise_name, reps, sets, percentage_1rm, rest_seconds, order_index, rx_description, scaled_description) VALUES 
        (w1_strength_uuid, 'Back Squat', '5', 5, 80, 180, 1, '5x5 @ 75-85% 1RM', '5x5 @ moderate weight');
    END IF;

    IF w1_metcon_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, exercise_name, reps, order_index, rx_description, scaled_description) VALUES 
        (w1_metcon_uuid, 'Pull-ups', '5', 1, '5 pull-ups', '5 ring rows'),
        (w1_metcon_uuid, 'Push-ups', '10', 2, '10 push-ups', '10 knee push-ups'),
        (w1_metcon_uuid, 'Air Squats', '15', 3, '15 air squats', '15 air squats');
    END IF;

END $$;
