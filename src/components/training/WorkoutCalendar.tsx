import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { activePlanService } from '../../services/activePlanService';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';

interface WorkoutCalendarProps {
  onSessionSelect: (session: TrainingSession, date: Date) => void;
}

export const WorkoutCalendar: React.FC<WorkoutCalendarProps> = ({ onSessionSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const calendar = activePlanService.getPlanCalendar();
  
  // Obtener días del mes actual
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  // Crear array de días para mostrar
  const days = [];
  
  // Días vacíos al inicio
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  
  // Días del mes
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const workoutsForDay = calendar.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate.getDate() === day && 
             itemDate.getMonth() === month && 
             itemDate.getFullYear() === year;
    });
    
    days.push({
      day,
      date,
      workouts: workoutsForDay
    });
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(month - 1);
    } else {
      newDate.setMonth(month + 1);
    }
    setCurrentDate(newDate);
  };

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Calendar size={20} />
            Calendario de Entrenamientos
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('prev')}
            >
              <ChevronLeft size={16} />
            </Button>
            <span className="font-medium min-w-[140px] text-center">
              {monthNames[month]} {year}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('next')}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Nombres de días */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>
        
        {/* Días del calendario */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((dayInfo, index) => {
            if (!dayInfo) {
              return <div key={index} className="h-12"></div>;
            }

            const { day, date, workouts } = dayInfo;
            const isToday = workouts.some(w => w.isToday);
            const hasWorkouts = workouts.length > 0;
            const completedWorkouts = workouts.filter(w => w.completed).length;
            const totalWorkouts = workouts.length;

            return (
              <div
                key={day}
                className={`
                  h-12 border rounded-lg p-1 cursor-pointer transition-all
                  ${isToday ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}
                  ${hasWorkouts ? 'bg-blue-50' : 'bg-white'}
                `}
                onClick={() => {
                  if (hasWorkouts && workouts[0].session) {
                    onSessionSelect(workouts[0].session, date);
                  }
                }}
              >
                <div className="text-xs font-medium text-center mb-1">
                  {day}
                </div>
                
                {hasWorkouts && (
                  <div className="flex justify-center">
                    {completedWorkouts === totalWorkouts ? (
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    ) : completedWorkouts > 0 ? (
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    ) : (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Leyenda */}
        <div className="flex justify-center gap-4 mt-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Programado</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span>Parcial</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Completado</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
