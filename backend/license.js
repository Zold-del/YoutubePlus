import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

export function generateLicenseToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { 
    expiresIn: '7d',
    issuer: 'youtubeplus-api'
  });
}

export function verifyLicenseToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET, { issuer: 'youtubeplus-api' });
  } catch (error) {
    return null;
  }
}

export function isValidTier(tier) {
  return ['free', 'plus', 'premium'].includes(tier);
}

export function getTierFromPriceId(priceId) {
  const priceMap = {
    [process.env.STRIPE_PLUS_PRICE_ID]: 'plus',
    [process.env.STRIPE_PREMIUM_PRICE_ID]: 'premium'
  };
  return priceMap[priceId] || 'free';
}

export function getLicenseStatus(subscription) {
  if (!subscription) {
    return { tier: 'free', status: 'inactive', expiresAt: null };
  }

  const now = new Date();
  const expiresAt = subscription.current_period_end ? new Date(subscription.current_period_end) : null;
  
  // Check if subscription is expired
  if (expiresAt && now > expiresAt) {
    return { tier: 'free', status: 'expired', expiresAt: expiresAt.toISOString() };
  }

  // Check subscription status
  if (subscription.status !== 'active') {
    return { tier: 'free', status: subscription.status, expiresAt: expiresAt?.toISOString() };
  }

  return {
    tier: subscription.tier,
    status: subscription.status,
    expiresAt: expiresAt?.toISOString()
  };
}