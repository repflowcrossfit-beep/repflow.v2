import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Play, Edit3, Trash2, Clock, Target, Users, Calendar } from 'lucide-react';
import { TrainingSession, TrainingBlock, BlockExercise } from '../../types/enhancedTrainingTypes';
import { enhancedPlansUIService } from '../../services/enhancedPlansUIService';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface SessionCardProps {
  session: TrainingSession;
  onEdit?: (session: TrainingSession) => void;
  onDelete?: (sessionId: string) => void;
  onStart?: (session: TrainingSession) => void;
  onUpdateDate?: (sessionId: string, newDate: string | null) => void;
  onExerciseClick?: (movementId: string) => void;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  onEdit,
  onDelete,
  onStart,
  onUpdateDate,
  onExerciseClick,
  compact = false,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showDateEditor, setShowDateEditor] = useState(false);

  const dayName = enhancedPlansUIService.getDayName(session.day_of_week);
  const blocksCount = session.training_blocks?.length || 0;
  const totalExercises = session.training_blocks?.reduce((total, block) => 
    total + (block.block_exercises?.length || 0), 0) || 0;

  const handleToggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-100 text-primary-800 rounded-full flex items-center justify-center text-sm font-bold">
            {dayName.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-gray-900">{dayName}</div>
            <div className="text-sm text-gray-600">{session.session_name}</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="text-xs text-gray-500">
            {blocksCount} bloques • {totalExercises} ejercicios
          </div>
          {onStart && (
            <Button
              onClick={() => onStart(session)}
              variant="primary"
              size="sm"
            >
              <Play size={14} />
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        {/* Session Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={handleToggleExpanded}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown size={16} className="text-gray-600" />
                ) : (
                  <ChevronRight size={16} className="text-gray-600" />
                )}
              </button>
              
              <div className="w-10 h-10 bg-primary-100 text-primary-800 rounded-full flex items-center justify-center font-bold">
                {dayName.charAt(0)}
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900">{dayName}</h4>
                <p className="text-sm text-gray-600">{session.session_name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {session.difficulty_override && (
                <Badge variant={
                  session.difficulty_override === 'RX' ? 'danger' :
                  session.difficulty_override === 'Scaled' ? 'warning' : 'success'
                }>
                  {session.difficulty_override}
                </Badge>
              )}
              
              <div className="flex space-x-1">
                {onStart && (
                  <Button
                    onClick={() => onStart(session)}
                    variant="primary"
                    size="sm"
                  >
                    <Play size={14} />
                    Iniciar
                  </Button>
                )}
                
                {onEdit && (
                  <Button
                    onClick={() => onEdit(session)}
                    variant="ghost"
                    size="sm"
                  >
                    <Edit3 size={14} />
                  </Button>
                )}
                
                {onDelete && (
                  <Button
                    onClick={() => onDelete(session.id)}
                    variant="ghost"
                    size="sm"
                  >
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          {/* Session Stats */}
          <div className="flex items-center space-x-4 mt-3 text-sm text-gray-600">
            <div className="flex items-center">
              <Clock size={14} className="mr-1" />
              <span>{session.estimated_duration_minutes} min</span>
            </div>
            <div className="flex items-center">
              <Target size={14} className="mr-1" />
              <span>{blocksCount} bloques</span>
            </div>
            <div className="flex items-center">
              <Users size={14} className="mr-1" />
              <span>{totalExercises} ejercicios</span>
            </div>
            {session.scheduled_date && (
              <div className="flex items-center">
                <Calendar size={14} className="mr-1" />
                <span>{new Date(session.scheduled_date + 'T00:00:00').toLocaleDateString('es-ES')}</span>
              </div>
            )}
          </div>
          
          {/* Date Management */}
          <div className="flex items-center space-x-2 mt-3">
            {session.scheduled_date ? (
              <div className="flex items-center space-x-2">
                <Badge variant="default" className="text-xs">
                  📅 {new Date(session.scheduled_date + 'T00:00:00').toLocaleDateString('es-ES')}
                </Badge>
                {onUpdateDate && (
                  <button
                    onClick={() => setShowDateEditor(true)}
                    className="text-xs text-blue-600 hover:text-blue-800 underline"
                  >
                    Cambiar fecha
                  </button>
                )}
              </div>
            ) : (
              onUpdateDate && (
                <button
                  onClick={() => setShowDateEditor(true)}
                  className="text-xs text-gray-500 hover:text-gray-700 underline"
                >
                  + Asignar fecha
                </button>
              )
            )}
          </div>
          
          {session.session_description && (
            <p className="text-sm text-gray-600 mt-2">{session.session_description}</p>
          )}
        </div>

        {/* Blocks List (Expandable) */}
        {isExpanded && session.training_blocks && session.training_blocks.length > 0 && (
          <div className="p-4 space-y-3">
            {session.training_blocks
              .sort((a, b) => a.order_index - b.order_index)
              .map((block) => (
                <BlockPreview key={block.id} block={block} onExerciseClick={onExerciseClick} />
              ))}
          </div>
        )}
        
        {/* Notes */}
        {isExpanded && (session.warm_up_notes || session.cool_down_notes || session.coach_notes) && (
          <div className="p-4 bg-gray-50 border-t border-gray-100">
            {session.warm_up_notes && (
              <div className="mb-2">
                <span className="text-xs font-medium text-gray-700">Calentamiento: </span>
                <span className="text-xs text-gray-600">{session.warm_up_notes}</span>
              </div>
            )}
            {session.cool_down_notes && (
              <div className="mb-2">
                <span className="text-xs font-medium text-gray-700">Enfriamiento: </span>
                <span className="text-xs text-gray-600">{session.cool_down_notes}</span>
              </div>
            )}
            {session.coach_notes && (
              <div>
                <span className="text-xs font-medium text-gray-700">Notas del Coach: </span>
                <span className="text-xs text-gray-600">{session.coach_notes}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
      
      {/* Date Editor Modal */}
      {showDateEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {session.scheduled_date ? 'Cambiar fecha' : 'Asignar fecha'}
            </h3>
            <DateEditor
              currentDate={session.scheduled_date || null}
              onSave={(newDate) => {
                if (onUpdateDate) {
                  onUpdateDate(session.id, newDate);
                }
                setShowDateEditor(false);
              }}
              onCancel={() => setShowDateEditor(false)}
            />
          </div>
        </div>
      )}
    </Card>
  );
};

// Sub-component for date editing
interface DateEditorProps {
  currentDate: string | null;
  onSave: (newDate: string | null) => void;
  onCancel: () => void;
}

const DateEditor: React.FC<DateEditorProps> = ({ currentDate, onSave, onCancel }) => {
  const [date, setDate] = useState(currentDate || '');

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fecha programada
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {date && (
          <p className="text-xs text-gray-500 mt-1">
            Fecha seleccionada: {new Date(date + 'T00:00:00').toLocaleDateString('es-ES')}
          </p>
        )}
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button onClick={onCancel} variant="ghost" size="sm">
          Cancelar
        </Button>
        {currentDate && (
          <Button 
            onClick={() => onSave(null)} 
            variant="ghost" 
            size="sm"
            className="text-red-600 hover:text-red-700"
          >
            Quitar fecha
          </Button>
        )}
        <Button onClick={() => onSave(date || null)} variant="primary" size="sm">
          Guardar
        </Button>
      </div>
    </div>
  );
};

// Sub-component for block preview
interface BlockPreviewProps {
  block: TrainingBlock;
  onExerciseClick?: (movementId: string) => void;
}

const BlockPreview: React.FC<BlockPreviewProps> = ({ block, onExerciseClick }) => {
  const [isBlockExpanded, setIsBlockExpanded] = useState(false);
  const icon = enhancedPlansUIService.getBlockTypeIcon(block.block_type);
  const intensityColor = enhancedPlansUIService.getIntensityColor(block.intensity_level);
  const exercisesCount = block.block_exercises?.length || 0;

  const handleToggleBlock = () => {
    setIsBlockExpanded(!isBlockExpanded);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Block Header */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleBlock}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            {isBlockExpanded ? (
              <ChevronDown size={14} className="text-gray-600" />
            ) : (
              <ChevronRight size={14} className="text-gray-600" />
            )}
          </button>
          <span className="text-lg">{icon}</span>
          <div>
            <h5 className="font-medium text-gray-900">{block.block_name}</h5>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>{exercisesCount} ejercicios</span>
              {block.rounds > 1 && (
                <>
                  <span>•</span>
                  <span>{block.rounds} rondas</span>
                </>
              )}
              {block.duration_minutes && (
                <>
                  <span>•</span>
                  <span>{block.duration_minutes} min</span>
                </>
              )}
              {block.time_cap_minutes && (
                <>
                  <span>•</span>
                  <span>Cap: {block.time_cap_minutes} min</span>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {block.intensity_level && (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${intensityColor}`}>
              {block.intensity_level}
            </span>
          )}
          
          {block.scoring_type && (
            <Badge variant="default">
              {block.scoring_type}
            </Badge>
          )}
        </div>
      </div>

      {/* Exercises List (Expandable) */}
      {isBlockExpanded && block.block_exercises && block.block_exercises.length > 0 && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-100 pt-3">
            <div className="space-y-2">
              {block.block_exercises
                .sort((a, b) => a.order_index - b.order_index)
                .map((exercise, index) => (
                  <ExerciseItem 
                    key={exercise.id} 
                    exercise={exercise} 
                    exerciseNumber={index + 1} 
                    onExerciseClick={onExerciseClick}
                  />
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Block Description */}
      {isBlockExpanded && block.block_description && (
        <div className="px-3 pb-3">
          <div className="border-t border-gray-100 pt-3">
            <p className="text-sm text-gray-600">{block.block_description}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-component for exercise item
interface ExerciseItemProps {
  exercise: BlockExercise;
  exerciseNumber: number;
  onExerciseClick?: (movementId: string) => void;
}

const ExerciseItem: React.FC<ExerciseItemProps> = ({ exercise, exerciseNumber, onExerciseClick }) => {
  const formatExerciseDetails = () => {
    const details = [];
    
    if (exercise.reps) {
      details.push(`${exercise.reps} reps`);
    }
    
    if (exercise.weight_kg) {
      details.push(`${exercise.weight_kg} kg`);
    }
    
    if (exercise.distance_meters) {
      details.push(`${exercise.distance_meters}m`);
    }
    
    if (exercise.duration_seconds) {
      const minutes = Math.floor(exercise.duration_seconds / 60);
      const seconds = exercise.duration_seconds % 60;
      if (minutes > 0) {
        details.push(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else {
        details.push(`${seconds}s`);
      }
    }
    
    if (exercise.calories) {
      details.push(`${exercise.calories} cal`);
    }
    
    if (exercise.percentage_1rm) {
      details.push(`${exercise.percentage_1rm}% 1RM`);
    }
    
    return details.join(' • ');
  };

  const exerciseName = exercise.movement_name || exercise.movement?.name || exercise.exercise_name || 'Ejercicio sin nombre';

  const handleClick = () => {
    if (onExerciseClick && exercise.movement_id) {
      onExerciseClick(exercise.movement_id);
    }
  };

  return (
    <div 
      className={`flex items-start space-x-3 p-2 bg-gray-50 rounded ${
        onExerciseClick && exercise.movement_id ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''
      }`}
      onClick={handleClick}
    >
      <div className="w-6 h-6 bg-primary-200 text-primary-800 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0">
        {exerciseNumber}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 text-sm">{exerciseName}</div>
        
        {formatExerciseDetails() && (
          <div className="text-xs text-gray-600 mt-1">
            {formatExerciseDetails()}
          </div>
        )}
        
        {exercise.rest_seconds > 0 && (
          <div className="text-xs text-blue-600 mt-1">
            Descanso: {exercise.rest_seconds}s
          </div>
        )}
        
        {exercise.notes && (
          <div className="text-xs text-gray-500 mt-1 italic">
            {exercise.notes}
          </div>
        )}
        
        {exercise.tempo && (
          <div className="text-xs text-purple-600 mt-1">
            Tempo: {exercise.tempo}
          </div>
        )}
      </div>
    </div>
  );
};
