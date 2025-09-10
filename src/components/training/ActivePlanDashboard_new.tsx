import React, { useState, useEffect } from 'react';
import { Play, Settings, Calendar } from 'lucide-react';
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

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="flex items-center justify-center gap-2"
              onClick={() => onNavigateTo('plans')}
            >
              <Calendar size={16} />
              Ver Plan Completo
            </Button>
            <Button
              variant="outline"
              className="flex items-center justify-center gap-2"
              onClick={() => onNavigateTo('metrics')}
            >
              <Settings size={16} />
              Configuración
            </Button>
          </div>
        </CardContent>
      </Card>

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
