
import React, { useEffect, useRef } from 'react';
import { PomodoroSettings } from '../types';
import { useTimer } from '../hooks/useTimer';
import { PlayIcon, PauseIcon, RefreshIcon, SkipIcon } from './icons';
import { Howl } from 'howler';

interface PomodoroTimerProps {
  settings: PomodoroSettings;
  onSessionComplete: () => void;
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ settings, onSessionComplete }) => {
  const soundRef = useRef<Howl | null>(null);

  useEffect(() => {
    soundRef.current = new Howl({
      src: ['https://cdn.pixabay.com/audio/2022/10/21/audio_1919434b97.mp3'], // A calming rain sound
      loop: true,
      volume: 0, // Start with volume 0
    });

    return () => {
      soundRef.current?.unload();
    };
  }, []);

  const handleSessionEnd = (completedMode: 'focus' | 'break') => {
      if (completedMode === 'focus') {
          onSessionComplete();
      }
  };

  const { timeLeft, isActive, mode, start, pause, reset, skip } = useTimer({
    focusDuration: settings.focusDuration,
    breakDuration: settings.breakDuration,
    onSessionEnd: handleSessionEnd,
  });

  useEffect(() => {
    const sound = soundRef.current;
    if (!sound) return;

    if (settings.soundEnabled && isActive && mode === 'focus') {
      if (!sound.playing()) {
        sound.play();
      }
      sound.fade(sound.volume(), 0.3, 1000);
    } else {
      sound.fade(sound.volume(), 0, 1000);
      sound.once('fade', () => {
          if (sound.volume() === 0) {
            sound.pause();
          }
      });
    }
  }, [isActive, mode, settings.soundEnabled]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const totalDuration = mode === 'focus' ? settings.focusDuration * 60 : settings.breakDuration * 60;
  const progress = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * 100 : 0;

  const timerColor = mode === 'focus' ? 'text-primary' : 'text-secondary';
  const progressColor = mode === 'focus' ? 'stroke-primary' : 'stroke-secondary';
  const bgColor = mode === 'focus' ? 'bg-primary' : 'bg-secondary';

  return (
    <div className="bg-light-bg-secondary dark:bg-dark-700 p-6 rounded-2xl shadow-lg flex flex-col items-center gap-6 transition-colors duration-300">
        <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                    className="stroke-current text-light-border dark:text-dark-600"
                    strokeWidth="8" cx="50" cy="50" r="45" fill="transparent"
                />
                <circle
                    className={`transform -rotate-90 origin-center stroke-current ${progressColor} transition-all`}
                    strokeWidth="8" strokeDasharray="283"
                    strokeDashoffset={283 - (progress / 100) * 283}
                    cx="50" cy="50" r="45" fill="transparent"
                    style={{ transition: 'stroke-dashoffset 0.5s linear' }}
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className={`text-4xl font-bold tracking-wider ${timerColor}`}>{formatTime(timeLeft)}</span>
                <span className="text-light-text-secondary dark:text-dark-300 font-semibold uppercase text-sm tracking-widest">{mode}</span>
            </div>
        </div>

      <div className="flex items-center gap-4">
        <button onClick={reset} className="p-3 bg-light-border dark:bg-dark-600 rounded-full text-light-text-secondary dark:text-dark-300 hover:bg-gray-300 dark:hover:bg-dark-500 hover:text-light-text dark:hover:text-white transition-all duration-200" aria-label="Reset timer">
            <RefreshIcon className="w-6 h-6" />
        </button>
        {!isActive ? (
          <button onClick={start} className={`p-4 rounded-full text-white shadow-lg transition-transform hover:scale-105 ${bgColor}`} aria-label="Start timer">
            <PlayIcon className="w-8 h-8" />
          </button>
        ) : (
          <button onClick={pause} className={`p-4 rounded-full text-white shadow-lg transition-transform hover:scale-105 ${bgColor}`} aria-label="Pause timer">
            <PauseIcon className="w-8 h-8" />
          </button>
        )}
        <button onClick={skip} className="p-3 bg-light-border dark:bg-dark-600 rounded-full text-light-text-secondary dark:text-dark-300 hover:bg-gray-300 dark:hover:bg-dark-500 hover:text-light-text dark:hover:text-white transition-all duration-200" aria-label="Skip session">
            <SkipIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default PomodoroTimer;
