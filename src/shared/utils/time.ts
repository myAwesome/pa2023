import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

// Short age like "3h", "6d", "4w", "5mo", "2y".
export const shortAge = (date: string | Date, isUtc = false) => {
  const then = isUtc ? dayjs(date).utc(true).local() : dayjs(date);
  const minutes = Math.max(dayjs().diff(then, 'minute'), 0);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  if (days < 14) {
    return `${days}d`;
  }
  if (days < 60) {
    return `${Math.floor(days / 7)}w`;
  }
  if (days < 365) {
    return `${Math.floor(days / 30)}mo`;
  }
  return `${Math.floor(days / 365)}y`;
};
