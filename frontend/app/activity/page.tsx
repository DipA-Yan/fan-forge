'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Gift, CreditCard, ChevronRight, ArrowRight, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/common/Avatar';
import { formatDate, formatCurrency } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface Activity {
  sentTips: any[];
  activeSubscriptions: any[];
  likedPosts: any[];
  reportsFiled: any[];
}

export default function ActivityPage() {
  const { user } = useAuth();
  
  const [showAllSubs, setShowAllSubs] = React.useState(false);
  const [showAllTips, setShowAllTips] = React.useState(false);
  const [showAllLikes, setShowAllLikes] = React.useState(false);
  const [showAllReports, setShowAllReports] = React.useState(false);

  const { data, isLoading } = useQuery<{ activity: Activity }>({
    queryKey: ['my-activity'],
    queryFn: async () => {
      const res = await api.get('/dashboard/my-activity');
      return res.data;
    },
  });

  const activity = data?.activity;

  // Skeleton section for instant layout rendering
  const ActivitySkeleton = () => (
    <div className="space-y-8 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <div className="h-5 bg-muted rounded w-40" />
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2].map((j) => (
              <div key={j} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-muted flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-muted rounded w-28" />
                  <div className="h-2.5 bg-muted rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="text-4xl font-black tracking-tight">Your Activity</h1>
        <p className="text-muted-foreground">A record of your engagement and support for creators across FanForge.</p>
      </div>

      {isLoading ? <ActivitySkeleton /> : (
      <div className="grid gap-8">
        {/* Active Subscriptions */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CreditCard size={20} className="text-purple-500" /> Active Subscriptions
            </h2>
            <Link href="/explore" className="text-sm text-purple-500 hover:underline flex items-center gap-1">
              Find more <ArrowRight size={14} />
            </Link>
          </div>

          {activity?.activeSubscriptions.length === 0 ? (
            <div className="bg-card border border-border border-dashed rounded-2xl p-8 text-center">
              <p className="text-muted-foreground text-sm">You haven&apos;t subscribed to any creators yet.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {((showAllSubs ? activity?.activeSubscriptions : activity?.activeSubscriptions?.slice(0, 4)) ?? []).map((sub: any) => (
                <Link
                  href={`/creator/${sub.creator.username}`}
                  key={sub.id}
                  className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between hover:border-purple-500/50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={sub.creator.profileImage} username={sub.creator.username} size={48} />
                    <div>
                      <p className="font-bold">@{sub.creator.username}</p>
                      <p className="text-xs text-muted-foreground">${sub.creator.subscriptionPrice}/month</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-muted-foreground group-hover:text-purple-500 transition-colors" />
                </Link>
              ))}
            </div>
          )}
          {activity?.activeSubscriptions && activity.activeSubscriptions.length > 4 && !showAllSubs && (
            <button onClick={() => setShowAllSubs(true)} className="w-full py-2.5 text-sm font-semibold text-purple-500 hover:text-purple-600 hover:bg-purple-500/10 rounded-xl transition-colors">
              View All Subscriptions
            </button>
          )}
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Recent Tips Sent */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Gift size={20} className="text-yellow-500" /> Recent Tips
            </h2>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              {activity?.sentTips.length === 0 ? (
                <p className="text-sm text-muted-foreground p-8 text-center">No tips sent yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {((showAllTips ? activity?.sentTips : activity?.sentTips?.slice(0, 3)) ?? []).map((tip: any) => (
                    <div key={tip.id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar src={tip.creator.profileImage} username={tip.creator.username} size={32} />
                        <div>
                          <p className="text-sm font-medium">to @{tip.creator.username}</p>
                          <p className="text-[10px] text-muted-foreground">{formatDate(tip.createdAt)}</p>
                        </div>
                      </div>
                      <span className="font-bold text-sm text-green-500">{formatCurrency(tip.amount)}</span>
                    </div>
                  ))}
                  {activity?.sentTips && activity.sentTips.length > 3 && !showAllTips && (
                    <button onClick={() => setShowAllTips(true)} className="w-full p-3 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors">
                      View All Tips
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Liked Posts */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Heart size={20} className="text-pink-500" /> Liked Posts
            </h2>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              {activity?.likedPosts.length === 0 ? (
                <p className="text-sm text-muted-foreground p-8 text-center">No liked posts yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {((showAllLikes ? activity?.likedPosts : activity?.likedPosts?.slice(0, 3)) ?? []).map((like: any) => (
                    <div
                      key={like.id}
                      className="p-4 flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <p className="text-sm font-medium truncate">@{like.post.creator.username}&apos;s post</p>
                        <p className="text-[10px] text-muted-foreground">{formatDate(like.createdAt)}</p>
                      </div>
                      <Heart size={14} className="fill-pink-500 text-pink-500 opacity-50" />
                    </div>
                  ))}
                  {activity?.likedPosts && activity.likedPosts.length > 3 && !showAllLikes && (
                    <button onClick={() => setShowAllLikes(true)} className="w-full p-3 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors">
                      View All Likes
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Reports Filed (Private History) */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShieldAlert size={20} className="text-red-500" /> Reports History
          </h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {activity?.reportsFiled?.length === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center">No reports filed.</p>
            ) : (
              <div className="divide-y divide-border">
                {activity?.reportsFiled.map((report) => (
                  <div key={report.id} className="p-4 flex items-center justify-between">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-medium">
                        Reported {report.targetType}{report.targetInfo ? ` (@${report.targetInfo.username})` : ''}: 
                        <span className="text-muted-foreground font-normal italic"> &quot;{report.reason}&quot;</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground">{formatDate(report.createdAt)}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-600 uppercase">Filed</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      )}
    </div>
  );
}
