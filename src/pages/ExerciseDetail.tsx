import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Heart, Target, Dumbbell, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { supabase } from '../lib/supabase';

interface MovementDetail {
  id: number;
  name: string;
  description: string;
  category: string;
  equipment_required: string[];
  target_muscle_groups: string[];
  difficulty_level?: string;
  instructions?: string[];
  video_url?: string;
  image_url?: string;
  tips?: string[];
  common_mistakes?: string[];
  variations?: string[];
}

interface ExerciseDetailProps {
  movementId: string;
  onBack: () => void;
}

export default function ExerciseDetail({ movementId, onBack }: ExerciseDetailProps) {
  const [exercise, setExercise] = useState<MovementDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (movementId) {
        try {
          setLoading(true);
          console.log('🔍 Loading exercise details for movementId:', movementId);
          
          const { data, error } = await supabase
            .from('movements_detailed')
            .select('*')
            .eq('id', movementId)
            .single();

          if (error) {
            console.error('Error loading exercise details:', error);
            return;
          }

          console.log('🔍 Exercise data received:', data);
          setExercise(data);
        } catch (error) {
          console.error('Error loading exercise details:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadData();
  }, [movementId]);

  const getCategoryColor = (category: string) => {
    const colors = {
      'cardio': 'bg-red-100 text-red-800',
      'strength': 'bg-blue-100 text-blue-800',
      'flexibility': 'bg-green-100 text-green-800',
      'balance': 'bg-purple-100 text-purple-800',
      'gymnastics': 'bg-yellow-100 text-yellow-800',
      'weightlifting': 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      'beginner': 'bg-green-100 text-green-800',
      'intermediate': 'bg-yellow-100 text-yellow-800',
      'advanced': 'bg-red-100 text-red-800'
    };
    return colors[difficulty as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando ejercicio...</p>
        </div>
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Ejercicio no encontrado</p>
          <Button onClick={onBack} variant="primary">
            <ArrowLeft size={16} />
            Volver
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={onBack}
              variant="ghost"
              size="sm"
            >
              <ArrowLeft size={16} />
              Volver
            </Button>
            
            <div className="flex items-center space-x-2">
              <Badge className={getCategoryColor(exercise.category)}>
                {exercise.category}
              </Badge>
              {exercise.difficulty_level && (
                <Badge className={getDifficultyColor(exercise.difficulty_level)}>
                  {exercise.difficulty_level}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Exercise Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{exercise.name}</h1>
          <p className="text-lg text-gray-600">{exercise.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video/Image Section */}
            <Card>
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <Play size={20} className="mr-2" />
                  Demostración
                </h2>
                
                {exercise.video_url ? (
                  <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative">
                    <video
                      src={exercise.video_url}
                      controls
                      className="w-full h-full object-cover"
                    >
                      Tu navegador no soporta el elemento video.
                    </video>
                  </div>
                ) : exercise.image_url ? (
                  <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={exercise.image_url}
                      alt={exercise.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <Dumbbell size={48} className="mx-auto mb-2" />
                      <p>No hay media disponible</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Instructions */}
            {exercise.instructions && exercise.instructions.length > 0 && (
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-semibold mb-4">Instrucciones</h2>
                  <ol className="space-y-3">
                    {exercise.instructions.map((instruction, index) => (
                      <li key={index} className="flex items-start">
                        <span className="bg-primary-100 text-primary-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-gray-700">
                          {typeof instruction === 'string' ? instruction : JSON.stringify(instruction)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Card>
            )}

            {/* Tips */}
            {exercise.tips && exercise.tips.length > 0 && (
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center">
                    <Target size={20} className="mr-2" />
                    Consejos
                  </h2>
                  <ul className="space-y-2">
                    {exercise.tips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-2">•</span>
                        <span className="text-gray-700">
                          {typeof tip === 'string' ? tip : JSON.stringify(tip)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {/* Common Mistakes */}
            {exercise.common_mistakes && exercise.common_mistakes.length > 0 && (
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-semibold mb-4 text-red-700">Errores Comunes</h2>
                  <ul className="space-y-2">
                    {exercise.common_mistakes.map((mistake, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-red-500 mr-2">⚠</span>
                        <span className="text-gray-700">
                          {typeof mistake === 'string' ? mistake : JSON.stringify(mistake)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Exercise Info */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Información</h3>
                
                {/* Target Muscles */}
                {exercise.target_muscle_groups && exercise.target_muscle_groups.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Heart size={16} className="mr-1" />
                      Músculos objetivo
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {exercise.target_muscle_groups.map((muscle, index) => (
                        <Badge key={index} variant="success" className="text-xs">
                          {typeof muscle === 'string' ? muscle : JSON.stringify(muscle)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Equipment */}
                {exercise.equipment_required && exercise.equipment_required.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Dumbbell size={16} className="mr-1" />
                      Equipamiento
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {exercise.equipment_required.map((equipment, index) => (
                        <Badge key={index} variant="default" className="text-xs">
                          {typeof equipment === 'string' ? equipment : JSON.stringify(equipment)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Variations */}
            {exercise.variations && exercise.variations.length > 0 && (
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Variaciones</h3>
                  <ul className="space-y-2">
                    {exercise.variations.map((variation, index) => (
                      <li key={index} className="text-sm text-gray-700">
                        • {typeof variation === 'string' ? variation : JSON.stringify(variation)}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {/* Action Buttons */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Acciones</h3>
                <div className="space-y-3">
                  <Button variant="primary" className="w-full">
                    <Heart size={16} />
                    Añadir a favoritos
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Clock size={16} />
                    Iniciar timer
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
