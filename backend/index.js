import express from 'express';
import Stripe from 'stripe';
import cors from 'cors';
import helmet from 'helmet';
import { 
  createUser, 
  getUserSubscription, 
  createOrUpdateSubscription,
  getSubscriptionByStripeId,
  updateSubscriptionStatus 
} from './database.js';
import { 
  generateLicenseToken, 
  verifyLicenseToken, 
  getTierFromPriceId,
  getLicenseStatus 
} from './license.js';

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Middleware
app.use(helmet());
app.use(cors({
  origin: [process.env.FRONTEND_URL, 'chrome-extension://*'],
  credentials: true
}));

// Raw body for Stripe webhooks
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Create checkout session
app.post('/api/checkout', async (req, res) => {
  try {
    const { tier, userId, email } = req.body;

    if (!tier || !userId) {
      return res.status(400).json({ error: 'Missing tier or userId' });
    }

    const priceId = tier === 'plus' 
      ? process.env.STRIPE_PLUS_PRICE_ID 
      : process.env.STRIPE_PREMIUM_PRICE_ID;

    if (!priceId) {
      return res.status(400).json({ error: 'Invalid tier or price not configured' });
    }

    // Create or get user
    createUser(userId, email);

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{
        price: priceId,
        quantity: 1,
      }],
      client_reference_id: userId,
      customer_email: email,
      success_url: `${process.env.SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: process.env.CANCEL_URL,
      metadata: {
        userId,
        tier
      }
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Get license status
app.get('/api/license/status', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }

    const subscription = getUserSubscription(userId);
    const licenseStatus = getLicenseStatus(subscription);
    
    // Generate signed token
    const token = generateLicenseToken({
      userId,
      tier: licenseStatus.tier,
      status: licenseStatus.status,
      expiresAt: licenseStatus.expiresAt
    });

    res.json({
      ...licenseStatus,
      token,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('License status error:', error);
    res.status(500).json({ error: 'Failed to get license status' });
  }
});

// Verify license token
app.post('/api/license/verify', (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Missing token' });
    }

    const decoded = verifyLicenseToken(token);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    res.json({
      valid: true,
      userId: decoded.userId,
      tier: decoded.tier,
      status: decoded.status,
      expiresAt: decoded.expiresAt
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({ error: 'Failed to verify token' });
  }
});

// Stripe webhook handler
app.post('/api/stripe/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.client_reference_id;
        const tier = session.metadata.tier;

        if (session.mode === 'subscription') {
          const subscription = await stripe.subscriptions.retrieve(session.subscription);
          
          createOrUpdateSubscription({
            userId,
            stripeCustomerId: subscription.customer,
            stripeSubscriptionId: subscription.id,
            tier,
            status: subscription.status,
            currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString()
          });
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        updateSubscriptionStatus(
          subscription.id,
          subscription.status,
          new Date(subscription.current_period_end * 1000).toISOString()
        );
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        updateSubscriptionStatus(subscription.id, 'canceled');
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        if (invoice.subscription) {
          updateSubscriptionStatus(invoice.subscription, 'past_due');
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`YouTubePlus API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;