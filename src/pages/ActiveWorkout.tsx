import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Check, 
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Save,
  Activity
} from 'lucide-react';
import { TrainingSession } from '../types/enhancedTrainingTypes';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';

interface ActiveWorkoutProps {
  session: TrainingSession;
  onBack: () => void;
  onComplete: (workoutData: WorkoutData) => void;
}

interface WorkoutData {
  sessionId: string;
  startTime: number;
  endTime: number;
  totalDuration: number;
  blockResults: BlockResult[];
  completed: boolean;
}

interface ExerciseResult {
  exerciseId: string;
  sets: Array<{
    reps?: number;
    weight?: number;
    time?: number;
    distance?: number;
    completed: boolean;
  }>;
  notes?: string;
}

interface BlockResult {
  blockId: string;
  exercises: ExerciseResult[];
  totalTime: number;
  completed: boolean;
  notes?: string;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({
  session,
  onBack,
  onComplete
}) => {
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [blockTime, setBlockTime] = useState(0);
  const [totalWorkoutTime, setTotalWorkoutTime] = useState(0);
  const [blockResults, setBlockResults] = useState<BlockResult[]>([]);
  const [currentExerciseResult, setCurrentExerciseResult] = useState<ExerciseResult>({
    exerciseId: '',
    sets: [],
    notes: ''
  });
  const [workoutStartTime] = useState(Date.now());

  const blocks = session.training_blocks || [];
  const currentBlock = blocks[currentBlockIndex];
  const currentExercise = currentBlock?.block_exercises?.[currentExerciseIndex];

  // Debug logs
  console.log('🔍 ActiveWorkout Debug:', {
    sessionId: session.id,
    sessionName: session.session_name,
    blocksLength: blocks.length,
    currentBlockIndex,
    currentExerciseIndex,
    currentBlock: currentBlock ? {
      id: currentBlock.id,
      name: currentBlock.block_name,
      type: currentBlock.block_type,
      exercisesLength: currentBlock.block_exercises?.length || 0
    } : null,
    currentExercise: currentExercise ? {
      id: currentExercise.id,
      name: currentExercise.movement_name || currentExercise.exercise_name
    } : null
  });

  // Timer principal
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1);
        setBlockTime(prev => prev + 1);
        setTotalWorkoutTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Inicializar resultados cuando cambia el bloque
  useEffect(() => {
    if (currentBlock) {
      const existingResult = blockResults.find(r => r.blockId === currentBlock.id);
      if (!existingResult) {
        const newBlockResult: BlockResult = {
          blockId: currentBlock.id,
          exercises: [],
          totalTime: 0,
          completed: false
        };
        setBlockResults(prev => [...prev, newBlockResult]);
      }
    }
  }, [currentBlockIndex, currentBlock, blockResults]);

  // Inicializar resultado del ejercicio actual
  useEffect(() => {
    if (currentExercise) {
      const existingBlockResult = blockResults.find(r => r.blockId === currentBlock.id);
      const existingExerciseResult = existingBlockResult?.exercises.find(e => e.exerciseId === currentExercise.id);
      
      if (existingExerciseResult) {
        setCurrentExerciseResult(existingExerciseResult);
      } else {
        setCurrentExerciseResult({
          exerciseId: currentExercise.id,
          sets: Array.from({ length: 3 }, () => ({ // Por defecto 3 series
            reps: undefined,
            weight: undefined,
            time: undefined,
            distance: undefined,
            completed: false
          })),
          notes: ''
        });
      }
    }
  }, [currentExercise, currentBlock, blockResults]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setCurrentTime(0);
    setIsTimerRunning(false);
  };

  const saveExerciseResult = () => {
    if (!currentExercise) return;
    
    setBlockResults(prev => prev.map(blockResult => {
      if (blockResult.blockId === currentBlock.id) {
        const updatedExercises = blockResult.exercises.filter(e => e.exerciseId !== currentExercise.id);
        return {
          ...blockResult,
          exercises: [...updatedExercises, currentExerciseResult]
        };
      }
      return blockResult;
    }));
  };

