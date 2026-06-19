'use client';

import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  positive?: boolean;
  gradient?: string;
}

export default function StatsCard({ title, value, icon: Icon, change, positive, gradient }: StatsCardProps) {
  return (
    <div className={cn(
      'relative rounded-2xl p-6 overflow-hidden border',
      gradient ? gradient : 'bg-card border-border'
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className={cn('text-sm font-medium mb-1', gradient ? 'text-white/80' : 'text-muted-foreground')}>{title}</p>
          <p className={cn('text-3xl font-black', gradient ? 'text-white' : 'text-foreground')}>{value}</p>
          {change && (
            <p className={cn('text-xs mt-1.5', positive ? 'text-green-400' : 'text-red-400')}>
              {positive ? '↑' : '↓'} {change} this month
            </p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', gradient ? 'bg-white/20' : 'bg-purple-500/10')}>
          <Icon size={22} className={gradient ? 'text-white' : 'text-purple-500'} />
        </div>
      </div>
      {gradient && (
        <div className="absolute bottom-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/2" />
      )}
    </div>
  );
}
