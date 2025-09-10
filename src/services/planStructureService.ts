import { supabase } from '../lib/supabase';

// Service for handling Plan Weeks and WODs relationship
export const planStructureService = {
  
  // Get complete plan with weeks and WODs
  async getPlanWithStructure(planId: string) {
    try {
      console.log('🔍 Obteniendo estructura completa del plan:', planId);

      // Get plan basic info
      const { data: plan, error: planError } = await supabase
        .from('plans')
        .select('*')
        .eq('id', planId)
        .single();

      if (planError) throw planError;

      // Get plan weeks
      const { data: weeks, error: weeksError } = await supabase
        .from('plan_weeks')
        .select('*')
        .eq('plan_id', planId)
        .order('week_number');

      if (weeksError) throw weeksError;

      // Get WODs for each week
      const weeksWithWods = await Promise.all(
        (weeks || []).map(async (week) => {
          const { data: planWods, error: wodsError } = await supabase
            .from('plan_wods')
            .select(`
              *,
              wods:wod_id (
                id,
                title,
                description,
                difficulty,
                time_cap,
                tags
              )
            `)
            .eq('plan_week_id', week.id)
            .order('day_of_week');

          if (wodsError) {
            console.error('Error obteniendo WODs para semana:', week.id, wodsError);
            return { ...week, wods: [] };
          }

          return {
            ...week,
            wods: planWods?.map(pw => ({
              dayOfWeek: pw.day_of_week,
              wodId: pw.wod_id,
              notes: pw.notes,
              wod: pw.wods
            })) || []
          };
        })
      );

      return {
        ...plan,
        weeks_data: weeksWithWods.map(week => ({
          weekNumber: week.week_number,
          notes: week.notes,
          wods: week.wods
        }))
      };

    } catch (error) {
      console.error('❌ Error obteniendo estructura del plan:', error);
      throw error;
    }
  },

  // Create weeks structure for a new plan
  async createPlanWeeks(planId: string, numberOfWeeks: number) {
    try {
      console.log('🔍 Creando semanas para plan:', planId, 'Semanas:', numberOfWeeks);

      const weeksData = Array.from({ length: numberOfWeeks }, (_, index) => ({
        plan_id: planId,
        week_number: index + 1,
        notes: null
      }));

      const { data, error } = await supabase
        .from('plan_weeks')
        .insert(weeksData)
        .select();

      if (error) throw error;

      console.log('✅ Semanas creadas exitosamente:', data?.length);
      return data;

    } catch (error) {
      console.error('❌ Error creando semanas del plan:', error);
      throw error;
    }
  },

  // Add a single week to an existing plan (versión simplificada)
  async addWeekToPlan(planId: string) {
    try {
      console.log('🔍 Agregando nueva semana al plan:', planId);

      // Versión simplificada: empezar con semana 1 si no hay otras
      let nextWeekNumber = 1;

      try {
        // Intentar obtener el conteo actual de semanas
        const { data: existingWeeks, error: countError } = await supabase
          .from('plan_weeks')
          .select('week_number')
          .eq('plan_id', planId)
          .order('week_number', { ascending: false })
          .limit(1);

        if (!countError && existingWeeks && existingWeeks.length > 0) {
          nextWeekNumber = existingWeeks[0].week_number + 1;
        }
      } catch (countError) {
        console.warn('⚠️ No se pudo obtener conteo de semanas, usando semana 1:', countError);
        nextWeekNumber = 1;
      }

      console.log('📅 Creando semana número:', nextWeekNumber);

      // Insertar la nueva semana
      const { data, error } = await supabase
        .from('plan_weeks')
        .insert({
          plan_id: planId,
          week_number: nextWeekNumber,
          notes: null
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Error detallado del insert:', error);
        throw error;
      }

      console.log('✅ Nueva semana agregada exitosamente:', data);
      return data;

    } catch (error) {
      console.error('❌ Error agregando semana al plan:', error);
      
      // Información adicional para debugging
      if (error && typeof error === 'object') {
        console.error('❌ Error details:', {
          message: (error as any).message,
          details: (error as any).details,
          hint: (error as any).hint,
          code: (error as any).code
        });
      }
      
      throw error;
    }
  },

  // Add WOD to specific day of specific week
  async addWodToPlan(planWeekId: string, wodId: string, dayOfWeek: number, notes?: string) {
    try {
      console.log('🔍 Añadiendo WOD al plan:', { planWeekId, wodId, dayOfWeek });

      const { data, error } = await supabase
        .from('plan_wods')
        .insert([{
          plan_week_id: planWeekId,
          wod_id: wodId,
          day_of_week: dayOfWeek,
          notes: notes || null
        }])
        .select();

      if (error) throw error;

      console.log('✅ WOD añadido exitosamente al plan');
      return data[0];

    } catch (error) {
      console.error('❌ Error añadiendo WOD al plan:', error);
      throw error;
    }
  },

  // Remove WOD from plan
  async removeWodFromPlan(planWeekId: string, dayOfWeek: number) {
    try {
      const { error } = await supabase
        .from('plan_wods')
        .delete()
        .eq('plan_week_id', planWeekId)
        .eq('day_of_week', dayOfWeek);

      if (error) throw error;

      console.log('✅ WOD removido del plan');

    } catch (error) {
      console.error('❌ Error removiendo WOD del plan:', error);
      throw error;
    }
  }
};

// Service for WODs management
export const wodsService = {
  
  // Get all available WODs
  async getWods() {
    try {
      const { data, error } = await supabase
        .from('wods')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];

    } catch (error) {
      console.error('Error getting WODs:', error);
      return [];
    }
  },

  // Get WOD with complete structure (blocks and exercises)
  async getWodWithStructure(wodId: string) {
    try {
      // Get WOD basic info
      const { data: wod, error: wodError } = await supabase
        .from('wods')
        .select('*')
        .eq('id', wodId)
        .single();

      if (wodError) throw wodError;

      // Get WOD blocks
      const { data: blocks, error: blocksError } = await supabase
        .from('wod_blocks')
        .select('*')
        .eq('wod_id', wodId)
        .order('order_index');

      if (blocksError) throw blocksError;

      // Get exercises for each block
      const blocksWithExercises = await Promise.all(
        (blocks || []).map(async (block) => {
          const { data: exercises, error: exercisesError } = await supabase
            .from('wod_exercises')
            .select(`
              *,
              movements:movement_id (
                id,
                name,
                category,
                unit,
                description
              )
            `)
            .eq('block_id', block.id)
            .order('order_index');

          if (exercisesError) {
            console.error('Error obteniendo ejercicios para bloque:', block.id);
            return { ...block, exercises: [] };
          }

          return {
            ...block,
            exercises: exercises || []
          };
        })
      );

      return {
        ...wod,
        blocks: blocksWithExercises
      };

    } catch (error) {
      console.error('Error getting WOD structure:', error);
      throw error;
    }
  },

  // Create new WOD
  async createWod(wodData: {
    title: string;
    description?: string;
    difficulty?: string;
    time_cap?: number;
    tags?: string[];
  }) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const { data, error } = await supabase
        .from('wods')
        .insert([{
          ...wodData,
          created_by: user.id,
          is_public: false
        }])
        .select()
        .single();

      if (error) throw error;
      return data;

    } catch (error) {
      console.error('Error creating WOD:', error);
      throw error;
    }
  }
};
