import React from 'react';
import { TextField, Button, Box } from '@mui/material';
import Modal from '@mui/material/Modal';
import { useUpdateMutation } from '../../shared/hooks/useUpdateMutation';
import { editTask } from '../../shared/api/routes';
import { TaskType } from '../../shared/types';
import { tokens } from '../../shared/config/theme';

type Props = {
  isOpen: boolean;
  handleClose: () => void;
  task: TaskType | null;
  projectId: string;
};

const AddTIL = ({ isOpen, handleClose, task, projectId }: Props) => {
  const [value, setValue] = React.useState(task ? task.outcome : '');
  const editMutation = useUpdateMutation(
    ({ id, ...values }: TaskType) => editTask(id, values),
    ['tasks', projectId],
    null,
    (val: TaskType) => val,
    handleClose,
    undefined,
    (old: TaskType) => old,
  );

  React.useEffect(() => {
    setValue(task ? task.outcome : '');
  }, [task]);

  const submitTIL = () => {
    editMutation.mutate({
      id: task!.id,
      outcome: value,
      today_i_learned: true,
    });
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      aria-labelledby="simple-modal-title"
      aria-describedby="simple-modal-description"
    >
      <Box
        sx={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',

          position: 'absolute',
          width: 'min(440px, calc(100vw - 32px))',
          backgroundColor: tokens.bg,
          border: `1px solid ${tokens.borderStrong}`,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box
          component="h2"
          id="simple-modal-title"
          sx={{ m: 0, fontSize: 15, fontWeight: 600 }}
        >
          <Box component="span" sx={{ color: tokens.textDim, fontWeight: 400 }}>
            today I learned ·{' '}
          </Box>
          {task ? task.body : ''}
        </Box>
        <TextField
          multiline
          name="description"
          fullWidth
          label="what did you learn?"
          minRows={3}
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={handleClose} sx={{ color: 'text.secondary' }}>
            cancel
          </Button>
          <Button variant="contained" onClick={submitTIL} disabled={!value}>
            save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddTIL;
