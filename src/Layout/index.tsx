import React, { PropsWithChildren, useContext } from 'react';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getUser } from '../shared/api/routes';
import GPhotosContext from '../shared/context/GPhotosContext';
import { parseUserApps, AppKey } from '../shared/hooks/useUserApps';
import { getItemFromStorage, setItemToStorage } from '../shared/utils/storage';
import TopBar from './TopBar';
import StatusStrip from './StatusStrip';

const APPS_STORAGE_KEY = 'user_apps';

const Layout = ({ children }: PropsWithChildren) => {
  const { handleUserLoggedOut } = useContext(GPhotosContext);

  const { data: userData } = useQuery({
    queryKey: ['user'],
    queryFn: () =>
      getUser().then((data) => {
        setItemToStorage(APPS_STORAGE_KEY, data.apps ?? '');
        return data;
      }),
  });

  const enabledApps: AppKey[] = userData
    ? parseUserApps(userData.apps)
    : parseUserApps(getItemFromStorage(APPS_STORAGE_KEY));

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar enabledApps={enabledApps} onLogout={handleUserLoggedOut} />
      <StatusStrip />
      <Box
        component="main"
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1200,
          mx: 'auto',
          boxSizing: 'border-box',
          px: { xs: 2, md: 3 },
          pt: { xs: 2.5, md: 4 },
          pb: 6,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
