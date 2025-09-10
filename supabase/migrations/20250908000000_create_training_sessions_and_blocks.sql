-- Create training sessions and blocks for the CrossFit Foundation 4-Week Program

DO $$
DECLARE
    plan_uuid uuid;
    week1_uuid uuid;
    week2_uuid uuid;
    week3_uuid uuid;
    week4_uuid uuid;
    
    -- Week 1 Sessions
    w1_session1_uuid uuid;
    w1_session2_uuid uuid;
    w1_session3_uuid uuid;
    
    -- Week 2 Sessions
    w2_session1_uuid uuid;
    w2_session2_uuid uuid;
    w2_session3_uuid uuid;
    
BEGIN
    -- Get plan and week UUIDs
    SELECT id INTO plan_uuid FROM plans WHERE name = 'CrossFit Foundation 4-Week Program' LIMIT 1;
    
    SELECT id INTO week1_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 1;
    SELECT id INTO week2_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 2;
    SELECT id INTO week3_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 3;
    SELECT id INTO week4_uuid FROM plan_weeks WHERE plan_id = plan_uuid AND week_number = 4;
    
    -- Generate session UUIDs
    w1_session1_uuid := gen_random_uuid();
    w1_session2_uuid := gen_random_uuid();
    w1_session3_uuid := gen_random_uuid();
    w2_session1_uuid := gen_random_uuid();
    w2_session2_uuid := gen_random_uuid();
    w2_session3_uuid := gen_random_uuid();
    
    -- ===========================================
    -- WEEK 1 TRAINING SESSIONS
    -- ===========================================
    
    -- Week 1, Day 1 - Monday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w1_session1_uuid, week1_uuid, 1, 'Foundation Strength & Conditioning',
        'Establish movement patterns with squats and pulling movements, followed by a moderate intensity metcon.',
        60, 'Scaled', 
        'Focus on movement quality and full range of motion. Take time to establish proper squat depth.',
        'Spend extra time on hip flexor and shoulder mobility.',
        'Monitor squat depth and ensure proper pulling mechanics. Scale pull-ups as needed.',
        1, false
    );
    
    -- Week 1, Day 2 - Wednesday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w1_session2_uuid, week1_uuid, 3, 'Press & Sprint Development',
        'Upper body pressing strength and short sprint intervals for power development.',
        60, 'Scaled',
        'Emphasize shoulder mobility and activation before pressing movements.',
        'Focus on shoulder and chest stretching post-workout.',
        'Watch for proper pressing mechanics. Ensure sprint form over speed.',
        2, false
    );
    
    -- Week 1, Day 3 - Friday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w1_session3_uuid, week1_uuid, 5, 'Deadlift & Mixed Modal',
        'Deadlift strength work followed by mixed modal conditioning combining lifting and cardio.',
        60, 'Scaled',
        'Thorough hip hinge preparation. Start light and build gradually.',
        'Hip flexor stretching and spinal decompression.',
        'Prioritize deadlift form over load. Scale weights appropriately for metcon.',
        3, false
    );
    
    -- ===========================================
    -- WEEK 2 TRAINING SESSIONS
    -- ===========================================
    
    -- Week 2, Day 1 - Monday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w2_session1_uuid, week2_uuid, 1, 'Front Squat & Gymnastics',
        'Front squat progression with gymnastics skill development and conditioning.',
        60, 'Scaled',
        'Thoracic spine mobility and front rack positioning practice.',
        'Shoulder and wrist mobility focus.',
        'Front rack position is key. Scale gymnastics movements as needed.',
        1, false
    );
    
    -- Week 2, Day 2 - Wednesday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w2_session2_uuid, week2_uuid, 3, 'Olympic Lifting & Endurance',
        'Olympic lifting technique work with moderate endurance conditioning.',
        60, 'Scaled',
        'Dynamic movement prep focusing on hip and ankle mobility.',
        'Light stretching and breathing work.',
        'Technique over load for Olympic lifts. Maintain steady pace for endurance work.',
        2, false
    );
    
    -- Week 2, Day 3 - Friday
    INSERT INTO training_sessions (
        id, plan_week_id, day_of_week, session_name, session_description,
        estimated_duration_minutes, difficulty_override, warm_up_notes, cool_down_notes,
        coach_notes, order_index, is_rest_day
    ) VALUES (
        w2_session3_uuid, week2_uuid, 5, 'Push Press & High Intensity',
        'Push press strength with high-intensity short duration metcon.',
        60, 'Scaled',
        'Explosive movement preparation and shoulder activation.',
        'Full body stretching with emphasis on recovery.',
        'Focus on explosive drive from legs. Scale intensity based on individual capacity.',
        3, false
    );
    
    -- ===========================================
    -- TRAINING BLOCKS FOR WEEK 1
    -- ===========================================
    
    -- Week 1, Day 1 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w1_session1_uuid, 'warmup', 'General Warm-up', 'Dynamic movement preparation', 10, 0, 1, NULL, NULL, 1),
    (w1_session1_uuid, 'strength', 'Back Squat 5x5', 'Build to working weight, then 5 sets of 5 reps', 20, 180, 5, NULL, 'weight', 2),
    (w1_session1_uuid, 'metcon', '12 Minute AMRAP', 'As many rounds as possible in 12 minutes', 12, 0, NULL, 12, 'reps', 3),
    (w1_session1_uuid, 'cooldown', 'Cool Down & Mobility', 'Static stretching and mobility work', 8, 0, 1, NULL, NULL, 4);
    
    -- Week 1, Day 2 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w1_session2_uuid, 'warmup', 'Movement Prep', 'Upper body focused warm-up', 10, 0, 1, NULL, NULL, 1),
    (w1_session2_uuid, 'strength', 'Overhead Press 5x3', 'Build to heavy 3, then 4 working sets', 20, 180, 5, NULL, 'weight', 2),
    (w1_session2_uuid, 'metcon', '4 x 200m Sprints', '200m sprint, 90 seconds rest', 8, 90, 4, NULL, 'time', 3),
    (w1_session2_uuid, 'cooldown', 'Recovery', 'Light stretching and breathing', 5, 0, 1, NULL, NULL, 4);
    
    -- Week 1, Day 3 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w1_session3_uuid, 'warmup', 'Hip Hinge Prep', 'Prepare for deadlift movement pattern', 10, 0, 1, NULL, NULL, 1),
    (w1_session3_uuid, 'strength', 'Deadlift 1RM', 'Work up to 1 rep max deadlift', 25, 300, 1, NULL, 'weight', 2),
    (w1_session3_uuid, 'metcon', '15-12-9 For Time', 'Complete for time, 12 minute cap', 12, 0, 3, 12, 'time', 3),
    (w1_session3_uuid, 'cooldown', 'Recovery & Mobility', 'Hip flexor and spinal mobility', 8, 0, 1, NULL, NULL, 4);
    
    -- ===========================================
    -- TRAINING BLOCKS FOR WEEK 2
    -- ===========================================
    
    -- Week 2, Day 1 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w2_session1_uuid, 'warmup', 'Squat Mobility', 'Mobility and activation for squatting', 10, 0, 1, NULL, NULL, 1),
    (w2_session1_uuid, 'warmup', 'Handstand Progression', 'Handstand skill development', 10, 0, 1, NULL, NULL, 2),
    (w2_session1_uuid, 'strength', 'Front Squat 4x6', 'Progressive loading front squats', 20, 180, 4, NULL, 'weight', 3),
    (w2_session1_uuid, 'metcon', '10 Minute AMRAP', 'Gymnastics focused conditioning', 10, 0, NULL, 10, 'reps', 4),
    (w2_session1_uuid, 'cooldown', 'Recovery & Mobility', 'Cool down and stretch', 5, 0, 1, NULL, NULL, 5);
    
    -- Week 2, Day 2 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w2_session2_uuid, 'warmup', 'Olympic Lifting Prep', 'Dynamic warm-up for explosive movements', 10, 0, 1, NULL, NULL, 1),
    (w2_session2_uuid, 'warmup', 'Clean Technique', 'Power clean progression and technique work', 15, 0, 8, NULL, NULL, 2),
    (w2_session2_uuid, 'strength', 'Power Clean 5RM', 'Work up to 5 rep max power clean', 20, 240, 1, NULL, 'weight', 3),
    (w2_session2_uuid, 'metcon', '2K Row For Time', 'Complete 2000m row for time', 10, 0, 1, 10, 'time', 4),
    (w2_session2_uuid, 'cooldown', 'Recovery & Mobility', 'Cool down and stretch', 5, 0, 1, NULL, NULL, 5);
    
    -- Week 2, Day 3 Blocks
    INSERT INTO training_blocks (
        training_session_id, block_type, block_name, block_description,
        duration_minutes, rest_between_exercises, rounds, time_cap_minutes,
        scoring_type, order_index
    ) VALUES 
    (w2_session3_uuid, 'warmup', 'Explosive Movement Prep', 'Prepare for explosive pressing and high intensity', 10, 0, 1, NULL, NULL, 1),
    (w2_session3_uuid, 'strength', 'Push Press 3RM', 'Work up to 3 rep max push press', 20, 240, 1, NULL, 'weight', 2),
    (w2_session3_uuid, 'metcon', 'Sprint Couplet', 'High intensity short duration workout', 8, 0, 5, 8, 'time', 3),
    (w2_session3_uuid, 'cooldown', 'Recovery & Mobility', 'Cool down and stretch', 5, 0, 1, NULL, NULL, 4);
    
END $$;
