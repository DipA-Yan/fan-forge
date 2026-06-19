import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Gift, Share2, MoreHorizontal, Lock, Play, Trash2, Flag } from 'lucide-react';
import { Post } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import Avatar from '@/components/common/Avatar';
import VerifiedBadge from '@/components/common/VerifiedBadge';
import TipModal from '@/components/common/TipModal';
import { formatRelativeTime, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

interface FeedPostProps {
  post: Post;
}

export default function FeedPost({ post }: FeedPostProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tipOpen, setTipOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liked, setLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post._count.likes);
  const [submitting, setSubmitting] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const isOwner = user?.id === post.creator.id;

  const likeMutation = useMutation({
    mutationFn: () => api.post(`/posts/${post.id}/like`),
    onMutate: () => {
      setLiked((prev) => !prev);
      setLikeCount((prev) => liked ? prev - 1 : prev + 1);
    },
    onError: () => {
      setLiked((prev) => !prev);
      setLikeCount((prev) => liked ? prev + 1 : prev - 1);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/posts/${post.id}`),
    onSuccess: () => {
      toast.success('Post deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['my-activity'] });
    },
    onError: () => {
      toast.error('Failed to delete post');
    }
  });

  const handleShare = () => {
    const url = `${window.location.origin}/creator/${post.creator.username}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  const isVideo = post.mediaType === 'video';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link href={`/creator/${post.creator.username}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Avatar src={post.creator.profileImage} username={post.creator.username} size={40} />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm">@{post.creator.username}</span>
              {post.creator.isVerified && <VerifiedBadge size={14} />}
            </div>
            <span className="text-xs text-muted-foreground">{formatRelativeTime(post.createdAt)}</span>
          </div>
        </Link>
        <div className="relative">
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground transition-colors"
          >
            <MoreHorizontal size={18} />
          </button>
          
          <AnimatePresence>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50"
                  onClick={() => setMenuOpen(false)}
                >
                  <button 
                    onClick={handleShare}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors text-left"
                  >
                    <Share2 size={16} /> Copy Link
                  </button>
                  {!isOwner && (
                    <button 
                      onClick={() => {
                        const reason = window.prompt('Reason for reporting this post?');
                        if (reason) {
                          api.post('/reports', { targetType: 'post', targetId: post.id, reason })
                            .then(() => toast.success('Report submitted. Thank you.'))
                            .catch(() => toast.error('Failed to submit report.'));
                        }
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-orange-500/10 text-orange-500 transition-colors text-left"
                    >
                      <Flag size={16} /> Report Post
                    </button>
                  )}
                  {isOwner && (
                    <button 
                      onClick={() => deleteMutation.mutate()}
                      disabled={deleteMutation.isPending}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-destructive/10 text-destructive transition-colors text-left disabled:opacity-50"
                    >
                      <Trash2 size={16} /> Delete Post
                    </button>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Media or Locked State */}
      {(post.mediaUrl || (post.isBlurred && !isUnlocked)) && (
        <div className="relative w-full max-h-[600px] overflow-hidden bg-muted/30 flex items-center justify-center sm:rounded-none">
          {(post.isBlurred && !isUnlocked) ? (
            <div className={`relative w-full ${post.mediaUrl ? 'h-[400px]' : 'h-[250px] bg-gradient-to-br from-purple-900/80 to-indigo-900/80'}`}>
              {post.mediaUrl && (
                <img
                  src={post.mediaUrl}
                  alt="Locked content"
                  className="w-full h-full object-cover locked-media"
                />
              )}
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-4 z-10 p-4">
                <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Lock size={24} className="text-white" />
                </div>
                <div className="text-center">
                  <p className="text-white font-semibold text-sm mb-2">
                    {post.visibility === 'paid' 
                      ? `Unlock this post for ${formatCurrency(post.price || 0)}`
                      : "Join now — you know what to do 😉"}
                  </p>
                  <button
                    disabled={submitting}
                    onClick={async () => {
                      if (!user) return toast.error('Check your internet connection or login again.');
                      try {
                        setSubmitting(true);
                        // If it's a paid post, we'd call a different endpoint normally. 
                        // For now, we'll use the subscription flow if it's subscription-based.
                        if (post.visibility === 'subscribers') {
                          const res = await api.post('/subscriptions/subscribe', { creatorId: post.creatorId });
                          if (res.data.success && res.data.checkoutUrl) {
                            window.location.href = res.data.checkoutUrl;
                          }
                        } else if (post.visibility === 'paid') {
                          // Handle PPV purchase
                          const buyRes = await api.post(`/posts/${post.id}/buy`);
                          if (buyRes.data.success && buyRes.data.checkoutUrl) {
                             if (!buyRes.data.checkoutUrl.includes('stripe.com')) {
                               // In Mock Mode, confirm immediately
                               const confirmRes = await api.post(`/posts/${post.id}/confirm-buy`, {
                                 paymentIntentId: 'mock_ppv_' + Date.now()
                               });
                               if (!confirmRes.data.alreadyOwned) {
                                 toast.success('Post unlocked! Enjoy 🎉');
                               }
                               // Refresh all relevant caches
                               queryClient.invalidateQueries({ queryKey: ['feed'] });
                               queryClient.invalidateQueries({ queryKey: ['posts'] });
                               queryClient.invalidateQueries({ queryKey: ['posts', 'creator', post.creator.username] });
                               queryClient.invalidateQueries({ queryKey: ['my-activity'] });
                               queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                               setIsUnlocked(true);
                               setZoomOpen(true);
                             } else {
                               // Redirect to real Stripe checkout
                               window.location.href = buyRes.data.checkoutUrl;
                             }
                          }
                        }
                      } catch (err: any) {
                        toast.error(err.response?.data?.message || 'Error processing purchase');
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    className="px-4 py-1.5 rounded-lg bg-white text-purple-700 font-bold text-sm hover:bg-purple-50 transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Redirecting...' : (post.visibility === 'paid' ? `Buy for ${formatCurrency(post.price || 0)}` : 'Unlock & Subscribe')}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {post.mediaType === 'video' ? (
                <video src={post.mediaUrl || undefined} controls className="w-full max-h-[600px] object-contain bg-black" />
              ) : (
                <img
                  src={post.mediaUrl || undefined}
                  alt={post.caption || 'Post media'}
                  className="w-full h-auto object-cover cursor-zoom-in hover:brightness-105 transition-all"
                  onClick={() => setZoomOpen(true)}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && post.mediaUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setZoomOpen(false)}
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white z-[110]"
              onClick={(e) => { e.stopPropagation(); setZoomOpen(false); }}
            >
              <Share2 className="rotate-45" size={24} />
            </motion.button>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative max-w-5xl w-full h-full flex items-center justify-center pointer-events-none"
              onClick={(e) => e.stopPropagation()}
            >
              {isVideo ? (
                <video src={post.mediaUrl || undefined} controls autoPlay className="max-w-full max-h-[90vh] rounded-xl shadow-2xl pointer-events-auto" />
              ) : (
                <img src={post.mediaUrl || undefined} alt="Zoomed view" className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl pointer-events-auto" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Actions — Only show if not blurred */}
      {!post.isBlurred && (
        <div className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => likeMutation.mutate()}
              disabled={!user}
              className="flex items-center gap-1.5 text-sm font-medium transition-colors"
            >
              <Heart
                size={20}
                className={liked ? 'fill-pink-500 text-pink-500' : 'text-muted-foreground hover:text-pink-500'}
              />
              <span className={liked ? 'text-pink-500' : 'text-muted-foreground'}>{likeCount}</span>
            </motion.button>



            {!isOwner && (
              <button
                onClick={() => setTipOpen(true)}
                disabled={!user}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-yellow-500 text-sm font-medium transition-colors"
              >
                <Gift size={20} />
                <span>Tip</span>
              </button>
            )}

            <button 
              onClick={handleShare}
              className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
            >
              <Share2 size={18} />
            </button>
          </div>

          {post.caption && (
            <p className="text-sm leading-relaxed mb-2">
              <Link href={`/creator/${post.creator.username}`} className="font-semibold hover:text-purple-500 mr-2">
                @{post.creator.username}
              </Link>
              {post.caption}
            </p>
          )}


        </div>
      )}

      {/* Tip Modal */}
      <TipModal creator={post.creator} isOpen={tipOpen} onClose={() => setTipOpen(false)} />
    </motion.article>
  );
}
