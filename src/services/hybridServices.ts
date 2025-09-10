import { supabase } from '../lib/supabase';
import { storage } from '../data/storage';
import { planStructureService } from './planStructureService';

// Plans Service for Supabase integration
export const plansService = {
  async getPlans(): Promise<any[]> {
    try {
      console.log('🔍 Obteniendo planes de Supabase...');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('❌ No hay usuario autenticado');
        return [];
      }

      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('❌ Error obteniendo planes:', error);
        throw error;
      }
      
      console.log('✅ Planes obtenidos de Supabase:', data?.length || 0);
      
      // Get complete structure for each plan (with weeks and WODs)
      const plansWithStructure = await Promise.all(
        (data || []).map(async (plan) => {
          try {
            const completeStructure = await planStructureService.getPlanWithStructure(plan.id);
            return {
              id: plan.id,
              user_id: plan.created_by,
              title: plan.name,
              name: plan.name,
              description: plan.description,
              duration_weeks: plan.weeks,
              weeks: plan.weeks,
              targetDays: plan.target_days,
              difficulty: plan.difficulty,
              is_active: false,
              created_at: plan.created_at,
              updated_at: plan.updated_at,
              weeks_data: completeStructure.weeks_data || [],
              _original: plan
            };
          } catch (error) {
            console.error('Error obteniendo estructura para plan:', plan.id, error);
            // Fallback: return plan without detailed structure
            return {
              id: plan.id,
              user_id: plan.created_by,
              title: plan.name,
              name: plan.name,
              description: plan.description,
              duration_weeks: plan.weeks,
              weeks: plan.weeks,
              targetDays: plan.target_days,
              difficulty: plan.difficulty,
              is_active: false,
              created_at: plan.created_at,
              updated_at: plan.updated_at,
              weeks_data: Array.from({ length: plan.weeks }, (_, index) => ({
                weekNumber: index + 1,
                wods: []
              })),
              _original: plan
            };
          }
        })
      );
      
      return plansWithStructure;
    } catch (error) {
      console.error('❌ Error en getPlans:', error);
      return [];
    }
  },

  async createPlan(planData: any): Promise<any> {
    try {
      console.log('🔍 Creando plan en Supabase...', planData);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('❌ No hay usuario autenticado para crear plan');
        throw new Error('Usuario no autenticado');
      }

      console.log('✅ Usuario autenticado:', user.email, 'ID:', user.id);

      // Transform frontend data to database format
      const dbPlan = {
        name: planData.title || planData.name,
        description: planData.description,
        weeks: planData.duration_weeks || planData.weeks || 4,
        target_days: planData.workout_days?.length || planData.target_days || 4,
        difficulty: planData.difficulty || 'Scaled',
        is_public: planData.is_public || false,
        created_by: user.id
        // Removemos organization_id por ahora para evitar problemas con RLS
      };

      console.log('📋 Datos del plan a insertar:', dbPlan);

      const { data, error } = await supabase
        .from('plans')
        .insert([dbPlan])
        .select()
        .single();

      if (error) {
        console.error('❌ Error insertando plan:', error);
        throw error;
      }

      console.log('✅ Plan creado exitosamente en Supabase:', data);

      // Create weeks structure for the new plan
      try {
        await planStructureService.createPlanWeeks(data.id, data.weeks);
        console.log('✅ Estructura de semanas creada para el plan');
      } catch (weekError) {
        console.error('⚠️ Error creando semanas, pero el plan fue creado:', weekError);
      }

      // Transform back to frontend format
      const transformedPlan = {
        id: data.id,
        user_id: data.created_by,
        title: data.name,
        name: data.name,
        description: data.description,
        duration_weeks: data.weeks,
        weeks: data.weeks,
        targetDays: data.target_days,
        difficulty: data.difficulty,
        is_active: false,
        created_at: data.created_at,
        updated_at: data.updated_at,
        // Generate weeks_data structure for frontend compatibility
        weeks_data: Array.from({ length: data.weeks }, (_, index) => ({
          weekNumber: index + 1,
          wods: []
        }))
      };

      return transformedPlan;
    } catch (error) {
      console.error('❌ Error en createPlan:', error);
      throw error;
    }
  },

  async updatePlan(planId: string, updates: any): Promise<any> {
    try {
      console.log('🔍 Actualizando plan en Supabase...', planId, updates);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuario no autenticado');
      }

      // Transform frontend data to database format
      const dbUpdates: any = {};
      if (updates.title || updates.name) dbUpdates.name = updates.title || updates.name;
      if (updates.description) dbUpdates.description = updates.description;
      if (updates.duration_weeks || updates.weeks) dbUpdates.weeks = updates.duration_weeks || updates.weeks;
      if (updates.workout_days) dbUpdates.target_days = updates.workout_days.length;
      if (updates.difficulty) dbUpdates.difficulty = updates.difficulty;
      if (updates.is_public !== undefined) dbUpdates.is_public = updates.is_public;
      
      dbUpdates.updated_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('plans')
        .update(dbUpdates)
        .eq('id', planId)
        .eq('created_by', user.id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Plan actualizado exitosamente');

      // Transform back to frontend format
      const transformedPlan = {
        id: data.id,
        user_id: data.created_by,
        title: data.name,
        name: data.name,
        description: data.description,
        duration_weeks: data.weeks,
        weeks: data.weeks,
        targetDays: data.target_days,
        difficulty: data.difficulty,
        is_active: false,
        created_at: data.created_at,
        updated_at: data.updated_at,
        // Generate weeks_data structure for frontend compatibility
        weeks_data: Array.from({ length: data.weeks }, (_, index) => ({
          weekNumber: index + 1,
          wods: []
        }))
      };

      return transformedPlan;
    } catch (error) {
      console.error('❌ Error en updatePlan:', error);
      throw error;
    }
  },

  async deletePlan(planId: string): Promise<void> {
    try {
      console.log('🔍 Eliminando plan de Supabase...', planId);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuario no autenticado');
      }

      const { error } = await supabase
        .from('plans')
        .delete()
        .eq('id', planId)
        .eq('created_by', user.id);

      if (error) throw error;

      console.log('✅ Plan eliminado exitosamente');
    } catch (error) {
      console.error('❌ Error en deletePlan:', error);
      throw error;
    }
  }
};

// Goals Service
export const goalsService = {
  async getGoals(): Promise<any[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting goals:', error);
      return [];
    }
  },

  async createGoal(goalData: any): Promise<any> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const { data, error } = await supabase
        .from('goals')
        .insert([{ ...goalData, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating goal:', error);
      throw error;
    }
  }
};

// Movements Service
export const movementsService = {
  async getMovements(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('movements')
        .select('*')
        .eq('is_public', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting movements:', error);
      return [];
    }
  }
};

// Sessions Service
export const sessionsService = {
  async getSessions(): Promise<any[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting sessions:', error);
      return [];
    }
  }
};

// Personal Records Service
export const personalRecordsService = {
  async getPersonalRecords(): Promise<any[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('personal_records')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting personal records:', error);
      return [];
    }
  }
};

// Export all services for easy access
export const supabaseServices = {
  plans: plansService,
  goals: goalsService,
  movements: movementsService,
  sessions: sessionsService,
  personalRecords: personalRecordsService
};
