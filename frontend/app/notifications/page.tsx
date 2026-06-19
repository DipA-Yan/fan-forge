'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Notification } from '@/types';
import { formatRelativeTime } from '@/lib/utils';

const notifIcon = (type: string) => {
  if (type === 'new_subscriber') return '🔔';
  if (type === 'new_tip') return '💰';
  if (type === 'new_comment') return '💬';
  if (type === 'new_message') return '✉️';
  return '📌';
};

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ notifications: Notification[]; unreadCount: number }>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/users/notifications');
      return res.data;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id?: string) => {
      if (id) {
        await api.put(`/users/notifications/${id}/read`);
      } else {
        await api.put('/users/notifications/read-all');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'count'] });
    },
  });

  const notifications: Notification[] = data?.notifications || [];
  const unread = data?.unreadCount || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={28} className="animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Bell size={20} className="text-purple-500" />
          <h1 className="text-2xl font-black">Notifications</h1>
          {unread > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-pink-500 text-white text-xs font-bold">{unread}</span>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={() => markReadMutation.mutate(undefined)}
            className="flex items-center gap-1.5 text-sm text-purple-500 hover:text-purple-600 font-medium"
          >
            <BellOff size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔔</div>
          <h2 className="text-xl font-bold mb-2">No notifications yet</h2>
          <p className="text-muted-foreground text-sm">When fans subscribe, tip, or comment, you'll see it here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif, i) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => {
                if (!notif.isRead) markReadMutation.mutate(notif.id);
              }}
              className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                !notif.isRead
                  ? 'bg-purple-500/5 border-purple-500/20 hover:border-purple-500/40'
                  : 'bg-card border-border hover:bg-accent'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-base flex-shrink-0">
                {notifIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-snug">{notif.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatRelativeTime(notif.createdAt)}</p>
              </div>
              {!notif.isRead && <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
