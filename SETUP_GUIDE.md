# Anna & Josef Music Platform - Setup Guide

## Overview

This is a professional music streaming platform with the following features:

- **Multi-language Support**: English, German (Deutsch), Hungarian (Magyar)
- **Subscription Management**: Monthly ($2.99) and Yearly ($24.99) plans
- **3-Day Free Trial**: Automatic for all new subscriptions
- **Admin Panel**: Upload and manage music tracks
- **Secure Authentication**: Powered by Supabase
- **Payment Processing**: Integrated with Stripe

## Admin Access

**Email**: dailyatti.jns@gmail.com  
**Password**: 100milioEURO.

## Architecture

### Frontend
- **Framework**: React with Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React Context API
- **Routing**: React Router DOM

### Backend
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage (for music files and cover images)
- **Payment**: Stripe with live keys

### Database Schema

#### Tables:
1. **tracks** - Stores music track information
2. **stripe_customers** - Links Supabase users to Stripe customers
3. **stripe_subscriptions** - Manages subscription status
4. **admin_users** - Controls admin panel access
5. **error_logs** - Application error tracking

## Stripe Integration Setup

### Current Configuration

The application is configured with your Stripe live keys:
- **Publishable Key**: your_stripe_publishable_key
- **Secret Key**: your_stripe_secret_key

### Price IDs:
- **Monthly Plan**: your_price_id ($2.99/month)
- **Annual Plan**: your_price_id ($24.99/year)

### Required Stripe Webhook Setup

To complete the integration, you need to set up a webhook in your Stripe Dashboard:

1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Enter the webhook URL: `https://gbnhptcfczxzvdketfem.supabase.co/functions/v1/stripe-webhook`
4. Select the following events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `checkout.session.completed`
5. Copy the webhook signing secret and update the Edge Function

### Supabase Edge Functions

The following Edge Functions need to be deployed to handle Stripe operations:

1. **create-customer** - Creates Stripe customer records
2. **create-checkout-session** - Initiates subscription checkout with 3-day trial
3. **stripe-webhook** - Processes Stripe webhook events

**Note**: These functions are prepared in the `supabase-functions/` directory but require deployment via Supabase CLI or dashboard.

## Supabase Storage Buckets

Create the following storage buckets in your Supabase project:

1. **music** - For audio files (make public)
2. **covers** - For cover images (make public)

### Steps to create buckets:
1. Go to https://supabase.com/dashboard/project/gbnhptcfczxzvdketfem/storage/buckets
2. Click "New bucket"
3. Name: `music`, Public: Yes
4. Click "New bucket" again
5. Name: `covers`, Public: Yes

## Features

### For Users:
- Browse all music tracks (visible without login)
- Play music (requires active subscription)
- 3-day free trial on first subscription
- Choose between monthly and annual plans
- Multi-language interface

### For Admin:
- Upload new music tracks with cover images
- Manage existing tracks
- View user subscriptions
- Delete tracks

## Music Categories

The platform supports three categories:
1. **Ápoló Zene** (Healing Music)
2. **Egyházi Zene** (Spiritual Music)
3. **Motivációs Zene** (Motivational Music)

## Deployment

The application is deployed to Manus servers and can be accessed via the provided URL after publishing.

### Local Development:
```bash
cd anna-josef-music
pnpm install
pnpm run dev
```

### Production Build:
```bash
pnpm run build
```

## File Structure

```
anna-josef-music/
├── src/
│   ├── assets/           # Logo and images
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   └── Layout.jsx   # Main layout with navigation
│   ├── contexts/        # React contexts
│   │   ├── AuthContext.jsx
│   │   └── LanguageContext.jsx
│   ├── lib/             # Utilities and configurations
│   │   ├── supabase.js
│   │   ├── stripe.js
│   │   └── translations.js
│   ├── pages/           # Page components
│   │   ├── Home.jsx
│   │   ├── Music.jsx
│   │   ├── Pricing.jsx
│   │   ├── Admin.jsx
│   │   ├── Login.jsx
│   │   └── SignUp.jsx
│   ├── App.jsx          # Main app component
│   ├── App.css          # Global styles
│   └── main.jsx         # Entry point
├── supabase-functions/  # Edge functions (to be deployed)
│   ├── create-customer/
│   ├── create-checkout-session/
│   └── stripe-webhook/
└── index.html
```

## Security Considerations

1. **API Keys**: The Stripe secret key should be moved to environment variables in production
2. **RLS Policies**: Ensure Row Level Security is enabled on all Supabase tables
3. **CORS**: Configure appropriate CORS settings for Edge Functions
4. **Webhook Verification**: Implement webhook signature verification in production

## Troubleshooting

### Subscription not activating:
- Check Stripe webhook is configured correctly
- Verify Edge Functions are deployed
- Check Supabase logs for errors

### Music not playing:
- Ensure storage buckets are public
- Verify audio files are uploaded correctly
- Check browser console for errors

### Admin panel not accessible:
- Verify email is in `admin_users` table
- Check authentication status
- Clear browser cache and cookies

## Support

For issues or questions:
- Check Supabase logs: https://supabase.com/dashboard/project/gbnhptcfczxzvdketfem/logs
- Check Stripe events: https://dashboard.stripe.com/events
- Review browser console for client-side errors

## Next Steps

1. ✅ Deploy the application (click Publish button)
2. ⚠️ Set up Stripe webhook endpoint
3. ⚠️ Deploy Supabase Edge Functions
4. ⚠️ Create storage buckets (music, covers)
5. ⚠️ Test subscription flow end-to-end
6. ⚠️ Upload initial music tracks via admin panel

## License

© 2025 Anna & Josef Music. All rights reserved.
