import React from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import localeData from 'dayjs/plugin/localeData';
import {
  Box,
  MenuItem,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { tokens } from '../../shared/config/theme';
import Table from '../../shared/components/Table';
import EditableTable from '../../shared/components/EditableTable';
import {
  getTransactionsByMonthAndYear,
  getTransactionsCategories,
  putTransaction,
  deleteTransaction,
} from '../../shared/api/routes';
import { TransactionCategoryType, TransactionType } from '../../shared/types';
import { dateToMySQLFormat } from '../../shared/utils/mappers';
dayjs.extend(utc);
dayjs.extend(localeData);

const thisMonth = dayjs().format('MMMM');
const thisYear = dayjs().year();
const startDate = dayjs('2018-06-01');
const yearsSinceStart = thisYear - startDate.year();

const mobileColumns = [
  {
    title: '',
    field: 'amount',
    render: (row: any) => (
      <div>
        <Box sx={{ fontWeight: 600 }}>{row.amount}</Box>
        <Box sx={{ fontSize: 12, color: tokens.textDim }}>
          {row.description}
        </Box>
      </div>
    ),
  },
  {
    title: '',
    field: 'date',
    render: (row: any) => (
      <Box sx={{ textAlign: 'right' }}>
        <div>{row.category}</div>
        <Box sx={{ fontSize: 12, color: tokens.textDim }}>
          {dayjs(row.date).format('ddd D MMM')}
        </Box>
      </Box>
    ),
  },
];

const categoryColumns = [
  { title: 'category', field: 'category' },
  { title: 'sum', field: 'sum' },
  {
    title: 'share',
    field: 'percentage',
    render: (row: any) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            height: 10,
            width: `${Math.min(Number(row.percentage) || 0, 100)}%`,
            maxWidth: 160,
            minWidth: 2,
            backgroundColor: tokens.accentDim,
          }}
        />
        <Box component="span" sx={{ color: tokens.textDim, fontSize: 12 }}>
          {row.percentage}%
        </Box>
      </Box>
    ),
  },
];

type CollapsedTransactions = {
  sum: number;
  percentage: string;
  category: string;
};

const monthsOfYear = dayjs.months();

const getYears = () => {
  const years = [];
  for (let i = 0; i <= yearsSinceStart; i++) {
    const year = dayjs().subtract(i, 'years').format('YYYY');
    years.push(
      <MenuItem value={year} key={year}>
        {year}
      </MenuItem>,
    );
  }
  return years;
};

const TransactionsList = () => {
  const [selectedMonth, setSelectedMonth] = React.useState(thisMonth);
  const [selectedYear, setSelectedYear] = React.useState(thisYear);
  const [groupByCategory, setGroupByCategory] = React.useState(false);
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const transCatsData = useQuery({
    queryKey: ['transactions_categories'],
    queryFn: getTransactionsCategories,
  });
  const transactionsData = useQuery({
    queryKey: ['transactions', selectedYear, selectedMonth],
    queryFn: () => {
      return getTransactionsByMonthAndYear(
        selectedYear,
        monthsOfYear.indexOf(selectedMonth),
      );
    },
  });
  const trState = React.useMemo(() => {
    if (!transactionsData.data || !transCatsData.data) {
      return { transactions: [], transactionsByCat: [] };
    }
    const newTransactions: (Omit<TransactionType, 'category'> & {
      category: string;
    })[] = transactionsData.data.map((tr: TransactionType) => ({
      ...tr,
      category: transCatsData.data.find(
        (c: TransactionCategoryType) => c.id == tr.category,
      )?.name,
    }));
    const newTotal = newTransactions.reduce(
      (prev, curr) => prev + Number(curr.amount),
      0,
    );
    const newCategoryData = transCatsData.data
      .map((category: TransactionCategoryType) => {
        const filtered = newTransactions.filter(
          (tr) => tr.category === category.name,
        );
        const sum = filtered.reduce(
          (prev, curr) => prev + Number(curr.amount),
          0,
        );
        const percentage = ((sum / newTotal) * 100).toFixed(1);
        return { sum, percentage, category: category.name };
      })
      .sort((a: CollapsedTransactions, b: CollapsedTransactions) =>
        a.sum > b.sum ? -1 : 1,
      );
    return {
      total: newTotal,
      categories: transCatsData.data,
      transactions: newTransactions,
      transactionsByCat: newCategoryData,
    };
  }, [transactionsData.data, transCatsData.data]);

  const onMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  const onYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedYear(Number(e.target.value));
  };

  const onGroupByChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGroupByCategory(e.target.checked);
  };

  return (
    <div>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 2,
          mb: 3,
        }}
      >
        <TextField
          select
          label="month"
          value={selectedMonth}
          onChange={onMonthChange}
          sx={{ minWidth: 140 }}
        >
          {monthsOfYear.map((m) => (
            <MenuItem value={m} key={m}>
              {m.toLowerCase()}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="year"
          value={selectedYear}
          onChange={onYearChange}
          sx={{ minWidth: 90 }}
        >
          {getYears()}
        </TextField>
        <FormControlLabel
          control={
            <Checkbox checked={groupByCategory} onChange={onGroupByChange} />
          }
          label="by category"
        />
        <Box
          sx={{
            ml: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box component="span" sx={{ color: tokens.textDim, fontSize: 13 }}>
            total{' '}
            <Box
              component="span"
              sx={{ color: tokens.accent, fontWeight: 600 }}
            >
              {trState.total}
            </Box>
          </Box>
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
            <Button
              variant="contained"
              onClick={() => navigate('/transactions/add')}
            >
              + add
            </Button>
          </Box>
        </Box>
      </Box>
      {!transactionsData.isLoading && !trState.transactions.length ? (
        <Box sx={{ color: tokens.textDim, py: 2 }}>
          no transactions in {selectedMonth.toLowerCase()} {selectedYear}
        </Box>
      ) : groupByCategory || isMobile ? (
        <Table
          data={
            groupByCategory ? trState.transactionsByCat : trState.transactions
          }
          columns={groupByCategory ? categoryColumns : mobileColumns}
          size={isMobile ? 'small' : undefined}
        />
      ) : (
        <EditableTable
          items={trState.transactions}
          columns={[
            { label: 'amount', name: 'amount', type: 'string' },
            { label: 'currency', name: 'currency', type: 'string' },
            {
              label: 'category',
              name: 'category',
              type: 'select',
              options: trState.categories,
            },
            { label: 'description', name: 'description', type: 'string' },
            {
              label: 'date',
              name: 'date',
              render: (row) => dayjs(row.date).format('YYYY-MM-DD'),
              type: 'date',
            },
          ]}
          editMutationFn={({ id, ...values }) => {
            const data = {
              ...values,
              date: dateToMySQLFormat(values.date),
            };
            return putTransaction(id, data);
          }}
          invalidateQueries={['transactions', selectedYear, selectedMonth]}
          getNewItemFn={(values) => ({
            amount: Number(values.amount),
            currency: values.currency,
            category: values.category,
            description: values.description,
            date: dayjs.utc(values.date).format(),
          })}
          deleteMutationFn={(id) => deleteTransaction(id)}
        />
      )}
    </div>
  );
};

export default TransactionsList;
