import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Play, 
  CheckCircle, 
  Target, 
  Edit3, 
  Save, 
  Clock, 
  Award,
  X,
  ArrowLeft,
  Timer
} from 'lucide-react';
import { activePlanService, ActivePlanState } from '../services/activePlanService';
import { TrainingSession } from '../types/enhancedTrainingTypes';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { CompleteWorkoutModal } from '../components/training/CompleteWorkoutModal';
import { ActiveWorkout } from './ActiveWorkout';

interface ActivePlanManagerProps {
  onStartSession?: (session: TrainingSession) => void;
  onBack: () => void;
}

export const ProgramBuilder: React.FC<ActivePlanManagerProps> = ({ onStartSession, onBack }) => {
  const [activePlan, setActivePlan] = useState<ActivePlanState | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedSession, setSelectedSession] = useState<TrainingSession | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showActiveWorkout, setShowActiveWorkout] = useState(false);
  const [activeSession, setActiveSession] = useState<TrainingSession | null>(null);
  const [newDate, setNewDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<'overview' | 'calendar' | 'progress'>('overview');

  useEffect(() => {
    loadActivePlan();
  }, []);

  const loadActivePlan = () => {
    const plan = activePlanService.getActivePlan();
    setActivePlan(plan);
    if (plan) {
      setSelectedWeek(plan.currentWeek);
    }
  };

  const handleCompleteSession = (session: TrainingSession) => {
    setSelectedSession(session);
    setShowCompleteModal(true);
  };

  const handleSessionCompleted = () => {
    loadActivePlan();
    setShowCompleteModal(false);
    setSelectedSession(null);
  };

  const handleStartSession = (session: TrainingSession) => {
    setActiveSession(session);
    setShowActiveWorkout(true);
  };

  const handleWorkoutComplete = (workoutData: { sessionId: string; startTime: number; endTime: number; totalDuration: number; blockResults: any[]; completed: boolean }) => {
    // Guardar los datos del entrenamiento
    console.log('Workout completed:', workoutData);
    // Aquí podrías guardar los datos en el activePlanService o localStorage
    setShowActiveWorkout(false);
    setActiveSession(null);
    loadActivePlan();
  };

  const handleBackFromWorkout = () => {
    setShowActiveWorkout(false);
    setActiveSession(null);
  };

  const handleRescheduleSession = (session: TrainingSession) => {
    setSelectedSession(session);
    const currentDate = activePlan?.scheduledDates[session.id];
    if (currentDate) {
      setNewDate(currentDate.toISOString().split('T')[0]);
    }
    setShowRescheduleModal(true);
  };

  const handleDateChange = () => {
    if (selectedSession && newDate) {
      activePlanService.rescheduleSession(selectedSession.id, new Date(newDate));
      loadActivePlan();
      setShowRescheduleModal(false);
      setSelectedSession(null);
    }
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[dayOfWeek];
  };

  const getBlockTypeColor = (type: string) => {
    const colors = {
      warmup: 'bg-orange-100 text-orange-800',
      strength: 'bg-green-100 text-green-800',
      metcon: 'bg-red-100 text-red-800',
      wod: 'bg-blue-100 text-blue-800',
      gymnastics: 'bg-purple-100 text-purple-800',
      cooldown: 'bg-gray-100 text-gray-800',
      mobility: 'bg-pink-100 text-pink-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPast = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate < today;
  };

  if (showActiveWorkout && activeSession) {
    return (
      <ActiveWorkout
        session={activeSession}
        onBack={handleBackFromWorkout}
        onComplete={handleWorkoutComplete}
      />
    );
  }

  if (!activePlan || !activePlan.plan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-8">
            <Target size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold mb-2">No hay plan activo</h2>
            <p className="text-gray-600 mb-4">
              Necesitas activar un plan de entrenamiento para usar esta función.
            </p>
            <Button onClick={onBack} variant="primary">
              Ir a Planes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentWeek = activePlan.plan.plan_weeks?.find(w => w.week_number === selectedWeek);
  const weeklyProgress = activePlanService.getWeeklyProgress();
  const upcomingWorkouts = activePlanService.getUpcomingWorkouts(10);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Button
                onClick={onBack}
                variant="outline"
                className="text-white border-white hover:bg-white hover:text-primary-600"
                size="sm"
              >
                <ArrowLeft size={16} />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{activePlan.plan.name}</h1>
                <p className="text-primary-100">
                  Gestión completa de tu plan activo
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">
                {Math.round((activePlan.stats.completedWorkouts / activePlan.stats.totalWorkouts) * 100)}%
              </div>
              <div className="text-sm text-primary-100">completado</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-primary-400/30 rounded-full h-3 mb-4">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500"
              style={{ 
                width: `${Math.round((activePlan.stats.completedWorkouts / activePlan.stats.totalWorkouts) * 100)}%` 
              }}
            />
          </div>

          <div className="flex justify-between text-sm text-primary-100">
            <span>Inicio: {new Date(activePlan.startDate).toLocaleDateString('es-ES')}</span>
            <span>Semana {activePlan.currentWeek} de {activePlan.plan.plan_weeks?.length || 0}</span>
            <span>{activePlan.stats.completedWorkouts}/{activePlan.stats.totalWorkouts} entrenamientos</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pb-4">
          <div className="flex space-x-2">
            {['overview', 'calendar', 'progress'].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode as 'overview' | 'calendar' | 'progress')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === mode
                    ? 'bg-white text-primary-600'
                    : 'text-primary-100 hover:text-white hover:bg-primary-400/30'
                }`}
              >
                {mode === 'overview' && 'Vista General'}
                {mode === 'calendar' && 'Calendario'}
                {mode === 'progress' && 'Progreso'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="text-center py-4">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {activePlan.stats.completedWorkouts}
              </div>
              <div className="text-xs text-gray-600">Entrenamientos Completados</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="text-center py-4">
              <div className="text-2xl font-bold text-orange-600 mb-1">
                {activePlan.stats.weeklyStreak}
              </div>
              <div className="text-xs text-gray-600">Racha Semanal</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="text-center py-4">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {activePlan.stats.totalPRs}
              </div>
              <div className="text-xs text-gray-600">PRs Logrados</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="text-center py-4">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {activePlan.stats.averageWorkoutDuration > 0 ? Math.round(activePlan.stats.averageWorkoutDuration) : '--'}
              </div>
              <div className="text-xs text-gray-600">Min. Promedio</div>
            </CardContent>
          </Card>
        </div>

        {viewMode === 'overview' && (
          <>
            {/* Week Selector */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Semanas del Plan</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Semana:</span>
                    <select
                      value={selectedWeek}
                      onChange={(e) => setSelectedWeek(parseInt(e.target.value))}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      {activePlan.plan.plan_weeks?.map((week) => (
                        <option key={week.week_number} value={week.week_number}>
                          Semana {week.week_number}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                  {weeklyProgress.map((week) => (
                    <button
                      key={week.weekNumber}
                      onClick={() => setSelectedWeek(week.weekNumber)}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        selectedWeek === week.weekNumber
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">Semana {week.weekNumber}</div>
                        <Badge variant={week.percentage === 100 ? 'success' : week.percentage > 0 ? 'warning' : 'default'}>
                          {week.percentage}%
                        </Badge>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${week.percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-600">
                        {week.completedSessions}/{week.totalSessions} entrenamientos
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Current Week Sessions */}
            {currentWeek && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      Semana {currentWeek.week_number} - Entrenamientos
                    </h3>
                    {currentWeek.week_description && (
                      <Badge variant="default">{currentWeek.week_description}</Badge>
                    )}
                  </div>
                  {currentWeek.focus_area && (
                    <p className="text-sm text-gray-600">
                      Enfoque: {currentWeek.focus_area}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {currentWeek.training_sessions?.map((session) => {
                      const scheduledDate = activePlan.scheduledDates[session.id];
                      const isCompleted = activePlan.progress[session.id]?.completed || false;
                      const sessionProgress = activePlan.progress[session.id];

                      return (
                        <Card key={session.id} className={`border-l-4 ${
                          isCompleted ? 'border-l-green-500 bg-green-50' : 
                          isToday(scheduledDate) ? 'border-l-blue-500 bg-blue-50' : 
                          isPast(scheduledDate) ? 'border-l-red-500 bg-red-50' : 
                          'border-l-gray-300'
                        }`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <h4 className="font-semibold text-gray-900">
                                    {session.session_name}
                                  </h4>
                                  {isCompleted && (
                                    <CheckCircle size={20} className="text-green-500" />
                                  )}
                                  {session.is_rest_day && (
                                    <Badge variant="default" size="sm">Descanso</Badge>
                                  )}
                                </div>
                                
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                                  <div className="flex items-center space-x-1">
                                    <Calendar size={14} />
                                    <span>{getDayName(session.day_of_week)}</span>
                                  </div>
                                  {scheduledDate && (
                                    <div className="flex items-center space-x-1">
                                      <Clock size={14} />
                                      <span>{formatDate(scheduledDate)}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center space-x-1">
                                    <Timer size={14} />
                                    <span>~{session.estimated_duration_minutes}min</span>
                                  </div>
                                </div>

                                {session.session_description && (
                                  <p className="text-sm text-gray-600 mb-3">
                                    {session.session_description}
                                  </p>
                                )}

                                {/* Training Blocks */}
                                {session.training_blocks && session.training_blocks.length > 0 && (
                                  <div className="space-y-2 mb-3">
                                    <div className="text-sm font-medium text-gray-700">
                                      {session.training_blocks.length} bloques de entrenamiento:
                                    </div>
                                    <div className="grid gap-2 md:grid-cols-2">
                                      {session.training_blocks.slice(0, 4).map((block) => (
                                        <div key={block.id} className="flex items-center justify-between p-2 bg-white rounded-lg border">
                                          <div>
                                            <div className="text-sm font-medium">{block.block_name}</div>
                                            <div className="text-xs text-gray-600">
                                              {block.rounds && `${block.rounds} rondas`}
                                              {block.duration_minutes && ` • ${block.duration_minutes}min`}
                                              {block.block_exercises && ` • ${block.block_exercises.length} ejercicios`}
                                            </div>
                                          </div>
                                          <Badge variant="default" size="sm" className={getBlockTypeColor(block.block_type)}>
                                            {block.block_type}
                                          </Badge>
                                        </div>
                                      ))}
                                      {session.training_blocks.length > 4 && (
                                        <div className="text-xs text-gray-500 text-center py-2 col-span-2">
                                          +{session.training_blocks.length - 4} bloques más...
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Session Progress Info */}
                                {isCompleted && sessionProgress && (
                                  <div className="bg-green-50 p-3 rounded-lg mb-3">
                                    <div className="text-sm font-medium text-green-800 mb-1">
                                      ✅ Completado el {sessionProgress.completedAt ? 
                                        new Date(sessionProgress.completedAt).toLocaleDateString('es-ES') : 'N/A'}
                                    </div>
                                    {sessionProgress.workoutData && (
                                      <div className="flex items-center space-x-4 text-xs text-green-700">
                                        <span>Duración: {sessionProgress.workoutData.duration}min</span>
                                        <span>Intensidad: {sessionProgress.workoutData.intensity}</span>
                                        <span>Sensación: {'⭐'.repeat(sessionProgress.workoutData.feeling)}</span>
                                      </div>
                                    )}
                                    {sessionProgress.prs && sessionProgress.prs.length > 0 && (
                                      <div className="text-xs text-green-700 mt-1">
                                        🏆 {sessionProgress.prs.length} PR{sessionProgress.prs.length > 1 ? 's' : ''} logrado{sessionProgress.prs.length > 1 ? 's' : ''}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-2">
                              {!session.is_rest_day && (
                                <>
                                  <Button
                                    onClick={() => handleStartSession(session)}
                                    variant="primary"
                                    size="sm"
                                    className="flex-1"
                                    disabled={isCompleted}
                                  >
                                    <Play size={16} />
                                    {isCompleted ? 'Completado' : 'Entrenar'}
                                  </Button>
                                  
                                  {!isCompleted && (
                                    <Button
                                      onClick={() => handleCompleteSession(session)}
                                      variant="outline"
                                      size="sm"
                                    >
                                      <CheckCircle size={16} />
                                      Marcar Completo
                                    </Button>
                                  )}
                                </>
                              )}
                              
                              <Button
                                onClick={() => handleRescheduleSession(session)}
                                variant="outline"
                                size="sm"
                              >
                                <Edit3 size={16} />
                                Fecha
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {viewMode === 'calendar' && (
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Calendario de Entrenamientos</h3>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {upcomingWorkouts.map(({ session, scheduledDate, daysUntil, weekNumber }) => (
                  <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {scheduledDate.getDate()}
                        </div>
                        <div className="text-xs text-gray-600">
                          {scheduledDate.toLocaleDateString('es-ES', { month: 'short' })}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium">{session.session_name}</div>
                        <div className="text-sm text-gray-600">
                          Semana {weekNumber} • {getDayName(session.day_of_week)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {daysUntil === 0 ? 'Hoy' : daysUntil === 1 ? 'Mañana' : `En ${daysUntil} días`}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleStartSession(session)}
                        variant="primary"
                        size="sm"
                      >
                        <Play size={16} />
                      </Button>
                      <Button
                        onClick={() => handleCompleteSession(session)}
                        variant="outline"
                        size="sm"
                      >
                        <CheckCircle size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {viewMode === 'progress' && (
          <div className="space-y-6">
            {/* Weekly Progress Chart */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold">Progreso por Semana</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weeklyProgress.map((week) => (
                    <div key={week.weekNumber} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Semana {week.weekNumber}</span>
                        <div className="text-sm text-gray-600">
                          {week.completedSessions}/{week.totalSessions} ({week.percentage}%)
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-300"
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

            {/* PRs Summary */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold flex items-center">
                  <Award className="mr-2 text-yellow-600" size={20} />
                  Récords Personales del Plan
                </h3>
              </CardHeader>
              <CardContent>
                {activePlan.stats.totalPRs > 0 ? (
                  <div className="space-y-3">
                    {Object.values(activePlan.progress)
                      .filter(p => p.prs && p.prs.length > 0)
                      .slice(0, 10)
                      .map((progress, index) => (
                        <div key={index} className="space-y-2">
                          {progress.prs?.map((pr, prIndex) => (
                            <div key={prIndex} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <div>
                                <div className="font-medium text-yellow-800">{pr.movementName}</div>
                                <div className="text-sm text-yellow-600">
                                  {new Date(pr.date).toLocaleDateString('es-ES')}
                                </div>
                              </div>
                              <Badge variant="success">
                                {pr.value} {pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? 'reps' : 'seg'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Award size={48} className="mx-auto mb-3 opacity-50" />
                    <p>Aún no has logrado ningún PR en este plan</p>
                    <p className="text-sm">¡Sigue entrenando para conseguir tus primeros récords!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Complete Workout Modal */}
      {showCompleteModal && selectedSession && (
        <CompleteWorkoutModal
          session={selectedSession}
          isOpen={showCompleteModal}
          onClose={() => {
            setShowCompleteModal(false);
            setSelectedSession(null);
          }}
          onComplete={handleSessionCompleted}
        />
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Reprogramar Entrenamiento</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setSelectedSession(null);
                  }}
                >
                  <X size={16} />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {selectedSession.session_name}
                </label>
                <p className="text-sm text-gray-600 mb-3">
                  Selecciona una nueva fecha para este entrenamiento
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nueva fecha
                </label>
                <Input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
              </div>

              <div className="flex space-x-2 pt-4">
                <Button
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setSelectedSession(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleDateChange}
                  variant="primary"
                  className="flex-1"
                  disabled={!newDate}
                >
                  <Save size={16} />
                  Guardar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
