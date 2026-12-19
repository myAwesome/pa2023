import React, { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, ButtonBase } from '@mui/material';
import { tokens } from '../../config/theme';

type Props = {
  primary: ReactNode;
  secondary?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  to?: string;
  onClick?: () => void;
  dim?: boolean;
};

// A divided list row: "› primary  secondary ........ meta  edit delete".
const ListRow = ({
  primary,
  secondary,
  meta,
  actions,
  to,
  onClick,
  dim,
}: Props) => {
  const body = (
    <>
      <Box
        component="span"
        className="row-primary"
        sx={{ color: dim ? tokens.textDim : tokens.text, minWidth: 0 }}
      >
        <Box component="span" sx={{ color: tokens.textDim, mr: 1 }}>
          ›
        </Box>
        {primary}
      </Box>
      {secondary ? (
        <Box
          component="span"
          sx={{
            fontSize: 13,
            color: tokens.textDim,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: { sm: 'nowrap' },
            display: { xs: 'block', sm: 'inline' },
            pl: { xs: 2.25, sm: 0 },
          }}
        >
          {secondary}
        </Box>
      ) : null}
      {meta ? (
        <Box
          component="span"
          sx={{ ml: 'auto', fontSize: 13, color: tokens.textDim, flex: 'none' }}
        >
          {meta}
        </Box>
      ) : null}
    </>
  );
  const bodySx = {
    font: 'inherit',
    color: 'inherit',
    textDecoration: 'none',
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    py: 1,
    display: 'flex',
    flexWrap: { xs: 'wrap', sm: 'nowrap' },
    alignItems: 'baseline',
    justifyContent: 'flex-start',
    columnGap: 2,
    textAlign: 'left',
    '&:hover .row-primary, &:focus-visible .row-primary': {
      color: tokens.accent,
    },
  } as const;

  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        borderBottom: `1px solid ${tokens.divider}`,
      }}
    >
      {to ? (
        <ButtonBase component={RouterLink} to={to} sx={bodySx}>
          {body}
        </ButtonBase>
      ) : onClick ? (
        <ButtonBase onClick={onClick} sx={bodySx}>
          {body}
        </ButtonBase>
      ) : (
        <Box sx={bodySx}>{body}</Box>
      )}
      {actions ? (
        <Box sx={{ display: 'flex', flex: 'none', gap: 0.5 }}>{actions}</Box>
      ) : null}
    </Box>
  );
};

export const RowList = ({ children }: { children: ReactNode }) => (
  <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
    {children}
  </Box>
);

export default ListRow;
