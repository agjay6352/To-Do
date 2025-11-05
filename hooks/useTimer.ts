import { useState, useEffect, useRef, useCallback } from 'react';

type TimerMode = 'focus' | 'break';

interface UseTimerProps {
  focusDuration: number;
  breakDuration: number;
  onSessionEnd?: (completedMode: TimerMode) => void;
}

export const useTimer = ({ focusDuration, breakDuration, onSessionEnd }: UseTimerProps) => {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isActive, setIsActive] = useState(false);
  
  const getInitialTime = useCallback(() => (mode === 'focus' ? focusDuration * 60 : breakDuration * 60), [mode, focusDuration, breakDuration]);

  const [timeLeft, setTimeLeft] = useState(getInitialTime());
  const intervalRef = useRef<number | null>(null);
  
  useEffect(() => {
    // Only reset time if timer is not active, to prevent jarring resets when changing settings
    if (!isActive) {
      setTimeLeft(getInitialTime());
    }
  }, [focusDuration, breakDuration, getInitialTime, isActive]);


  const start = () => setIsActive(true);
  const pause = () => setIsActive(false);

  const reset = useCallback(() => {
    setIsActive(false);
    setTimeLeft(getInitialTime());
  }, [getInitialTime]);
  
  const skip = useCallback(() => {
    const completedMode = mode;
    const nextMode = mode === 'focus' ? 'break' : 'focus';
    setMode(nextMode);
    setTimeLeft(nextMode === 'focus' ? focusDuration * 60 : breakDuration * 60);
    setIsActive(false);
    // Also trigger session end on skip if it was a focus session
    if (onSessionEnd && completedMode === 'focus') {
        onSessionEnd(completedMode);
    }
  }, [mode, focusDuration, breakDuration, onSessionEnd]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsActive(false);
            if(onSessionEnd) onSessionEnd(mode);
            const nextMode: TimerMode = mode === 'focus' ? 'break' : 'focus';
            setMode(nextMode);
            return nextMode === 'focus' ? focusDuration * 60 : breakDuration * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, mode, focusDuration, breakDuration, onSessionEnd]);

  return { timeLeft, isActive, mode, start, pause, reset, skip };
};