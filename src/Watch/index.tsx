import React from 'react';
import { Box, Popover, TextField, Button, MenuItem } from '@mui/material';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import {
  getWatch,
  editWatch,
  deleteWatch,
  postWatch,
} from '../shared/api/routes';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import { WatchItemType } from '../shared/types';
import { dateToMySQLFormat } from '../shared/utils/mappers';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';
import WatchEntry from './WatchEntry';
import AddWatch from './AddWatch';

type WatchPatchPayload = {
  id: number;
} & Partial<Omit<WatchItemType, 'id' | 'created_at'>>;

const Watch = () => {
  const [isAdd, setIsAdd] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);
  const [filterType, setFilterType] = React.useState('all');
  const [filterSeen, setFilterSeen] = React.useState('all');
  const [sortBy, setSortBy] = React.useState('none');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('asc');
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [itemToUpdate, setItemToUpdate] = React.useState<WatchItemType | null>(
    null,
  );
  const [itemToEdit, setItemToEdit] = React.useState<WatchItemType | null>(
    null,
  );
  const [updateDate, setUpdateDate] = React.useState(
    dayjs().format('YYYY-MM-DDTHH:mm'),
  );
  const watchData = useQuery({
    queryKey: ['watch', { filterType, filterSeen, sortBy, sortDir }],
    queryFn: () => {
      const params: Record<string, any> = { $limit: 5000 };
      if (filterType !== 'all') {
        params.type = filterType;
      }
      if (filterSeen !== 'all') {
        params.is_seen = filterSeen === 'seen' ? 1 : 0;
      }
      if (sortBy !== 'none') {
        params['$sort'] = { [sortBy]: sortDir === 'asc' ? '1' : '-1' };
      }
      return getWatch(params);
    },
  });
  const updateMutation = useUpdateMutation(
    ({ id, ...values }: WatchPatchPayload) => editWatch(id, values),
    ['watch', { filterType, filterSeen, sortBy, sortDir }],
    'id-from-payload',
    ({ id, ...values }: WatchPatchPayload, item: WatchItemType) => ({
      ...item,
      id,
      ...values,
    }),
    () => {
      setIsEdit(false);
      setIsAdd(false);
      setItemToEdit(null);
      setItemToUpdate(null);
      setAnchorEl(null);
    },
  );
  const createMutation = useCreateMutation(
    (data: WatchItemType) => postWatch(data),
    ['watch', { filterType, filterSeen, sortBy, sortDir }],
    (old: WatchItemType[], data: WatchItemType) => [data, ...old],
    () => {
      setIsEdit(false);
      setIsAdd(false);
      setItemToEdit(null);
      setItemToUpdate(null);
    },
  );
  const deleteMutation = useDeleteMutation(
    () => deleteWatch(itemToEdit?.id || 0),
    ['watch', { filterType, filterSeen, sortBy, sortDir }],
    itemToEdit?.id,
    () => {},
  );

  const handleListItemClick = (
    e: React.MouseEvent<HTMLElement>,
    item: WatchItemType,
  ) => {
    e.stopPropagation();
    setUpdateDate(dayjs().format('YYYY-MM-DDTHH:mm'));
    setAnchorEl(e.currentTarget);
    setItemToUpdate(item);
  };

  const handleSubmit = (
    values: Omit<WatchItemType, 'last_seen' | 'id' | 'created_at'>,
  ) => {
    if (isAdd) {
      createMutation.mutate(values);
      return;
    }

    const activeItem = itemToEdit || itemToUpdate;
    if (!activeItem?.id) {
      return;
    }

    updateMutation.mutate({ id: activeItem.id, ...values });
  };

  const handleClose = () => {
    setAnchorEl(null);
    setItemToUpdate(null);
  };

  const handleItemClicked = (item: WatchItemType) => {
    setIsEdit(true);
    setIsAdd(false);
    setItemToEdit(item);
  };

  const handleCancel = () => {
    setIsEdit(false);
    setIsAdd(false);
    setItemToEdit(null);
  };

  const handleAdd = () => {
    setIsAdd(true);
    setIsEdit(false);
    setItemToUpdate(null);
  };

  const handleRemove = () => {
    setIsEdit(false);
    setIsAdd(false);
    if (itemToEdit?.id) {
      deleteMutation.mutate(itemToEdit?.id);
    }
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  const items: WatchItemType[] = Array.isArray(watchData.data)
    ? watchData.data
    : [];
  const seenCount = items.filter((item) => item.is_seen).length;

  return (
    <Box sx={{ maxWidth: 860 }}>
      <PageHeader
        title="watch"
        meta={`${items.length} titles · ${seenCount} seen`}
        actions={
          <Button variant="contained" onClick={handleAdd}>
            + add
          </Button>
        }
      />
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 2,
          mb: 3,
          '& .MuiFormControl-root': { flex: '1 1 90px', maxWidth: 200 },
        }}
      >
        <TextField
          select
          label="category"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <MenuItem value="all">all</MenuItem>
          <MenuItem value="movie">movie</MenuItem>
          <MenuItem value="series">series</MenuItem>
          <MenuItem value="mini-series">mini-series</MenuItem>
          <MenuItem value="cartoon">cartoon</MenuItem>
        </TextField>
        <TextField
          select
          label="seen"
          value={filterSeen}
          onChange={(e) => setFilterSeen(e.target.value)}
        >
          <MenuItem value="all">all</MenuItem>
          <MenuItem value="seen">seen</MenuItem>
          <MenuItem value="not_seen">not seen</MenuItem>
        </TextField>
        <TextField
          select
          label="sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <MenuItem value="none">none</MenuItem>
          <MenuItem value="name">name</MenuItem>
          <MenuItem value="rating">rating</MenuItem>
          <MenuItem value="last_seen">last seen</MenuItem>
        </TextField>
        <Button
          aria-label={sortDir === 'asc' ? 'ascending' : 'descending'}
          onClick={() =>
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
          }
          sx={{ ...textActionSx, fontSize: 14 }}
        >
          {sortDir === 'asc' ? '[↑]' : '[↓]'}
        </Button>
      </Box>
      {isAdd || (isEdit && itemToEdit) ? (
        <Panel title={isAdd ? 'new' : 'edit'} sx={{ mb: 3 }}>
          <AddWatch
            key={isAdd ? 'new' : itemToEdit?.id}
            handleSubmit={handleSubmit}
            initialValues={isAdd ? null : itemToEdit}
            handleCancel={handleCancel}
            handleRemove={isAdd ? undefined : handleRemove}
          />
        </Panel>
      ) : null}
      {watchData.isLoading ? (
        <Box sx={{ color: tokens.textDim }}>loading…</Box>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {items.map((item) => (
            <WatchEntry
              key={item.id}
              item={item}
              handleItemClicked={handleItemClicked}
              handleListItemClick={handleListItemClick}
            />
          ))}
        </Box>
      )}
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            if (!itemToUpdate?.id) {
              return;
            }
            updateMutation.mutate({
              id: itemToUpdate.id,
              last_seen: dateToMySQLFormat(updateDate),
            });
          }}
          sx={{ p: 2, display: 'flex', alignItems: 'flex-end', gap: 2 }}
        >
          <TextField
            name="update Date"
            label="seen at"
            value={updateDate}
            onChange={(e) => setUpdateDate(e.target.value)}
            type="datetime-local"
            slotProps={{
              inputLabel: { shrink: true },
              input: { sx: { colorScheme: 'dark' } },
            }}
          />
          <Button variant="contained" type="submit">
            seen
          </Button>
        </Box>
      </Popover>
    </Box>
  );
};
export default Watch;
