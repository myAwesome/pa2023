import { AppKey } from '../shared/hooks/useUserApps';

export type AppLink = {
  key: AppKey;
  label: string;
  path: string;
  group: 'personal' | 'family';
};

export const APP_LINKS: AppLink[] = [
  { key: 'days', label: 'Days', path: '/days', group: 'personal' },
  { key: 'projects', label: 'Projects', path: '/projects', group: 'personal' },
  {
    key: 'last-time',
    label: 'Last time',
    path: '/last-time',
    group: 'personal',
  },
  {
    key: 'countdown',
    label: 'Countdown',
    path: '/countdown',
    group: 'personal',
  },
  { key: 'notes', label: 'Notes', path: '/notes', group: 'personal' },
  { key: 'watch', label: 'Watch', path: '/watch', group: 'personal' },
  {
    key: 'world-map',
    label: 'World map',
    path: '/world-map',
    group: 'personal',
  },
  {
    key: 'transactions',
    label: 'Transactions',
    path: '/transactions/list',
    group: 'family',
  },
  {
    key: 'wishlist',
    label: 'Wishlist',
    path: '/wishlist/list',
    group: 'family',
  },
];

// The first path segment decides which app is current: /transactions/add → transactions.
export const getCurrentApp = (pathname: string): AppLink | undefined => {
  const segment = pathname.split('/')[1] || '';
  return APP_LINKS.find((app) => app.path.split('/')[1] === segment);
};
