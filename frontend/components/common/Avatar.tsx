'use client';

import Image from 'next/image';
import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface AvatarProps {
  src?: string | null;
  username: string;
  size?: number;
  className?: string;
}

export default function Avatar({ src, username, size = 40, className }: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const isValidSrc = src && src !== 'null' && src !== 'undefined' && src !== '' && !imgError;

  return (
    <div
      className={cn('rounded-full overflow-hidden flex-shrink-0 border-2 border-purple-500/30 flex items-center justify-center bg-background', className)}
      style={{ width: size, height: size }}
    >
      {isValidSrc ? (
        <Image
          src={src!}
          alt={username || 'Avatar'}
          width={size}
          height={size}
          className="object-cover w-full h-full"
          unoptimized={src!.startsWith('blob:')}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold"
          style={{ fontSize: size * 0.35 }}
        >
          {getInitials(username || '?')}
        </div>
      )}
    </div>
  );
}
