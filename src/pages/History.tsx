import React, { useState, useEffect } from 'react';
import { Calendar, Filter, TrendingUp, Clock } from 'lucide-react';
import { Session, PR } from '../types';
import { storage } from '../data/storage';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatDate, formatTime, formatRPE } from '../utils/formatters';

export const History: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [filter, setFilter] = useState<'all' | 'strength' | 'metcon' | 'prs'>('all');

  useEffect(() => {
    const allSessions = storage.getSessions()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setSessions(allSessions);
    setFilteredSessions(allSessions);
  }, []);

  useEffect(() => {
    let filtered = sessions;

    // Filter by type
    if (filter === 'strength') {
      filtered = sessions.filter(session => 
        session.blocks.some(block => block.type === 'strength')
      );
    } else if (filter === 'metcon') {
      filtered = sessions.filter(session => 
        session.blocks.some(block => 
          ['fortime', 'amrap', 'emom', 'tabata'].includes(block.type)
        )
      );
    } else if (filter === 'prs') {
      filtered = sessions.filter(session => session.prs && session.prs.length > 0);
    }

    setFilteredSessions(filtered);
  }, [sessions, filter]);

  const getHeatmapData = () => {
    const heatmap: { [date: string]: number } = {};
    const startDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
    const endDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);

    sessions.forEach(session => {
      const sessionDate = new Date(session.date);
      if (sessionDate >= startDate && sessionDate <= endDate) {
        const dateStr = sessionDate.toISOString().split('T')[0];
        heatmap[dateStr] = (heatmap[dateStr] || 0) + 1;
      }
    });

    return heatmap;
  };

  const heatmapData = getHeatmapData();

  const getSessionResult = (session: Session): string => {
    const mainBlock = session.blocks.find(block => 
      ['fortime', 'amrap', 'emom', 'strength'].includes(block.type)
    );

    if (!mainBlock) return 'Completado';

    if (mainBlock.type === 'fortime' && mainBlock.time) {
      return formatTime(mainBlock.time);
    }
    
    if (mainBlock.type === 'amrap') {
      return `${mainBlock.rounds || 0} rnd${mainBlock.reps ? ` + ${mainBlock.reps} reps` : ''}`;
    }
    
    if (mainBlock.type === 'strength' && mainBlock.weight && mainBlock.weight.length > 0) {
      const maxWeight = Math.max(...mainBlock.weight);
      return `${maxWeight}kg`;
    }

    return 'Completado';
  };

  const getDaysInMonth = (date: Date) => {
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

  const monthDays = getDaysInMonth(selectedMonth);
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}

      {/* Monthly Heatmap */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {selectedMonth.toLocaleDateString('es-ES', { 
                month: 'long', 
                year: 'numeric' 
              })}
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  const newDate = new Date(selectedMonth);
                  newDate.setMonth(selectedMonth.getMonth() - 1);
                  setSelectedMonth(newDate);
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                ‹
              </button>
              <button
                onClick={() => {
                  const newDate = new Date(selectedMonth);
                  newDate.setMonth(selectedMonth.getMonth() + 1);
                  setSelectedMonth(newDate);
                }}
                className="p-1 hover:bg-gray-100 rounded"
              >
                ›
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1">
              {weekDays.map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day, index) => {
                if (!day) {
                  return <div key={index} className="aspect-square" />;
                }
                
                const dateStr = day.toISOString().split('T')[0];
                const sessionCount = heatmapData[dateStr] || 0;
                const intensity = sessionCount > 0 ? Math.min(sessionCount / 2, 1) : 0;
                
                return (
                  <div
                    key={dateStr}
                    className={`
                      aspect-square rounded text-xs font-medium flex items-center justify-center
                      ${sessionCount > 0 
                        ? `bg-red-${Math.ceil(intensity * 600)} text-white` 
                        : 'bg-gray-100 text-gray-400'
                      }
                    `}
                    style={{
                      backgroundColor: sessionCount > 0 
                        ? `rgba(220, 38, 127, ${0.2 + intensity * 0.8})` 
                        : undefined
                    }}
                  >
                    {day.getDate()}
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'strength', label: 'Fuerza' },
          { id: 'metcon', label: 'Metcon' },
          { id: 'prs', label: 'PRs' }
        ].map((filterOption) => (
          <Button
            key={filterOption.id}
            variant={filter === filterOption.id ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter(filterOption.id as typeof filter)}
            className="whitespace-nowrap"
          >
            {filterOption.label}
          </Button>
        ))}
      </div>

      {/* Sessions List */}
      <div className="space-y-3">
        {filteredSessions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Sin entrenamientos
              </h3>
              <p className="text-gray-600">
                Tus entrenamientos aparecerán aquí
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredSessions.map((session) => (
            <Card key={session.id} hover>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-gray-900">
                      Entrenamiento #{session.id.slice(-4)}
                    </div>
                    <div className="text-sm text-gray-600">
                      {formatDate(session.date)}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-lg text-gray-900">
                      {getSessionResult(session)}
                    </div>
                    <div className="text-sm text-gray-600">
                      <Clock size={12} className="inline mr-1" />
                      {formatTime(session.duration)}
                    </div>
                  </div>
                </div>

                {/* Blocks */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {session.blocks.map((block, index) => (
                    <Badge key={index} size="sm" variant="default">
                      {block.type.toUpperCase()}
                    </Badge>
                  ))}
                </div>

                {/* PRs */}
                {session.prs && session.prs.length > 0 && (
                  <div className="flex items-center space-x-2 mb-2">
                    <TrendingUp size={16} className="text-green-600" />
                    <span className="text-sm font-medium text-green-600">
                      {session.prs.length} nuevo{session.prs.length > 1 ? 's' : ''} PR
                    </span>
                  </div>
                )}

                {/* RPE */}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    {formatRPE(session.rpe)}
                  </span>
                  
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm">
                      Ver
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        // TODO: Implement repeat WOD functionality
                        console.log('Repeat WOD:', session.id);
                      }}
                    >
                      Repetir
                    </Button>
                  </div>
                </div>

                {session.notes && (
                  <div className="mt-2 text-sm text-gray-600 italic">
                    "{session.notes}"
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};