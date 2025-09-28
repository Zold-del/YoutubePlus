# YouTubePlus Backend

API backend for handling YouTubePlus extension licensing via Stripe.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Configure Stripe:
   - Create products in Stripe Dashboard
   - Set up webhook endpoint pointing to `/api/stripe/webhook`
   - Copy keys to `.env` file

4. Start development server:
```bash
npm run dev
```

## API Endpoints

- `POST /api/checkout` - Create Stripe checkout session
- `GET /api/license/status?userId=` - Get current license status
- `POST /api/license/verify` - Verify license token
- `POST /api/stripe/webhook` - Stripe webhook handler

## Database

Uses SQLite with the following tables:
- `users` - User registration info
- `subscriptions` - Stripe subscription data

## Deployment

Deploy to Vercel, Railway, or any Node.js hosting platform. Make sure to:
- Set environment variables
- Configure Stripe webhook URL
- Enable CORS for your extension

## Security

- JWT tokens expire after 7 days
- Stripe webhook signature verification
- CORS restricted to extension and frontend domains