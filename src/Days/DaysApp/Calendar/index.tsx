import React from 'react';
import dayjs from 'dayjs';
import { Box } from '@mui/material';
import { tokens } from '../../../shared/config/theme';
import { getCalendar } from '../../../shared/utils/calendar';
import { LabelType, PostType } from '../../../shared/types';

type Props = {
  year: string;
  month: string;
  posts: PostType[];
  labels: LabelType[];
};

const DAY_NAMES = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];

const thisYear = new Date().getFullYear();
const thisMonth = new Date().getMonth() + 1;

const Calendar = ({ year, month, posts, labels }: Props) => {
  const [data, setData] = React.useState<
    {
      labels?: (LabelType | undefined)[];
      isEmpty: boolean;
      date?: number | string;
    }[][]
  >([]);

  React.useEffect(() => {
    const calendar = getCalendar(month || thisMonth, year || thisYear);
    const dataToSet = calendar.map((week) => {
      return week.map((d) => {
        let post = posts.find(
          (post) => dayjs(post?.date).format('D') === d?.date?.toString(),
        );
        if (post) {
          post = { ...post, date: dayjs(post?.date).format('DD-MM-YY') };
        }
        return {
          ...d,
          ...post,
          labels: post?.labels?.map((lId) => labels.find((l) => l.id === lId)),
          isEmpty: !post,
        };
      });
    });
    setData(dataToSet);
  }, [year, month, posts]);

  const today = dayjs();
  const shownYear = Number(year || thisYear);
  const shownMonth = Number(month || thisMonth);

  return (
    <Box>
      <Box sx={{ mb: 1, fontSize: 13, color: tokens.textDim }}>
        {shownYear}-{String(shownMonth).padStart(2, '0')}
      </Box>
      <Box
        role="grid"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: '2px',
        }}
      >
        {DAY_NAMES.map((d) => (
          <Box
            key={d}
            role="columnheader"
            sx={{
              fontSize: 12,
              color: tokens.textDim,
              textAlign: 'center',
              py: 0.5,
            }}
          >
            {d}
          </Box>
        ))}
        {data.flat().map((cell, i) => {
          const day = cell.date
            ? Number(String(cell.date).split('-')[0])
            : null;
          const isToday =
            !!day &&
            today.year() === shownYear &&
            today.month() + 1 === shownMonth &&
            today.date() === day;
          return (
            <Box
              key={i}
              role="gridcell"
              onClick={() => {
                if (!cell.isEmpty && 'id' in cell) {
                  window.location.hash = `#${(cell as { id?: number }).id}`;
                }
              }}
              sx={{
                minHeight: { xs: 44, md: 64 },
                p: 0.5,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                backgroundColor: !day
                  ? 'transparent'
                  : cell.isEmpty
                    ? tokens.bg
                    : tokens.bgRaised,
                border: day
                  ? `1px solid ${isToday ? tokens.accent : tokens.divider}`
                  : 'none',
                cursor: cell.isEmpty ? 'default' : 'pointer',
                '&:hover': cell.isEmpty ? {} : { borderColor: tokens.accent },
              }}
            >
              <Box
                sx={{
                  fontSize: 12,
                  textAlign: 'right',
                  color: cell.isEmpty ? tokens.textDim : tokens.text,
                }}
              >
                {day || ''}
              </Box>
              {!cell.isEmpty && cell.labels?.length ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '2px' }}>
                  {cell.labels.map((l) =>
                    l ? (
                      <Box
                        key={l.id}
                        title={l.name}
                        sx={{
                          width: 8,
                          height: 8,
                          backgroundColor: l.color_active || l.color,
                        }}
                      />
                    ) : null,
                  )}
                </Box>
              ) : null}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default Calendar;
