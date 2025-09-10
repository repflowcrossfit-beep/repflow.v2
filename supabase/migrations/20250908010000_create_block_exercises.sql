-- Create block exercises for the training sessions
-- This migration adds specific exercises to the training blocks we created

DO $$
DECLARE
    -- Training blocks UUIDs
    w1_warmup_uuid uuid;
    w1_strength_uuid uuid;
    w1_metcon_uuid uuid;
    w1_cooldown_uuid uuid;
    
    w1d2_warmup_uuid uuid;
    w1d2_strength_uuid uuid;
    w1d2_metcon_uuid uuid;
    w1d2_cooldown_uuid uuid;
    
    w1d3_warmup_uuid uuid;
    w1d3_strength_uuid uuid;
    w1d3_metcon_uuid uuid;
    w1d3_cooldown_uuid uuid;
    
    w2d1_warmup1_uuid uuid;
    w2d1_warmup2_uuid uuid;
    w2d1_strength_uuid uuid;
    w2d1_metcon_uuid uuid;
    w2d1_cooldown_uuid uuid;
    
    w2d2_warmup1_uuid uuid;
    w2d2_warmup2_uuid uuid;
    w2d2_strength_uuid uuid;
    w2d2_metcon_uuid uuid;
    w2d2_cooldown_uuid uuid;
    
    w2d3_warmup_uuid uuid;
    w2d3_strength_uuid uuid;
    w2d3_metcon_uuid uuid;
    w2d3_cooldown_uuid uuid;
