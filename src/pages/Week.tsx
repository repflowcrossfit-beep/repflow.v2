import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar, CheckCircle } from 'lucide-react';
import { WOD } from '../types';
import { storage } from '../data/storage';
import { WODCard } from '../components/wod/WODCard';
import { WODExplanation } from '../components/wod/WODExplanation';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface WeekProps {
  onCreateWOD: () => void;
  onStartWOD: (wod: WOD) => void;
}

export const Week: React.FC<WeekProps> = ({ onCreateWOD, onStartWOD }) => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedWOD, setSelectedWOD] = useState<WOD | null>(null);
  const [showWODExplanation, setShowWODExplanation] = useState(false);
  const [weekSchedule, setWeekSchedule] = useState<{ [date: string]: string }>({});
  const [wods, setWODs] = useState<WOD[]>([]);

  useEffect(() => {
    setWeekSchedule(storage.getWeekSchedule());
    setWODs(storage.getWODs());
  }, []);

  const getWeekDays = (date: Date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Monday as first day
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const weekDays = getWeekDays(currentWeek);
  const today = new Date().toDateString();

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newWeek);
  };

  const getWODForDay = (date: Date): WOD | null => {
    const dateStr = date.toISOString().split('T')[0];
    const wodId = weekSchedule[dateStr];
    return wodId ? wods.find(w => w.id === wodId) || null : null;
  };

  const isWODCompleted = (date: Date, wodId: string): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    const sessions = storage.getSessions();
    return sessions.some(session => {
      const sessionDate = new Date(session.date).toISOString().split('T')[0];
      return sessionDate === dateStr && session.wodId === wodId;
    });
  };

  const handleMarkAsCompleted = (date: Date, wod: WOD) => {
    const newSession = {
      id: Date.now().toString(),
      wodId: wod.id,
      date: date,
      duration: 3600, // Default 1 hour
      rpe: 7, // Default RPE
      blocks: wod.blocks.map(block => ({
        blockId: block.id,
        type: block.type,
        result: 'Completado'
      })),
      notes: 'Marcado como completado'
    };

    storage.addSession(newSession);
    // Force re-render by updating a state
    setCurrentWeek(new Date(currentWeek));
  };
  const isToday = (date: Date) => date.toDateString() === today;
  const isPast = (date: Date) => date.toDateString() < today;

  const getDayName = (date: Date) => {
    return date.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase();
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

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      {/* Week Navigation */}
      <div className="flex items-center justify-between bg-white rounded-xl shadow-soft p-4">
        <button
          onClick={() => navigateWeek('prev')}
          className="p-3 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="text-center">
          <div className="font-bold text-dark-800 text-lg">
            {weekDays[0].toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </div>
          <div className="text-sm text-gray-600">
            {weekDays[0].getDate()} - {weekDays[6].getDate()}
          </div>
        </div>
        
        <button
          onClick={() => navigateWeek('next')}
          className="p-3 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Week View */}
      <div className="space-y-3">
        {weekDays.map((day, index) => {
          const wod = getWODForDay(day);
          const dayStr = day.toDateString();
          
          return (
            <Card 
              key={dayStr}
              className={`${isToday(day) ? 'ring-2 ring-primary-500 bg-primary-50' : ''}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold ${
                      isToday(day) ? 'bg-primary-600' : 
                      isPast(day) ? 'bg-gray-400' : 'bg-gray-600'
                    }`}>
                      <div className="text-center">
                        <div className="text-xs">{getDayName(day)}</div>
                        <div className="text-lg">{day.getDate()}</div>
                      </div>
                    </div>
                    
                    {isToday(day) && (
                      <Badge variant="primary" size="sm">
                        HOY
                      </Badge>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      // TODO: Open day detail/edit
                    }}
                  >
                    <Calendar size={16} />
                  </Button>
                </div>

                {wod ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">{wod.title}</h3>
                      {isWODCompleted(day, wod.id) && (
                        <CheckCircle size={16} className="text-green-600" />
                      )}
                    </div>
                    
                    {/* Block indicators */}
                    <div className="flex flex-wrap gap-1">
                      {wod.blocks.map((block, blockIndex) => (
                        <div
                          key={blockIndex}
                          className={`w-3 h-3 rounded-full ${getBlockTypeColor(block.type)}`}
                          title={block.title}
                        />
                      ))}
                    </div>
                    
                    {wod.description && (
                      <p className="text-sm text-gray-600">{wod.description}</p>
                    )}
                    
                    <div className="flex space-x-2 pt-2">
                      <Button
                        onClick={() => {
                          setSelectedWOD(wod);
                          setShowWODExplanation(true);
                        }}
                        variant="primary"
                        size="sm"
                      >
                        Ver
                      </Button>
                      {!isWODCompleted(day, wod.id) ? (
                        <>
                          <Button
                            onClick={() => onStartWOD(wod)}
                            variant="outline"
                            size="sm"
                          >
                            Iniciar
                          </Button>
                          <Button
                            onClick={() => handleMarkAsCompleted(day, wod)}
                            variant="ghost"
                            size="sm"
                          >
                            <CheckCircle size={16} />
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => onStartWOD(wod)}
                          variant="ghost"
                          size="sm"
                        >
                          Repetir
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">
                      <Calendar size={24} className="mx-auto" />
                    </div>
                    <p className="text-sm text-gray-500 mb-3">
                      Sin WOD programado
                    </p>
                    <Button
                      onClick={onCreateWOD}
                      variant="outline"
                      size="sm"
                    >
                      <Plus size={16} />
                      Añadir WOD
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Templates */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-medium text-gray-900 mb-3">Plantillas Rápidas</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm">
              Strength 5×5
            </Button>
            <Button variant="outline" size="sm">
              AMRAP 20'
            </Button>
            <Button variant="outline" size="sm">
              EMOM 15'
            </Button>
            <Button variant="outline" size="sm">
              For Time
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* WOD Explanation Modal */}
      {showWODExplanation && selectedWOD && (
        <WODExplanation
          wod={selectedWOD}
          onStartWOD={() => {
            setShowWODExplanation(false);
            onStartWOD(selectedWOD);
          }}
          onClose={() => {
            setShowWODExplanation(false);
            setSelectedWOD(null);
          }}
        />
      )}
    </div>
  );
};