'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export function useSubscription(creatorId?: string) {
  const queryClient = useQueryClient();

  const { data: subscriptions } = useQuery({
    queryKey: ['subscriptions', 'my'],
    queryFn: async () => {
      const res = await api.get('/subscriptions/my-subscriptions');
      return res.data.subscriptions as Array<{ creatorId: string; status: string }>;
    },
    enabled: typeof window !== 'undefined' && !!localStorage.getItem('fanforge_token'),
  });

  const isSubscribed = creatorId
    ? subscriptions?.some((s) => s.creatorId === creatorId && s.status === 'active') ?? false
    : false;

  const subscribeMutation = useMutation({
    mutationFn: async (targetCreatorId: string) => {
      const res = await api.post('/subscriptions/subscribe', { creatorId: targetCreatorId });
      return res.data;
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['creator'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (targetCreatorId: string) => {
      const res = await api.post('/subscriptions/cancel', { creatorId: targetCreatorId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['creator'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
  });

  return {
    subscriptions,
    isSubscribed,
    subscribe: subscribeMutation.mutateAsync,
    isSubscribing: subscribeMutation.isPending,
    cancel: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
  };
}
