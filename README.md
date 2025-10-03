# 🎵 Anna & Josef Music

A professional music streaming platform with subscription management, multi-language support, and comprehensive admin capabilities.

![Anna & Josef Music](src/assets/logo.png)

## ✨ Features

### 🎧 For Users
- **Browse Music Library** - View all tracks with beautiful cover art
- **Global Search** - Fast, real-time search across tracks, artists, and categories (Ctrl+K)
- **Multi-language Support** - English, German (Deutsch), Hungarian (Magyar)
- **Subscription Plans** - Monthly ($2.99) and Annual ($24.99) with 3-day free trial
- **Secure Authentication** - Powered by Supabase Auth
- **Responsive Design** - Works seamlessly on all devices

### 🎛️ For Administrators
- **Professional Admin Panel** - PhD-level music management system
- **Drag & Drop Upload** - Easy file upload with preview
- **Progress Tracking** - Real-time upload progress bar
- **Track Management** - Search, filter, and delete tracks
- **User Management** - View users and subscription status
- **Dashboard Analytics** - Track statistics and revenue
- **Multilingual Interface** - Admin panel in 3 languages

### 🎼 Music Categories
- **Christian Music** (Keresztény Zene / Christliche Musik)
- **Caregiver Music** (Ápoló Zene / Pflege Musik) - For 24-hour caregivers
- **Motivational Music** (Motivációs Zene / Motivierende Musik)

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Payments**: Stripe
- **Deployment**: Manus Servers
- **Version Control**: GitHub

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)
- Supabase account
- Stripe account

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/dailyatti/anna-and-josef.git
cd anna-and-josef
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
VITE_STRIPE_MONTHLY_PRICE=your_monthly_price_id
VITE_STRIPE_YEARLY_PRICE=your_yearly_price_id
```

4. **Run development server**
```bash
pnpm run dev
```

5. **Build for production**
```bash
pnpm run build
```

## 🗄️ Database Setup

### Required Tables

**tracks**
```sql
CREATE TABLE tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  category TEXT NOT NULL,
  genre TEXT,
  description TEXT,
  audio_url TEXT NOT NULL,
  cover_image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**admin_users**
```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**stripe_customers**
```sql
CREATE TABLE stripe_customers (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  customer_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**stripe_subscriptions**
```sql
CREATE TABLE stripe_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  customer_id TEXT NOT NULL,
  subscription_id TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  price_id TEXT,
  current_period_start BIGINT,
  current_period_end BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Storage Buckets

Create two public storage buckets:
- `tracks` - For audio files
- `track-images` - For cover images

### Storage Policies

```sql
-- Allow authenticated users to upload
CREATE POLICY "Admin can upload tracks" ON storage.objects 
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'tracks');

CREATE POLICY "Admin can upload images" ON storage.objects 
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'track-images');

-- Allow authenticated users to delete
CREATE POLICY "Admin can delete tracks" ON storage.objects 
  FOR DELETE TO authenticated USING (bucket_id = 'tracks');

CREATE POLICY "Admin can delete images" ON storage.objects 
  FOR DELETE TO authenticated USING (bucket_id = 'track-images');

-- Allow public read access
CREATE POLICY "Public can read tracks" ON storage.objects 
  FOR SELECT TO public USING (bucket_id = 'tracks');

CREATE POLICY "Public can read images" ON storage.objects 
  FOR SELECT TO public USING (bucket_id = 'track-images');
```

## 👤 Admin Access

To grant admin access to a user, add their email to the `admin_users` table:

```sql
INSERT INTO admin_users (email) VALUES ('your-email@example.com');
```

Admin users get:
- Access to the Admin panel
- Lifetime subscription (automatic)
- Full music upload/delete permissions
- User management access
- Dashboard statistics

## 🎨 Features in Detail

### Global Search
- **Keyboard Shortcut**: `Ctrl+K` or `Cmd+K`
- **Real-time Results**: Instant search as you type
- **Smart Matching**: Searches titles, artists, categories, and descriptions
- **Beautiful UI**: Modal with cover art and category badges
- **Keyboard Navigation**: Arrow keys, Enter, and Escape support

### Admin Panel
- **Dashboard**: Statistics overview (tracks, users, subscriptions, revenue)
- **Upload Music**: Drag & drop interface with progress tracking
- **Manage Tracks**: Search, filter by category, and delete
- **Manage Users**: View all users and subscription status
- **Multilingual**: Full translation in English, German, and Hungarian

### Subscription System
- **3-Day Free Trial**: Automatic for all new subscriptions
- **Two Plans**: Monthly ($2.99) and Annual ($24.99)
- **Stripe Integration**: Secure payment processing
- **Access Control**: Music playback restricted to active subscribers

## 📱 Responsive Design

The platform is fully responsive and optimized for:
- 📱 Mobile devices (320px+)
- 📱 Tablets (768px+)
- 💻 Desktops (1024px+)
- 🖥️ Large screens (1920px+)

## 🌍 Multi-language Support

Available languages:
- 🇬🇧 English (default)
- 🇩🇪 Deutsch (German)
- 🇭🇺 Magyar (Hungarian)

All UI elements, admin panel, and messages are fully translated.

## 🔒 Security

- **Environment Variables**: Sensitive keys stored in .env
- **Row Level Security**: Supabase RLS policies enabled
- **Secure Authentication**: Supabase Auth with JWT
- **Payment Security**: PCI-compliant Stripe integration
- **Admin Verification**: Email-based admin access control

## 📄 License

© 2025 Anna & Josef Music. All rights reserved.

## 🤝 Contributing

This is a private project. For inquiries, please contact the repository owner.

## 📞 Support

For issues or questions:
1. Check the documentation files (SETUP_GUIDE.md, ADMIN_GUIDE.md)
2. Review the Supabase Dashboard for backend issues
3. Check Stripe Dashboard for payment issues
4. Contact the development team

## 🎯 Roadmap

- [ ] Playlist functionality
- [ ] Offline listening
- [ ] Social sharing
- [ ] Artist profiles
- [ ] Advanced analytics
- [ ] Mobile apps (iOS/Android)

---

**Built with ❤️ by the Anna & Josef Music team**
