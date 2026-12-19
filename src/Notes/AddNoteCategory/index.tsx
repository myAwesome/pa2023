import React from 'react';
import { TextField } from '@mui/material';
import { FormActions, FormRow } from '../../shared/components/FormRow';
import { NoteCategoryType } from '../../shared/types';

const initialState = { name: '', id: 0 };

type InitialValues = Omit<NoteCategoryType, 'note_count'>;

type Props = {
  handleSubmit: (val: InitialValues) => void;
  initialValues: InitialValues | null;
  handleCancel: () => void;
};

const AddNoteCategory = ({
  handleSubmit,
  initialValues,
  handleCancel,
}: Props) => {
  const [values, setValues] = React.useState(initialValues || initialState);

  React.useEffect(() => {
    setValues(initialValues || initialState);
  }, [initialValues]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(values);
        setValues(initialState);
      }}
    >
      <FormRow>
        <TextField
          name="name"
          label="name"
          autoFocus
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
        <FormActions
          onCancel={() => {
            handleCancel();
            setValues(initialState);
          }}
          saveDisabled={!values.name}
        />
      </FormRow>
    </form>
  );
};

export default AddNoteCategory;
