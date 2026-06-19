import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 3,  // 3 min — cached data reused across page switches
      gcTime: 1000 * 60 * 15,    // 15 min — keep in memory longer so back-navigation is instant
      retry: 0,                   // Fail fast — no hanging retries on bad network
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,   // Re-sync when internet comes back
    },
  },
});
