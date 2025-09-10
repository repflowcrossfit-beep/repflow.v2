// Enhanced Types for the new CrossFit Training Structure

// Base types from Supabase
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at?: string;
}

// Enhanced Plan type with new fields
export interface EnhancedPlan extends BaseEntity {
  name: string;
  description?: string;
  weeks: number;
  target_days: number;
  difficulty: 'RX' | 'Scaled' | 'Beginner';
  is_public: boolean;
  created_by: string;
  organization_id?: string;
  
  // New enhanced fields
  training_type: 'strength' | 'metcon' | 'mixed' | 'endurance' | 'gymnastics' | 'olympic';
  focus_areas: string[]; // ['strength', 'cardio', 'gymnastics']
  equipment_required: string[]; // ['barbell', 'dumbbells', 'pullup_bar']
  workout_days: string[]; // ['monday', 'wednesday', 'friday']
  rest_days: string[]; // ['tuesday', 'thursday', 'saturday', 'sunday']
  progression_type: 'linear' | 'wave' | 'block' | 'undulating';
  target_goals: string[]; // ['strength', 'conditioning', 'weight_loss']
  intensity_distribution: {
    low: number;
    moderate: number;
    high: number;
  };
  tags: string[];
  estimated_duration_minutes: number;
  prerequisite_level: 'beginner' | 'intermediate' | 'advanced';
  coach_notes?: string;
  is_active: boolean;
}

// Training Session (complete class/workout session)
export interface TrainingSession extends BaseEntity {
  plan_week_id: string;
  day_of_week: number; // 1=Monday, 7=Sunday
  session_name: string; // "Sesión Lunes", "Upper Body Focus"
  session_description?: string;
  estimated_duration_minutes: number;
  difficulty_override?: 'RX' | 'Scaled' | 'Beginner';
  warm_up_notes?: string;
  cool_down_notes?: string;
  coach_notes?: string;
  equipment_override?: string[];
  order_index: number;
  is_rest_day: boolean;
  
  // Relations
  training_blocks?: TrainingBlock[];
}

// Training Block (individual block within a session)
export interface TrainingBlock extends BaseEntity {
  training_session_id: string;
  
  // Block Type & Identity
  block_type: 'warmup' | 'mobility' | 'skill' | 'strength' | 'olympic' | 'powerlifting' |
              'amrap' | 'emom' | 'fortime' | 'tabata' | 'interval' | 'metcon' | 
              'accessory' | 'conditioning' | 'cooldown' | 'stretching' | 'note';
  block_name: string; // "Back Squat 5x5", "AMRAP 12'", "Warm-up"
  block_description?: string;
  
  // Timing & Structure
  duration_minutes?: number;
  rounds?: number;
  work_seconds?: number;
  rest_seconds?: number;
  rest_between_rounds_seconds?: number;
  
  // Intensity & Targets
  target_rpe?: number; // 1-10 Rate of Perceived Exertion
  target_percentage?: number; // % of 1RM
  target_heart_rate_zone?: 'zone1' | 'zone2' | 'zone3' | 'zone4' | 'zone5';
  
  // Execution Notes
  instructions?: string;
  scaling_notes?: string;
  coach_notes?: string;
  timer_type?: 'stopwatch' | 'countdown' | 'emom' | 'tabata' | 'interval';
  
  // Organization
  order_index: number;
  is_optional: boolean;
  
  // Relations
  block_exercises?: BlockExercise[];
}

// Block Exercise (specific exercise within a block)
export interface BlockExercise extends BaseEntity {
  training_block_id: string;
  movement_id: string;
  
  // Exercise Parameters
  reps?: number;
  sets?: number;
  weight_kg?: number;
  weight_percentage?: number; // % of 1RM
  distance_meters?: number;
  duration_seconds?: number;
  calories?: number;
  
  // Scaling Options
  rx_description?: string;
  scaled_description?: string;
  beginner_description?: string;
  
  // Execution Notes
  tempo?: string; // "3-1-1-0" for eccentric-pause-concentric-pause
  notes?: string;
  
  // Organization
  order_index: number;
  is_superset: boolean;
  superset_group?: number;
  
  // Relations
  movement?: Movement;
}

// Movement (exercise catalog)
export interface Movement extends BaseEntity {
  name: string;
  category: 'strength' | 'cardio' | 'gymnastics' | 'olympic' | 'accessory';
  unit: 'weight' | 'reps' | 'time' | 'distance';
  description?: string;
  video_url?: string;
  is_public: boolean;
  created_by?: string;
}

// Plan Week (existing, for reference)
export interface PlanWeek extends BaseEntity {
  plan_id: string;
  week_number: number;
  notes?: string;
  
  // Relations
  training_sessions?: TrainingSession[];
}

// Complete Plan Structure (for full plan display)
export interface CompletePlanStructure extends EnhancedPlan {
  plan_weeks: (PlanWeek & {
    training_sessions: (TrainingSession & {
      training_blocks: (TrainingBlock & {
        block_exercises: (BlockExercise & {
          movement: Movement;
        })[];
      })[];
    })[];
  })[];
}

// Input types for creating/updating
export interface CreatePlanInput {
  name: string;
  description?: string;
  weeks: number;
  target_days: number;
  training_type?: 'strength' | 'metcon' | 'mixed' | 'endurance' | 'gymnastics' | 'olympic';
  focus_areas?: string[];
  equipment_required?: string[];
  workout_days?: string[];
  rest_days?: string[];
  progression_type?: 'linear' | 'wave' | 'block' | 'undulating';
  target_goals?: string[];
  intensity_distribution?: { low: number; moderate: number; high: number };
  tags?: string[];
  estimated_duration_minutes?: number;
  prerequisite_level?: 'beginner' | 'intermediate' | 'advanced';
  coach_notes?: string;
  difficulty?: 'RX' | 'Scaled' | 'Beginner';
}

