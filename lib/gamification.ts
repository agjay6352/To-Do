import { Badge, GamificationStats } from '../types';
import { AwardIcon } from '../components/icons';

export const ALL_BADGES: Badge[] = [
  {
    id: 'first_task',
    name: 'Task Initiator',
    description: 'Complete your first task.',
    icon: AwardIcon,
    goal: (stats) => stats.completedTasks >= 1,
  },
  {
    id: 'ten_tasks',
    name: 'Task Master',
    description: 'Complete 10 tasks.',
    icon: AwardIcon,
    goal: (stats) => stats.completedTasks >= 10,
  },
  {
    id: 'first_pomodoro',
    name: 'Focus Beginner',
    description: 'Complete your first focus session.',
    icon: AwardIcon,
    goal: (stats) => stats.completedPomodoros >= 1,
  },
  {
    id: 'ten_pomodoros',
    name: 'Focus Adept',
    description: 'Complete 10 focus sessions.',
    icon: AwardIcon,
    goal: (stats) => stats.completedPomodoros >= 10,
  },
  {
    id: 'twenty_five_pomodoros',
    name: 'Focus Champion',
    description: 'Complete 25 focus sessions.',
    icon: AwardIcon,
    goal: (stats) => stats.completedPomodoros >= 25,
  },
  {
    id: 'three_day_streak',
    name: 'On a Roll',
    description: 'Maintain a 3-day focus streak.',
    icon: AwardIcon,
    goal: (stats) => stats.streak >= 3,
  },
  {
    id: 'seven_day_streak',
    name: 'Weekly Warrior',
    description: 'Maintain a 7-day focus streak.',
    icon: AwardIcon,
    goal: (stats) => stats.streak >= 7,
  },
];

export const getNewlyEarnedBadges = (
  currentStats: GamificationStats & { completedTasks: number },
  earnedBadgeIds: string[]
): Badge[] => {
  return ALL_BADGES.filter(badge => {
    // Check if user already has this badge
    if (earnedBadgeIds.includes(badge.id)) {
      return false;
    }
    // Check if user meets the goal for this badge
    return badge.goal(currentStats);
  });
};
