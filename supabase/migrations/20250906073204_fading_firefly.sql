/*
  # Seed Default Data for CrossFit Planner

  1. Default Movements
    - Common CrossFit movements with proper categorization
    - Covers strength, cardio, gymnastics, and olympic lifts

  2. Sample WODs
    - Famous benchmark WODs (Fran, Helen, Cindy, etc.)
    - Various workout types to demonstrate the system

  3. Default Timer Presets
    - Common timer configurations for different workout types
*/

-- Insert default movements
INSERT INTO movements (id, name, category, unit, description, is_public, created_by) VALUES
-- Strength movements
('00000000-0000-0000-0000-000000000001', 'Back Squat', 'strength', 'weight', 'Barbell back squat', true, null),
('00000000-0000-0000-0000-000000000002', 'Front Squat', 'strength', 'weight', 'Barbell front squat', true, null),
('00000000-0000-0000-0000-000000000003', 'Overhead Squat', 'strength', 'weight', 'Barbell overhead squat', true, null),
('00000000-0000-0000-0000-000000000004', 'Deadlift', 'strength', 'weight', 'Conventional deadlift', true, null),
('00000000-0000-0000-0000-000000000005', 'Sumo Deadlift', 'strength', 'weight', 'Sumo stance deadlift', true, null),
('00000000-0000-0000-0000-000000000006', 'Romanian Deadlift', 'strength', 'weight', 'Romanian deadlift', true, null),
('00000000-0000-0000-0000-000000000007', 'Bench Press', 'strength', 'weight', 'Barbell bench press', true, null),
('00000000-0000-0000-0000-000000000008', 'Overhead Press', 'strength', 'weight', 'Standing overhead press', true, null),
('00000000-0000-0000-0000-000000000009', 'Push Press', 'strength', 'weight', 'Push press with leg drive', true, null),
('00000000-0000-0000-0000-000000000010', 'Strict Press', 'strength', 'weight', 'Strict overhead press', true, null),

-- Olympic lifts
('00000000-0000-0000-0000-000000000011', 'Clean', 'olympic', 'weight', 'Power clean or squat clean', true, null),
('00000000-0000-0000-0000-000000000012', 'Jerk', 'olympic', 'weight', 'Split jerk or push jerk', true, null),
('00000000-0000-0000-0000-000000000013', 'Clean & Jerk', 'olympic', 'weight', 'Full clean and jerk', true, null),
('00000000-0000-0000-0000-000000000014', 'Snatch', 'olympic', 'weight', 'Power snatch or squat snatch', true, null),
('00000000-0000-0000-0000-000000000015', 'Thruster', 'olympic', 'weight', 'Front squat to overhead press', true, null),

-- Gymnastics
('00000000-0000-0000-0000-000000000016', 'Pull-ups', 'gymnastics', 'reps', 'Strict pull-ups', true, null),
('00000000-0000-0000-0000-000000000017', 'Kipping Pull-ups', 'gymnastics', 'reps', 'Kipping pull-ups', true, null),
('00000000-0000-0000-0000-000000000018', 'Chest-to-Bar Pull-ups', 'gymnastics', 'reps', 'Chest touches bar', true, null),
('00000000-0000-0000-0000-000000000019', 'Muscle-ups', 'gymnastics', 'reps', 'Ring or bar muscle-ups', true, null),
('00000000-0000-0000-0000-000000000020', 'Push-ups', 'gymnastics', 'reps', 'Standard push-ups', true, null),
('00000000-0000-0000-0000-000000000021', 'Handstand Push-ups', 'gymnastics', 'reps', 'HSPU against wall', true, null),
('00000000-0000-0000-0000-000000000022', 'Dips', 'gymnastics', 'reps', 'Ring or parallel bar dips', true, null),
('00000000-0000-0000-0000-000000000023', 'Toes-to-Bar', 'gymnastics', 'reps', 'Hanging toes to bar', true, null),
('00000000-0000-0000-0000-000000000024', 'Knees-to-Elbows', 'gymnastics', 'reps', 'Hanging knees to elbows', true, null),

-- Cardio/Conditioning
('00000000-0000-0000-0000-000000000025', 'Running', 'cardio', 'distance', 'Running for distance', true, null),
('00000000-0000-0000-0000-000000000026', 'Rowing', 'cardio', 'distance', 'Rowing machine', true, null),
('00000000-0000-0000-0000-000000000027', 'Bike Erg', 'cardio', 'distance', 'Assault bike or similar', true, null),
('00000000-0000-0000-0000-000000000028', 'Ski Erg', 'cardio', 'distance', 'Ski ergometer', true, null),
('00000000-0000-0000-0000-000000000029', 'Burpees', 'cardio', 'reps', 'Standard burpees', true, null),
('00000000-0000-0000-0000-000000000030', 'Box Jumps', 'cardio', 'reps', 'Jump onto box', true, null),
('00000000-0000-0000-0000-000000000031', 'Double Unders', 'cardio', 'reps', 'Jump rope double unders', true, null),
('00000000-0000-0000-0000-000000000032', 'Single Unders', 'cardio', 'reps', 'Jump rope single unders', true, null),