export interface CreateTrainingSessionInput {
  day_of_week: number;
  session_name: string;
  session_description?: string;
  estimated_duration_minutes?: number;
  difficulty_override?: 'RX' | 'Scaled' | 'Beginner';
  warm_up_notes?: string;
  cool_down_notes?: string;
  coach_notes?: string;
  equipment_override?: string[];
  order_index?: number;
  is_rest_day?: boolean;
}

export interface CreateTrainingBlockInput {
  block_type: TrainingBlock['block_type'];
  block_name: string;
  block_description?: string;
  duration_minutes?: number;
  rounds?: number;
  work_seconds?: number;
  rest_seconds?: number;
  rest_between_rounds_seconds?: number;
  target_rpe?: number;
  target_percentage?: number;
  target_heart_rate_zone?: 'zone1' | 'zone2' | 'zone3' | 'zone4' | 'zone5';
  instructions?: string;
  scaling_notes?: string;
  coach_notes?: string;
  timer_type?: 'stopwatch' | 'countdown' | 'emom' | 'tabata' | 'interval';
  order_index?: number;
  is_optional?: boolean;
}

export interface CreateBlockExerciseInput {
  movement_id: string;
  reps?: number;
  sets?: number;
  weight_kg?: number;
  weight_percentage?: number;
  distance_meters?: number;
  duration_seconds?: number;
  calories?: number;
  rx_description?: string;
  scaled_description?: string;
  beginner_description?: string;
  tempo?: string;
  notes?: string;
  order_index?: number;
  is_superset?: boolean;
  superset_group?: number;
}

// Update types (partial versions)
export type UpdateTrainingSessionInput = Partial<CreateTrainingSessionInput>;
export type UpdateTrainingBlockInput = Partial<CreateTrainingBlockInput>;
export type UpdateBlockExerciseInput = Partial<CreateBlockExerciseInput>;

// Utility types
export interface DayOfWeekMapping {
  1: 'monday';
  2: 'tuesday';
  3: 'wednesday';
  4: 'thursday';
  5: 'friday';
  6: 'saturday';
  7: 'sunday';
}

export const dayOfWeekMap: DayOfWeekMapping = {
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
  7: 'sunday'
};

export const weekDayNames = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo'
};

// Block type display names
export const blockTypeNames = {
  warmup: 'Calentamiento',
  mobility: 'Movilidad',
  skill: 'Habilidades',
  strength: 'Fuerza',
  olympic: 'Olímpico',
  powerlifting: 'Powerlifting',
  amrap: 'AMRAP',
  emom: 'EMOM',
  fortime: 'For Time',
  tabata: 'Tabata',
  interval: 'Intervalos',
  metcon: 'MetCon',
  accessory: 'Accesorios',
  conditioning: 'Acondicionamiento',
  cooldown: 'Enfriamiento',
  stretching: 'Estiramientos',
  note: 'Nota'
};

// Training type display names
export const trainingTypeNames = {
  strength: 'Fuerza',
  metcon: 'MetCon',
  mixed: 'Mixto',
  endurance: 'Resistencia',
  gymnastics: 'Gimnasia',
  olympic: 'Olímpico'
};

// Legacy types for backward compatibility (can be phased out)
export interface WOD extends BaseEntity {
  title: string;
  description?: string;
  time_cap?: number;
  difficulty: 'RX' | 'Scaled' | 'Beginner';
  tags: string[];
  is_public: boolean;
  created_by: string;
  organization_id?: string;
}

export interface Session extends BaseEntity {
  user_id: string;
  wod_id?: string;
  date: string;
  duration: number; // in seconds
  rpe?: number;
  notes?: string;
  attachments: string[];
}

export interface PR extends BaseEntity {
  user_id: string;
  movement_id: string;
  type: 'weight' | 'time' | 'reps';
  value: number;
  date: string;
  session_id?: string;
  notes?: string;
}

export interface Goal extends BaseEntity {
  user_id: string;
  title: string;
  description?: string;
  target_date?: string;
  target_value: number;
  current_value: number;
  unit: string;
  movement_id?: string;
  is_completed: boolean;
}

export interface User extends BaseEntity {
  name: string;
  email: string;
  preferences: UserPreferences;
}

export interface UserPreferences extends BaseEntity {
  user_id: string;
  units: 'metric' | 'imperial';
  language: 'es' | 'en';
  material: string[];
  notifications: boolean;
  target_days: number;
  experience: 'beginner' | 'intermediate' | 'advanced';
}

export interface TimerPreset extends BaseEntity {
  user_id: string;
  name: string;
  type: 'stopwatch' | 'countdown' | 'fortime' | 'amrap' | 'emom' | 'tabata';
  duration?: number;
  work_time?: number;
  rest_time?: number;
  rounds?: number;
  interval_seconds?: number;
}

// Plan types (legacy, keeping for compatibility)
export interface Plan extends BaseEntity {
  user_id: string;
  title: string;
  description?: string;
  duration_weeks: number;
  targetDays: number;
  difficulty: 'RX' | 'Scaled' | 'Beginner';
  is_active: boolean;
  weeks_data?: WeekData[];
}

export interface WeekData {
  weekNumber: number;
  wods: WOD[];
}
