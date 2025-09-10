-- Migration: Add active_plans table
-- This table tracks which plan a user is currently following

CREATE TABLE IF NOT EXISTS active_plans (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES plans(id) ON DELETE CASCADE,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  current_week integer DEFAULT 1,
  current_day integer DEFAULT 1,
  is_active boolean DEFAULT true,
  paused_at timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Ensure only one active plan per user
  UNIQUE(user_id, is_active) WHERE is_active = true
);

-- Add RLS policies
ALTER TABLE active_plans ENABLE ROW LEVEL SECURITY;

-- Users can only see their own active plans
CREATE POLICY "Users can view their own active plans" ON active_plans
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own active plans
CREATE POLICY "Users can insert their own active plans" ON active_plans
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own active plans
CREATE POLICY "Users can update their own active plans" ON active_plans
  FOR UPDATE USING (auth.uid() = user_id);

-- Users can delete their own active plans
CREATE POLICY "Users can delete their own active plans" ON active_plans
  FOR DELETE USING (auth.uid() = user_id);

-- Add indexes for better performance
CREATE INDEX idx_active_plans_user_id ON active_plans(user_id);
CREATE INDEX idx_active_plans_plan_id ON active_plans(plan_id);
CREATE INDEX idx_active_plans_active ON active_plans(is_active) WHERE is_active = true;
