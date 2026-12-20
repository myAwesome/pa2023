import React from 'react';
import { Box, Button, Collapse } from '@mui/material';
import Grid from '@mui/material/Grid';
import { textActionSx } from '../../../shared/config/theme';
import { useQuery } from '@tanstack/react-query';
import EditableTable from '../../../shared/components/EditableTable';
import {
  deletePeriod,
  geocodeLocation,
  getPeriods,
  postPeriod,
  putPeriod,
} from '../../../shared/api/routes';
import { useCreateMutation } from '../../../shared/hooks/useCreateMutation';
import { PeriodType } from '../../../shared/types';
import { ColumnType } from '../../../shared/types/table';
import { dateToMySQLFormat } from '../../../shared/utils/mappers';

const getFirstWord = (value: string) => {
  const [firstWord] = value.trim().split(/\s+/);
  return firstWord || value.trim();
};

const periodColumns: ColumnType[] = [
  { name: 'name', label: 'name', type: 'string' },
  {
    name: 'start',
    label: 'start',
    type: 'date',
    render: (row) => row.start.slice(0, 10),
  },
  {
    name: 'end',
    label: 'end',
    type: 'nullable-date',
    render: (row) => (row.end ? row.end.slice(0, 10) : ''),
  },
  {
    name: 'is_location',
    label: 'location',
    type: 'boolean',
    render: (row) => (row.is_location ? 'yes' : '–'),
  },
  {
    name: 'location_details',
    label: 'lat,lon',
    type: 'string',
    render: (row) => row.location_details || '',
  },
];

const PeriodSettings = () => {
  const [isAdd, setIsAdd] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isPopulating, setIsPopulating] = React.useState(false);
  const periodsData = useQuery({
    queryKey: ['periods'],
    queryFn: getPeriods,
    initialData: [],
  });
  const createMutation = useCreateMutation(
    (vals: PeriodType) => postPeriod(vals),
    ['periods'],
    (old: PeriodType[], val: PeriodType) => [...old, val],
    () => setIsAdd(false),
  );

  const handlePeriodAdd = (values: PeriodType) => {
    const data = {
      end: values.isendInProgress ? null : dateToMySQLFormat(values.end),
      start: dateToMySQLFormat(values.start),
      name: values.name,
      is_location: !!values.is_location,
      location_details: values.location_details || null,
    };
    createMutation.mutate(data);
  };

  const handlePopulateLocationDetails = async () => {
    const periods = (periodsData.data || []) as PeriodType[];
    const targets = periods.filter(
      (period) => period.is_location && !period.location_details,
    );
    if (!targets.length) {
      return;
    }
    setIsPopulating(true);
    try {
      for (const period of targets) {
        const geocodeQuery = getFirstWord(period.name);
        const geocode = await geocodeLocation(geocodeQuery);
        if (geocode?.latitude == null || geocode?.longitude == null) {
          continue;
        }
        await putPeriod(period.id, {
          name: period.name,
          start: dateToMySQLFormat(period.start),
          end: period.end ? dateToMySQLFormat(period.end) : null,
          is_location: !!period.is_location,
          location_details: `${Number(geocode.latitude).toFixed(5)},${Number(
            geocode.longitude,
          ).toFixed(5)}`,
        });
      }
    } finally {
      setIsPopulating(false);
      periodsData.refetch();
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
          <Button
            sx={textActionSx}
            disabled={isAdd}
            onClick={() => setIsAdd(true)}
          >
            + add
          </Button>
          <Button
            sx={textActionSx}
            onClick={handlePopulateLocationDetails}
            disabled={isPopulating}
            title="Populate lat/lon for location periods"
          >
            {isPopulating ? 'syncing…' : 'sync lat/lon'}
          </Button>
          <Button
            sx={{ ...textActionSx, ml: 'auto' }}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? '[-] collapse' : '[+] show all'}
          </Button>
        </Box>
        {isAdd ? (
          <Box sx={{ mb: 2 }}>
            <EditableTable
              items={[]}
              columns={periodColumns}
              isAdd
              cancelAdd={() => setIsAdd(false)}
              onAddSubmit={(p) => handlePeriodAdd(p as PeriodType)}
              editMutationFn={putPeriod}
              invalidateQueries={['periods']}
              getNewItemFn={(v: any) => v}
              deleteMutationFn={deletePeriod}
            />
          </Box>
        ) : null}
        <Collapse in={isOpen} collapsedSize={210}>
          <EditableTable
            items={periodsData.data}
            columns={periodColumns}
            editMutationFn={({ id, ...data }: PeriodType) => {
              const values = {
                end: data.isendInProgress ? null : dateToMySQLFormat(data.end),
                start: dateToMySQLFormat(data.start),
                name: data.name,
                is_location: !!data.is_location,
                location_details: data.location_details || null,
              };
              return putPeriod(id, values);
            }}
            invalidateQueries={['periods']}
            getNewItemFn={(v: any) => v}
            deleteMutationFn={deletePeriod}
          />
        </Collapse>
      </Grid>
    </Grid>
  );
};

export default PeriodSettings;
