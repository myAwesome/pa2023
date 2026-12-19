import { MenuItem, Stack, TextField } from '@mui/material';
import Grid from '@mui/material/Grid';
import { useQuery } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import Chip from '@mui/material/Chip';
import dayjs from 'dayjs';
import {
  getLabels,
  getPeriods,
  getYearLabels,
  getYears,
} from '../../shared/api/routes';
import {
  LabelsPerMonthType,
  LabelType,
  PeriodType,
  YearLabelsType,
} from '../../shared/types';
import PostLabel from '../PostLabel';
import Month from './Month';
import { tokens } from '../../shared/config/theme';

const colors = [
  'rgba(255, 99, 71, 0.5)',
  'rgba(139, 0, 139, 0.5)',
  'rgba(0, 206, 209, 0.5)',
  'rgba(255, 69, 0, 0.5)',
  'rgba(0, 255, 0, 0.5)',
  'rgba(255, 0, 255, 0.5)',
  'rgba(0, 0, 255, 0.5)',
  'rgba(0, 128, 0, 0.5)',
  'rgba(255, 215, 0, 0.5)',
  'rgba(255,177,122,0.5)',
  'rgba(255, 105, 180, 0.5)',
  'rgba(30, 144, 255, 0.5)',
  'rgba(255, 165, 0, 0.5)',
  'rgba(50, 205, 50, 0.5)',
  'rgba(255, 192, 203, 0.5)',
  'rgba(154, 205, 50, 0.5)',
  'rgba(255, 20, 147, 0.5)',
  'rgba(255, 140, 0, 0.5)',
  'rgba(138, 43, 226, 0.5)',
  'rgba(255, 255, 0, 0.5)',
];

const DaysCalendar = () => {
  const [selectedYear, setSelectedYear] = React.useState(
    new Date().getFullYear(),
  );
  const [selectedLabel, setSelectedLabel] = useState<LabelType | null>(null);
  const [selectedPeriods, setSelectedPeriods] = useState<number[]>([]);
  const [hoveredPeriod, setHoveredPeriod] = useState(-1);
  const periodsData = useQuery({
    queryKey: ['periods'],
    queryFn: getPeriods,
  });
  const labelsData = useQuery({
    queryKey: ['labels'],
    queryFn: getLabels,
  });
  const yearsData = useQuery({
    queryKey: ['years'],
    queryFn: getYears,
  });
  const yearLabelsData = useQuery({
    queryKey: ['year_labels', selectedYear],
    queryFn: () => getYearLabels(selectedYear),
  });
  const labelsByMonth = useMemo(() => {
    if (yearLabelsData.data) {
      const perMonth: LabelsPerMonthType = {};
      yearLabelsData.data.forEach((post: YearLabelsType) => {
        const cell = perMonth[Number(post.m) as keyof LabelsPerMonthType];
        if (Array.isArray(cell)) {
          cell.push(post);
        } else {
          perMonth[Number(post.m) as keyof LabelsPerMonthType] = [post];
        }
      });
      return perMonth;
    }
    return {};
  }, [yearLabelsData.data]);

  const relevantPeriods: (PeriodType & { color: string })[] = useMemo(() => {
    const res = (periodsData?.data || [])
      .filter(
        (p: PeriodType) =>
          (dayjs(p.start).year() <= selectedYear &&
            dayjs(p.end).year() >= selectedYear) ||
          p.isendInProgress,
      )
      .map((p: PeriodType, i: number) => ({
        ...p,
        color: colors[i % colors.length],
      }));
    setSelectedPeriods(res.map((p: PeriodType) => p.id));
    return res;
  }, [periodsData?.data, selectedYear]);

  return (
    <Stack direction="column" gap={3}>
      <Grid container gap={2} alignItems="flex-end">
        <Grid>
          <TextField
            select
            label="year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            sx={{ minWidth: 100 }}
          >
            {Object.keys(yearsData.data || {}).map((y) => (
              <MenuItem key={y} value={y}>
                {y}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, pb: 0.5 }}>
          {(labelsData.data || []).map((l: LabelType) => (
            <PostLabel
              key={l.id}
              label={l}
              isActive={selectedLabel?.id === l.id}
              onClick={() =>
                setSelectedLabel((prev) => (prev?.id === l.id ? null : l))
              }
            />
          ))}
        </Grid>
      </Grid>
      <Stack gap={1} direction="row" flexWrap="wrap">
        <Chip
          key="all"
          label={selectedPeriods.length ? '[x] clear' : 'show all'}
          variant="outlined"
          onClick={() =>
            setSelectedPeriods((prev) =>
              prev.length ? [] : relevantPeriods.map((p: PeriodType) => p.id),
            )
          }
        />
        {relevantPeriods.map((p) => (
          <Chip
            key={p.id}
            label={p.name}
            variant="outlined"
            sx={{
              color: selectedPeriods.includes(p.id)
                ? tokens.text
                : tokens.textDim,
              backgroundColor: selectedPeriods.includes(p.id) ? p.color : '',
              '&:hover': {
                backgroundColor: selectedPeriods.includes(p.id)
                  ? p.color.replace(', 0.5)', ', 0.8)')
                  : '',
              },
            }}
            onMouseEnter={() => setHoveredPeriod(p.id)}
            onMouseLeave={() => setHoveredPeriod(-1)}
            onClick={() =>
              setSelectedPeriods((prev) =>
                prev.includes(p.id)
                  ? prev.filter((f) => f !== p.id)
                  : [...prev, p.id],
              )
            }
          />
        ))}
      </Stack>
      <Grid container rowGap={3} columnGap={3}>
        {[
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ].map((m, i) => (
          <Grid key={m}>
            <Month
              monthName={m}
              monthIndex={i + 1}
              year={selectedYear}
              posts={labelsByMonth[(i + 1) as keyof LabelsPerMonthType]}
              selectedLabel={selectedLabel}
              periods={relevantPeriods.filter((p) =>
                selectedPeriods.includes(p.id),
              )}
              hoveredPeriod={hoveredPeriod}
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

export default DaysCalendar;
