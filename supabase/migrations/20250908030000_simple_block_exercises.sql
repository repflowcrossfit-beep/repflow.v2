-- Create simple block exercises for the training sessions
DO $$
DECLARE
    -- Training blocks UUIDs
    w1_warmup_uuid uuid;
    w1_strength_uuid uuid;
    w1_metcon_uuid uuid;
    
    w1d2_warmup_uuid uuid;
    w1d2_strength_uuid uuid;
    w1d2_metcon_uuid uuid;
    
    w1d3_warmup_uuid uuid;
    w1d3_strength_uuid uuid;
    w1d3_metcon_uuid uuid;
BEGIN
    -- Get training block UUIDs from the blocks we created
    SELECT id INTO w1_warmup_uuid FROM training_blocks WHERE block_name = 'General Warm-up' LIMIT 1;
    SELECT id INTO w1_strength_uuid FROM training_blocks WHERE block_name = 'Back Squat 5x5' LIMIT 1;
    SELECT id INTO w1_metcon_uuid FROM training_blocks WHERE block_name = '12 Minute AMRAP' LIMIT 1;
    
    SELECT id INTO w1d2_warmup_uuid FROM training_blocks WHERE block_name = 'Movement Prep' LIMIT 1;
    SELECT id INTO w1d2_strength_uuid FROM training_blocks WHERE block_name = 'Overhead Press 5x3' LIMIT 1;
    SELECT id INTO w1d2_metcon_uuid FROM training_blocks WHERE block_name = '4 x 200m Sprints' LIMIT 1;
    
    SELECT id INTO w1d3_warmup_uuid FROM training_blocks WHERE block_name = 'Hip Hinge Prep' LIMIT 1;
    SELECT id INTO w1d3_strength_uuid FROM training_blocks WHERE block_name = 'Deadlift 1RM' LIMIT 1;
    SELECT id INTO w1d3_metcon_uuid FROM training_blocks WHERE block_name = '15-12-9 For Time' LIMIT 1;

    -- Week 1 Day 1 Exercises
    IF w1_warmup_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, order_index, rx_description, scaled_description) VALUES 
        (w1_warmup_uuid, 'Air Squats', '15', 1, 1, '15 air squats', '10 air squats'),
        (w1_warmup_uuid, 'Arm Circles', '20', 1, 2, '10 each direction', '10 each direction'),
        (w1_warmup_uuid, 'Push-ups', '10', 1, 3, '10 push-ups', '5 knee push-ups'),
        (w1_warmup_uuid, 'Mountain Climbers', '20', 1, 4, '20 mountain climbers', '10 mountain climbers');
    END IF;

    IF w1_strength_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, percentage, rest_seconds, order_index, rx_description, scaled_description) VALUES 
        (w1_strength_uuid, 'Back Squat', '5', 5, '75-85%', 180, 1, '5x5 @ 75-85% 1RM', '5x5 @ moderate weight');
    END IF;

    IF w1_metcon_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, order_index, rx_description, scaled_description) VALUES 
        (w1_metcon_uuid, 'Pull-ups', '5', 1, '5 pull-ups', '5 ring rows'),
        (w1_metcon_uuid, 'Push-ups', '10', 2, '10 push-ups', '10 knee push-ups'),
        (w1_metcon_uuid, 'Air Squats', '15', 3, '15 air squats', '15 air squats');
    END IF;

    -- Week 1 Day 2 Exercises
    IF w1d2_warmup_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, order_index, rx_description, scaled_description) VALUES 
        (w1d2_warmup_uuid, 'Arm Circles', '20', 1, 1, '10 each direction', '10 each direction'),
        (w1d2_warmup_uuid, 'Shoulder Dislocates', '15', 1, 2, '15 with PVC', '15 with band'),
        (w1d2_warmup_uuid, 'Push-ups', '8', 1, 3, '8 push-ups', '5 knee push-ups'),
        (w1d2_warmup_uuid, 'Overhead Press', '10', 1, 4, '10 with empty barbell', '10 with PVC');
    END IF;

    IF w1d2_strength_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, percentage, rest_seconds, order_index, rx_description, scaled_description) VALUES 
        (w1d2_strength_uuid, 'Overhead Press', '3', 5, '80-90%', 180, 1, '5x3 @ 80-90% 1RM', '5x3 @ moderate weight');
    END IF;

    IF w1d2_metcon_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, distance_meters, sets, rest_seconds, order_index, rx_description, scaled_description) VALUES 
        (w1d2_metcon_uuid, 'Running', 200, 4, 90, 1, '200m sprint @ 90% effort', '200m run @ moderate pace');
    END IF;

    -- Week 1 Day 3 Exercises  
    IF w1d3_warmup_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, order_index, rx_description, scaled_description) VALUES 
        (w1d3_warmup_uuid, 'Hip Circles', '20', 1, 1, '10 each direction', '10 each direction'),
        (w1d3_warmup_uuid, 'Romanian Deadlifts', '10', 1, 2, '10 with empty barbell', '10 with PVC'),
        (w1d3_warmup_uuid, 'Good Mornings', '10', 1, 3, '10 with light weight', '10 bodyweight'),
        (w1d3_warmup_uuid, 'Glute Bridges', '15', 1, 4, '15 glute bridges', '15 glute bridges');
    END IF;

    IF w1d3_strength_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, rest_seconds, order_index, rx_description, scaled_description) VALUES 
        (w1d3_strength_uuid, 'Deadlift', '1', 1, 300, 1, 'Work up to 1RM', 'Work up to heavy single');
    END IF;

    IF w1d3_metcon_uuid IS NOT NULL THEN
        INSERT INTO block_exercises (training_block_id, movement_name, reps, sets, order_index, rx_description, scaled_description) VALUES 
        (w1d3_metcon_uuid, 'Deadlifts', '15-12-9', 3, 1, '15-12-9 @ 135/95 lbs', '15-12-9 @ scaled weight'),
        (w1d3_metcon_uuid, 'Box Jumps', '15-12-9', 3, 2, '15-12-9 @ 24/20 inch', '15-12-9 @ step-ups');
    END IF;

END $$;
