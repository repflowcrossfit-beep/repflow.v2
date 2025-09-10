import React from 'react';
import { Play, Pause, Square, Plus, RotateCcw } from 'lucide-react';
import { TimerState } from '../../types';
import { formatTime } from '../../utils/formatters';
import { Button } from '../ui/Button';

interface TimerDisplayProps {
  timer: TimerState;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onAddLap?: () => void;
  onAddRep?: () => void;
  onAddRound?: () => void;
  boxMode?: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  timer,
  onPlay,
  onPause,
  onReset,
  onAddLap,
  onAddRep,
  onAddRound,
  boxMode = false,
}) => {
  const displayTime = timer.mode === 'countdown' || timer.mode === 'fortime' || timer.mode === 'amrap'
    ? formatTime((timer.timeRemaining || 0) / 1000)
    : formatTime(timer.timeElapsed / 1000);

  const timeClasses = boxMode 
    ? 'text-6xl sm:text-8xl md:text-9xl font-mono font-bold text-center'
    : 'text-4xl sm:text-6xl md:text-7xl font-mono font-bold text-center';

  return (
    <div className={`flex flex-col items-center space-y-4 lg:space-y-6 ${boxMode ? 'min-h-screen justify-center bg-black text-white p-4 lg:p-8' : 'p-4 lg:p-6'}`}>
      {/* Timer Display */}
      <div className="text-center space-y-1 lg:space-y-2">
        <div className={timeClasses}>
          {displayTime}
        </div>
        
        {/* Mode indicator */}
        <div className="text-sm lg:text-lg font-medium opacity-75 uppercase tracking-wider">
          {timer.mode === 'fortime' && 'For Time'}
          {timer.mode === 'amrap' && 'AMRAP'}
          {timer.mode === 'emom' && 'EMOM'}
          {timer.mode === 'tabata' && 'Tabata'}
          {timer.mode === 'stopwatch' && 'Cronómetro'}
          {timer.mode === 'countdown' && 'Cuenta Atrás'}
        </div>
      </div>

      {/* Round/Rep counters */}
      {(timer.currentRound !== undefined || timer.reps !== undefined) && (
        <div className="flex items-center space-x-4 lg:space-x-8 text-center">
          {timer.currentRound !== undefined && (
            <div>
              <div className={`text-2xl lg:text-3xl font-bold ${boxMode ? 'text-white' : 'text-gray-900'}`}>
                {timer.currentRound}
                {timer.totalRounds && `/${timer.totalRounds}`}
              </div>
              <div className="text-xs lg:text-sm opacity-75">Rondas</div>
            </div>
          )}
          
          {timer.reps !== undefined && (
            <div>
              <div className={`text-2xl lg:text-3xl font-bold ${boxMode ? 'text-white' : 'text-gray-900'}`}>
                {timer.reps}
              </div>
              <div className="text-xs lg:text-sm opacity-75">Reps</div>
            </div>
          )}
        </div>
      )}

      {/* Status indicator */}
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${
          timer.status === 'running' ? 'bg-green-500 animate-pulse' :
          timer.status === 'paused' ? 'bg-yellow-500' :
          timer.status === 'completed' ? 'bg-red-500' : 'bg-gray-400'
        }`} />
        <span className="text-sm font-medium opacity-75 capitalize">
          {timer.status === 'running' && 'En marcha'}
          {timer.status === 'paused' && 'Pausado'}
          {timer.status === 'completed' && 'Completado'}
          {timer.status === 'ready' && 'Listo'}
        </span>
      </div>

      {/* Controls */}
      {!boxMode && (
        <div className="flex flex-col space-y-3 lg:space-y-4 w-full max-w-sm">
          <div className="flex space-x-2 lg:space-x-3">
            <Button
              onClick={timer.status === 'running' ? onPause : onPlay}
              variant="primary"
              size="lg"
              className="flex-1"
              disabled={timer.status === 'completed'}
            >
              {timer.status === 'running' ? (
                <>
                  <Pause size={20} />
                  Pausar
                </>
              ) : (
                <>
                  <Play size={20} />
                  {timer.status === 'paused' ? 'Continuar' : 'Iniciar'}
                </>
              )}
            </Button>
            
            <Button
              onClick={onReset}
              variant="outline"
              size="lg"
            >
              <RotateCcw size={20} />
            </Button>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-1 lg:gap-2">
            {onAddLap && (
              <Button
                onClick={onAddLap}
                variant="ghost"
                size="sm"
                disabled={timer.status !== 'running'}
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Vuelta</span>
              </Button>
            )}
            
            {onAddRep && (
              <Button
                onClick={onAddRep}
                variant="ghost"
                size="sm"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Rep</span>
              </Button>
            )}
            
            {onAddRound && (
              <Button
                onClick={onAddRound}
                variant="ghost"
                size="sm"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Ronda</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Laps */}
      {timer.laps && timer.laps.length > 0 && !boxMode && (
        <div className="w-full max-w-sm">
          <h4 className="text-xs lg:text-sm font-medium text-gray-700 mb-2">Vueltas</h4>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {timer.laps.map((lap, index) => (
              <div
                key={index}
                className="flex justify-between text-xs lg:text-sm bg-gray-50 px-2 lg:px-3 py-1 lg:py-2 rounded"
              >
                <span>Vuelta {index + 1}</span>
                <span className="font-mono">{formatTime(lap / 1000)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};