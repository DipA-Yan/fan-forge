import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge({ size = 14 }: { size?: number }) {
  return (
    <BadgeCheck
      size={size}
      className="text-purple-500 fill-purple-100 dark:fill-purple-900/30 flex-shrink-0"
    />
  );
}
