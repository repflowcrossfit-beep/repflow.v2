import React from 'react';
import { Play, Pause, Square } from 'lucide-react';
import { TimerState } from '../../types';
import { formatTime } from '../../utils/formatters';

interface MiniPlayerProps {
  timer: TimerState;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onExpand: () => void;
  isVisible: boolean;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  timer,
  onPlay,
  onPause,
  onStop,
  onExpand,
  isVisible,
}) => {
  if (!isVisible || timer.status === 'ready') return null;

  const displayTime = timer.mode === 'countdown' || timer.mode === 'fortime' || timer.mode === 'amrap'
    ? formatTime((timer.timeRemaining || 0) / 1000)
    : formatTime(timer.timeElapsed / 1000);

  return (
    <div className="fixed bottom-20 right-4 bg-gray-900 text-white rounded-full shadow-lg z-40 flex items-center">
      <button
        onClick={onExpand}
        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-800 rounded-l-full transition-colors"
      >
        <div className="text-sm font-mono font-bold">
          {displayTime}
        </div>
        {timer.mode === 'amrap' && timer.reps !== undefined && (
          <div className="text-xs opacity-75">
            {timer.reps} reps
          </div>
        )}
      </button>
      
      <div className="flex border-l border-gray-700">
        <button
          onClick={timer.status === 'running' ? onPause : onPlay}
          className="p-2 hover:bg-gray-800 transition-colors"
        >
          {timer.status === 'running' ? (
            <Pause size={16} />
          ) : (
            <Play size={16} />
          )}
        </button>
        
        <button
          onClick={onStop}
          className="p-2 hover:bg-gray-800 rounded-r-full transition-colors"
        >
          <Square size={16} />
        </button>
      </div>
    </div>
  );
};