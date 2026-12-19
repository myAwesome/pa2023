import React from 'react';
import { Box, Popover, TextField, Button } from '@mui/material';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import { deleteLT, getLts, postLT, editLT } from '../shared/api/routes';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import { LastTimeItemType } from '../shared/types';
import { dateToMySQLFormat } from '../shared/utils/mappers';
import { tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';
import LastTimeEntry from './LastTimeEntry';
import AddLastTime from './AddLastTime';

type LastTimePatchPayload = {
  id: number;
} & Partial<Omit<LastTimeItemType, 'expired'>>;

const LastTime = () => {
  const [isAdd, setIsAdd] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [itemToUpdate, setItemToUpdate] =
    React.useState<LastTimeItemType | null>(null);
  const [itemToEdit, setItemToEdit] = React.useState<LastTimeItemType | null>(
    null,
  );
  const [updateDate, setUpdateDate] = React.useState(
    dayjs().format('YYYY-MM-DDTHH:mm'),
  );
  const lastTimeData = useQuery({
    queryKey: ['last_times'],
    queryFn: getLts,
  });
  const updateMutation = useUpdateMutation(
    ({ id, ...values }: LastTimePatchPayload) => editLT(id, values),
    ['last_times'],
    'id-from-payload',
    (values: LastTimePatchPayload) => ({
      ...values,
    }),
    () => {
      setIsEdit(false);
      setIsAdd(false);
      setItemToEdit(null);
      setItemToUpdate(null);
      setAnchorEl(null);
    },
    ['expired_last_times'],
  );
  const createMutation = useCreateMutation(
    (data: LastTimeItemType) => postLT(data),
    ['last_times'],
    (old: LastTimeItemType[], data: LastTimeItemType) => [data, ...old],
    () => {
      setIsEdit(false);
      setIsAdd(false);
      setItemToEdit(null);
      setItemToUpdate(null);
    },
  );
  const deleteMutation = useDeleteMutation(
    () => deleteLT(itemToEdit?.id || 0),
    ['last_times'],
    itemToEdit?.id,
    () => {},
    ['expired_last_times'],
  );

  const handleListItemClick = (
    e: React.MouseEvent<HTMLElement>,
    item: LastTimeItemType,
  ) => {
    e.stopPropagation();
    setUpdateDate(dayjs().format('YYYY-MM-DDTHH:mm'));
    setAnchorEl(e.currentTarget);
    setItemToUpdate(item);
  };

  const handleSubmit = (
    values: Omit<LastTimeItemType, 'expired' | 'id' | 'date'>,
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

  const handleItemClicked = (item: LastTimeItemType) => {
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
  const id = open ? 'mark-done-popover' : undefined;
  const items: LastTimeItemType[] = Array.isArray(lastTimeData.data)
    ? [...lastTimeData.data].sort(
        (a, b) => Number(b.expired) - Number(a.expired),
      )
    : [];
  const overdueCount = items.filter((item) => item.expired).length;
  const isFormOpen = isAdd || (isEdit && itemToEdit);

  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader
        title="last time"
        meta={
          <>
            {items.length} things
            {overdueCount ? (
              <Box component="span" sx={{ color: tokens.accent }}>
                {' '}
                · ! {overdueCount} overdue
              </Box>
            ) : null}
          </>
        }
        actions={
          <Button variant="contained" onClick={handleAdd}>
            + add
          </Button>
        }
      />
      {isFormOpen ? (
        <Panel title={isAdd ? 'new' : 'edit'} sx={{ mb: 3, pt: 3, pb: 2.5 }}>
          <AddLastTime
            key={isAdd ? 'new' : itemToEdit?.id}
            handleSubmit={handleSubmit}
            initialValues={isAdd ? null : itemToEdit}
            handleCancel={handleCancel}
            handleRemove={isAdd ? undefined : handleRemove}
          />
        </Panel>
      ) : null}
      {lastTimeData.isLoading ? (
        <Box sx={{ color: tokens.textDim }}>loading…</Box>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {items.map((item) => (
            <LastTimeEntry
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
              date: dateToMySQLFormat(updateDate),
            });
          }}
          sx={{ p: 2, display: 'flex', alignItems: 'flex-end', gap: 2 }}
        >
          <TextField
            name="update Date"
            label="done at"
            value={updateDate}
            onChange={(e) => setUpdateDate(e.target.value)}
            type="datetime-local"
            slotProps={{
              inputLabel: { shrink: true },
              input: { sx: { colorScheme: 'dark' } },
            }}
          />
          <Button variant="contained" type="submit">
            done
          </Button>
        </Box>
      </Popover>
    </Box>
  );
};
export default LastTime;
