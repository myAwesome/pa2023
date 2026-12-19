import React from 'react';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { editUser, getUser } from '../../../shared/api/routes';
import {
  ALL_APP_KEYS,
  AppKey,
  parseUserApps,
} from '../../../shared/hooks/useUserApps';

const APP_LABELS: Record<AppKey, string> = {
  days: 'days',
  projects: 'projects',
  'last-time': 'last time',
  countdown: 'countdown',
  notes: 'notes',
  watch: 'watch',
  'world-map': 'world map',
  transactions: 'transactions',
  wishlist: 'wishlist',
};

const AppsSettings = () => {
  const queryClient = useQueryClient();

  const { data: userData } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
  });
  const enabledApps = parseUserApps(userData?.apps);

  const { mutate } = useMutation({
    mutationFn: (apps: AppKey[]) => editUser({ apps: JSON.stringify(apps) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const handleToggle = (key: AppKey) => {
    const next = enabledApps.includes(key)
      ? enabledApps.filter((k) => k !== key)
      : [...enabledApps, key];
    mutate(next);
  };

  return (
    <>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        Pick which apps show in the menu.
      </Typography>
      <FormGroup row sx={{ columnGap: 2 }}>
        {ALL_APP_KEYS.map((key) => (
          <FormControlLabel
            key={key}
            control={
              <Checkbox
                checked={enabledApps.includes(key)}
                onChange={() => handleToggle(key)}
                size="small"
              />
            }
            label={APP_LABELS[key]}
          />
        ))}
      </FormGroup>
    </>
  );
};

export default AppsSettings;
