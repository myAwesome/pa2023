import React from 'react';
import { Button, TextField, Box } from '@mui/material';
import { WishType } from '../../shared/types';
import { tokens } from '../../shared/config/theme';

type Props = {
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  values: Omit<WishType, 'id' | 'is_done' | 'created_at'>;
};

const WishForm = ({ onSubmit, handleChange, values }: Props) => {
  return (
    <Box
      component="form"
      onSubmit={onSubmit}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, maxWidth: 640 }}
    >
      <TextField
        fullWidth
        autoFocus
        value={values.name}
        name="name"
        onChange={handleChange}
        label="what"
      />
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
        <Box
          aria-hidden
          sx={{
            flex: 'none',
            width: 72,
            height: 72,
            border: `1px solid ${tokens.border}`,
            backgroundColor: tokens.bgRaised,
            backgroundImage: values.picture ? `url(${values.picture})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <TextField
          fullWidth
          value={values.picture}
          name="picture"
          onChange={handleChange}
          label="picture link"
        />
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <TextField
          type="number"
          value={values.price_from}
          name="price_from"
          onChange={handleChange}
          label="price from, грн"
          sx={{ flex: 1 }}
        />
        <TextField
          type="number"
          value={values.price_to}
          name="price_to"
          onChange={handleChange}
          label="price to, грн"
          sx={{ flex: 1 }}
        />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" disabled={!values.name}>
          save
        </Button>
      </Box>
    </Box>
  );
};

export default WishForm;
