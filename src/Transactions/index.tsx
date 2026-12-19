import React, { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import Tabs from '../shared/components/Tabs';

function Transactions() {
  const location = useLocation();
  const [activeTab, setActiveTab] = React.useState(location.pathname);

  return (
    <div>
      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          {
            label: 'list',
            mobile: { label: 'list' },
            path: '/transactions/list',
          },
          {
            label: 'add',
            mobile: { label: 'add' },
            path: '/transactions/add',
            hideOnMobile: true,
          },
          {
            label: 'categories',
            mobile: { label: 'categories' },
            path: '/transactions/categories',
          },
          {
            label: 'stats',
            mobile: { label: 'stats' },
            path: '/transactions/statistics',
          },
        ]}
      />
      <Box sx={{ height: 24 }} />
      <Suspense fallback={<Box sx={{ color: 'text.secondary' }}>loading…</Box>}>
        <Outlet />
      </Suspense>
    </div>
  );
}

export default Transactions;
