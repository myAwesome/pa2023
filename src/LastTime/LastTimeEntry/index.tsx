import React from 'react';
import { Box, ButtonBase } from '@mui/material';
import dayjs from 'dayjs';
import { LastTimeItemType } from '../../shared/types';
import { tokens } from '../../shared/config/theme';
import { shortAge } from '../../shared/utils/time';

type Props = {
  handleItemClicked: (item: LastTimeItemType) => void;
  item: LastTimeItemType;
  handleListItemClick: (
    e: React.MouseEvent<HTMLElement>,
    item: LastTimeItemType,
  ) => void;
};

// One row: [✓] body ........ 6d / 7d
const LastTimeEntry = ({
  handleItemClicked,
  handleListItemClick,
  item,
}: Props) => {
  const date = dayjs(item.date).utc(true).local();
  const every = Number(item.remind_after_days) || 0;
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
        aria-label={`Mark "${item.body}" as done`}
        title="mark done"
        sx={{
          font: 'inherit',
          flex: 'none',
          width: 44,
          height: 44,
          color: item.expired ? tokens.accent : tokens.textDim,
          '&:hover': { color: tokens.green },
        }}
      >
        {item.expired ? '[!]' : '[✓]'}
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
          gap: 2,
          textAlign: 'left',
          '&:hover .lt-body': { color: tokens.accent },
        }}
      >
        <Box
          component="span"
          className="lt-body"
          sx={{ color: item.expired ? tokens.text : tokens.textSoft }}
        >
          {item.body}
        </Box>
        <Box
          component="span"
          title={date.format('HH:mm DD/MM/YYYY')}
          sx={{
            flex: 'none',
            fontSize: 13,
            color: item.expired ? tokens.accent : tokens.textDim,
          }}
        >
          {shortAge(item.date, true)}
          {every ? (
            <Box component="span" sx={{ color: tokens.textDim }}>
              {' '}
              / {every}d
            </Box>
          ) : null}
        </Box>
      </ButtonBase>
    </Box>
  );
};

export default LastTimeEntry;
