import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Clock, Target, Users, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { movementsService, MovementDetailed } from '../../lib/supabase';

interface Exercise {
  id: string;
  name: string;
  movement_id?: string;
  movement?: MovementDetailed;
  sets?: string;
  reps?: string;
  weight?: string;
  distance?: string;
  time?: string;
  rest?: string;
  notes?: string;
}

interface Block {
  id: string;
  type: 'warmup' | 'strength' | 'metcon' | 'skill' | 'cooldown';
  name: string;
  description: string;
  duration: number;
  exercises: Exercise[];
  rounds?: number;
  restBetweenRounds?: number;
}

interface WorkoutBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveWorkout: (blocks: Block[]) => void;
  sessionName: string;
  dayOfWeek: string;
  weekNumber: number;
}

const blockTypes = {
  warmup: { name: 'Calentamiento', color: 'bg-yellow-100 text-yellow-800', icon: '🔥' },
  strength: { name: 'Fuerza', color: 'bg-red-100 text-red-800', icon: '💪' },
  metcon: { name: 'MetCon', color: 'bg-blue-100 text-blue-800', icon: '⚡' },
  skill: { name: 'Técnica', color: 'bg-green-100 text-green-800', icon: '🎯' },
  cooldown: { name: 'Enfriamiento', color: 'bg-purple-100 text-purple-800', icon: '😌' }
};

