// Supabase Database Types - Based on actual schema

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  name: string;
  description?: string;
  weeks: number;
  target_days: number;
  difficulty?: 'Scaled' | 'RX' | 'RX+';
  is_public?: boolean;
  created_by: string;
  organization_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  target_date?: string;
  target_value: number;
  current_value?: number;
  unit: string;
  movement_id?: string;
  is_completed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Movement {
  id: string;
  name: string;
  category: string;
  unit: string;
  description?: string;
  video_url?: string;
  is_public?: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface MovementDetailed {
  id: string;
  name: string;
  category: string;
  unit: string;
  description: string;
  instructions?: string[];
  tips?: string[];
  common_mistakes?: string[];
  video_url?: string;
  image_url?: string;
  equipment?: string[];
  muscles?: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  variations?: string[];
  is_public?: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface WOD {
  id: string;
  title: string;
  description?: string;
  difficulty?: string;
  time_cap?: number;
  tags?: string[];
  is_public?: boolean;
  created_by: string;
  organization_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  wod_id?: string;
  date: string;
  duration: number;
  rpe?: number;
  notes?: string;
  attachments?: string[];
  created_at: string;
}

export interface SessionBlock {
  id: string;
  session_id: string;
  type: string;
  notes?: string;
  result?: string;
  order_index: number;
  reps?: number;
  rounds?: number;
  time_seconds?: number;
  block_id?: string;
  created_at: string;
}

export interface SessionSet {
  id: string;
  session_block_id: string;
  movement_id: string;
  set_number: number;
  reps: number;
  weight?: number;
  rpe?: number;
  rest_seconds?: number;
  notes?: string;
  created_at: string;
}

export interface PersonalRecord {
  id: string;
  user_id: string;
  movement_id: string;
  type: string;
  value: number;
  date: string;
  session_id?: string;
  notes?: string;
  created_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  language?: string;
  units?: string;
  experience?: string;
  target_days?: number;
  notifications?: boolean;
  material?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role?: 'athlete' | 'coach' | 'admin';
  joined_at: string;
  created_at: string;
}

export interface PlanWeek {
  id: string;
  plan_id: string;
  week_number: number;
  notes?: string;
  created_at: string;
}

export interface PlanWod {
  id: string;
  plan_week_id: string;
  wod_id: string;
  day_of_week: number;
  notes?: string;
  created_at: string;
}

export interface WodBlock {
  id: string;
  wod_id: string;
  title: string;
  type: string;
  description?: string;
  order_index: number;
  rounds?: number;
  duration?: number;
  rest_between_sets?: number;
  target_rpe?: number;
  notes?: string;
  created_at: string;
}

export interface WodExercise {
  id: string;
  block_id: string;
  movement_id: string;
  order_index: number;
  sets?: number;
  reps?: number;
  weight?: number;
  distance?: number;
  duration?: number;
  percentage?: number;
  rx_description?: string;
  scaled_description?: string;
  created_at: string;
}

export interface TimerPreset {
  id: string;
  user_id: string;
  name: string;
  type: string;
  duration?: number;
  work_time?: number;
  rest_time?: number;
  rounds?: number;
  interval_seconds?: number;
  created_at: string;
}

export interface WeekSchedule {
  id: string;
  user_id: string;
  date: string;
  wod_id: string;
  plan_id?: string;
  source?: string;
  notes?: string;
  created_at: string;
}

export interface BodyMetrics {
  id: string;
  user_id: string;
  date: string;
  weight?: number;
  body_fat_percentage?: number;
  muscle_mass?: number;
  notes?: string;
  created_at: string;
}

// Transform functions for compatibility with existing frontend types
export const transformPlanFromDB = (dbPlan: Plan): any => ({
  id: dbPlan.id,
  user_id: dbPlan.created_by,
  title: dbPlan.name,
  description: dbPlan.description,
  duration_weeks: dbPlan.weeks,
  workout_days: [], // This would need to be calculated from plan_wods
  is_active: false, // This could be derived from user preferences
  created_at: dbPlan.created_at,
  updated_at: dbPlan.updated_at
});

export const transformPlanToDB = (frontendPlan: any): Partial<Plan> => ({
  name: frontendPlan.title || frontendPlan.name,
  description: frontendPlan.description,
  weeks: frontendPlan.duration_weeks || frontendPlan.weeks || 4,
  target_days: frontendPlan.workout_days?.length || frontendPlan.target_days || 4,
  difficulty: frontendPlan.difficulty || 'Scaled',
  is_public: frontendPlan.is_public || false,
  created_by: frontendPlan.user_id || frontendPlan.created_by
});
