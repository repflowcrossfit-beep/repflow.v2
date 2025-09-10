import React, { useState } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { ExerciseOption, getExercisesByBlockType, exerciseOptionToMovement } from '../../data/exercisesByCategory';
import { Exercise } from '../../types';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

interface ExerciseSelectorProps {
  blockType: string;
  onSelectExercise: (exercise: Exercise) => void;
  onClose: () => void;
}

export const ExerciseSelector: React.FC<ExerciseSelectorProps> = ({
  blockType,
  onSelectExercise,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const availableExercises = getExercisesByBlockType(blockType);
  
  // Filtrar ejercicios
  const filteredExercises = availableExercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Obtener categorías únicas
  const categories = ['all', ...Array.from(new Set(availableExercises.map(e => e.category)))];
  
  const categoryLabels: { [key: string]: string } = {
    all: 'Todos',
    strength: 'Fuerza',
    cardio: 'Cardio',
    gymnastics: 'Gimnásticos',
    olympic: 'Olímpicos',
    accessory: 'Accesorios',
  };

  const handleSelectExercise = (exerciseOption: ExerciseOption) => {
    const exercise: Exercise = {
      id: `exercise-${Date.now()}`,
      movement: exerciseOptionToMovement(exerciseOption),
      reps: exerciseOption.defaultReps,
      weight: exerciseOption.defaultWeight,
      distance: exerciseOption.defaultDistance,
      duration: exerciseOption.defaultDuration,
    };
    
    onSelectExercise(exercise);
    onClose();
  };

  const getBlockTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      warmup: 'Calentamiento',
      strength: 'Fuerza',
      skill: 'Técnica',
      fortime: 'For Time',
      amrap: 'AMRAP',
      emom: 'EMOM',
      tabata: 'Tabata',
      interval: 'Intervalos',
      cooldown: 'Enfriamiento',
      accessory: 'Accesorios',
    };
    return labels[type] || type;
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      strength: 'bg-green-100 text-green-800',
      cardio: 'bg-red-100 text-red-800',
      gymnastics: 'bg-purple-100 text-purple-800',
      olympic: 'bg-yellow-100 text-yellow-800',
      accessory: 'bg-blue-100 text-blue-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end lg:items-center justify-center p-0 lg:p-4">
      <div className="bg-white rounded-t-2xl lg:rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg lg:text-xl font-bold text-gray-900">
              Seleccionar Ejercicio
            </h2>
            <p className="text-sm text-gray-600">
              Para bloque: {getBlockTypeLabel(blockType)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="p-4 lg:p-6 border-b border-gray-200 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar ejercicios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="text-xs lg:text-sm"
              >
                {categoryLabels[category] || category}
              </Button>
            ))}
          </div>
        </div>

        {/* Exercise List */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {filteredExercises.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No se encontraron ejercicios
              </h3>
              <p className="text-gray-600">
                Intenta ajustar los filtros o el término de búsqueda
              </p>
            </div>
          ) : (
            <div className="space-y-2 lg:space-y-3">
              {filteredExercises.map((exercise) => (
                <Card 
                  key={exercise.id} 
                  hover
                  onClick={() => handleSelectExercise(exercise)}
                >
                  <CardContent className="p-3 lg:p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm lg:text-base font-medium text-gray-900 truncate">
                          {exercise.name}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge 
                            size="sm" 
                            className={getCategoryColor(exercise.category)}
                          >
                            {categoryLabels[exercise.category] || exercise.category}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {exercise.unit === 'weight' && exercise.defaultWeight && `${exercise.defaultWeight}kg`}
                            {exercise.unit === 'reps' && exercise.defaultReps && `${exercise.defaultReps} reps`}
                            {exercise.unit === 'time' && exercise.defaultDuration && `${Math.floor(exercise.defaultDuration / 60)}:${(exercise.defaultDuration % 60).toString().padStart(2, '0')}`}
                            {exercise.unit === 'distance' && exercise.defaultDistance && `${exercise.defaultDistance}m`}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectExercise(exercise);
                        }}
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};