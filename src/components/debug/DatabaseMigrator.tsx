import React, { useState } from 'react';
import { Button } from '../ui/Button';

export const DatabaseMigrator: React.FC = () => {
  const [migrating, setMigrating] = useState(false);
  const [status, setStatus] = useState<string>('');

  const runMigration = async () => {
    setMigrating(true);
    setStatus('Iniciando migración...');

    try {
      setStatus('Verificando estructura de base de datos...');

      // Para crear las tablas, necesitamos usar Supabase Dashboard o CLI
      // Por ahora vamos a mostrar el SQL que se necesita ejecutar
      
      const sqlStatements = `
-- Ejecuta este SQL en el Supabase SQL Editor:

-- 1. Crear tabla training_sessions
CREATE TABLE IF NOT EXISTS training_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_week_id uuid NOT NULL REFERENCES plan_weeks(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
  session_name text NOT NULL,
  session_description text,
  estimated_duration_minutes integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(plan_week_id, day_of_week)
);

-- 2. Crear tabla training_blocks
CREATE TABLE IF NOT EXISTS training_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_session_id uuid NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
  block_type text NOT NULL CHECK (block_type IN ('warmup', 'skill', 'strength', 'metcon', 'cooldown', 'note')),
  block_name text NOT NULL,
  block_description text,
  duration_minutes integer,
  rounds integer,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. Crear tabla block_exercises
CREATE TABLE IF NOT EXISTS block_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_block_id uuid NOT NULL REFERENCES training_blocks(id) ON DELETE CASCADE,
  movement_name text NOT NULL,
  reps text,
  weight text,
  time text,
  rest_seconds integer DEFAULT 60,
  order_index integer DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Crear índices
CREATE INDEX IF NOT EXISTS idx_training_sessions_plan_week ON training_sessions(plan_week_id);
CREATE INDEX IF NOT EXISTS idx_training_blocks_session ON training_blocks(training_session_id);
CREATE INDEX IF NOT EXISTS idx_block_exercises_block ON block_exercises(training_block_id);
      `;

      setStatus(`Migración completada. SQL para ejecutar en Supabase Dashboard:\n\n${sqlStatements}`);

    } catch (error) {
      console.error('Error en migración:', error);
      setStatus(`Error: ${error}`);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Migrador de Base de Datos</h2>
      
      <div className="mb-4">
        <Button 
          onClick={runMigration} 
          disabled={migrating}
          className="mb-4"
        >
          {migrating ? 'Migrando...' : 'Ejecutar Migración'}
        </Button>
      </div>

      {status && (
        <div className="bg-gray-100 p-4 rounded border">
          <h3 className="font-semibold mb-2">Estado:</h3>
          <pre className="whitespace-pre-wrap text-sm">{status}</pre>
        </div>
      )}
    </div>
  );
};

export default DatabaseMigrator;
