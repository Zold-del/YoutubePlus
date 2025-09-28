import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'licenses.db'));

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT UNIQUE NOT NULL,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    tier TEXT NOT NULL CHECK (tier IN ('free', 'plus', 'premium')),
    status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'canceled', 'expired')),
    current_period_start DATETIME,
    current_period_end DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (user_id)
  );

  CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions (user_id);
  CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions (stripe_subscription_id);
`);

export function createUser(userId, email = null) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO users (user_id, email) 
    VALUES (?, ?)
  `);
  return stmt.run(userId, email);
}

export function getUser(userId) {
  const stmt = db.prepare('SELECT * FROM users WHERE user_id = ?');
  return stmt.get(userId);
}

export function createOrUpdateSubscription(data) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO subscriptions 
    (user_id, stripe_customer_id, stripe_subscription_id, tier, status, current_period_start, current_period_end, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);
  return stmt.run(
    data.userId,
    data.stripeCustomerId,
    data.stripeSubscriptionId,
    data.tier,
    data.status,
    data.currentPeriodStart,
    data.currentPeriodEnd
  );
}

export function getUserSubscription(userId) {
  const stmt = db.prepare(`
    SELECT * FROM subscriptions 
    WHERE user_id = ? 
    ORDER BY created_at DESC 
    LIMIT 1
  `);
  return stmt.get(userId);
}

export function getSubscriptionByStripeId(stripeSubscriptionId) {
  const stmt = db.prepare(`
    SELECT * FROM subscriptions 
    WHERE stripe_subscription_id = ?
  `);
  return stmt.get(stripeSubscriptionId);
}

export function updateSubscriptionStatus(stripeSubscriptionId, status, currentPeriodEnd = null) {
  const stmt = db.prepare(`
    UPDATE subscriptions 
    SET status = ?, current_period_end = ?, updated_at = CURRENT_TIMESTAMP
    WHERE stripe_subscription_id = ?
  `);
  return stmt.run(status, currentPeriodEnd, stripeSubscriptionId);
}

export default db;