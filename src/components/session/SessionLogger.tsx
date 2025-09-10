import React, { useState, useEffect } from 'react';
import { Save, Plus, Minus, Clock, Award, Target, Play, Pause, RotateCcw } from 'lucide-react';
import { WOD, Session, BlockResult, SetResult, PR, Movement } from '../../types';
import { storage } from '../../data/storage';
import { useTimer } from '../../hooks/useTimer';
import { formatTime } from '../../utils/formatters';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

interface SessionLoggerProps {
  wod: WOD;
  onSaveSession: (session: Session) => void;
  onClose: () => void;
}

export const SessionLogger: React.FC<SessionLoggerProps> = ({
  wod,
  onSaveSession,
  onClose,
}) => {
  const [sessionData, setSessionData] = useState<Partial<Session>>({
    wodId: wod.id,
    date: new Date(),
    duration: 0,
    rpe: 7,
    blocks: [],
    notes: '',
    prs: []
  });

  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [blockResults, setBlockResults] = useState<{ [blockId: string]: BlockResult }>({});
  const [detectedPRs, setDetectedPRs] = useState<PR[]>([]);
  const [startTime] = useState(Date.now());
  const { timer, start: startTimer, pause: pauseTimer, reset: resetTimer } = useTimer();
  const [blockTimer, setBlockTimer] = useState<{ [blockId: string]: number }>({});

  useEffect(() => {
    // Initialize block results
    const initialResults: { [blockId: string]: BlockResult } = {};
    const initialTimers: { [blockId: string]: number } = {};
    wod.blocks.forEach(block => {
      initialResults[block.id] = {
        blockId: block.id,
        type: block.type,
        sets: []
      };
      initialTimers[block.id] = 0;
    });
    setBlockResults(initialResults);
    setBlockTimer(initialTimers);
  }, [wod]);

  const currentBlock = wod.blocks[currentBlockIndex];
  const currentResult = blockResults[currentBlock?.id];

  const addSet = (exerciseIndex: number) => {
    if (!currentBlock || !currentResult) return;

    const exercise = currentBlock.exercises?.[exerciseIndex];
    if (!exercise) return;

    const newSet: SetResult = {
      reps: exercise.reps || 0,
      weight: exercise.weight || 0,
      rpe: 7,
      rest: 60
    };

    const updatedResult = {
      ...currentResult,
      sets: [...(currentResult.sets || []), newSet]
    };

    setBlockResults(prev => ({
      ...prev,
      [currentBlock.id]: updatedResult
    }));
  };

  const updateSet = (setIndex: number, field: keyof SetResult, value: number) => {
    if (!currentBlock || !currentResult) return;

    const updatedSets = [...(currentResult.sets || [])];
    updatedSets[setIndex] = {
      ...updatedSets[setIndex],
      [field]: value
    };

    const updatedResult = {
      ...currentResult,
      sets: updatedSets
    };

    setBlockResults(prev => ({
      ...prev,
      [currentBlock.id]: updatedResult
    }));

    // Check for PRs
    checkForPRs(updatedResult, currentBlock);
  };

  const checkForPRs = (blockResult: BlockResult, block: WOD['blocks'][0]) => {
    if (!block.exercises || blockResult.sets?.length === 0) return;

    const existingPRs = storage.getPRs();
    const newPRs: PR[] = [];

    block.exercises.forEach((exercise, exerciseIndex) => {
      const exerciseSets = blockResult.sets?.filter((_, index) => 
        Math.floor(index / (block.exercises?.length || 1)) === exerciseIndex
      ) || [];

      if (exerciseSets.length === 0) return;

      // Check weight PR (1RM estimation)
      if (exercise.movement.unit === 'weight') {
        const maxWeight = Math.max(...exerciseSets.map(set => set.weight || 0));
        const maxWeightSet = exerciseSets.find(set => set.weight === maxWeight);
        
        if (maxWeightSet && maxWeight > 0) {
          // Estimate 1RM using Epley formula: weight * (1 + reps/30)
          const estimated1RM = maxWeight * (1 + (maxWeightSet.reps || 1) / 30);
          
          const existingWeightPR = existingPRs
            .filter(pr => pr.movementId === exercise.movement.id && pr.type === 'weight')
            .sort((a, b) => b.value - a.value)[0];

          if (!existingWeightPR || estimated1RM > existingWeightPR.value) {
            newPRs.push({
              id: `pr-${Date.now()}-${exercise.movement.id}-weight`,
              movementId: exercise.movement.id,
              movementName: exercise.movement.name,
              type: 'weight',
              value: Math.round(estimated1RM * 10) / 10,
              date: new Date(),
              sessionId: `session-${Date.now()}`,
              previousPR: existingWeightPR?.value || 0,
              improvement: existingWeightPR ? Math.round((estimated1RM - existingWeightPR.value) * 10) / 10 : estimated1RM,
              notes: `${maxWeight}kg x ${maxWeightSet.reps} reps (1RM estimado)`
            });
          }
        }
      }

      // Check reps PR (max reps in single set)
      if (exercise.movement.unit === 'reps') {
        const maxReps = Math.max(...exerciseSets.map(set => set.reps || 0));
        
        if (maxReps > 0) {
          const existingRepsPR = existingPRs
            .filter(pr => pr.movementId === exercise.movement.id && pr.type === 'reps')
            .sort((a, b) => b.value - a.value)[0];

          if (!existingRepsPR || maxReps > existingRepsPR.value) {
            newPRs.push({
              id: `pr-${Date.now()}-${exercise.movement.id}-reps`,
              movementId: exercise.movement.id,
              movementName: exercise.movement.name,
              type: 'reps',
              value: maxReps,
              date: new Date(),
              sessionId: `session-${Date.now()}`,
              previousPR: existingRepsPR?.value || 0,
              improvement: existingRepsPR ? maxReps - existingRepsPR.value : maxReps,
              notes: `${maxReps} repeticiones consecutivas`
            });
          }
        }
      }
    });

    setDetectedPRs(newPRs);
  };

  const nextBlock = () => {
    if (currentBlockIndex < wod.blocks.length - 1) {
      // Save current block time
      setBlockTimer(prev => ({
        ...prev,
        [currentBlock.id]: timer.timeElapsed
      }));
      resetTimer();
      setCurrentBlockIndex(currentBlockIndex + 1);
    }
  };

  const prevBlock = () => {
    if (currentBlockIndex > 0) {
      setCurrentBlockIndex(currentBlockIndex - 1);
    }
  };

  const finishSession = () => {
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);

    const session: Session = {
      id: `session-${Date.now()}`,
      wodId: wod.id,
      date: new Date(),
      duration,
      rpe: sessionData.rpe || 7,
      blocks: Object.values(blockResults),
      prs: detectedPRs,
      notes: sessionData.notes || ''
    };

    // Save PRs to storage
    detectedPRs.forEach(pr => {
      storage.addPR(pr);
    });

    onSaveSession(session);
  };

  const getPreviousPerformance = (movement: Movement) => {
    const sessions = storage.getSessions();
    const prs = storage.getPRs().filter(pr => pr.movementId === movement.id);
    
    const lastSession = sessions
      .filter(session => 
        session.blocks.some(block => 
          block.sets?.some(set => true) // Has sets recorded
        )
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    const bestPR = prs.sort((a, b) => b.value - a.value)[0];

    return { lastSession, bestPR };
  };

  if (!currentBlock) {
    return (
      <div className="p-4 text-center">
        <h2 className="text-lg lg:text-xl font-bold mb-4">Sesión Completada</h2>
        <Button onClick={finishSession} variant="primary" size="lg" className="w-full">
          Guardar Sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg lg:text-2xl font-bold truncate">{wod.title}</h1>
          </div>
          <div className="flex items-center space-x-2 lg:space-x-3 ml-2">
            <Badge variant="primary">
              <span className="hidden sm:inline">Bloque </span>{currentBlockIndex + 1}/{wod.blocks.length}
            </Badge>
            {/* Block Timer */}
            <div className="flex items-center space-x-1 lg:space-x-2 bg-gray-900 text-white px-2 lg:px-3 py-1 rounded-lg">
              <Clock size={16} />
              <span className="font-mono text-sm lg:text-lg">
                {formatTime(timer.timeElapsed / 1000)}
              </span>
            </div>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentBlockIndex + 1) / wod.blocks.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="p-4 space-y-4 pb-24">
      {/* Current Block */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base lg:text-xl font-semibold">{currentBlock.title}</h2>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="outline">{currentBlock.type.toUpperCase()}</Badge>
                {currentBlock.duration && (
                  <Badge variant="secondary" size="sm">
                    <span className="hidden sm:inline">Meta: </span>{Math.floor(currentBlock.duration / 60)}:{(currentBlock.duration % 60).toString().padStart(2, '0')}
                  </Badge>
                )}
              </div>
            </div>
            {/* Timer Controls */}
            <div className="flex flex-col sm:flex-row items-end sm:items-center space-y-1 sm:space-y-0 sm:space-x-2">
              <Button
                onClick={timer.status === 'running' ? pauseTimer : startTimer}
                variant={timer.status === 'running' ? 'secondary' : 'primary'}
                size="sm"
                className="w-full sm:w-auto"
              >
                {timer.status === 'running' ? <Pause size={16} /> : <Play size={16} />}
                <span className="hidden sm:inline">{timer.status === 'running' ? 'Pausar' : 'Iniciar'}</span>
              </Button>
              <Button
                onClick={resetTimer}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                <RotateCcw size={16} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {currentBlock.description && (
            <p className="text-sm lg:text-base text-gray-600 mb-4">{currentBlock.description}</p>
          )}

          {/* Exercises */}
          {currentBlock.exercises && currentBlock.exercises.map((exercise, exerciseIndex) => {
            const { lastSession, bestPR } = getPreviousPerformance(exercise.movement);
            
            return (
              <div key={exercise.id} className="mb-4 lg:mb-6 p-3 lg:p-4 bg-white rounded-lg border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 space-y-2 sm:space-y-0">
                  <h3 className="text-base lg:text-lg font-medium">{exercise.movement.name}</h3>
                  <Button
                    onClick={() => addSet(exerciseIndex)}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    <Plus size={16} />
                    Añadir Serie
                  </Button>
                </div>

                {/* Previous Performance */}
                {bestPR && (
                  <div className="mb-3 p-2 lg:p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                    <div className="flex items-center space-x-2">
                      <Award size={16} className="text-yellow-600" />
                      <span className="text-xs lg:text-sm font-medium text-yellow-800">
                        PR Actual: {bestPR.value}{bestPR.type === 'weight' ? 'kg' : bestPR.type === 'reps' ? ' reps' : 's'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Prescribed */}
                <div className="mb-3 text-xs lg:text-sm text-gray-600">
                  <strong>Prescrito:</strong> {exercise.reps} reps
                  {exercise.weight && ` @ ${exercise.weight}kg`}
                  {exercise.sets && ` x ${exercise.sets} series`}
                  {exercise.percentage && ` (${exercise.percentage}% 1RM)`}
                </div>

                {/* Sets */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs lg:text-sm font-medium text-gray-700 mb-2">
                    <span>Series Realizadas:</span>
                    <span>{currentResult?.sets?.length || 0} series</span>
                  </div>
                  {currentResult?.sets?.map((set, setIndex) => (
                    <div key={setIndex} className="grid grid-cols-2 lg:flex lg:items-center gap-2 lg:space-x-2 p-2 lg:p-3 bg-gray-50 rounded">
                      <span className="text-xs lg:text-sm font-medium col-span-2 lg:col-span-1 lg:w-12">#{setIndex + 1}</span>
                      
                      <div className="flex items-center space-x-1 lg:space-x-2">
                        <label className="text-xs text-gray-600 min-w-0">Reps:</label>
                        <Input
                          type="number"
                          value={set.reps}
                          onChange={(e) => updateSet(setIndex, 'reps', parseInt(e.target.value) || 0)}
                          className="w-12 lg:w-16 h-8 text-xs lg:text-sm"
                        />
                      </div>

                      {exercise.movement.unit === 'weight' && (
                        <div className="flex items-center space-x-1 lg:space-x-2">
                          <label className="text-xs text-gray-600 min-w-0">Peso:</label>
                          <Input
                            type="number"
                            step="0.5"
                            value={set.weight}
                            onChange={(e) => updateSet(setIndex, 'weight', parseFloat(e.target.value) || 0)}
                            className="w-12 lg:w-16 h-8 text-xs lg:text-sm"
                          />
                          <span className="text-xs text-gray-600 hidden lg:inline">kg</span>
                        </div>
                      )}

                      <div className="flex items-center space-x-1 lg:space-x-2 col-span-2 lg:col-span-1">
                        <label className="text-xs text-gray-600 min-w-0">RPE:</label>
                        <Input
                          type="number"
                          min="1"
                          max="10"
                          value={set.rpe}
                          onChange={(e) => updateSet(setIndex, 'rpe', parseInt(e.target.value) || 7)}
                          className="w-10 lg:w-12 h-8 text-xs lg:text-sm"
                        />
                        
                        <label className="text-xs text-gray-600 min-w-0 ml-2">Desc:</label>
                        <Input
                          type="number"
                          value={set.rest || 60}
                          onChange={(e) => updateSet(setIndex, 'rest', parseInt(e.target.value) || 60)}
                          className="w-12 lg:w-16 h-8 text-xs lg:text-sm"
                        />
                        <span className="text-xs text-gray-600 hidden lg:inline">s</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Quick Add Buttons */}
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mt-2">
                    <Button
                      onClick={() => addSet(exerciseIndex)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Plus size={14} />
                      Añadir Serie
                    </Button>
                    {currentResult?.sets && currentResult.sets.length > 0 && (
                      <Button
                        onClick={() => {
                          const lastSet = currentResult.sets![currentResult.sets!.length - 1];
                          addSet(exerciseIndex);
                          // Copy values from last set
                          setTimeout(() => {
                            const newIndex = currentResult.sets!.length - 1;
                            updateSet(newIndex, 'weight', lastSet.weight || 0);
                            updateSet(newIndex, 'reps', lastSet.reps || 0);
                          }, 100);
                        }}
                        variant="primary"
                        size="sm"
                        className="flex-1 sm:flex-none"
                      >
                        Repetir Última
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Block Notes */}
          <div className="mt-4">
            <label className="block text-xs lg:text-sm font-medium text-gray-700 mb-2">
              Notas del Bloque:
            </label>
            <textarea
              value={currentResult?.notes || ''}
              onChange={(e) => {
                setBlockResults(prev => ({
                  ...prev,
                  [currentBlock.id]: {
                    ...currentResult!,
                    notes: e.target.value
                  }
                }));
              }}
              className="w-full p-2 lg:p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm lg:text-base"
              rows={2}
              placeholder="Cómo te sentiste, observaciones, etc..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Detected PRs */}
      {detectedPRs.length > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <h3 className="text-base lg:text-lg font-semibold text-green-800 flex items-center">
              <Award className="mr-2" size={20} />
              ¡Nuevos PRs Detectados! 🎉
            </h3>
          </CardHeader>
          <CardContent>
            {detectedPRs.map((pr, index) => (
              <div key={index} className="flex items-center justify-between p-2 lg:p-3 bg-white rounded border mb-2">
                <div>
                  <span className="text-sm lg:text-base font-medium">{pr.movementName}</span>
                  <span className="text-xs lg:text-sm text-gray-600 ml-2">
                    {pr.value}{pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? ' reps' : 's'}
                  </span>
                </div>
                <Badge variant="success">
                  +{pr.improvement}{pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? ' reps' : 's'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      </div>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="flex flex-col space-y-3">
          {/* Stats Row */}
          <div className="flex items-center justify-between text-center">
            <div className="flex-1">
              <div className="text-xs text-gray-600">Tiempo del Bloque</div>
              <div className="font-mono text-sm lg:text-lg font-bold">
                {formatTime((blockTimer[currentBlock.id] || timer.timeElapsed) / 1000)}
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-1 justify-center">
              <label className="text-xs lg:text-sm font-medium">RPE:</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={sessionData.rpe}
                onChange={(e) => setSessionData(prev => ({ ...prev, rpe: parseInt(e.target.value) || 7 }))}
                className="w-12 lg:w-16 h-8 text-center"
              />
            </div>
            
            <div className="flex-1"></div>
          </div>
          
          {/* Navigation Buttons */}
          <div className="flex space-x-2">
        <Button
          onClick={prevBlock}
          variant="outline"
          size="sm"
          disabled={currentBlockIndex === 0}
          className="flex-1"
        >
          Anterior
        </Button>


        {currentBlockIndex === wod.blocks.length - 1 ? (
          <Button onClick={finishSession} variant="primary" size="sm" className="flex-1">
            <Save size={16} />
            Finalizar Sesión
          </Button>
        ) : (
          <Button onClick={nextBlock} variant="primary" size="sm" className="flex-1">
            Siguiente
          </Button>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};