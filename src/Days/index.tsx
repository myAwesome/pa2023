import React from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Tabs from '../shared/components/Tabs';
import PostCreate from './PostList/PostCreate';
import HomeSidebar from './HomeSidebar';

const TABS = [
  { label: 'latest', path: '/days' },
  { label: 'this-day', path: '/days/history' },
  { label: 'all', path: '/days/app' },
  { label: 'calendar', path: '/days/calendar' },
  { label: 'search', path: '/days/search' },
  { label: 'settings', path: '/days/settings' },
].map((tab) => ({ ...tab, mobile: { label: tab.label } }));

const Days = () => {
  const { pathname } = useLocation();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const path = pathname.replace(/\/$/, '');
  const isHome = path === '/days';

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 4,
        alignItems: 'flex-start',
      }}
    >
      <Box
        sx={{
          flex: '999 1 560px',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 2.5, md: 3.5 },
        }}
      >
        <Tabs value={path} onChange={() => {}} tabs={TABS} />
        {isHome && <PostCreate />}
        {isHome && !isDesktop && <HomeSidebar layout="row" />}
        <Box>
          <Outlet />
        </Box>
      </Box>
      {isHome && isDesktop && (
        <Box
          component="aside"
          sx={{ flex: '1 1 280px', minWidth: 0, maxWidth: 340 }}
        >
          <HomeSidebar layout="column" />
        </Box>
      )}
    </Box>
  );
};

export default Days;
