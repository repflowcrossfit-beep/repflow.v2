import React from 'react';
import { X, Dumbbell, Clock, Target, User } from 'lucide-react';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface WorkoutDetailsModalProps {
  session: TrainingSession;
  onClose: () => void;
  onStartWorkout?: () => void;
}

export const WorkoutDetailsModal: React.FC<WorkoutDetailsModalProps> = ({
  session,
  onClose,
  onStartWorkout,
}) => {
  const formatDate = (date: string | undefined) => {
    if (!date) return 'Sin fecha programada';
    return new Date(date).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <Dumbbell className="text-blue-600" size={24} />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{session.session_name}</h2>
              <p className="text-gray-600">
                {session.plan_weeks?.training_plans?.plan_name} - {session.plan_weeks?.week_name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Session Info */}
        <div className="p-6 border-b bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Clock className="text-gray-500" size={16} />
              <span className="text-sm text-gray-700">
                {formatDate(session.scheduled_date)}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="text-gray-500" size={16} />
              <span className="text-sm text-gray-700">
                {session.training_blocks?.length || 0} bloque{(session.training_blocks?.length || 0) !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <User className="text-gray-500" size={16} />
              <span className="text-sm text-gray-700">
                {session.plan_weeks?.week_name || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Training Blocks */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan de Entrenamiento</h3>
          
          {session.training_blocks && session.training_blocks.length > 0 ? (
            <div className="space-y-4">
              {session.training_blocks.map((block, blockIndex) => (
                <Card key={block.id || blockIndex}>
                  <CardContent className="p-4">
                    {/* Block Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Badge variant="primary">
                          Bloque {blockIndex + 1}
                        </Badge>
                        {block.block_type && (
                          <Badge variant="default">
                            {block.block_type}
                          </Badge>
                        )}
                      </div>
                      {block.rounds && (
                        <div className="text-sm text-gray-600">
                          {block.rounds} ronda{block.rounds !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>

                    {/* Block Description */}
                    {block.block_description && (
                      <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">{block.block_description}</p>
                      </div>
                    )}

                    {/* Exercises */}
                    {block.block_exercises && block.block_exercises.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-800">Ejercicios:</h4>
                        <div className="space-y-2">
                          {block.block_exercises.map((exercise, exerciseIndex) => (
                            <div
                              key={exercise.id || exerciseIndex}
                              className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg"
                            >
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">
                                  {exercise.exercise_name}
                                </div>
                                {exercise.notes && (
                                  <div className="text-sm text-gray-600 mt-1">
                                    {exercise.notes}
                                  </div>
                                )}
                              </div>
                              <div className="text-right text-sm">
                                {exercise.reps && (
                                  <div className="text-gray-600">
                                    {exercise.reps} reps
                                  </div>
                                )}
                                {exercise.weight_kg && (
                                  <div className="text-gray-600">
                                    {exercise.weight_kg} kg
                                  </div>
                                )}
                                {exercise.duration_seconds && (
                                  <div className="text-gray-600">
                                    {Math.floor(exercise.duration_seconds / 60)}:{(exercise.duration_seconds % 60).toString().padStart(2, '0')}
                                  </div>
                                )}
                                {exercise.distance_meters && (
                                  <div className="text-gray-600">
                                    {exercise.distance_meters}m
                                  </div>
                                )}
                                {exercise.calories && (
                                  <div className="text-gray-600">
                                    {exercise.calories} cal
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Block Notes */}
                    {block.notes && (
                      <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Notas:</strong> {block.notes}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Dumbbell size={48} className="mx-auto mb-4 text-gray-300" />
              <p>No hay ejercicios definidos para esta sesión</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          {onStartWorkout && (
            <Button onClick={onStartWorkout} className="bg-blue-600 hover:bg-blue-700">
              Iniciar Entrenamiento
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
