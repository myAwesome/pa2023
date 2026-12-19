import React from 'react';
import { Box, TextField, Button } from '@mui/material';
import { LastTimeItemType } from '../../shared/types';

type Props = {
  handleSubmit: (
    vals: Omit<LastTimeItemType, 'expired' | 'id' | 'date'>,
  ) => void;
  handleCancel: () => void;
  handleRemove?: () => void;
  initialValues: Omit<LastTimeItemType, 'expired'> | null;
};

const AddLastTime = ({
  handleSubmit,
  initialValues,
  handleCancel,
  handleRemove,
}: Props) => {
  const [lt, setLt] = React.useState(
    initialValues || {
      body: '',
      remind_after_days: '',
    },
  );

  React.useEffect(() => {
    setLt(
      initialValues || {
        body: '',
        remind_after_days: '',
      },
    );
  }, [initialValues]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit({
          body: lt.body,
          remind_after_days: Number(lt.remind_after_days),
        });
        setLt({
          id: 0,
          body: '',
          remind_after_days: '',
        });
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
          name="title"
          label="what"
          autoFocus
          value={lt.body}
          onChange={(e) => setLt({ ...lt, body: e.target.value })}
          sx={{ flex: '1 1 240px' }}
        />
        <TextField
          name="reminder"
          type="number"
          label="remind after, days"
          value={lt.remind_after_days}
          onChange={(e) => setLt({ ...lt, remind_after_days: e.target.value })}
          sx={{ flex: '0 1 160px' }}
        />
        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          {handleRemove ? (
            <Button color="error" onClick={handleRemove}>
              delete
            </Button>
          ) : null}
          <Button onClick={handleCancel} sx={{ color: 'text.secondary' }}>
            cancel
          </Button>
          <Button variant="contained" type="submit" disabled={!lt.body}>
            save
          </Button>
        </Box>
      </Box>
    </form>
  );
};

export default AddLastTime;
