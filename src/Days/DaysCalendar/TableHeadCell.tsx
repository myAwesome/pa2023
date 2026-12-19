import { Box } from '@mui/material';
import { tokens } from '../../shared/config/theme';

const TableHeadCell = ({ text }: { text: string }) => {
  return (
    <Box
      component="th"
      sx={{ fontSize: 11, fontWeight: 400, color: tokens.textDim, py: 0.5 }}
    >
      {text.toLowerCase()}
    </Box>
  );
};

export default TableHeadCell;
