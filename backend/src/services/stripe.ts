import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

export const createSubscriptionCheckout = async ({
  creatorId,
  subscriberId,
  subscriptionPrice,
  creatorUsername,
  successUrl,
  cancelUrl,
  stripeCustomerId,
}: {
  creatorId: string;
  subscriberId: string;
  subscriptionPrice: number;
  creatorUsername: string;
  successUrl: string;
  cancelUrl: string;
  stripeCustomerId?: string | null;
}): Promise<{ url: string }> => {
  // Graceful fallback for testing if Stripe key is invalid or missing
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_SECRET_KEY.startsWith('sk_')) {
    console.warn('⚠️ STRIPE_SECRET_KEY is missing or invalid. Using MOCK mode.');
    return { url: successUrl }; // Just go straight to success for testing
  }

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `FanForge – Subscribe to @${creatorUsername}`,
            description: `Monthly subscription to @${creatorUsername} on FanForge`,
          },
          unit_amount: Math.round(subscriptionPrice * 100),
          recurring: { interval: 'month' },
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { creatorId, subscriberId },
  };

  if (stripeCustomerId) {
    sessionParams.customer = stripeCustomerId;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  return { url: session.url! };
};

export const createTipCheckout = async ({
  amount,
  creatorId,
  senderId,
  creatorUsername,
  successUrl,
  cancelUrl,
}: {
  amount: number;
  creatorId: string;
  senderId: string;
  creatorUsername: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ url: string; id: string }> => {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_SECRET_KEY.startsWith('sk_')) {
    console.warn('⚠️ STRIPE_SECRET_KEY is missing or invalid. Using MOCK mode for Tip.');
    return { url: successUrl, id: `mock_ss_${Date.now()}` };
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `FanForge – Tip to @${creatorUsername}`,
            description: `One-time tip to support @${creatorUsername}`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { 
      type: 'tip',
      creatorId, 
      senderId,
      amount: amount.toString()
    },
  });

  return { url: session.url!, id: session.id };
};

export const createPPVCheckout = async ({
  amount,
  creatorId,
  senderId,
  creatorUsername,
  postId,
  successUrl,
  cancelUrl,
}: {
  amount: number;
  creatorId: string;
  senderId: string;
  creatorUsername: string;
  postId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ url: string; id: string }> => {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_SECRET_KEY.startsWith('sk_')) {
    console.warn('⚠️ STRIPE_SECRET_KEY is missing or invalid. Using MOCK mode for PPV.');
    return { url: successUrl, id: `mock_ppv_${Date.now()}` };
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `FanForge – Unlock Post by @${creatorUsername}`,
            description: `One-time payment to unlock premium content from @${creatorUsername}`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { 
      type: 'ppv',
      creatorId, 
      senderId,
      postId,
      amount: amount.toString()
    },
  });

  return { url: session.url!, id: session.id };
};
