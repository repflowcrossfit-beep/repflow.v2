import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Users, Calendar, Target, Play, ChevronRight, ArrowLeft, Trash2 } from 'lucide-react';
import { EnhancedPlan } from '../types/enhancedTrainingTypes';
import { enhancedPlansUIService } from '../services/enhancedPlansUIService';
import { planStructureService } from '../services/planStructureService';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { WeekCard } from '../components/training/WeekCard';
import { SessionCreationModal } from '../components/session/SessionCreationModal';
import { WorkoutBuilderModal } from '../components/workout/WorkoutBuilderModal';
import { WOD } from '../types';
import DatabaseMigrator from '../components/debug/DatabaseMigrator';

interface PlansProps {
  onCreatePlan: () => void;
  onCreateWOD: () => void;
  onStartWOD: (wod: WOD) => void;
  onEditPlan: (plan: EnhancedPlan) => void;
  onStartPlan: (plan: EnhancedPlan) => void;
  onDeletePlan?: (plan: EnhancedPlan) => Promise<{ success: boolean } | void>;
  onExerciseClick?: (movementId: string) => void;
}

const Plans: React.FC<PlansProps> = ({
  onCreatePlan,
  onCreateWOD,
  onStartWOD,
  onStartPlan,
  onDeletePlan,
  onExerciseClick
}) => {
  const [plans, setPlans] = useState<EnhancedPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingPlanId, setDeletingPlanId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<EnhancedPlan | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [workoutBuilderOpen, setWorkoutBuilderOpen] = useState(false);
  const [selectedWeekForSession, setSelectedWeekForSession] = useState<{
    weekId: string;
    dayOfWeek: number;
    weekNumber: number;
  } | null>(null);
  const [createdSession, setCreatedSession] = useState<{
    id: string;
    sessionName: string;
    dayOfWeek: string;
    weekNumber: number;
  } | null>(null);
  
  // Estado para la sesión que se está editando
  const [editingSession, setEditingSession] = useState<any | null>(null);
  
  // Estado para forzar re-render cuando se eliminan sesiones
  const [refreshKey, setRefreshKey] = useState(0);

  // Debug: Log estados de modales solo cuando cambian
  console.log('🔍 Estados importantes:', { 
    sessionModalOpen, 
    workoutBuilderOpen,
    hasCreatedSession: !!createdSession
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const data = await enhancedPlansUIService.getPlansWithStructure();
      setPlans(data);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (plan: EnhancedPlan) => {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar el plan "${plan.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      setDeletingPlanId(plan.id); // Indicar que se está borrando este plan
      
      // Si hay una función de callback para borrar desde el componente padre
      if (onDeletePlan) {
        await onDeletePlan(plan);
        // Recargar la lista de planes después del borrado exitoso
        await loadPlans();
        
        // Si el plan borrado era el seleccionado, volver a la vista de lista
        if (selectedPlan?.id === plan.id) {
          setSelectedPlan(null);
          setViewMode('list');
        }
      } else {
        // Implementar borrado directo aquí
        await supabase.from('plans').delete().eq('id', plan.id);
        
        // Recargar la lista de planes
        await loadPlans();
        
        // Si el plan borrado era el seleccionado, volver a la vista de lista
        if (selectedPlan?.id === plan.id) {
          setSelectedPlan(null);
          setViewMode('list');
        }
      }
    } catch (error) {
      console.error('Error deleting plan:', error);
      alert('Error al eliminar el plan: ' + (error as Error).message);
    } finally {
      setDeletingPlanId(null); // Limpiar el estado de borrado
    }
  };

  const handleAddWeek = async (planId: string) => {
    try {
      await planStructureService.addWeekToPlan(planId);
      
      // Recargar los planes para mostrar la nueva semana
      await loadPlans();
      
      // Actualizar el plan seleccionado
      if (selectedPlan) {
        const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
        const updatedPlan = updatedPlans.find(p => p.id === planId);
        if (updatedPlan) {
          setSelectedPlan(updatedPlan);
        }
      }
    } catch (error) {
      console.error('Error adding week:', error);
      alert('Error al agregar la semana: ' + (error as Error).message);
    }
  };

  // Función para abrir el modal de creación de sesión
  const handleAddSession = (weekId: string, dayOfWeek: number) => {
    console.log('🎯 handleAddSession llamada:', { weekId, dayOfWeek });
    const week = selectedPlan?.plan_weeks?.find(w => w.id === weekId);
    console.log('📅 Semana encontrada:', week);
    if (week) {
      setSelectedWeekForSession({
        weekId,
        dayOfWeek,
        weekNumber: week.week_number
      });
      console.log('✅ Abriendo modal de sesión');
      setSessionModalOpen(true);
    } else {
      console.error('❌ No se encontró la semana');
    }
  };

  // Función para verificar si ya existe una sesión para ese día
  const checkExistingSession = async (weekId: string, dayOfWeek: number) => {
    try {
      const { data, error } = await supabase
        .from('training_sessions')
        .select('*')
        .eq('plan_week_id', weekId)
        .eq('day_of_week', dayOfWeek)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows found, lo cual está bien
        console.error('Error checking existing session:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in checkExistingSession:', error);
      return null;
    }
  };

  // Función para mostrar opciones cuando ya existe una sesión
  const showSessionExistsDialog = async (existingSession: { id: string; session_name: string; session_description?: string }, dayName: string): Promise<'edit' | 'delete' | 'replace' | 'cancel'> => {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
      `;

      const dialog = document.createElement('div');
      dialog.style.cssText = `
        background: white;
        padding: 24px;
        border-radius: 12px;
        max-width: 500px;
        margin: 20px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      `;

      dialog.innerHTML = `
        <h3 style="margin: 0 0 16px 0; color: #1a1a1a;">⚠️ Sesión Existente</h3>
        <p style="margin: 0 0 20px 0; line-height: 1.5; color: #666;">
          Ya existe una sesión para <strong>${dayName}</strong>:<br>
          <strong>"${existingSession.session_name}"</strong>
        </p>
        <p style="margin: 0 0 24px 0; color: #666;">¿Qué quieres hacer?</p>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button id="edit-btn" style="flex: 1; padding: 10px 16px; background: #10b981; color: white; border: none; border-radius: 6px; cursor: pointer;">✏️ Editar</button>
          <button id="delete-btn" style="flex: 1; padding: 10px 16px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer;">🗑️ Eliminar</button>
          <button id="replace-btn" style="flex: 1; padding: 10px 16px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer;">🔄 Reemplazar</button>
          <button id="cancel-btn" style="flex: 1; padding: 10px 16px; background: #6b7280; color: white; border: none; border-radius: 6px; cursor: pointer;">❌ Cancelar</button>
        </div>
      `;

      modal.appendChild(dialog);
      document.body.appendChild(modal);

      const cleanup = () => document.body.removeChild(modal);

      dialog.querySelector('#edit-btn')?.addEventListener('click', () => {
        cleanup();
        resolve('edit');
      });

      dialog.querySelector('#delete-btn')?.addEventListener('click', () => {
        const confirmDelete = confirm('¿Estás seguro de que quieres eliminar esta sesión?');
        if (confirmDelete) {
          cleanup();
          resolve('delete');
        }
      });

      dialog.querySelector('#replace-btn')?.addEventListener('click', () => {
        cleanup();
        resolve('replace');
      });

      dialog.querySelector('#cancel-btn')?.addEventListener('click', () => {
        cleanup();
        resolve('cancel');
      });

      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          cleanup();
          resolve('cancel');
        }
      });
    });
  };

  // Función para eliminar una sesión
  const handleDeleteSession = async (sessionId: string) => {
    try {
      console.log('🗑️ Iniciando borrado de sesión:', sessionId);
      
      const { error } = await supabase
        .from('training_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) {
        console.error('❌ Error deleting session:', error);
        alert('Error al eliminar la sesión: ' + error.message);
        return;
      }

      console.log('✅ Session deleted successfully');
      
      // Recargar los planes para mostrar los cambios
      console.log('🔄 Recargando planes...');
      await loadPlans();
      
      // Si hay un plan seleccionado, actualizarlo también
      if (selectedPlan) {
        console.log('🔄 Actualizando plan seleccionado...');
        const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
        const updatedPlan = updatedPlans.find(p => p.id === selectedPlan.id);
        if (updatedPlan) {
          setSelectedPlan(updatedPlan);
          console.log('✅ Plan seleccionado actualizado');
        }
      }
      
      console.log('✅ Recarga completa');
      
      // Forzar re-render de componentes
      setRefreshKey(prev => prev + 1);
      
      alert('Sesión eliminada exitosamente');
      
    } catch (error) {
      console.error('❌ Error in handleDeleteSession:', error);
      alert('Error al eliminar la sesión');
    }
  };

  // Función para editar una sesión
  const handleEditSession = async (session: any) => {
    try {
      console.log('🖊️ Editing session:', session);
      
      // Configurar el estado para editar la sesión existente
      setEditingSession(session);
      setWorkoutBuilderOpen(true);
      
    } catch (error) {
      console.error('❌ Error in handleEditSession:', error);
      alert('Error al editar la sesión');
    }
  };

  // Función para actualizar la fecha de una sesión
  const handleUpdateSessionDate = async (sessionId: string, newDate: string | null) => {
    try {
      console.log('📅 Updating session date:', { sessionId, newDate });
      
      const { error } = await supabase
        .from('training_sessions')
        .update({ scheduled_date: newDate })
        .eq('id', sessionId);

      if (error) {
        console.error('❌ Error updating session date:', error);
        alert('Error al actualizar la fecha: ' + error.message);
        return;
      }

      console.log('✅ Session date updated successfully');
      
      // Refrescar la vista para mostrar los cambios
      await loadPlans();
      setRefreshKey(prev => prev + 1);
      
    } catch (error) {
      console.error('❌ Error in handleUpdateSessionDate:', error);
      alert('Error al actualizar la fecha');
    }
  };

  // Función para crear la sesión de entrenamiento
  const handleCreateSession = async (sessionData: {
    sessionName: string;
    sessionDescription: string;
    duration: number;
    scheduledDate?: string;
  }) => {
    console.log('🏗️ handleCreateSession llamada:', sessionData);
    if (!selectedWeekForSession) {
      console.error('❌ No hay selectedWeekForSession');
      return;
    }

    try {
      // Primero verificar si ya existe una sesión para este día
      console.log('🔍 Verificando sesión existente...');
      const existingSession = await checkExistingSession(
        selectedWeekForSession.weekId, 
        selectedWeekForSession.dayOfWeek
      );

      if (existingSession) {
        console.log('⚠️ Ya existe una sesión para este día:', existingSession);
        const dayName = getDayNameInSpanish(selectedWeekForSession.dayOfWeek);
        const action = await showSessionExistsDialog(existingSession, dayName);
        
        if (action === 'cancel') {
          console.log('❌ Usuario canceló la operación');
          return;
        } else if (action === 'edit') {
          console.log('✏️ Usuario quiere editar la sesión existente');
          // Abrir el WorkoutBuilder con los datos de la sesión existente
          setCreatedSession({
            id: existingSession.id,
            sessionName: existingSession.session_name,
            dayOfWeek: getDayNameInSpanish(selectedWeekForSession.dayOfWeek),
            weekNumber: selectedWeekForSession.weekNumber
          });
          setWorkoutBuilderOpen(true);
          return;
        } else if (action === 'delete') {
          console.log('🗑️ Usuario quiere eliminar la sesión existente');
          await handleDeleteSession(existingSession.id);
          return;
        } else if (action === 'replace') {
          console.log('🔄 Usuario quiere reemplazar la sesión existente');
          // Continuar con la lógica de eliminación y creación
        }

        // Si llegamos aquí, es porque el usuario eligió 'replace'
        // Eliminar la sesión existente antes de crear la nueva
        console.log('🗑️ Eliminando sesión existente...');
        const { error: deleteError } = await supabase
          .from('training_sessions')
          .delete()
          .eq('id', existingSession.id);

        if (deleteError) {
          console.error('❌ Error eliminando sesión existente:', deleteError);
          alert('Error al eliminar el entrenamiento existente: ' + deleteError.message);
          return;
        }
      }

      console.log('📤 Enviando datos a Supabase...');
      console.log('📅 Datos de la sesión antes de guardar:', {
        plan_week_id: selectedWeekForSession.weekId,
        day_of_week: selectedWeekForSession.dayOfWeek,
        session_name: sessionData.sessionName,
        session_description: sessionData.sessionDescription,
        estimated_duration_minutes: sessionData.duration,
        scheduled_date: sessionData.scheduledDate,
        scheduled_date_type: typeof sessionData.scheduledDate,
        scheduled_date_value: JSON.stringify(sessionData.scheduledDate)
      });
      
      const { data, error } = await supabase
        .from('training_sessions')
        .insert({
          plan_week_id: selectedWeekForSession.weekId,
          day_of_week: selectedWeekForSession.dayOfWeek,
          session_name: sessionData.sessionName,
          session_description: sessionData.sessionDescription,
          estimated_duration_minutes: sessionData.duration,
          scheduled_date: sessionData.scheduledDate || null,
          order_index: 1,
          is_rest_day: false
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Error de Supabase:', error);
        alert('Error al crear la sesión: ' + error.message);
        return; // No hacer throw, solo return
      }

      console.log('✅ Sesión creada exitosamente:', data);

      // Guardar la información de la sesión creada
      const sessionInfo = {
        id: data.id,
        sessionName: sessionData.sessionName,
        dayOfWeek: getDayNameInSpanish(selectedWeekForSession.dayOfWeek),
        weekNumber: selectedWeekForSession.weekNumber
      };
      
      console.log('� Guardando información de sesión:', sessionInfo);
      setCreatedSession(sessionInfo);

      console.log('🔄 Cerrando modal de sesión...');
      // Cerrar el modal de creación de sesión
      setSessionModalOpen(false);
      setSelectedWeekForSession(null);

      console.log('🎯 Abriendo WorkoutBuilder...');
      // Abrir el modal de construcción de entrenamiento
      setWorkoutBuilderOpen(true);
      
    } catch (error) {
      console.error('💥 Error al crear la sesión:', error);
      alert('Error al crear la sesión: ' + (error as Error).message);
    }
  };

  // Función para guardar el entrenamiento con bloques y ejercicios
  const handleSaveWorkout = async (blocks: {
    id: string;
    type: string;
    name: string;
    description: string;
    duration: number;
    exercises: {
      id: string;
      name: string;
      movement_id?: string;
      sets?: string;
      reps?: string;
      weight?: string;
      distance?: string;
      time?: string;
      notes?: string;
    }[];
    rounds?: number;
    restBetweenRounds?: number;
  }[]) => {
    const targetSession = editingSession || createdSession;
    
    if (!targetSession) {
      console.error('❌ No hay sesión para guardar el entrenamiento');
      return;
    }

    const isEditing = !!editingSession;
    console.log(`💾 ${isEditing ? 'Editando' : 'Creando'} entrenamiento:`);
    console.log('📝 Sesión:', targetSession);
    console.log('🏗️ Bloques a guardar:', blocks);

    try {
      // Si estamos editando, eliminar los bloques y ejercicios existentes
      if (isEditing) {
        console.log('🗑️ Eliminando bloques existentes...');
        const { error: deleteError } = await supabase
          .from('training_blocks')
          .delete()
          .eq('training_session_id', targetSession.id);
        
        if (deleteError) {
          console.error('❌ Error eliminando bloques existentes:', deleteError);
          throw deleteError;
        }
        
        console.log('✅ Bloques existentes eliminados');
      }

      // Crear los bloques de entrenamiento
      for (const [blockIndex, block] of blocks.entries()) {
        console.log(`🔧 Creando bloque ${blockIndex + 1}:`, block);
        
        const { data: blockData, error: blockError } = await supabase
          .from('training_blocks')
          .insert({
            training_session_id: targetSession.id,
            block_type: block.type,
            block_name: block.name,
            block_description: block.description,
            duration_minutes: block.duration,
            order_index: blockIndex + 1,
            rounds: block.rounds || 1,
            rest_between_exercises: block.restBetweenRounds || 60,
            equipment_required: ''
          })
          .select()
          .single();

        if (blockError) {
          console.error('❌ Error creando bloque:', blockError);
          throw blockError;
        }

        console.log('✅ Bloque creado exitosamente:', blockData);

        // Crear los ejercicios del bloque
        for (const [exerciseIndex, exercise] of block.exercises.entries()) {
          console.log(`💪 Creando ejercicio ${exerciseIndex + 1} del bloque ${blockIndex + 1}:`, exercise);
          
          const { error: exerciseError } = await supabase
            .from('block_exercises')
            .insert({
              training_block_id: blockData.id,
              movement_id: exercise.movement_id || null,
              exercise_name: exercise.name || 'Ejercicio sin nombre',
              sets: exercise.sets ? parseInt(exercise.sets) : null,
              reps: exercise.reps || '',
              weight: exercise.weight || '',
              time: exercise.time || '',
              rest_seconds: 60,
              order_index: exerciseIndex + 1,
              notes: exercise.notes || ''
            });

          if (exerciseError) {
            console.error('❌ Error creando ejercicio:', exerciseError);
            throw exerciseError;
          }
          
          console.log('✅ Ejercicio creado exitosamente');
        }
        
        console.log(`🎯 Bloque ${blockIndex + 1} completado con ${block.exercises.length} ejercicios`);
      }

      console.log('Entrenamiento guardado exitosamente');
      
      // Recargar los planes para mostrar el nuevo entrenamiento
      await loadPlans();
      
      // Actualizar el plan seleccionado con la estructura completa
      if (selectedPlan) {
        console.log('🔄 Recargando plan seleccionado:', selectedPlan.id);
        const updatedPlan = await enhancedPlansUIService.getPlanWithStructure(selectedPlan.id);
        if (updatedPlan) {
          console.log('✅ Plan actualizado con nuevas sesiones:', updatedPlan);
          setSelectedPlan(updatedPlan);
        } else {
          console.error('❌ No se pudo recargar el plan seleccionado');
        }
      }

      // Cerrar el modal y limpiar estados
      setWorkoutBuilderOpen(false);
      setCreatedSession(null);
      
      // Forzar re-render de componentes
      setRefreshKey(prev => prev + 1);
      
    } catch (error) {
      console.error('Error al guardar el entrenamiento:', error);
      alert('Error al guardar el entrenamiento: ' + (error as Error).message);
      throw error;
    }
  };

  const filteredPlans = plans.filter(plan =>
    plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    plan.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDayNameInSpanish = (dayNumber: number): string => {
    const dayNamesSpanish = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return dayNamesSpanish[dayNumber] || 'Día desconocido';
  };

  if (viewMode === 'detail' && selectedPlan) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        {/* Header del plan detallado */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => setViewMode('list')}
              variant="ghost"
              size="sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a Planes
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{selectedPlan.name}</h1>
              <p className="text-gray-600 mt-1">{selectedPlan.description}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Badge variant="primary">
              {selectedPlan.weeks} semanas
            </Badge>
            <Badge variant="success">
              {selectedPlan.target_days} días/semana
            </Badge>
            <Badge variant="default">
              {selectedPlan.difficulty}
            </Badge>
            <Button
              onClick={() => handleDeletePlan(selectedPlan)}
              variant="outline"
              size="sm"
              className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
              disabled={deletingPlanId === selectedPlan.id}
            >
              {deletingPlanId === selectedPlan.id ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar Plan
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Estadísticas del plan */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Semanas</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedPlan.plan_weeks?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Sesiones</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedPlan.plan_weeks?.reduce((total, week) => 
                      total + (week.training_sessions?.length || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Play className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Bloques</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedPlan.plan_weeks?.reduce((total, week) => 
                      total + (week.training_sessions?.reduce((sessionTotal, session) => 
                        sessionTotal + (session.training_blocks?.length || 0), 0) || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Ejercicios</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedPlan.plan_weeks?.reduce((total, week) => 
                      total + (week.training_sessions?.reduce((sessionTotal, session) => 
                        sessionTotal + (session.training_blocks?.reduce((blockTotal, block) => 
                          blockTotal + (block.block_exercises?.length || 0), 0) || 0), 0) || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lista de semanas */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Semanas del Plan</h2>
            <Button onClick={() => handleAddWeek(selectedPlan.id)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Nueva Semana
            </Button>
          </div>

          {selectedPlan.plan_weeks && selectedPlan.plan_weeks.length > 0 ? (
            selectedPlan.plan_weeks
              .sort((a, b) => a.week_number - b.week_number)
              .map((week) => (
                <WeekCard
                  key={`${week.id}-${week.training_sessions?.length || 0}-${refreshKey}`}
                  week={week}
                  onEditSession={handleEditSession}
                  onDeleteSession={handleDeleteSession}
                  onExerciseClick={onExerciseClick}
                  onStartSession={(session) => {
                    // Convert TrainingSession to WOD format for compatibility
                    const mockWOD: WOD = {
                      id: session.id,
                      title: session.session_name,
                      description: session.session_description || '',
                      blocks: [],
                      tags: [],
                      difficulty: 'RX',
                      createdAt: new Date(session.created_at),
                      createdBy: 'user',
                      created_by: 'user',
                      created_at: session.created_at,
                      updated_at: session.updated_at
                    };
                    onStartWOD(mockWOD);
                  }}
                  onAddSession={handleAddSession}
                  onUpdateSessionDate={handleUpdateSessionDate}
                />
              ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay semanas configuradas
                </h3>
                <p className="text-gray-600 mb-4">
                  Agrega la primera semana para comenzar a estructurar tu plan de entrenamiento.
                </p>
                <Button onClick={() => handleAddWeek(selectedPlan.id)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Primera Semana
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Modal de creación de sesión */}
        <SessionCreationModal
          isOpen={sessionModalOpen}
          onClose={() => {
            console.log('🚪 Cerrando SessionCreationModal');
            setSessionModalOpen(false);
            setSelectedWeekForSession(null);
          }}
          onCreateSession={handleCreateSession}
          dayOfWeek={getDayNameInSpanish(selectedWeekForSession?.dayOfWeek || 1).toLowerCase()}
          weekNumber={selectedWeekForSession?.weekNumber || 1}
        />

        {/* Modal de construcción de entrenamiento */}
        <WorkoutBuilderModal
          isOpen={workoutBuilderOpen}
          onClose={() => {
            console.log('🚪 Cerrando WorkoutBuilderModal');
            setWorkoutBuilderOpen(false);
            setCreatedSession(null);
            setEditingSession(null);
          }}
          onSaveWorkout={handleSaveWorkout}
          sessionName={editingSession?.session_name || createdSession?.sessionName || ''}
          dayOfWeek={editingSession ? enhancedPlansUIService.getDayName(editingSession.day_of_week) : (createdSession?.dayOfWeek || '')}
          weekNumber={editingSession?.plan_week?.week_number || createdSession?.weekNumber || 1}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Planes de Entrenamiento</h1>
          <p className="text-gray-600 mt-2">
            Gestiona tus planes de entrenamiento estructurados por semanas, sesiones y bloques
          </p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <Button onClick={onCreateWOD} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo WOD
          </Button>
          <Button onClick={onCreatePlan}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Plan
          </Button>
        </div>
      </div>

      {/* Componente temporal para migración de base de datos */}
      <div className="mb-6">
        <DatabaseMigrator />
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar planes de entrenamiento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Lista de planes */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Cargando planes...</p>
        </div>
      ) : filteredPlans.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {plans.length === 0 ? 'No hay planes creados' : 'No se encontraron planes'}
            </h3>
            <p className="text-gray-600 mb-4">
              {plans.length === 0 
                ? 'Crea tu primer plan de entrenamiento para comenzar.'
                : 'Intenta con otros términos de búsqueda.'
              }
            </p>
            {plans.length === 0 && (
              <Button onClick={onCreatePlan}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Primer Plan
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <Card key={plan.id} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {plan.description}
                    </p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="primary">
                    {plan.weeks} semanas
                  </Badge>
                  <Badge variant="success">
                    {plan.target_days} días/semana
                  </Badge>
                  <Badge variant="default">
                    {plan.difficulty}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center mb-4">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {plan.plan_weeks?.length || 0}
                    </p>
                    <p className="text-xs text-gray-600">Semanas</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {plan.plan_weeks?.reduce((total, week) => 
                        total + (week.training_sessions?.length || 0), 0) || 0}
                    </p>
                    <p className="text-xs text-gray-600">Sesiones</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">
                      {plan.plan_weeks?.reduce((total, week) => 
                        total + (week.training_sessions?.reduce((sessionTotal, session) => 
                          sessionTotal + (session.training_blocks?.length || 0), 0) || 0), 0) || 0}
                    </p>
                    <p className="text-xs text-gray-600">Bloques</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button
                    onClick={() => {
                      setSelectedPlan(plan);
                      setViewMode('detail');
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Ver Detalles
                  </Button>
                  
                  <Button
                    onClick={() => onStartPlan(plan)}
                    className="w-full"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Iniciar Plan
                  </Button>

                  <Button
                    onClick={() => handleDeletePlan(plan)}
                    variant="outline"
                    className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                    disabled={deletingPlanId === plan.id}
                  >
                    {deletingPlanId === plan.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Eliminar Plan
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Plans;
