import { supabase } from '../lib/supabase';
import { 
  EnhancedPlan, 
  PlanWeek, 
  TrainingSession, 
  TrainingBlock, 
  BlockExercise 
} from '../types/enhancedTrainingTypes';

// Función auxiliar para obtener nombres de movimientos
async function getMovementNames(movementIds: number[]): Promise<Record<number, string>> {
  if (movementIds.length === 0) return {};
  
  const { data, error } = await supabase
    .from('movements_detailed')
    .select('id, name')
    .in('id', movementIds);
    
  if (error) {
    console.error('Error loading movement names:', error);
    return {};
  }
  
  const nameMap: Record<number, string> = {};
  data?.forEach(movement => {
    nameMap[movement.id] = movement.name;
  });
  
  return nameMap;
}

// ===================================================================
// ENHANCED PLANS SERVICE - FOR NEW HIERARCHICAL UI
// ===================================================================

export const enhancedPlansUIService = {
  
  // Get all plans with their complete hierarchical structure for UI
  async getPlansWithStructure(): Promise<EnhancedPlan[]> {
    try {
      // Cargar planes básicos
      const { data: plans, error } = await supabase
        .from('plans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching plans:', error);
        return [];
      }

      if (!plans) {
        return [];
      }

      // Para cada plan, cargar sus semanas
      const enhancedPlans: EnhancedPlan[] = await Promise.all(
        plans.map(async (plan) => {
          try {
            // Cargar semanas del plan
            const { data: weeks, error: weeksError } = await supabase
              .from('plan_weeks')
              .select('*')
              .eq('plan_id', plan.id)
              .order('week_number');

            if (weeksError) {
              console.warn('Error loading weeks for plan', plan.id, ':', weeksError);
            }

            // Para cada semana, cargar sus sesiones de entrenamiento
            const weeksWithSessions = await Promise.all(
              (weeks || []).map(async (week) => {
                try {
                  const sessions = await this.getSessionsForWeek(week.id);
                  return {
                    ...week,
                    training_sessions: sessions
                  };
                } catch (sessionError) {
                  console.warn('Error loading sessions for week', week.id, ':', sessionError);
                  return {
                    ...week,
                    training_sessions: []
                  };
                }
              })
            );

            return {
              ...plan,
              plan_weeks: weeksWithSessions
            };
          } catch (weekError) {
            console.warn('Error processing plan', plan.id, ':', weekError);
            return {
              ...plan,
              plan_weeks: []
            };
          }
        })
      );

      return enhancedPlans;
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
                training_block_exercises (
                  *,
                  movements_detailed (
                    id,
                    name,
                    description,
                    category,
                    equipment_required,
                    target_muscle_groups
                  )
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
      console.log('🔍 DEBUG: Getting sessions for week ID:', planWeekId);
      
      const { data, error } = await supabase
        .from('training_sessions')
        .select(`
          *,
          training_blocks (
            *,
            training_block_exercises (*)
          )
        `)
        .eq('plan_week_id', planWeekId)
        .order('day_of_week', { ascending: true });

      console.log('🔍 DEBUG: Raw sessions data:', data);
      console.log('🔍 DEBUG: Sessions query error:', error);

      if (error) throw error;
      
      // Recopilar todos los movement_ids para obtener los nombres
      const allMovementIds: number[] = [];
      data?.forEach(session => {
        session.training_blocks?.forEach((block: any) => {
          block.training_block_exercises?.forEach((exercise: any) => {
            if (exercise.movement_id && !allMovementIds.includes(exercise.movement_id)) {
              allMovementIds.push(exercise.movement_id);
            }
          });
        });
      });
      
      // Obtener los nombres de los movimientos
      const movementNames = await getMovementNames(allMovementIds);
      console.log('🔍 DEBUG: Movement names loaded:', movementNames);
      
      // Transform training_sessions data to match TrainingSession interface
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sessions: TrainingSession[] = (data || []).map((session: any) => ({
        id: session.id,
        plan_week_id: session.plan_week_id,
        day_of_week: session.day_of_week,
        session_name: session.session_name || 'Training Session',
        session_description: session.session_description || '',
        scheduled_date: session.scheduled_date,
        estimated_duration_minutes: session.estimated_duration_minutes || 60,
        difficulty_override: session.difficulty_override || 'Scaled',
        warm_up_notes: session.warm_up_notes,
        cool_down_notes: session.cool_down_notes,
        coach_notes: session.coach_notes,
        equipment_override: session.equipment_override || [],
        order_index: session.order_index || 0,
        is_rest_day: session.is_rest_day || false,
        created_at: session.created_at || new Date().toISOString(),
        updated_at: session.updated_at || new Date().toISOString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        training_blocks: (session.training_blocks || []).map((block: any) => ({
          id: block.id,
          training_session_id: block.training_session_id,
          block_type: block.block_type,
          block_name: block.block_name,
          block_description: block.block_description,
          duration_minutes: block.duration_minutes,
          rest_between_exercises: block.rest_between_exercises || 0,
          rounds: block.rounds || 1,
          time_cap_minutes: block.time_cap_min,
          scoring_type: block.scoring_type,
          equipment_required: block.equipment_required || [],
          intensity_level: block.intensity_level,
          order_index: block.order_index || 0,
          notes: block.notes,
          created_at: block.created_at || new Date().toISOString(),
          updated_at: block.updated_at || new Date().toISOString(),
          block_exercises: (block.training_block_exercises || []).map((exercise: any) => ({
            ...exercise,
            movement_name: movementNames[exercise.movement_id] || 'Ejercicio sin nombre'
          }))
        }))
      }));

      return sessions;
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
