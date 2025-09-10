-- Verify if block_exercises table exists and create it if needed
CREATE TABLE IF NOT EXISTS block_exercises (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    training_block_id uuid NOT NULL REFERENCES training_blocks(id) ON DELETE CASCADE,
    movement_name text NOT NULL,
    reps text,
    sets integer,
    weight text,
    percentage text,
    duration_seconds integer,
    distance_meters integer,
    rest_seconds integer DEFAULT 0,
    order_index integer DEFAULT 0,
    rx_description text,
    scaled_description text,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Now insert a simple test exercise to see if the table works
INSERT INTO block_exercises (
    training_block_id, movement_name, reps, sets, order_index,
    rx_description, scaled_description, notes
) 
SELECT 
    id, 'Back Squat', '5', 5, 1,
    '5x5 @ 75-85% 1RM', '5x5 @ moderate weight', 'Build to working weight over 5 sets'
FROM training_blocks 
WHERE block_name = 'Back Squat 5x5' 
LIMIT 1;
