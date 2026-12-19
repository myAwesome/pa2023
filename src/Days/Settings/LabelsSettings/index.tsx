import React, { FormEvent } from 'react';
import { TextField, Button, Typography, Box, Popover } from '@mui/material';
import Grid from '@mui/material/Grid';
import { textActionSx, tokens } from '../../../shared/config/theme';
import { useQuery } from '@tanstack/react-query';
import PostLabel from '../../PostLabel';
import ColorPicker from '../../../shared/components/ColorPicker';
import {
  deleteLabel,
  getLabels,
  postLabel,
  putLabel,
} from '../../../shared/api/routes';
import { useUpdateMutation } from '../../../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../../../shared/hooks/useDeleteMutation';
import { useCreateMutation } from '../../../shared/hooks/useCreateMutation';
import { LabelType } from '../../../shared/types';

type LabelPatchPayload = {
  id: number;
  name: string;
  color: string;
  color_active: string;
  emoji: string | null;
};

const LabelsSettings = () => {
  const [activeLabels, setActiveLabels] = React.useState<number[]>([]);
  const [anchorEl, setAnchorEl] = React.useState<HTMLDivElement | null>(null);
  const [itemToDelete, setItemToDelete] = React.useState<number | null>(null);
  const [isAdd, setIsAdd] = React.useState(false);
  const [newLabelName, setNewLabelName] = React.useState('');
  const [newLabelColor, setNewLabelColor] = React.useState<
    [string, string] | []
  >([]);
  const [isNewLabelActive, setIsNewLabelActive] = React.useState(false);
  const [labelToEdit, setLabelToEdit] = React.useState<number | null>(null);
  const [newLabelEmoji, setNewLabelEmoji] = React.useState('');
  const [isEdit, setIsEdit] = React.useState(false);
  const labelsData = useQuery({
    queryKey: ['labels'],
    queryFn: getLabels,
  });

  const editLabelMutation = useUpdateMutation(
    ({ id, ...values }: LabelPatchPayload) => putLabel(id, values),
    ['labels'],
    'id-from-payload',
    ({ id, ...values }: LabelPatchPayload) => ({ id, ...values }),
    () => {
      setIsEdit(false);
      setNewLabelName('');
      setNewLabelColor([]);
      setNewLabelEmoji('');
      setIsNewLabelActive(false);
    },
  );
  const addLabelMutation = useCreateMutation(
    () =>
      postLabel({
        name: newLabelName,
        color: newLabelColor[0],
        color_active: newLabelColor[1],
        emoji: newLabelEmoji || null,
      }),
    ['labels'],
    (old: LabelType[]) => [
      ...old,
      {
        id: 'new',
        name: newLabelName,
        color: newLabelColor[0],
        color_active: newLabelColor[1],
        emoji: newLabelEmoji || null,
      },
    ],
  );
  const deleteLabelMutation = useDeleteMutation(
    () => deleteLabel(itemToDelete || 0),
    ['labels'],
    itemToDelete,
  );

  const handleLabelClick = (
    e: React.MouseEvent<HTMLDivElement>,
    isActive: boolean,
    labelId: number,
  ) => {
    const newLabels = isActive
      ? activeLabels.filter((l) => l !== labelId)
      : [...activeLabels, labelId];
    setActiveLabels(newLabels);
    setAnchorEl(e.currentTarget);
    setItemToDelete(labelId);
    setLabelToEdit(labelId);
  };

  const handleLabelEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!labelToEdit) {
      return;
    }
    editLabelMutation.mutate({
      id: labelToEdit,
      name: newLabelName,
      color: newLabelColor[0],
      color_active: newLabelColor[1],
      emoji: newLabelEmoji || null,
    });
  };

  const handleLabelAdd = (e: FormEvent) => {
    e.preventDefault();
    addLabelMutation.mutate('');
  };

  const handleClose = () => {
    setItemToDelete(null);
    setAnchorEl(null);
  };

  const cancelForm = () => {
    setItemToDelete(null);
    setLabelToEdit(null);
    setAnchorEl(null);
    setIsAdd(false);
    setIsEdit(false);
    setNewLabelName('');
    setNewLabelColor([]);
    setNewLabelEmoji('');
    setIsNewLabelActive(false);
  };

  const handleLabelEditClick = () => {
    const editLabel = labelsData.data.find(
      (l: LabelType) => l.id === labelToEdit,
    );
    setIsEdit(true);
    setIsAdd(false);
    setNewLabelName(editLabel.name);
    setNewLabelColor([editLabel.color, editLabel.color_active]);
    setNewLabelEmoji(editLabel.emoji || '');
  };

  const handleAddClicked = () => {
    setIsAdd(true);
    setIsEdit(false);
    setLabelToEdit(null);
    setNewLabelName('');
    setNewLabelColor([]);
    setNewLabelEmoji('');
    setIsNewLabelActive(false);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        {(labelsData.data || []).map((l: LabelType) => (
          <PostLabel
            key={l.id}
            label={l}
            isActive={activeLabels.includes(l.id)}
            onClick={(e, active) => handleLabelClick(e, active, l.id)}
          />
        ))}
        <Button sx={{ ...textActionSx, ml: 1 }} onClick={handleAddClicked}>
          + add
        </Button>
      </Grid>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.5, p: 1 }}>
          <Button sx={textActionSx} onClick={handleLabelEditClick}>
            edit
          </Button>
          <Button
            sx={{ ...textActionSx, color: tokens.red }}
            onClick={() => deleteLabelMutation.mutate(undefined)}
          >
            delete
          </Button>
        </Box>
      </Popover>
      {(isAdd || isEdit) && (
        <Grid size={12}>
          <form onSubmit={isAdd ? handleLabelAdd : handleLabelEdit}>
            <Grid container spacing={3} justifyContent="space-between">
              <Grid>
                <TextField
                  name="labelName"
                  variant="standard"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  label="name"
                />
              </Grid>
              <Grid>
                <TextField
                  name="labelEmoji"
                  variant="standard"
                  value={newLabelEmoji}
                  onChange={(e) => setNewLabelEmoji(e.target.value)}
                  label="emoji"
                  inputProps={{ maxLength: 2 }}
                />
              </Grid>
              <Grid>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  color
                </Typography>
                <ColorPicker
                  value={newLabelColor}
                  onChange={(val) => setNewLabelColor(val)}
                />
              </Grid>
              <Grid>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  preview
                </Typography>
                <PostLabel
                  key="new-label"
                  label={
                    {
                      id: -1,
                      name: newLabelName,
                      color: newLabelColor[0],
                      color_active: newLabelColor[1],
                    } as LabelType
                  }
                  isActive={isNewLabelActive}
                  onClick={() => setIsNewLabelActive(!isNewLabelActive)}
                />
              </Grid>
              <Grid>
                <Button onClick={cancelForm} sx={{ color: 'text.secondary' }}>
                  cancel
                </Button>
                <Button type="submit" variant="contained">
                  save
                </Button>
              </Grid>
            </Grid>
          </form>
        </Grid>
      )}
    </Grid>
  );
};

export default LabelsSettings;