  const nextExercise = () => {
    saveExerciseResult();
    
    if (currentExerciseIndex < (currentBlock?.block_exercises?.length || 0) - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    } else {
      nextBlock();
    }
    resetTimer();
  };

  const previousExercise = () => {
    saveExerciseResult();
    
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
    } else if (currentBlockIndex > 0) {
      setCurrentBlockIndex(prev => prev - 1);
      const prevBlock = blocks[currentBlockIndex - 1];
      setCurrentExerciseIndex((prevBlock?.block_exercises?.length || 1) - 1);
    }
    resetTimer();
  };

  const nextBlock = () => {
    // Marcar bloque actual como completado
    setBlockResults(prev => prev.map(blockResult => {
      if (blockResult.blockId === currentBlock.id) {
        return {
          ...blockResult,
          totalTime: blockTime,
          completed: true
        };
      }
      return blockResult;
    }));

    if (currentBlockIndex < blocks.length - 1) {
      setCurrentBlockIndex(prev => prev + 1);
      setCurrentExerciseIndex(0);
      setBlockTime(0);
    } else {
      completeWorkout();
    }
    resetTimer();
  };

  const completeWorkout = () => {
    const workoutData = {
      sessionId: session.id,
      startTime: workoutStartTime,
      endTime: Date.now(),
      totalDuration: totalWorkoutTime,
      blockResults: blockResults,
      completed: true
    };
    onComplete(workoutData);
  };

  const updateSetValue = (setIndex: number, field: string, value: string) => {
    setCurrentExerciseResult(prev => ({
      ...prev,
      sets: prev.sets.map((set, index) => 
        index === setIndex 
          ? { ...set, [field]: value ? parseFloat(value) : undefined }
          : set
      )
    }));
  };

  const toggleSetCompleted = (setIndex: number) => {
    setCurrentExerciseResult(prev => ({
      ...prev,
      sets: prev.sets.map((set, index) => 
        index === setIndex 
          ? { ...set, completed: !set.completed }
          : set
      )
    }));
  };

  const getBlockTypeColor = (type: string) => {
    const colors = {
      warmup: 'bg-orange-500',
      strength: 'bg-green-500',
      metcon: 'bg-red-500',
      wod: 'bg-blue-500',
      gymnastics: 'bg-purple-500',
      cooldown: 'bg-gray-500',
      mobility: 'bg-pink-500'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-500';
  };

  if (blocks.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-8">
            <Activity size={48} className="mx-auto mb-4 text-orange-400" />
            <h2 className="text-xl font-semibold mb-2">No hay bloques de entrenamiento</h2>
            <p className="text-gray-600 mb-4">
              Este entrenamiento no tiene bloques configurados.
            </p>
            <div className="bg-gray-100 p-3 rounded-lg mb-4">
              <p className="text-sm text-gray-700">
                <strong>Sesión:</strong> {session.session_name}<br />
                <strong>Duración estimada:</strong> {session.estimated_duration_minutes} min<br />
                <strong>Bloques encontrados:</strong> {blocks.length}
              </p>
            </div>
            <Button onClick={onBack} variant="primary" className="w-full">
              Volver
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentBlock) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-8">
            <Activity size={48} className="mx-auto mb-4 text-blue-400" />
            <h2 className="text-xl font-semibold mb-2">Entrenamiento Completado</h2>
            <p className="text-gray-600 mb-4">
              Has terminado todos los bloques de este entrenamiento.
            </p>
            <div className="bg-gray-100 p-3 rounded-lg mb-4">
              <p className="text-sm text-gray-700">
                <strong>Bloques completados:</strong> {currentBlockIndex} de {blocks.length}
              </p>
            </div>
            <div className="flex space-x-2">
              <Button onClick={onBack} variant="outline" className="flex-1">
                Volver
              </Button>
              <Button onClick={completeWorkout} variant="primary" className="flex-1">
                Finalizar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentExercise || !currentBlock.block_exercises || currentBlock.block_exercises.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-8">
            <Activity size={48} className="mx-auto mb-4 text-yellow-400" />
            <h2 className="text-xl font-semibold mb-2">Bloque sin ejercicios</h2>
            <p className="text-gray-600 mb-4">
              El bloque actual no tiene ejercicios configurados.
            </p>
            <div className="bg-gray-100 p-3 rounded-lg mb-4">
              <p className="text-sm text-gray-700">
                <strong>Bloque:</strong> {currentBlock.block_name}<br />
                <strong>Tipo:</strong> {currentBlock.block_type}<br />
                <strong>Ejercicios:</strong> {currentBlock.block_exercises?.length || 0}
              </p>
            </div>
            <div className="flex space-x-2">
              <Button onClick={() => {
                if (currentBlockIndex < blocks.length - 1) {
                  setCurrentBlockIndex(prev => prev + 1);
                  setCurrentExerciseIndex(0);
                } else {
                  onBack();
                }
              }} variant="primary" className="flex-1">
                {currentBlockIndex < blocks.length - 1 ? 'Siguiente Bloque' : 'Finalizar'}
              </Button>
              <Button onClick={onBack} variant="outline" className="flex-1">
                Volver
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <Button
            onClick={onBack}
            variant="outline"
            className="text-white border-white hover:bg-white hover:text-primary-600"
            size="sm"
          >
            <ArrowLeft size={16} />
          </Button>
          
          <div className="text-center flex-1 mx-4">
            <h1 className="text-lg font-bold">{session.session_name}</h1>
            <p className="text-sm text-primary-100">
              Bloque {currentBlockIndex + 1} de {blocks.length}
            </p>
          </div>

          <div className="text-center">
            <div className="text-sm text-primary-100">Total</div>
            <div className="text-lg font-bold">{formatTime(totalWorkoutTime)}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-primary-400/30 rounded-full h-2 mb-2">
          <div
            className="bg-white h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${((currentBlockIndex + (currentExerciseIndex / (currentBlock?.block_exercises?.length || 1))) / blocks.length) * 100}%` 
            }}
          />
        </div>
        <div className="text-xs text-primary-100 text-center">
          Ejercicio {currentExerciseIndex + 1} de {currentBlock?.block_exercises?.length || 0}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Current Block Info */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full ${getBlockTypeColor(currentBlock.block_type)}`} />
                <div>
                  <h2 className="text-lg font-semibold">{currentBlock.block_name}</h2>
                  <Badge variant="default" size="sm" className="mt-1">
                    {currentBlock.block_type}
                  </Badge>
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600">Tiempo Bloque</div>
                <div className="text-xl font-bold text-primary-600">{formatTime(blockTime)}</div>
              </div>
            </div>
            {currentBlock.block_description && (
              <p className="text-sm text-gray-600 mt-2">{currentBlock.block_description}</p>
            )}
          </CardHeader>
        </Card>

        {/* Current Exercise */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{currentExercise.movement_name || currentExercise.exercise_name}</h3>
                {currentExercise.notes && (
                  <p className="text-sm text-gray-600 mt-1">{currentExercise.notes}</p>
                )}
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-600">Timer</div>
                <div className="text-2xl font-bold text-green-600">{formatTime(currentTime)}</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Timer Controls */}
            <div className="flex justify-center space-x-2 mb-6">
              <Button
                onClick={toggleTimer}
                variant={isTimerRunning ? "danger" : "primary"}
                size="lg"
              >
                {isTimerRunning ? <Pause size={20} /> : <Play size={20} />}
                {isTimerRunning ? 'Pausar' : 'Iniciar'}
              </Button>
              <Button onClick={resetTimer} variant="outline" size="lg">
                <RotateCcw size={20} />
                Reset
              </Button>
            </div>

            {/* Exercise Parameters */}
            <div className="space-y-4">
              {/* Series info - usamos un número fijo por ahora */}
              <div className="text-center mb-4">
                <Badge variant="default" size="md">
                  3 Series
                </Badge>
              </div>

              {/* Sets */}
              {currentExerciseResult.sets.map((set, setIndex) => (
                <div key={setIndex} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Serie {setIndex + 1}</h4>
                    <Button
                      onClick={() => toggleSetCompleted(setIndex)}
                      variant={set.completed ? "primary" : "outline"}
                      size="sm"
                    >
                      <Check size={16} />
                      {set.completed ? 'Completada' : 'Marcar'}
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Reps */}
                    {currentExercise.reps && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Repeticiones
                          <span className="text-gray-500 ml-1">({currentExercise.reps})</span>
                        </label>
                        <Input
                          type="number"
                          placeholder="Reps"
                          value={set.reps || ''}
                          onChange={(e) => updateSetValue(setIndex, 'reps', e.target.value)}
                        />
                      </div>
                    )}

                    {/* Weight */}
                    {currentExercise.weight_kg && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Peso (kg)
                          <span className="text-gray-500 ml-1">({currentExercise.weight_kg}kg)</span>
                        </label>
                        <Input
                          type="number"
                          step="0.5"
                          placeholder="Peso"
                          value={set.weight || ''}
                          onChange={(e) => updateSetValue(setIndex, 'weight', e.target.value)}
                        />
                      </div>
                    )}

                    {/* Time */}
                    {currentExercise.duration_seconds && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tiempo (seg)
                          <span className="text-gray-500 ml-1">({currentExercise.duration_seconds}s)</span>
                        </label>
                        <Input
                          type="number"
                          placeholder="Tiempo"
                          value={set.time || ''}
                          onChange={(e) => updateSetValue(setIndex, 'time', e.target.value)}
                        />
                      </div>
                    )}

                    {/* Distance */}
                    {currentExercise.distance_meters && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Distancia (m)
                          <span className="text-gray-500 ml-1">({currentExercise.distance_meters}m)</span>
                        </label>
                        <Input
                          type="number"
                          placeholder="Distancia"
                          value={set.distance || ''}
                          onChange={(e) => updateSetValue(setIndex, 'distance', e.target.value)}
                        />
                      </div>
                    )}

                    {/* Si no hay parámetros específicos, mostrar campos básicos */}
                    {!currentExercise.reps && !currentExercise.weight_kg && !currentExercise.duration_seconds && !currentExercise.distance_meters && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Repeticiones
                          </label>
                          <Input
                            type="number"
                            placeholder="Reps"
                            value={set.reps || ''}
                            onChange={(e) => updateSetValue(setIndex, 'reps', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Peso (kg)
                          </label>
                          <Input
                            type="number"
                            step="0.5"
                            placeholder="Peso"
                            value={set.weight || ''}
                            onChange={(e) => updateSetValue(setIndex, 'weight', e.target.value)}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {/* Exercise Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notas del ejercicio
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                  rows={2}
                  placeholder="Cómo te sentiste, modificaciones, etc..."
                  value={currentExerciseResult.notes || ''}
                  onChange={(e) => setCurrentExerciseResult(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between space-x-4">
          <Button
            onClick={previousExercise}
            variant="outline"
            disabled={currentBlockIndex === 0 && currentExerciseIndex === 0}
            className="flex-1"
          >
            <ChevronLeft size={16} />
            Anterior
          </Button>
          
          <Button
            onClick={saveExerciseResult}
            variant="outline"
          >
            <Save size={16} />
            Guardar
          </Button>

          <Button
            onClick={nextExercise}
            variant="primary"
            className="flex-1"
          >
            {currentExerciseIndex === (currentBlock?.block_exercises?.length || 0) - 1 && 
             currentBlockIndex === blocks.length - 1 ? 'Finalizar' : 'Siguiente'}
            <ChevronRight size={16} />
          </Button>
        </div>

        {/* Block Overview */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Ejercicios del Bloque</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {currentBlock.block_exercises?.map((exercise, index) => {
                const isCompleted = blockResults
                  .find(r => r.blockId === currentBlock.id)
                  ?.exercises.find(e => e.exerciseId === exercise.id)
                  ?.sets.every(set => set.completed) || false;
                
                return (
                  <div
                    key={exercise.id}
                    className={`p-3 rounded-lg border transition-all ${
                      index === currentExerciseIndex 
                        ? 'border-primary-500 bg-primary-50' 
                        : isCompleted
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === currentExerciseIndex 
                            ? 'bg-primary-500 text-white' 
                            : isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium">{exercise.movement_name || exercise.exercise_name}</span>
                      </div>
                      {isCompleted && <Check size={16} className="text-green-500" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
