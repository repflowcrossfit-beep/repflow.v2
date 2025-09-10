// Versión alternativa que usa las tablas existentes de Supabase
import { supabase } from '../lib/supabase';

export const handleSaveWorkoutAlternative = async (
  blocks: any[], 
  createdSession: any,
  loadPlans: () => Promise<void>,
  setSelectedPlan: (plan: any) => void,
  selectedPlan: any,
  setWorkoutBuilderOpen: (open: boolean) => void,
  setCreatedSession: (session: any) => void
) => {
  try {
    console.log('💾 Guardando entrenamiento con estructura alternativa...');

    // 1. Crear un WOD para representar la sesión
    const { data: wodData, error: wodError } = await supabase
      .from('wods')
      .insert({
        title: createdSession.sessionName,
        description: createdSession.sessionDescription || `Entrenamiento para ${createdSession.dayOfWeek}`,
        difficulty: 'Scaled',
        tags: [createdSession.dayOfWeek, 'plan-session'],
        is_public: false,
        created_by: (await supabase.auth.getUser()).data.user?.id
      })
      .select()
      .single();

    if (wodError) {
      throw wodError;
    }

    console.log('WOD creado:', wodData);

    // 2. Crear bloques del WOD
    for (const [blockIndex, block] of blocks.entries()) {
      const { data: blockData, error: blockError } = await supabase
        .from('wod_blocks')
        .insert({
          wod_id: wodData.id,
          type: block.type,
          title: block.name,
          description: block.description,
          duration: block.duration ? block.duration * 60 : null, // convertir a segundos
          rounds: block.rounds || null,
          order_index: blockIndex
        })
        .select()
        .single();

      if (blockError) {
        throw blockError;
      }

      // 3. Crear ejercicios del bloque
      for (const [exerciseIndex, exercise] of block.exercises.entries()) {
        const { error: exerciseError } = await supabase
          .from('wod_exercises')
          .insert({
            block_id: blockData.id,
            movement_id: null, // Como no tenemos referencia a movements, lo dejamos null
            reps: exercise.reps ? parseInt(exercise.reps) : null,
            weight: exercise.weight ? parseFloat(exercise.weight) : null,
            duration: exercise.time ? parseInt(exercise.time) : null,
            distance: null, // No tenemos distance en nuestros ejercicios
            rx_description: `${exercise.name} - ${exercise.reps || ''} ${exercise.weight || ''} ${exercise.time || ''}`.trim(),
            scaled_description: exercise.notes || '',
            order_index: exerciseIndex
          });

        if (exerciseError) {
          throw exerciseError;
        }
      }
    }

    // 4. Asociar el WOD con el plan usando plan_wods si existe esa tabla
    // O simplemente mantener la referencia por ahora

    console.log('✅ Entrenamiento guardado exitosamente usando WODs');
    
    // Recargar los planes
    await loadPlans();
    
    // Actualizar el plan seleccionado
    if (selectedPlan) {
      // Aquí tendríamos que actualizar la lógica para mostrar los WODs como sesiones
      // Por ahora mantenermos la estructura existente
    }

    // Cerrar el modal y limpiar estados
    setWorkoutBuilderOpen(false);
    setCreatedSession(null);
    
  } catch (error) {
    console.error('Error al guardar el entrenamiento:', error);
    alert('Error al guardar el entrenamiento: ' + (error as Error).message);
    throw error;
  }
};