BEGIN
    -- Get training block UUIDs from the blocks we created
    -- Week 1 Day 1
    SELECT id INTO w1_warmup_uuid FROM training_blocks WHERE block_name = 'General Warm-up' LIMIT 1;
    SELECT id INTO w1_strength_uuid FROM training_blocks WHERE block_name = 'Back Squat 5x5' LIMIT 1;
    SELECT id INTO w1_metcon_uuid FROM training_blocks WHERE block_name = '12 Minute AMRAP' LIMIT 1;
    SELECT id INTO w1_cooldown_uuid FROM training_blocks WHERE block_name = 'Cool Down & Mobility' LIMIT 1;
    
    -- Week 1 Day 2
    SELECT id INTO w1d2_warmup_uuid FROM training_blocks WHERE block_name = 'Movement Prep' LIMIT 1;
    SELECT id INTO w1d2_strength_uuid FROM training_blocks WHERE block_name = 'Overhead Press 5x3' LIMIT 1;
    SELECT id INTO w1d2_metcon_uuid FROM training_blocks WHERE block_name = '4 x 200m Sprints' LIMIT 1;
    SELECT id INTO w1d2_cooldown_uuid FROM training_blocks WHERE block_name = 'Recovery' LIMIT 1;
    
    -- Week 1 Day 3
    SELECT id INTO w1d3_warmup_uuid FROM training_blocks WHERE block_name = 'Hip Hinge Prep' LIMIT 1;
    SELECT id INTO w1d3_strength_uuid FROM training_blocks WHERE block_name = 'Deadlift 1RM' LIMIT 1;
    SELECT id INTO w1d3_metcon_uuid FROM training_blocks WHERE block_name = '15-12-9 For Time' LIMIT 1;
    SELECT id INTO w1d3_cooldown_uuid FROM training_blocks WHERE block_name = 'Recovery & Mobility' AND id != w1d2_cooldown_uuid LIMIT 1;
    
    -- Week 2 Day 1
    SELECT id INTO w2d1_warmup1_uuid FROM training_blocks WHERE block_name = 'Squat Mobility' LIMIT 1;
    SELECT id INTO w2d1_warmup2_uuid FROM training_blocks WHERE block_name = 'Handstand Progression' LIMIT 1;
    SELECT id INTO w2d1_strength_uuid FROM training_blocks WHERE block_name = 'Front Squat 4x6' LIMIT 1;
    SELECT id INTO w2d1_metcon_uuid FROM training_blocks WHERE block_name = '10 Minute AMRAP' LIMIT 1;
    
    -- Week 2 Day 2
    SELECT id INTO w2d2_warmup1_uuid FROM training_blocks WHERE block_name = 'Olympic Lifting Prep' LIMIT 1;
    SELECT id INTO w2d2_warmup2_uuid FROM training_blocks WHERE block_name = 'Clean Technique' LIMIT 1;
    SELECT id INTO w2d2_strength_uuid FROM training_blocks WHERE block_name = 'Power Clean 5RM' LIMIT 1;
    SELECT id INTO w2d2_metcon_uuid FROM training_blocks WHERE block_name = '2K Row For Time' LIMIT 1;
    
    -- Week 2 Day 3
    SELECT id INTO w2d3_warmup_uuid FROM training_blocks WHERE block_name = 'Explosive Movement Prep' LIMIT 1;
    SELECT id INTO w2d3_strength_uuid FROM training_blocks WHERE block_name = 'Push Press 3RM' LIMIT 1;
    SELECT id INTO w2d3_metcon_uuid FROM training_blocks WHERE block_name = 'Sprint Couplet' LIMIT 1;
    
    -- Find cooldown blocks for Week 2
    SELECT id INTO w2d1_cooldown_uuid FROM training_blocks 
    WHERE block_name = 'Recovery & Mobility' 
    AND id NOT IN (w1d3_cooldown_uuid, w1d2_cooldown_uuid) 
    ORDER BY created_at LIMIT 1;
    
    SELECT id INTO w2d2_cooldown_uuid FROM training_blocks 
    WHERE block_name = 'Recovery & Mobility' 
    AND id NOT IN (w1d3_cooldown_uuid, w1d2_cooldown_uuid, w2d1_cooldown_uuid) 
    ORDER BY created_at LIMIT 1;
    
    SELECT id INTO w2d3_cooldown_uuid FROM training_blocks 
    WHERE block_name = 'Recovery & Mobility' 
    AND id NOT IN (w1d3_cooldown_uuid, w1d2_cooldown_uuid, w2d1_cooldown_uuid, w2d2_cooldown_uuid) 
    ORDER BY created_at DESC LIMIT 1;

    -- ===========================================
    -- WEEK 1 DAY 1 EXERCISES
    -- ===========================================
    
    -- Warm-up exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1_warmup_uuid, 'Air Squats', '15', 1, 0, 1, '15 air squats', '10 air squats', 'Focus on full depth'),
    (w1_warmup_uuid, 'Arm Circles', '10 each direction', 1, 0, 2, '10 each direction', '10 each direction', 'Large and small circles'),
    (w1_warmup_uuid, 'Push-ups', '10', 1, 0, 3, '10 push-ups', '5 knee push-ups', 'Chest to floor'),
    (w1_warmup_uuid, 'Mountain Climbers', '20', 1, 0, 4, '20 mountain climbers', '10 mountain climbers', 'Keep hips level');

    -- Strength exercise
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, percentage, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1_strength_uuid, 'Back Squat', '5', 5, '75-85%', 180, 1, '5x5 @ 75-85% 1RM', '5x5 @ moderate weight', 'Build to working weight over 5 sets');

    -- Metcon exercises (12 Minute AMRAP)
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1_metcon_uuid, 'Pull-ups', '5', NULL, 0, 1, '5 pull-ups', '5 ring rows', 'Each round'),
    (w1_metcon_uuid, 'Push-ups', '10', NULL, 0, 2, '10 push-ups', '10 knee push-ups', 'Each round'),
    (w1_metcon_uuid, 'Air Squats', '15', NULL, 0, 3, '15 air squats', '15 air squats', 'Each round');

    -- Cooldown exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, duration_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1_cooldown_uuid, 'Hip Flexor Stretch', 60, 1, '60 seconds each leg', '30 seconds each leg', 'Hold stretch'),
    (w1_cooldown_uuid, 'Shoulder Stretch', 60, 2, '60 seconds each arm', '30 seconds each arm', 'Cross body stretch');

    -- ===========================================
    -- WEEK 1 DAY 2 EXERCISES
    -- ===========================================
    
    -- Warm-up exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d2_warmup_uuid, 'Arm Circles', '10 each direction', 1, 0, 1, '10 each direction', '10 each direction', 'Forward and backward'),
    (w1d2_warmup_uuid, 'Shoulder Dislocates', '15', 1, 0, 2, '15 with PVC', '15 with band', 'Wide grip'),
    (w1d2_warmup_uuid, 'Push-ups', '8', 1, 0, 3, '8 push-ups', '5 knee push-ups', 'Slow and controlled'),
    (w1d2_warmup_uuid, 'Overhead Press', '10', 1, 0, 4, '10 with empty barbell', '10 with PVC', 'Light weight');

    -- Strength exercise
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, percentage, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d2_strength_uuid, 'Overhead Press', '3', 5, '80-90%', 180, 1, '5x3 @ 80-90% 1RM', '5x3 @ moderate weight', 'Build to heavy 3');

    -- Sprint exercise
    INSERT INTO block_exercises (
        training_block_id, movement_name, distance_meters, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d2_metcon_uuid, 'Running', 200, 4, 90, 1, '200m sprint @ 90% effort', '200m run @ moderate pace', '90 seconds rest between');

    -- Cooldown exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, duration_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d2_cooldown_uuid, 'Chest Stretch', 60, 1, '60 seconds', '30 seconds', 'Doorway stretch'),
    (w1d2_cooldown_uuid, 'Tricep Stretch', 60, 2, '60 seconds each arm', '30 seconds each arm', 'Overhead stretch');

    -- ===========================================
    -- WEEK 1 DAY 3 EXERCISES
    -- ===========================================
    
    -- Warm-up exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d3_warmup_uuid, 'Hip Circles', '10 each direction', 1, 0, 1, '10 each direction', '10 each direction', 'Large circles'),
    (w1d3_warmup_uuid, 'Romanian Deadlifts', '10', 1, 0, 2, '10 with empty barbell', '10 with PVC', 'Focus on hip hinge'),
    (w1d3_warmup_uuid, 'Good Mornings', '10', 1, 0, 3, '10 with light weight', '10 bodyweight', 'Slow movement'),
    (w1d3_warmup_uuid, 'Glute Bridges', '15', 1, 0, 4, '15 glute bridges', '15 glute bridges', 'Squeeze at top');

    -- Strength exercise
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d3_strength_uuid, 'Deadlift', '1', 1, 300, 1, 'Work up to 1RM', 'Work up to heavy single', 'Build gradually, focus on form');

    -- Metcon exercises (15-12-9 For Time)
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d3_metcon_uuid, 'Deadlifts', '15-12-9', 3, 0, 1, '15-12-9 @ 135/95 lbs', '15-12-9 @ scaled weight', 'Moderate weight'),
    (w1d3_metcon_uuid, 'Box Jumps', '15-12-9', 3, 0, 2, '15-12-9 @ 24/20 inch', '15-12-9 @ step-ups', 'Jump or step');

    -- Cooldown exercises
    INSERT INTO block_exercises (
        training_block_id, movement_name, duration_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w1d3_cooldown_uuid, 'Pigeon Pose', 90, 1, '90 seconds each leg', '60 seconds each leg', 'Hip opener'),
    (w1d3_cooldown_uuid, 'Spinal Twist', 60, 2, '60 seconds each side', '30 seconds each side', 'Seated or lying');

    -- ===========================================
    -- WEEK 2 DAY 1 EXERCISES
    -- ===========================================
    
    -- Squat Mobility warm-up
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d1_warmup1_uuid, 'Deep Squat Hold', '60 seconds', 1, 0, 1, '60 second hold', '30 second hold', 'Heels down'),
    (w2d1_warmup1_uuid, 'Squat to Stand', '10', 1, 0, 2, '10 reps', '10 reps', 'Hands behind head'),
    (w2d1_warmup1_uuid, 'Ankle Circles', '10 each direction', 1, 0, 3, '10 each foot', '10 each foot', 'Both directions');

    -- Handstand Progression
    INSERT INTO block_exercises (
        training_block_id, movement_name, duration_seconds, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d1_warmup2_uuid, 'Wall Handstand Hold', 30, 3, 60, 1, '3 x 30 second holds', '3 x 15 second holds', 'Chest to wall'),
    (w2d1_warmup2_uuid, 'Hollow Body Hold', 30, 2, 60, 2, '2 x 30 seconds', '2 x 15 seconds', 'Lower back pressed down');

    -- Front Squat strength
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, percentage, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d1_strength_uuid, 'Front Squat', '6', 4, '70-80%', 180, 1, '4x6 @ 70-80% 1RM', '4x6 @ moderate weight', 'Focus on front rack position');

    -- 10 Minute AMRAP
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d1_metcon_uuid, 'Handstand Push-ups', '5', NULL, 0, 1, '5 handstand push-ups', '5 pike push-ups', 'Each round'),
    (w2d1_metcon_uuid, 'Pull-ups', '10', NULL, 0, 2, '10 pull-ups', '10 ring rows', 'Each round'),
    (w2d1_metcon_uuid, 'Pistol Squats', '15', NULL, 0, 3, '15 alternating pistols', '15 assisted pistols', 'Each round');

    -- ===========================================
    -- WEEK 2 DAY 2 EXERCISES
    -- ===========================================
    
    -- Olympic Lifting Prep
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d2_warmup1_uuid, 'Hip Circles', '10 each direction', 1, 0, 1, '10 each direction', '10 each direction', 'Dynamic movement'),
    (w2d2_warmup1_uuid, 'Leg Swings', '10 each leg', 1, 0, 2, '10 front/back, 10 side/side', '10 front/back, 10 side/side', 'Hold wall for balance'),
    (w2d2_warmup1_uuid, 'Arm Swings', '10 each direction', 1, 0, 3, '10 each direction', '10 each direction', 'Large circles');

    -- Clean Technique
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d2_warmup2_uuid, 'Power Clean', '3', 8, 60, 1, '8x3 @ 60-70%', '8x3 @ light weight', 'Focus on technique');

    -- Power Clean 5RM
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d2_strength_uuid, 'Power Clean', '5', 1, 240, 1, 'Work up to 5RM', 'Work up to heavy 5', 'Build gradually');

    -- 2K Row
    INSERT INTO block_exercises (
        training_block_id, movement_name, distance_meters, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d2_metcon_uuid, 'Rowing', 2000, 1, 0, 1, '2000m for time', '1500m for time', 'Steady pace');

    -- ===========================================
    -- WEEK 2 DAY 3 EXERCISES
    -- ===========================================
    
    -- Explosive Movement Prep
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d3_warmup_uuid, 'Jump Squats', '10', 1, 0, 1, '10 jump squats', '10 jump squats', 'Full extension'),
    (w2d3_warmup_uuid, 'Push Press', '10', 1, 0, 2, '10 with empty barbell', '10 with PVC', 'Explosive drive'),
    (w2d3_warmup_uuid, 'Burpees', '5', 1, 0, 3, '5 burpees', '5 step-up burpees', 'Quick movement');

    -- Push Press 3RM
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d3_strength_uuid, 'Push Press', '3', 1, 240, 1, 'Work up to 3RM', 'Work up to heavy 3', 'Explosive leg drive');

    -- Sprint Couplet (5 rounds for time)
    INSERT INTO block_exercises (
        training_block_id, movement_name, reps, sets, rest_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    (w2d3_metcon_uuid, 'Thrusters', '10', 5, 0, 1, '10 thrusters @ 95/65 lbs', '10 thrusters @ scaled weight', 'Each round'),
    (w2d3_metcon_uuid, 'Burpees', '10', 5, 0, 2, '10 burpees', '10 step-up burpees', 'Each round');

    -- Add cooldown exercises for all Week 2 sessions
    INSERT INTO block_exercises (
        training_block_id, movement_name, duration_seconds, order_index,
        rx_description, scaled_description, notes
    ) VALUES 
    -- W2D1 Cooldown
    (w2d1_cooldown_uuid, 'Shoulder Stretch', 60, 1, '60 seconds each arm', '30 seconds each arm', 'Cross body'),
    (w2d1_cooldown_uuid, 'Hip Flexor Stretch', 60, 2, '60 seconds each leg', '30 seconds each leg', 'Deep stretch'),
    -- W2D2 Cooldown  
    (w2d2_cooldown_uuid, 'Cat Cow Stretch', 60, 1, '60 seconds', '30 seconds', 'Spinal mobility'),
    (w2d2_cooldown_uuid, 'Child Pose', 90, 2, '90 seconds', '60 seconds', 'Rest position'),
    -- W2D3 Cooldown
    (w2d3_cooldown_uuid, 'Quad Stretch', 60, 1, '60 seconds each leg', '30 seconds each leg', 'Standing or lying'),
    (w2d3_cooldown_uuid, 'Chest Stretch', 60, 2, '60 seconds', '30 seconds', 'Doorway stretch');

END $$;
