import React from 'react';
import { TextField, Checkbox, FormControlLabel } from '@mui/material';
import { FormActions, FormRow } from '../../shared/components/FormRow';
import { ProjectType } from '../../shared/types';

type Props = {
  handleSubmit: (vals: Omit<ProjectType, 'id' | 'created_at'>) => void;
  initialValues: ProjectType | null;
  handleCancel: () => void;
};

const AddProject = ({ handleSubmit, initialValues, handleCancel }: Props) => {
  const [values, setValues] = React.useState(
    initialValues || {
      title: '',
      description: '',
      archived: false,
      created_at: '',
    },
  );

  React.useEffect(() => {
    setValues(
      initialValues || {
        title: '',
        description: '',
        archived: false,
        created_at: '',
      },
    );
  }, [initialValues]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const { created_at, ...vals } = values;
        handleSubmit(vals);
      }}
    >
      <FormRow>
        <TextField
          name="title"
          label="title"
          autoFocus
          value={values.title}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
        <TextField
          name="description"
          label="description"
          value={values.description}
          onChange={(e) =>
            setValues({ ...values, description: e.target.value })
          }
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={!!values.archived}
              onChange={() =>
                setValues({ ...values, archived: !values.archived })
              }
            />
          }
          label="archived"
        />
        <FormActions onCancel={handleCancel} saveDisabled={!values.title} />
      </FormRow>
    </form>
  );
};

export default AddProject;
