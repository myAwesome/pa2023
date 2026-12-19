import React, { FormEvent, useCallback, useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, TextField, Link as MUILink, Box } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import VisibleIcon from '@mui/icons-material/VisibilityOutlined';
import NotVisibleIcon from '@mui/icons-material/VisibilityOffOutlined';
import { sendLogin, sendRegistration } from '../../shared/api/routes';
import { getApiErrorMessage } from '../../shared/api/error';
import { setItemToStorage, TOKEN_KEY } from '../../shared/utils/storage';
import AuthCard from '../AuthCard';
import UIContext from '../../shared/context/UIContext';

const RegistrationPage = () => {
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);
  const { setError } = useContext(UIContext);
  const [visible, setVisible] = React.useState(false);
  const [visible2, setVisible2] = React.useState(false);
  const navigate = useNavigate();
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.password === form.confirmPassword) {
      sendRegistration({
        email: form.email,
        password: form.password,
        theme: '{mode:"dark"}',
      })
        .then(() => {
          return sendLogin({
            email: form.email,
            password: form.password,
          });
        })
        .then((resp) => {
          setItemToStorage(TOKEN_KEY, resp.data.accessToken);
          navigate('/days');
        })
        .catch((err) => {
          setError(getApiErrorMessage(err));
        });
    } else {
      setError("Passwords don't match!");
    }
  };

  return (
    <AuthCard title="sign up">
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
            type={visible ? 'text' : 'password'}
            fullWidth
            name="password"
            value={form.password}
            onChange={handleChange}
            margin="normal"
            required
            id="password"
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  {visible ? (
                    <NotVisibleIcon onClick={() => setVisible(false)} />
                  ) : (
                    <VisibleIcon onClick={() => setVisible(true)} />
                  )}
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="confirm password"
            type={visible2 ? 'text' : 'password'}
            fullWidth
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            margin="normal"
            required
            id="confirm-password"
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  {visible2 ? (
                    <NotVisibleIcon onClick={() => setVisible2(false)} />
                  ) : (
                    <VisibleIcon onClick={() => setVisible2(true)} />
                  )}
                </InputAdornment>
              ),
            }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={
              !form.email ||
              !form.password ||
              form.password !== form.confirmPassword
            }
            sx={{ mt: 3, mb: 2 }}
          >
            sign up
          </Button>
          <Grid container>
            <Grid>
              <MUILink variant="body2" component={Link} to="/auth/login">
                have an account? sign in →
              </MUILink>
            </Grid>
          </Grid>
        </Box>
      </form>
    </AuthCard>
  );
};

export default RegistrationPage;
