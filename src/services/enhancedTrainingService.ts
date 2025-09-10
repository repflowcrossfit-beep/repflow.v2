// Enhanced Training Service for the new CrossFit structure
import { supabase } from '../lib/supabase';
import { 
  EnhancedPlan, 
  PlanWeek, 
  TrainingSession, 
  TrainingBlock, 
  BlockExercise 
} from '../types/enhancedTrainingTypes';

// Training Sessions Service - Manages complete training sessions/classes
export const trainingSessionsService = {
  
  // Create a new training session
  async createSession(planWeekId: string, sessionData: {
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
  }) {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .insert([{
          plan_week_id: planWeekId,
          ...sessionData
        }])
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error creating training session:', error);
      return { data: null, error };
    }
  },

  // Get all sessions for a plan week
  async getSessionsByWeek(planWeekId: string) {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .select(`
          *,
          training_blocks (
            *,
            block_exercises (
              *,
              movements (*)
            )
          )
        `)
        .eq('plan_week_id', planWeekId)
        .order('day_of_week');

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching training sessions:', error);
      return { data: null, error };
    }
  },

  // Update a training session
  async updateSession(sessionId: string, updates: any) {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating training session:', error);
      return { data: null, error };
    }
  },

  // Delete a training session
  async deleteSession(sessionId: string) {
    try {
      const { error } = await supabase
        .from('training_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error deleting training session:', error);
      return { error };
    }
  }
};

