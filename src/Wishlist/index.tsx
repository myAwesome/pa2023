import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import Tabs from '../shared/components/Tabs';

const Wishlist = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = React.useState(location.pathname);

  useEffect(() => {
    setActiveTab(location.pathname);
  }, [location.pathname]);

  return (
    <div>
      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          {
            label: 'list',
            mobile: { label: 'list' },
            path: '/wishlist/list',
          },
          {
            label: '+ add',
            mobile: { label: '+ add' },
            path: '/wishlist/add',
          },
        ]}
      />
      <Box sx={{ height: 24 }} />
      <Suspense fallback={<Box sx={{ color: 'text.secondary' }}>loading…</Box>}>
        <Outlet />
      </Suspense>
    </div>
  );
};

export default Wishlist;
