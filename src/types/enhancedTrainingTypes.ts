import { Plan, Movement } from './index';

// Enhanced types for hierarchical training structure
export interface TrainingSession {
  id: string;
  plan_week_id: string;
  day_of_week: number; // 1-7 (Monday-Sunday)
  session_name: string;
  session_description?: string;
  scheduled_date?: string; // Fecha programada para la sesión
  estimated_duration_minutes: number;
  difficulty_override?: 'RX' | 'Scaled' | 'Beginner';
  warm_up_notes?: string;
  cool_down_notes?: string;
  coach_notes?: string;
  equipment_override?: string[];
  order_index: number;
  is_rest_day: boolean;
  created_at: string;
  updated_at: string;
  
  // Related data
  training_blocks?: TrainingBlock[];
  plan_weeks?: {
    week_name: string;
    training_plans: {
      plan_name: string;
    };
  };
}

export interface TrainingBlock {
  id: string;
  training_session_id: string;
  block_type: 'warmup' | 'strength' | 'metcon' | 'wod' | 'gymnastics' | 'cooldown' | 'mobility';
  block_name: string;
  block_description?: string;
  duration_minutes?: number;
  rest_between_exercises: number;
  rounds: number;
  time_cap_minutes?: number;
  scoring_type?: 'time' | 'reps' | 'weight' | 'distance' | 'calories';
  equipment_required: string[];
  intensity_level?: 'low' | 'moderate' | 'high';
  order_index: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  
  // Related data
  block_exercises?: BlockExercise[];
}

export interface BlockExercise {
  id: string;
  training_block_id: string;
  movement_id?: string;
  exercise_name: string;
  movement_name?: string; // Agregado para mostrar el nombre del movimiento
  reps?: number;
  weight_kg?: number;
  distance_meters?: number;
  duration_seconds?: number;
  calories?: number;
  percentage_1rm?: number;
  rpe?: number; // 1-10 Rate of Perceived Exertion
  tempo?: string; // e.g., "3-1-1-0"
  rest_seconds: number;
  order_index: number;
  notes?: string;
  scaling_options: ScalingOption[];
  created_at: string;
  updated_at: string;
  
  // Related data
  movement?: Movement;
}

export interface ScalingOption {
  level: 'RX' | 'Scaled' | 'Beginner';
  description: string;
  reps?: number;
  weight_kg?: number;
  distance_meters?: number;
  duration_seconds?: number;
  substitution?: string;
}

export interface PlanWeek {
  id: string;
  plan_id: string;
  week_number: number;
  week_description?: string;
  focus_area?: string;
  intensity_level?: 'deload' | 'build' | 'peak' | 'recovery';
  notes?: string;
  created_at: string;
  updated_at: string;
  
  // Related data
  training_sessions?: TrainingSession[];
}

// Enhanced Plan interface with new hierarchical structure
export interface EnhancedPlan extends Plan {
  plan_weeks?: PlanWeek[];
}

// Helper types for UI components
export interface SessionCardProps {
  session: TrainingSession;
  onEdit?: (session: TrainingSession) => void;
  onDelete?: (sessionId: string) => void;
  onStart?: (session: TrainingSession) => void;
  compact?: boolean;
}

export interface BlockCardProps {
  block: TrainingBlock;
  onEdit?: (block: TrainingBlock) => void;
  onDelete?: (blockId: string) => void;
  expanded?: boolean;
  onToggleExpanded?: () => void;
}

export interface ExerciseItemProps {
  exercise: BlockExercise;
  onEdit?: (exercise: BlockExercise) => void;
  onDelete?: (exerciseId: string) => void;
  showScaling?: boolean;
  selectedScaling?: 'RX' | 'Scaled' | 'Beginner';
}

// Builder interface for creating new sessions/blocks
export interface SessionBuilder {
  dayOfWeek: number;
  sessionName: string;
  description?: string;
  estimatedDuration: number;
  blocks: BlockBuilder[];
}

export interface BlockBuilder {
  blockType: TrainingBlock['block_type'];
  blockName: string;
  description?: string;
  durationMinutes?: number;
  rounds: number;
  exercises: ExerciseBuilder[];
}

export interface ExerciseBuilder {
  movementId?: string;
  exerciseName: string;
  reps?: number;
  weight?: number;
  distance?: number;
  duration?: number;
  scalingOptions: ScalingOption[];
}

// UI State types
export interface PlansViewState {
  selectedPlan: EnhancedPlan | null;
  selectedWeek: PlanWeek | null;
  selectedSession: TrainingSession | null;
  viewMode: 'list' | 'week' | 'session' | 'block';
  showCreateModal: boolean;
  showSessionBuilder: boolean;
  expandedBlocks: Set<string>;
}
