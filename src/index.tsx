import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import App from './App';
import theme from './shared/config/theme';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import reportWebVitals from './reportWebVitals';
import UpdateToast from './shared/components/UpdateToast';

const queryClient = new QueryClient();

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools />
    </QueryClientProvider>
  </React.StrictMode>,
);

// Shown when a new service worker is installed and waiting to take over.
let updateRoot: Root | null = null;
let isReloading = false;

const showUpdateToast = (registration: ServiceWorkerRegistration) => {
  const waitingServiceWorker = registration.waiting;
  if (!waitingServiceWorker || updateRoot) {
    return;
  }

  const reload = () => {
    if (!isReloading) {
      isReloading = true;
      window.location.reload();
    }
  };
  // Reload once the new worker has taken control of this page.
  navigator.serviceWorker.addEventListener('controllerchange', reload);

  const node = document.createElement('div');
  node.id = 'update-toast';
  document.body.appendChild(node);
  updateRoot = createRoot(node);
  updateRoot.render(
    <ThemeProvider theme={theme}>
      <UpdateToast
        onReload={() => {
          waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
        }}
        onLater={() => {
          updateRoot?.unmount();
          updateRoot = null;
          node.remove();
        }}
      />
    </ThemeProvider>,
  );
};

serviceWorkerRegistration.register({
  onUpdate: showUpdateToast,
});

reportWebVitals();
