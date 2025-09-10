import React from 'react';
import { Clock, Users, Tag, Info } from 'lucide-react';
import { WOD } from '../../types';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface WODCardProps {
  wod: WOD;
  onStart?: () => void;
  onExplain?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}

export const WODCard: React.FC<WODCardProps> = ({
  wod,
  onStart,
  onExplain,
  onEdit,
  showActions = true,
}) => {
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

  return (
    <Card className="w-full" hover>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-base lg:text-lg font-semibold text-gray-900">{wod.title}</h3>
            {wod.description && (
              <p className="text-xs lg:text-sm text-gray-600 mt-1">{wod.description}</p>
            )}
          </div>
          {wod.difficulty && (
            <Badge 
              variant={wod.difficulty === 'RX' ? 'danger' : wod.difficulty === 'Scaled' ? 'warning' : 'default'}
            >
              {wod.difficulty}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {/* Time cap */}
        {wod.timeCap && (
          <div className="flex items-center text-xs lg:text-sm text-gray-600 mb-3">
            <Clock size={16} className="mr-1" />
            Time Cap: {Math.floor(wod.timeCap / 60)}:{(wod.timeCap % 60).toString().padStart(2, '0')}
          </div>
        )}

        {/* Blocks */}
        <div className="space-y-1 lg:space-y-2 mb-3 lg:mb-4">
          {wod.blocks.map((block, index) => (
            <div key={block.id} className="flex items-center space-x-2">
              <span className="text-xs text-gray-500 w-4 lg:w-6">{index + 1}.</span>
              <Badge 
                size="sm"
                className={getBlockTypeColor(block.type)}
              >
                {getBlockTypeLabel(block.type)}
              </Badge>
              <span className="text-xs lg:text-sm text-gray-700 flex-1 truncate">{block.title}</span>
              {block.duration && (
                <span className="text-xs text-gray-500">
                  {Math.floor(block.duration / 60)}:{(block.duration % 60).toString().padStart(2, '0')}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Tags */}
        {wod.tags && wod.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3 lg:mb-4">
            {wod.tags.map((tag, index) => (
              <Badge key={index} size="sm" variant="default">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            {onExplain && (
              <Button 
                onClick={onExplain}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Info size={16} />
                Ver detalles
              </Button>
            )}
            {onStart && (
              <Button 
                onClick={onStart}
                variant="primary"
                size="sm"
                className={onExplain ? "" : "flex-1"}
              >
                {onExplain ? "Iniciar" : "Iniciar WOD"}
              </Button>
            )}
            {onEdit && (
              <Button 
                onClick={onEdit}
                variant="outline"
                size="sm"
              >
                Editar
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};