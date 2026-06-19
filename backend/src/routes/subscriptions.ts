import { Router, Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { authMiddleware } from '../middleware/auth';
import { createSubscriptionCheckout, stripe } from '../services/stripe';
import { createNotification } from '../services/notifications';

const router = Router();

// POST /api/subscriptions/subscribe
router.post('/subscribe', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { creatorId } = req.body;
    const subscriberId = req.user!.userId;

    if (creatorId === subscriberId) {
      res.status(400).json({ success: false, message: 'You cannot subscribe to yourself' });
      return;
    }

    const creator = await prisma.user.findUnique({ where: { id: creatorId } });
    if (!creator || !creator.isCreator) {
      res.status(404).json({ success: false, message: 'Creator not found' });
      return;
    }
    if (creator.subscriptionPrice === null || creator.subscriptionPrice === undefined) {
      res.status(400).json({ success: false, message: 'Creator has no subscription price set' });
      return;
    }

    const existing = await prisma.subscription.findFirst({
      where: { subscriberId, creatorId, status: 'active' },
    });
    if (existing) {
      res.status(400).json({ success: false, message: 'Already subscribed' });
      return;
    }

    const subscriber = await prisma.user.findUnique({ where: { id: subscriberId } });

    const session = await createSubscriptionCheckout({
      creatorId,
      subscriberId,
      subscriptionPrice: creator.subscriptionPrice,
      creatorUsername: creator.username,
      successUrl: `${process.env.CLIENT_URL}/creator/${creator.username}?subscribed=true&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${process.env.CLIENT_URL}/creator/${creator.username}`,
      stripeCustomerId: subscriber?.stripeCustomerId,
    });

    // Handle Mock Mode: if session.url is just the successUrl, manually create subscription
    if (!session.url.includes('stripe.com')) {
      const subscription = await prisma.subscription.create({
        data: {
          subscriberId,
          creatorId,
          status: 'active',
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });


      await prisma.payment.create({
        data: {
          userId: subscriberId,
          amount: creator?.subscriptionPrice || 0,
          type: 'subscription',
          referenceId: subscription.id,
          status: 'completed',
        }
      });

      await createNotification({
        userId: creatorId,
        type: 'new_subscriber',
        referenceId: subscription.id,
        message: `@${subscriber?.username} subscribed to you! (Mock)`,
      });

      res.json({ success: true, checkoutUrl: session.url, message: 'Mock subscription created' });
      return;
    }

    res.json({ success: true, checkoutUrl: session.url });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/subscriptions/verify-session
// A backup for when webhooks are delayed or not working in local dev
router.post('/verify-session', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      res.status(400).json({ success: false, message: 'Session ID required' });
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === 'paid' || session.status === 'complete') {
      const { creatorId, subscriberId } = session.metadata || {};
      
      if (creatorId && subscriberId) {
        // Manually trigger the subscription logic if it hasn't happened yet
        let subscription = await prisma.subscription.findFirst({
          where: { subscriberId, creatorId, status: 'active' },
        });

        if (!subscription) {
          try {
            subscription = await prisma.subscription.create({
              data: {
                subscriberId,
                creatorId,
                status: 'active',
                stripeSubscriptionId: session.subscription as string,
                endDate: new Date(Date.now() + 31 * 24 * 60 * 60 * 1000), // 31 days
              },
            });

            const creator = await prisma.user.findUnique({ where: { id: creatorId }, select: { subscriptionPrice: true } });
            await prisma.payment.upsert({
              where: {
                unique_payment_reference: { // reusing unique constraint
                  userId: subscriberId,
                  type: 'subscription',
                  referenceId: subscription.id,
                }
              },
              update: {},
              create: {
                userId: subscriberId,
                amount: creator?.subscriptionPrice || 0,
                type: 'subscription',
                referenceId: subscription.id,
                status: 'completed',
              }
            });

            await createNotification({
              userId: creatorId,
              type: 'new_subscriber',
              referenceId: subscription.id,
              message: `A new fan subscribed!`,
            });
          } catch (err: any) {
            if (err.code !== 'P2002') throw err;
            console.log('Subscription already created by webhook');
          }
        }
        res.json({ success: true, subscribed: true });
        return;
      }
    }
    res.json({ success: true, subscribed: false });
  } catch (error) {
    console.error('Verify session error:', error);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

// POST /api/subscriptions/cancel
router.post('/cancel', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { creatorId } = req.body;
    const subscription = await prisma.subscription.findFirst({
      where: { subscriberId: req.user!.userId, creatorId, status: 'active' },
    });
    if (!subscription) {
      res.status(404).json({ success: false, message: 'Active subscription not found' });
      return;
    }
    if (subscription.stripeSubscriptionId) {
      try {
        await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
      } catch (stripeErr) {
        console.error('Stripe cancel error (ignoring):', stripeErr);
      }
    }
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'cancelled', endDate: new Date() },
    });
    
    await createNotification({
      userId: creatorId,
      type: 'sub_cancelled',
      message: `@${req.user!.username} cancelled their subscription`,
    });
    res.json({ success: true, message: 'Subscription cancelled' });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/subscriptions/my-subscriptions
router.get('/my-subscriptions', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { subscriberId: req.user!.userId },
      include: {
        creator: {
          select: { id: true, username: true, profileImage: true, isVerified: true, subscriptionPrice: true, bio: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });
    res.json({ success: true, subscriptions });
  } catch (error) {
    console.error('My subscriptions error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /api/subscriptions/my-subscribers
router.get('/my-subscribers', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const subscribers = await prisma.subscription.findMany({
      where: { creatorId: req.user!.userId, status: 'active' },
      include: {
        subscriber: { select: { id: true, username: true, profileImage: true, isVerified: true } },
      },
      orderBy: { startDate: 'desc' },
    });
    res.json({ success: true, subscribers });
  } catch (error) {
    console.error('My subscribers error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// POST /api/subscriptions/webhook
router.post('/webhook', async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers['stripe-signature'];
  if (!sig) {
    res.status(400).json({ success: false, message: 'No signature' });
    return;
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body as Buffer,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    res.status(400).json({ success: false, message: 'Webhook signature verification failed' });
    return;
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as { metadata?: { creatorId?: string; subscriberId?: string }; customer?: string; subscription?: string };
      const { creatorId, subscriberId } = session.metadata || {};
      if (creatorId && subscriberId) {
        const existing = await prisma.subscription.findFirst({
          where: { subscriberId, creatorId, status: 'active' },
        });
        if (!existing) {
          try {
            const subscription = await prisma.subscription.create({
              data: {
                subscriberId,
                creatorId,
                status: 'active',
                stripeSubscriptionId: session.subscription as string,
              },
            });

            const creator = await prisma.user.findUnique({ where: { id: creatorId }, select: { subscriptionPrice: true } });
            await prisma.payment.upsert({
              where: {
                unique_payment_reference: { // reusing unique constraint
                  userId: subscriberId,
                  type: 'subscription',
                  referenceId: subscription.id,
                }
              },
              update: {},
              create: {
                userId: subscriberId,
                amount: creator?.subscriptionPrice || 0,
                type: 'subscription',
                referenceId: subscription.id,
                status: 'completed',
              }
            });
            const subscriber = await prisma.user.findUnique({ where: { id: subscriberId } });
            await createNotification({
              userId: creatorId,
              type: 'new_subscriber',
              referenceId: subscription.id,
              message: `@${subscriber?.username} subscribed to you!`,
            });
            if (session.customer && typeof session.customer === 'string') {
              await prisma.user.update({
                where: { id: subscriberId },
                data: { stripeCustomerId: session.customer },
              });
            }
          } catch (err: any) {
            if (err.code !== 'P2002') throw err;
            console.log('Subscription already created by verify-session');
          }
        }
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const stripeSubscription = event.data.object as { id: string };
      await prisma.subscription.updateMany({
        where: { stripeSubscriptionId: stripeSubscription.id },
        data: { status: 'cancelled', endDate: new Date() },
      });
    }
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ success: false, message: 'Webhook handler error' });
  }
});

export default router;
