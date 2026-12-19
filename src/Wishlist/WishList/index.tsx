import React from 'react';
import {
  Box,
  Button,
  ButtonBase,
  Checkbox,
  Dialog,
  FormControlLabel,
} from '@mui/material';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import { deleteWish, getWishes, putWish } from '../../shared/api/routes';
import { useDeleteMutation } from '../../shared/hooks/useDeleteMutation';
import WishEdit from '../WishEdit';
import { textActionSx, tokens } from '../../shared/config/theme';
import { useUpdateMutation } from '../../shared/hooks/useUpdateMutation';
import { WishType } from '../../shared/types';

const WishList = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['wishes'],
    queryFn: getWishes,
  });
  const [showImg, setShowImg] = React.useState<string>('');
  const [shouldHideDone, setHideDone] = React.useState(true);
  const [wishesToShow, setWishesToShow] = React.useState([]);
  const [wishToEdit, setWishToEdit] = React.useState<WishType | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(
    null,
  );

  React.useEffect(() => {
    if (data && !isLoading) {
      if (shouldHideDone) {
        setWishesToShow(data.filter((w: WishType) => !w.is_done));
      } else {
        setWishesToShow(data);
      }
    }
  }, [data, shouldHideDone, isLoading]);

  const removeWishMutation = useDeleteMutation(
    (id: number) => deleteWish(id),
    ['wishes'],
  );

  const editWishMutation = useUpdateMutation(
    ({ id, ...values }: WishType) => putWish(id, values),
    ['wishes'],
    'id-from-payload',
    ({ id, ...values }: WishType) => ({ id, ...values }),
  );

  const openEditPopup = (w: WishType) => {
    setWishToEdit(w);
  };

  const handleCloseEdit = () => {
    setWishToEdit(null);
  };

  return (
    <div>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 2,
        }}
      >
        <Box component="span" sx={{ fontSize: 13, color: tokens.textDim }}>
          {wishesToShow.length} wishes
        </Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={shouldHideDone}
              onChange={(e) => setHideDone(e.target.checked)}
            />
          }
          label="hide done"
          sx={{ mr: 0 }}
        />
      </Box>
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          gap: 2,
        }}
      >
        {wishesToShow.map((w: WishType) => (
          <Box
            component="li"
            key={w.id}
            sx={{
              display: 'grid',
              gridTemplateColumns: w.picture ? '96px 1fr' : '1fr',
              gap: 2,
              p: 1.5,
              border: `1px ${w.is_done ? 'dashed' : 'solid'} ${tokens.border}`,
              opacity: w.is_done ? 0.7 : 1,
            }}
          >
            {w.picture ? (
              <ButtonBase
                onClick={() => setShowImg(w.picture)}
                aria-label={`Open picture of ${w.name}`}
                sx={{
                  width: 96,
                  height: 96,
                  backgroundColor: tokens.bgRaised,
                  backgroundImage: `url(${w.picture})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
            ) : null}
            <Box
              sx={{
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.25,
              }}
            >
              <Box sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                {w.is_done ? (
                  <Box component="span" sx={{ color: tokens.green }}>
                    [✓]{' '}
                  </Box>
                ) : null}
                {w.name}
              </Box>
              <Box sx={{ color: tokens.accent, fontSize: 13 }}>
                {w.price_from}–{w.price_to} грн
              </Box>
              <Box sx={{ color: tokens.textDim, fontSize: 12 }}>
                {dayjs(w.created_at).format('YYYY-MM-DD')}
              </Box>
              <Box sx={{ display: 'flex', gap: 0.5, mt: 'auto', ml: -0.5 }}>
                {confirmDeleteId === w.id ? (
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
                        removeWishMutation.mutate(w.id);
                      }}
                    >
                      delete for good
                    </Button>
                  </>
                ) : (
                  <>
                    <Button sx={textActionSx} onClick={() => openEditPopup(w)}>
                      edit
                    </Button>
                    {!w.is_done ? (
                      <Button
                        sx={textActionSx}
                        onClick={() => {
                          const { created_at, ...vals } = w;
                          editWishMutation.mutate({
                            ...vals,
                            is_done: true,
                          });
                        }}
                      >
                        done
                      </Button>
                    ) : null}
                    <Button
                      sx={textActionSx}
                      onClick={() => setConfirmDeleteId(w.id)}
                    >
                      delete
                    </Button>
                  </>
                )}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
      <Dialog open={!!showImg} onClose={() => setShowImg('')}>
        <img
          src={showImg}
          style={{
            maxWidth: '90vw',
            maxHeight: '90vh',
          }}
          alt="wish"
        />
      </Dialog>
      <WishEdit
        onSubmit={(val) => {
          editWishMutation.mutate(val);
        }}
        handleClose={handleCloseEdit}
        isOpen={!!wishToEdit}
        wish={wishToEdit}
      />
    </div>
  );
};

export default WishList;
