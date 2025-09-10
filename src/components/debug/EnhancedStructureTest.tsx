import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const EnhancedStructureTest: React.FC = () => {
  const { user } = useAuth();
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const clearResults = () => {
    setResults([]);
  };

  // Test: Check schema cache issue
  const testSchemaCache = async () => {
    if (!user) {
      addResult('❌ Error: No hay usuario autenticado');
      return;
    }

    try {
      setIsLoading(true);
      addResult('🔍 Investigando el problema de caché de esquema...');
      
      // Test creating a basic plan first
      addResult('📋 Probando plan básico sin nuevas columnas...');
      
      const basicPlan = {
        name: `Plan Test ${Date.now()}`,
        description: 'Plan básico para verificar tabla',
        weeks: 2,
        target_days: 3,
        difficulty: 'Scaled' as const,
        is_public: false,
        created_by: user.id
      };

      const { data: planData, error: planError } = await supabase
        .from('plans')
        .insert([basicPlan])
        .select()
        .single();

      if (planError) {
        addResult(`❌ Error creando plan básico: ${planError.message}`);
        return;
      }

      addResult(`✅ Plan básico creado: ${planData.name}`);
      
      // Now check what columns exist
      addResult('🔍 Verificando columnas disponibles en tabla plans...');
      
      const { data: allPlans, error: selectError } = await supabase
        .from('plans')
        .select('*')
        .eq('id', planData.id)
        .single();
        
      if (selectError) {
        addResult(`❌ Error obteniendo plan: ${selectError.message}`);
        return;
      }
      
      addResult('📊 Columnas detectadas en el plan:');
      Object.keys(allPlans).forEach(column => {
        addResult(`  • ${column}: ${typeof allPlans[column]} = ${JSON.stringify(allPlans[column])}`);
      });
      
      // Test if new columns exist by trying to select them
      addResult('🔍 Probando acceso a nuevas columnas...');
      
      const newColumns = [
        'training_type', 'focus_areas', 'equipment_required', 
        'workout_days', 'estimated_duration_minutes', 'prerequisite_level'
      ];
      
      for (const column of newColumns) {
        try {
          const { data, error } = await supabase
            .from('plans')
            .select(column)
            .eq('id', planData.id)
            .single();
            
          if (error) {
            addResult(`  ❌ ${column}: ${error.message}`);
          } else if (data) {
            const columnValue = (data as unknown as Record<string, unknown>)[column];
            addResult(`  ✅ ${column}: disponible (${JSON.stringify(columnValue)})`);
          }
        } catch {
          addResult(`  ❌ ${column}: error de acceso`);
        }
      }
      
      // Test updating with basic data
      addResult('🔄 Probando actualización con datos básicos...');
      
      const { error: updateError } = await supabase
        .from('plans')
        .update({ description: 'Plan actualizado correctamente' })
        .eq('id', planData.id);
        
      if (updateError) {
        addResult(`❌ Error actualizando: ${updateError.message}`);
      } else {
        addResult('✅ Plan actualizado exitosamente');
      }

      addResult('🎉 Diagnóstico completado');

    } catch (error: unknown) {
      addResult(`❌ Error inesperado: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Execute migration manually
  const executeMigration = async () => {
    if (!user) {
      addResult('❌ Error: No hay usuario autenticado');
      return;
    }

    try {
      setIsLoading(true);
      addResult('🔧 Ejecutando migración manual...');
      
      // List of columns to add
      const columnsToAdd = [
        { name: 'training_type', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS training_type text DEFAULT 'mixed'" },
        { name: 'focus_areas', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS focus_areas jsonb DEFAULT '[]'::jsonb" },
        { name: 'equipment_required', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS equipment_required jsonb DEFAULT '[]'::jsonb" },
        { name: 'workout_days', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS workout_days jsonb DEFAULT '[\"monday\", \"wednesday\", \"friday\"]'::jsonb" },
        { name: 'estimated_duration_minutes', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS estimated_duration_minutes integer DEFAULT 60" },
        { name: 'prerequisite_level', sql: "ALTER TABLE plans ADD COLUMN IF NOT EXISTS prerequisite_level text DEFAULT 'beginner'" }
      ];

      for (const column of columnsToAdd) {
        addResult(`📋 Agregando columna: ${column.name}...`);
        
        try {
          // Try using the SQL editor approach
          const { error } = await supabase.rpc('sql', { 
            query: column.sql 
          });
          
          if (error) {
            addResult(`  ⚠️ Error con rpc 'sql': ${error.message}`);
            
            // Try alternative approach - this will likely fail but gives us info
            try {
              const { error: altError } = await supabase
                .from('plans')
                .update({ [column.name]: null })
                .eq('id', 'non-existent-id');
                
              if (altError && altError.message.includes('column')) {
                addResult(`  ❌ Columna ${column.name} no existe: ${altError.message}`);
              } else {
                addResult(`  ✅ Columna ${column.name} ya existe`);
              }
            } catch {
              addResult(`  ❌ Columna ${column.name} no existe`);
            }
          } else {
            addResult(`  ✅ Columna ${column.name} agregada exitosamente`);
          }
        } catch (e) {
          addResult(`  ❌ Error agregando ${column.name}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      
      addResult('🎉 Migración manual completada');
      addResult('💡 Ejecuta el diagnóstico nuevamente para verificar los cambios');

    } catch (error: unknown) {
      addResult(`❌ Error en migración: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-lg font-bold text-red-800 mb-2">⚠️ Usuario No Autenticado</h3>
        <p className="text-red-600">Necesitas estar autenticado para probar la estructura.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md max-w-4xl mx-auto mt-4">
      <h3 className="text-xl font-bold mb-4">🧪 Debug de Estructura de Base de Datos</h3>
      
      <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
        <h4 className="font-semibold text-yellow-800">⚠️ Diagnóstico del Error:</h4>
        <p className="text-sm text-yellow-700 mt-2">
          El error indica que Supabase no puede encontrar la columna 'equipment_required'. 
          Vamos a investigar qué columnas existen realmente en la base de datos.
        </p>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={testSchemaCache}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          🔍 Diagnosticar Base de Datos
        </button>
        
        <button
          onClick={executeMigration}
          disabled={isLoading}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          🔧 Ejecutar Migración Manual
        </button>
        
        <button
          onClick={clearResults}
          disabled={isLoading}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
        >
          🗑️ Limpiar
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded-lg h-96 overflow-y-auto">
        <pre className="text-sm font-mono whitespace-pre-wrap">
          {results.length === 0 ? '🕒 Haz clic en "Diagnosticar Base de Datos" para verificar qué columnas existen...' : results.join('\n')}
        </pre>
      </div>
      
      {isLoading && (
        <div className="mt-2 text-blue-600 font-medium">
          ⏳ Procesando...
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
        <h4 className="font-semibold text-blue-800">💡 Plan de Acción:</h4>
        <ol className="text-sm text-blue-700 mt-2 space-y-1">
          <li><strong>1.</strong> Usar "🔍 Diagnosticar" para ver qué columnas existen</li>
          <li><strong>2.</strong> Si faltan columnas, usar "🔧 Ejecutar Migración Manual"</li>
          <li><strong>3.</strong> Verificar nuevamente con diagnóstico</li>
          <li><strong>4.</strong> Si persiste el problema, agregar columnas desde Supabase Dashboard</li>
        </ol>
      </div>
    </div>
  );
};