export const WorkoutBuilderModal: React.FC<WorkoutBuilderModalProps> = ({
  isOpen,
  onClose,
  onSaveWorkout,
  sessionName,
  dayOfWeek,
  weekNumber
}) => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [movements, setMovements] = useState<MovementDetailed[]>([]);
  const [movementSearch, setMovementSearch] = useState<{[exerciseId: string]: string}>({});
  const [isLoadingMovements, setIsLoadingMovements] = useState(false);

  // Load movements when modal opens
  useEffect(() => {
    if (isOpen) {
      loadMovements();
    }
  }, [isOpen]);

  const loadMovements = async () => {
    try {
      setIsLoadingMovements(true);
      const data = await movementsService.getPublicMovements();
      setMovements(data);
    } catch (error) {
      console.error('Error loading movements:', error);
    } finally {
      setIsLoadingMovements(false);
    }
  };

  const searchMovements = async (query: string, exerciseId: string) => {
    if (!query.trim()) {
      await loadMovements();
      return;
    }
    
    try {
      const data = await movementsService.searchMovements(query);
      setMovements(data);
    } catch (error) {
      console.error('Error searching movements:', error);
    }
  };

  const addBlock = (type: keyof typeof blockTypes) => {
    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type,
      name: blockTypes[type].name,
      description: '',
      duration: type === 'warmup' ? 10 : type === 'cooldown' ? 5 : 20,
      exercises: [],
      rounds: type === 'metcon' ? 3 : undefined,
      restBetweenRounds: type === 'metcon' ? 60 : undefined
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, ...updates } : block
    ));
  };

  const deleteBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const addExerciseToBlock = (blockId: string) => {
    const newExercise: Exercise = {
      id: `exercise-${Date.now()}`,
      name: 'Ejercicio nuevo',
      sets: '1',
      reps: '',
      weight: '',
      notes: ''
    };
    
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { ...block, exercises: [...block.exercises, newExercise] }
        : block
    ));
  };

  const updateExercise = (blockId: string, exerciseId: string, updates: Partial<Exercise>) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? {
            ...block, 
            exercises: block.exercises.map(exercise => 
              exercise.id === exerciseId ? { ...exercise, ...updates } : exercise
            )
          }
        : block
    ));
  };

  const selectMovementForExercise = (blockId: string, exerciseId: string, movement: MovementDetailed) => {
    updateExercise(blockId, exerciseId, {
      movement_id: movement.id,
      movement: movement,
      name: movement.name
    });
    
    // Limpiar el campo de búsqueda
    setMovementSearch(prev => ({ ...prev, [exerciseId]: '' }));
  };

  const deleteExercise = (blockId: string, exerciseId: string) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { ...block, exercises: block.exercises.filter(exercise => exercise.id !== exerciseId) }
        : block
    ));
  };

  const handleSave = async () => {
    if (blocks.length === 0) {
      alert('Agrega al menos un bloque al entrenamiento');
      return;
    }

    // Verificar que todos los ejercicios tengan nombre
    const blocksWithExercises = blocks.filter(block => block.exercises.length > 0);
    for (const block of blocksWithExercises) {
      for (const exercise of block.exercises) {
        if (!exercise.name || exercise.name.trim() === '') {
          alert('Todos los ejercicios deben tener un nombre o movimiento seleccionado');
          return;
        }
      }
    }

    setIsLoading(true);
    try {
      await onSaveWorkout(blocks);
      setBlocks([]);
      onClose();
    } catch (error) {
      console.error('Error saving workout:', error);
      alert('Error al guardar el entrenamiento');
    } finally {
      setIsLoading(false);
    }
  };

  const totalDuration = blocks.reduce((total, block) => total + block.duration, 0);

  console.log('🏗️ WorkoutBuilderModal render:', { 
    isOpen, 
    sessionName, 
    dayOfWeek, 
    weekNumber,
    blocksCount: blocks.length 
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden relative z-[10000]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Construir Entrenamiento
            </h2>
            <p className="text-gray-600">
              {sessionName} - {dayOfWeek} (Semana {weekNumber})
            </p>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <Clock className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Duración Total</p>
                  <p className="text-xl font-bold">{totalDuration} min</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Target className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Bloques</p>
                  <p className="text-xl font-bold">{blocks.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Ejercicios</p>
                  <p className="text-xl font-bold">
                    {blocks.reduce((total, block) => total + block.exercises.length, 0)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Add Block Buttons */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Agregar Bloque</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(blockTypes).map(([type, config]) => (
                  <Button
                    key={type}
                    onClick={() => addBlock(type as keyof typeof blockTypes)}
                    variant="outline"
                    size="sm"
                  >
                    <span className="mr-2">{config.icon}</span>
                    {config.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Blocks */}
            <div className="space-y-4">
              {blocks.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No hay bloques agregados
                    </h3>
                    <p className="text-gray-600">
                      Agrega bloques para estructurar tu entrenamiento
                    </p>
                  </CardContent>
                </Card>
              ) : (
                blocks.map((block, blockIndex) => (
                  <Card key={block.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Badge className={blockTypes[block.type].color}>
                            {blockTypes[block.type].icon} {blockTypes[block.type].name}
                          </Badge>
                          <span className="text-sm text-gray-500">Bloque {blockIndex + 1}</span>
                        </div>
                        <Button
                          onClick={() => deleteBlock(block.id)}
                          variant="ghost"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Block Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nombre del Bloque
                          </label>
                          <Input
                            value={block.name}
                            onChange={(e) => updateBlock(block.id, { name: e.target.value })}
                            placeholder="Nombre del bloque"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Duración (min)
                          </label>
                          <Input
                            type="number"
                            value={block.duration}
                            onChange={(e) => updateBlock(block.id, { duration: parseInt(e.target.value) || 0 })}
                            min="1"
                          />
                        </div>
                        {block.type === 'metcon' && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Rondas
                            </label>
                            <Input
                              type="number"
                              value={block.rounds || 1}
                              onChange={(e) => updateBlock(block.id, { rounds: parseInt(e.target.value) || 1 })}
                              min="1"
                            />
                          </div>
                        )}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Descripción
                        </label>
                        <Input
                          value={block.description}
                          onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                          placeholder="Descripción del bloque..."
                        />
                      </div>

                      {/* Exercises */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium">Ejercicios</h4>
                          <Button
                            onClick={() => addExerciseToBlock(block.id)}
                            size="sm"
                            variant="outline"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Agregar Ejercicio
                          </Button>
                        </div>

                        {block.exercises.length === 0 ? (
                          <p className="text-gray-500 text-sm">No hay ejercicios agregados</p>
                        ) : (
                          <div className="space-y-2">
                            {block.exercises.map((exercise) => (
                              <div key={exercise.id} className="border rounded-lg p-4">
                                {/* Movement Selection */}
                                <div className="mb-3">
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Seleccionar Movimiento
                                  </label>
                                  {exercise.movement ? (
                                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                                      <div>
                                        <p className="font-medium text-green-800">{exercise.movement.name}</p>
                                        <p className="text-sm text-green-600">{exercise.movement.category}</p>
                                        {exercise.movement.description && (
                                          <p className="text-xs text-green-600 mt-1">{exercise.movement.description}</p>
                                        )}
                                      </div>
                                      <Button
                                        onClick={() => updateExercise(block.id, exercise.id, { 
                                          movement: undefined, 
                                          movement_id: undefined, 
                                          name: 'Ejercicio personalizado' 
                                        })}
                                        variant="ghost"
                                        size="sm"
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <div className="relative">
                                      <Input
                                        value={movementSearch[exercise.id] || ''}
                                        onChange={(e) => {
                                          const query = e.target.value;
                                          setMovementSearch(prev => ({ ...prev, [exercise.id]: query }));
                                          searchMovements(query, exercise.id);
                                        }}
                                        placeholder="Buscar movimiento..."
                                        className="pr-10"
                                      />
                                      <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                      
                                      {/* Dropdown with movements */}
                                      {movementSearch[exercise.id] && movements.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto z-50 mt-1">
                                          {movements.slice(0, 10).map((movement) => (
                                            <button
                                              key={movement.id}
                                              onClick={() => {
                                                selectMovementForExercise(block.id, exercise.id, movement);
                                              }}
                                              className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                                            >
                                              <p className="font-medium text-gray-900">{movement.name}</p>
                                              <p className="text-sm text-gray-600">{movement.category}</p>
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* Exercise Details */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Series
                                    </label>
                                    <Input
                                      value={exercise.sets || ''}
                                      onChange={(e) => updateExercise(block.id, exercise.id, { sets: e.target.value })}
                                      placeholder="3 series"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Reps/Tiempo
                                    </label>
                                    <Input
                                      value={exercise.reps || ''}
                                      onChange={(e) => updateExercise(block.id, exercise.id, { reps: e.target.value })}
                                      placeholder="10 reps / 30 seg"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                      Peso/Distancia
                                    </label>
                                    <Input
                                      value={exercise.weight || ''}
                                      onChange={(e) => updateExercise(block.id, exercise.id, { weight: e.target.value })}
                                      placeholder="50kg / 100m"
                                    />
                                  </div>
                                  <div className="flex items-end">
                                    <Button
                                      onClick={() => deleteExercise(block.id, exercise.id)}
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>

                                {/* Notes */}
                                <div className="mt-3">
                                  <label className="block text-xs font-medium text-gray-600 mb-1">
                                    Notas
                                  </label>
                                  <Input
                                    value={exercise.notes || ''}
                                    onChange={(e) => updateExercise(block.id, exercise.id, { notes: e.target.value })}
                                    placeholder="Notas adicionales..."
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-6">
          <div className="flex space-x-3 justify-end">
            <Button
              onClick={onClose}
              variant="outline"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading || blocks.length === 0}
            >
              {isLoading ? 'Guardando...' : 'Guardar Entrenamiento'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
