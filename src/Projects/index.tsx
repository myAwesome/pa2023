import React from 'react';
import { Box, Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getProjects, postProject, putProject } from '../shared/api/routes';
import { useCreateMutation } from '../shared/hooks/useCreateMutation';
import { useUpdateMutation } from '../shared/hooks/useUpdateMutation';
import { ProjectType } from '../shared/types';
import { textActionSx, tokens } from '../shared/config/theme';
import PageHeader from '../shared/components/PageHeader';
import Panel from '../shared/components/Panel';
import ListRow, { RowList } from '../shared/components/ListRow';
import AddProject from './AddProject';

type ProjectPatchPayload = {
  id: number;
} & Omit<ProjectType, 'id' | 'created_at'>;

const Projects = () => {
  const [projectToEdit, setProjectToEdit] = React.useState<ProjectType | null>(
    null,
  );
  const [isAdd, setIsAdd] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);
  const projectsData = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });
  const addMutation = useCreateMutation(
    (values: ProjectType) => postProject(values),
    ['projects'],
    (old: ProjectType[], values: ProjectType) => [values, ...old],
    () => {
      setIsAdd(false);
    },
  );
  const editMutation = useUpdateMutation(
    ({ id, ...values }: ProjectPatchPayload) => putProject(id, values),
    ['projects'],
    'id-from-payload',
    ({ id, ...values }: ProjectPatchPayload) => ({ id, ...values }),
    () => {
      setIsEdit(false);
      setProjectToEdit(null);
    },
    ['project', projectToEdit?.id],
  );

  const handleSubmit = (values: Omit<ProjectType, 'id' | 'created_at'>) => {
    if (isAdd) {
      addMutation.mutate(values);
      return;
    }

    if (!projectToEdit?.id) {
      return;
    }

    editMutation.mutate({ id: projectToEdit.id, ...values });
  };

  const handleEditClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    project: ProjectType,
  ) => {
    e.stopPropagation();
    setIsEdit(true);
    setIsAdd(false);
    setProjectToEdit(project);
  };

  const handleCancel = () => {
    setIsEdit(false);
    setIsAdd(false);
    setProjectToEdit(null);
  };

  const handleAdd = () => {
    setIsAdd(true);
    setIsEdit(false);
    setProjectToEdit(null);
  };

  const projects: ProjectType[] = Array.isArray(projectsData.data)
    ? projectsData.data
    : [];
  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader
        title="projects"
        meta={`${projects.length} projects`}
        actions={
          <Button variant="contained" onClick={handleAdd}>
            + add
          </Button>
        }
      />
      {isAdd || isEdit ? (
        <Panel title={isAdd ? 'new project' : 'edit project'} sx={{ mb: 3 }}>
          <AddProject
            key={isAdd ? 'new' : projectToEdit?.id}
            handleSubmit={handleSubmit}
            initialValues={projectToEdit}
            handleCancel={handleCancel}
          />
        </Panel>
      ) : null}
      {projectsData.isLoading ? (
        <Box sx={{ color: tokens.textDim }}>loading…</Box>
      ) : (
        <RowList>
          {projects.map((project) => (
            <ListRow
              key={project.id}
              to={`/projects/${project.id}`}
              primary={project.title}
              secondary={project.description}
              meta={project.archived ? 'archived' : undefined}
              dim={!!project.archived}
              actions={
                <Button
                  sx={textActionSx}
                  onClick={(e) => handleEditClick(e, project)}
                >
                  edit
                </Button>
              }
            />
          ))}
        </RowList>
      )}
    </Box>
  );
};

export default Projects;
