'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Bell, CreditCard, Users, Star, ShieldCheck, ArrowRight, Loader2, ShieldAlert, Gift } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import Avatar from '@/components/common/Avatar';
import { Subscription } from '@/types';

type ProfileTab = 'overview' | 'activity' | 'subscriptions';

export default function MyProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = React.useState<ProfileTab>('overview');

  const { data: subsData, isLoading: isSubsLoading } = useQuery<{ subscriptions: Subscription[] }>({
    queryKey: ['my-subscriptions'],
    queryFn: async () => {
      const res = await api.get('/users/subscriptions');
      return res.data;
    },
    enabled: !!user,
  });

  const { data: activityData, isLoading: isActivityLoading } = useQuery<{ activity: any }>({
    queryKey: ['my-activity'],
    queryFn: async () => {
      const res = await api.get('/dashboard/my-activity');
      return res.data;
    },
    enabled: !!user,
  });

  const subscriptions = subsData?.subscriptions || [];
  const activity = activityData?.activity;
  const isLoading = isSubsLoading || isActivityLoading;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-muted-foreground">You need to be logged in to view your profile.</p>
        <Link href="/login" className="px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold">
          Go to Login
        </Link>
      </div>
    );
  }

  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Star size={14} /> },
    { id: 'activity', label: 'Activity', icon: <Users size={14} /> },
    { id: 'subscriptions', label: 'Subscriptions', icon: <CreditCard size={14} /> },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row gap-5 items-start mb-8 p-6 bg-card border border-border rounded-2xl">
        <Avatar src={user.profileImage} username={user.username} size={80} />
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h1 className="text-2xl font-black">@{user.username}</h1>
            {user.isCreator && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 text-xs font-semibold">
                <ShieldCheck size={11} /> Creator
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">{user.email}</p>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div><span className="font-bold text-foreground">{subscriptions.length}</span> Subscriptions</div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/settings" className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors">
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium flex-shrink-0 transition-all ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'bg-card border border-border hover:border-purple-500/40 text-muted-foreground hover:text-foreground'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-4">
              <div className="p-5 bg-card border border-border rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <Bell size={15} className="text-purple-500" />
                  <h3 className="font-bold text-sm">Account Info</h3>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Username: <span className="font-medium text-foreground">@{user.username}</span></p>
                  <p>Email: <span className="font-medium text-foreground">{user.email}</span></p>
                  <p>Role: <span className="font-medium text-foreground">{user.isCreator ? 'Creator' : 'Fan'}</span></p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-card border border-border rounded-2xl text-center">
                <div className="text-3xl font-black text-purple-500 mb-1">{subscriptions.length}</div>
                <div className="text-xs text-muted-foreground flex items-center justify-center gap-1"><Users size={11} /> Subscriptions</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
             <div className="p-4 bg-card border border-border rounded-2xl">
                <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">All Tips</p>
                <p className="text-xl font-black">{activity?.sentTips?.length || 0}</p>
             </div>
             <div className="p-4 bg-card border border-border rounded-2xl">
                <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">Liked Posts</p>
                <p className="text-xl font-black">{activity?.likedPosts?.length || 0}</p>
             </div>
             <div className="p-4 bg-card border border-border rounded-2xl">
                <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">My Reports</p>
                <p className="text-xl font-black">{activity?.reportsFiled?.length || 0}</p>
             </div>
          </div>
        </motion.div>
      )}

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Recent Tips */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
                <Gift size={14} className="text-yellow-500" /> All Tips Sent
              </h3>
              {activity?.sentTips?.length === 0 ? (
                <p className="text-xs text-muted-foreground">No tips sent yet.</p>
              ) : (
                <div className="space-y-3">
                  {activity?.sentTips.map((tip: any) => (
                    <div key={tip.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium">to @{tip.creator.username}</span>
                      <span className="font-bold text-green-500">${tip.amount}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Liked Posts */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
                <Heart size={14} className="text-pink-500" /> Liked Posts
              </h3>
              {activity?.likedPosts?.length === 0 ? (
                <p className="text-xs text-muted-foreground">No liked posts yet.</p>
              ) : (
                <div className="space-y-3">
                  {activity?.likedPosts.map((like: any) => (
                    <div key={like.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium">@{like.post.creator.username}&apos;s post</span>
                      <Heart size={10} className="fill-pink-500 text-pink-500 opacity-50" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reports History */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
              <ShieldAlert size={14} className="text-red-500" /> Reports History (Private)
            </h3>
            {activity?.reportsFiled?.length === 0 ? (
              <p className="text-xs text-muted-foreground">No reports filed.</p>
            ) : (
              <div className="space-y-3">
                {activity?.reportsFiled.map((report: any) => (
                  <div key={report.id} className="flex items-center justify-between text-xs border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="font-medium truncate">Reported {report.targetType}: <span className="font-normal italic">&quot;{report.reason}&quot;</span></p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(report.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 font-bold uppercase text-[9px]">Filed</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-4 text-center italic">Reports are only visible to you and platform moderators. Creators are not notified of reports through personal activity.</p>
          </div>
        </motion.div>
      )}

      {/* Subscriptions */}
      {activeTab === 'subscriptions' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <h2 className="font-bold mb-4">Your Active Subscriptions ({subscriptions.length})</h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 size={24} className="animate-spin text-purple-500" />
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">💜</div>
              <h2 className="text-lg font-bold mb-2">No subscriptions yet</h2>
              <p className="text-muted-foreground text-sm mb-5">Find creators you love and subscribe to their exclusive content.</p>
              <Link href="/explore" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors">
                Explore Creators →
              </Link>
            </div>
          ) : (
            subscriptions.map((sub) => (
              <div key={sub.id} className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                  {sub.creator?.profileImage && (
                    <img src={sub.creator.profileImage} alt={sub.creator.username} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">@{sub.creator?.username}</p>
                  <p className="text-xs text-green-500 font-medium mt-0.5">Active · Since {new Date(sub.startDate).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm font-bold">${sub.creator?.subscriptionPrice}/mo</span>
                  <Link href={`/creator/${sub.creator?.username}`} className="text-xs text-purple-500 hover:underline">View profile →</Link>
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}
    </div>
  );
}
