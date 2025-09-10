import { supabase } from '../lib/supabase';
import { TrainingSession } from '../types/enhancedTrainingTypes';

export const calendarService = {
  // Obtener todas las sesiones programadas para un mes específico
  async getSessionsForMonth(year: number, month: number): Promise<TrainingSession[]> {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);
    
    console.log('📅 Buscando sesiones para el mes:', { year, month, startDate: startDate.toISOString().split('T')[0], endDate: endDate.toISOString().split('T')[0] });
    
    // Primero hacemos una consulta simple para verificar que hay datos
    const { data: simpleData, error: simpleError } = await supabase
      .from('training_sessions')
      .select('id, session_name, scheduled_date')
      .not('scheduled_date', 'is', null);

    console.log('📅 Sesiones con fecha (consulta simple):', simpleData);

    if (simpleError) {
      console.error('Error en consulta simple:', simpleError);
    }

    // Ahora la consulta completa sin inner joins
    const { data, error } = await supabase
      .from('training_sessions')
      .select(`
        *,
        plan_weeks (
          week_name,
          week_description,
          training_plans (
            plan_name
          )
        ),
        training_blocks (
          *,
          block_exercises (*)
        )
      `)
      .not('scheduled_date', 'is', null)
      .gte('scheduled_date', startDate.toISOString().split('T')[0])
      .lte('scheduled_date', endDate.toISOString().split('T')[0])
      .order('scheduled_date');

    if (error) {
      console.error('Error fetching sessions for month:', error);
      throw error;
    }

    console.log('📅 Sesiones encontradas en la base de datos:', data);
    return data || [];
  },

  // Obtener sesiones para una fecha específica
  async getSessionsForDate(date: Date): Promise<TrainingSession[]> {
    const dateString = date.toISOString().split('T')[0];
    
    const { data, error } = await supabase
      .from('training_sessions')
      .select(`
        *,
        plan_weeks (
          week_name,
          week_description,
          training_plans (
            plan_name
          )
        ),
        training_blocks (
          *,
          block_exercises (*)
        )
      `)
      .eq('scheduled_date', dateString)
      .order('order_index');

    if (error) {
      console.error('Error fetching sessions for date:', error);
      throw error;
    }

    return data || [];
  },

  // Obtener todas las sesiones programadas (para vista general)
  async getAllScheduledSessions(): Promise<TrainingSession[]> {
    const { data, error } = await supabase
      .from('training_sessions')
      .select(`
        *,
        training_blocks (
          *,
          block_exercises (*)
        )
      `)
      .not('scheduled_date', 'is', null)
      .order('scheduled_date');

    if (error) {
      console.error('Error fetching all scheduled sessions:', error);
      throw error;
    }

    return data || [];
  },

  // Actualizar la fecha programada de una sesión
  async updateSessionDate(sessionId: string, newDate: string): Promise<void> {
    const { error } = await supabase
      .from('training_sessions')
      .update({ scheduled_date: newDate })
      .eq('id', sessionId);

    if (error) {
      console.error('Error updating session date:', error);
      throw error;
    }
  }
};
