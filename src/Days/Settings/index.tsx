import React from 'react';
import { Stack } from '@mui/material';
import LabelsSettings from './LabelsSettings';
import PeriodSettings from './PeriodSettings';
import PhotosSettings from './PhotosSettings';
import AppsSettings from './AppsSettings';
import SecuritySettings from './SecuritySettings';

const DaysSettings = () => {
  return (
    <Stack direction="column" gap={2}>
      <PhotosSettings />
      <LabelsSettings />
      <PeriodSettings />
      <AppsSettings />
      <SecuritySettings />
    </Stack>
  );
};

export default DaysSettings;
