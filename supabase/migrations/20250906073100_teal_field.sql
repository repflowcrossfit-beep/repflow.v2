/*
  # Complete CrossFit Planner Database Schema

  1. Core Tables
    - `movements` - Exercise catalog (Back Squat, Pull-ups, etc.)
    - `wods` - Workout definitions
    - `wod_blocks` - Individual blocks within WODs (warmup, strength, metcon, etc.)
    - `wod_exercises` - Exercises within blocks
    - `plans` - Training plans
    - `plan_weeks` - Weekly structure within plans
    - `plan_wods` - WODs assigned to specific days in plans

  2. Session & Performance Tables
    - `sessions` - Training session records
    - `session_blocks` - Results for each block in a session
    - `session_sets` - Individual set results for strength blocks
    - `personal_records` - PR tracking
    - `body_metrics` - Weight, body composition tracking

  3. User Features
    - `goals` - User-defined fitness goals
    - `timer_presets` - Saved timer configurations
    - `week_schedules` - User's weekly WOD assignments

  4. Security
    - Enable RLS on all tables
    - Policies for user data access
    - Organization-based access where applicable
*/

-- Movements catalog (exercises)
CREATE TABLE IF NOT EXISTS movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('strength', 'cardio', 'gymnastics', 'olympic', 'accessory')),
  unit text NOT NULL CHECK (unit IN ('weight', 'reps', 'time', 'distance')),
  description text,
  video_url text,
  is_public boolean DEFAULT true,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- WODs (Workout of the Day)
CREATE TABLE IF NOT EXISTS wods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  time_cap integer, -- in seconds
  difficulty text DEFAULT 'Scaled' CHECK (difficulty IN ('RX', 'Scaled', 'Beginner')),
  tags text[] DEFAULT '{}',
  is_public boolean DEFAULT false,
  created_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id uuid REFERENCES organizations(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- WOD Blocks (warmup, strength, metcon, etc.)
CREATE TABLE IF NOT EXISTS wod_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wod_id uuid NOT NULL REFERENCES wods(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('warmup', 'skill', 'strength', 'fortime', 'amrap', 'emom', 'tabata', 'interval', 'cooldown', 'note')),
  title text NOT NULL,
  description text,
  duration integer, -- in seconds
  rounds integer,
  rest_between_sets integer, -- in seconds
  target_rpe integer CHECK (target_rpe >= 1 AND target_rpe <= 10),
  notes text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Exercises within WOD blocks
CREATE TABLE IF NOT EXISTS wod_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  block_id uuid NOT NULL REFERENCES wod_blocks(id) ON DELETE CASCADE,
  movement_id uuid NOT NULL REFERENCES movements(id) ON DELETE CASCADE,
  reps integer,
  sets integer,
  weight numeric,
  percentage numeric, -- % of 1RM
  distance integer, -- in meters
  duration integer, -- in seconds
  rx_description text,
  scaled_description text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Training Plans
CREATE TABLE IF NOT EXISTS plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  weeks integer NOT NULL DEFAULT 4,
  target_days integer NOT NULL DEFAULT 4 CHECK (target_days >= 1 AND target_days <= 7),
  difficulty text DEFAULT 'Scaled' CHECK (difficulty IN ('RX', 'Scaled', 'Beginner')),
  is_public boolean DEFAULT false,
  created_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id uuid REFERENCES organizations(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Plan weeks structure
CREATE TABLE IF NOT EXISTS plan_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  week_number integer NOT NULL CHECK (week_number >= 1),
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(plan_id, week_number)
);

-- WODs assigned to specific days in plans
CREATE TABLE IF NOT EXISTS plan_wods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  wod_id uuid NOT NULL REFERENCES wods(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7), -- 1=Monday, 7=Sunday
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(plan_week_id, day_of_week)
);

