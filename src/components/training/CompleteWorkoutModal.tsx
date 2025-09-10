import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Check, Target, Plus, X, Search } from 'lucide-react';
import { activePlanService } from '../../services/activePlanService';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { exercisesByBlockType, ExerciseOption } from '../../data/exercisesByCategory';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface CompleteWorkoutModalProps {
  session: TrainingSession;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const CompleteWorkoutModal: React.FC<CompleteWorkoutModalProps> = ({
  session,
  isOpen,
  onClose,
  onComplete
}) => {
  const [duration, setDuration] = useState('');
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [feeling, setFeeling] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [notes, setNotes] = useState('');
  const [prs, setPrs] = useState<Array<{
    exerciseId: string;
    movementName: string;
    value: number;
    type: 'weight' | 'reps' | 'time';
  }>>([]);
  const [newPr, setNewPr] = useState({
    exerciseId: '',
    movementName: '',
    value: '',
    type: 'weight' as 'weight' | 'reps' | 'time'
  });
  const [exerciseSearchTerm, setExerciseSearchTerm] = useState('');
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowExerciseDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Crear lista completa de todos los ejercicios disponibles
  const allExercises = useMemo(() => {
    const exercises: ExerciseOption[] = [];
    Object.values(exercisesByBlockType).forEach(categoryExercises => {
      exercises.push(...categoryExercises);
    });
    return exercises;
  }, []);

  // Filtrar ejercicios basado en el término de búsqueda
  const filteredExercises = useMemo(() => {
    if (!exerciseSearchTerm) return allExercises.slice(0, 10); // Mostrar solo los primeros 10 si no hay búsqueda
    
    return allExercises.filter(exercise =>
      exercise.name.toLowerCase().includes(exerciseSearchTerm.toLowerCase())
    ).slice(0, 10); // Limitar a 10 resultados
  }, [allExercises, exerciseSearchTerm]);

  if (!isOpen) return null;

  const handleAddPR = () => {
    if (newPr.movementName && newPr.value) {
      setPrs([...prs, {
        exerciseId: newPr.exerciseId,
        movementName: newPr.movementName,
        value: parseFloat(newPr.value),
        type: newPr.type
      }]);
      setNewPr({ exerciseId: '', movementName: '', value: '', type: 'weight' });
      setExerciseSearchTerm('');
      setShowExerciseDropdown(false);
    }
  };

  const handleSelectExercise = (exercise: ExerciseOption) => {
    // Determinar el tipo por defecto basado en la unidad del ejercicio
    let defaultType: 'weight' | 'reps' | 'time' = 'weight';
    if (exercise.unit === 'reps') defaultType = 'reps';
    else if (exercise.unit === 'time') defaultType = 'time';
    
    setNewPr({
      exerciseId: exercise.id,
      movementName: exercise.name,
      value: '',
      type: defaultType
    });
    setExerciseSearchTerm(exercise.name);
    setShowExerciseDropdown(false);
  };

  const removePR = (index: number) => {
    setPrs(prs.filter((_, i) => i !== index));
  };

  const handleComplete = () => {
    const workoutData = {
      duration: duration ? parseInt(duration) : session.estimated_duration_minutes,
      intensity,
      feeling
    };

    activePlanService.completeSession(session.id, prs, notes, workoutData);
    onComplete();
    onClose();
  };

  const intensityOptions = [
    { value: 'low', label: 'Baja', color: 'bg-green-100 text-green-800', description: 'Fácil, recuperativo' },
    { value: 'medium', label: 'Media', color: 'bg-yellow-100 text-yellow-800', description: 'Moderado, trabajando' },
    { value: 'high', label: 'Alta', color: 'bg-red-100 text-red-800', description: 'Intenso, desafiante' }
  ];

  const feelingEmojis = ['😣', '😕', '😐', '😊', '🤩'];
  const feelingLabels = ['Terrible', 'Malo', 'OK', 'Bien', 'Excelente'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Check size={20} className="text-green-600" />
                Completar Entrenamiento
              </h3>
              <Button variant="outline" size="sm" onClick={onClose}>
                <X size={16} />
              </Button>
            </div>
            <p className="text-sm text-gray-600">{session.session_name}</p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Duración */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duración (minutos)
              </label>
              <Input
                type="number"
                placeholder={session.estimated_duration_minutes.toString()}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            {/* Intensidad */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Intensidad del entrenamiento
              </label>
              <div className="space-y-2">
                {intensityOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setIntensity(option.value as 'low' | 'medium' | 'high')}
                    className={`
                      w-full text-left p-3 rounded-lg border transition-all
                      ${intensity === option.value 
                        ? 'border-primary-500 bg-primary-50' 
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{option.label}</div>
                        <div className="text-sm text-gray-600">{option.description}</div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}>
                        {option.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sensación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ¿Cómo te sentiste?
              </label>
              <div className="flex justify-between gap-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    onClick={() => setFeeling(level as 1 | 2 | 3 | 4 | 5)}
                    className={`
                      flex-1 p-3 rounded-lg border text-center transition-all
                      ${feeling === level 
                        ? 'border-primary-500 bg-primary-50' 
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="text-2xl mb-1">{feelingEmojis[level - 1]}</div>
                    <div className="text-xs font-medium">{feelingLabels[level - 1]}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* PRs */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Target size={16} className="inline mr-1" />
                Récords Personales (PRs)
              </label>
              
              {prs.length > 0 && (
                <div className="space-y-2 mb-3">
                  {prs.map((pr, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                      <div>
                        <span className="font-medium">{pr.movementName}</span>
                        <span className="ml-2 text-sm text-gray-600">
                          {pr.value} {pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? 'reps' : 'seg'}
                        </span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => removePR(index)}>
                        <X size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 p-3 border border-gray-200 rounded-lg">
                <div className="relative" ref={dropdownRef}>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Buscar ejercicio..."
                        value={exerciseSearchTerm}
                        onChange={(e) => {
                          setExerciseSearchTerm(e.target.value);
                          setShowExerciseDropdown(true);
                          setNewPr({ ...newPr, movementName: e.target.value });
                        }}
                        onFocus={() => setShowExerciseDropdown(true)}
                        className="w-full"
                      />
                      <Search size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      
                      {/* Dropdown de ejercicios */}
                      {showExerciseDropdown && filteredExercises.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {filteredExercises.map((exercise) => (
                            <button
                              key={exercise.id}
                              onClick={() => handleSelectExercise(exercise)}
                              className="w-full text-left px-3 py-2 hover:bg-gray-100 focus:bg-gray-100 border-b border-gray-100 last:border-b-0"
                            >
                              <div className="font-medium text-sm">{exercise.name}</div>
                              <div className="text-xs text-gray-500 capitalize">
                                {exercise.category} • {exercise.unit === 'weight' ? 'Peso' : exercise.unit === 'reps' ? 'Repeticiones' : 'Tiempo'}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <select
                      value={newPr.type}
                      onChange={(e) => setNewPr({ ...newPr, type: e.target.value as 'weight' | 'reps' | 'time' })}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="weight">Peso</option>
                      <option value="reps">Reps</option>
                      <option value="time">Tiempo</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Valor"
                    value={newPr.value}
                    onChange={(e) => setNewPr({ ...newPr, value: e.target.value })}
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={handleAddPR}>
                    <Plus size={16} />
                    Agregar PR
                  </Button>
                </div>
              </div>
            </div>

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notas adicionales
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                rows={3}
                placeholder="¿Cómo fue el entrenamiento? ¿Algo que destacar?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {/* Botones */}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancelar
              </Button>
              <Button onClick={handleComplete} className="flex-1">
                <Check size={16} />
                Completar Entrenamiento
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
