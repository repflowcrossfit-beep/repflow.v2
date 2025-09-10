import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Calendar, Target, TrendingUp } from 'lucide-react';
import { PlanWeek, TrainingSession } from '../../types/enhancedTrainingTypes';
import { enhancedPlansUIService } from '../../services/enhancedPlansUIService';
import { SessionCard } from './SessionCard';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface WeekCardProps {
  week: PlanWeek;
  onEditSession?: (session: TrainingSession) => void;
  onDeleteSession?: (sessionId: string) => void;
  onStartSession?: (session: TrainingSession) => void;
  onAddSession?: (weekId: string, dayOfWeek: number) => void;
  onUpdateSessionDate?: (sessionId: string, newDate: string | null) => void;
  onExerciseClick?: (movementId: string) => void;
  compact?: boolean;
  defaultExpanded?: boolean;
}

export const WeekCard: React.FC<WeekCardProps> = ({
  week,
  onEditSession,
  onDeleteSession,
  onStartSession,
  onAddSession,
  onUpdateSessionDate,
  onExerciseClick,
  compact = false,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const sessions = week.training_sessions || [];
  const sessionsCount = sessions.length;
  const totalBlocks = sessions.reduce((total, session) => 
    total + (session.training_blocks?.length || 0), 0);
  const totalExercises = sessions.reduce((total, session) => 
    total + (session.training_blocks?.reduce((blockTotal, block) => 
      blockTotal + (block.block_exercises?.length || 0), 0) || 0), 0);

  // Get scheduled days
  const scheduledDays = new Set(sessions.map(s => s.day_of_week));
  const availableDays = [1, 2, 3, 4, 5, 6, 7].filter(day => !scheduledDays.has(day));

  const handleToggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-bold">
            {week.week_number}
          </div>
          <div>
            <div className="font-medium text-gray-900">Semana {week.week_number}</div>
            <div className="text-sm text-gray-600">{sessionsCount} sesiones</div>
          </div>
        </div>
        
        <div className="text-xs text-gray-500">
          {totalBlocks} bloques • {totalExercises} ejercicios
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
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
            
            <div className="w-10 h-10 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-bold">
              {week.week_number}
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900">Semana {week.week_number}</h3>
              <p className="text-sm text-gray-600">
                {week.week_description || `Semana ${week.week_number} del plan de entrenamiento`}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {week.intensity_level && (
              <Badge variant={
                week.intensity_level === 'peak' ? 'danger' :
                week.intensity_level === 'build' ? 'warning' : 'success'
              }>
                {week.intensity_level}
              </Badge>
            )}
          </div>
        </div>
        
        {/* Week Stats */}
        <div className="flex items-center space-x-4 mt-3 text-sm text-gray-600">
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>{sessionsCount} sesiones</span>
          </div>
          <div className="flex items-center">
            <Target size={14} className="mr-1" />
            <span>{totalBlocks} bloques</span>
          </div>
          <div className="flex items-center">
            <TrendingUp size={14} className="mr-1" />
            <span>{totalExercises} ejercicios</span>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          {/* Sessions List */}
          <div className="space-y-3">
            {sessions
              .sort((a, b) => a.day_of_week - b.day_of_week)
              .map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onEdit={onEditSession}
                  onDelete={onDeleteSession}
                  onStart={onStartSession}
                  onUpdateDate={onUpdateSessionDate}
                  onExerciseClick={onExerciseClick}
                  compact={false}
                  defaultExpanded={defaultExpanded}
                />
              ))}
            
            {sessions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar size={48} className="mx-auto mb-3 text-gray-400" />
                <p className="text-sm">No hay sesiones programadas para esta semana</p>
              </div>
            )}
          </div>

          {/* Add Session Button */}
          {onAddSession && availableDays.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-gray-600 self-center mr-2">Añadir sesión:</span>
                {availableDays.map(dayOfWeek => (
                  <Button
                    key={dayOfWeek}
                    onClick={() => onAddSession(week.id, dayOfWeek)}
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                  >
                    <Plus size={12} className="mr-1" />
                    {enhancedPlansUIService.getDayName(dayOfWeek)}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};
