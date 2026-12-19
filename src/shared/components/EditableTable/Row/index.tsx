import React from 'react';
import PropTypes from 'prop-types';
import { Box, TableCell, TableRow, Button } from '@mui/material';
import { textActionSx, tokens } from '../../../config/theme';
import { MutationFunction, QueryKey } from '@tanstack/react-query';
import { useDeleteMutation } from '../../../hooks/useDeleteMutation';
import { ColumnType, TableItemType } from '../../../types/table';

type Props = {
  item: TableItemType;
  columns: ColumnType[];
  invalidateQueries: QueryKey;
  onEditClicked: () => void;
  deleteMutationFn: MutationFunction<any, any>;
};

const Row = ({
  item,
  onEditClicked,
  deleteMutationFn,
  invalidateQueries,
  columns,
}: Props) => {
  const [isDelete, setIsDelete] = React.useState(false);
  const deleteMutation = useDeleteMutation(
    deleteMutationFn,
    invalidateQueries,
    null,
    () => {
      setIsDelete(false);
    },
    undefined,
    (val: any) => val,
  );
  return isDelete ? (
    <TableRow>
      <TableCell colSpan={columns.length + 1}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Box component="span" sx={{ color: tokens.red, mr: 'auto' }}>
            delete this row? it can&apos;t be undone.
          </Box>
          <Button sx={textActionSx} onClick={() => setIsDelete(false)}>
            keep
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => deleteMutation.mutate(item.id)}
          >
            delete
          </Button>
        </Box>
      </TableCell>
    </TableRow>
  ) : (
    <TableRow key={item.id}>
      {columns.map((col) => (
        <TableCell key={`show-${col.name}`}>
          {col.render ? col.render(item, col) : item[col.name]}
        </TableCell>
      ))}
      <TableCell>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Button sx={textActionSx} onClick={onEditClicked}>
            edit
          </Button>
          <Button sx={textActionSx} onClick={() => setIsDelete(true)}>
            delete
          </Button>
        </Box>
      </TableCell>
    </TableRow>
  );
};

Row.propTypes = {
  item: PropTypes.object,
  onEditClicked: PropTypes.func,
  deleteMutationFn: PropTypes.func,
  invalidateQueries: PropTypes.arrayOf(PropTypes.string),
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      label: PropTypes.string,
      type: PropTypes.string,
    }),
  ),
};

export default Row;