// Training Blocks Service - Manages individual blocks within sessions
export const trainingBlocksService = {
  
  // Create a new training block
  async createBlock(trainingSessionId: string, blockData: {
    block_type: 'warmup' | 'mobility' | 'skill' | 'strength' | 'olympic' | 'powerlifting' |
               'amrap' | 'emom' | 'fortime' | 'tabata' | 'interval' | 'metcon' | 
               'accessory' | 'conditioning' | 'cooldown' | 'stretching' | 'note';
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
  }) {
    try {
      const { data, error } = await supabase
        .from('training_blocks')
        .insert([{
          training_session_id: trainingSessionId,
          ...blockData
        }])
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error creating training block:', error);
      return { data: null, error };
    }
  },

  // Get all blocks for a training session
  async getBlocksBySession(trainingSessionId: string) {
    try {
      const { data, error } = await supabase
        .from('training_blocks')
        .select(`
          *,
          block_exercises (
            *,
            movements (*)
          )
        `)
        .eq('training_session_id', trainingSessionId)
        .order('order_index');

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching training blocks:', error);
      return { data: null, error };
    }
  },

  // Update a training block
  async updateBlock(blockId: string, updates: any) {
    try {
      const { data, error } = await supabase
        .from('training_blocks')
        .update(updates)
        .eq('id', blockId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating training block:', error);
      return { data: null, error };
    }
  },

  // Delete a training block
  async deleteBlock(blockId: string) {
    try {
      const { error } = await supabase
        .from('training_blocks')
        .delete()
        .eq('id', blockId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error deleting training block:', error);
      return { error };
    }
  }
};

// Block Exercises Service - Manages exercises within blocks
export const blockExercisesService = {
  
  // Add exercise to a block
  async addExercise(trainingBlockId: string, exerciseData: {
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
  }) {
    try {
      const { data, error } = await supabase
        .from('block_exercises')
        .insert([{
          training_block_id: trainingBlockId,
          ...exerciseData
        }])
        .select(`
          *,
          movements (*)
        `)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error adding exercise to block:', error);
      return { data: null, error };
    }
  },

  // Get all exercises for a block
  async getExercisesByBlock(trainingBlockId: string) {
    try {
      const { data, error } = await supabase
        .from('block_exercises')
        .select(`
          *,
          movements (*)
        `)
        .eq('training_block_id', trainingBlockId)
        .order('order_index');

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching block exercises:', error);
      return { data: null, error };
    }
  },

  // Update an exercise
  async updateExercise(exerciseId: string, updates: any) {
    try {
      const { data, error } = await supabase
        .from('block_exercises')
        .update(updates)
        .eq('id', exerciseId)
        .select(`
          *,
          movements (*)
        `)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error updating exercise:', error);
      return { data: null, error };
    }
  },

  // Delete an exercise
  async deleteExercise(exerciseId: string) {
    try {
      const { error } = await supabase
        .from('block_exercises')
        .delete()
        .eq('id', exerciseId);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Error deleting exercise:', error);
      return { error };
    }
  }
};

// Enhanced Plans Service - Updated to work with new structure
export const enhancedPlansService = {
  
  // Create a complete plan with sessions and blocks
  async createCompletePlan(planData: {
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
  }) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create the plan
      const { data: plan, error: planError } = await supabase
        .from('plans')
        .insert([{
          ...planData,
          created_by: user.id
        }])
        .select()
        .single();

      if (planError) throw planError;

      console.log(`✅ Plan created: ${plan.name}`);

      // Create weeks for the plan
      const weeksData = Array.from({ length: planData.weeks }, (_, i) => ({
        plan_id: plan.id,
        week_number: i + 1,
        notes: `Semana ${i + 1}`
      }));

      const { data: weeks, error: weeksError } = await supabase
        .from('plan_weeks')
        .insert(weeksData)
        .select();

      if (weeksError) throw weeksError;

      console.log(`✅ Created ${weeks.length} weeks`);

      // Create basic training sessions for each week
      const sessionsData: any[] = [];
      const workoutDays = planData.workout_days || ['monday', 'wednesday', 'friday'];
      
      weeks.forEach(week => {
        workoutDays.forEach((day, dayIndex) => {
          const dayOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].indexOf(day) + 1;
          
          sessionsData.push({
            plan_week_id: week.id,
            day_of_week: dayOfWeek,
            session_name: `Sesión ${day.charAt(0).toUpperCase() + day.slice(1)}`,
            session_description: `Entrenamiento de ${day}`,
            estimated_duration_minutes: planData.estimated_duration_minutes || 60,
            order_index: dayIndex
          });
        });
      });

      const { data: sessions, error: sessionsError } = await supabase
        .from('training_sessions')
        .insert(sessionsData)
        .select();

      if (sessionsError) throw sessionsError;

      console.log(`✅ Created ${sessions.length} training sessions`);

      // Create basic blocks for each session
      const blocksData: any[] = [];
      
      sessions.forEach(session => {
        // Warmup block
        blocksData.push({
          training_session_id: session.id,
          block_type: 'warmup',
          block_name: 'Calentamiento',
          block_description: 'Calentamiento dinámico',
          duration_minutes: 10,
          order_index: 1
        });

        // Main block (varies by training type)
        if (planData.training_type === 'strength' || planData.training_type === 'mixed') {
          blocksData.push({
            training_session_id: session.id,
            block_type: 'strength',
            block_name: 'Fuerza',
            block_description: 'Trabajo de fuerza principal',
            duration_minutes: 25,
            order_index: 2
          });
        }

        // WOD/Metcon block
        if (planData.training_type === 'metcon' || planData.training_type === 'mixed') {
          blocksData.push({
            training_session_id: session.id,
            block_type: 'amrap',
            block_name: 'WOD',
            block_description: 'Workout of the Day',
            duration_minutes: 15,
            order_index: 3
          });
        }

        // Cooldown block
        blocksData.push({
          training_session_id: session.id,
          block_type: 'cooldown',
          block_name: 'Enfriamiento',
          block_description: 'Estiramientos y relajación',
          duration_minutes: 10,
          order_index: 4
        });
      });

      const { data: blocks, error: blocksError } = await supabase
        .from('training_blocks')
        .insert(blocksData)
        .select();

      if (blocksError) throw blocksError;

      console.log(`✅ Created ${blocks.length} training blocks`);

      return {
        plan,
        weeks,
        sessions,
        blocks,
        error: null
      };

    } catch (error) {
      console.error('Error creating complete plan:', error);
      return { plan: null, weeks: null, sessions: null, blocks: null, error };
    }
  },

  // Get complete plan structure
  async getPlanStructure(planId: string) {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select(`
          *,
          plan_weeks (
            *,
            training_sessions (
              *,
              training_blocks (
                *,
                block_exercises (
                  *,
                  movements (*)
                )
              )
            )
          )
        `)
        .eq('id', planId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching plan structure:', error);
      return { data: null, error };
    }
  },

  // Test the sample plan creation function
  async createSamplePlan(planName: string = 'Plan de Prueba CrossFit') {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('create_sample_crossfit_plan', {
        plan_name: planName,
        user_id: user.id
      });

      if (error) throw error;
      return { planId: data, error: null };
    } catch (error) {
      console.error('Error creating sample plan:', error);
  }
};

