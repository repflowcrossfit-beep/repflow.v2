import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerState, TimerPreset } from '../types';

export const useTimer = () => {
  const [timer, setTimer] = useState<TimerState>({
    mode: 'stopwatch',
    status: 'ready',
    timeElapsed: 0,
    laps: [],
    reps: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout>();
  const startTimeRef = useRef<number>();
  const pausedTimeRef = useRef<number>(0);

  const start = useCallback(() => {
    if (timer.status === 'running') return;
    
    setTimer(prev => ({ ...prev, status: 'running' }));
    startTimeRef.current = Date.now() - pausedTimeRef.current;
    
    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - (startTimeRef.current || now);
      
      setTimer(prev => {
        let newState = { ...prev, timeElapsed: elapsed };
        
        // Handle countdown modes
        if (prev.mode === 'countdown' || prev.mode === 'fortime' || prev.mode === 'amrap') {
          const remaining = (prev.timeRemaining || 0) - elapsed;
          newState.timeRemaining = Math.max(0, remaining);
          
          if (remaining <= 0) {
            newState.status = 'completed';
          }
        }
        
        // Handle EMOM
        if (prev.mode === 'emom') {
          const interval = prev.totalRounds || 60; // default 60s
          const currentMinute = Math.floor(elapsed / (interval * 1000));
          newState.currentRound = currentMinute + 1;
          
          const remaining = (prev.timeRemaining || 0) - elapsed;
          newState.timeRemaining = Math.max(0, remaining);
          
          if (remaining <= 0) {
            newState.status = 'completed';
          }
        }
        
        // Handle Tabata
        if (prev.mode === 'tabata') {
          const workTime = (prev.timeRemaining || 20) * 1000;
          const restTime = 10000; // 10 seconds
          const roundTime = workTime + restTime;
          const totalRounds = prev.totalRounds || 8;
          
          const currentRoundIndex = Math.floor(elapsed / roundTime);
          const timeInRound = elapsed % roundTime;
          
          newState.currentRound = currentRoundIndex + 1;
          
          if (currentRoundIndex >= totalRounds) {
            newState.status = 'completed';
          }
        }
        
        return newState;
      });
    }, 100);
  }, [timer.status]);

  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    pausedTimeRef.current = timer.timeElapsed;
    setTimer(prev => ({ ...prev, status: 'paused' }));
  }, [timer.timeElapsed]);

  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    pausedTimeRef.current = 0;
    setTimer(prev => ({
      ...prev,
      status: 'ready',
      timeElapsed: 0,
      currentRound: prev.mode === 'emom' || prev.mode === 'tabata' ? 1 : undefined,
      laps: [],
      reps: 0,
    }));
  }, []);

  const addLap = useCallback(() => {
    setTimer(prev => ({
      ...prev,
      laps: [...prev.laps!, timer.timeElapsed],
    }));
  }, [timer.timeElapsed]);

  const addRep = useCallback(() => {
    setTimer(prev => ({ ...prev, reps: prev.reps! + 1 }));
  }, []);

  const addRound = useCallback(() => {
    setTimer(prev => ({ 
      ...prev, 
      currentRound: (prev.currentRound || 0) + 1 
    }));
  }, []);

  const loadPreset = useCallback((preset: TimerPreset) => {
    reset();
    
    let newState: Partial<TimerState> = {
      mode: preset.type,
      status: 'ready',
      timeElapsed: 0,
    };

    switch (preset.type) {
      case 'countdown':
      case 'fortime':
      case 'amrap':
        newState.timeRemaining = (preset.duration || 0) * 1000;
        break;
      case 'emom':
        newState.timeRemaining = (preset.duration || 0) * 1000;
        newState.currentRound = 1;
        newState.totalRounds = preset.interval || 60;
        break;
      case 'tabata':
        newState.currentRound = 1;
        newState.totalRounds = preset.rounds || 8;
        newState.timeRemaining = preset.workTime || 20;
        break;
    }

    setTimer(prev => ({ ...prev, ...newState }));
  }, [reset]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Auto-pause when timer completes
  useEffect(() => {
    if (timer.status === 'completed') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  }, [timer.status]);

  return {
    timer,
    start,
    pause,
    reset,
    addLap,
    addRep,
    addRound,
    loadPreset,
  };
};