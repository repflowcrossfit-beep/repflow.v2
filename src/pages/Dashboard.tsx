import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, Calendar, Timer, Award, Zap } from 'lucide-react';
import { WOD, Session, PR, Goal } from '../types';
import { TrainingSession } from '../types/enhancedTrainingTypes';
import { storage } from '../data/storage';
import { activePlanService } from '../services/activePlanService';
import { ActivePlanDashboard } from '../components/training/ActivePlanDashboard';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface DashboardProps {
  onNavigate: (page: string) => void;
  onStartTimer: () => void;
  onStartWOD: (wod: WOD) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onStartTimer, onStartWOD }) => {
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [recentPRs, setRecentPRs] = useState<PR[]>([]);
  const [activeGoals, setActiveGoals] = useState<Goal[]>([]);
  const [hasActivePlan, setHasActivePlan] = useState(false);
  const [weekStats, setWeekStats] = useState({
    sessionsThisWeek: 0,
    totalVolume: 0,
    averageRPE: 0,
    streak: 0
  });

  const loadDashboardData = () => {
    // Check for active plan
    setHasActivePlan(activePlanService.hasActivePlan());

    // Recent sessions
    const sessions = storage.getSessions()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
    setRecentSessions(sessions);

    // Recent PRs
    const prs = storage.getPRs()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
    setRecentPRs(prs);

    // Active goals
    const goals = storage.getGoals()
      .filter(g => !g.isCompleted)
      .slice(0, 3);
    setActiveGoals(goals);

    // Week stats
    calculateWeekStats(sessions);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleStartTrainingSession = (session: TrainingSession) => {
    // Convertir sesión del plan a WOD para usar con el sistema existente
    console.log('Starting training session:', session);
    // TODO: Implementar conversión de sesión a WOD o crear nuevo flujo
  };

  const calculateWeekStats = (sessions: Session[]) => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 7);

    const weekSessions = sessions.filter(s => new Date(s.date) >= weekStart);
    
    let totalVolume = 0;
    let totalRPE = 0;

    weekSessions.forEach(session => {
      totalRPE += session.rpe;
      session.blocks.forEach(block => {
        if (block.weight && block.sets) {
          block.weight.forEach((weight, index) => {
            const sets = block.sets![index];
            if (sets) {
              totalVolume += weight * sets.reps;
            }
          });
        }
      });
    });

    // Calculate streak
    let streak = 0;
    const allSessions = storage.getSessions();
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(now.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const hasSession = allSessions.some(session => 
        new Date(session.date).toISOString().split('T')[0] === dateStr
      );
      
      if (hasSession) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    setWeekStats({
      sessionsThisWeek: weekSessions.length,
      totalVolume: Math.round(totalVolume),
      averageRPE: weekSessions.length > 0 ? Math.round((totalRPE / weekSessions.length) * 10) / 10 : 0,
      streak
    });
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const quickActions = [
    {
      icon: Calendar,
      label: 'Hoy',
      description: 'Ver entrenamiento',
      color: 'bg-primary-500',
      action: () => onNavigate('today')
    },
    {
      icon: Timer,
      label: 'Timer',
      description: 'Iniciar cronómetro',
      color: 'bg-red-500',
      action: onStartTimer
    },
    {
      icon: Target,
      label: 'Objetivos',
      description: 'Gestionar metas',
      color: 'bg-blue-500',
      action: () => onNavigate('goals')
    },
    {
      icon: TrendingUp,
      label: 'Métricas',
      description: 'Ver progreso',
      color: 'bg-green-500',
      action: () => onNavigate('metrics')
    }
  ];

  // Si hay un plan activo, mostrar el dashboard del plan activo
  if (hasActivePlan) {
    return (
      <div className="p-4 pb-20 lg:pb-6">
        <ActivePlanDashboard 
          onStartSession={handleStartTrainingSession}
          onNavigateTo={onNavigate}
        />
      </div>
    );
  }

  // Dashboard normal si no hay plan activo
  return (
    <div className="space-y-4 lg:space-y-6 p-4 lg:p-6 pb-20 lg:pb-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl p-4 lg:p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold mb-1">¡Hola! 👋</h1>
            <p className="text-sm lg:text-base text-primary-100">
              {new Date().toLocaleDateString('es-ES', { 
                weekday: 'long', 
                day: 'numeric',
                month: 'long'
              })}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl lg:text-3xl font-bold">{weekStats.streak}</div>
            <div className="text-xs lg:text-sm text-primary-100">días seguidos</div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-primary-600">{weekStats.sessionsThisWeek}</div>
            <div className="text-xs lg:text-sm text-gray-600">Esta semana</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-green-600">{recentPRs.length}</div>
            <div className="text-xs lg:text-sm text-gray-600">PRs este mes</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-blue-600">{weekStats.averageRPE}</div>
            <div className="text-xs lg:text-sm text-gray-600">RPE promedio</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-4 lg:py-6">
            <div className="text-2xl lg:text-3xl font-bold text-purple-600">{weekStats.totalVolume.toLocaleString()}</div>
            <div className="text-xs lg:text-sm text-gray-600">kg totales</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3 lg:space-y-4">
        <h2 className="text-lg lg:text-xl font-semibold text-gray-900">Acciones Rápidas</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Card key={index} hover onClick={action.action}>
                <CardContent className="text-center py-4 lg:py-6">
                  <div className={`w-12 h-12 lg:w-16 lg:h-16 ${action.color} rounded-full flex items-center justify-center mx-auto mb-2 lg:mb-3`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <div className="text-sm lg:text-base font-medium text-gray-900">{action.label}</div>
                  <div className="text-xs lg:text-sm text-gray-600">{action.description}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent PRs */}
      {recentPRs.length > 0 && (
        <div className="space-y-3 lg:space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 flex items-center">
              <Award size={20} className="mr-2 text-yellow-600" />
              PRs Recientes
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('metrics')}>
              Ver todos
            </Button>
          </div>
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

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div className="space-y-3 lg:space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 flex items-center">
              <Target size={20} className="mr-2 text-blue-600" />
              Objetivos Activos
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('goals')}>
              Ver todos
            </Button>
          </div>
          <div className="space-y-3">
            {activeGoals.map((goal) => {
              const progress = (goal.currentValue / goal.targetValue) * 100;
              
              return (
                <Card key={goal.id}>
                  <CardContent className="py-3 lg:py-4">
                    <div className="flex justify-between items-center mb-2">
                      <div className="text-sm lg:text-base font-medium">{goal.title}</div>
                      <div className="text-xs lg:text-sm text-gray-600">
                        {Math.round(progress)}%
                      </div>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>{goal.currentValue} {goal.unit}</span>
                      <span>{goal.targetValue} {goal.unit}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <div className="space-y-3 lg:space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 flex items-center">
              <Zap size={20} className="mr-2 text-orange-600" />
              Entrenamientos Recientes
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('history')}>
              Ver historial
            </Button>
          </div>
          <div className="space-y-2">
            {recentSessions.map((session) => (
              <Card key={session.id}>
                <CardContent className="flex justify-between items-center py-3 lg:py-4">
                  <div>
                    <div className="text-sm lg:text-base font-medium">
                      Entrenamiento #{session.id.slice(-4)}
                    </div>
                    <div className="text-xs lg:text-sm text-gray-600">
                      {formatDate(session.date)} • RPE {session.rpe}/10
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm lg:text-base font-bold text-gray-900">
                      {Math.floor(session.duration / 60)}:{(session.duration % 60).toString().padStart(2, '0')}
                    </div>
                    <div className="text-xs text-gray-600">duración</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {recentSessions.length === 0 && recentPRs.length === 0 && (
        <Card>
          <CardContent className="text-center py-8 lg:py-12">
            <div className="text-4xl lg:text-6xl mb-3 lg:mb-4">🚀</div>
            <h3 className="text-base lg:text-lg font-medium text-gray-900 mb-2">
              ¡Comienza tu journey fitness!
            </h3>
            <p className="text-sm lg:text-base text-gray-600 mb-4">
              Activa un plan de entrenamiento o registra tu primer entrenamiento
            </p>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 max-w-xs mx-auto">
              <Button variant="primary" onClick={() => onNavigate('plans')}>
                <Target size={20} />
                Ver Planes
              </Button>
              <Button variant="outline" onClick={onStartTimer}>
                <Timer size={20} />
                Registro libre
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