// ===================================================================
// ENHANCED PLANS SERVICE - FOR NEW HIERARCHICAL UI
// ===================================================================

export const enhancedPlansUIService = {
  
  // Get all plans with their complete hierarchical structure for UI
  async getPlansWithStructure(): Promise<EnhancedPlan[]> {
    try {
      const { data: plans, error } = await supabase
        .from('plans')
        .select(`
          *,
          plan_weeks (
            *,
            training_sessions (
              *,
              training_blocks (
                *,
                block_exercises (
                  *,
                  movements (*)
                )
              )
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return plans || [];
    } catch (error) {
      console.error('Error fetching enhanced plans:', error);
      return [];
    }
  },

  // Get single plan with complete structure
  async getPlanWithStructure(planId: string): Promise<EnhancedPlan | null> {
    try {
      const { data: plan, error } = await supabase
        .from('plans')
        .select(`
          *,
          plan_weeks!inner (
            *,
            training_sessions (
              *,
              training_blocks (
                *,
                block_exercises (
                  *,
                  movements (*)
                )
              )
            )
          )
        `)
        .eq('id', planId)
        .single();

      if (error) throw error;
      return plan;
    } catch (error) {
      console.error('Error fetching plan with structure:', error);
      return null;
    }
  },

  // Get sessions for a specific week (for Plans page)
  async getSessionsForWeek(planWeekId: string): Promise<TrainingSession[]> {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .select(`
          *,
          training_blocks (
            *,
            block_exercises (
              *,
              movements (*)
            )
          )
        `)
        .eq('plan_week_id', planWeekId)
        .order('day_of_week', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching sessions for week:', error);
      return [];
    }
  },

  // Utility functions for UI
  getDayName(dayOfWeek: number): string {
    const days = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return days[dayOfWeek] || '';
  },

  getBlockTypeIcon(blockType: string): string {
    const icons = {
      warmup: '🔥',
      strength: '💪',
      metcon: '⚡',
      wod: '🏋️',
      gymnastics: '🤸',
      cooldown: '🧘',
      mobility: '🤲',
      amrap: '⚡',
      emom: '⏱️',
      fortime: '🏃',
      tabata: '💥',
      interval: '📊'
    };
    return icons[blockType as keyof typeof icons] || '📝';
  },

  getIntensityColor(intensity?: string): string {
    const colors = {
      low: 'text-green-600 bg-green-100',
      moderate: 'text-yellow-600 bg-yellow-100', 
      high: 'text-red-600 bg-red-100'
    };
    return colors[intensity as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  },

  getDifficultyColor(difficulty?: string): string {
    const colors = {
      'RX': 'text-red-600 bg-red-100',
      'Scaled': 'text-yellow-600 bg-yellow-100',
      'Beginner': 'text-green-600 bg-green-100'
    };
    return colors[difficulty as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  },

  // Calculate completion percentage for Plans list view
  getCompletionPercentage(plan: EnhancedPlan): number {
    if (!plan.plan_weeks) return 0;
    
    let totalPossibleSessions = 0;
    let actualSessions = 0;
    
    plan.plan_weeks.forEach(week => {
      totalPossibleSessions += plan.target_days || 3; // Default 3 days per week
      actualSessions += week.training_sessions?.length || 0;
    });
    
    return totalPossibleSessions > 0 ? Math.round((actualSessions / totalPossibleSessions) * 100) : 0;
  },

  // Count total sessions, blocks, exercises for plan overview
  getPlanStats(plan: EnhancedPlan): {
    totalSessions: number;
    totalBlocks: number;
    totalExercises: number;
    scheduledDays: number;
  } {
    let totalSessions = 0;
    let totalBlocks = 0;
    let totalExercises = 0;
    const scheduledDaysSet = new Set<number>();

    plan.plan_weeks?.forEach(week => {
      week.training_sessions?.forEach(session => {
        totalSessions++;
        scheduledDaysSet.add(session.day_of_week);
        
        session.training_blocks?.forEach(block => {
          totalBlocks++;
          totalExercises += block.block_exercises?.length || 0;
        });
      });
    });

    return {
      totalSessions,
      totalBlocks,
      totalExercises,
      scheduledDays: scheduledDaysSet.size
    };
  }

};
