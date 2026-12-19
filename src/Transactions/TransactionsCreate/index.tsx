import React from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormGroup from '@mui/material/FormGroup';
import Grid from '@mui/material/Grid';
import { useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useCreateMutation } from '../../shared/hooks/useCreateMutation';
import {
  getTransactionsCategories,
  postTransaction,
} from '../../shared/api/routes';
import { TransactionCategoryType, TransactionType } from '../../shared/types';
import { dateToMySQLFormat } from '../../shared/utils/mappers';
import { tokens } from '../../shared/config/theme';
import Panel from '../../shared/components/Panel';

const initialValues = {
  description: '',
  amount: '',
  category: 31,
  currency: '',
  date: dayjs().format('YYYY-MM-DD'),
};

const thisMonth = dayjs().format('MMMM');
const thisYear = dayjs().year();

const TransactionsCreate = () => {
  const [values, setValues] = React.useState(initialValues);
  const transCatsData = useQuery({
    queryKey: ['transactions_categories'],
    queryFn: getTransactionsCategories,
  });
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const createMutation = useCreateMutation(
    (vals: TransactionType) => postTransaction(vals),
    ['transactions', thisYear, thisMonth],
    (old: TransactionType[], vals: TransactionType) =>
      old ? [...old, vals] : old,
    () => {
      setValues(initialValues);
      if (isMobile) {
        navigate('/transactions/list');
      }
    },
  );

  const handleChange = (e: {
    target: { name: string; value: number | string };
  }) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const submitTransaction = () => {
    const data = {
      ...values,
      amount: +values.amount,
      date: dateToMySQLFormat(values.date),
    };

    createMutation.mutate(data);
  };

  return (
    <Panel title="new transaction" sx={{ maxWidth: 640, pt: 3, pb: 3 }}>
      <form onSubmit={(e) => e.preventDefault()}>
        <Grid container spacing={3}>
          <Grid container spacing={1} size={12}>
            {[31, 52, 12, 63, 64, 60, 58].map((id) => (
              <Grid key={id}>
                <Button
                  variant="outlined"
                  size="small"
                  aria-pressed={values.category === id}
                  sx={
                    values.category === id
                      ? {
                          backgroundColor: tokens.accent,
                          borderColor: tokens.accent,
                          color: tokens.accentInk,
                          '&:hover': { backgroundColor: tokens.accent },
                        }
                      : { color: tokens.textSoft }
                  }
                  onClick={() =>
                    handleChange({ target: { value: id, name: 'category' } })
                  }
                >
                  {
                    transCatsData.data?.find(
                      (c: TransactionCategoryType) => c.id === id,
                    )?.name
                  }
                </Button>
              </Grid>
            ))}
          </Grid>
          <Grid alignSelf="flex-end" size={6}>
            <TextField
              select
              value={values.category}
              onChange={handleChange}
              name="category"
              label="category"
              fullWidth
            >
              <MenuItem value="">
                <em>none</em>
              </MenuItem>
              {transCatsData.data?.map((c: TransactionCategoryType) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={6}>
            <TextField
              type="date"
              label="date"
              name="date"
              variant="standard"
              autoComplete="off"
              value={values.date}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              InputProps={{ sx: { colorScheme: 'dark' } }}
              fullWidth
            />
          </Grid>
          <Grid size={6}>
            <TextField
              type="number"
              label="amount"
              name="amount"
              variant="standard"
              autoComplete="off"
              value={values.amount}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid size={6}>
            <TextField
              label="currency"
              name="currency"
              variant="standard"
              value={values.currency}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid size={12}>
            <FormGroup>
              <TextField
                type="text"
                variant="standard"
                value={values.description}
                onChange={handleChange}
                name="description"
                label="comment"
              />
            </FormGroup>
          </Grid>
          <Grid size={12}>
            <FormGroup>
              <Button
                type="submit"
                variant="contained"
                onClick={submitTransaction}
              >
                save
              </Button>
            </FormGroup>
          </Grid>
        </Grid>
      </form>
    </Panel>
  );
};

export default TransactionsCreate;
