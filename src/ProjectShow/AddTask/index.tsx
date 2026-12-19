import React from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Box } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useCreateMutation } from '../../shared/hooks/useCreateMutation';
import { postTask } from '../../shared/api/routes';
import { TasksByStatus, TaskType } from '../../shared/types';

const AddTask = () => {
  const params = useParams();
  const [newTaskName, setNewTaskName] = React.useState('');
  const createMutation = useCreateMutation(
    (data: TaskType) => postTask(data),
    ['tasks', params.id],
    (old: TasksByStatus, payload: TaskType) => ({
      ...old,
      incoming: [{ ...payload, id: 'new' }, ...old.incoming],
    }),
    () => {
      setNewTaskName('');
    },
  );
  return (
    <Box
      component="form"
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        gap: 2,
        mb: 4,
      }}
      onSubmit={(e) => {
        e.preventDefault();
        createMutation.mutate({
          body: newTaskName,
          project_id: Number(params.id),
          status: 'incoming',
        });
      }}
    >
      <TextField
        name="task"
        placeholder="new task → incoming"
        value={newTaskName}
        onChange={(e) => {
          setNewTaskName(e.target.value);
        }}
        sx={{ flex: '1 1 240px', maxWidth: 480 }}
      />
      <Button variant="contained" type="submit" disabled={!newTaskName}>
        add
      </Button>
    </Box>
  );
};

export default AddTask;
