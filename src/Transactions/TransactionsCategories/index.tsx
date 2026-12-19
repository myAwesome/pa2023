import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Box,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Button from '@mui/material/Button';
import { textActionSx } from '../../shared/config/theme';
import Panel from '../../shared/components/Panel';
import ListRow, { RowList } from '../../shared/components/ListRow';
import {
  deleteTransactionCategory,
  getTransactionsCategories,
  patchTransactionCategory,
  postTransactionsCategories,
} from '../../shared/api/routes';
import { TransactionCategoryType } from '../../shared/types';
import { useCreateMutation } from '../../shared/hooks/useCreateMutation';
import { useUpdateMutation } from '../../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../../shared/hooks/useDeleteMutation';
import TransactionsCategoriesCreate from './AddCategory';

type TransactionCategoryPatchPayload = {
  id: number;
} & Omit<TransactionCategoryType, 'id'>;

const TransactionsCategories = () => {
  const [categoryToEdit, setCategoryToEdit] =
    React.useState<TransactionCategoryType | null>(null);
  const [categoryToDelete, setCategoryToDelete] =
    React.useState<TransactionCategoryType | null>(null);
  const [isAdd, setIsAdd] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const addMutation = useCreateMutation(
    (name) => postTransactionsCategories({ name }),
    ['transactions_categories'],
    (
      old: TransactionCategoryType[],
      val: Omit<TransactionCategoryType, 'id'>,
    ) => [...old, { id: 'new', ...val }],
    () => {
      setIsAdd(false);
    },
  );
  const editMutation = useUpdateMutation(
    ({ id, ...values }: TransactionCategoryPatchPayload) =>
      patchTransactionCategory(id, values),
    ['transactions_categories'],
    'id-from-payload',
    ({ id, ...values }: TransactionCategoryPatchPayload) => ({ id, ...values }),
    () => {
      setIsEdit(false);
      setIsEdit(false);
      setCategoryToEdit(null);
    },
  );
  const deleteMutation = useDeleteMutation(
    () => deleteTransactionCategory(categoryToDelete?.id || 0),
    ['transactions_categories'],
    categoryToDelete?.id,
    () => {
      setCategoryToDelete(null);
    },
  );

  const handleSubmit = (name: string) => {
    if (isAdd) {
      addMutation.mutate(name);
      return;
    }

    if (!categoryToEdit?.id) {
      return;
    }

    editMutation.mutate({ id: categoryToEdit.id, name });
  };

  const handleEditClick = (
    e: React.MouseEvent<HTMLElement>,
    category: TransactionCategoryType,
  ) => {
    document
      .getElementsByTagName('main')[0]
      ?.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    setIsEdit(true);
    setIsAdd(false);
    setCategoryToEdit(category);
  };

  const transCatsData = useQuery({
    queryKey: ['transactions_categories'],
    queryFn: getTransactionsCategories,
    initialData: [],
  });

  const handleCancel = () => {
    setIsEdit(false);
    setIsAdd(false);
    setCategoryToDelete(null);
    setCategoryToEdit(null);
  };

  const handleAdd = () => {
    setIsAdd(true);
    setIsEdit(false);
    setCategoryToEdit(null);
  };

  const handleDeleteClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    category: TransactionCategoryType,
  ) => {
    e.stopPropagation();
    setCategoryToDelete(category);
  };

  return (
    <Box sx={{ maxWidth: 640 }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" onClick={handleAdd}>
          + add
        </Button>
      </Box>
      {isAdd || isEdit ? (
        <Panel title={isAdd ? 'new category' : 'rename'} sx={{ mb: 3 }}>
          <TransactionsCategoriesCreate
            handleCancel={handleCancel}
            handleSubmit={handleSubmit}
            initialValue={categoryToEdit?.name}
          />
        </Panel>
      ) : null}
      <RowList>
        {(transCatsData.data || []).map((c: TransactionCategoryType) => (
          <ListRow
            key={c.id}
            primary={c.name}
            meta={`#${c.id}`}
            actions={
              <>
                <Button
                  sx={textActionSx}
                  onClick={(e) => handleEditClick(e, c)}
                >
                  rename
                </Button>
                <Button
                  sx={textActionSx}
                  onClick={(e) => handleDeleteClick(e, c)}
                >
                  delete
                </Button>
              </>
            }
          />
        ))}
      </RowList>
      <Dialog
        open={!!categoryToDelete}
        fullScreen={fullScreen}
        onClose={handleCancel}
      >
        <DialogContent>
          <DialogContentText>
            Delete category “{categoryToDelete?.name}”? This can&apos;t be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} sx={{ color: 'text.secondary' }}>
            keep
          </Button>
          <Button
            onClick={() => deleteMutation.mutate(undefined)}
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

export default TransactionsCategories;
