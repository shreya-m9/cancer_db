import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ChartsProvider } from './context/ChartsProvider';
import { FiltersProvider } from './context/FiltersProvider';
import './styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,                    // one retry for network blips; 4xx errors won't fix themselves
      refetchOnWindowFocus: false, // data only changes when the DB is reset
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <FiltersProvider>
        <ChartsProvider>
          <App />
        </ChartsProvider>
      </FiltersProvider>
    </QueryClientProvider>
  </StrictMode>,
);
