'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Rss } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import FeedPost from '@/components/feed/FeedPost';
import { Post } from '@/types';

// Skeleton card for instant visual feedback while feed loads
function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
          <div className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-full bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-muted rounded w-28" />
              <div className="h-2.5 bg-muted rounded w-16" />
            </div>
          </div>
          <div className="w-full h-64 bg-muted" />
          <div className="p-4 space-y-2">
            <div className="h-3 bg-muted rounded w-3/4" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FeedPage() {
  const { data, isLoading, isError } = useQuery<{ posts: Post[] }>({
    queryKey: ['feed'],
    queryFn: async () => {
      const res = await api.get('/posts/feed');
      return res.data;
    },
    staleTime: 1000 * 60 * 2, // 2 min — reuse on back-navigation
  });

  const posts = data?.posts || [];

  if (isError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground text-sm">Could not load your feed. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Rss size={18} className="text-purple-500" />
        <h1 className="text-xl font-bold">Your Feed</h1>
      </div>

      {isLoading ? (
        <FeedSkeleton />
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🌟</div>
          <h2 className="text-xl font-bold mb-2">Your feed is empty</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Subscribe to creators to see their posts here.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors"
          >
            Discover Creators →
          </Link>
        </div>
      ) : (
        <motion.div
          className="space-y-4"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        >
          {posts.map((post) => (
            <motion.div key={post.id} variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}>
              <FeedPost post={post} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
