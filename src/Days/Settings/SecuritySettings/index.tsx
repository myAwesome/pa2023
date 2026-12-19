import React, { FormEvent, useContext, useMemo, useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import { changePassword } from '../../../shared/api/routes';
import { getApiErrorMessage } from '../../../shared/api/error';
import UIContext from '../../../shared/context/UIContext';

const SecuritySettings = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setError } = useContext(UIContext);

  const passwordsMatch = useMemo(
    () => newPassword === confirmPassword,
    [newPassword, confirmPassword],
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!passwordsMatch) {
      setError("Passwords don't match!");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await changePassword({
        currentPassword,
        newPassword,
      });
      setMessage(response?.message || 'Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 420 }}>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        Change your account password.
      </Typography>
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          margin="normal"
          required
          fullWidth
          label="current password"
          type="password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
        />
        <TextField
          margin="normal"
          required
          fullWidth
          label="new password"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
        />
        <TextField
          margin="normal"
          required
          fullWidth
          label="confirm new password"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />

        <Button
          type="submit"
          variant="contained"
          disabled={
            !currentPassword ||
            !newPassword ||
            !confirmPassword ||
            !passwordsMatch ||
            isSubmitting
          }
          sx={{ mt: 2 }}
        >
          {isSubmitting ? 'updating…' : 'change password'}
        </Button>

        {!!message && (
          <Typography variant="body2" sx={{ mt: 2 }}>
            {message}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default SecuritySettings;
