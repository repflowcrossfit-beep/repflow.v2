import React from 'react';
import { X, Play, Target, Dumbbell, Users } from 'lucide-react';
import { Movement } from '../../data/movements';
import { CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface MovementDetailProps {
  movement: Movement;
  isOpen: boolean;
  onClose: () => void;
}

export const MovementDetail: React.FC<MovementDetailProps> = ({
  movement,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'Advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between border-b">
          <div className="flex items-center gap-3">
            <Dumbbell className="text-blue-600" size={24} />
            <div>
              <h2 className="text-xl font-bold">{movement.name}</h2>
              <Badge className={getDifficultyColor(movement.difficulty)}>
                {movement.difficulty}
              </Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </Button>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-gray-600">{movement.description}</p>
          </div>

          {/* Instructions */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Target size={18} />
              Instructions
            </h3>
            <ol className="list-decimal list-inside space-y-2">
              {movement.instructions.map((instruction, index) => (
                <li key={index} className="text-gray-700">
                  {instruction}
                </li>
              ))}
            </ol>
          </div>

          {/* Tips */}
          {movement.tips.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Tips</h3>
              <ul className="list-disc list-inside space-y-1">
                {movement.tips.map((tip, index) => (
                  <li key={index} className="text-gray-600">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Muscle Groups */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Users size={18} />
              Muscle Groups
            </h3>
            <div className="flex flex-wrap gap-2">
              {movement.muscleGroups.map((muscle, index) => (
                <Badge key={index} className="bg-blue-100 text-blue-800">
                  {muscle}
                </Badge>
              ))}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Equipment</h3>
            <div className="flex flex-wrap gap-2">
              {movement.equipment.map((equipment, index) => (
                <Badge key={index} className="bg-gray-100 text-gray-800">
                  {equipment}
                </Badge>
              ))}
            </div>
          </div>

          {/* Video placeholder */}
          {movement.videoUrl && (
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Play size={18} />
                Video Demo
              </h3>
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <Play size={48} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-500">Video demo will be available here</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button 
              variant="primary" 
              className="flex-1"
              onClick={() => {
                // Add to workout logic
                console.log('Add to workout:', movement.name);
              }}
            >
              Add to Workout
            </Button>
            <Button 
              variant="secondary" 
              className="flex-1"
              onClick={() => {
                // Start practice mode logic
                console.log('Practice mode:', movement.name);
              }}
            >
              Practice Mode
            </Button>
          </div>
        </CardContent>
      </div>
    </div>
  );
};
