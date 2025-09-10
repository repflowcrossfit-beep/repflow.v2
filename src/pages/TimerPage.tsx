import React, { useState } from 'react';
import { ArrowLeft, Settings, Maximize } from 'lucide-react';
import { TimerPreset } from '../types';
import { useTimer } from '../hooks/useTimer';
import { TimerDisplay } from '../components/timers/TimerDisplay';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { storage } from '../data/storage';

interface TimerPageProps {
  onBack: () => void;
  preset?: TimerPreset;
}

export const TimerPage: React.FC<TimerPageProps> = ({ onBack, preset }) => {
  const { timer, start, pause, reset, addLap, addRep, addRound, loadPreset } = useTimer();
  const [boxMode, setBoxMode] = useState(false);
  const [showPresets, setShowPresets] = useState(!preset);
  const [presets] = useState<TimerPreset[]>(storage.getTimerPresets());

  React.useEffect(() => {
    if (preset) {
      loadPreset(preset);
      setShowPresets(false);
    }
  }, [preset, loadPreset]);

  const handlePresetSelect = (selectedPreset: TimerPreset) => {
    loadPreset(selectedPreset);
    setShowPresets(false);
  };

  if (boxMode) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <TimerDisplay
          timer={timer}
          onPlay={start}
          onPause={pause}
          onReset={reset}
          onAddLap={timer.mode === 'stopwatch' ? addLap : undefined}
          onAddRep={timer.mode === 'amrap' ? addRep : undefined}
          onAddRound={timer.mode === 'emom' || timer.mode === 'tabata' ? addRound : undefined}
          boxMode={true}
        />
        <button
          onClick={() => setBoxMode(false)}
          className="absolute top-4 left-4 text-white bg-black/20 hover:bg-black/40 p-2 rounded-lg"
        >
          <ArrowLeft size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          
          <h1 className="text-lg font-semibold">Timer</h1>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setShowPresets(!showPresets)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={() => setBoxMode(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Maximize size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Presets Selection */}
      {showPresets && (
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-3">Seleccionar Timer</h2>
          <div className="grid gap-3">
            {presets.map((preset) => (
              <Card 
                key={preset.id} 
                onClick={() => handlePresetSelect(preset)}
                hover
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">{preset.name}</h3>
                      <p className="text-sm text-gray-600">
                        {preset.type === 'stopwatch' && 'Cronómetro libre'}
                        {preset.type === 'countdown' && `Cuenta atrás ${preset.duration}s`}
                        {preset.type === 'fortime' && `For Time - ${Math.floor((preset.duration || 0) / 60)}:00 cap`}
                        {preset.type === 'amrap' && `AMRAP ${Math.floor((preset.duration || 0) / 60)}:00`}
                        {preset.type === 'emom' && `EMOM ${Math.floor((preset.duration || 0) / 60)}:00`}
                        {preset.type === 'tabata' && `Tabata ${preset.workTime}s/${preset.restTime}s × ${preset.rounds}`}
                      </p>
                    </div>
                    <div className="text-2xl">
                      {preset.type === 'stopwatch' && '⏱️'}
                      {preset.type === 'countdown' && '⏰'}
                      {preset.type === 'fortime' && '🏃'}
                      {preset.type === 'amrap' && '🔄'}
                      {preset.type === 'emom' && '⏲️'}
                      {preset.type === 'tabata' && '💨'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Timer Display */}
      {!showPresets && (
        <TimerDisplay
          timer={timer}
          onPlay={start}
          onPause={pause}
          onReset={reset}
          onAddLap={timer.mode === 'stopwatch' ? addLap : undefined}
          onAddRep={timer.mode === 'amrap' ? addRep : undefined}
          onAddRound={timer.mode === 'emom' || timer.mode === 'tabata' ? addRound : undefined}
        />
      )}

      {/* Save Session Button */}
      {timer.status === 'completed' && !showPresets && (
        <div className="fixed bottom-6 left-4 right-4">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => {
              // TODO: Save session
              console.log('Save session:', timer);
            }}
          >
            Guardar Sesión
          </Button>
        </div>
      )}
    </div>
  );
};