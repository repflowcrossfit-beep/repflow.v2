// Core application types
export interface User {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  orgId?: string;
}

export interface UserPreferences {
  units: 'metric' | 'imperial';
  language: 'es' | 'en';
  material: string[];
  notifications: boolean;
  targetDays: number;
  experience: 'beginner' | 'intermediate' | 'advanced';
}

export interface WOD {
  id: string;
  title: string;
  description?: string;
  blocks: WODBlock[];
  tags?: string[];
  timeCap?: number;
  difficulty: 'RX' | 'Scaled' | 'Beginner';
  createdAt: Date;
  createdBy: string;
}

export interface WODBlock {
  id: string;
  type: 'warmup' | 'skill' | 'strength' | 'fortime' | 'amrap' | 'emom' | 'tabata' | 'interval' | 'cooldown' | 'note';
  title: string;
  description?: string;
  duration?: number; // in seconds
  rounds?: number;
  exercises?: Exercise[];
  restBetweenSets?: number;
  targetRPE?: number;
  notes?: string;
}

export interface Exercise {
  id: string;
  movement: Movement;
  reps?: number;
  sets?: number;
  weight?: number;
  percentage?: number; // % of 1RM
  distance?: number;
  duration?: number;
  rx?: string;
  scaled?: string;
}

export interface Movement {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'gymnastics' | 'olympic' | 'accessory';
  unit: 'weight' | 'reps' | 'time' | 'distance';
  description?: string;
  videoUrl?: string;
}

export interface Session {
  id: string;
  wodId?: string;
  date: Date;
  duration: number;
  rpe: number;
  notes?: string;
  blocks: BlockResult[];
  prs?: PR[];
  attachments?: string[];
}

export interface BlockResult {
  blockId: string;
  type: WODBlock['type'];
  result?: string;
  time?: number;
  rounds?: number;
  reps?: number;
  weight?: number[];
  notes?: string;
  sets?: SetResult[];
}

export interface SetResult {
  reps: number;
  weight?: number;
  rpe?: number;
  rest?: number;
}

export interface PR {
  id: string;
  movementId: string;
  movementName: string;
  type: 'weight' | 'time' | 'reps';
  value: number;
  date: Date;
  sessionId: string;
  notes?: string;
  previousPR?: number;
  improvement?: number;
}

// Core types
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
  difficulty?: 'Scaled' | 'RX' | 'Beginner';
  is_public?: boolean;
  created_by: string;
  organization_id?: string;
  
  // Training Configuration
  training_type?: 'strength' | 'metcon' | 'mixed' | 'endurance' | 'gymnastics' | 'olympic';
  focus_areas?: string[]; // ['strength', 'metcon', 'gymnastics']
  equipment_required?: string[]; // ['barbell', 'dumbbells', 'pullup']
  
  // Schedule Configuration  
  workout_days?: string[]; // ['monday', 'wednesday', 'friday']
  rest_days?: string[]; // ['sunday', 'saturday']
  
  // Progression & Goals
  progression_type?: 'linear' | 'wave' | 'block' | 'conjugate' | 'custom';
  target_goals?: string[]; // ['strength_gain', 'weight_loss', 'endurance']
  intensity_distribution?: {
    low: number;    // percentage
    medium: number; // percentage  
    high: number;   // percentage
  };
  
  // Metadata
  tags?: string[]; // ['beginner', 'strength', 'crossfit']
  estimated_duration_minutes?: number; // 60
  prerequisite_level?: 'Beginner' | 'Intermediate' | 'Advanced';
  
  // Template System
  template_id?: string;
  is_template?: boolean;
  
  // Version & Status
  version?: number;
  status?: 'draft' | 'published' | 'archived';
  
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
  material?: any;
  created_at: string;
  updated_at: string;
}

export interface PlanWeek {
  weekNumber: number;
  wods: { dayOfWeek: number; wodId: string }[];
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate: Date;
  targetValue: number;
  currentValue: number;
  unit: string;
  movementId?: string;
  isCompleted: boolean;
  createdAt: Date;
}

export interface TimerPreset {
  id: string;
  name: string;
  type: 'stopwatch' | 'countdown' | 'fortime' | 'amrap' | 'emom' | 'tabata';
  duration?: number;
  workTime?: number;
  restTime?: number;
  rounds?: number;
  interval?: number;
}

export interface TimerState {
  mode: TimerPreset['type'];
  status: 'ready' | 'running' | 'paused' | 'completed';
  timeElapsed: number;
  timeRemaining?: number;
  currentRound?: number;
  totalRounds?: number;
  laps?: number[];
  reps?: number;
}