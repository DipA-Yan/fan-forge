'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Users, Star, FileText, TrendingUp, BarChart2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import StatsCard from '@/components/dashboard/StatsCard';
import RevenueChart from '@/components/dashboard/RevenueChart';
import SubscriberChart from '@/components/dashboard/SubscriberChart';
import Avatar from '@/components/common/Avatar';
import { formatDate, formatCurrency, formatRelativeTime } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface DashboardStats {
  totalSubscribers: number;
  monthlyEarnings: number;
  tipsReceived: number;
  totalPosts: number;
}

interface RecentSubscriber {
  id: string;
  startDate: string;
  subscriber: { id: string; username: string; profileImage?: string };
}

interface RecentTip {
  id: string;
  amount: number;
  message?: string;
  createdAt: string;
  sender: { id: string; username: string; profileImage?: string };
}

interface Post {
  id: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  caption?: string;
  isLocked: boolean;
  visibility: string;
  price?: number | null;
}

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: statsData, isLoading: statsLoading } = useQuery<{ stats: DashboardStats }>({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats');
      return res.data;
    },
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const { data: subscribersData, isLoading: subsLoading } = useQuery<{ subscribers: RecentSubscriber[] }>({
    queryKey: ['dashboard', 'subscribers'],
    queryFn: async () => {
      const res = await api.get('/dashboard/recent-subscribers');
      return res.data;
    },
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const { data: tipsData, isLoading: tipsLoading } = useQuery<{ tips: RecentTip[] }>({
    queryKey: ['dashboard', 'tips'],
    queryFn: async () => {
      const res = await api.get('/dashboard/recent-tips');
      return res.data;
    },
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const { data: revenueData, isLoading: revenueLoading } = useQuery<{ revenue: any[] }>({
    queryKey: ['dashboard', 'revenue'],
    queryFn: async () => {
      const res = await api.get('/dashboard/revenue');
      return res.data;
    },
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const { data: growthData, isLoading: growthLoading } = useQuery<{ growth: any[] }>({
    queryKey: ['dashboard', 'growth'],
    queryFn: async () => {
      const res = await api.get('/dashboard/subscriber-growth');
      return res.data;
    },
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const { data: postsData } = useQuery<{ posts: Post[] }>({
    queryKey: ['dashboard', 'posts'],
    queryFn: async () => {
      const res = await api.get(`/posts/creator/${user?.username}`);
      return res.data;
    },
    enabled: !!user?.username,
    staleTime: 300000,
    refetchInterval: 30000,
  });

  const stats = statsData?.stats;
  const recentSubscribers = subscribersData?.subscribers || [];
  const recentTips = tipsData?.tips || [];
  const myPosts = postsData?.posts || [];
  const revenue = revenueData?.revenue || [];
  const growth = growthData?.growth || [];

  const [showAllSubs, setShowAllSubs] = React.useState(false);
  const [showAllTips, setShowAllTips] = React.useState(false);

  // Skeleton box helper for charts
  const ChartSkeleton = () => (
    <div className="w-full h-64 rounded-xl bg-muted/40 animate-pulse flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-purple-500/40" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black">Creator Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Welcome back, @{user?.username || 'Creator'}</p>
        </div>
        <Link
          href="/upload"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-foreground text-background font-semibold hover:opacity-90 transition-opacity text-sm"
        >
          + New Post
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Subscribers', value: (stats?.totalSubscribers || 0).toLocaleString(), icon: Users, gradient: 'bg-gradient-to-br from-purple-600 to-purple-900 border-0' },
          { title: 'Monthly Earnings', value: formatCurrency(stats?.monthlyEarnings || 0), icon: DollarSign, gradient: 'bg-gradient-to-br from-pink-600 to-rose-900 border-0' },
          { title: 'Tips Received', value: formatCurrency(stats?.tipsReceived || 0), icon: Star, gradient: 'bg-gradient-to-br from-amber-600 to-orange-900 border-0' },
          { title: 'Total Posts', value: (stats?.totalPosts || 0).toString(), icon: FileText },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <StatsCard title={s.title} value={s.value} icon={s.icon} gradient={s.gradient} />
          </motion.div>
        ))}
      </div>

        {/* Charts — skeleton while loading */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-purple-500" />
              <h2 className="font-bold text-sm">Revenue (Last 12 Months)</h2>
            </div>
            {revenueLoading ? <ChartSkeleton /> : <RevenueChart data={revenue} />}
          </div>
          <div className="bg-card border border-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 size={16} className="text-purple-500" />
              <h2 className="font-bold text-sm">Subscriber Growth</h2>
            </div>
            {growthLoading ? <ChartSkeleton /> : <SubscriberChart data={growth} />}
          </div>
        </div>

      {/* Recent activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2 text-sm">
            <Users size={14} className="text-purple-500" /> Recent Subscribers
          </h2>
          {recentSubscribers.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No subscribers yet</p>
          ) : (
            <div className="space-y-3">
              {(showAllSubs ? recentSubscribers : recentSubscribers.slice(0, 3)).map((sub) => (
                <Link href={`/creator/${sub.subscriber.username}`} key={sub.id} className="flex items-center gap-3 hover:bg-accent hover:-mx-2 hover:px-2 py-1.5 rounded-xl transition-all -my-1.5">
                  <Avatar src={sub.subscriber.profileImage} username={sub.subscriber.username} size={34} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">@{sub.subscriber.username}</p>
                    <p className="text-xs text-muted-foreground">{formatRelativeTime(sub.startDate)}</p>
                  </div>
                </Link>
              ))}
              {recentSubscribers.length > 3 && !showAllSubs && (
                <button onClick={() => setShowAllSubs(true)} className="w-full mt-2 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-xl transition-colors">
                  View All Subscribers
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2 text-sm">
            <Star size={14} className="text-yellow-500" /> Recent Tips
          </h2>
          {recentTips.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No tips received yet</p>
          ) : (
            <div className="space-y-3">
              {(showAllTips ? recentTips : recentTips.slice(0, 3)).map((tip) => (
                <Link href={`/creator/${tip.sender.username}`} key={tip.id} className="flex items-center gap-3 hover:bg-accent hover:-mx-2 hover:px-2 py-1.5 rounded-xl transition-all -my-1.5">
                  <Avatar src={tip.sender.profileImage} username={tip.sender.username} size={34} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">@{tip.sender.username}</p>
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400">+{formatCurrency(tip.amount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      {tip.message ? (
                        <p className="text-xs text-muted-foreground italic truncate max-w-[140px]">&quot;{tip.message}&quot;</p>
                      ) : (
                        <span />
                      )}
                      <p className="text-[10px] text-muted-foreground">{formatRelativeTime(tip.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              ))}
              {recentTips.length > 3 && !showAllTips && (
                <button onClick={() => setShowAllTips(true)} className="w-full mt-2 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-xl transition-colors">
                  View All Tips
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* My Posts */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-bold mb-4 flex items-center gap-2 text-sm">
          <FileText size={14} className="text-purple-500" /> My Posts
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {myPosts.map((post) => (
            <div key={post.id} className="relative aspect-square rounded-xl overflow-hidden bg-muted group">
              {post.mediaUrl ? (
                post.mediaType === 'video' ? (
                  <video src={post.mediaUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300 pointer-events-none" muted playsInline loop autoPlay />
                ) : (
                  <img src={post.mediaUrl} alt={post.caption || ''} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" />
                )
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-900/80 to-indigo-900/80 flex items-center justify-center p-4">
                  <p className="text-white/90 text-xs font-medium text-center line-clamp-4 break-words">
                    {post.caption || "Text Post"}
                  </p>
                </div>
              )}
              {post.visibility === 'subscribers' && (
                <div className="absolute top-1 right-1 w-5 h-5 rounded bg-black/60 flex items-center justify-center text-[10px]" title="Subscribers Only">🔒</div>
              )}
              {post.visibility === 'paid' && (
                <div className="absolute top-1 right-1 w-5 h-5 rounded bg-purple-600 flex items-center justify-center text-[10px]" title={`One-time Paid (${formatCurrency(post.price || 0)})`}>💰</div>
              )}
            </div>
          ))}
          <Link href="/upload" className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-purple-500 flex items-center justify-center text-muted-foreground hover:text-purple-500 transition-colors text-2xl">
            +
          </Link>
        </div>
      </div>
    </div>
  );
}
