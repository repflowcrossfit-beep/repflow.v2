import React, { useState, useEffect } from 'react';
import { Play, Settings, Calendar, Award, TrendingUp, CheckCircle } from 'lucide-react';
import { activePlanService, ActivePlanState } from '../../services/activePlanService';
import { TrainingSession } from '../../types/enhancedTrainingTypes';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { PlanStatsCards } from './PlanStatsCards';
import { WorkoutCalendar } from './WorkoutCalendar';
import { UpcomingWorkouts } from './UpcomingWorkouts';
import { CompleteWorkoutModal } from './CompleteWorkoutModal';

interface ActivePlanDashboardProps {
  onStartSession: (session: TrainingSession) => void;
  onNavigateTo: (page: string) => void;
}

export const ActivePlanDashboard: React.FC<ActivePlanDashboardProps> = ({ 
  onStartSession, 
  onNavigateTo 
}) => {
  const [activePlan, setActivePlan] = useState<ActivePlanState | null>(null);
  const [currentSession, setCurrentSession] = useState<TrainingSession | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [sessionToComplete, setSessionToComplete] = useState<TrainingSession | null>(null);

  useEffect(() => {
    loadActivePlan();
  }, []);

  const loadActivePlan = () => {
    const plan = activePlanService.getActivePlan();
    const session = activePlanService.getCurrentSession();

    setActivePlan(plan);
    setCurrentSession(session);
  };

  const handleCompleteSession = (session: TrainingSession) => {
    setSessionToComplete(session);
    setShowCompleteModal(true);
  };

  const handleSessionCompleted = () => {
    loadActivePlan(); // Recargar datos
  };

  const handleSessionSelect = (session: TrainingSession, date: Date) => {
    // Si es hoy o pasado, permitir completar
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sessionDate = new Date(date);
    sessionDate.setHours(0, 0, 0, 0);

    if (sessionDate <= today) {
      setSessionToComplete(session);
      setShowCompleteModal(true);
    } else {
      // Para entrenamientos futuros, mostrar detalles o permitir reprogramar
      onStartSession(session);
    }
  };

  if (!activePlan || !activePlan.plan) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">No hay plan activo</div>
      </div>
    );
  }

  const progressPercentage = activePlan.stats.totalWorkouts > 0 
    ? Math.round((activePlan.stats.completedWorkouts / activePlan.stats.totalWorkouts) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Plan Header Card */}
      <Card className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">{activePlan.plan.name}</h1>
              <div className="flex items-center gap-3 text-primary-100 text-sm">
                <span>Inicio: {new Date(activePlan.startDate).toLocaleDateString('es-ES')}</span>
                <span>•</span>
                <span>Semana {activePlan.currentWeek}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold mb-1">
                {progressPercentage}%
              </div>
              <div className="text-sm text-primary-100">completado</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-primary-400/30 rounded-full h-3 mb-4">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          <div className="flex justify-between text-sm text-primary-100">
            <span>{activePlan.stats.completedWorkouts} de {activePlan.stats.totalWorkouts} entrenamientos</span>
            <span>{activePlan.plan.plan_weeks?.length || 0} semanas</span>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <PlanStatsCards />

      {/* Current Session */}
      {currentSession && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Entrenamiento de Hoy</h3>
              <Badge variant="primary">
                Día {activePlan.currentDay}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-1">{currentSession.session_name}</h4>
                {currentSession.session_description && (
                  <p className="text-sm text-gray-600">{currentSession.session_description}</p>
                )}
              </div>

              {/* Session blocks preview */}
              {currentSession.training_blocks && currentSession.training_blocks.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">
                    {currentSession.training_blocks.length} {currentSession.training_blocks.length === 1 ? 'bloque' : 'bloques'}
                  </div>
                  <div className="grid gap-2">
                    {currentSession.training_blocks.slice(0, 3).map((block) => (
                      <div key={block.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="text-sm font-medium">{block.block_name}</div>
                          <div className="text-xs text-gray-600">
                            {block.block_exercises?.length || 0} ejercicios • {block.rounds} rondas
                          </div>
                        </div>
                        <Badge variant="primary" size="sm">
                          {block.block_type}
                        </Badge>
                      </div>
                    ))}
                    {currentSession.training_blocks.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{currentSession.training_blocks.length - 3} bloques más
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => onStartSession(currentSession)}
                >
                  <Play size={16} />
                  Empezar Entrenamiento
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleCompleteSession(currentSession)}
                >
                  Completar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Workouts */}
      <UpcomingWorkouts onStartSession={onStartSession} />

      {/* Workout Calendar */}
      <WorkoutCalendar onSessionSelect={handleSessionSelect} />

      {/* Recent Completed Workouts & PRs */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Entrenamientos Completados */}
        <Card>
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <CheckCircle size={20} className="text-green-600" />
              Entrenamientos Completados
            </h3>
          </CardHeader>
          <CardContent>
            {activePlan && Object.keys(activePlan.progress).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(activePlan.progress)
                  .filter(([, progress]) => progress.completed)
                  .sort(([, a], [, b]) => {
                    const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
                    const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
                    return dateB - dateA;
                  })
                  .slice(0, 5)
                  .map(([sessionId, progress]) => {
                    const session = activePlan.plan?.plan_weeks?.flatMap(w => w.training_sessions || [])
                      .find(s => s.id === sessionId);
                    if (!session) return null;

                    return (
                      <div key={sessionId} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{session.session_name}</div>
                          <div className="text-xs text-gray-600">
                            {progress.completedAt && new Date(progress.completedAt).toLocaleDateString('es-ES')}
                            {progress.workoutData && (
                              <span className="ml-2">• {progress.workoutData.duration}min</span>
                            )}
                          </div>
                          {progress.prs && progress.prs.length > 0 && (
                            <div className="text-xs text-green-700 font-medium">
                              +{progress.prs.length} PR{progress.prs.length !== 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {progress.workoutData?.feeling && (
                            <span className="text-lg">
                              {['😣', '😕', '😐', '😊', '🤩'][progress.workoutData.feeling - 1]}
                            </span>
                          )}
                          <CheckCircle size={16} className="text-green-600" />
                        </div>
                      </div>
                    );
                  })}
                
                {Object.keys(activePlan.progress).filter(id => activePlan.progress[id].completed).length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    <CheckCircle size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Aún no has completado entrenamientos</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <CheckCircle size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aún no has completado entrenamientos</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* PRs del Plan */}
        <Card>
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Award size={20} className="text-yellow-600" />
              Récords Personales
            </h3>
          </CardHeader>
          <CardContent>
            {activePlan && activePlan.stats.totalPRs > 0 ? (
              <div className="space-y-3">
                {Object.values(activePlan.progress)
                  .flatMap(progress => progress.prs || [])
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((pr, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{pr.movementName}</div>
                        <div className="text-xs text-gray-600">
                          {new Date(pr.date).toLocaleDateString('es-ES')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg text-yellow-700">
                          {pr.value} {pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? 'reps' : 'seg'}
                        </div>
                        <div className="text-xs text-yellow-600 uppercase font-medium">
                          {pr.type}
                        </div>
                      </div>
                    </div>
                  ))}
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onNavigateTo('pr-history')}
                >
                  Ver todos los PRs
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Award size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aún no tienes PRs registrados</p>
                <p className="text-xs mt-1">¡Completa entrenamientos para empezar!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progreso Semanal Detallado */}
      <Card>
        <CardHeader className="pb-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" />
            Progreso Semanal Detallado
          </h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activePlanService.getWeeklyProgress().map((week) => (
              <div key={week.weekNumber} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">Semana {week.weekNumber}</span>
                    {week.weekNumber === activePlan?.currentWeek && (
                      <Badge variant="primary" size="sm">Actual</Badge>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    {week.completedSessions}/{week.totalSessions} ({week.percentage}%)
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      week.percentage === 100 ? 'bg-green-500' : 
                      week.percentage > 50 ? 'bg-blue-500' : 
                      week.percentage > 0 ? 'bg-yellow-500' : 'bg-gray-300'
                    }`}
                    style={{ width: `${week.percentage}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{week.startDate.toLocaleDateString('es-ES')}</span>
                  <span>{week.endDate.toLocaleDateString('es-ES')}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Button
          variant="outline"
          className="flex flex-col items-center gap-2 h-auto py-4"
          onClick={() => onNavigateTo('plans')}
        >
          <Calendar size={20} />
          <span className="text-sm">Ver Plan Completo</span>
        </Button>
        
        <Button
          variant="outline"
          className="flex flex-col items-center gap-2 h-auto py-4"
          onClick={() => onNavigateTo('pr-history')}
        >
          <Award size={20} />
          <span className="text-sm">Historial PRs</span>
        </Button>
        
        <Button
          variant="outline"
          className="flex flex-col items-center gap-2 h-auto py-4"
          onClick={() => onNavigateTo('metrics')}
        >
          <TrendingUp size={20} />
          <span className="text-sm">Métricas</span>
        </Button>
        
        <Button
          variant="outline"
          className="flex flex-col items-center gap-2 h-auto py-4"
          onClick={() => onNavigateTo('settings')}
        >
          <Settings size={20} />
          <span className="text-sm">Configuración</span>
        </Button>
      </div>

      {/* Complete Workout Modal */}
      {showCompleteModal && sessionToComplete && (
        <CompleteWorkoutModal
          session={sessionToComplete}
          isOpen={showCompleteModal}
          onClose={() => {
            setShowCompleteModal(false);
            setSessionToComplete(null);
          }}
          onComplete={handleSessionCompleted}
        />
      )}
    </div>
  );
};
