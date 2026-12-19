import React from 'react';
import {
  Box,
  Dialog,
  useMediaQuery,
  useTheme,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
  deleteNoteCategory,
  getNoteCategories,
  postNoteCategory,
  putNoteCategory,
} from '../shared/api/routes';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import { NoteCategoryType } from '../shared/types';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';
import ListRow, { RowList } from '../shared/components/ListRow';
import AddNoteCategory from './AddNoteCategory';

type NoteCategoryPatchPayload = {
  id: number;
} & Omit<NoteCategoryType, 'id'>;

const NoteCategories = () => {
  const [isAdd, setIsAdd] = React.useState(false);
  const [noteCategoryToEdit, setNoteCategoryToEdit] =
    React.useState<NoteCategoryType | null>(null);
  const [noteCategoryToDelete, setNoteCategoryToDelete] =
    React.useState<NoteCategoryType | null>(null);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const noteCategoriesData = useQuery({
    queryKey: ['note_categories'],
    queryFn: getNoteCategories,
  });
  const addMutation = useCreateMutation(
    (val: Omit<NoteCategoryType, 'id'>) => postNoteCategory(val),
    ['note_categories'],
    (old: NoteCategoryType[], vals: NoteCategoryType) => [...old, vals],
    () => {
      setIsAdd(false);
    },
  );
  const editMutation = useUpdateMutation(
    ({ id, ...vals }: NoteCategoryPatchPayload) => putNoteCategory(id, vals),
    ['note_categories'],
    'id-from-payload',
    ({ id, ...vals }: NoteCategoryPatchPayload) => ({ id, ...vals }),
    () => {
      setNoteCategoryToEdit(null);
    },
  );

  const handleCancel = () => {
    setNoteCategoryToEdit(null);
    setNoteCategoryToDelete(null);
    setIsAdd(false);
  };

  const deleteMutation = useDeleteMutation(
    (id: number) => deleteNoteCategory(id),
    ['note_categories'],
    noteCategoryToDelete?.id,
    handleCancel,
  );

  const handleSubmit = (values: Omit<NoteCategoryType, 'note_count'>) => {
    if (isAdd) {
      addMutation.mutate({ name: values.name });
      return;
    }

    if (!noteCategoryToEdit?.id) {
      return;
    }

    editMutation.mutate({ id: noteCategoryToEdit.id, name: values.name });
  };

  const handleEditClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    note: NoteCategoryType,
  ) => {
    e.stopPropagation();
    setNoteCategoryToEdit(note);
    setIsAdd(false);
  };

  const handleDeleteClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    note: NoteCategoryType,
  ) => {
    e.stopPropagation();
    setNoteCategoryToDelete(note);
  };

  const categories: NoteCategoryType[] = Array.isArray(noteCategoriesData.data)
    ? noteCategoriesData.data
    : [];
  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader
        title="notes"
        meta={`${categories.length} categories`}
        actions={
          <Button
            variant="contained"
            onClick={() => {
              setIsAdd(true);
              setNoteCategoryToEdit(null);
            }}
          >
            + add
          </Button>
        }
      />
      {isAdd || noteCategoryToEdit ? (
        <Panel title={isAdd ? 'new category' : 'rename'} sx={{ mb: 3 }}>
          <AddNoteCategory
            handleSubmit={handleSubmit}
            initialValues={noteCategoryToEdit}
            handleCancel={handleCancel}
          />
        </Panel>
      ) : null}
      {noteCategoriesData.isLoading ? (
        <Box sx={{ color: tokens.textDim }}>loading…</Box>
      ) : (
        <RowList>
          {categories.map((category) => (
            <ListRow
              key={category.id}
              to={`/notes/${category.id}`}
              primary={category.name}
              actions={
                <>
                  <Button
                    sx={textActionSx}
                    onClick={(e) => handleEditClick(e, category)}
                  >
                    rename
                  </Button>
                  <Button
                    sx={textActionSx}
                    onClick={(e) => handleDeleteClick(e, category)}
                  >
                    delete
                  </Button>
                </>
              }
            />
          ))}
        </RowList>
      )}
      <Dialog
        open={!!noteCategoryToDelete}
        fullScreen={fullScreen}
        onClose={handleCancel}
      >
        <DialogContent>
          <DialogContentText>
            Delete “{noteCategoryToDelete?.name}” and all notes in it? This
            can&apos;t be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} sx={{ color: 'text.secondary' }}>
            keep
          </Button>
          <Button
            onClick={() => {
              deleteMutation.mutate(noteCategoryToDelete?.id);
            }}
            variant="contained"
            color="error"
          >
            delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NoteCategories;
