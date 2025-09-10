import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { planStructureService } from '../../services/planStructureService';
import { plansService } from '../../services/hybridServices';
import { useAuth } from '../../contexts/AuthContext';

export const SimpleSupabaseTest: React.FC = () => {
  const { user } = useAuth();
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const clearResults = () => {
    setResults([]);
  };

  const testConnection = async () => {
    try {
      setIsLoading(true);
      addResult('🔌 Probando conexión a Supabase...');
      
      const { data, error } = await supabase.from('plans').select('count', { count: 'exact' });
      
      if (error) {
        addResult(`❌ Error de conexión: ${error.message}`);
      } else {
        addResult(`✅ Conexión exitosa. Hay ${data?.length || 0} planes en la base de datos`);
      }
    } catch (error: unknown) {
      addResult(`❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testSimplePlanCreation = async () => {
    try {
      setIsLoading(true);
      addResult('🏗️ Probando creación de plan simple...');
      
      if (!user) {
        addResult('❌ Error: No hay usuario autenticado');
        return;
      }
      
      const simplePlan = {
        name: `Plan Test ${Date.now()}`,
        description: 'Plan de prueba creado desde la aplicación',
        weeks: 4,  // Cambiado de duration_weeks a weeks
        target_days: 4,  // Agregado target_days
        difficulty: 'Scaled',  // Cambiado de intermediate a Scaled
        is_public: false,  // Cambiado de is_published a is_public
        created_by: user.id  // Agregado created_by requerido
      };
      
      addResult('📋 Datos a insertar: ' + JSON.stringify(simplePlan, null, 2));

      const { data, error } = await supabase
        .from('plans')
        .insert([simplePlan])
        .select()
        .single();

       if (error) {
         addResult(`❌ Error al crear plan: ${error.message}`);
         addResult(`📋 Código de error: ${error.code}`);
         addResult(`📋 Detalles: ${error.details || 'N/A'}`);
         return;
       }

       addResult(`✅ Plan creado exitosamente con ID: ${data.id}`);
       addResult(`📋 Plan: ${JSON.stringify(data, null, 2)}`);
       
    } catch (error: unknown) {
      addResult(`❌ Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testCompleteStructure = async () => {
    try {
      setIsLoading(true);
      addResult('🏗️ Probando creación de estructura completa...');
      
      const testPlan = {
        title: `Plan Completo ${Date.now()}`,
        description: 'Plan con estructura completa - semanas automáticas',
        duration_weeks: 3,
        difficulty: 'beginner',
        workout_days: ['monday', 'wednesday', 'friday'],
        is_public: false
      };
      
      addResult('📋 Creando plan con estructura automática...');
      
      // Usar el servicio híbrido que automáticamente crea las semanas
      const result = await plansService.createPlan(testPlan);
      
      addResult(`✅ Plan con estructura creado exitosamente!`);
      addResult(`📋 Plan ID: ${result.id}`);
      addResult(`📋 Semanas programadas: ${result.duration_weeks}`);
      addResult(`📋 Estructura semanas: ${result.weeks_data?.length || 0} semanas`);
      
      if (result.weeks_data) {
        result.weeks_data.forEach((week: any) => {
          addResult(`  📅 Semana ${week.weekNumber}: ${week.wods?.length || 0} WODs`);
        });
      }
      
      // Ahora obtener la estructura completa desde la base de datos
      addResult('🔍 Verificando estructura en base de datos...');
      const structureResult = await planStructureService.getPlanWithStructure(result.id);
      
      addResult(`📋 Semanas en BD: ${structureResult.weeks_data?.length || 0}`);
      
    } catch (error: unknown) {
      addResult(`❌ Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testGetPlansWithStructure = async () => {
    try {
      setIsLoading(true);
      addResult('📋 Obteniendo planes con estructura...');
      
      const plans = await plansService.getPlans();
      
      addResult(`✅ Se encontraron ${plans.length} planes`);
      
      plans.forEach((plan: any) => {
        addResult(`📋 Plan: ${plan.name} (${plan.weeks_data?.length || 0} semanas)`);
        if (plan.weeks_data) {
          plan.weeks_data.forEach((week: any) => {
            addResult(`  📅 Semana ${week.weekNumber} - ${week.wods?.length || 0} WODs`);
          });
        }
      });
      
    } catch (error: unknown) {
      addResult(`❌ Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md max-w-4xl mx-auto mt-4">
      <h3 className="text-lg font-bold mb-4">🧪 Test de Supabase & Estructura de Planes</h3>
      
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={testConnection}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          Probar Conexión
        </button>
        
        <button
          onClick={testSimplePlanCreation}
          disabled={isLoading}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          Crear Plan Simple
        </button>
        
        <button
          onClick={testCompleteStructure}
          disabled={isLoading}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          Crear Plan + Semanas
        </button>
        
        <button
          onClick={testGetPlansWithStructure}
          disabled={isLoading}
          className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
        >
          Ver Planes
        </button>
        
        <button
          onClick={clearResults}
          disabled={isLoading}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
        >
          Limpiar
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded-lg h-96 overflow-y-auto">
        <pre className="text-sm font-mono whitespace-pre-wrap">
          {results.length === 0 ? '🕒 Resultados aparecerán aquí...' : results.join('\n')}
        </pre>
      </div>
      
      {isLoading && (
        <div className="mt-2 text-blue-600 font-medium">
          ⏳ Procesando...
        </div>
      )}
    </div>
  );
};
