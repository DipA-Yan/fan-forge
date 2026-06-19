'use client';

import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface SubscribeButtonProps {
  creatorId: string;
  subscriptionPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function SubscribeButton({ creatorId, subscriptionPrice, size = 'md', className = '' }: SubscribeButtonProps) {
  const { isAuthenticated } = useAuth();
  const { isSubscribed, subscribe, isSubscribing, cancel, isCancelling } = useSubscription(creatorId);
  const router = useRouter();

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const handleClick = async () => {
    if (!isAuthenticated) {
      toast.error('Login required to subscribe or preview Stripe checkout flow.');
      return;
    }
    if (isSubscribed) {
      if (window.confirm('Cancel your subscription?')) {
        await cancel(creatorId);
      }
    } else {
      await subscribe(creatorId);
    }
  };

  if (isSubscribed) {
    return (
      <motion.button
        whileTap={{ scale: 0.97 }}
        disabled={isCancelling}
        onClick={handleClick}
        className={`flex items-center gap-2 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30 font-semibold transition-all hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 ${sizeClasses[size]} ${className}`}
      >
        {isCancelling ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
        {isCancelling ? 'Cancelling...' : 'Subscribed'}
      </motion.button>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.02 }}
      disabled={isSubscribing}
      onClick={handleClick}
      className={`flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold transition-all hover:opacity-90 disabled:opacity-50 ${sizeClasses[size]} ${className}`}
    >
      {isSubscribing ? <Loader2 size={14} className="animate-spin" /> : null}
      {isSubscribing ? 'Redirecting...' : subscriptionPrice ? `Subscribe $${subscriptionPrice}/mo` : 'Subscribe'}
    </motion.button>
  );
}
