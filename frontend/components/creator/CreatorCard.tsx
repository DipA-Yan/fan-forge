'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import { User } from '@/types';
import VerifiedBadge from '@/components/common/VerifiedBadge';
import SubscribeButton from '@/components/common/SubscribeButton';
import { formatNumber } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface CreatorCardProps {
  creator: User;
}

export default function CreatorCard({ creator }: CreatorCardProps) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const category = creator.creatorCategories?.[0]?.category?.name;
  const subscriberCount = creator._count?.subscribers || 0;

  const handleCardClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-purple-500/10 transition-shadow group relative flex flex-col cursor-pointer"
      onClick={handleCardClick}
    >
      <Link href={`/creator/${creator.username}`} className="absolute inset-0 z-0" onClick={handleCardClick} />
      
      {/* Banner */}
      <div className="relative h-28 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 z-10 pointer-events-none">
        {creator.bannerImage && (
          <Image
            src={creator.bannerImage}
            alt={creator.username}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Avatar overlapping banner */}
      <div className="px-4 pb-4 z-10 pointer-events-none flex-1 flex flex-col">
        <div className="flex items-end justify-between -mt-8 mb-3">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-4 border-card ring-2 ring-purple-500/30 group-hover:ring-purple-500 transition-all pointer-events-auto">
            {isAuthenticated ? (
               <Link href={`/creator/${creator.username}`}>
                {creator.profileImage ? (
                  <Image src={creator.profileImage} alt={creator.username} width={64} height={64} className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                    {creator.username.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </Link>
            ) : (
                creator.profileImage ? (
                  <Image src={creator.profileImage} alt={creator.username} width={64} height={64} className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                    {creator.username.slice(0, 2).toUpperCase()}
                  </div>
                )
            )}
          </div>
          {category && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              {category}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="block mb-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-black text-sm group-hover:text-purple-500 transition-colors">@{creator.username}</span>
            {creator.isVerified && <VerifiedBadge size={15} />}
          </div>
          {creator.bio && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{creator.bio}</p>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3 mt-auto pt-2">
          <Users size={12} />
          <span>{formatNumber(subscriberCount)} subscribers</span>
        </div>

        {/* Subscribe / Self Identify */}
        <div className="pointer-events-auto">
          {user?.id === creator.id ? (
            <div className="w-full py-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 text-xs font-black text-center flex items-center justify-center gap-2">
              ✨ Its You
            </div>
          ) : (
            <SubscribeButton
              creatorId={creator.id}
              subscriptionPrice={creator.subscriptionPrice}
              size="sm"
              className="w-full justify-center font-bold"
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
