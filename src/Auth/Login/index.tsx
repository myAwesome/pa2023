import React, { useCallback, useState, useContext, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Grid, TextField, Button, Box, Link as MUILink } from '@mui/material';
import { sendLogin } from '../../shared/api/routes';
import { getApiErrorMessage } from '../../shared/api/error';
import { setItemToStorage, TOKEN_KEY } from '../../shared/utils/storage';
import AuthCard from '../AuthCard';
import UIContext from '../../shared/context/UIContext';

const LoginPage = () => {
  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const navigate = useNavigate();
  const { setError } = useContext(UIContext);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendLogin(form)
      .then((resp) => {
        setItemToStorage(TOKEN_KEY, resp.data.accessToken);
        navigate('/days');
      })
      .catch((err) => {
        setError(getApiErrorMessage(err));
      });
  };

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  return (
    <AuthCard title="sign in">
      <form onSubmit={handleSubmit}>
        <Box sx={{ mt: 1 }}>
          <TextField
            value={form.email}
            onChange={handleChange}
            margin="normal"
            required
            fullWidth
            id="email"
            label="email"
            name="email"
            autoComplete="email"
            autoFocus
          />
          <TextField
            label="password"
            type="password"
            fullWidth
            name="password"
            value={form.password}
            onChange={handleChange}
            margin="normal"
            required
            id="password"
            autoComplete="current-password"
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            sign in
          </Button>
          <Grid container direction="column" gap={1}>
            <Grid>
              <MUILink
                component={Link}
                variant="body2"
                to="/auth/forgot-password"
              >
                forgot password?
              </MUILink>
            </Grid>
            <Grid>
              <MUILink component={Link} variant="body2" to="/auth/registration">
                no account? sign up →
              </MUILink>
            </Grid>
          </Grid>
        </Box>
      </form>
    </AuthCard>
  );
};

export default LoginPage;
