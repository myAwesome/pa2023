import React from 'react';
import dayjs from 'dayjs';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
  getCountdowns,
  getPostDays,
  getPostsHistoryByDate,
} from '../../shared/api/routes';
import { PostType } from '../../shared/types';
import { tokens } from '../../shared/config/theme';
import { getUpcomingCountdowns } from '../../shared/utils/countdown';
import Panel from '../../shared/components/Panel';

type Layout = 'column' | 'row';

// Usually one entry a day, so a day is simply written or not.
const EMPTY_DAY = '#1F2328';

const plainText = (markdown: string) =>
  markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[#*_>`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const Activity = ({ layout }: { layout: Layout }) => {
  const weeks = layout === 'column' ? 16 : 10;
  const cell = layout === 'column' ? 11 : 8;
  const start = dayjs()
    .startOf('day')
    .subtract((dayjs().day() + 6) % 7, 'day') // back to Monday
    .subtract(weeks - 1, 'week');
  const from = start.format('YYYY-MM-DD');
  const { data } = useQuery({
    queryKey: ['post_days', from],
    queryFn: () => getPostDays(from),
  });

  const counts = new Map((data || []).map((row) => [row.d, row.count]));
  const today = dayjs().startOf('day');
  const days = Array.from({ length: weeks * 7 }, (_, i) => start.add(i, 'day'));
  const pastDays = days.filter((day) => !day.isAfter(today)).length;
  const written = (data || []).filter((row) => row.count > 0).length;

  let streak = 0;
  let cursor = counts.get(today.format('YYYY-MM-DD'))
    ? today
    : today.subtract(1, 'day');
  while (counts.get(cursor.format('YYYY-MM-DD'))) {
    streak += 1;
    cursor = cursor.subtract(1, 'day');
  }

  return (
    <Panel title={`activity · ${weeks}w`}>
      <Box
        role="img"
        aria-label={`${written} of ${pastDays} days written in the last ${weeks} weeks`}
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridTemplateRows: `repeat(7, ${cell}px)`,
          gridAutoColumns: `${cell}px`,
          gap: layout === 'column' ? '3px' : '2px',
        }}
      >
        {days.map((day) => {
          const key = day.format('YYYY-MM-DD');
          const isFuture = day.isAfter(today);
          return (
            <Box
              key={key}
              title={isFuture ? undefined : `${key}: ${counts.get(key) || 0}`}
              sx={{
                backgroundColor: isFuture
                  ? 'transparent'
                  : counts.get(key)
                    ? tokens.accent
                    : EMPTY_DAY,
              }}
            />
          );
        })}
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px 16px',
          fontSize: 12,
          color: tokens.textDim,
        }}
      >
        {layout === 'column' && (
          <span>
            {written}/{pastDays} days
          </span>
        )}
        <span>
          streak{' '}
          <Box component="span" sx={{ color: tokens.accent }}>
            {streak}d
          </Box>
        </span>
      </Box>
    </Panel>
  );
};

const Countdowns = () => {
  const { data } = useQuery({
    queryKey: ['countdown'],
    queryFn: getCountdowns,
  });
  const upcoming = getUpcomingCountdowns(data).slice(0, 3);

  return (
    <Panel title="countdown">
      {upcoming.length ? (
        upcoming.map((c, i) => (
          <Box key={c.id} sx={{ display: 'flex', gap: 1.5 }}>
            <Box
              component="span"
              sx={{
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {c.name}
            </Box>
            <Box
              component="span"
              sx={{ color: i === 0 ? tokens.accent : tokens.textSoft }}
            >
              {c.daysLeft}d
            </Box>
          </Box>
        ))
      ) : (
        <Box component="span" sx={{ color: tokens.textDim }}>
          nothing planned
        </Box>
      )}
      <Link
        component={RouterLink}
        to="/countdown"
        underline="hover"
        sx={{ fontSize: 12, color: tokens.accent }}
      >
        → all countdowns
      </Link>
    </Panel>
  );
};

const ThisDay = () => {
  const md = dayjs().format('MM-DD');
  const { data } = useQuery({
    queryKey: ['history_posts', md],
    queryFn: () => getPostsHistoryByDate(md),
  });
  const thisYear = dayjs().year();
  const posts: PostType[] = Array.isArray(data) ? data : [];
  const past = posts
    .filter((p) => dayjs(p.date).year() < thisYear)
    .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())[0];

  if (!past) {
    return null;
  }
  const text = plainText(past.body);

  return (
    <Panel title={`this day · ${dayjs(past.date).year()}`}>
      <Box component="p" sx={{ m: 0, lineHeight: 1.6, color: tokens.textSoft }}>
        {text.length > 480 ? `${text.slice(0, 480)}…` : text}
      </Box>
      <Link
        component={RouterLink}
        to="/days/history"
        underline="hover"
        sx={{ fontSize: 12, color: tokens.accent }}
      >
        → open
      </Link>
    </Panel>
  );
};

// Desktop: a column next to the feed. Phone: a row of cards you scroll sideways.
const HomeSidebar = ({ layout }: { layout: Layout }) => (
  <Box
    sx={
      layout === 'column'
        ? { display: 'flex', flexDirection: 'column', gap: 3.5, pt: 1.25 }
        : {
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
            overflowX: 'auto',
            mx: -2,
            px: 2,
            pt: 1.5,
            pb: 0.5,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            '& > section': { flex: 'none', width: 190 },
            '& > section:first-of-type': { width: 160 },
          }
    }
  >
    <Activity layout={layout} />
    <Countdowns />
    {layout === 'column' ? <ThisDay /> : null}
  </Box>
);

export default HomeSidebar;
