import { useQuery } from '@tanstack/react-query';
import {
  getCountdowns,
  getExpiredLts,
  getInProgress,
} from '../shared/api/routes';
import { LastTimeItemType, TaskType } from '../shared/types';
import { getUpcomingCountdowns } from '../shared/utils/countdown';

const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? value : []);

// Tasks in progress, overdue "last time" reminders and the nearest countdowns,
// shared by the top bar, the status strip and the mobile menu.
const useStatusData = () => {
  const inProgress = useQuery({
    queryKey: ['in_progress'],
    queryFn: () => getInProgress(),
  });
  const overdue = useQuery({
    queryKey: ['expired_last_times'],
    queryFn: () => getExpiredLts(),
  });
  const countdowns = useQuery({
    queryKey: ['countdown'],
    queryFn: getCountdowns,
  });

  return {
    tasks: asArray<TaskType>(inProgress.data),
    overdue: asArray<LastTimeItemType>(overdue.data),
    countdowns: getUpcomingCountdowns(countdowns.data),
  };
};

export default useStatusData;
