import React, { PropsWithChildren } from 'react';
import { Box } from '@mui/material';
import Panel from '../shared/components/Panel';
import { tokens } from '../shared/config/theme';

type Props = PropsWithChildren<{ title: string }>;

// Shared frame for the sign-in, sign-up and password pages.
const AuthCard = ({ title, children }: Props) => (
  <Box
    component="main"
    sx={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: { xs: 'flex-start', sm: 'center' },
      px: 2,
      pt: { xs: 8, sm: 0 },
      pb: 6,
    }}
  >
    <Box sx={{ width: '100%', maxWidth: 400 }}>
      <Box sx={{ mb: 4, fontSize: 20, fontWeight: 600 }}>
        pa
        <Box component="span" sx={{ color: tokens.accent }}>
          /
        </Box>
        <Box
          component="span"
          sx={{
            ml: 1.5,
            fontSize: 13,
            fontWeight: 400,
            color: tokens.textDim,
          }}
        >
          personal assistant
        </Box>
      </Box>
      <Panel
        title={title}
        sx={{
          px: { xs: 2, sm: 3 },
          pt: 3.5,
          pb: 3,
          '& form': { display: 'flex', flexDirection: 'column', gap: 0.5 },
          '& .MuiButton-containedPrimary': { mt: 2.5, mb: 1.5, py: 1 },
          '& .MuiLink-root': { fontSize: 13 },
        }}
      >
        {children}
      </Panel>
    </Box>
  </Box>
);

export default AuthCard;
