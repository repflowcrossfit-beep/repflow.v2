import React, { useState, useEffect } from 'react';
import { Search, Filter, Play, Target, Dumbbell } from 'lucide-react';
import { movementsService, MovementDetailed } from '../lib/supabase';
import { MovementDetail as MovementDetailModal } from '../components/wod/MovementDetail';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface MovementsDictionaryProps {
  onMovementClick?: (movementId: string) => void;
}

export const MovementsDictionary: React.FC<MovementsDictionaryProps> = ({ onMovementClick }) => {
  const [movements, setMovements] = useState<MovementDetailed[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<MovementDetailed[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedMovement, setSelectedMovement] = useState<MovementDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load movements from Supabase
  useEffect(() => {
    const loadMovements = async () => {
      try {
        setLoading(true);
        const data = await movementsService.getPublicMovements();
        setMovements(data);
        setFilteredMovements(data);
      } catch (err) {
        setError('Error loading movements');
        console.error('Error loading movements:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMovements();
  }, []);

  const categories = [
    { id: 'all', label: 'Todos', icon: '🏋️' },
    { id: 'strength', label: 'Fuerza', icon: '💪' },
    { id: 'cardio', label: 'Cardio', icon: '🏃‍♂️' },
    { id: 'gymnastics', label: 'Gimnasia', icon: '🤸‍♂️' },
    { id: 'olympic', label: 'Olímpicos', icon: '🥇' },
    { id: 'accessory', label: 'Accesorios', icon: '🔧' },
  ];

  const difficulties = [
    { id: 'all', label: 'Todos' },
    { id: 'beginner', label: 'Principiante' },
    { id: 'intermediate', label: 'Intermedio' },
    { id: 'advanced', label: 'Avanzado' },
  ];

  useEffect(() => {
    const filterMovements = async () => {
      try {
        let filtered = movements;

        // Filter by search term
        if (searchTerm) {
          filtered = await movementsService.searchMovements(searchTerm);
        }

        // Filter by category
        if (selectedCategory !== 'all') {
          filtered = filtered.filter(movement => movement.category === selectedCategory);
        }

        // Filter by difficulty
        if (selectedDifficulty !== 'all') {
          filtered = filtered.filter(movement => movement.difficulty === selectedDifficulty);
        }

        setFilteredMovements(filtered);
      } catch (err) {
        console.error('Error filtering movements:', err);
      }
    };

    filterMovements();
  }, [searchTerm, selectedCategory, selectedDifficulty, movements]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'danger';
      default: return 'default';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'strength': return 'bg-green-100 text-green-800';
      case 'cardio': return 'bg-red-100 text-red-800';
      case 'gymnastics': return 'bg-purple-100 text-purple-800';
      case 'olympic': return 'bg-yellow-100 text-yellow-800';
      case 'accessory': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'strength': return '🏋️‍♂️';
      case 'cardio': return '🏃‍♂️';
      case 'gymnastics': return '🤸‍♂️';
      case 'olympic': return '🥇';
      case 'accessory': return '💪';
      default: return '⚡';
    }
  };

  return (
    <>
      <div className="space-y-4 lg:space-y-6 p-4 lg:p-6">
        {/* Header */}
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-dark-800 mb-1 lg:mb-2">Diccionario de Movimientos</h1>
          <p className="text-sm lg:text-base text-gray-600">
            Explora todos los ejercicios con instrucciones detalladas, consejos y variaciones
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar movimientos, músculos, equipamiento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="space-y-3 lg:space-y-4">
          {/* Category Filter */}
          <div>
            <h3 className="text-xs lg:text-sm font-medium text-gray-700 mb-2">Categorías</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="whitespace-nowrap text-xs lg:text-sm"
                >
                  <span className="mr-1">{category.icon}</span>
                  {category.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div>
            <h3 className="text-xs lg:text-sm font-medium text-gray-700 mb-2">Dificultad</h3>
            <div className="flex flex-wrap gap-2">
              {difficulties.map((difficulty) => (
                <Button
                  key={difficulty.id}
                  variant={selectedDifficulty === difficulty.id ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedDifficulty(difficulty.id)}
                  className="whitespace-nowrap text-xs lg:text-sm"
                >
                  {difficulty.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          {loading && (
            <p className="text-xs lg:text-sm text-gray-600">Cargando movimientos...</p>
          )}
          {error && (
            <p className="text-xs lg:text-sm text-red-600">{error}</p>
          )}
          {!loading && !error && (
          <p className="text-xs lg:text-sm text-gray-600">
            {filteredMovements.length} movimiento{filteredMovements.length !== 1 ? 's' : ''} encontrado{filteredMovements.length !== 1 ? 's' : ''}
          </p>
          )}
          
          {(searchTerm || selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedDifficulty('all');
              }}
            >
              Limpiar filtros
            </Button>
          )}
        </div>

        {/* Movements Grid */}
        {loading ? (
          <div className="grid gap-3 lg:gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index}>
                <CardContent className="p-3 lg:p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-16 bg-gray-200 rounded mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
        <div className="grid gap-3 lg:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMovements.map((movement) => (
            <Card 
              key={movement.id} 
              hover
              onClick={() => setSelectedMovement(movement)}
            >
              <CardContent className="p-3 lg:p-4">
                <div className="flex items-start justify-between mb-2 lg:mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="text-xl lg:text-2xl">{getCategoryIcon(movement.category)}</div>
                    <div>
                      <h3 className="text-sm lg:text-base font-semibold text-gray-900">{movement.name}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge 
                          size="sm"
                          className={getCategoryColor(movement.category)}
                        >
                          {movement.category}
                        </Badge>
                        <Badge 
                          variant={getDifficultyColor(movement.difficulty)}
                          size="sm"
                        >
                          {movement.difficulty}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs lg:text-sm text-gray-600 mb-2 lg:mb-3 line-clamp-2">
                  {movement.description}
                </p>

                {/* Equipment & Muscles */}
                <div className="space-y-1 lg:space-y-2 mb-3 lg:mb-4">
                  <div className="flex items-center text-xs text-gray-500">
                    <Dumbbell size={12} className="mr-1" />
                    <span className="truncate">
                      {movement.equipment.slice(0, 2).join(', ')}
                      {movement.equipment.length > 2 && ` +${movement.equipment.length - 2}`}
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <Target size={12} className="mr-1" />
                    <span className="truncate">
                      {movement.muscles.slice(0, 2).join(', ')}
                      {movement.muscles.length > 2 && ` +${movement.muscles.length - 2}`}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onMovementClick) {
                        onMovementClick(movement.id.toString());
                      } else {
                        setSelectedMovement(movement);
                      }
                    }}
                  >
                    <span className="text-xs lg:text-sm">Ver detalles</span>
                  </Button>
                  {movement.videoUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(movement.videoUrl, '_blank');
                      }}
                    >
                      <Play size={16} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        )}

        {/* Empty State */}
        {!loading && filteredMovements.length === 0 && (
          <Card>
            <CardContent className="text-center py-8 lg:py-12">
              <div className="text-4xl lg:text-6xl mb-3 lg:mb-4">🔍</div>
              <h3 className="text-base lg:text-lg font-medium text-gray-900 mb-2">
                No se encontraron movimientos
              </h3>
              <p className="text-sm lg:text-base text-gray-600 mb-3 lg:mb-4">
                Intenta ajustar los filtros o buscar con otros términos
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
              >
                Limpiar filtros
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Movement Detail Modal */}
      {selectedMovement && (
        <MovementDetailModal
          movement={{
            ...selectedMovement,
            videoUrl: selectedMovement?.video_url,
            imageUrl: selectedMovement?.image_url,
            commonMistakes: selectedMovement?.common_mistakes
          }}
          onClose={() => setSelectedMovement(null)}
        />
      )}
    </>
  );
};