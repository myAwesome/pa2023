import React from 'react';
import { Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import { FormActions, FormRow } from '../../shared/components/FormRow';
import { WatchItemType } from '../../shared/types';

type Props = {
  handleSubmit: (
    vals: Omit<WatchItemType, 'last_seen' | 'id' | 'created_at'>,
  ) => void;
  handleCancel: () => void;
  handleRemove?: () => void;
  initialValues: Omit<WatchItemType, 'id'> | null;
};

const AddWatch = ({
  handleSubmit,
  initialValues,
  handleCancel,
  handleRemove,
}: Props) => {
  const [watch, setWatch] = React.useState<
    Omit<WatchItemType, 'last_seen' | 'id' | 'created_at'>
  >(
    initialValues || {
      name: '',
      type: 'movie',
      is_seen: true,
      rating: 0,
    },
  );

  React.useEffect(() => {
    setWatch(
      initialValues || {
        name: '',
        type: 'movie',
        is_seen: true,
        rating: 0,
      },
    );
  }, [initialValues]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit({
          name: watch.name,
          type: watch.type,
          rating: Number(watch.rating),
          is_seen: watch.is_seen,
        });
        setWatch({
          name: '',
          type: 'movie',
          is_seen: true,
          rating: 0,
        });
      }}
    >
      <FormRow>
        <TextField
          name="name"
          label="name"
          autoFocus
          value={watch.name}
          onChange={(e) => setWatch({ ...watch, name: e.target.value })}
          sx={{ flexGrow: '3 !important' }}
        />
        <TextField
          name="rating"
          type="number"
          label="rating 0–10"
          value={watch.rating}
          slotProps={{ htmlInput: { min: 0, max: 10 } }}
          onChange={(e) =>
            setWatch({ ...watch, rating: Number(e.target.value) })
          }
          sx={{ maxWidth: 120 }}
        />
        <TextField
          select
          label="type"
          value={watch.type}
          onChange={(e) =>
            setWatch({
              ...watch,
              type: e.target.value as WatchItemType['type'],
            })
          }
          sx={{ maxWidth: 160 }}
        >
          <MenuItem value="movie">movie</MenuItem>
          <MenuItem value="series">series</MenuItem>
          <MenuItem value="mini-series">mini-series</MenuItem>
          <MenuItem value="cartoon">cartoon</MenuItem>
        </TextField>
        <FormControlLabel
          control={
            <Checkbox
              checked={watch.is_seen}
              onChange={() => setWatch({ ...watch, is_seen: !watch.is_seen })}
            />
          }
          label="seen"
        />
        <FormActions
          onCancel={handleCancel}
          onDelete={handleRemove}
          saveDisabled={!watch.name}
        />
      </FormRow>
    </form>
  );
};

export default AddWatch;
