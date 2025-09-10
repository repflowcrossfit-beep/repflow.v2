import React, { useState, useEffect } from 'react';
import { Save, Plus, Clock, Target, ArrowLeft, Copy, Trash2 } from 'lucide-react';
import { WOD, WODBlock, Exercise, Movement, TimerPreset } from '../types';
import { storage } from '../data/storage';
import { wodService } from '../lib/supabase';
import { getExercisesByBlockType, exerciseOptionToMovement } from '../data/exercisesByCategory';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { ExerciseSelector } from '../components/workout/ExerciseSelector';

interface WorkoutTemplate {
  id: string;
  name: string;
  description: string;
  dominantType: 'strength' | 'cardio' | 'gymnastics' | 'mixed';
  blocks: Omit<WODBlock, 'id' | 'exercises'>[];
  estimatedDuration: number; // minutes
}

const workoutTemplates: WorkoutTemplate[] = [
  {
    id: 'strength-metcon',
    name: 'Fuerza + Metcon',
    description: 'Trabajo de fuerza seguido de acondicionamiento',
    dominantType: 'strength',
    estimatedDuration: 60,
    blocks: [
      { type: 'warmup', title: 'Calentamiento', duration: 600, description: 'Movilidad y activación' },
      { type: 'strength', title: 'Fuerza', duration: 1800, description: 'Ejercicio principal de fuerza' },
      { type: 'amrap', title: 'Metcon', duration: 900, description: 'Acondicionamiento metabólico' },
      { type: 'cooldown', title: 'Enfriamiento', duration: 300, description: 'Estiramientos y movilidad' }
    ]
  },
  {
    id: 'gymnastics-metcon',
    name: 'Gimnásticos + Metcon',
    description: 'Trabajo técnico seguido de acondicionamiento',
    dominantType: 'gymnastics',
    estimatedDuration: 60,
    blocks: [
      { type: 'warmup', title: 'Calentamiento', duration: 600, description: 'Movilidad específica' },
      { type: 'skill', title: 'Técnica Gimnástica', duration: 1200, description: 'Trabajo de habilidades' },
      { type: 'fortime', title: 'Metcon', duration: 900, description: 'WOD For Time' },
      { type: 'cooldown', title: 'Enfriamiento', duration: 300, description: 'Estiramientos' }
    ]
  },
  {
    id: 'oly-accessories',
    name: 'Oly + Accesorios',
    description: 'Levantamientos olímpicos y trabajo accesorio',
    dominantType: 'strength',
    estimatedDuration: 60,
    blocks: [
      { type: 'warmup', title: 'Calentamiento', duration: 900, description: 'Movilidad y técnica' },
      { type: 'strength', title: 'Levantamiento Olímpico', duration: 1800, description: 'Snatch, C&J o complejo' },
      { type: 'strength', title: 'Accesorios', duration: 900, description: 'Core y cadena posterior' },
      { type: 'cooldown', title: 'Enfriamiento', duration: 300, description: 'Movilidad' }
    ]
  },
  {
    id: 'conditioning',
    name: 'Conditioning Puro',
    description: 'Sesión enfocada en acondicionamiento',
    dominantType: 'cardio',
    estimatedDuration: 60,
    blocks: [
      { type: 'warmup', title: 'Calentamiento', duration: 600, description: 'Activación cardiovascular' },
      { type: 'amrap', title: 'Metcon Largo', duration: 2400, description: '20-40 minutos de trabajo' },
      { type: 'cooldown', title: 'Enfriamiento', duration: 600, description: 'Recuperación activa' }
    ]
  },
  {
    id: 'benchmark',
    name: 'Benchmark / Test',
    description: 'WODs de referencia o tests de fuerza',
    dominantType: 'mixed',
    estimatedDuration: 60,
    blocks: [
      { type: 'warmup', title: 'Calentamiento', duration: 900, description: 'Preparación específica' },
      { type: 'fortime', title: 'Test Principal', duration: 1800, description: 'Fran, Cindy, 1RM, etc.' },
      { type: 'strength', title: 'Trabajo Ligero', duration: 900, description: 'Accesorios o movilidad' },
      { type: 'cooldown', title: 'Enfriamiento', duration: 300, description: 'Recuperación' }
    ]
  }
];

interface WorkoutBuilderProps {
  onSave: (wod: WOD) => void;
  onBack: () => void;
  editingWOD?: WOD;
}

