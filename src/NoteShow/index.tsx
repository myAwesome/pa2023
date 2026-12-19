import React from 'react';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import {
  deleteNote,
  getNoteCategories,
  getNotes,
  postNote,
  editNote,
} from '../shared/api/routes';
import { NoteCategoryType, NoteType } from '../shared/types';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import AddNote from './AddNote';

type NotePatchPayload = {
  id: number;
} & Omit<NoteType, 'id' | 'note_category' | 'created_at' | 'updated_at'>;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const NoteCategoryShow = () => {
  const params = useParams();
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(
    null,
  );
  const [isAdd, setIsAdd] = React.useState(false);
  const [noteToEdit, setNoteToEdit] = React.useState<NoteType | null>(null);
  const categoriesData = useQuery({
    queryKey: ['note_categories'],
    queryFn: getNoteCategories,
  });
  const notesData = useQuery({
    queryKey: ['notes', params.id],
    queryFn: () => getNotes(params.id || 0),
  });
  const editMutation = useUpdateMutation(
    ({ id, ...vals }: NotePatchPayload) => editNote(id, vals),
    ['notes', params.id],
    'id-from-payload',
    ({ id, ...vals }: NotePatchPayload) => ({ id, ...vals }),
    () => {
      setNoteToEdit(null);
    },
  );
  const addMutation = useCreateMutation(
    (vals: NoteType) => postNote({ ...vals, note_category: Number(params.id) }),
    ['notes', params.id],
    (old: NoteType[], vals: NoteType) => [...old, vals],
    () => setIsAdd(false),
  );

  const deleteMutation = useDeleteMutation(
    (id: number) => deleteNote(id),
    ['notes', params.id],
    null,
    () => {},
  );

  const handleSubmit = (
    values: Omit<
      NoteType,
      'id' | 'note_category' | 'created_at' | 'updated_at'
    >,
  ) => {
    if (isAdd) {
      addMutation.mutate(values);
      return;
    }

    if (!noteToEdit?.id) {
      return;
    }

    editMutation.mutate({ id: noteToEdit.id, ...values });
  };

  const handleCancel = () => {
    setIsAdd(false);
    setNoteToEdit(null);
  };

  const notes: NoteType[] = Array.isArray(notesData.data) ? notesData.data : [];
  const category = (
    Array.isArray(categoriesData.data) ? categoriesData.data : []
  ).find((c: NoteCategoryType) => String(c.id) === String(params.id));

  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader
        title={
          <>
            <Box
              component={RouterLink}
              to="/notes"
              sx={{
                color: tokens.textDim,
                textDecoration: 'none',
                fontWeight: 400,
                '&:hover': { color: tokens.accent },
              }}
            >
              notes /
            </Box>{' '}
            {category?.name || ''}
          </>
        }
        meta={`${notes.length} notes`}
        actions={
          <Button
            variant="contained"
            onClick={() => {
              setIsAdd(true);
              setNoteToEdit(null);
            }}
          >
            + add
          </Button>
        }
      />
      {notesData.isLoading ? (
        <Box sx={{ color: tokens.textDim }}>loading…</Box>
      ) : (
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {notes.map((note, index) => (
            <Box
              component="li"
              key={note.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: '32px 1fr',
                columnGap: 1.5,
                py: 2,
                borderBottom: `1px solid ${tokens.divider}`,
              }}
            >
              <Box sx={{ color: tokens.textDim, fontSize: 13, pt: '2px' }}>
                {String(index + 1).padStart(2, '0')}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Box
                  sx={{
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    lineHeight: 1.65,
                  }}
                >
                  {note.body}
                </Box>
                <Box
                  sx={{
                    mt: 1,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    columnGap: 1.5,
                    fontSize: 12,
                    color: tokens.textDim,
                  }}
                >
                  <span>
                    {formatDate(note.created_at)}
                    {note.updated_at &&
                    formatDate(note.updated_at) !== formatDate(note.created_at)
                      ? ` · edited ${formatDate(note.updated_at)}`
                      : ''}
                  </span>
                  <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
                    {confirmDeleteId === note.id ? (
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
                            deleteMutation.mutate(note.id);
                          }}
                        >
                          delete for good
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          sx={textActionSx}
                          onClick={() => setNoteToEdit(note)}
                        >
                          edit
                        </Button>
                        <Button
                          sx={textActionSx}
                          onClick={() => setConfirmDeleteId(note.id)}
                        >
                          delete
                        </Button>
                      </>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
      <AddNote
        isOpen={isAdd || !!noteToEdit}
        handleSubmit={handleSubmit}
        handleCancel={handleCancel}
        initialValue={noteToEdit?.body || ''}
      />
    </Box>
  );
};

export default NoteCategoryShow;
