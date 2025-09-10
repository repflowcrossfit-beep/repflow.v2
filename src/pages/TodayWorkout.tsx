import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, Clock, Target, ArrowLeft } from 'lucide-react';
import { WOD, Session } from '../types';
import { storage } from '../data/storage';
import { WODCard } from '../components/wod/WODCard';
import { WODExplanation } from '../components/wod/WODExplanation';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface TodayWorkoutProps {
  onStartWOD: (wod: WOD) => void;
  onBack: () => void;
}

export const TodayWorkout: React.FC<TodayWorkoutProps> = ({ onStartWOD, onBack }) => {
  const [todaysWOD, setTodaysWOD] = useState<WOD | null>(null);
  const [showWODExplanation, setShowWODExplanation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [completedSession, setCompletedSession] = useState<Session | null>(null);

  useEffect(() => {
    loadTodaysWorkout();
  }, []);

  const loadTodaysWorkout = () => {
    // Get today's WOD from schedule
    const today = new Date().toISOString().split('T')[0];
    const schedule = storage.getWeekSchedule();
    const todaysWODId = schedule[today];
    
    if (todaysWODId) {
      const wods = storage.getWODs();
      const wod = wods.find(w => w.id === todaysWODId);
      setTodaysWOD(wod || null);

      // Check if already completed today
      const sessions = storage.getSessions();
      const todaySession = sessions.find(session => {
        const sessionDate = new Date(session.date).toISOString().split('T')[0];
        return sessionDate === today && session.wodId === todaysWODId;
      });

      if (todaySession) {
        setIsCompleted(true);
        setCompletedSession(todaySession);
      }
    }
  };

  const handleMarkAsCompleted = () => {
    if (!todaysWOD) return;

    const newSession: Session = {
      id: Date.now().toString(),
      wodId: todaysWOD.id,
      date: new Date(),
      duration: 3600, // Default 1 hour
      rpe: 7, // Default RPE
      blocks: todaysWOD.blocks.map(block => ({
        blockId: block.id,
        type: block.type,
        result: 'Completado'
      })),
      notes: 'Marcado como completado'
    };

    storage.addSession(newSession);
    setIsCompleted(true);
    setCompletedSession(newSession);
  };

  const getEstimatedDuration = (wod: WOD): number => {
    return wod.blocks.reduce((total, block) => {
      return total + (block.duration || 0);
    }, 0);
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 lg:py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
            >
              <ArrowLeft size={20} />
            </button>
            
            <div className="flex-1 lg:flex-none">
              <h1 className="text-lg lg:text-2xl font-bold text-gray-900">
                Entrenamiento de Hoy
              </h1>
              <p className="text-xs lg:text-sm text-gray-600 mt-1">
                {new Date().toLocaleDateString('es-ES', { 
                  weekday: 'long', 
                  day: 'numeric',
                  month: 'long'
                })}
              </p>
            </div>

            {isCompleted && (
              <Badge variant="success" className="flex items-center">
                <CheckCircle size={16} className="mr-1" />
                Completado
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6 pb-20 lg:pb-6">
          {todaysWOD ? (
            <>
              {/* WOD Overview */}
              <Card className={isCompleted ? 'border-green-200 bg-green-50' : ''}>
                <CardContent className="p-4 lg:p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                        {todaysWOD.title}
                      </h2>
                      {todaysWOD.description && (
                        <p className="text-sm lg:text-base text-gray-600 mb-3">
                          {todaysWOD.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2 lg:gap-3">
                        <Badge variant={todaysWOD.difficulty === 'RX' ? 'danger' : 'warning'}>
                          {todaysWOD.difficulty}
                        </Badge>
                        
                        <div className="flex items-center text-xs lg:text-sm text-gray-600">
                          <Clock size={16} className="mr-1" />
                          {formatDuration(getEstimatedDuration(todaysWOD))}
                        </div>
                        
                        <div className="flex items-center text-xs lg:text-sm text-gray-600">
                          <Target size={16} className="mr-1" />
                          {todaysWOD.blocks.length} bloques
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                    <Button
                      onClick={() => setShowWODExplanation(true)}
                      variant="outline"
                      size="md"
                      className="flex-1"
                    >
                      Ver detalles completos
                    </Button>
                    
                    {!isCompleted ? (
                      <>
                        <Button
                          onClick={() => onStartWOD(todaysWOD)}
                          variant="primary"
                          size="md"
                          className="flex-1"
                        >
                          <Play size={20} />
                          Iniciar con Timer
                        </Button>
                        
                        <Button
                          onClick={handleMarkAsCompleted}
                          variant="secondary"
                          size="md"
                        >
                          <CheckCircle size={20} />
                          Marcar como hecho
                        </Button>
                      </>
                    ) : (
                      <Button
                        onClick={() => onStartWOD(todaysWOD)}
                        variant="outline"
                        size="md"
                      >
                        <Play size={20} />
                        Repetir WOD
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Completed Session Details */}
              {isCompleted && completedSession && (
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-4 lg:p-6">
                    <div className="flex items-center mb-3">
                      <CheckCircle size={24} className="text-green-600 mr-2" />
                      <h3 className="text-base lg:text-lg font-semibold text-green-800">
                        ¡Entrenamiento Completado!
                      </h3>
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 text-center">
                      <div>
                        <div className="text-lg lg:text-xl font-bold text-green-700">
                          {Math.floor(completedSession.duration / 60)}:{(completedSession.duration % 60).toString().padStart(2, '0')}
                        </div>
                        <div className="text-xs lg:text-sm text-green-600">Duración</div>
                      </div>
                      
                      <div>
                        <div className="text-lg lg:text-xl font-bold text-green-700">
                          {completedSession.rpe}/10
                        </div>
                        <div className="text-xs lg:text-sm text-green-600">RPE</div>
                      </div>
                      
                      <div>
                        <div className="text-lg lg:text-xl font-bold text-green-700">
                          {completedSession.blocks.length}
                        </div>
                        <div className="text-xs lg:text-sm text-green-600">Bloques</div>
                      </div>
                      
                      <div>
                        <div className="text-lg lg:text-xl font-bold text-green-700">
                          {completedSession.prs?.length || 0}
                        </div>
                        <div className="text-xs lg:text-sm text-green-600">PRs</div>
                      </div>
                    </div>

                    {completedSession.notes && (
                      <div className="mt-3 p-3 bg-white rounded-lg">
                        <p className="text-sm text-gray-700">
                          <strong>Notas:</strong> {completedSession.notes}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* WOD Blocks Preview */}
              <div className="space-y-3">
                <h3 className="text-base lg:text-lg font-semibold text-gray-900">
                  Estructura del Entrenamiento
                </h3>
                
                {todaysWOD.blocks.map((block, index) => (
                  <Card key={block.id} className="border-l-4 border-l-primary-500">
                    <CardContent className="p-3 lg:p-4">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="bg-primary-100 text-primary-800 rounded-full w-6 h-6 lg:w-8 lg:h-8 flex items-center justify-center text-sm lg:text-base font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="text-sm lg:text-base font-semibold text-gray-900">
                            {block.title}
                          </h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge size="sm" variant="default">
                              {block.type.toUpperCase()}
                            </Badge>
                            {block.duration && (
                              <span className="text-xs text-gray-600">
                                {formatDuration(block.duration)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {block.description && (
                        <p className="text-xs lg:text-sm text-gray-600 ml-9 lg:ml-11">
                          {block.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            /* No WOD Scheduled */
            <Card>
              <CardContent className="text-center py-8 lg:py-12">
                <div className="text-4xl lg:text-6xl mb-3 lg:mb-4">📅</div>
                <h3 className="text-base lg:text-lg font-medium text-gray-900 mb-2">
                  No hay WOD programado para hoy
                </h3>
                <p className="text-sm lg:text-base text-gray-600 mb-4">
                  Puedes crear un WOD personalizado o usar el timer libre
                </p>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 max-w-xs mx-auto">
                  <Button variant="primary" onClick={onBack}>
                    Crear WOD
                  </Button>
                  <Button variant="outline" onClick={() => onStartWOD({} as WOD)}>
                    Timer libre
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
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