export const WorkoutBuilder: React.FC<WorkoutBuilderProps> = ({ onSave, onBack, editingWOD }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);
  const [workoutData, setWorkoutData] = useState<Partial<WOD>>({
    title: '',
    description: '',
    difficulty: 'Scaled',
    timeCap: 3600, // 1 hour
    tags: [],
    blocks: []
  });
  const [keyExercise, setKeyExercise] = useState<Movement | null>(null);
  const [currentStep, setCurrentStep] = useState<'template' | 'general' | 'blocks' | 'review'>('template');
  const [movements] = useState<Movement[]>(storage.getMovements());
  const [editingBlockIndex, setEditingBlockIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [selectedBlockForExercise, setSelectedBlockForExercise] = useState<number | null>(null);

  useEffect(() => {
    if (editingWOD) {
      setWorkoutData(editingWOD);
      setCurrentStep('general');
      // Try to find key exercise from first strength block
      const strengthBlock = editingWOD.blocks.find(b => b.type === 'strength');
      if (strengthBlock?.exercises?.[0]) {
        setKeyExercise(strengthBlock.exercises[0].movement);
      }
    }
  }, [editingWOD]);

  const selectTemplate = (template: WorkoutTemplate) => {
    setSelectedTemplate(template);
    setWorkoutData(prev => ({
      ...prev,
      blocks: template.blocks.map((block, index) => ({
        ...block,
        id: `block-${index}`,
        exercises: []
      })),
      timeCap: template.estimatedDuration * 60,
      tags: [template.dominantType]
    }));
    setCurrentStep('general');
  };

  const updateWorkoutData = (field: keyof WOD, value: any) => {
    setWorkoutData(prev => ({ ...prev, [field]: value }));
  };

  const updateBlock = (blockIndex: number, updates: Partial<WODBlock>) => {
    setWorkoutData(prev => ({
      ...prev,
      blocks: prev.blocks?.map((block, index) => 
        index === blockIndex ? { ...block, ...updates } : block
      ) || []
    }));
  };

    const addExerciseToBlock = (blockIndex: number, movement: Movement) => {
    const newExercise: Exercise = {
      id: `${Date.now()}`,
      movement: movement,
      reps: 10,
      sets: 1,
      restSeconds: 60
    };

    const updatedBlocks = [...(workoutData.blocks || [])];
    if (!updatedBlocks[blockIndex]) {
      updatedBlocks[blockIndex] = {
        id: `block-${blockIndex}`,
        name: `Block ${blockIndex + 1}`,
        type: 'warmup',
        timeCap: 0,
        exercises: []
      };
    }
    updatedBlocks[blockIndex].exercises = [...(updatedBlocks[blockIndex].exercises || []), newExercise];
    updateWorkoutData('blocks', updatedBlocks);
  };

  const handleExerciseSelected = (movement: Movement) => {
    if (selectedBlockForExercise !== null) {
      addExerciseToBlock(selectedBlockForExercise, movement);
      setShowExerciseSelector(false);
      setSelectedBlockForExercise(null);
    }
  };

  const removeExerciseFromBlock = (blockIndex: number, exerciseIndex: number) => {
    const block = workoutData.blocks?.[blockIndex];
    if (!block?.exercises) return;

    const updatedExercises = block.exercises.filter((_, index) => index !== exerciseIndex);
    updateBlock(blockIndex, { exercises: updatedExercises });
  };


  const duplicateWorkout = () => {
    const duplicated = {
      ...workoutData,
      id: `wod-${Date.now()}`,
      title: `${workoutData.title} (Copia)`,
      createdAt: new Date()
    };
    onSave(duplicated as WOD);
  };

  const saveWorkout = () => {
    if (!workoutData.title) {
      alert('Por favor, añade un título al entrenamiento');
      return;
    }

    saveToDatabase();
  };

  const saveToDatabase = async () => {
    setSaving(true);
    
    try {
      // Validar datos requeridos
      if (!workoutData.title?.trim()) {
        alert('El título del entrenamiento es requerido');
        setSaving(false);
        return;
      }

      // Preparar datos para Supabase
      const wodData = {
        title: workoutData.title.trim(),
        description: workoutData.description || '',
        time_cap: workoutData.timeCap || 3600,
        difficulty: workoutData.difficulty || 'Scaled',
        tags: workoutData.tags || [],
        blocks: (workoutData.blocks || []).map((block, blockIndex) => ({
          type: block.type || 'warmup',
          title: block.title || `Bloque ${blockIndex + 1}`,
          description: block.description || '',
          duration: block.duration || 0,
          rounds: block.rounds || 1,
          rest_between_sets: block.restBetweenSets || 0,
          target_rpe: block.targetRPE || 5,
          notes: block.notes || '',
          order_index: blockIndex,
          exercises: (block.exercises || []).map((exercise, exerciseIndex) => {
            // Verificar que el ejercicio tenga un movement válido
            if (!exercise.movement || !exercise.movement.id) {
              console.warn('Ejercicio sin movement válido, saltando:', exercise);
              return null;
            }
            
            return {
              movement_id: exercise.movement.id,
              reps: exercise.reps || 0,
              sets: exercise.sets || 1,
              weight: exercise.weight || 0,
              percentage: exercise.percentage || 0,
              distance: exercise.distance || 0,
              duration: exercise.duration || 0,
              order_index: exerciseIndex
            };
          }).filter(ex => ex !== null) // Filtrar ejercicios nulos
        }))
      };

      console.log('Enviando datos a Supabase:', wodData);

      // Guardar en Supabase
      const savedWOD = await wodService.createWOD(wodData);
      
      // También guardar en localStorage para compatibilidad
      const localWOD: WOD = {
        id: savedWOD.id,
        title: savedWOD.title,
        description: savedWOD.description || '',
        blocks: workoutData.blocks || [],
        tags: savedWOD.tags || [],
        timeCap: savedWOD.time_cap || 3600,
        difficulty: savedWOD.difficulty,
        createdAt: new Date(savedWOD.created_at),
        createdBy: savedWOD.created_by,
        created_by: savedWOD.created_by,
        created_at: savedWOD.created_at,
        updated_at: savedWOD.updated_at || savedWOD.created_at
      };
      
      storage.addWOD(localWOD);
      
      alert('✅ WOD guardado correctamente en la base de datos');
      onSave(localWOD);
      
    } catch (error) {
      console.error('Error saving WOD:', error);
      alert('❌ Error al guardar el WOD. Revisa la conexión a Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const getTotalDuration = () => {
    return workoutData.blocks?.reduce((total, block) => total + (block.duration || 0), 0) || 0;
  };

  const getBlockTypeColor = (type: string) => {
    const colors = {
      warmup: 'bg-blue-100 text-blue-800',
      skill: 'bg-purple-100 text-purple-800',
      strength: 'bg-green-100 text-green-800',
      fortime: 'bg-orange-100 text-orange-800',
      amrap: 'bg-red-100 text-red-800',
      emom: 'bg-yellow-100 text-yellow-800',
      tabata: 'bg-pink-100 text-pink-800',
      interval: 'bg-indigo-100 text-indigo-800',
      cooldown: 'bg-gray-100 text-gray-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getBlockTypeLabel = (type: string) => {
    const labels = {
      warmup: 'Calentamiento',
      skill: 'Técnica',
      strength: 'Fuerza',
      fortime: 'For Time',
      amrap: 'AMRAP',
      emom: 'EMOM',
      tabata: 'Tabata',
      interval: 'Intervalos',
      cooldown: 'Enfriamiento',
    };
    return labels[type as keyof typeof labels] || type;
  };

  // Template Selection Step
  if (currentStep === 'template' && !editingWOD) {
    return (
      <>
        <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold">Crear Entrenamiento</h1>
            <div></div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Selecciona una Plantilla</h2>
            <p className="text-gray-600">Elige la estructura base para tu entrenamiento</p>
          </div>

          <div className="space-y-3">
            {workoutTemplates.map((template) => (
              <Card key={template.id} hover onClick={() => selectTemplate(template)}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      <p className="text-sm text-gray-600">{template.description}</p>
                    </div>
                    <Badge variant="outline">{template.estimatedDuration} min</Badge>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mt-3">
                    {template.blocks.map((block, index) => (
                      <Badge key={index} size="sm" className={getBlockTypeColor(block.type)}>
                        {getBlockTypeLabel(block.type)}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

        {/* Exercise Selector Modal */}
        {showExerciseSelector && selectedBlockForExercise !== null && (
          <ExerciseSelector
            blockType={workoutData.blocks?.[selectedBlockForExercise]?.type || 'warmup'}
            onSelectExercise={handleExerciseSelected}
            onClose={() => {
              setShowExerciseSelector(false);
              setSelectedBlockForExercise(null);
            }}
          />
        )}
      </>
    );
  }

  // General Info Step
  if (currentStep === 'general') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button onClick={() => editingWOD ? onBack() : setCurrentStep('template')} className="p-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold">Datos Generales</h1>
            <Button onClick={() => setCurrentStep('blocks')} variant="primary" size="sm">
              Siguiente
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Información Básica</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Título del Entrenamiento"
                value={workoutData.title}
                onChange={(e) => updateWorkoutData('title', e.target.value)}
                placeholder="Ej: Fuerza + Helen"
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción (opcional)
                </label>
                <textarea
                  value={workoutData.description}
                  onChange={(e) => updateWorkoutData('description', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows={3}
                  placeholder="Describe el enfoque del entrenamiento..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dificultad
                </label>
                <div className="flex space-x-2">
                  {(['Beginner', 'Scaled', 'RX'] as const).map((level) => (
                    <Button
                      key={level}
                      variant={workoutData.difficulty === level ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => updateWorkoutData('difficulty', level)}
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Ejercicio Clave</h2>
              <p className="text-sm text-gray-600">Ejercicio principal para seguimiento de PRs</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {keyExercise ? (
                  <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg border border-primary-200">
                    <div>
                      <span className="font-medium text-primary-900">{keyExercise.name}</span>
                      <Badge size="sm" className="ml-2" variant="primary">
                        {keyExercise.category}
                      </Badge>
                    </div>
                    <Button
                      onClick={() => setKeyExercise(null)}
                      variant="ghost"
                      size="sm"
                    >
                      Cambiar
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 mb-3">
                      Selecciona el ejercicio principal del entrenamiento:
                    </p>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {movements.filter(m => m.category === 'strength' || m.category === 'olympic').map((movement) => (
                        <button
                          key={movement.id}
                          onClick={() => setKeyExercise(movement)}
                          className="w-full text-left p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <span className="font-medium">{movement.name}</span>
                          <Badge size="sm" className="ml-2" variant="outline">
                            {movement.category}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Duración y Timing</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duración Total Estimada
                </label>
                <div className="flex items-center space-x-2">
                  <Clock size={20} className="text-gray-400" />
                  <span className="text-lg font-bold">
                    {Math.floor(getTotalDuration() / 60)} minutos
                  </span>
                  <span className="text-sm text-gray-600">
                    (calculado automáticamente)
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Cap (minutos)
                </label>
                <Input
                  type="number"
                  value={Math.floor((workoutData.timeCap || 0) / 60)}
                  onChange={(e) => updateWorkoutData('timeCap', parseInt(e.target.value) * 60 || 3600)}
                  placeholder="60"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Blocks Configuration Step
  if (currentStep === 'blocks') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button onClick={() => setCurrentStep('general')} className="p-2 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold">Configurar Bloques</h1>
            <Button onClick={() => setCurrentStep('review')} variant="primary" size="sm">
              Revisar
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {workoutData.blocks?.map((block, blockIndex) => (
            <Card key={block.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge className={getBlockTypeColor(block.type)}>
                      {getBlockTypeLabel(block.type)}
                    </Badge>
                    <span className="font-medium">{block.title}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {Math.floor((block.duration || 0) / 60)}min
                    </span>
                    <Button
                      onClick={() => setEditingBlockIndex(editingBlockIndex === blockIndex ? null : blockIndex)}
                      variant="ghost"
                      size="sm"
                    >
                      {editingBlockIndex === blockIndex ? 'Cerrar' : 'Editar'}
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {editingBlockIndex === blockIndex && (
                <CardContent className="space-y-4">
                  <Input
                    label="Título del Bloque"
                    value={block.title}
                    onChange={(e) => updateBlock(blockIndex, { title: e.target.value })}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción
                    </label>
                    <textarea
                      value={block.description || ''}
                      onChange={(e) => updateBlock(blockIndex, { description: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Duración (minutos)"
                      type="number"
                      value={Math.floor((block.duration || 0) / 60)}
                      onChange={(e) => updateBlock(blockIndex, { duration: parseInt(e.target.value) * 60 || 0 })}
                    />

                    {(block.type === 'amrap' || block.type === 'emom' || block.type === 'tabata') && (
                      <Input
                        label="Rondas/Intervalos"
                        type="number"
                        value={block.rounds || ''}
                        onChange={(e) => updateBlock(blockIndex, { rounds: parseInt(e.target.value) || undefined })}
                      />
                    )}
                  </div>

                  {/* Exercises */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Ejercicios</h4>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            const selectedExercise = getExercisesByBlockType(block.type).find(ex => ex.id === e.target.value);
                            if (selectedExercise) {
                              const exercise: Exercise = {
                                id: `exercise-${Date.now()}`,
                                movement: exerciseOptionToMovement(selectedExercise),
                                reps: selectedExercise.defaultReps,
                                weight: selectedExercise.defaultWeight,
                                distance: selectedExercise.defaultDistance,
                                duration: selectedExercise.defaultDuration,
                              };
                              
                              updateBlock(blockIndex, {
                                exercises: [...(block.exercises || []), exercise]
                              });
                            }
                            e.target.value = ''; // Reset select
                          }
                        }}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                      >
                        <option value="">+ Añadir ejercicio</option>
                        {getExercisesByBlockType(block.type).map((exercise) => (
                          <option key={exercise.id} value={exercise.id}>
                            {exercise.name}
                            {exercise.defaultReps && ` (${exercise.defaultReps} reps)`}
                            {exercise.defaultWeight && ` (${exercise.defaultWeight}kg)`}
                            {exercise.defaultDuration && ` (${Math.floor(exercise.defaultDuration / 60)}min)`}
                            {exercise.defaultDistance && ` (${exercise.defaultDistance}m)`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {block.exercises?.map((exercise, exerciseIndex) => (
                      <div key={exercise.id} className="p-3 bg-gray-50 rounded-lg mb-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{exercise.movement.name}</span>
                          <Button
                            onClick={() => removeExerciseFromBlock(blockIndex, exerciseIndex)}
                            variant="ghost"
                            size="sm"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                        
                        {/* Exercise parameters */}
                        <div className="grid grid-cols-2 gap-2">
                          {exercise.movement.unit === 'reps' && (
                            <div>
                              <label className="text-xs text-gray-600">Reps</label>
                              <Input
                                type="number"
                                value={exercise.reps || ''}
                                onChange={(e) => {
                                  const updatedExercises = [...(block.exercises || [])];
                                  updatedExercises[exerciseIndex] = {
                                    ...exercise,
                                    reps: parseInt(e.target.value) || undefined
                                  };
                                  updateBlock(blockIndex, { exercises: updatedExercises });
                                }}
                                className="h-8 text-sm"
                                placeholder="10"
                              />
                            </div>
                          )}
                          
                          {exercise.movement.unit === 'weight' && (
                            <>
                              <div>
                                <label className="text-xs text-gray-600">Reps</label>
                                <Input
                                  type="number"
                                  value={exercise.reps || ''}
                                  onChange={(e) => {
                                    const updatedExercises = [...(block.exercises || [])];
                                    updatedExercises[exerciseIndex] = {
                                      ...exercise,
                                      reps: parseInt(e.target.value) || undefined
                                    };
                                    updateBlock(blockIndex, { exercises: updatedExercises });
                                  }}
                                  className="h-8 text-sm"
                                  placeholder="5"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-gray-600">Peso (kg)</label>
                                <Input
                                  type="number"
                                  step="0.5"
                                  value={exercise.weight || ''}
                                  onChange={(e) => {
                                    const updatedExercises = [...(block.exercises || [])];
                                    updatedExercises[exerciseIndex] = {
                                      ...exercise,
                                      weight: parseFloat(e.target.value) || undefined
                                    };
                                    updateBlock(blockIndex, { exercises: updatedExercises });
                                  }}
                                  className="h-8 text-sm"
                                  placeholder="50"
                                />
                              </div>
                            </>
                          )}
                          
                          {exercise.movement.unit === 'time' && (
                            <div className="col-span-2">
                              <label className="text-xs text-gray-600">Duración (segundos)</label>
                              <Input
                                type="number"
                                value={exercise.duration || ''}
                                onChange={(e) => {
                                  const updatedExercises = [...(block.exercises || [])];
                                  updatedExercises[exerciseIndex] = {
                                    ...exercise,
                                    duration: parseInt(e.target.value) || undefined
                                  };
                                  updateBlock(blockIndex, { exercises: updatedExercises });
                                }}
                                className="h-8 text-sm"
                                placeholder="60"
                              />
                            </div>
                          )}
                          
                          {exercise.movement.unit === 'distance' && (
                            <div className="col-span-2">
                              <label className="text-xs text-gray-600">Distancia (metros)</label>
                              <Input
                                type="number"
                                value={exercise.distance || ''}
                                onChange={(e) => {
                                  const updatedExercises = [...(block.exercises || [])];
                                  updatedExercises[exerciseIndex] = {
                                    ...exercise,
                                    distance: parseInt(e.target.value) || undefined
                                  };
                                  updateBlock(blockIndex, { exercises: updatedExercises });
                                }}
                                className="h-8 text-sm"
                                placeholder="400"
                              />
                            </div>
                          )}
                        </div>
                        
                        {/* Sets for strength exercises */}
                        {(block.type === 'strength' || block.type === 'skill') && (
                          <div>
                            <label className="text-xs text-gray-600">Series</label>
                            <Input
                              type="number"
                              value={exercise.sets || ''}
                              onChange={(e) => {
                                const updatedExercises = [...(block.exercises || [])];
                                updatedExercises[exerciseIndex] = {
                                  ...exercise,
                                  sets: parseInt(e.target.value) || undefined
                                };
                                updateBlock(blockIndex, { exercises: updatedExercises });
                              }}
                              className="h-8 text-sm"
                              placeholder="3"
                            />
                          </div>
                        )}
                        
                        {/* Percentage for strength exercises */}
                        {block.type === 'strength' && exercise.movement.unit === 'weight' && (
                          <div>
                            <label className="text-xs text-gray-600">% 1RM (opcional)</label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={exercise.percentage || ''}
                              onChange={(e) => {
                                const updatedExercises = [...(block.exercises || [])];
                                updatedExercises[exerciseIndex] = {
                                  ...exercise,
                                  percentage: parseInt(e.target.value) || undefined
                                };
                                updateBlock(blockIndex, { exercises: updatedExercises });
                              }}
                              className="h-8 text-sm"
                              placeholder="75"
                            />
                            {exercise.duration && `${exercise.duration}s`}
                        </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Review Step
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button onClick={() => setCurrentStep('blocks')} className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold">Revisar Entrenamiento</h1>
          <div></div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Summary Card */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">{workoutData.title}</h2>
            {workoutData.description && (
              <p className="text-gray-600">{workoutData.description}</p>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary-600">
                  {Math.floor(getTotalDuration() / 60)}
                </div>
                <div className="text-sm text-gray-600">Minutos</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {workoutData.blocks?.length || 0}
                </div>
                <div className="text-sm text-gray-600">Bloques</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {workoutData.difficulty}
                </div>
                <div className="text-sm text-gray-600">Nivel</div>
              </div>
            </div>

            {keyExercise && (
              <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-center space-x-2">
                  <Target size={16} className="text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-800">
                    Ejercicio Clave: {keyExercise.name}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Blocks Preview */}
        {workoutData.blocks?.map((block, index) => (
          <Card key={block.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-gray-500">#{index + 1}</span>
                  <Badge className={getBlockTypeColor(block.type)}>
                    {getBlockTypeLabel(block.type)}
                  </Badge>
                  <span className="font-medium">{block.title}</span>
                </div>
                <span className="text-sm text-gray-600">
                  {Math.floor((block.duration || 0) / 60)}min
                </span>
              </div>
              
              {block.description && (
                <p className="text-sm text-gray-600 mb-2">{block.description}</p>
              )}

              {block.exercises && block.exercises.length > 0 && (
                <div className="space-y-1">
                  {block.exercises.map((exercise, exerciseIndex) => (
                    <div key={exercise.id} className="text-sm text-gray-700">
                      • {exercise.movement.name}
                      {exercise.reps && ` - ${exercise.reps} reps`}
                      {exercise.weight && ` @ ${exercise.weight}kg`}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {/* Action Buttons */}
        <div className="flex flex-col space-y-2 pt-4">
          <Button 
            onClick={saveWorkout} 
            variant="primary" 
            size="lg" 
            className="w-full"
            disabled={saving}
          >
            <Save size={20} />
            {saving ? 'Guardando...' : editingWOD ? 'Actualizar Entrenamiento' : 'Guardar Entrenamiento'}
          </Button>
          
          {editingWOD && (
            <Button onClick={duplicateWorkout} variant="outline" size="lg" className="w-full">
              <Copy size={20} />
              Duplicar Entrenamiento
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};