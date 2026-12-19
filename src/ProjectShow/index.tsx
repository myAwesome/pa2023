import React, { ChangeEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Button, Divider, Menu, MenuItem, TextField } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  deleteTask,
  editTask,
  getProject,
  getTasks,
} from '../shared/api/routes';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../shared/hooks/useDeleteMutation';
import { TasksByStatus, TaskStatus, TaskType } from '../shared/types';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';
import AddTIL from './AddTIL';
import AddTask from './AddTask';

const Project = () => {
  const params = useParams();
  const [menuAnchorElement, setMenuAnchorElement] =
    React.useState<HTMLButtonElement | null>(null);
  const [pressedTask, setPressedTask] = React.useState<TaskType | null>(null);
  const [editedTask, setEditedTask] = React.useState<TaskType | null>(null);
  const [editedTaskValue, setEditedTaskValue] = React.useState<string | null>(
    null,
  );
  const [taskForModal, setTaskForModal] = React.useState<TaskType | null>(null);
  const [draggedTask, setDraggedTask] = React.useState<TaskType | null>(null);
  const [dragOverColumn, setDragOverColumn] = React.useState<TaskStatus | null>(
    null,
  );
  const projectData = useQuery({
    queryKey: ['project', params.id],
    queryFn: () => getProject(params.id!),
  });
  const tasksData = useQuery({
    queryKey: ['tasks', params.id],
    queryFn: () => getTasks(params.id!),
  });
  const editMutation = useUpdateMutation(
    ({ id, ...values }: TaskType) => editTask(id, values),
    ['tasks', params.id],
    null,
    (val: TaskType) => val,
    () => {
      setEditedTask(null);
      setEditedTaskValue(null);
    },
    ['in_progress'],
    (old: TasksByStatus, payload: TaskType) => {
      const entries = Object.entries(old);
      let taskIndex;
      let status: TaskStatus | undefined;
      for (let i = 0; i < entries.length; i++) {
        const [key, values] = entries[i];
        taskIndex = values.findIndex((t) => t.id === payload.id);
        if (taskIndex >= 0) {
          status = key as TaskStatus;
          break;
        }
      }
      if (status && taskIndex && taskIndex >= 0) {
        if (payload.archived) {
          old[status] = old[status].filter((t) => t.id !== payload.id);
        } else if (payload.status && payload.status !== status) {
          old[payload.status] = [
            ...old[payload.status],
            { ...old[status][taskIndex], ...payload },
          ];
          old[status] = old[status].filter((t) => t.id !== payload.id);
        } else {
          old[status][taskIndex] = { ...old[status][taskIndex], ...payload };
        }
      }
      return old;
    },
  );
  const deleteMutation = useDeleteMutation(
    (id: number) => deleteTask(id),
    ['tasks', params.id],
    null,
    () => {},
    ['in_progress'],
    (old: TasksByStatus, id: number) => {
      Object.keys(old).forEach((key) => {
        old[key as TaskStatus] = old[key as TaskStatus].filter(
          (t) => t.id !== id,
        );
      });
      return old;
    },
  );

  const handleMenuClose = () => {
    setPressedTask(null);
    setMenuAnchorElement(null);
  };

  const handleMoreClick = (task: TaskType, element: HTMLButtonElement) => {
    setPressedTask(task);
    setMenuAnchorElement(element);
  };

  const handleStatusChange = (task: TaskType, status: TaskStatus) => {
    handleMenuClose();
    editMutation.mutate({ id: task.id, status });
  };

  const handleEdit = (task: TaskType) => {
    handleMenuClose();
    setEditedTask(task);
    setEditedTaskValue(task.body);
  };

  const handleArchive = (task: TaskType) => {
    handleMenuClose();
    editMutation.mutate({ id: task.id, archived: true });
  };

  const handleDelete = (task: TaskType) => {
    handleMenuClose();
    deleteMutation.mutate(task.id);
  };

  const handleChangePriority = (task: TaskType, increment: number) => {
    handleMenuClose();
    editMutation.mutate({ id: task.id, priority: task.priority + increment });
  };

  const handleOpenTILModal = (task: TaskType) => {
    handleMenuClose();
    setTaskForModal(task);
  };

  const handleCloseTILModal = () => {
    setTaskForModal(null);
  };

  const handleChangeTask = (e: ChangeEvent<HTMLInputElement>) => {
    setEditedTaskValue(e.target.value);
  };

  const handleSubmitTaskEdit = () => {
    editMutation.mutate({ id: editedTask!.id, body: editedTaskValue });
  };

  const handleDragStart = (e: React.DragEvent, task: TaskType) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id.toString());
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(status);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (draggedTask && draggedTask.status !== status) {
      editMutation.mutate({ id: draggedTask.id, status });
    }

    setDraggedTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const columnLabel: Record<string, string> = {
    [TaskStatus.INCOMING]: 'incoming',
    [TaskStatus.TODO]: 'todo',
    [TaskStatus.IN_PROGRESS]: 'doing',
    [TaskStatus.DONE]: 'done',
  };

  if (projectData.isLoading) {
    return <Box sx={{ color: tokens.textDim }}>loading…</Box>;
  }

  return (
    <Box>
      <PageHeader
        title={
          <>
            <Box
              component={RouterLink}
              to="/projects"
              sx={{
                color: tokens.textDim,
                textDecoration: 'none',
                fontWeight: 400,
                '&:hover': { color: tokens.accent },
              }}
            >
              projects /
            </Box>{' '}
            {projectData.data?.title}
          </>
        }
        meta={projectData.data?.description}
      />
      <AddTask />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 3,
          alignItems: 'start',
        }}
      >
        {Object.keys(tasksData.data || {}).map((key) => {
          const tasks = tasksData.data?.[key as TaskStatus] || [];
          return (
            <Panel
              key={key}
              title={`${columnLabel[key] || key} · ${tasks.length}`}
              sx={{
                minHeight: { sm: 160 },
                px: 1,
                pb: 1,
                gap: 0,
                borderColor:
                  dragOverColumn === key ? tokens.accent : tokens.borderStrong,
                transition: 'border-color 0.15s ease',
              }}
            >
              <Box
                onDragOver={(e) => handleDragOver(e, key as TaskStatus)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, key as TaskStatus)}
                sx={{ minHeight: 48, display: 'flex', flexDirection: 'column' }}
              >
                {tasks.map((task) => (
                  <Box
                    key={task.id}
                    draggable={editedTask?.id !== task.id}
                    onDragStart={(e) => handleDragStart(e, task)}
                    onDragEnd={handleDragEnd}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 0.5,
                      px: 1,
                      py: 0.75,
                      borderBottom: `1px solid ${tokens.divider}`,
                      '&:last-of-type': { borderBottom: 0 },
                      wordBreak: 'break-word',
                      cursor: editedTask?.id === task.id ? 'default' : 'grab',
                      opacity: draggedTask?.id === task.id ? 0.5 : 1,
                      '&:active': { cursor: 'grabbing' },
                      '&:hover': { backgroundColor: tokens.bgRaised },
                    }}
                  >
                    {editedTask?.id === task.id ? (
                      <Box
                        component="form"
                        onSubmit={(e: React.FormEvent) => {
                          e.preventDefault();
                          handleSubmitTaskEdit();
                        }}
                        sx={{ display: 'flex', gap: 1, flex: 1 }}
                      >
                        <TextField
                          autoFocus
                          fullWidth
                          value={editedTaskValue}
                          onChange={handleChangeTask}
                        />
                        <Button type="submit" sx={textActionSx}>
                          save
                        </Button>
                      </Box>
                    ) : (
                      <>
                        <Box
                          component="span"
                          sx={{
                            flex: 1,
                            fontSize: 14,
                            lineHeight: 1.5,
                            pt: '3px',
                            color:
                              key === TaskStatus.DONE
                                ? tokens.textDim
                                : tokens.text,
                          }}
                        >
                          {task.body}
                        </Box>
                        <Button
                          aria-label="task actions"
                          onClick={(event) =>
                            handleMoreClick(task, event.currentTarget)
                          }
                          sx={{ ...textActionSx, flex: 'none' }}
                        >
                          [⋯]
                        </Button>
                      </>
                    )}
                  </Box>
                ))}
                {!tasks.length ? (
                  <Box
                    sx={{ px: 1, py: 1, fontSize: 12, color: tokens.textDim }}
                  >
                    empty
                  </Box>
                ) : null}
              </Box>
            </Panel>
          );
        })}
      </Box>
      <Menu
        anchorEl={menuAnchorElement}
        open={Boolean(menuAnchorElement)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleOpenTILModal(pressedTask!)}>
          today I learned…
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleChangePriority(pressedTask!, 1)}>
          ↑ priority up
        </MenuItem>
        <MenuItem onClick={() => handleChangePriority(pressedTask!, -1)}>
          ↓ priority down
        </MenuItem>
        <Divider />
        {[
          TaskStatus.INCOMING,
          TaskStatus.TODO,
          TaskStatus.IN_PROGRESS,
          TaskStatus.DONE,
        ].map((status) => (
          <MenuItem
            key={status}
            selected={pressedTask?.status === status}
            onClick={() => handleStatusChange(pressedTask!, status)}
          >
            → {columnLabel[status]}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem onClick={() => handleEdit(pressedTask!)}>edit</MenuItem>
        <MenuItem onClick={() => handleArchive(pressedTask!)}>archive</MenuItem>
        <MenuItem
          onClick={() => handleDelete(pressedTask!)}
          sx={{ color: tokens.red }}
        >
          delete
        </MenuItem>
      </Menu>
      <AddTIL
        isOpen={Boolean(taskForModal)}
        handleClose={handleCloseTILModal}
        task={taskForModal}
        projectId={params.id || ''}
      />
    </Box>
  );
};

export default Project;