-- User's weekly WOD schedule
CREATE TABLE IF NOT EXISTS week_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  wod_id uuid NOT NULL REFERENCES wods(id) ON DELETE CASCADE,
  source text DEFAULT 'manual' CHECK (source IN ('manual', 'plan', 'coach')),
  plan_id uuid REFERENCES plans(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Training sessions (completed workouts)
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  wod_id uuid REFERENCES wods(id) ON DELETE SET NULL,
  date timestamptz NOT NULL DEFAULT now(),
  duration integer NOT NULL, -- in seconds
  rpe integer CHECK (rpe >= 1 AND rpe <= 10),
  notes text,
  attachments text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Session block results
CREATE TABLE IF NOT EXISTS session_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  block_id uuid REFERENCES wod_blocks(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('warmup', 'skill', 'strength', 'fortime', 'amrap', 'emom', 'tabata', 'interval', 'cooldown', 'note')),
  result text, -- free text result
  time_seconds integer, -- completion time
  rounds integer,
  reps integer,
  notes text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Individual set results for strength blocks
CREATE TABLE IF NOT EXISTS session_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_block_id uuid NOT NULL REFERENCES session_blocks(id) ON DELETE CASCADE,
  movement_id uuid NOT NULL REFERENCES movements(id) ON DELETE CASCADE,
  set_number integer NOT NULL,
  reps integer NOT NULL,
  weight numeric,
  rpe integer CHECK (rpe >= 1 AND rpe <= 10),
  rest_seconds integer,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Personal Records
CREATE TABLE IF NOT EXISTS personal_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  movement_id uuid NOT NULL REFERENCES movements(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('weight', 'time', 'reps')),
  value numeric NOT NULL,
  date timestamptz NOT NULL DEFAULT now(),
  session_id uuid REFERENCES sessions(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Body metrics tracking
CREATE TABLE IF NOT EXISTS body_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  weight numeric,
  body_fat_percentage numeric,
  muscle_mass numeric,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- User goals
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  target_date date,
  target_value numeric NOT NULL,
  current_value numeric DEFAULT 0,
  unit text NOT NULL,
  movement_id uuid REFERENCES movements(id) ON DELETE SET NULL,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Timer presets
CREATE TABLE IF NOT EXISTS timer_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('stopwatch', 'countdown', 'fortime', 'amrap', 'emom', 'tabata')),
  duration integer, -- in seconds
  work_time integer, -- for tabata
  rest_time integer, -- for tabata
  rounds integer,
  interval_seconds integer, -- for emom
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_movements_category ON movements(category);
CREATE INDEX IF NOT EXISTS idx_movements_name ON movements(name);
CREATE INDEX IF NOT EXISTS idx_wods_created_by ON wods(created_by);
CREATE INDEX IF NOT EXISTS idx_wods_organization ON wods(organization_id);
CREATE INDEX IF NOT EXISTS idx_wods_public ON wods(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_wod_blocks_wod_id ON wod_blocks(wod_id);
CREATE INDEX IF NOT EXISTS idx_wod_blocks_type ON wod_blocks(type);
CREATE INDEX IF NOT EXISTS idx_wod_exercises_block_id ON wod_exercises(block_id);
CREATE INDEX IF NOT EXISTS idx_wod_exercises_movement_id ON wod_exercises(movement_id);
CREATE INDEX IF NOT EXISTS idx_plans_created_by ON plans(created_by);
CREATE INDEX IF NOT EXISTS idx_plans_organization ON plans(organization_id);
CREATE INDEX IF NOT EXISTS idx_plan_weeks_plan_id ON plan_weeks(plan_id);
CREATE INDEX IF NOT EXISTS idx_plan_wods_week_id ON plan_wods(plan_week_id);
CREATE INDEX IF NOT EXISTS idx_week_schedules_user_date ON week_schedules(user_id, date);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date);
CREATE INDEX IF NOT EXISTS idx_session_blocks_session_id ON session_blocks(session_id);
CREATE INDEX IF NOT EXISTS idx_session_sets_block_id ON session_sets(session_block_id);
CREATE INDEX IF NOT EXISTS idx_prs_user_movement ON personal_records(user_id, movement_id);
CREATE INDEX IF NOT EXISTS idx_prs_date ON personal_records(date);
CREATE INDEX IF NOT EXISTS idx_body_metrics_user_date ON body_metrics(user_id, date);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_timer_presets_user_id ON timer_presets(user_id);

-- Enable Row Level Security
ALTER TABLE movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE wods ENABLE ROW LEVEL SECURITY;
ALTER TABLE wod_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE wod_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_wods ENABLE ROW LEVEL SECURITY;
ALTER TABLE week_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE body_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE timer_presets ENABLE ROW LEVEL SECURITY;

-- RLS Policies for movements
CREATE POLICY "Public movements are viewable by everyone"
  ON movements FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view their own movements"
  ON movements FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Users can create movements"
  ON movements FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update their own movements"
  ON movements FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- RLS Policies for WODs
CREATE POLICY "Public WODs are viewable by everyone"
  ON wods FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view their own WODs"
  ON wods FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Organization members can view org WODs"
  ON wods FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create WODs"
  ON wods FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update their own WODs"
  ON wods FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- RLS Policies for WOD blocks (inherit from WOD permissions)
CREATE POLICY "Users can view WOD blocks they have access to"
  ON wod_blocks FOR SELECT
  TO authenticated
  USING (
    wod_id IN (
      SELECT id FROM wods 
      WHERE created_by = auth.uid() 
         OR is_public = true 
         OR organization_id IN (
           SELECT organization_id 
           FROM organization_members 
           WHERE user_id = auth.uid()
         )
    )
  );

CREATE POLICY "Users can manage blocks in their WODs"
  ON wod_blocks FOR ALL
  TO authenticated
  USING (
    wod_id IN (SELECT id FROM wods WHERE created_by = auth.uid())
  );

-- RLS Policies for WOD exercises (inherit from block permissions)
CREATE POLICY "Users can view WOD exercises they have access to"
  ON wod_exercises FOR SELECT
  TO authenticated
  USING (
    block_id IN (
      SELECT wb.id FROM wod_blocks wb
      JOIN wods w ON wb.wod_id = w.id
      WHERE w.created_by = auth.uid() 
         OR w.is_public = true 
         OR w.organization_id IN (
           SELECT organization_id 
           FROM organization_members 
           WHERE user_id = auth.uid()
         )
    )
  );

CREATE POLICY "Users can manage exercises in their WOD blocks"
  ON wod_exercises FOR ALL
  TO authenticated
  USING (
    block_id IN (
      SELECT wb.id FROM wod_blocks wb
      JOIN wods w ON wb.wod_id = w.id
      WHERE w.created_by = auth.uid()
    )
  );

-- RLS Policies for plans
CREATE POLICY "Public plans are viewable by everyone"
  ON plans FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can view their own plans"
  ON plans FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Organization members can view org plans"
  ON plans FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM organization_members 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create plans"
  ON plans FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update their own plans"
  ON plans FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- RLS Policies for plan weeks (inherit from plan permissions)
CREATE POLICY "Users can view plan weeks they have access to"
  ON plan_weeks FOR SELECT
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans 
      WHERE created_by = auth.uid() 
         OR is_public = true 
         OR organization_id IN (
           SELECT organization_id 
           FROM organization_members 
           WHERE user_id = auth.uid()
         )
    )
  );

