import React from 'react';
import { Box, MenuItem, TextField } from '@mui/material';
import Grid from '@mui/material/Grid';
import { useQuery } from '@tanstack/react-query';
import PostShow from '../PostShow';
import { getLabels, getMonth, getYears } from '../../shared/api/routes';
import { PostMonth, PostMonthsByYear, PostType } from '../../shared/types';
import Calendar from './Calendar';

const DaysApp = () => {
  const [selectedMonth, setSelectedMonth] = React.useState('');
  const [selectedYear, setSelectedYear] = React.useState('');
  const labelsData = useQuery({
    queryKey: ['labels'],
    queryFn: getLabels,
  });
  const yearsData = useQuery({
    queryKey: ['years'],
    queryFn: getYears,
  });
  const monthData = useQuery({
    queryKey: ['selected_month', selectedMonth],
    queryFn: () => getMonth(selectedMonth),
    enabled: !!selectedMonth,
  });

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedYear(e.target.value);
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  return (
    <Grid container spacing={3}>
      <Grid
        container
        direction="column"
        size={{
          xs: 12,
          md: 5,
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
          <TextField
            select
            label="year"
            value={selectedYear}
            onChange={handleYearChange}
            sx={{ flex: '0 1 120px' }}
          >
            {Object.keys(yearsData.data || {}).map((y) => (
              <MenuItem key={y} value={y}>
                {y}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="month"
            disabled={!selectedYear}
            value={selectedMonth}
            onChange={handleMonthChange}
            sx={{ flex: '1 1 160px', maxWidth: 240 }}
          >
            {selectedYear &&
              (yearsData.data as PostMonthsByYear)[selectedYear].map(
                (m: PostMonth) => (
                  <MenuItem key={m.ym} value={m.ym}>
                    {m.m} · {m.count}
                  </MenuItem>
                ),
              )}
          </TextField>
        </Box>
        <Grid container direction="column">
          {(monthData.data || []).map((p: PostType) => (
            <Grid
              key={p.id}
              sx={{
                marginTop: (theme) => theme.spacing(3),
                position: 'relative',
              }}
            >
              <span
                id={p.id.toString()}
                style={{ position: 'absolute', top: -100 }}
              />
              <PostShow
                post={{ ...p, labels: p.labels || [] }}
                labels={labelsData.data || []}
                invalidateQueries={['selected_month', selectedMonth]}
              />
            </Grid>
          ))}
        </Grid>
      </Grid>
      <Grid
        size={{
          xs: 12,
          md: 7,
        }}
      >
        <Calendar
          year={selectedYear}
          month={selectedMonth?.slice(3)}
          posts={monthData.data || []}
          labels={labelsData.data || []}
        />
      </Grid>
    </Grid>
  );
};

export default DaysApp;
