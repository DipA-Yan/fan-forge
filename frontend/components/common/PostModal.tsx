'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import FeedPost from '../feed/FeedPost';
import { Post } from '@/types';

interface PostModalProps {
  post: Post | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function PostModal({ post, isOpen, onClose }: PostModalProps) {
  if (!post) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
          />
          <button
            onClick={onClose}
            className="fixed top-6 right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all z-[120] backdrop-blur-md"
          >
            <X size={24} />
          </button>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-[101] p-4 pointer-events-none"
          >
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto shadow-2xl rounded-2xl bg-card border border-border">
              <FeedPost post={post} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
