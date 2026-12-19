import { useQuery } from '@tanstack/react-query';
import { Box, Button } from '@mui/material';
import React from 'react';
import dayjs from 'dayjs';
import {
  getCountdowns,
  postCountdown,
  editCountdown,
  deleteCountdown,
} from '../shared/api/routes';
import { CountdownType } from '../shared/types';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import AddCountdown from './AddCountdown';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';

type CountdownPatchPayload = {
  id: number;
} & Omit<CountdownType, 'id' | 'created_at' | 'user_id' | 'is_done'>;

const Countdown = () => {
  const [countdownToEdit, setCountdownToEdit] =
    React.useState<CountdownType | null>(null);
  const [isAdd, setIsAdd] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(
    null,
  );
  const { data, isLoading } = useQuery({
    queryKey: ['countdown'],
    queryFn: getCountdowns,
  });

  const addMutation = useCreateMutation(
    (values: CountdownType) => postCountdown(values),
    ['countdown'],
    (old: CountdownType[], values: CountdownType) => [values, ...old],
    () => {
      setIsAdd(false);
    },
  );
  const editMutation = useUpdateMutation(
    ({ id, ...values }: CountdownPatchPayload) => editCountdown(id, values),
    ['countdown'],
    'id-from-payload',
    ({ id, ...values }: CountdownPatchPayload) => ({ id, ...values }),
    () => {
      setIsEdit(false);
      setCountdownToEdit(null);
    },
    ['countdown', countdownToEdit?.id],
  );
  const deleteMutation = useDeleteMutation(
    (id: number) => deleteCountdown(id),
    ['countdown'],
  );

  const handleSubmit = (
    values: Omit<CountdownType, 'id' | 'created_at' | 'user_id' | 'is_done'>,
  ) => {
    if (isAdd) {
      addMutation.mutate(values);
      return;
    }

    if (!countdownToEdit?.id) {
      return;
    }

    editMutation.mutate({ id: countdownToEdit.id, ...values });
  };

  const handleEditClick = (countdown: CountdownType) => {
    setIsEdit(true);
    setIsAdd(false);
    setCountdownToEdit(countdown);
  };

  const handleCancel = () => {
    setIsEdit(false);
    setIsAdd(false);
    setCountdownToEdit(null);
  };

  const handleAdd = () => {
    setIsAdd(true);
    setIsEdit(false);
    setCountdownToEdit(null);
  };

  const today = dayjs().startOf('day');
  const daysFrom = (c: CountdownType) =>
    dayjs(c.date).startOf('day').diff(today, 'day');
  const all: CountdownType[] = Array.isArray(data) ? data : [];
  const upcoming = all
    .filter((c) => daysFrom(c) >= 0)
    .sort((a, b) => daysFrom(a) - daysFrom(b));
  const past = all
    .filter((c) => daysFrom(c) < 0)
    .sort((a, b) => daysFrom(b) - daysFrom(a));

  const renderRow = (c: CountdownType, isNext: boolean) => {
    const days = daysFrom(c);
    const isPast = days < 0;
    const isConfirming = confirmDeleteId === c.id;
    return (
      <Box
        component="li"
        key={c.id}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '64px 1fr', sm: '88px 1fr auto' },
          alignItems: 'center',
          columnGap: 2,
          rowGap: 0.5,
          py: 1.5,
          borderBottom: `1px solid ${tokens.divider}`,
        }}
      >
        <Box
          sx={{
            gridRow: { xs: 'span 2', sm: 'auto' },
            textAlign: 'right',
            fontSize: isNext ? 24 : 18,
            fontWeight: 600,
            lineHeight: 1.2,
            color: isNext
              ? tokens.accent
              : isPast
                ? tokens.textDim
                : tokens.text,
          }}
        >
          {Math.abs(days)}
          <Box
            component="span"
            sx={{ fontSize: 13, fontWeight: 400, color: tokens.textDim }}
          >
            d
          </Box>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ color: isPast ? tokens.textSoft : tokens.text }}>
            {c.name}
          </Box>
          <Box sx={{ fontSize: 12, color: tokens.textDim }}>
            {dayjs(c.date).format('YYYY-MM-DD ddd')}
            {isPast ? ' · since' : days === 0 ? ' · today' : ' · to go'}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5, ml: { xs: -0.5, sm: 0 } }}>
          {isConfirming ? (
            <>
              <Button
                sx={textActionSx}
                onClick={() => setConfirmDeleteId(null)}
              >
                keep
              </Button>
              <Button
                sx={{ ...textActionSx, color: tokens.red }}
                onClick={() => {
                  setConfirmDeleteId(null);
                  deleteMutation.mutate(c.id);
                }}
              >
                delete for good
              </Button>
            </>
          ) : (
            <>
              <Button sx={textActionSx} onClick={() => handleEditClick(c)}>
                edit
              </Button>
              <Button
                sx={textActionSx}
                onClick={() => setConfirmDeleteId(c.id)}
              >
                delete
              </Button>
            </>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader
        title="countdown"
        meta={`${upcoming.length} ahead · ${past.length} behind`}
        actions={
          <Button variant="contained" onClick={handleAdd}>
            + add
          </Button>
        }
      />
      {(isAdd || isEdit) && (
        <Panel title={isAdd ? 'new' : 'edit'} sx={{ mb: 3, pt: 3, pb: 2.5 }}>
          <AddCountdown
            key={isAdd ? 'new' : countdownToEdit?.id}
            handleSubmit={handleSubmit}
            initialValues={countdownToEdit}
            handleCancel={handleCancel}
          />
        </Panel>
      )}
      {isLoading && <Box sx={{ color: tokens.textDim }}>loading…</Box>}
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {upcoming.map((c, i) => renderRow(c, i === 0))}
      </Box>
      {past.length ? (
        <>
          <Box
            component="h2"
            sx={{
              mt: 4,
              mb: 0.5,
              fontSize: 12,
              fontWeight: 400,
              color: tokens.textDim,
            }}
          >
            ── behind ──
          </Box>
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {past.map((c) => renderRow(c, false))}
          </Box>
        </>
      ) : null}
    </Box>
  );
};

export default Countdown;
