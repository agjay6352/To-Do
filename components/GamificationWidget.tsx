
import React from 'react';
import { GamificationStats, Badge } from '../types';
import { TrophyIcon, FireIcon } from './icons';

interface GamificationWidgetProps {
  stats: GamificationStats;
  earnedBadges: Badge[];
}

const GamificationWidget: React.FC<GamificationWidgetProps> = ({ stats, earnedBadges }) => {
  return (
    <div className="bg-light-bg-secondary dark:bg-dark-700 p-6 rounded-2xl shadow-lg transition-colors duration-300">
      <h2 className="text-lg font-bold text-light-text dark:text-white mb-4">Gamification</h2>
      <div className="flex justify-around items-center mb-6 text-center">
        <div>
          <div className="flex items-center justify-center gap-2">
            <TrophyIcon className="w-6 h-6 text-yellow-400" />
            <span className="text-2xl font-bold text-light-text dark:text-white">{stats.points}</span>
          </div>
          <p className="text-xs text-light-text-secondary dark:text-dark-300">Points</p>
        </div>
        <div>
          <div className="flex items-center justify-center gap-2">
            <FireIcon className="w-6 h-6 text-red-500" />
            <span className="text-2xl font-bold text-light-text dark:text-white">{stats.streak}</span>
          </div>
          <p className="text-xs text-light-text-secondary dark:text-dark-300">Day Streak</p>
        </div>
      </div>
      <div>
        <h3 className="text-md font-semibold text-light-text-secondary dark:text-dark-200 mb-3">Badges</h3>
        {earnedBadges.length > 0 ? (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {earnedBadges.map(badge => (
              <div key={badge.id} className="group relative flex flex-col items-center text-center">
                <div className="bg-light-bg dark:bg-dark-800 p-3 rounded-full text-primary transition-colors">
                  <badge.icon className="w-7 h-7" />
                </div>
                <div className="absolute bottom-full mb-2 w-48 p-2 bg-dark-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <p className="font-bold">{badge.name}</p>
                  <p className="text-dark-300">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-light-text-secondary dark:text-dark-400 text-center py-2">Complete tasks and focus sessions to earn badges!</p>
        )}
      </div>
    </div>
  );
};

export default GamificationWidget;
