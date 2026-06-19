export interface User {
  id: string;
  username: string;
  email: string;
  bio?: string;
  profileImage?: string;
  bannerImage?: string;
  isCreator: boolean;
  isAdmin: boolean;
  isVerified: boolean;
  isBanned?: boolean;
  subscriptionPrice?: number;
  isActivityPublic?: boolean;
  stripeCustomerId?: string;
  stripeAccountId?: string;
  createdAt: string;
  _count?: {
    subscribers: number;
    posts: number;
  };
  creatorCategories?: Array<{
    category: { id: string; name: string };
  }>;
}

export interface Post {
  id: string;
  creatorId: string;
  creator: Pick<User, 'id' | 'username' | 'profileImage' | 'isVerified'>;
  caption?: string;
  mediaUrl?: string | null;
  mediaType?: string;
  isLocked: boolean;
  isBlurred?: boolean;
  price?: number | null;
  visibility: string;
  createdAt: string;
  _count: { likes: number; comments: number };
  isLiked?: boolean;
}

export interface Subscription {
  id: string;
  subscriberId: string;
  creatorId: string;
  subscriber?: Pick<User, 'id' | 'username' | 'profileImage'>;
  creator?: Pick<User, 'id' | 'username' | 'profileImage' | 'isVerified' | 'subscriptionPrice' | 'bio'>;
  status: string;
  startDate: string;
  endDate?: string;
  stripeSubscriptionId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  referenceId?: string;
  message?: string;
  isRead: boolean;
  createdAt: string;
}

export interface RevenueDataPoint {
  month: string;
  year: number;
  revenue: number;
  subscriptions: number;
  tips: number;
}

export interface GrowthDataPoint {
  month: string;
  year: number;
  subscribers: number;
}
