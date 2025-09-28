# YouTubePlus - Système d'achat complet

## Vue d'ensemble

Le système d'achat YouTubePlus intègre :
- Backend API Node.js avec Stripe
- Vérification de licence automatique dans l'extension
- Interface d'achat dans le popup
- Gestion des abonnements récurrents

## Configuration Backend

### 1. Installation
```bash
cd backend
npm install
```

### 2. Configuration Stripe

1. Créez un compte Stripe et récupérez vos clés API
2. Créez les produits dans le dashboard Stripe :
   - **YouTubePlus** : 9,99€/mois
   - **Premium** : 19,99€/mois
3. Copiez les `price_id` de chaque produit

### 3. Variables d'environnement
```bash
cp .env.example .env
```

Éditez `.env` avec vos vraies valeurs :
```env
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
JWT_SECRET=votre-cle-secrete-jwt
STRIPE_PLUS_PRICE_ID=price_...
STRIPE_PREMIUM_PRICE_ID=price_...
FRONTEND_URL=https://youtubeplus.com
SUCCESS_URL=https://youtubeplus.com/success
CANCEL_URL=https://youtubeplus.com/cancel
```

### 4. Webhook Stripe
1. Dans le dashboard Stripe → Webhooks
2. Créez un endpoint : `https://votre-api.com/api/stripe/webhook`
3. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`

### 5. Déploiement
```bash
# Local
npm run dev

# Production (exemple Vercel)
vercel --prod
```

## Configuration Extension

### 1. Mettre à jour l'URL API
Dans `src/shared/licensing.ts`, changez :
```typescript
const API_BASE_URL = "https://votre-api.youtubeplus.com/api";
```

### 2. Build et test
```bash
npm run build
# Charger dist/ dans Chrome Extensions
```

## Flux utilisateur

### Achat
1. L'utilisateur clique "Passer à Premium" dans le popup
2. L'extension appelle `/api/checkout` avec `tier` et `userId`
3. Stripe checkout s'ouvre dans un nouvel onglet
4. Après paiement → page de succès
5. L'utilisateur clique "Vérifier l'achat" dans l'extension
6. L'extension appelle `/api/license/status` et met à jour le tier

### Vérification automatique
- L'extension vérifie la licence toutes les 6h via une alarme
- Si la licence expire, l'utilisateur redescend à "free"
- Le background script envoie des messages pour mettre à jour l'UI

## Sécurité

### JWT
- Les tokens de licence sont signés avec `JWT_SECRET`
- Expiration : 7 jours (l'extension refresh automatiquement)
- Contenu : `{ userId, tier, status, expiresAt }`

### Webhook
- Stripe signe les webhooks avec `STRIPE_WEBHOOK_SECRET`
- Vérification obligatoire avant traitement

### CORS
- API restreinte aux domaines autorisés
- Extension autorisée via `chrome-extension://*`

## Base de données

### Structure SQLite
```sql
users (id, user_id, email, created_at)
subscriptions (id, user_id, stripe_customer_id, stripe_subscription_id, 
               tier, status, current_period_start, current_period_end, 
               created_at, updated_at)
```

### Statuts de souscription
- `active` : Abonnement actif
- `past_due` : Paiement en retard
- `canceled` : Annulé par l'utilisateur
- `expired` : Période expirée

## Test

### Mode développement
1. Utilisez les clés Stripe test (`sk_test_...`)
2. Cartes de test Stripe : `4242 4242 4242 4242`
3. Testez les webhooks avec Stripe CLI :
   ```bash
   stripe listen --forward-to localhost:3001/api/stripe/webhook
   ```

### Scénarios à tester
- [ ] Achat Plus réussi
- [ ] Achat Premium réussi
- [ ] Annulation de commande
- [ ] Expiration d'abonnement
- [ ] Échec de paiement
- [ ] Refresh automatique de licence

## Déploiement production

### Checklist
- [ ] Clés Stripe de production configurées
- [ ] Webhook endpoint HTTPS configuré
- [ ] URLs de redirection correctes
- [ ] SSL/TLS activé
- [ ] Variables d'environnement sécurisées
- [ ] Logs et monitoring activés

### Hébergement recommandé
- **API** : Vercel, Railway, Render
- **Landing pages** : Netlify, Vercel
- **Base de données** : SQLite (fichier) ou PostgreSQL

## Support

### Gestion des remboursements
1. Dans Stripe Dashboard → Paiements
2. Rembourser le paiement
3. Le webhook `customer.subscription.deleted` dégradera automatiquement l'utilisateur

### Logs d'erreur
- Backend : logs console + service externe (Sentry)
- Extension : `chrome.runtime.onError` + analytics

### Politique de confidentialité
Ajoutez une section mentionnant :
- Utilisation de Stripe pour les paiements
- Stockage des données d'abonnement
- Non-partage des données utilisateur