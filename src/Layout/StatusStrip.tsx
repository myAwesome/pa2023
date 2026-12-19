import React from 'react';
import dayjs from 'dayjs';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { tokens } from '../shared/config/theme';
import useStatusData from './useStatusData';

const label = { display: 'inline-block', width: '10ch', flex: 'none' };

const ago = (date: string) => {
  const days = dayjs().diff(dayjs(date), 'day');
  return days >= 14 ? `${Math.floor(days / 7)}w` : `${days}d`;
};

// Desktop: two lines ("▸ doing", "! overdue"). Phone: one row of pills you scroll sideways.
const StatusStrip = () => {
  const { tasks, overdue } = useStatusData();

  if (!tasks.length && !overdue.length) {
    return null;
  }

  return (
    <Box
      sx={{
        borderBottom: `1px dashed ${tokens.divider}`,
        backgroundColor: { xs: tokens.bar, md: 'transparent' },
        fontSize: 13,
      }}
    >
      <Box
        sx={{
          maxWidth: 1200,
          mx: 'auto',
          px: { xs: 2, md: 3 },
          py: 1,
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          gap: { xs: 1, md: 0 },
          lineHeight: { md: '22px' },
          overflowX: { xs: 'auto', md: 'visible' },
          whiteSpace: { xs: 'nowrap', md: 'normal' },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          '& .pill': {
            display: { xs: 'inline-flex', md: 'inline' },
            alignItems: 'center',
            gap: 0.75,
            flex: 'none',
            height: { xs: 30 },
            px: { xs: 1.25, md: 0 },
            border: { xs: `1px solid ${tokens.borderStrong}`, md: 0 },
          },
          '& .group-label': { display: { xs: 'none', md: 'inline-block' } },
          '& .sep': { display: { xs: 'none', md: 'inline' } },
        }}
      >
        {overdue.length > 0 && (
          <Box sx={{ display: { xs: 'contents', md: 'block' } }}>
            <Box
              component="span"
              className="group-label"
              sx={{ ...label, color: tokens.accent }}
            >
              ! overdue
            </Box>
            {overdue.map((lt, i) => (
              <React.Fragment key={lt.id}>
                {i > 0 && (
                  <Box
                    component="span"
                    className="sep"
                    sx={{ color: tokens.borderStrong, mx: 1 }}
                  >
                    ·
                  </Box>
                )}
                <Link
                  component={RouterLink}
                  to="/last-time"
                  underline="hover"
                  className="pill"
                  sx={{
                    color: tokens.accent,
                    borderColor: { xs: `${tokens.accent} !important` },
                  }}
                >
                  <Box component="span" sx={{ display: { md: 'none' } }}>
                    !
                  </Box>
                  {lt.body}{' '}
                  <Box component="span" sx={{ color: tokens.textDim }}>
                    ({ago(lt.date)})
                  </Box>
                </Link>
              </React.Fragment>
            ))}
          </Box>
        )}
        {tasks.length > 0 && (
          <Box sx={{ display: { xs: 'contents', md: 'block' } }}>
            <Box
              component="span"
              className="group-label"
              sx={{ ...label, color: tokens.textDim }}
            >
              ▸ doing
            </Box>
            {tasks.map((task, i) => (
              <React.Fragment key={task.id}>
                {i > 0 && (
                  <Box
                    component="span"
                    className="sep"
                    sx={{ color: tokens.borderStrong, mx: 1 }}
                  >
                    ·
                  </Box>
                )}
                <Link
                  component={RouterLink}
                  to={`/projects/${task.project_id}`}
                  underline="hover"
                  className="pill"
                  sx={{ color: tokens.text }}
                >
                  <Box
                    component="span"
                    sx={{ display: { md: 'none' }, color: tokens.textDim }}
                  >
                    ▸
                  </Box>
                  {task.body}
                </Link>
              </React.Fragment>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default StatusStrip;
