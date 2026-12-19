import React, { ChangeEvent, useCallback } from 'react';
import { Box, TextField, Button } from '@mui/material';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { CountdownType } from '../shared/types';

dayjs.extend(utc);

type Props = {
  handleSubmit: (
    vals: Omit<CountdownType, 'id' | 'created_at' | 'user_id' | 'is_done'>,
  ) => void;
  initialValues: CountdownType | null;
  handleCancel: () => void;
};

const AddCountdown = ({ handleSubmit, initialValues, handleCancel }: Props) => {
  const [values, setValues] = React.useState({
    name: initialValues?.name || '',
    date: initialValues?.date
      ? dayjs(initialValues.date).utc(true).local().toISOString().slice(0, 19)
      : '',
  });

  React.useEffect(() => {
    setValues({
      name: initialValues?.name || '',
      date: initialValues?.date
        ? dayjs(initialValues.date).utc(true).local().toISOString().slice(0, 19)
        : '',
    });
  }, [initialValues]);

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) =>
      setValues((prev) => ({ ...prev, [e.target.name]: e.target.value })),
    [],
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(values);
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 2,
        }}
      >
        <TextField
          name="name"
          label="what"
          autoFocus
          value={values.name}
          onChange={handleChange}
          sx={{ flex: '1 1 220px' }}
        />
        <TextField
          name="date"
          label="when"
          value={values.date}
          onChange={handleChange}
          type="datetime-local"
          slotProps={{
            inputLabel: { shrink: true },
            input: { sx: { colorScheme: 'dark' } },
          }}
          sx={{ flex: '0 1 230px' }}
        />
        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          <Button onClick={handleCancel} sx={{ color: 'text.secondary' }}>
            cancel
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={!values.name || !values.date}
          >
            save
          </Button>
        </Box>
      </Box>
    </form>
  );
};

export default AddCountdown;
