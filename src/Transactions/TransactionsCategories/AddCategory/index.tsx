import React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { Box } from '@mui/material';

type Props = {
  handleSubmit: (val: string) => void;
  initialValue?: string;
  handleCancel: () => void;
};

const TransactionsCategoriesCreate = ({
  handleSubmit,
  initialValue,
  handleCancel,
}: Props) => {
  const [value, setValue] = React.useState(initialValue || '');

  React.useEffect(() => {
    setValue(initialValue || '');
  }, [initialValue]);

  const handleText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  return (
    <Box
      component="form"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        handleSubmit(value);
      }}
      sx={{ display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}
    >
      <TextField
        type="text"
        label="name"
        autoFocus
        value={value}
        onChange={handleText}
        sx={{ flex: '1 1 200px' }}
      />
      <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
        <Button onClick={handleCancel} sx={{ color: 'text.secondary' }}>
          cancel
        </Button>
        <Button type="submit" variant="contained" disabled={!value}>
          save
        </Button>
      </Box>
    </Box>
  );
};

export default TransactionsCategoriesCreate;
