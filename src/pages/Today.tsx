import React, { useState, useEffect } from 'react';
import { Play, Plus, Target, TrendingUp } from 'lucide-react';
import { WOD, Session, PR } from '../types';
import { storage } from '../data/storage';
import { WODCard } from '../components/wod/WODCard';
import { WODExplanation } from '../components/wod/WODExplanation';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface TodayProps {
  onStartTimer: () => void;
  onStartWOD: (wod: WOD) => void;
}

export const Today: React.FC<TodayProps> = ({ onStartTimer, onStartWOD }) => {
  const [todaysWOD, setTodaysWOD] = useState<WOD | null>(null);
  const [showWODExplanation, setShowWODExplanation] = useState(false);
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [recentPRs, setRecentPRs] = useState<PR[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTodaysData();
  }, []);

  const loadTodaysData = async () => {
    try {
      setLoading(true);
      
      // Cargar WODs desde Supabase
      const supabaseWODs = await wodService.getUserWODs();
      
      // Convertir y guardar en localStorage para compatibilidad
      const convertedWODs: WOD[] = supabaseWODs.map(wod => ({
        id: wod.id,
        title: wod.title,
        description: wod.description || '',
        blocks: wod.wod_blocks?.map((block: any) => ({
          id: block.id,
          type: block.type,
          title: block.title,
          description: block.description,
          duration: block.duration,
          rounds: block.rounds,
          restBetweenSets: block.rest_between_sets,
          targetRPE: block.target_rpe,
          notes: block.notes,
          exercises: block.wod_exercises?.map((exercise: any) => ({
            id: exercise.id,
            movement: {
              id: exercise.movements.id,
              name: exercise.movements.name,
              category: exercise.movements.category,
              unit: exercise.movements.unit
            },
            reps: exercise.reps,
            sets: exercise.sets,
            weight: exercise.weight,
            percentage: exercise.percentage,
            distance: exercise.distance,
            duration: exercise.duration
          })) || []
        })) || [],
        tags: wod.tags || [],
        timeCap: wod.time_cap || 3600,
        difficulty: wod.difficulty,
        createdAt: new Date(wod.created_at),
        createdBy: wod.created_by
      }));
      
      // Actualizar localStorage
      storage.setWODs(convertedWODs);
      
      // Get today's WOD from schedule
      const today = new Date().toISOString().split('T')[0];
      const schedule = storage.getWeekSchedule();
      const todaysWODId = schedule[today];
      
      if (todaysWODId) {
        const wod = convertedWODs.find(w => w.id === todaysWODId);
        setTodaysWOD(wod || null);
      }
      
    } catch (error) {
      console.error('Error loading WODs from Supabase:', error);
      // Fallback to localStorage
      const today = new Date().toISOString().split('T')[0];
      const schedule = storage.getWeekSchedule();
      const todaysWODId = schedule[today];
      
      if (todaysWODId) {
        const wods = storage.getWODs();
        const wod = wods.find(w => w.id === todaysWODId);
        setTodaysWOD(wod || null);
      }
    } finally {
      setLoading(false);
    }

    // Get recent sessions
    const sessions = storage.getSessions()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
    setRecentSessions(sessions);

    // Get recent PRs
    const prs = storage.getPRs()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
    setRecentPRs(prs);

    // Calculate streak
    calculateStreak();
  };

  const calculateStreak = () => {
    const sessions = storage.getSessions();
    const today = new Date();
    let currentStreak = 0;
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const hasSession = sessions.some(session => 
        session.date.toString().split('T')[0] === dateStr
      );
      
      if (hasSession) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }
    
    setStreak(currentStreak);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <>
      <div className="space-y-4 lg:space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl lg:rounded-2xl p-4 lg:p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl lg:text-2xl font-bold mb-1 lg:mb-2">¡Hola! 👋</h2>
            <p className="text-sm lg:text-base text-primary-100">
              {new Date().toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl lg:text-3xl font-bold">{streak}</div>
            <div className="text-xs lg:text-sm text-primary-100">días seguidos</div>
          </div>
        </div>
      </div>

      {/* Today's WOD */}
      <div className="space-y-3 lg:space-y-4">
        <h2 className="text-lg lg:text-xl font-semibold text-gray-900">WOD del Día</h2>
        {todaysWOD ? (
          <WODCard 
            wod={todaysWOD} 
            onExplain={() => setShowWODExplanation(true)}
            onStart={() => {
              setShowWODExplanation(false);
              onStartWOD(todaysWOD);
            }}
          />
        ) : (
          <Card>
            <CardContent className="text-center py-6 lg:py-8">
              <div className="space-y-3 lg:space-y-4">
                <div className="text-3xl lg:text-4xl">📝</div>
                <div>
                  <h3 className="text-base lg:text-lg font-medium text-gray-900">
                    No hay WOD programado
                  </h3>
                  <p className="text-sm lg:text-base text-gray-600">
                    Crea tu WOD en 30 segundos
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 max-w-xs mx-auto">
                  <Button variant="primary">
                    <Plus size={20} />
                    Crear WOD
                  </Button>
                  <Button variant="outline" onClick={onStartTimer}>
                    <Play size={20} />
                    Registro libre
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 lg:gap-4">
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-primary-600">{recentPRs.length}</div>
            <div className="text-xs lg:text-sm text-gray-600">PRs este mes</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-secondary-600">{recentSessions.length}</div>
            <div className="text-xs lg:text-sm text-gray-600">Esta semana</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-green-600">85%</div>
            <div className="text-xs lg:text-sm text-gray-600">Adherencia</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent PRs */}
      {recentPRs.length > 0 && (
        <div className="space-y-3 lg:space-y-4">
          <h3 className="text-base lg:text-lg font-semibold text-gray-900 flex items-center">
            <TrendingUp size={20} className="mr-2 text-green-600" />
            PRs Recientes
          </h3>
          <div className="space-y-2">
            {recentPRs.map((pr) => (
              <Card key={pr.id}>
                <CardContent className="flex justify-between items-center py-3 lg:py-4">
                  <div>
                    <div className="text-sm lg:text-base font-medium">Nuevo PR 🎉</div>
                    <div className="text-xs lg:text-sm text-gray-600">
                      {formatDate(pr.date)}
                    </div>
                  </div>
                  <Badge variant="success">
                    {pr.type === 'weight' ? `${pr.value}kg` : 
                     pr.type === 'time' ? `${Math.floor(pr.value / 60)}:${(pr.value % 60).toString().padStart(2, '0')}` : 
                     `${pr.value} reps`}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="space-y-3 lg:space-y-4">
        <h3 className="text-base lg:text-lg font-semibold text-gray-900">Acciones Rápidas</h3>
        <div className="grid grid-cols-2 gap-3 lg:gap-4">
          <Button 
            variant="outline" 
            size="lg" 
            onClick={onStartTimer}
            className="h-16 lg:h-20 flex-col"
          >
            <Play size={20} className="mb-1" />
            <span className="text-sm lg:text-base">Timer Libre</span>
          </Button>
          
          <Button 
            variant="outline" 
            size="lg"
            className="h-16 lg:h-20 flex-col"
          >
            <Target size={20} className="mb-1" />
            <span className="text-sm lg:text-base">Añadir Objetivo</span>
          </Button>
        </div>
      </div>
      </div>

      {/* WOD Explanation Modal */}
      {showWODExplanation && todaysWOD && (
        <WODExplanation
          wod={todaysWOD}
          onStartWOD={() => {
            setShowWODExplanation(false);
            onStartWOD(todaysWOD);
          }}
          onClose={() => setShowWODExplanation(false)}
        />
      )}
    </>
  );
};