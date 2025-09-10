import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Calendar, List, Dumbbell } from 'lucide-react';
import { WOD } from '../../types';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { storage } from '../../data/storage';
import { calendarService } from '../../services/calendarService';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface CalendarViewProps {
  onWODSelect: (wod: WOD, date: Date) => void;
  onCreateWOD: (date: Date) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  onWODSelect,
  onCreateWOD,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [weekSchedule, setWeekSchedule] = useState<{ [date: string]: string }>({});
  const [wods, setWODs] = useState<WOD[]>([]);
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);

  // Función para cargar las sesiones del mes actual
  const loadTrainingSessions = useCallback(async () => {
    try {
      const sessions = await calendarService.getSessionsForMonth(
        currentDate.getFullYear(),
        currentDate.getMonth()
      );
      setTrainingSessions(sessions);
    } catch (error) {
      console.error('Error loading training sessions:', error);
    }
  }, [currentDate]);

  useEffect(() => {
    setWeekSchedule(storage.getWeekSchedule());
    setWODs(storage.getWODs());
    loadTrainingSessions();
  }, [loadTrainingSessions]);

  // Obtener sesiones para una fecha específica
  const getSessionsForDate = (date: Date): TrainingSession[] => {
    const dateString = date.toISOString().split('T')[0];
    return trainingSessions.filter(session => 
      session.scheduled_date === dateString
    );
  };

  const getMonthDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < (startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1); i++) {
      days.push(null);
    }
    
    // Add days of month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getWeekDays = (date: Date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    }
    setCurrentDate(newDate);
  };

  const getWODForDay = (date: Date): WOD | null => {
    const dateStr = date.toISOString().split('T')[0];
    const wodId = weekSchedule[dateStr];
    return wodId ? wods.find(w => w.id === wodId) || null : null;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPast = (date: Date) => {
    const today = new Date();
    return date.toDateString() < today.toDateString();
  };

  const getBlockTypeColor = (type: string) => {
    const colors = {
      warmup: 'bg-blue-500',
      skill: 'bg-purple-500',
      strength: 'bg-green-500',
      fortime: 'bg-orange-500',
      amrap: 'bg-red-500',
      emom: 'bg-yellow-500',
      tabata: 'bg-pink-500',
      interval: 'bg-indigo-500',
      cooldown: 'bg-gray-500',
      note: 'bg-gray-400',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-400';
  };

  const days = viewMode === 'month' ? getMonthDays(currentDate) : getWeekDays(currentDate);
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateDate('prev')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          
          <div className="text-center">
            <h2 className="text-xl font-bold text-dark-800">
              {currentDate.toLocaleDateString('es-ES', { 
                month: 'long', 
                year: 'numeric' 
              })}
            </h2>
            {viewMode === 'week' && (
              <p className="text-sm text-gray-600">
                Semana del {getWeekDays(currentDate)[0].getDate()} al {getWeekDays(currentDate)[6].getDate()}
              </p>
            )}
          </div>
          
          <button
            onClick={() => navigateDate('next')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* View Toggle */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('month')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'month'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar size={16} className="inline mr-1" />
            Mes
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'week'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <List size={16} className="inline mr-1" />
            Semana
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-4">
          {/* Week day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar days */}
          <div className={`grid grid-cols-7 gap-1 ${viewMode === 'month' ? '' : 'grid-rows-1'}`}>
            {days.map((day, index) => {
              if (!day) {
                return <div key={index} className="aspect-square" />;
              }
              
              const wod = getWODForDay(day);
              const daySessions = getSessionsForDate(day);
              const dayStr = day.toDateString();
              
              return (
                <div
                  key={dayStr}
                  className={`
                    ${viewMode === 'month' ? 'aspect-square' : 'min-h-[120px]'} 
                    border border-gray-200 rounded-lg p-2 cursor-pointer hover:bg-gray-50 transition-colors
                    ${isToday(day) ? 'ring-2 ring-primary-500 bg-primary-50' : ''}
                    ${isPast(day) ? 'opacity-60' : ''}
                  `}
                  onClick={() => wod ? onWODSelect(wod, day) : onCreateWOD(day)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm font-medium ${
                      isToday(day) ? 'text-primary-600' : 'text-gray-900'
                    }`}>
                      {day.getDate()}
                    </span>
                    {isToday(day) && (
                      <Badge variant="primary" size="sm" className="text-xs">
                        HOY
                      </Badge>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    {/* Training Sessions */}
                    {daySessions.map((session) => (
                      <div key={session.id} className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Dumbbell size={10} className="text-blue-600" />
                          <div className="text-xs font-medium text-blue-900 truncate">
                            {session.session_name}
                          </div>
                        </div>
                        <div className="text-xs text-blue-600 truncate">
                          {session.plan_weeks?.training_plans.plan_name} - {session.plan_weeks?.week_name}
                        </div>
                      </div>
                    ))}

                    {/* WOD */}
                    {wod && (
                      <div className="space-y-1 mt-2">
                        <div className="text-xs font-medium text-gray-900 truncate">
                          {wod.title}
                        </div>
                        
                        {/* Block indicators */}
                        <div className="flex flex-wrap gap-1">
                          {wod.blocks.slice(0, viewMode === 'month' ? 3 : 6).map((block, blockIndex) => (
                            <div
                              key={blockIndex}
                              className={`w-2 h-2 rounded-full ${getBlockTypeColor(block.type)}`}
                              title={block.title}
                            />
                          ))}
                          {wod.blocks.length > (viewMode === 'month' ? 3 : 6) && (
                            <div className="text-xs text-gray-400">
                              +{wod.blocks.length - (viewMode === 'month' ? 3 : 6)}
                            </div>
                          )}
                        </div>
                        
                        {viewMode === 'week' && wod.description && (
                          <div className="text-xs text-gray-600 truncate">
                            {wod.description}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Empty state */}
                    {!wod && daySessions.length === 0 && (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-xs text-gray-400 text-center">
                          {viewMode === 'month' ? '+' : 'Añadir WOD'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Leyenda</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-medium text-gray-700 mb-2">Tipos de Bloque (WOD)</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { type: 'strength', label: 'Fuerza', color: 'bg-green-500' },
                  { type: 'fortime', label: 'For Time', color: 'bg-orange-500' },
                  { type: 'amrap', label: 'AMRAP', color: 'bg-red-500' },
                  { type: 'emom', label: 'EMOM', color: 'bg-yellow-500' },
                  { type: 'skill', label: 'Técnica', color: 'bg-purple-500' },
                ].map((item) => (
                  <div key={item.type} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-gray-600">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-medium text-gray-700 mb-2">Entrenamientos</h4>
              <div className="flex items-center space-x-2 text-xs">
                <Dumbbell size={12} className="text-blue-600" />
                <span className="text-gray-600">Sesión de entrenamiento programada</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};