-- Accessory/Other
('00000000-0000-0000-0000-000000000033', 'Kettlebell Swing', 'accessory', 'reps', 'Russian or American KB swing', true, null),
('00000000-0000-0000-0000-000000000034', 'Goblet Squat', 'accessory', 'reps', 'Squat holding KB or DB', true, null),
('00000000-0000-0000-0000-000000000035', 'Wall Balls', 'accessory', 'reps', 'Medicine ball to target', true, null),
('00000000-0000-0000-0000-000000000036', 'Sit-ups', 'accessory', 'reps', 'Abmat sit-ups', true, null),
('00000000-0000-0000-0000-000000000037', 'Air Squats', 'accessory', 'reps', 'Bodyweight squats', true, null),
('00000000-0000-0000-0000-000000000038', 'Lunges', 'accessory', 'reps', 'Walking or stationary lunges', true, null),
('00000000-0000-0000-0000-000000000039', 'Mountain Climbers', 'accessory', 'reps', 'Mountain climber exercise', true, null),
('00000000-0000-0000-0000-000000000040', 'Plank', 'accessory', 'time', 'Plank hold', true, null)
ON CONFLICT (id) DO NOTHING;

-- Insert famous benchmark WODs
INSERT INTO wods (id, title, description, time_cap, difficulty, tags, is_public, created_by) VALUES
('10000000-0000-0000-0000-000000000001', 'Fran', 'Classic CrossFit benchmark - 21-15-9 Thrusters and Pull-ups', 600, 'RX', ARRAY['benchmark', 'metcon', 'couplet'], true, null),
('10000000-0000-0000-0000-000000000002', 'Helen', '3 rounds: 400m Run, 21 KB Swings, 12 Pull-ups', 720, 'RX', ARRAY['benchmark', 'metcon', 'running'], true, null),
('10000000-0000-0000-0000-000000000003', 'Cindy', 'AMRAP 20: 5 Pull-ups, 10 Push-ups, 15 Air Squats', 1200, 'RX', ARRAY['benchmark', 'amrap', 'bodyweight'], true, null),
('10000000-0000-0000-0000-000000000004', 'Grace', '30 Clean & Jerks for time', 300, 'RX', ARRAY['benchmark', 'olympic', 'fortime'], true, null),
('10000000-0000-0000-0000-000000000005', 'Isabel', '30 Snatches for time', 420, 'RX', ARRAY['benchmark', 'olympic', 'fortime'], true, null)
ON CONFLICT (id) DO NOTHING;

-- Insert WOD blocks for Fran
INSERT INTO wod_blocks (id, wod_id, type, title, description, order_index) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'warmup', 'Warm-up', 'General warm-up and movement prep', 0),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'fortime', 'Fran', '21-15-9 Thrusters (95/65lb) and Pull-ups', 1),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'cooldown', 'Cool Down', 'Stretching and mobility', 2)
ON CONFLICT (id) DO NOTHING;

-- Insert exercises for Fran metcon block
INSERT INTO wod_exercises (block_id, movement_id, reps, weight, order_index) VALUES
('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000015', 21, 43, 0), -- Thrusters 95lb = ~43kg
('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000016', 21, null, 1) -- Pull-ups
ON CONFLICT DO NOTHING;

-- Insert WOD blocks for Helen
INSERT INTO wod_blocks (id, wod_id, type, title, description, rounds, order_index) VALUES
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'warmup', 'Warm-up', 'Dynamic warm-up', null, 0),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 'fortime', 'Helen', '3 rounds for time', 3, 1),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', 'cooldown', 'Cool Down', 'Recovery and stretching', null, 2)
ON CONFLICT (id) DO NOTHING;

-- Insert exercises for Helen metcon block
INSERT INTO wod_exercises (block_id, movement_id, reps, distance, weight, order_index) VALUES
('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000025', null, 400, null, 0), -- 400m Run
('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000033', 21, null, 24, 1), -- 21 KB Swings 24kg
('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000016', 12, null, null, 2) -- 12 Pull-ups
ON CONFLICT DO NOTHING;

-- Insert WOD blocks for Cindy
INSERT INTO wod_blocks (id, wod_id, type, title, description, duration, order_index) VALUES
('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000003', 'warmup', 'Warm-up', 'Movement preparation', null, 0),
('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000003', 'amrap', 'Cindy', 'AMRAP 20 minutes', 1200, 1),
('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000003', 'cooldown', 'Cool Down', 'Stretching', null, 2)
ON CONFLICT (id) DO NOTHING;

-- Insert exercises for Cindy AMRAP block
INSERT INTO wod_exercises (block_id, movement_id, reps, order_index) VALUES
('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000016', 5, 0), -- 5 Pull-ups
('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000020', 10, 1), -- 10 Push-ups
('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000037', 15, 2) -- 15 Air Squats
ON CONFLICT DO NOTHING;