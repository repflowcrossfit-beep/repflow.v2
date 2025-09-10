// Script temporal para ejecutar la migración del sistema de entrenamiento

import { supabase } from '../lib/supabase';

export const runTrainingSystemMigration = async () => {
  console.log('Ejecutando migración del sistema de entrenamiento...');
  
  try {
    // Crear tabla training_sessions
    const { error: sessionsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS training_sessions (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          plan_week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
          day_of_week integer NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
          session_name text NOT NULL,
          session_description text,
          estimated_duration_minutes integer,
          difficulty_override text CHECK (difficulty_override IN ('RX', 'Scaled', 'Beginner')),
          warm_up_notes text,
          cool_down_notes text,
          coach_notes text,
          equipment_override text[] DEFAULT '{}',
          order_index integer DEFAULT 0,
          is_rest_day boolean DEFAULT false,
          created_at timestamptz DEFAULT now(),
          updated_at timestamptz DEFAULT now(),
          UNIQUE(plan_week_id, day_of_week)
        );
      `
    });

    if (sessionsError) {
      console.error('Error creando training_sessions:', sessionsError);
      throw sessionsError;
    }

    // Crear tabla training_blocks
    const { error: blocksError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS training_blocks (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          training_session_id uuid NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
          block_type text NOT NULL CHECK (block_type IN ('warmup', 'skill', 'strength', 'metcon', 'cooldown', 'note')),
          block_name text NOT NULL,
          block_description text,
          duration_minutes integer,
          rounds integer,
          time_cap_minutes integer,
          rest_between_sets_seconds integer,
          rest_between_rounds_seconds integer,
          target_rpe integer CHECK (target_rpe >= 1 AND target_rpe <= 10),
          scaling_notes text,
          coach_notes text,
          order_index integer DEFAULT 0,
          created_at timestamptz DEFAULT now(),
          updated_at timestamptz DEFAULT now()
        );
      `
    });

    if (blocksError) {
      console.error('Error creando training_blocks:', blocksError);
      throw blocksError;
    }

    // Crear tabla block_exercises
    const { error: exercisesError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS block_exercises (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          training_block_id uuid NOT NULL REFERENCES training_blocks(id) ON DELETE CASCADE,
          movement_name text NOT NULL,
          reps text,
          sets integer,
          weight text,
          percentage text,
          time text,
          rest_seconds integer DEFAULT 60,
          order_index integer DEFAULT 0,
          notes text,
          rx_description text,
          scaled_description text,
          created_at timestamptz DEFAULT now(),
          updated_at timestamptz DEFAULT now()
        );
      `
    });

    if (exercisesError) {
      console.error('Error creando block_exercises:', exercisesError);
      throw exercisesError;
    }

    console.log('✅ Migración del sistema de entrenamiento completada exitosamente');
    return { success: true };

  } catch (error) {
    console.error('❌ Error en la migración:', error);
    return { success: false, error };
  }
};
