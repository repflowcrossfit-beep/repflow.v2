import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Star, Users, Calendar, Target, Trash2, Play, ChevronRight, Activity, CheckCircle, TrendingUp, ArrowLeft } from 'lucide-react';
import { Plan, WOD } from '../types';
import { EnhancedPlan } from '../types/enhancedTrainingTypes';
import { storage } from '../data/storage';
import { plansService } from '../services/hybridServices';
import { enhancedPlansUIService } from '../services/enhancedPlansUIService';
import { planStructureService } from '../services/planStructureService';
import { activePlanService } from '../services/activePlanService';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { WeekCard } from '../components/training/WeekCard';
import { SessionCreationModal } from '../components/session/SessionCreationModal';
import { WorkoutBuilderModal } from '../components/workout/WorkoutBuilderModal';

interface PlansProps {
  onCreatePlan?: () => void;
  onEditPlan?: (plan: Plan) => void;
  onStartPlan?: (plan: Plan) => void;
  onCreateWOD?: () => void;
  onStartWOD?: (wod: WOD) => void;
  onGoToActivePlan?: () => void;
}

export const Plans: React.FC<PlansProps> = ({ 
  onCreatePlan, 
  onEditPlan, 
  onStartPlan,
  onCreateWOD,
  onStartWOD,
  onGoToActivePlan
}) => {
  const [plans, setPlans] = useState<EnhancedPlan[]>([]);
  const [userWODs, setUserWODs] = useState<WOD[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'my' | 'templates' | 'assigned' | 'active' | 'completed'>('my');
  const [filteredPlans, setFilteredPlans] = useState<EnhancedPlan[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<EnhancedPlan | null>(null);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [workoutBuilderOpen, setWorkoutBuilderOpen] = useState(false);
  const [selectedWeekForSession, setSelectedWeekForSession] = useState<{
    weekId: string;
    dayOfWeek: number;
    weekNumber: number;
  } | null>(null);
  const [createdSession, setCreatedSession] = useState<{
    id: string;
    sessionName: string;
    dayOfWeek: string;
  } | null>(null);
  const [editingSession, setEditingSession] = useState<any>(null);
  const [newPlanData, setNewPlanData] = useState({
    name: '',
    description: '',
    weeks: 4,
    targetDays: 4,
    difficulty: 'Scaled' as 'RX' | 'Scaled' | 'Beginner'
  });

  useEffect(() => {
    loadPlans();
    loadUserWODs();
    loadActivePlan();
  }, []);

  const loadActivePlan = () => {
    const activePlan = activePlanService.getActivePlan();
    setActivePlanId(activePlan?.plan?.id || null);
  };

  const loadUserWODs = () => {
    const wods = storage.getWODs();
    setUserWODs(wods);
  };

  const loadPlans = async () => {
    try {
      // Try to load enhanced plans with hierarchical structure
      const enhancedPlans = await enhancedPlansUIService.getPlansWithStructure();
      console.log('🔍 DEBUG: Enhanced plans loaded:', enhancedPlans);
      console.log('🔍 DEBUG: First plan structure:', JSON.stringify(enhancedPlans[0], null, 2));
      
      if (enhancedPlans.length > 0) {
        setPlans(enhancedPlans);
        console.log('✅ Loaded enhanced plans with structure:', enhancedPlans.length);
        return;
      }

      // Fallback to old system if no enhanced plans
      const allPlans = await plansService.getPlans();
      setPlans(allPlans);
      
      // Si no hay planes, crear algunos de ejemplo
      if (allPlans.length === 0) {
        console.log('No plans found, sample plans creation disabled for now');
      }
    } catch (error) {
      console.error('Error loading plans:', error);
      // Fallback to localStorage
      const localPlans = storage.getPlans();
      setPlans(localPlans);
    }
  };

  useEffect(() => {
    let filtered = plans;

    // Filter by tab
    switch (activeTab) {
      case 'my':
        filtered = plans.filter(plan => plan.created_by === 'user' || !plan.is_public);
        break;
      case 'active':
        filtered = plans.filter(plan => {
          const status = getPlanStatus(plan);
          return status === 'active' || status === 'partial';
        });
        break;
      case 'completed':
        filtered = plans.filter(plan => {
          const status = getPlanStatus(plan);
          return status === 'completed';
        });
        break;
      case 'templates':
        filtered = plans.filter(plan => plan.is_public);
        break;
      case 'assigned':
        // TODO: Filter by assigned plans when multi-user is implemented
        filtered = [];
        break;
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(plan => 
        plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPlans(filtered);
  }, [plans, activeTab, searchTerm]);

  const handleCreatePlan = async () => {
    if (!newPlanData.name.trim()) {
      alert('Por favor, añade un nombre al plan');
      return;
    }

    const newPlan: Omit<Plan, 'id'> = {
      name: newPlanData.name,
      description: newPlanData.description,
      weeks: newPlanData.weeks,
      target_days: newPlanData.targetDays,
      difficulty: newPlanData.difficulty,
      created_by: 'user',
      is_public: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    try {
      const createdPlan = await plansService.createPlan(newPlan);
      if (createdPlan) {
        setPlans([...plans, createdPlan]);
        setShowCreateModal(false);
        setNewPlanData({
          name: '',
          description: '',
          weeks: 4,
          targetDays: 4,
          difficulty: 'Scaled'
        });
        console.log('Plan created successfully in Supabase:', createdPlan);
      }
    } catch (error) {
      console.error('Error creating plan:', error);
      alert('Error al crear el plan. Se guardó localmente.');
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este plan?')) {
      try {
        await plansService.deletePlan(planId);
        const updatedPlans = plans.filter(p => p.id !== planId);
        setPlans(updatedPlans);
        console.log('Plan deleted successfully from Supabase');
      } catch (error) {
        console.error('Error deleting plan:', error);
        // Fallback to local deletion
        const updatedPlans = plans.filter(p => p.id !== planId);
        setPlans(updatedPlans);
        storage.setPlans(updatedPlans);
      }
    }
  };

  const handleViewPlan = (plan: EnhancedPlan) => {
    setSelectedPlan(plan);
    setViewMode('detail');
  };

  const handleUsePlan = (plan: Plan) => {
    // Crear una copia del plan para el usuario
    const userPlan: Plan = {
      ...plan,
      id: `plan-${Date.now()}`,
      name: `${plan.name} (Mi copia)`,
      created_by: 'user',
      is_public: false
    };

    storage.addPlan(userPlan);
    setPlans([...plans, userPlan]);
    setActiveTab('my');
  };

  const handleAddWeek = async (planId: string) => {
    try {
      await planStructureService.addWeekToPlan(planId);
      
      // Recargar los planes para mostrar la nueva semana
      await loadPlans();
      
      // Actualizar el plan seleccionado
      if (selectedPlan) {
        const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
        const updatedPlan = updatedPlans.find(p => p.id === planId);
        if (updatedPlan) {
          setSelectedPlan(updatedPlan);
        }
      }
    } catch (error) {
      console.error('Error adding week:', error);
      alert('Error al agregar la semana: ' + (error as Error).message);
    }
  };

  const handleAddSession = (weekId: string, dayOfWeek: number) => {
    console.log('🎯 handleAddSession llamada:', { weekId, dayOfWeek });
    const week = selectedPlan?.plan_weeks?.find(w => w.id === weekId);
    console.log('📅 Semana encontrada:', week);
    if (week) {
      setSelectedWeekForSession({
        weekId,
        dayOfWeek,
        weekNumber: week.week_number
      });
      console.log('✅ Abriendo modal de sesión');
      setSessionModalOpen(true);
    } else {
      console.error('❌ No se encontró la semana');
    }
  };

  const handleSessionCreated = async (sessionData: any) => {
    setSessionModalOpen(false);
    await loadPlans();
    
    // Actualizar el plan seleccionado
    if (selectedPlan) {
      const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
      const updatedPlan = updatedPlans.find(p => p.id === selectedPlan.id);
      if (updatedPlan) {
        setSelectedPlan(updatedPlan);
      }
    }
  };

  const handleEditSession = (session: any) => {
    setEditingSession(session);
    setWorkoutBuilderOpen(true);
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta sesión?')) {
      try {
        await planStructureService.deleteSession(sessionId);
        await loadPlans();
        
        // Actualizar el plan seleccionado
        if (selectedPlan) {
          const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
          const updatedPlan = updatedPlans.find(p => p.id === selectedPlan.id);
          if (updatedPlan) {
            setSelectedPlan(updatedPlan);
          }
        }
      } catch (error) {
        console.error('Error deleting session:', error);
        alert('Error al eliminar la sesión');
      }
    }
  };

  const handleActivatePlan = (plan: EnhancedPlan) => {
    try {
      activePlanService.activatePlan(plan);
      setActivePlanId(plan.id);
      alert(`Plan "${plan.name}" activado correctamente!`);
    } catch (error) {
      console.error('Error activating plan:', error);
      alert('Error al activar el plan. Inténtalo de nuevo.');
    }
  };

  const handleDeactivatePlan = () => {
    try {
      // Guardar el progreso del plan antes de desactivarlo
      const activePlan = activePlanService.getActivePlan();
      if (activePlan && activePlan.plan) {
        const progressData = {
          completedWorkouts: activePlan.stats.completedWorkouts,
          totalWorkouts: activePlan.stats.totalWorkouts,
          lastWorkoutDate: activePlan.stats.lastWorkoutDate,
          currentWeek: activePlan.currentWeek,
          totalWeeks: activePlan.plan.plan_weeks?.length || 0,
          deactivatedAt: new Date().toISOString()
        };
        localStorage.setItem(`planProgress_${activePlan.plan.id}`, JSON.stringify(progressData));
      }
      
      activePlanService.deactivatePlan();
      setActivePlanId(null);
      alert('Plan desactivado correctamente');
    } catch (error) {
      console.error('Error deactivating plan:', error);
      alert('Error al desactivar el plan');
    }
  };

    const getDifficultyColor = (difficulty: Plan['difficulty']) => {
    switch (difficulty) {
      case 'RX':
        return 'danger';
      case 'Scaled':
        return 'warning';
      case 'Beginner':
        return 'success';
      default:
        return 'default';
    }
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return days[dayOfWeek] || '';
  };

  const getPlanStatus = (plan: EnhancedPlan): 'active' | 'completed' | 'partial' | 'not_started' => {
    const activePlan = activePlanService.getActivePlan();
    
    // Si es el plan activo actual
    if (activePlan && activePlan.plan?.id === plan.id) {
      const progress = activePlan.stats;
      if (progress.completedWorkouts === 0) {
        return 'active'; // Activo pero no iniciado
      } else if (progress.completedWorkouts === progress.totalWorkouts) {
        return 'completed'; // Completado
      } else {
        return 'partial'; // Parcialmente completado
      }
    }

    // Verificar si hay datos de progreso guardados para este plan (planes previamente activos)
    const savedProgress = localStorage.getItem(`planProgress_${plan.id}`);
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      if (progress.completedWorkouts === progress.totalWorkouts) {
        return 'completed';
      } else if (progress.completedWorkouts > 0) {
        return 'partial';
      }
    }

    return 'not_started';
  };

  const getPlanProgressData = (plan: EnhancedPlan) => {
    const activePlan = activePlanService.getActivePlan();
    
    // Si es el plan activo actual
    if (activePlan && activePlan.plan?.id === plan.id) {
      return {
        completedWorkouts: activePlan.stats.completedWorkouts,
        totalWorkouts: activePlan.stats.totalWorkouts,
        percentage: Math.round((activePlan.stats.completedWorkouts / activePlan.stats.totalWorkouts) * 100),
        lastWorkoutDate: activePlan.stats.lastWorkoutDate,
        currentWeek: activePlan.currentWeek,
        totalWeeks: activePlan.plan?.plan_weeks?.length || 0,
        isActive: true
      };
    }

    // Verificar si hay datos de progreso guardados
    const savedProgress = localStorage.getItem(`planProgress_${plan.id}`);
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      return {
        completedWorkouts: progress.completedWorkouts || 0,
        totalWorkouts: progress.totalWorkouts || 0,
        percentage: progress.totalWorkouts > 0 ? Math.round((progress.completedWorkouts / progress.totalWorkouts) * 100) : 0,
        lastWorkoutDate: progress.lastWorkoutDate ? new Date(progress.lastWorkoutDate) : null,
        currentWeek: progress.currentWeek || 0,
        totalWeeks: progress.totalWeeks || 0,
        isActive: false
      };
    }

    // Plan sin progreso
    const totalWorkouts = plan.plan_weeks?.reduce((total, week) => {
      return total + (week.training_sessions?.filter(s => !s.is_rest_day).length || 0);
    }, 0) || 0;

    return {
      completedWorkouts: 0,
      totalWorkouts,
      percentage: 0,
      lastWorkoutDate: null,
      currentWeek: 0,
      totalWeeks: plan.plan_weeks?.length || 0,
      isActive: false
    };
  };

  const tabs = [
    { id: 'my', label: 'Mis Planes', icon: FileText },
    { id: 'active', label: 'Activos', icon: Activity },
    { id: 'completed', label: 'Completados', icon: CheckCircle },
    { id: 'templates', label: 'Plantillas', icon: Star },
    { id: 'assigned', label: 'Asignados', icon: Users },
  ];

  return (
    <>
      {viewMode === 'detail' && selectedPlan ? (
        <div className="max-w-6xl mx-auto p-6">
          {/* Header del plan detallado */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setViewMode('list')}
                variant="ghost"
                size="sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a Planes
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{selectedPlan.name}</h1>
                <p className="text-gray-600 mt-1">{selectedPlan.description}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Badge variant="primary">
                {selectedPlan.weeks} semanas
              </Badge>
              <Badge variant="success">
                {selectedPlan.target_days} días/semana
              </Badge>
              <Badge variant="default">
                {selectedPlan.difficulty}
              </Badge>
              <Button
                onClick={() => handleDeletePlan(selectedPlan.id)}
                variant="outline"
                size="sm"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Información del plan */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {selectedPlan.plan_weeks?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Semanas Configuradas</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {selectedPlan.plan_weeks?.reduce((total, week) => 
                      total + (week.training_sessions?.length || 0), 0) || 0}
                  </div>
                  <div className="text-sm text-gray-600">Sesiones de Entrenamiento</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {selectedPlan.plan_weeks?.reduce((total, week) => 
                      total + (week.training_sessions?.reduce((sessionsTotal, session) => 
                        sessionsTotal + (session.training_blocks?.length || 0), 0) || 0), 0) || 0}
                  </div>
                  <div className="text-sm text-gray-600">Bloques de Entrenamiento</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Botón para agregar semana */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Estructura del Plan</h2>
            <Button
              onClick={() => handleAddWeek(selectedPlan.id)}
              variant="primary"
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar Semana
            </Button>
          </div>

          {/* Semanas del plan */}
          <div className="space-y-6">
            {selectedPlan.plan_weeks && selectedPlan.plan_weeks.length > 0 ? (
              selectedPlan.plan_weeks.map((week) => (
                <WeekCard
                  key={week.id}
                  week={week}
                  onAddSession={handleAddSession}
                  onEditSession={handleEditSession}
                  onDeleteSession={handleDeleteSession}
                  defaultExpanded={true}
                />
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Plan sin semanas configuradas
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Agrega la primera semana para comenzar a estructurar este plan
                  </p>
                  <Button
                    onClick={() => handleAddWeek(selectedPlan.id)}
                    variant="primary"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Primera Semana
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Modales */}
          {sessionModalOpen && selectedWeekForSession && (
            <SessionCreationModal
              isOpen={sessionModalOpen}
              onClose={() => setSessionModalOpen(false)}
              onCreateSession={handleSessionCreated}
              dayOfWeek={enhancedPlansUIService.getDayName(selectedWeekForSession.dayOfWeek)}
              weekNumber={selectedWeekForSession.weekNumber}
            />
          )}

          {workoutBuilderOpen && editingSession && (
            <WorkoutBuilderModal
              isOpen={workoutBuilderOpen}
              onClose={() => {
                setWorkoutBuilderOpen(false);
                setEditingSession(null);
              }}
              onSaveWorkout={async (blocks) => {
                // Aquí deberías implementar la lógica para guardar los bloques editados
                console.log('Guardando bloques:', blocks);
                setWorkoutBuilderOpen(false);
                setEditingSession(null);
                await loadPlans();
                
                // Actualizar el plan seleccionado
                if (selectedPlan) {
                  const updatedPlans = await enhancedPlansUIService.getPlansWithStructure();
                  const updatedPlan = updatedPlans.find(p => p.id === selectedPlan.id);
                  if (updatedPlan) {
                    setSelectedPlan(updatedPlan);
                  }
                }
              }}
              sessionName={editingSession.session_name || 'Sesión'}
              dayOfWeek={enhancedPlansUIService.getDayName(editingSession.day_of_week)}
              weekNumber={selectedPlan?.plan_weeks?.find(w => 
                w.training_sessions?.some(s => s.id === editingSession.id)
              )?.week_number || 1}
            />
          )}
        </div>
      ) : (
      <>
      {!showPlanDetail ? (
      <div className="space-y-6 p-4 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Planes de Entrenamiento</h1>
          <Button
            onClick={() => setShowCreateModal(true)}
            variant="primary"
            size="md"
          >
            <Plus size={16} />
            Crear Plan
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar planes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`
                  flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors
                  ${activeTab === tab.id
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                  }
                `}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Plans List */}
        <div className="space-y-3">
          {filteredPlans.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="space-y-4">
                  <div className="text-6xl">📋</div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {activeTab === 'my' && 'Sin planes creados'}
                      {activeTab === 'active' && 'Sin planes activos'}
                      {activeTab === 'completed' && 'Sin planes completados'}
                      {activeTab === 'templates' && 'Plantillas disponibles'}
                      {activeTab === 'assigned' && 'Sin planes asignados'}
                    </h3>
                    <p className="text-gray-600">
                      {activeTab === 'my' && 'Crea tu primer plan de entrenamiento'}
                      {activeTab === 'active' && 'Los planes que estés siguiendo aparecerán aquí'}
                      {activeTab === 'completed' && 'Los planes que hayas completado aparecerán aquí'}
                      {activeTab === 'templates' && 'Usa una plantilla para empezar rápido'}
                      {activeTab === 'assigned' && 'Los planes del coach aparecerán aquí'}
                    </p>
                    <div className="flex items-center">
                      <span className="text-xs text-gray-500">
                        {userWODs.length} WODs creados
                      </span>
                    </div>
                  </div>
                  {activeTab === 'my' && (
                    <Button
                      onClick={() => setShowCreateModal(true)}
                      variant="primary"
                    >
                      <Plus size={20} />
                      Crear mi primer plan
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            filteredPlans.map((plan) => {
              const planStatus = getPlanStatus(plan);
              const planProgress = getPlanProgressData(plan);
              const isActivePlan = plan.id === activePlanId;
              
              return (
                <Card key={plan.id} hover>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {plan.name}
                          </h3>
                          {isActivePlan && (
                            <Badge variant="success" size="sm">
                              <Activity size={12} className="mr-1" />
                              Plan Activo
                            </Badge>
                          )}
                          {planStatus === 'completed' && !isActivePlan && (
                            <Badge variant="default" size="sm">
                              <CheckCircle size={12} className="mr-1" />
                              Completado
                            </Badge>
                          )}
                          {planStatus === 'partial' && !isActivePlan && (
                            <Badge variant="warning" size="sm">
                              <TrendingUp size={12} className="mr-1" />
                              En Progreso
                            </Badge>
                          )}
                        </div>
                        {plan.description && (
                          <p className="text-gray-600 text-sm mb-2">
                            {plan.description}
                          </p>
                        )}
                      </div>
                      
                      <Badge variant={getDifficultyColor(plan.difficulty)}>
                        {plan.difficulty}
                      </Badge>
                    </div>

                    {/* Plan details */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Calendar size={16} className="mr-1" />
                        <span className="font-medium">{plan.weeks}</span>
                        <span className="ml-1">semanas</span>
                      </div>
                      <div className="flex items-center">
                        <Target size={16} className="mr-1" />
                        <span className="font-medium">{plan.target_days}</span>
                        <span className="ml-1">días/semana</span>
                      </div>
                      <div className="flex items-center">
                        <FileText size={16} className="mr-1" />
                        <span className="font-medium">{planProgress.totalWorkouts}</span>
                        <span className="ml-1">entrenamientos</span>
                      </div>
                      {(planStatus === 'active' || planStatus === 'partial' || planStatus === 'completed') && (
                        <div className="flex items-center">
                          <CheckCircle size={16} className="mr-1 text-green-600" />
                          <span className="font-medium text-green-600">
                            {planProgress.completedWorkouts}/{planProgress.totalWorkouts}
                          </span>
                          <span className="ml-1 text-green-600">completados</span>
                        </div>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">
                          {planStatus === 'completed' ? 'Plan Completado' : 
                           planStatus === 'partial' || planStatus === 'active' ? 'Progreso del Plan' : 
                           'Progreso de Configuración'}
                        </span>
                        <span className="font-medium">
                          {planProgress.percentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            planStatus === 'completed' ? 'bg-green-500' :
                            planStatus === 'active' || planStatus === 'partial' ? 'bg-blue-500' : 
                            'bg-gray-400'
                          }`}
                          style={{ width: `${planProgress.percentage}%` }}
                        />
                      </div>
                      {planProgress.isActive && planProgress.currentWeek > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          Semana {planProgress.currentWeek} de {planProgress.totalWeeks}
                        </div>
                      )}
                      {planProgress.lastWorkoutDate && !planProgress.isActive && (
                        <div className="text-xs text-gray-500 mt-1">
                          Último entrenamiento: {planProgress.lastWorkoutDate.toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      {activeTab === 'my' || activeTab === 'active' || activeTab === 'completed' ? (
                        <>
                          {isActivePlan ? (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                className="flex-1"
                                onClick={() => onGoToActivePlan?.()}
                              >
                                <TrendingUp size={16} />
                                Ver Progreso
                              </Button>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleDeactivatePlan}
                              >
                                Desactivar
                              </Button>
                            </>
                          ) : planStatus === 'completed' ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleViewPlan(plan)}
                              >
                                <ChevronRight size={16} />
                                Ver Detalles
                              </Button>
                              
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleActivatePlan(plan)}
                              >
                                <Activity size={16} />
                                Reactivar
                              </Button>
                            </>
                          ) : planStatus === 'partial' ? (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleActivatePlan(plan)}
                              >
                                <Activity size={16} />
                                Continuar Plan
                              </Button>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewPlan(plan)}
                              >
                                <ChevronRight size={16} />
                                Ver
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleActivatePlan(plan)}
                              >
                                <Activity size={16} />
                                Activar Plan
                              </Button>
                              
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewPlan(plan)}
                              >
                                <ChevronRight size={16} />
                                Ver
                              </Button>
                            </>
                          )}

                          {activeTab === 'my' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeletePlan(plan.id)}
                            >
                              <Trash2 size={16} />
                            </Button>
                          )}
                        </>
                      ) : (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleUsePlan(plan)}
                          >
                            <Plus size={16} />
                            Usar Plantilla
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewPlan(plan)}
                          >
                            <ChevronRight size={16} />
                            Ver Plan
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Quick Templates */}
        {activeTab === 'templates' && filteredPlans.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Plantillas Populares</h3>
            <div className="grid gap-3">
              {filteredPlans.slice(0, 3).map((template) => (
                <Card key={template.id} hover>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">{template.name}</h4>
                        <p className="text-sm text-gray-600">{template.description}</p>
                      </div>
                      <Badge variant={getDifficultyColor(template.difficulty)}>
                        {template.difficulty}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <div>
                        {template.weeks} semanas • {template.target_days} días/semana
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUsePlan(template)}
                      >
                        Usar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
      ) : (
        /* Plan Detail View */
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowPlanDetail(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ← Volver
              </button>
              <h1 className="text-lg font-bold">{selectedPlan?.name}</h1>
              <Button
                onClick={() => onCreateWOD?.()}
                variant="primary"
                size="sm"
              >
                <Plus size={16} />
                Crear WOD
              </Button>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* Plan Info */}
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedPlan?.name}</h2>
                    {selectedPlan?.description && (
                      <p className="text-gray-600 mt-1">{selectedPlan.description}</p>
                    )}
                  </div>
                  <Badge variant={getDifficultyColor(selectedPlan?.difficulty || 'Scaled')}>
                    {selectedPlan?.difficulty}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary-600">{selectedPlan?.weeks}</div>
                    <div className="text-sm text-gray-600">Semanas</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-secondary-600">{selectedPlan?.target_days}</div>
                    <div className="text-sm text-gray-600">Días/semana</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {(selectedPlan?.plan_weeks && selectedPlan.plan_weeks.length > 0) ? 
                        selectedPlan.plan_weeks.reduce((total, week) => {
                          return total + (week.training_sessions?.length || 0);
                        }, 0) : 0}
                    </div>
                    <div className="text-sm text-gray-600">WODs programados</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weeks */}
            {selectedPlan?.plan_weeks?.map((week) => (
              <Card key={week.week_number}>
                <CardHeader>
                  <h3 className="text-lg font-semibold">Semana {week.week_number}</h3>
                  {week.week_description && (
                    <p className="text-sm text-gray-600">{week.week_description}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {week.training_sessions?.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary-100 text-primary-800 rounded-full flex items-center justify-center text-sm font-bold">
                            {getDayName(session.day_of_week).charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {getDayName(session.day_of_week)}
                            </div>
                            <div className="text-sm text-gray-600">{session.session_name}</div>
                            {session.session_description && (
                              <div className="text-xs text-gray-500">{session.session_description}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => onStartPlan?.(selectedPlan)}
                            variant="primary"
                            size="sm"
                          >
                            <Play size={14} />
                          </Button>
                        </div>
                      </div>
                    )) || (
                      <div className="text-center py-8 text-gray-500">
                        <p>No hay entrenamientos programados para esta semana</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )) || (
              <Card>
                <CardContent className="text-center py-8">
                  <div className="text-gray-500">
                    <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Este plan no tiene semanas configuradas aún</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
      {/* Create Plan Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <h3 className="text-lg font-semibold">Crear Nuevo Plan</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Nombre del Plan"
                value={newPlanData.name}
                onChange={(e) => setNewPlanData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Mi Plan de Fuerza"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción (opcional)
                </label>
                <textarea
                  value={newPlanData.description}
                  onChange={(e) => setNewPlanData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={3}
                  placeholder="Describe el enfoque del plan..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Semanas"
                  type="number"
                  min="1"
                  max="52"
                  value={newPlanData.weeks}
                  onChange={(e) => setNewPlanData(prev => ({ ...prev, weeks: parseInt(e.target.value) || 4 }))}
                />

                <Input
                  label="Días/Semana"
                  type="number"
                  min="1"
                  max="7"
                  value={newPlanData.targetDays}
                  onChange={(e) => setNewPlanData(prev => ({ ...prev, targetDays: parseInt(e.target.value) || 4 }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dificultad
                </label>
                <div className="flex space-x-2">
                  {(['Beginner', 'Scaled', 'RX'] as const).map((level) => (
                    <Button
                      key={level}
                      variant={newPlanData.difficulty === level ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => setNewPlanData(prev => ({ ...prev, difficulty: level }))}
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button
                  onClick={() => setShowCreateModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreatePlan}
                  variant="primary"
                  className="flex-1"
                >
                  <Plus size={16} />
                  Crear Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      </>
    )}
    </>
  );
};