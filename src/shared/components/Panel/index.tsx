import React, { PropsWithChildren } from 'react';
import { Box, SxProps, Theme } from '@mui/material';
import { panelTitleSx, tokens } from '../../config/theme';

type Props = PropsWithChildren<{
  title: string;
  sx?: SxProps<Theme>;
}>;

// A box with its title set into the top border: ┤ title ├
const Panel = ({ title, sx, children }: Props) => (
  <Box
    component="section"
    sx={[
      {
        position: 'relative',
        border: `1px solid ${tokens.borderStrong}`,
        px: 2,
        pt: 2.75,
        pb: 1.75,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
        fontSize: 13,
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Box component="h2" sx={panelTitleSx}>
      {title}
    </Box>
    {children}
  </Box>
);

export default Panel;
