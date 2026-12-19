import React from 'react';
import { Box, ButtonBase } from '@mui/material';
import dayjs from 'dayjs';
import { WatchItemType } from '../../shared/types';
import { tokens } from '../../shared/config/theme';
import { shortAge } from '../../shared/utils/time';

type Props = {
  handleItemClicked: (item: WatchItemType) => void;
  item: WatchItemType;
  handleListItemClick: (
    e: React.MouseEvent<HTMLElement>,
    item: WatchItemType,
  ) => void;
};

// Rating is stored out of 10; shown as five stars with a half.
const stars = (rating: number) => {
  const halves = Math.round(Math.max(0, Math.min(rating, 10)));
  const full = Math.floor(halves / 2);
  const half = halves % 2;
  return {
    filled: '★'.repeat(full) + (half ? '½' : ''),
    empty: '☆'.repeat(5 - full - half),
  };
};

const WatchEntry = ({
  handleItemClicked,
  handleListItemClick,
  item,
}: Props) => {
  const { filled, empty } = stars(item.rating);
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        borderBottom: `1px solid ${tokens.divider}`,
      }}
    >
      <ButtonBase
        onClick={(e) => handleListItemClick(e, item)}
        aria-label={`Mark "${item.name}" as seen`}
        title="mark seen"
        sx={{
          font: 'inherit',
          flex: 'none',
          width: 44,
          height: 44,
          color: item.is_seen ? tokens.textDim : tokens.cyan,
          '&:hover': { color: tokens.green },
        }}
      >
        {item.is_seen ? '[✓]' : '[ ]'}
      </ButtonBase>
      <ButtonBase
        onClick={() => handleItemClicked(item)}
        sx={{
          font: 'inherit',
          flex: 1,
          minWidth: 0,
          minHeight: 44,
          py: 1,
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          textAlign: 'left',
          '&:hover .watch-name': { color: tokens.accent },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box className="watch-name">{item.name}</Box>
          <Box sx={{ fontSize: 12, color: tokens.textDim }}>
            {item.type}
            {item.last_seen ? (
              <span
                title={dayjs(item.last_seen)
                  .utc(true)
                  .local()
                  .format('HH:mm DD/MM/YYYY')}
              >
                {' '}
                · {shortAge(item.last_seen, true)} ago
              </span>
            ) : null}
          </Box>
        </Box>
        <Box
          component="span"
          aria-label={`${item.rating} out of 10`}
          sx={{ flex: 'none', fontSize: 14, letterSpacing: 1 }}
        >
          <Box component="span" sx={{ color: tokens.accent }}>
            {filled}
          </Box>
          <Box component="span" sx={{ color: tokens.textDim, opacity: 0.6 }}>
            {empty}
          </Box>
        </Box>
      </ButtonBase>
    </Box>
  );
};

export default WatchEntry;
