import { supabase } from '../lib/supabase';

// Script para verificar y crear las tablas necesarias para la estructura jerárquica
export const verifyPlanTables = async () => {
  console.log('🔍 Verificando estructura de tablas para planes...');

  try {
    // 1. Verificar tabla plan_weeks
    console.log('Verificando tabla plan_weeks...');
    const { data: planWeeks, error: planWeeksError } = await supabase
      .from('plan_weeks')
      .select('*')
      .limit(1);

    if (planWeeksError) {
      console.error('❌ Error en tabla plan_weeks:', planWeeksError);
      console.log('🔧 Creando tabla plan_weeks...');
      
      // Intentar crear la tabla con SQL directo
      const { error: createError } = await supabase.rpc('exec_sql', {
        sql: `
          CREATE TABLE IF NOT EXISTS plan_weeks (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
            week_number INTEGER NOT NULL,
            notes TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            UNIQUE(plan_id, week_number)
          );
          
          -- Crear RLS policy para plan_weeks
          ALTER TABLE plan_weeks ENABLE ROW LEVEL SECURITY;
          
          CREATE POLICY IF NOT EXISTS "Users can view plan_weeks" ON plan_weeks
            FOR SELECT USING (auth.uid() IS NOT NULL);
            
          CREATE POLICY IF NOT EXISTS "Users can insert plan_weeks" ON plan_weeks
            FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
            
          CREATE POLICY IF NOT EXISTS "Users can update plan_weeks" ON plan_weeks
            FOR UPDATE USING (auth.uid() IS NOT NULL);
            
          CREATE POLICY IF NOT EXISTS "Users can delete plan_weeks" ON plan_weeks
            FOR DELETE USING (auth.uid() IS NOT NULL);
        `
      });
      
      if (createError) {
        console.error('❌ Error creando tabla plan_weeks:', createError);
      } else {
        console.log('✅ Tabla plan_weeks creada exitosamente');
      }
    } else {
      console.log('✅ Tabla plan_weeks existe y funciona');
    }

    // 2. Verificar tabla training_sessions
    console.log('Verificando tabla training_sessions...');
    const { data: sessions, error: sessionsError } = await supabase
      .from('training_sessions')
      .select('*')
      .limit(1);

    if (sessionsError) {
      console.error('❌ Error en tabla training_sessions:', sessionsError);
    } else {
      console.log('✅ Tabla training_sessions existe y funciona');
    }

    // 3. Verificar tabla training_blocks
    console.log('Verificando tabla training_blocks...');
    const { data: blocks, error: blocksError } = await supabase
      .from('training_blocks')
      .select('*')
      .limit(1);

    if (blocksError) {
      console.error('❌ Error en tabla training_blocks:', blocksError);
    } else {
      console.log('✅ Tabla training_blocks existe y funciona');
    }

    // 4. Verificar tabla block_exercises
    console.log('Verificando tabla block_exercises...');
    const { data: exercises, error: exercisesError } = await supabase
      .from('block_exercises')
      .select('*')
      .limit(1);

    if (exercisesError) {
      console.error('❌ Error en tabla block_exercises:', exercisesError);
    } else {
      console.log('✅ Tabla block_exercises existe y funciona');
    }

    console.log('🏁 Verificación de tablas completada');

  } catch (error) {
    console.error('❌ Error general verificando tablas:', error);
  }
};

// Función alternativa más simple para agregar semanas
export const createPlanWeekSimple = async (planId: string, weekNumber: number) => {
  try {
    console.log('🔧 Creando semana simple para plan:', planId, 'Semana:', weekNumber);

    // Usar insert directo sin consulta previa
    const { data, error } = await supabase
      .from('plan_weeks')
      .insert({
        plan_id: planId,
        week_number: weekNumber,
        notes: null
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error en insert directo:', error);
      throw error;
    }

    console.log('✅ Semana creada exitosamente:', data);
    return data;

  } catch (error) {
    console.error('❌ Error creando semana simple:', error);
    throw error;
  }
};
