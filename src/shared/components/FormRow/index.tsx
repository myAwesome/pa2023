import React, { ReactNode } from 'react';
import { Box, Button } from '@mui/material';

// Fields side by side, wrapping on phones, with the actions at the end.
export const FormRow = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      gap: 2,
      '& > .MuiTextField-root, & > .MuiFormControl-root': {
        flex: '1 1 200px',
      },
    }}
  >
    {children}
  </Box>
);

type ActionsProps = {
  onCancel?: () => void;
  onDelete?: () => void;
  saveLabel?: string;
  saveDisabled?: boolean;
};

export const FormActions = ({
  onCancel,
  onDelete,
  saveLabel = 'save',
  saveDisabled,
}: ActionsProps) => (
  <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
    {onDelete ? (
      <Button color="error" onClick={onDelete}>
        delete
      </Button>
    ) : null}
    {onCancel ? (
      <Button onClick={onCancel} sx={{ color: 'text.secondary' }}>
        cancel
      </Button>
    ) : null}
    <Button variant="contained" type="submit" disabled={saveDisabled}>
      {saveLabel}
    </Button>
  </Box>
);
