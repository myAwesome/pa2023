import React from 'react';
import { Box, Button } from '@mui/material';
import { panelTitleSx, textActionSx, tokens } from '../../config/theme';

type Props = {
  onReload: () => void;
  onLater: () => void;
};

// "┤ update ├ a new version is ready  later [ reload ]" — bottom right on
// desktop, a full-width bar above the bottom edge on phones.
const UpdateToast = ({ onReload, onLater }: Props) => {
  const [isReloading, setReloading] = React.useState(false);
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        position: 'fixed',
        zIndex: 10000,
        right: { xs: 12, sm: 24 },
        left: { xs: 12, sm: 'auto' },
        bottom: {
          xs: 'calc(12px + env(safe-area-inset-bottom))',
          sm: 24,
        },
        width: { sm: 320 },
        backgroundColor: tokens.bar,
        border: `1px solid ${tokens.accent}`,
        px: 2,
        pt: 2.25,
        pb: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        fontSize: 13,
      }}
    >
      <Box
        component="h2"
        sx={{
          ...panelTitleSx,
          backgroundColor: tokens.bar,
          color: tokens.accent,
        }}
      >
        update
      </Box>
      <Box sx={{ color: tokens.text, lineHeight: 1.5 }}>
        a new version of the app is ready.
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Button sx={textActionSx} onClick={onLater} disabled={isReloading}>
          later
        </Button>
        <Button
          variant="contained"
          autoFocus
          disabled={isReloading}
          onClick={() => {
            setReloading(true);
            onReload();
          }}
        >
          {isReloading ? 'reloading…' : 'reload'}
        </Button>
      </Box>
    </Box>
  );
};

export default UpdateToast;
