import React from 'react';
import { Clock, Play, Calendar, MapPin } from 'lucide-react';
import { activePlanService } from '../../services/activePlanService';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface UpcomingWorkoutsProps {
  onStartSession: (session: TrainingSession) => void;
}

export const UpcomingWorkouts: React.FC<UpcomingWorkoutsProps> = ({ onStartSession }) => {
  const upcomingWorkouts = activePlanService.getUpcomingWorkouts(5);

  if (upcomingWorkouts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Calendar size={20} />
            Próximos Entrenamientos
          </h3>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Calendar size={48} className="mx-auto mb-3 opacity-50" />
            <p>No hay entrenamientos programados</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    const todayOnly = new Date(today);
    todayOnly.setHours(0, 0, 0, 0);
    const tomorrowOnly = new Date(tomorrow);
    tomorrowOnly.setHours(0, 0, 0, 0);

    if (dateOnly.getTime() === todayOnly.getTime()) {
      return 'Hoy';
    } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
      return 'Mañana';
    } else {
      return date.toLocaleDateString('es-ES', { 
        weekday: 'short', 
        day: 'numeric', 
        month: 'short' 
      });
    }
  };

  const getDaysUntilBadge = (daysUntil: number) => {
    if (daysUntil === 0) return { text: 'Hoy', variant: 'success' as const };
    if (daysUntil === 1) return { text: 'Mañana', variant: 'primary' as const };
    if (daysUntil <= 3) return { text: `${daysUntil} días`, variant: 'primary' as const };
    return { text: `${daysUntil} días`, variant: 'default' as const };
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Calendar size={20} />
          Próximos Entrenamientos
        </h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {upcomingWorkouts.map(({ session, scheduledDate, daysUntil, weekNumber }, index) => {
            const badge = getDaysUntilBadge(daysUntil);
            const isToday = daysUntil === 0;
            
            return (
              <div
                key={session.id}
                className={`
                  p-3 rounded-lg border transition-all
                  ${isToday ? 'border-primary-300 bg-primary-50' : 'border-gray-200 bg-white hover:border-gray-300'}
                `}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-900">
                        {session.session_name}
                      </h4>
                      <Badge variant={badge.variant} size="sm">
                        {badge.text}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{formatDate(scheduledDate)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={14} />
                        <span>Semana {weekNumber}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>~{session.estimated_duration_minutes}min</span>
                      </div>
                    </div>
                    
                    {session.session_description && (
                      <p className="text-sm text-gray-500 mb-2">
                        {session.session_description}
                      </p>
                    )}
                    
                    {/* Preview de bloques */}
                    {session.training_blocks && session.training_blocks.length > 0 && (
                      <div className="text-xs text-gray-500">
                        {session.training_blocks.length} {session.training_blocks.length === 1 ? 'bloque' : 'bloques'}: {' '}
                        {session.training_blocks.slice(0, 2).map(block => block.block_name).join(', ')}
                        {session.training_blocks.length > 2 && `... +${session.training_blocks.length - 2} más`}
                      </div>
                    )}
                  </div>
                  
                  {isToday && (
                    <Button
                      size="sm"
                      onClick={() => onStartSession(session)}
                      className="ml-3"
                    >
                      <Play size={14} />
                      Empezar
                    </Button>
                  )}
                </div>
                
                {/* Progress bar si es la primera sesión */}
                {index === 0 && isToday && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>Entrenamiento de hoy</span>
                      <span>¡Listo para empezar!</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div className="bg-primary-500 h-1 rounded-full w-0 animate-pulse"></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
