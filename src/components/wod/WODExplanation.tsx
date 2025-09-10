import React, { useState } from 'react';
import { Clock, Users, Target, Info, Play, ChevronRight } from 'lucide-react';
import { WOD, WODBlock } from '../../types';
import { MovementDetail } from './MovementDetail';
import { getMovementById } from '../../data/movements';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface WODExplanationProps {
  wod: WOD;
  onStartWOD: () => void;
  onClose: () => void;
}

export const WODExplanation: React.FC<WODExplanationProps> = ({
  wod,
  onStartWOD,
  onClose,
}) => {
  const [selectedMovement, setSelectedMovement] = useState<string | null>(null);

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
      cooldown: 'Vuelta a la calma',
      note: 'Nota',
    };
    return labels[type as keyof typeof labels] || type;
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
      note: 'bg-gray-100 text-gray-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getBlockExplanation = (block: WODBlock) => {
    switch (block.type) {
      case 'warmup':
        return 'Prepara tu cuerpo para el entrenamiento. Aumenta la temperatura corporal y activa los músculos.';
      case 'skill':
        return 'Practica y perfecciona la técnica de movimientos específicos antes del entrenamiento principal.';
      case 'strength':
        return 'Desarrolla fuerza máxima. Descansa adecuadamente entre series para mantener la calidad.';
      case 'fortime':
        return 'Completa todas las repeticiones lo más rápido posible. Ritmo alto pero controlado.';
      case 'amrap':
        return 'Realiza tantas rondas y repeticiones como puedas en el tiempo dado. Ritmo constante.';
      case 'emom':
        return 'Cada minuto en punto, realiza la tarea asignada. Descansa el tiempo restante del minuto.';
      case 'tabata':
        return '20 segundos de trabajo máximo, 10 segundos de descanso. Intensidad muy alta.';
      case 'interval':
        return 'Alterna períodos de trabajo intenso con períodos de descanso activo.';
      case 'cooldown':
        return 'Reduce gradualmente la intensidad y estira para ayudar a la recuperación.';
      default:
        return 'Sigue las instrucciones específicas para este bloque.';
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const selectedMovementDetail = selectedMovement ? getMovementById(selectedMovement) : null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 flex items-end lg:items-center justify-center p-0 lg:p-4">
        <div className="bg-white rounded-t-2xl lg:rounded-2xl max-w-4xl w-full max-h-[95vh] lg:max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4 lg:p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl lg:text-3xl font-bold text-dark-800 mb-1 lg:mb-2">{wod.title}</h1>
                {wod.description && (
                  <p className="text-gray-600 text-sm lg:text-lg">{wod.description}</p>
                )}
                <div className="flex items-center space-x-2 lg:space-x-4 mt-2 lg:mt-3">
                  {wod.timeCap && (
                    <div className="flex items-center text-xs lg:text-sm text-gray-600">
                      <Clock size={16} className="mr-1" />
                      Time Cap: {formatDuration(wod.timeCap)}
                    </div>
                  )}
                  <Badge 
                    variant={wod.difficulty === 'RX' ? 'danger' : wod.difficulty === 'Scaled' ? 'warning' : 'default'}
                  >
                    {wod.difficulty}
                  </Badge>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            {/* Overview */}
            <Card>
              <CardHeader>
                <h2 className="text-lg lg:text-xl font-semibold flex items-center">
                  <Info size={24} className="mr-2 text-primary-600" />
                  Resumen del Entrenamiento
                </h2>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2 lg:gap-4">
                  <div className="text-center p-3 lg:p-4 bg-primary-50 rounded-lg">
                    <div className="text-xl lg:text-2xl font-bold text-primary-600">{wod.blocks.length}</div>
                    <div className="text-xs lg:text-sm text-primary-800">Bloques</div>
                  </div>
                  <div className="text-center p-3 lg:p-4 bg-secondary-50 rounded-lg">
                    <div className="text-xl lg:text-2xl font-bold text-secondary-600">
                      {wod.timeCap ? formatDuration(wod.timeCap) : '∞'}
                    </div>
                    <div className="text-xs lg:text-sm text-secondary-800">Duración</div>
                  </div>
                  <div className="text-center p-3 lg:p-4 bg-green-50 rounded-lg">
                    <div className="text-xl lg:text-2xl font-bold text-green-600">{wod.difficulty}</div>
                    <div className="text-xs lg:text-sm text-green-800">Nivel</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Blocks Breakdown */}
            <div className="space-y-3 lg:space-y-4">
              <h2 className="text-lg lg:text-xl font-semibold">Estructura del Entrenamiento</h2>
              
              {wod.blocks.map((block, index) => (
                <Card key={block.id} className="border-l-4 border-l-primary-500">
                  <CardContent className="p-4 lg:p-6">
                    <div className="flex items-start justify-between mb-3 lg:mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary-100 text-primary-800 rounded-full w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center text-sm lg:text-base font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2 mb-1 flex-wrap">
                            <Badge className={getBlockTypeColor(block.type)}>
                              {getBlockTypeLabel(block.type)}
                            </Badge>
                            {block.duration && (
                              <span className="text-xs lg:text-sm text-gray-600">
                                {formatDuration(block.duration)}
                              </span>
                            )}
                          </div>
                          <h3 className="text-base lg:text-lg font-semibold text-dark-800">{block.title}</h3>
                        </div>
                      </div>
                    </div>

                    {/* Block Description */}
                    <div className="mb-3 lg:mb-4 p-3 lg:p-4 bg-blue-50 rounded-lg">
                      <p className="text-blue-800 text-xs lg:text-sm font-medium mb-1 lg:mb-2">¿Qué hacer en este bloque?</p>
                      <p className="text-blue-700 text-xs lg:text-sm">{getBlockExplanation(block)}</p>
                    </div>

                    {block.description && (
                      <p className="text-gray-700 text-sm lg:text-base mb-3 lg:mb-4">{block.description}</p>
                    )}

                    {/* Block Details */}
                    {(block.rounds || block.targetRPE) && (
                      <div className="flex flex-wrap gap-2 lg:gap-4 mb-3 lg:mb-4 text-xs lg:text-sm text-gray-600">
                        {block.rounds && (
                          <div className="flex items-center">
                            <Target size={16} className="mr-1" />
                            {block.rounds} rondas
                          </div>
                        )}
                        {block.targetRPE && (
                          <div className="flex items-center">
                            <Users size={16} className="mr-1" />
                            RPE objetivo: {block.targetRPE}/10
                          </div>
                        )}
                      </div>
                    )}

                    {/* Exercises */}
                    {block.exercises && block.exercises.length > 0 && (
                      <div className="space-y-2 lg:space-y-3">
                        <h4 className="text-sm lg:text-base font-medium text-gray-900">Ejercicios:</h4>
                        {block.exercises.map((exercise, exerciseIndex) => (
                          <div
                            key={exercise.id}
                            className="flex items-center justify-between p-2 lg:p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="text-gray-500 font-mono text-xs lg:text-sm">
                                {exerciseIndex + 1}.
                              </div>
                              <div>
                                <button
                                  onClick={() => setSelectedMovement(exercise.movement.id)}
                                  className="text-sm lg:text-base font-medium text-dark-800 hover:text-primary-600 transition-colors text-left"
                                >
                                  {exercise.movement.name}
                                </button>
                                <div className="text-xs lg:text-sm text-gray-600">
                                  {exercise.reps && `${exercise.reps} reps`}
                                  {exercise.weight && ` @ ${exercise.weight}kg`}
                                  {exercise.distance && `${exercise.distance}m`}
                                  {exercise.duration && ` ${formatDuration(exercise.duration)}`}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedMovement(exercise.movement.id)}
                              className="p-1 lg:p-2 hover:bg-white rounded-lg transition-colors"
                            >
                              <ChevronRight size={16} className="text-gray-400" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Block Notes */}
                    {block.notes && (
                      <div className="mt-3 lg:mt-4 p-2 lg:p-3 bg-yellow-50 border-l-4 border-yellow-400">
                        <p className="text-yellow-800 text-xs lg:text-sm">
                          <strong>Nota:</strong> {block.notes}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Tags */}
            {wod.tags && wod.tags.length > 0 && (
              <div>
                <h3 className="text-sm lg:text-base font-medium text-gray-900 mb-2">Etiquetas:</h3>
                <div className="flex flex-wrap gap-2">
                  {wod.tags.map((tag, index) => (
                    <Badge key={index} variant="default" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 pt-4 lg:pt-6 border-t border-gray-200">
              <Button
                onClick={onStartWOD}
                variant="primary"
                size="md"
                className="flex-1"
              >
                <Play size={24} />
                ¡Empezar Entrenamiento!
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                size="md"
              >
                Volver
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Movement Detail Modal */}
      {selectedMovementDetail && (
        <MovementDetail
          movement={selectedMovementDetail}
          onClose={() => setSelectedMovement(null)}
        />
      )}
    </>
  );
};