# Configuration Stripe - Guide pas à pas

## 1. Créer un compte Stripe
- Aller sur https://stripe.com
- Créer un compte développeur (gratuit)
- Activer le mode "Test" pour débuter

## 2. Créer les produits
**Dashboard Stripe → Products → Add product**

### Produit 1: YouTubePlus
- Nom: YouTubePlus
- Prix: 9,99€ 
- Fréquence: Mensuel (recurring)
- Copier le `price_id` généré (ex: price_1ABC123...)

### Produit 2: Premium  
- Nom: YouTubePlus Premium
- Prix: 19,99€
- Fréquence: Mensuel (recurring)
- Copier le `price_id` généré (ex: price_1DEF456...)

## 3. Configurer les webhooks
**Dashboard Stripe → Developers → Webhooks → Add endpoint**

- URL: `https://votre-api.com/api/stripe/webhook`
- Événements à sélectionner:
  - ✅ checkout.session.completed
  - ✅ customer.subscription.updated
  - ✅ customer.subscription.deleted
  - ✅ invoice.payment_failed

- Copier le "Signing Secret" (commence par whsec_...)

## 4. Récupérer les clés API
**Dashboard Stripe → Developers → API keys**

- **Publishable key** (pk_test_...) : pour le frontend
- **Secret key** (sk_test_...) : pour le backend

## URLs importantes:
- Dashboard: https://dashboard.stripe.com
- Documentation: https://stripe.com/docs
- Test cards: https://stripe.com/docs/testing