CREATE POLICY "Users can manage weeks in their plans"
  ON plan_weeks FOR ALL
  TO authenticated
  USING (
    plan_id IN (SELECT id FROM plans WHERE created_by = auth.uid())
  );

-- RLS Policies for plan WODs (inherit from plan week permissions)
CREATE POLICY "Users can view plan WODs they have access to"
  ON plan_wods FOR SELECT
  TO authenticated
  USING (
    plan_week_id IN (
      SELECT pw.id FROM plan_weeks pw
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid() 
         OR p.is_public = true 
         OR p.organization_id IN (
           SELECT organization_id 
           FROM organization_members 
           WHERE user_id = auth.uid()
         )
    )
  );

CREATE POLICY "Users can manage WODs in their plan weeks"
  ON plan_wods FOR ALL
  TO authenticated
  USING (
    plan_week_id IN (
      SELECT pw.id FROM plan_weeks pw
      JOIN plans p ON pw.plan_id = p.id
      WHERE p.created_by = auth.uid()
    )
  );

-- RLS Policies for user-specific data (week schedules, sessions, PRs, etc.)
CREATE POLICY "Users can manage their own week schedules"
  ON week_schedules FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own sessions"
  ON sessions FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own session blocks"
  ON session_blocks FOR ALL
  TO authenticated
  USING (
    session_id IN (SELECT id FROM sessions WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can manage their own session sets"
  ON session_sets FOR ALL
  TO authenticated
  USING (
    session_block_id IN (
      SELECT sb.id FROM session_blocks sb
      JOIN sessions s ON sb.session_id = s.id
      WHERE s.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their own PRs"
  ON personal_records FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own body metrics"
  ON body_metrics FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own goals"
  ON goals FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own timer presets"
  ON timer_presets FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Update triggers for timestamps
CREATE TRIGGER update_wods_updated_at
  BEFORE UPDATE ON wods
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_plans_updated_at
  BEFORE UPDATE ON plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movements_updated_at
  BEFORE UPDATE ON movements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();