import React from 'react';
import { Stack } from '@mui/material';
import Panel from '../../shared/components/Panel';
import LabelsSettings from './LabelsSettings';
import PeriodSettings from './PeriodSettings';
import PhotosSettings from './PhotosSettings';
import AppsSettings from './AppsSettings';
import SecuritySettings from './SecuritySettings';

const DaysSettings = () => {
  return (
    <Stack direction="column" gap={4} sx={{ maxWidth: 900, pt: 1.5 }}>
      <Panel title="labels">
        <LabelsSettings />
      </Panel>
      <Panel title="periods">
        <PeriodSettings />
      </Panel>
      <Panel title="apps">
        <AppsSettings />
      </Panel>
      <Panel title="media">
        <PhotosSettings />
      </Panel>
      <Panel title="security">
        <SecuritySettings />
      </Panel>
    </Stack>
  );
};

export default DaysSettings;
