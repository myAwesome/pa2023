import React, { ReactNode } from 'react';
import { Box } from '@mui/material';
import { tokens } from '../../config/theme';

type Props = {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
};

// "title  meta ............ [ action ]" — the first line of every app page.
const PageHeader = ({ title, meta, actions }: Props) => (
  <Box
    component="header"
    sx={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '8px 16px',
      mb: 3,
      minHeight: 36,
    }}
  >
    <Box
      component="h1"
      sx={{ m: 0, fontSize: { xs: 17, md: 19 }, fontWeight: 600, minWidth: 0 }}
    >
      {title}
    </Box>
    {meta ? (
      <Box component="span" sx={{ fontSize: 13, color: tokens.textDim }}>
        {meta}
      </Box>
    ) : null}
    {actions ? (
      <Box
        sx={{
          ml: 'auto',
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        {actions}
      </Box>
    ) : null}
  </Box>
);

export default PageHeader;
