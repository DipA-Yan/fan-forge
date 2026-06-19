'use client';

import React from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Users, Grid3X3, Calendar, DollarSign, Lock, Flag, Loader2, 
  Heart, Star, Check
} from 'lucide-react';
import VerifiedBadge from '@/components/common/VerifiedBadge';
import SubscribeButton from '@/components/common/SubscribeButton';
import TipModal from '@/components/common/TipModal';
import ReportModal from '@/components/common/ReportModal';
import PostModal from '@/components/common/PostModal';
import { formatDate, formatNumber, formatCurrency, formatRelativeTime } from '@/lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { User, Post } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';

export default function CreatorProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const username = params.username as string;
  const [tipOpen, setTipOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'posts' | 'activity'>('posts');
  const [selectedPost, setSelectedPost] = React.useState<Post | null>(null);
  const verifyAttempted = React.useRef(false);

  // Sync session on back redirect
  React.useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const isSubscribedRedirect = searchParams.get('subscribed');
    const isTipRedirect = searchParams.get('tip_success');
    const isPPVRedirect = searchParams.get('ppv_success');
    const ppvPostId = searchParams.get('postId');
    
    if (sessionId && !verifyAttempted.current && (isSubscribedRedirect || isTipRedirect || isPPVRedirect)) {
      verifyAttempted.current = true;
      const verify = async () => {
        try {
          if (isSubscribedRedirect) {
            const res = await api.post('/subscriptions/verify-session', { sessionId });
            if (res.data.subscribed) {
              toast.success('Subscription active! Welcome to the community.');
              queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
            }
          } else if (isTipRedirect) {
            const res = await api.post('/tips/verify-session', { sessionId });
            if (res.data.tipped) {
              toast.success('Tip sent successfully! Thank you for your support.');
            }
          }
          
          // Common refreshes
          queryClient.invalidateQueries({ queryKey: ['posts', 'creator', username] });
          queryClient.invalidateQueries({ queryKey: ['creator', username] });
        } catch (e) {
          console.error('Session verify failed', e);
        }
      };
      if (isSubscribedRedirect || isTipRedirect) {
        verify();
      } else if (isPPVRedirect && ppvPostId) {
        // Confirm PPV purchase after Stripe redirect
        const confirmPPV = async () => {
          try {
            const confirmRes = await api.post(`/posts/${ppvPostId}/confirm-buy`, { paymentIntentId: sessionId || 'stripe_ppv' });
          if (!confirmRes.data.alreadyOwned) {
            toast.success('Post unlocked! Enjoy 🎉');
          }
          queryClient.invalidateQueries({ queryKey: ['posts', 'creator', username] });
          queryClient.invalidateQueries({ queryKey: ['feed'] });
          queryClient.invalidateQueries({ queryKey: ['my-activity'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        } catch (e) {
          console.error('PPV confirm failed', e);
        }
      };
      confirmPPV();
    }
    
    // Clean URL
    if (sessionId || isPPVRedirect) {
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  } // <-- Added closing brace for the main if
  }, [searchParams, queryClient, username]);

  const { data: creator, isLoading: userLoading, isError } = useQuery<User>({
    queryKey: ['creator', username],
    queryFn: async () => {
      const res = await api.get(`/users/${username}`);
      return res.data.user as User;
    },
    enabled: !!username,
  });

  const { data: postsData, isLoading: postsLoading } = useQuery<{
    posts: (Post & { isBlurred: boolean })[];
    isSubscribed: boolean;
    recentActivity?: {
      type: 'like' | 'tip' | 'subscription';
      id: string;
      user: { username: string; profileImage?: string };
      amount?: number;
      message?: string;
      createdAt: string;
      postId?: string;
    }[];
  }>({
    queryKey: ['posts', 'creator', username],
    queryFn: async () => {
      const res = await api.get(`/posts/creator/${username}`);
      return res.data;
    },
    enabled: !!username,
  });

  if (userLoading || postsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        <p className="text-sm text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (isError || !creator) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-4xl">😕</div>
        <h2 className="text-xl font-bold">Creator not found</h2>
        <p className="text-muted-foreground text-sm">@{username} doesn&apos;t exist on FanForge.</p>
      </div>
    );
  }

  const posts = postsData?.posts || [];
  const categories = creator.creatorCategories?.map((c) => c.category.name) || [];

  // If this user is a Fan (not a creator), show a simple fan profile instead of the full creator layout
  if (!creator.isCreator) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-background shadow-lg mx-auto mb-4">
          {creator.profileImage ? (
            <img src={creator.profileImage} alt={creator.username} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-3xl">
              {creator.username?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <h1 className="text-2xl font-black mb-1">@{creator.username}</h1>
        <span className="inline-block px-3 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium mb-4">Fan</span>
        {creator.bio && <p className="text-muted-foreground text-sm mb-4">{creator.bio}</p>}
        <p className="text-muted-foreground text-sm">Joined {formatDate(creator.createdAt)}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Banner */}
      <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden bg-muted mb-0">
        {creator.bannerImage ? (
          <img src={creator.bannerImage} alt="Banner" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900" />
        )}
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Profile info */}
      <div className="relative px-2 pb-6 -mt-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-background shadow-lg">
              {creator.profileImage ? (
                <img src={creator.profileImage} alt={creator.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-2xl">
                  {creator.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="mb-1">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-black">@{creator.username}</h1>
                {creator.isVerified && <VerifiedBadge />}
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {categories.map((cat) => (
                  <span key={cat} className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {creator.isCreator && currentUser?.id !== creator.id && (
              <>
                <button
                  onClick={() => {
                    if (!currentUser) { router.push('/login'); return; }
                    setTipOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors flex items-center gap-1.5"
                >
                  <DollarSign size={14} /> Tip
                </button>
                <SubscribeButton creatorId={creator.id} subscriptionPrice={creator.subscriptionPrice} size="md" />
              </>
            )}
            
            {currentUser?.id !== creator.id && (
              <button
                onClick={() => {
                  if (!currentUser) { router.push('/login'); return; }
                  setReportOpen(true);
                }}
                className="px-3 py-2 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-red-500 hover:border-red-500/30 hover:bg-red-500/5 transition-all flex items-center gap-1.5"
                title="Report this user"
              >
                <Flag size={14} /> Report
              </button>
            )}

            {currentUser?.id === creator.id && (
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-1.5"
              >
                <DollarSign size={16} /> View Total Earnings
              </button>
            )}
          </div>
        </div>

        {creator.bio && (
          <p className="text-muted-foreground leading-relaxed text-sm mb-4 max-w-2xl">{creator.bio}</p>
        )}

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Users size={13} className="text-purple-500" />
            <span className="font-semibold text-foreground">{formatNumber(creator._count?.subscribers || 0)}</span> subscribers
          </div>
          <div className="flex items-center gap-1.5">
            <Grid3X3 size={13} className="text-purple-500" />
            <span className="font-semibold text-foreground">{creator._count?.posts || 0}</span> posts
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar size={13} className="text-purple-500" />
            Joined {formatDate(creator.createdAt)}
          </div>
          {creator.subscriptionPrice && (
            <div className="flex items-center gap-1.5">
              <DollarSign size={13} className="text-purple-500" />
              <span className="font-semibold text-foreground">${creator.subscriptionPrice}/mo</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex items-center gap-6 border-b border-border mt-8 mb-6">
        <button 
          onClick={() => setActiveTab('posts')}
          className={`pb-3 text-sm font-bold transition-all relative ${activeTab === 'posts' ? 'text-purple-500' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <div className="flex items-center gap-2">
            <Grid3X3 size={16} /> Posts ({posts.length})
          </div>
          {activeTab === 'posts' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />}
        </button>
        {postsData?.recentActivity !== null && postsData?.recentActivity !== undefined && (
          <button 
            onClick={() => setActiveTab('activity')}
            className={`pb-3 text-sm font-bold transition-all relative ${activeTab === 'activity' ? 'text-purple-500' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <div className="flex items-center gap-2">
              <Star size={16} /> Activity
            </div>
            {activeTab === 'activity' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />}
          </button>
        )}
      </div>

      {/* Content Area */}
      {activeTab === 'posts' ? (
        posts.length === 0 ? (
          <div className="text-center py-16 bg-card border border-border rounded-2xl">
            <div className="text-4xl mb-3">📷</div>
            <h3 className="font-bold mb-1">No posts yet</h3>
            <p className="text-muted-foreground text-sm">This creator hasn&apos;t posted anything yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                className="relative aspect-square rounded-xl overflow-hidden bg-muted group cursor-pointer"
                onClick={() => setSelectedPost(post as any)}
              >
                {/* Like Counter Overlay */}
                {post._count?.likes > 0 && (
                  <div className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md flex items-center gap-1 z-20 transition-opacity">
                    <Heart size={10} className="fill-pink-500 text-pink-500" />
                    <span className="text-white text-[10px] font-black">{post._count.likes}</span>
                  </div>
                )}

                {post.mediaUrl && !post.isBlurred ? (
                  post.mediaType === 'video' ? (
                    <video src={post.mediaUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300 pointer-events-none" muted playsInline loop autoPlay />
                  ) : (
                    <img src={post.mediaUrl} alt={post.caption || ''} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" />
                  )
                ) : post.isBlurred ? (
                  <>
                    {post.mediaUrl && <img src={post.mediaUrl} alt="" className="w-full h-full object-cover locked-media" />}
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1 z-10">
                      {post.visibility === 'paid' ? (
                        <>
                          <DollarSign size={18} className="text-white" />
                          <span className="text-white text-[10px] font-bold">Buy Post</span>
                        </>
                      ) : (
                        <>
                          <Lock size={18} className="text-white" />
                          <span className="text-white text-[10px] font-bold">Subscription</span>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-900/80 to-indigo-900/80 flex items-center justify-center p-4">
                    <p className="text-white/90 text-xs font-medium text-center line-clamp-4 break-words">
                      {post.caption || "Text Post"}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {!postsData?.recentActivity || postsData.recentActivity.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm italic">
              No recent public activity to show
            </div>
          ) : (
            postsData.recentActivity.map((act) => (
              <div key={act.id} className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-purple-600 font-bold text-xs border border-purple-500/10">
                    {act.user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm">
                      <span className="font-bold">@{act.user.username}</span>{' '}
                      {act.type === 'like' && 'liked a post'}
                      {act.type === 'tip' && `sent a ${formatCurrency(act.amount || 0)} tip`}
                      {act.type === 'subscription' && 'just subscribed'}
                    </p>
                    {act.type === 'tip' && act.message && (
                      <p className="text-xs text-muted-foreground italic mt-0.5">&quot;{act.message}&quot;</p>
                    )}
                    <p className="text-[10px] text-muted-foreground">{formatRelativeTime(act.createdAt)}</p>
                  </div>
                </div>
                {act.type === 'subscription' ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 text-[10px] font-bold">
                    <Check size={12} /> ACTIVE
                  </div>
                ) : act.amount ? (
                  <span className="text-xs font-black text-purple-600 dark:text-purple-400">+{formatCurrency(act.amount)}</span>
                ) : (
                  <Heart size={14} className="fill-pink-500 text-pink-500" />
                )}
              </div>
            ))
          )}
        </div>
      )}

      <TipModal
        creator={{ id: creator.id, username: creator.username, profileImage: creator.profileImage }}
        isOpen={tipOpen}
        onClose={() => setTipOpen(false)}
      />
      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        targetName={`@${creator.username}`}
        targetId={creator.id}
        targetType="user"
      />
      <PostModal 
        post={selectedPost} 
        isOpen={!!selectedPost} 
        onClose={() => setSelectedPost(null)} 
      />
    </div>
  );
}
