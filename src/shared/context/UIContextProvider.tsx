import React, { PropsWithChildren, useMemo, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import theme from '../config/theme';
import UIContext from './UIContext';

const UIContextProvider = ({ children }: PropsWithChildren) => {
  const [error, setError] = useState('');

  const uiContextValue = useMemo(() => ({ error, setError }), [error]);

  return (
    <UIContext.Provider value={uiContextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </UIContext.Provider>
  );
};

export default UIContextProvider;
