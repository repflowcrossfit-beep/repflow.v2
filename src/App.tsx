import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WOD, TimerPreset } from './types';
import { storage } from './data/storage';
import { EnhancedPlan } from './types/enhancedTrainingTypes';
import { activePlanService } from './services/activePlanService';

// Components
import { Sidebar } from './components/navigation/Sidebar';
import { MiniPlayer } from './components/timers/MiniPlayer';
import { Header } from './components/layout/Header';
import { LoadingScreen } from './components/layout/LoadingScreen';

// Pages
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { TodayWorkout } from './pages/TodayWorkout';
import { Calendar } from './pages/Calendar';
import { WorkoutBuilder } from './pages/WorkoutBuilder';
import { PlanBuilder } from './pages/PlanBuilder';
import { History } from './pages/History';
import { Metrics } from './pages/Metrics';
import { Plans } from './pages/Plans';
import { TimerPage } from './pages/TimerPage';
import { MovementsDictionary } from './pages/MovementsDictionary';
import { ProgramBuilder } from './pages/ProgramBuilder';
import { Settings } from './pages/Settings';
import { SessionLogger } from './components/session/SessionLogger';
import { PRHistory } from './pages/PRHistory';
import ExerciseDetail from './pages/ExerciseDetail';

// Hooks
import { useTimer } from './hooks/useTimer';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showTimer, setShowTimer] = useState(false);
  const [showSessionLogger, setShowSessionLogger] = useState(false);
  const [showWorkoutBuilder, setShowWorkoutBuilder] = useState(false);
  const [showPlanBuilder, setShowPlanBuilder] = useState(false);
  const [currentWOD, setCurrentWOD] = useState<WOD | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true); // Mobile-first: collapsed by default
  const [currentPreset, setCurrentPreset] = useState<TimerPreset | undefined>();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showExerciseDetail, setShowExerciseDetail] = useState(false);
  const [selectedMovementId, setSelectedMovementId] = useState<string | null>(null);

  const { timer, start, pause, reset } = useTimer();

  const handleExerciseClick = (movementId: string) => {
    setSelectedMovementId(movementId);
    setShowExerciseDetail(true);
  };

  const handleBackFromExerciseDetail = () => {
    setShowExerciseDetail(false);
    setSelectedMovementId(null);
  };

  const handleDeletePlan = async (plan: EnhancedPlan) => {
    try {
      // Importar supabase si no está importado
      const { supabase } = await import('./lib/supabase');
      
      // Borrar el plan de la base de datos
      const { error } = await supabase.from('plans').delete().eq('id', plan.id);
      
      if (error) {
        throw error;
      }
      
      console.log('Plan eliminado exitosamente:', plan.name);
      // Retornar success para que el componente Plans sepa que se completó exitosamente
      return { success: true };
    } catch (error) {
      console.error('Error deleting plan:', error);
      alert('Error al eliminar el plan: ' + (error as Error).message);
      throw error; // Re-lanzar el error para que Plans lo maneje
    }
  };

  const initializeSampleData = () => {
    const sampleWOD: WOD = {
      id: '1',
      title: 'Helen',
      description: 'Benchmark WOD clásico de CrossFit',
      blocks: [
        {
          id: '1',
          type: 'warmup',
          title: 'Calentamiento general',
          description: '10 min movilidad + activación',
          duration: 600,
        },
        {
          id: '2',
          type: 'fortime',
          title: '3 rondas For Time',
          description: '400m Run, 21 KB Swings (24/16kg), 12 Pull-ups',
          duration: 720, // 12 min time cap
          rounds: 3,
          exercises: [
            {
              id: '1',
              movement: { id: '12', name: 'Running', category: 'cardio', unit: 'distance' },
              distance: 400,
            },
            {
              id: '2',
              movement: { id: '8', name: 'Kettlebell Swing', category: 'strength', unit: 'reps' },
              reps: 21,
              weight: 24,
            },
            {
              id: '3',
              movement: { id: '4', name: 'Pull-ups', category: 'gymnastics', unit: 'reps' },
              reps: 12,
            },
          ],
        },
        {
          id: '3',
          type: 'cooldown',
          title: 'Vuelta a la calma',
          description: 'Estiramientos y movilidad',
          duration: 300,
        },
      ],
      tags: ['benchmark', 'metcon', 'running'],
      timeCap: 720,
      difficulty: 'RX',
      createdAt: new Date(),
      createdBy: 'demo-user',
    };

    storage.addWOD(sampleWOD);

    // Schedule today's WOD
    const today = new Date().toISOString().split('T')[0];
    const schedule = { [today]: sampleWOD.id };
    storage.setWeekSchedule(schedule);
  };

  // Initialize app
  useEffect(() => {
    // Initialize with sample data if empty
    if (storage.getWODs().length === 0) {
      initializeSampleData();
    }
    
    // Listen for create WOD event from header
    const handleCreateWOD = () => setShowWorkoutBuilder(true);
    window.addEventListener('createWOD', handleCreateWOD);
    
    return () => {
      window.removeEventListener('createWOD', handleCreateWOD);
    };
  }, []);

  // Check if this is a password reset flow
  const isPasswordReset = () => {
    const hash = window.location.hash;
    const search = window.location.search;
    
    // Check for various password reset indicators
    return (
      hash.includes('type=recovery') ||
      search.includes('type=recovery') ||
      hash.includes('reset-password') ||
      search.includes('reset-password')
    );
  };

  // Enable authentication
  if (loading) {
    return <LoadingScreen />;
  }
  
  // Show Auth component if no user OR if it's a password reset flow
  if (!user || isPasswordReset()) {
    return <Auth />;
  }

  const handleStartTimer = (preset?: TimerPreset) => {
    setCurrentPreset(preset);
    setShowTimer(true);
  };

  const handleStartWOD = (wod: WOD) => {
    setCurrentWOD(wod);
    setShowSessionLogger(true);
  };

  const handleNavigate = (page: string) => {
    setActiveTab(page);
    setShowTimer(false);
    setShowSessionLogger(false);
    setShowWorkoutBuilder(false);
  };

  const renderCurrentPage = () => {
    if (showSessionLogger && currentWOD) {
      return (
        <SessionLogger
          wod={currentWOD}
          onSaveSession={(session) => {
            storage.addSession(session);
            setShowSessionLogger(false);
            setCurrentWOD(null);
            setActiveTab('dashboard');
          }}
          onClose={() => {
            setShowSessionLogger(false);
            setCurrentWOD(null);
          }}
        />
      );
    }
    
    if (showPlanBuilder) {
      return (
        <PlanBuilder
          onSave={(plan) => {
            // TODO: Guardar plan en base de datos
            console.log('Plan guardado:', plan);
            setShowPlanBuilder(false);
            setShowWorkoutBuilder(false);
            setActiveTab('plans');
          }}
          onBack={() => {
            setShowPlanBuilder(false);
            setShowWorkoutBuilder(false);
          }}
        />
      );
    }

    if (showWorkoutBuilder) {
      return (
        <WorkoutBuilder
          onSave={(wod) => {
            storage.addWOD(wod);
            setShowWorkoutBuilder(false);
            setShowPlanBuilder(false);
            setActiveTab('dashboard');
          }}
          onBack={() => {
            setShowWorkoutBuilder(false);
            setShowPlanBuilder(false);
          }}
        />
      );
    }
    
    if (showTimer) {
      return (
        <TimerPage
          onBack={() => setShowTimer(false)}
          preset={currentPreset}
        />
      );
    }

    if (showExerciseDetail && selectedMovementId) {
      return (
        <ExerciseDetail 
          movementId={selectedMovementId}
          onBack={handleBackFromExerciseDetail}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onStartTimer={handleStartTimer}
            onStartWOD={handleStartWOD}
          />
        );
      case 'today':
        return (
          <TodayWorkout
            onStartWOD={handleStartWOD}
            onBack={() => setActiveTab('dashboard')}
          />
        );
      case 'calendar':
        return <Calendar />;
      case 'history':
        return <History />;
      case 'metrics':
        return <Metrics />;
      case 'plans':
        return (
          <Plans 
            onCreatePlan={() => {
              setShowPlanBuilder(true);
              setShowWorkoutBuilder(false);
            }}
            onCreateWOD={() => {
              setShowWorkoutBuilder(true);
              setShowPlanBuilder(false);
            }}
            onStartWOD={handleStartWOD}
            onEditPlan={(plan) => {
              // TODO: Implement plan editor
              console.log('Edit plan:', plan);
            }}
            onStartPlan={(plan) => {
              // Activar el plan y cambiar a la vista principal
              const activePlan = activePlanService.activatePlan(plan);
              console.log('Plan activado:', activePlan);
              setActiveTab('dashboard');
            }}
            onGoToActivePlan={() => {
              setActiveTab('program');
            }}
          />
        );
      case 'movements':
        return <MovementsDictionary onMovementClick={handleExerciseClick} />;
      case 'program':
        return (
          <ProgramBuilder
            onStartWOD={handleStartWOD}
            onBack={() => setActiveTab('dashboard')}
          />
        );
      case 'settings':
        return (
          <Settings
            onBack={() => setActiveTab('dashboard')}
          />
        );
      case 'prs':
        return <PRHistory />;
      default:
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onStartTimer={handleStartTimer}
            onStartWOD={handleStartWOD}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex relative">
      {/* Sidebar */}
      {!showTimer && (
        <>
          {/* Mobile Sidebar Overlay */}
          {showMobileSidebar && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowMobileSidebar(false)}
            />
          )}
          
          <Sidebar
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setShowMobileSidebar(false); // Close mobile sidebar on selection
            }}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            showMobile={showMobileSidebar}
            onCloseMobile={() => setShowMobileSidebar(false)}
          />
        </>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        {!showTimer && (
          <Header 
            currentPage={activeTab}
            onOpenSidebar={() => setShowMobileSidebar(true)}
            onStartTimer={handleStartTimer}
            onCreateWOD={() => setActiveTab('workout-builder')}
          />
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-auto pb-20 lg:pb-0">
          {renderCurrentPage()}
        </main>
      </div>

      {/* Mini Player */}
      <MiniPlayer
        timer={timer}
        onPlay={start}
        onPause={pause}
        onStop={reset}
        onExpand={() => setShowTimer(true)}
        isVisible={timer.status !== 'ready' && !showTimer}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;