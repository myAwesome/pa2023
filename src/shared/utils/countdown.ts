import dayjs from 'dayjs';
import { CountdownType } from '../types';

export const daysUntil = (date: string) =>
  dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day');

// Countdowns that are not done and not in the past, nearest first.
export const getUpcomingCountdowns = (
  countdowns: CountdownType[] | undefined,
): (CountdownType & { daysLeft: number })[] =>
  (Array.isArray(countdowns) ? countdowns : [])
    .filter((c) => !c.is_done)
    .map((c) => ({ ...c, daysLeft: daysUntil(c.date) }))
    .filter((c) => c.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
