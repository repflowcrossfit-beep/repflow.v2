import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Calendar, List, Dumbbell } from 'lucide-react';
import { WOD } from '../../types';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { storage } from '../../data/storage';
import { calendarService } from '../../services/calendarService';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface SimpleCalendarViewProps {
  onWODSelect: (wod: WOD, date: Date) => void;
  onCreateWOD?: (date: Date) => void;
  onSessionSelect?: (session: TrainingSession) => void;
}

export const SimpleCalendarView: React.FC<SimpleCalendarViewProps> = ({
  onWODSelect,
  onCreateWOD,
  onSessionSelect,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);

  // Load training sessions when component mounts or date changes
  const loadTrainingSessions = useCallback(async () => {
    try {
      console.log('🔄 Cargando sesiones para el calendario...');
      const sessions = await calendarService.getSessionsForMonth(currentDate.getFullYear(), currentDate.getMonth());
      setTrainingSessions(sessions);
      console.log('📅 Sesiones cargadas para el calendario:', sessions);
      console.log('📅 Total de sesiones encontradas:', sessions.length);
    } catch (error) {
      console.error('❌ Error loading training sessions:', error);
      // En caso de error, intentar una consulta más simple
      try {
        const fallbackSessions = await calendarService.getAllScheduledSessions();
        console.log('📅 Usando sesiones de fallback:', fallbackSessions);
        setTrainingSessions(fallbackSessions);
      } catch (fallbackError) {
        console.error('❌ Error en consulta de fallback:', fallbackError);
        setTrainingSessions([]);
      }
    }
  }, [currentDate]);

  useEffect(() => {
    console.log('🔄 Calendar mounted, loading training sessions...');
    loadTrainingSessions();
  }, [loadTrainingSessions]);

  // Get WOD for a specific date (simplified - returns null for now)
  const getWODForDate = (date: Date): WOD | null => {
    // TODO: Implement WOD storage and retrieval
    return null;
  };

  // Get training sessions for a specific date
  const getSessionsForDate = (date: Date): TrainingSession[] => {
    const dateStr = date.toISOString().split('T')[0];
    const sessionsForDate = trainingSessions.filter(session => {
      if (!session.scheduled_date) return false;
      const sessionDate = new Date(session.scheduled_date);
      return sessionDate.toISOString().split('T')[0] === dateStr;
    });
    
    if (sessionsForDate.length > 0) {
      console.log(`📅 Sesiones encontradas para ${dateStr}:`, sessionsForDate);
    }
    
    return sessionsForDate;
  };

  // Navigation functions
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7);
      } else {
        newDate.setDate(newDate.getDate() + 7);
      }
      return newDate;
    });
  };

  // Get calendar dates
  const getCalendarDates = () => {
    if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate);
      const dayOfWeek = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
      
      const dates = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        dates.push(date);
      }
      return dates;
    } else {
      // Month view
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - firstDay.getDay());
      
      const dates = [];
      const current = new Date(startDate);
      
      while (current <= lastDay || current.getDay() !== 0 || dates.length < 42) {
        dates.push(new Date(current));
        current.setDate(current.getDate() + 1);
        if (dates.length >= 42) break;
      }
      
      return dates;
    }
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  const formatWeekRange = (date: Date) => {
    const startOfWeek = new Date(date);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return `${startOfWeek.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - ${endOfWeek.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const calendarDates = getCalendarDates();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {viewMode === 'month' ? formatMonthYear(currentDate) : formatWeekRange(currentDate)}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => viewMode === 'month' ? navigateMonth('prev') : navigateWeek('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
            >
              Hoy
            </button>
            <button
              onClick={() => {
                console.log('🔄 Refrescando calendario manualmente...');
                loadTrainingSessions();
              }}
              className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
            >
              Refrescar
            </button>
            <button
              onClick={() => viewMode === 'month' ? navigateMonth('next') : navigateWeek('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('month')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'month'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Calendar size={16} className="inline mr-1" />
            Mes
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'week'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <List size={16} className="inline mr-1" />
            Semana
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-0">
          {/* Days of week header */}
          <div className="grid grid-cols-7 border-b">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
              <div key={day} className="p-3 text-center text-sm font-medium text-gray-500 bg-gray-50">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar dates */}
          <div className={`grid grid-cols-7 ${viewMode === 'month' ? 'divide-y' : ''}`}>
            {calendarDates.map((date, index) => {
              const wod = getWODForDate(date);
              const sessions = getSessionsForDate(date);
              const isCurrentMonthDate = isCurrentMonth(date);
              const isTodayDate = isToday(date);

              return (
                <div
                  key={index}
                  className={`border-r border-gray-200 ${
                    viewMode === 'month' ? 'min-h-[120px]' : 'min-h-[200px]'
                  } p-2 ${
                    !isCurrentMonthDate && viewMode === 'month' ? 'bg-gray-50' : 'bg-white'
                  } ${
                    isTodayDate ? 'bg-blue-50' : ''
                  } hover:bg-gray-50 cursor-pointer transition-colors`}
                  onClick={() => onCreateWOD?.(date)}
                >
                  {/* Date number */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${
                      !isCurrentMonthDate && viewMode === 'month' 
                        ? 'text-gray-400' 
                        : isTodayDate 
                        ? 'text-blue-600 font-bold' 
                        : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    {/* Training Sessions */}
                    {sessions.map((session, sessionIndex) => (
                      <div
                        key={sessionIndex}
                        className="cursor-pointer bg-blue-50 border border-blue-200 rounded-lg p-2 hover:bg-blue-100 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSessionSelect?.(session);
                        }}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          <Dumbbell size={14} className="text-blue-600 flex-shrink-0" />
                          <div className="text-sm font-bold text-blue-900 truncate">
                            {session.session_name}
                          </div>
                        </div>
                        <div className="text-xs text-blue-700 mb-1">
                          {session.plan_weeks?.training_plans?.plan_name}
                        </div>
                        <div className="text-xs text-blue-600">
                          {session.plan_weeks?.week_name}
                        </div>
                        {session.training_blocks && session.training_blocks.length > 0 && (
                          <div className="text-xs text-gray-600 mt-1">
                            {session.training_blocks.length} bloque{session.training_blocks.length > 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* WOD */}
                    {wod && (
                      <div 
                        className="space-y-1 mt-2 cursor-pointer hover:bg-gray-100 p-1 rounded"
                        onClick={(e) => {
                          e.stopPropagation();
                          onWODSelect(wod, date);
                        }}
                      >
                        <div className="text-xs font-medium text-gray-900 truncate">
                          {wod.title}
                        </div>
                        
                        {/* Block indicators */}
                        <div className="flex flex-wrap gap-1">
                          {wod.blocks.slice(0, viewMode === 'month' ? 3 : 6).map((block, blockIndex) => (
                            <div
                              key={blockIndex}
                              className={`w-2 h-2 rounded-full ${
                                block.type === 'strength' ? 'bg-green-500' :
                                block.type === 'fortime' ? 'bg-orange-500' :
                                block.type === 'amrap' ? 'bg-red-500' :
                                block.type === 'emom' ? 'bg-yellow-500' :
                                block.type === 'skill' ? 'bg-purple-500' :
                                'bg-gray-400'
                              }`}
                            />
                          ))}
                          {wod.blocks.length > (viewMode === 'month' ? 3 : 6) && (
                            <span className="text-xs text-gray-500">
                              +{wod.blocks.length - (viewMode === 'month' ? 3 : 6)}
                            </span>
                          )}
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
          <h3 className="text-sm font-medium text-gray-900 mb-3">Leyenda</h3>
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
