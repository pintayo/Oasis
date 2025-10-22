import { differenceInDays, isToday, isYesterday, startOfDay } from 'date-fns';

export const calculateStreak = (lastSessionDate: Date | null): {
  shouldIncrementStreak: boolean;
  shouldResetStreak: boolean;
  isStreakActive: boolean;
} => {
  if (!lastSessionDate) {
    return {
      shouldIncrementStreak: true,
      shouldResetStreak: false,
      isStreakActive: false,
    };
  }

  const today = startOfDay(new Date());
  const lastSession = startOfDay(lastSessionDate);
  const daysDifference = differenceInDays(today, lastSession);

  if (daysDifference === 0) {
    return {
      shouldIncrementStreak: false,
      shouldResetStreak: false,
      isStreakActive: true,
    };
  } else if (daysDifference === 1) {
    return {
      shouldIncrementStreak: true,
      shouldResetStreak: false,
      isStreakActive: true,
    };
  } else {
    return {
      shouldIncrementStreak: true,
      shouldResetStreak: true,
      isStreakActive: false,
    };
  }
};

export const isStreakActive = (lastSessionDate: Date | null): boolean => {
  if (!lastSessionDate) return false;
  return isToday(lastSessionDate) || isYesterday(lastSessionDate);
};
