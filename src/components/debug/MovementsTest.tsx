import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface Movement {
  id: string;
  name: string;
  category: string;
  unit: string;
  description: string;
  instructions: string[];
  tips: string[];
  common_mistakes: string[];
  equipment: string[];
  muscles: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  variations: string[];
}

export const MovementsTest: React.FC = () => {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadMovements();
  }, []);

  const loadMovements = async () => {
    try {
      const { data, error } = await supabase
        .from('movements_detailed')
        .select('*')
        .order('category, name');

      if (error) {
        console.error('Error loading movements:', error);
        return;
      }

      console.log('✅ Movimientos cargados:', data);
      setMovements(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMovements = selectedCategory === 'all' 
    ? movements 
    : movements.filter(m => m.category === selectedCategory);

  const categories = ['all', 'olympic', 'strength', 'gymnastics', 'cardio', 'accessory'];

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
      case 'olympic': return 'danger';
      case 'strength': return 'primary';
      case 'gymnastics': return 'warning';
      case 'cardio': return 'success';
      case 'accessory': return 'default';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Cargando movimientos...</h2>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">
          Base de Datos de Movimientos de CrossFit
        </h2>
        <div className="text-lg text-gray-600">
          Total: <strong>{movements.length}</strong> movimientos
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category === 'all' ? 'Todos' : category.charAt(0).toUpperCase() + category.slice(1)}
            {category !== 'all' && (
              <span className="ml-2 text-sm">
                ({movements.filter(m => m.category === category).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Movements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMovements.map((movement) => (
          <Card key={movement.id} className="h-full">
            <CardContent className="p-4 space-y-3">
              {/* Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-bold text-gray-900">{movement.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getCategoryColor(movement.category)}>
                    {movement.category}
                  </Badge>
                  <Badge variant={getDifficultyColor(movement.difficulty)}>
                    {movement.difficulty}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    Unit: {movement.unit}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-700 line-clamp-3">
                {movement.description}
              </p>

              {/* Equipment */}
              {movement.equipment && movement.equipment.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-1">Equipo:</h4>
                  <div className="flex flex-wrap gap-1">
                    {movement.equipment.map((item, index) => (
                      <span 
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-xs rounded-md"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Muscles */}
              {movement.muscles && movement.muscles.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-1">Músculos:</h4>
                  <div className="flex flex-wrap gap-1">
                    {movement.muscles.slice(0, 4).map((muscle, index) => (
                      <span 
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-xs rounded-md text-blue-800"
                      >
                        {muscle}
                      </span>
                    ))}
                    {movement.muscles.length > 4 && (
                      <span className="px-2 py-1 bg-gray-100 text-xs rounded-md">
                        +{movement.muscles.length - 4} más
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Instructions Preview */}
              {movement.instructions && movement.instructions.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-1">Instrucciones:</h4>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {movement.instructions.slice(0, 3).map((instruction, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-500 mr-1">{index + 1}.</span>
                        <span className="line-clamp-1">{instruction}</span>
                      </li>
                    ))}
                    {movement.instructions.length > 3 && (
                      <li className="text-gray-500 italic">
                        +{movement.instructions.length - 3} pasos más...
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Variations */}
              {movement.variations && movement.variations.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-1">Variaciones:</h4>
                  <div className="text-xs text-gray-600">
                    {movement.variations.slice(0, 2).join(', ')}
                    {movement.variations.length > 2 && ` +${movement.variations.length - 2} más`}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMovements.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No se encontraron movimientos para esta categoría.</p>
        </div>
      )}
    </div>
  );
};
