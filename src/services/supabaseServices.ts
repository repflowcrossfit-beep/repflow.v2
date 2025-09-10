import { supabase } from '../lib/supabase';
import { Plan, WOD, Session, PR, Goal } from '../types';

// Plans Service
export const plansService = {
  async getPlans(): Promise<Plan[]> {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select(`
          *,
          plan_weeks (
            *,
            plan_wods (
              *,
              wods (*)
            )
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching plans:', error);
      return [];
    }
  },

  async createPlan(plan: Omit<Plan, 'id' | 'created_at' | 'updated_at'>): Promise<Plan | null> {
    try {
      const { data, error } = await supabase
        .from('plans')
        .insert({
          title: plan.title,
          description: plan.description,
          duration_weeks: plan.duration,
          difficulty: plan.difficulty,
          category: plan.category,
          goals: plan.goals,
          is_public: false
        })
        .select()
        .single();

      if (error) throw error;
      
      // Transform the data to match Plan interface
      const transformedPlan: Plan = {
        id: data.id,
        title: data.title,
        description: data.description,
        duration: data.duration_weeks,
        difficulty: data.difficulty,
        category: data.category,
        goals: data.goals,
        weeks: [],
        createdAt: new Date(data.created_at),
        createdBy: data.created_by
      };

      return transformedPlan;
    } catch (error) {
      console.error('Error creating plan:', error);
      return null;
    }
  },

  async updatePlan(planId: string, updates: Partial<Plan>): Promise<Plan | null> {
    try {
      const { data, error } = await supabase
        .from('plans')
        .update({
          title: updates.title,
          description: updates.description,
          duration_weeks: updates.duration,
          difficulty: updates.difficulty,
          category: updates.category,
          goals: updates.goals
        })
        .eq('id', planId)
        .select()
        .single();

      if (error) throw error;
      
      const transformedPlan: Plan = {
        id: data.id,
        title: data.title,
        description: data.description,
        duration: data.duration_weeks,
        difficulty: data.difficulty,
        category: data.category,
        goals: data.goals,
        weeks: [],
        createdAt: new Date(data.created_at),
        createdBy: data.created_by
      };

      return transformedPlan;
    } catch (error) {
      console.error('Error updating plan:', error);
      return null;
    }
  },

  async deletePlan(planId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('plans')
        .delete()
        .eq('id', planId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting plan:', error);
      return false;
    }
  }
};

// WODs Service
export const wodsService = {
  async getWODs(): Promise<WOD[]> {
    try {
      const { data, error } = await supabase
        .from('wods')
        .select(`
          *,
          wod_blocks (
            *,
            wod_exercises (
              *,
              movements (*)
            )
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform data to match WOD interface
      const transformedWODs: WOD[] = data?.map(wod => ({
        id: wod.id,
        title: wod.title,
        description: wod.description,
        blocks: wod.wod_blocks?.map((block: any) => ({
          id: block.id,
          type: block.type,
          title: block.title,
          description: block.description,
          duration: block.duration,
          rounds: block.rounds,
          exercises: block.wod_exercises?.map((exercise: any) => ({
            id: exercise.id,
            movement: {
              id: exercise.movements.id,
              name: exercise.movements.name,
              category: exercise.movements.category,
              unit: exercise.movements.unit
            },
            reps: exercise.reps,
            weight: exercise.weight,
            distance: exercise.distance,
            duration: exercise.duration
          })) || []
        })) || [],
        tags: wod.tags || [],
        timeCap: wod.time_cap,
        difficulty: wod.difficulty,
        createdAt: new Date(wod.created_at),
        createdBy: wod.created_by
      })) || [];

      return transformedWODs;
    } catch (error) {
      console.error('Error fetching WODs:', error);
      return [];
    }
  },

  async createWOD(wod: Omit<WOD, 'id' | 'createdAt' | 'createdBy'>): Promise<WOD | null> {
    try {
      // Use the existing wodService from supabase.ts
      const { wodService } = await import('../lib/supabase');
      
      const wodData = {
        title: wod.title,
        description: wod.description,
        time_cap: wod.timeCap,
        difficulty: wod.difficulty,
        tags: wod.tags,
        blocks: wod.blocks.map((block, blockIndex) => ({
          type: block.type,
          title: block.title,
          description: block.description,
          duration: block.duration,
          rounds: block.rounds,
          rest_between_sets: 0,
          target_rpe: undefined,
          notes: undefined,
          order_index: blockIndex,
          exercises: block.exercises?.map((exercise, exerciseIndex) => ({
            movement_id: exercise.movement.id,
            reps: exercise.reps,
            sets: 1,
            weight: exercise.weight,
            percentage: undefined,
            distance: exercise.distance,
            duration: exercise.duration,
            order_index: exerciseIndex
          })) || []
        }))
      };

      const result = await wodService.createWOD(wodData);
      
      // Transform back to WOD interface
      const transformedWOD: WOD = {
        id: result.id,
        title: result.title,
        description: result.description || '',
        blocks: wod.blocks,
        tags: result.tags || [],
        timeCap: result.time_cap,
        difficulty: result.difficulty,
        createdAt: new Date(result.created_at),
        createdBy: result.created_by
      };

      return transformedWOD;
    } catch (error) {
      console.error('Error creating WOD:', error);
      return null;
    }
  }
};

// Sessions Service
export const sessionsService = {
  async getSessions(): Promise<Session[]> {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select(`
          *,
          session_blocks (
            *,
            session_sets (*)
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching sessions:', error);
      return [];
    }
  },

  async createSession(session: Omit<Session, 'id' | 'createdAt'>): Promise<Session | null> {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .insert({
          wod_id: session.wodId,
          started_at: session.startedAt,
          finished_at: session.finishedAt,
          total_time: session.totalTime,
          notes: session.notes,
          rating: session.rating
        })
        .select()
        .single();

      if (error) throw error;
      
      // Transform to Session interface
      const transformedSession: Session = {
        id: data.id,
        wodId: data.wod_id,
        startedAt: new Date(data.started_at),
        finishedAt: data.finished_at ? new Date(data.finished_at) : undefined,
        totalTime: data.total_time,
        notes: data.notes,
        rating: data.rating,
        blocks: session.blocks,
        createdAt: new Date(data.created_at)
      };

      return transformedSession;
    } catch (error) {
      console.error('Error creating session:', error);
      return null;
    }
  }
};

// PRs Service
export const prsService = {
  async getPRs(): Promise<PR[]> {
    try {
      const { data, error } = await supabase
        .from('personal_records')
        .select(`
          *,
          movements (*)
        `)
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      const transformedPRs: PR[] = data?.map(pr => ({
        id: pr.id,
        movementId: pr.movement_id,
        movementName: pr.movements.name,
        value: pr.value,
        unit: pr.unit,
        date: new Date(pr.date),
        notes: pr.notes,
        createdAt: new Date(pr.created_at)
      })) || [];

      return transformedPRs;
    } catch (error) {
      console.error('Error fetching PRs:', error);
      return [];
    }
  },

  async createPR(pr: Omit<PR, 'id' | 'createdAt'>): Promise<PR | null> {
    try {
      const { data, error } = await supabase
        .from('personal_records')
        .insert({
          movement_id: pr.movementId,
          value: pr.value,
          unit: pr.unit,
          date: pr.date,
          notes: pr.notes
        })
        .select(`
          *,
          movements (*)
        `)
        .single();

      if (error) throw error;
      
      const transformedPR: PR = {
        id: data.id,
        movementId: data.movement_id,
        movementName: data.movements.name,
        value: data.value,
        unit: data.unit,
        date: new Date(data.date),
        notes: data.notes,
        createdAt: new Date(data.created_at)
      };

      return transformedPR;
    } catch (error) {
      console.error('Error creating PR:', error);
      return null;
    }
  }
};

// Goals Service
export const goalsService = {
  async getGoals(): Promise<Goal[]> {
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      const transformedGoals: Goal[] = data?.map(goal => ({
        id: goal.id,
        title: goal.title,
        description: goal.description,
        category: goal.category,
        targetValue: goal.target_value,
        currentValue: goal.current_value,
        unit: goal.unit,
        targetDate: goal.target_date ? new Date(goal.target_date) : undefined,
        completed: goal.completed,
        createdAt: new Date(goal.created_at)
      })) || [];

      return transformedGoals;
    } catch (error) {
      console.error('Error fetching goals:', error);
      return [];
    }
  },

  async createGoal(goal: Omit<Goal, 'id' | 'createdAt'>): Promise<Goal | null> {
    try {
      const { data, error } = await supabase
        .from('goals')
        .insert({
          title: goal.title,
          description: goal.description,
          category: goal.category,
          target_value: goal.targetValue,
          current_value: goal.currentValue,
          unit: goal.unit,
          target_date: goal.targetDate,
          completed: goal.completed
        })
        .select()
        .single();

      if (error) throw error;
      
      const transformedGoal: Goal = {
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        targetValue: data.target_value,
        currentValue: data.current_value,
        unit: data.unit,
        targetDate: data.target_date ? new Date(data.target_date) : undefined,
        completed: data.completed,
        createdAt: new Date(data.created_at)
      };

      return transformedGoal;
    } catch (error) {
      console.error('Error creating goal:', error);
      return null;
    }
  }
};
