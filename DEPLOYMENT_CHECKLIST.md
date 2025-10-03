# Deployment Checklist for Anna & Josef Music Platform

## ✅ Completed Steps

### 1. Database Setup
- [x] Supabase project created and configured
- [x] Database tables created (tracks, stripe_customers, stripe_subscriptions, admin_users, error_logs)
- [x] Admin user added (dailyatti.jns@gmail.com)
- [x] Row Level Security (RLS) enabled on tables

### 2. Frontend Development
- [x] React application created with Vite
- [x] Multi-language support implemented (English, German, Hungarian)
- [x] Authentication system integrated with Supabase
- [x] Music player with playback controls
- [x] Subscription management UI
- [x] Admin panel for music upload and management
- [x] Responsive design with Tailwind CSS
- [x] Logo and branding integrated

### 3. Payment Integration
- [x] Stripe keys configured
- [x] Price IDs set up for monthly and annual plans
- [x] Checkout flow prepared
- [x] 3-day free trial configured

### 4. Deployment
- [x] Production build created
- [x] Application packaged for Manus deployment
- [x] Deployment ready (awaiting publish)

## ⚠️ Post-Deployment Steps Required

### 1. Stripe Webhook Configuration (CRITICAL)

**Action Required**: Set up webhook in Stripe Dashboard

1. Go to: https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Webhook URL: `https://gbnhptcfczxzvdketfem.supabase.co/functions/v1/stripe-webhook`
4. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `checkout.session.completed`
5. Save and copy the webhook signing secret

**Why**: Without this, subscription status won't update automatically in the database.

### 2. Supabase Storage Buckets (CRITICAL)

**Action Required**: Create storage buckets for music and images

1. Go to: https://supabase.com/dashboard/project/gbnhptcfczxzvdketfem/storage/buckets
2. Create bucket named `music`:
   - Name: music
   - Public: Yes
   - File size limit: 50MB
   - Allowed MIME types: audio/*
3. Create bucket named `covers`:
   - Name: covers
   - Public: Yes
   - File size limit: 5MB
   - Allowed MIME types: image/*

**Why**: Admin panel needs these buckets to upload music files and cover images.

### 3. Supabase Edge Functions Deployment (IMPORTANT)

**Action Required**: Deploy Edge Functions via Supabase CLI

The following functions are prepared in `supabase-functions/` directory:
- `create-customer` - Creates Stripe customer records
- `create-checkout-session` - Handles subscription checkout
- `stripe-webhook` - Processes Stripe events

**Deployment via Supabase CLI**:
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link project
supabase link --project-ref gbnhptcfczxzvdketfem

# Deploy functions
supabase functions deploy create-customer
supabase functions deploy create-checkout-session
supabase functions deploy stripe-webhook
```

**Alternative**: Deploy via Supabase Dashboard
1. Go to Edge Functions section
2. Create new function
3. Copy code from respective files
4. Deploy

**Why**: These functions handle the server-side Stripe integration.

### 4. Update Frontend API Endpoints (IMPORTANT)

**Action Required**: Update the Pricing page to use correct API endpoints

Once Edge Functions are deployed, update `/src/pages/Pricing.jsx`:

Replace:
```javascript
const response = await fetch('/api/create-customer', {
```

With:
```javascript
const response = await fetch('https://gbnhptcfczxzvdketfem.supabase.co/functions/v1/create-customer', {
```

And:
```javascript
const response = await fetch('/api/create-checkout-session', {
```

With:
```javascript
const response = await fetch('https://gbnhptcfczxzvdketfem.supabase.co/functions/v1/create-checkout-session', {
```

### 5. Test Complete Flow (RECOMMENDED)

**Action Required**: End-to-end testing

1. **Sign Up Flow**:
   - Create new account
   - Verify email confirmation
   - Check user appears in database

2. **Subscription Flow**:
   - Click on pricing plan
   - Complete Stripe checkout
   - Verify 3-day trial is applied
   - Check subscription appears in database
   - Verify music playback is enabled

3. **Admin Flow**:
   - Login as admin (dailyatti.jns@gmail.com)
   - Upload a test music track
   - Verify file appears in storage
   - Check track appears on music page

4. **Multi-language**:
   - Switch between English, German, Hungarian
   - Verify all text translates correctly

### 6. Security Hardening (RECOMMENDED)

**Action Required**: Move sensitive keys to environment variables

1. In Supabase Edge Functions, use environment secrets:
   ```typescript
   const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY')
   ```

2. Set secrets via Supabase CLI:
   ```bash
   supabase secrets set STRIPE_SECRET_KEY=your_stripe_secret_key...
   ```

3. Update webhook verification to use signing secret

## 📊 Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| Frontend | ✅ Ready | Deployed to Manus |
| Database | ✅ Ready | Supabase configured |
| Authentication | ✅ Ready | Admin user created |
| Storage | ⚠️ Pending | Buckets need creation |
| Edge Functions | ⚠️ Pending | Need deployment |
| Stripe Webhook | ⚠️ Pending | Need configuration |
| Testing | ⚠️ Pending | End-to-end test needed |

## 🚀 Quick Start After Deployment

1. **Publish the application** (click the Publish button)
2. **Create storage buckets** (music, covers)
3. **Deploy Edge Functions** (via CLI or dashboard)
4. **Configure Stripe webhook**
5. **Update API endpoints** in Pricing.jsx
6. **Test subscription flow**
7. **Upload first music tracks** via admin panel

## 📞 Support Resources

- **Supabase Dashboard**: https://supabase.com/dashboard/project/gbnhptcfczxzvdketfem
- **Stripe Dashboard**: https://dashboard.stripe.com
- **Documentation**: See SETUP_GUIDE.md
- **Admin Panel**: /admin (after deployment)

## ⚡ Known Limitations

1. **Payment Processing**: Requires Edge Functions deployment to work
2. **Music Upload**: Requires storage buckets to be created
3. **Webhook Events**: Won't process until webhook is configured

## 🎯 Success Criteria

The platform is fully operational when:
- ✅ Users can sign up and log in
- ✅ Users can subscribe with 3-day trial
- ✅ Subscribed users can play music
- ✅ Admin can upload new tracks
- ✅ Multi-language switching works
- ✅ Stripe payments are processed
- ✅ Subscription status updates automatically

---

**Last Updated**: October 3, 2025  
**Version**: 1.0.0  
**Deployment Target**: Manus Servers
