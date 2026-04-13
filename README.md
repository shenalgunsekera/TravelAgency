# Serendib Travel — Complete Platform Guide

A full-stack travel agency platform for Sri Lanka tours. Includes a production-ready Next.js 15 website and an Expo React Native mobile app, sharing a Firebase backend and one admin panel.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Setup Guide](#setup-guide)
   - [Firebase Setup](#1-firebase-setup)
   - [Cloudinary Setup](#2-cloudinary-setup)
   - [Website Setup](#3-website-setup)
   - [Mobile App Setup](#4-mobile-app-setup)
4. [Running the Apps](#running-the-apps)
5. [Admin Panel](#admin-panel)
6. [Deploying to Production](#deploying-to-production)
7. [Adding New Packages](#adding-new-packages)
8. [AI Chatbot Setup](#ai-chatbot-setup)
9. [Making Someone an Admin](#making-someone-an-admin)
10. [Customization Guide](#customization-guide)

---

## Project Structure

```
Travel Agency/
├── apps/
│   ├── web/          ← Next.js 15 website
│   └── mobile/       ← Expo React Native app
├── packages/
│   └── shared/       ← Shared TypeScript types and pricing logic
├── firestore.rules   ← Firebase security rules
├── firestore.indexes.json
└── README.md
```

---

## Tech Stack

| Layer | Website | Mobile App |
|-------|---------|------------|
| Framework | Next.js 15 (App Router) | Expo SDK 52 + Expo Router v4 |
| Language | TypeScript | TypeScript |
| Styling | Tailwind CSS v3 | NativeWind v4 |
| Animations | Framer Motion v11 | React Native Reanimated v3 |
| State | React Context + Zustand | Zustand |
| Auth | Firebase Auth | Firebase Auth |
| Database | Firestore | Firestore |
| Images | Cloudinary | Cloudinary (URLs) |
| AI Chat | Google Gemini Flash | Via web API |
| Theme | next-themes | Zustand + AsyncStorage |

---

## Setup Guide

### 1. Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (e.g., `serendib-travel`)
3. Enable **Authentication** → Sign-in methods:
   - **Email/Password** → Enable
   - **Google** → Enable (download the google-services.json for mobile)
4. Enable **Firestore Database** → Start in production mode
5. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
6. Get your config from **Project Settings → General → Your apps → Web app**

### 2. Cloudinary Setup

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Settings → Upload → Upload presets**
3. Create an unsigned upload preset named `serendib_unsigned`
4. Note your **Cloud Name** from the dashboard

### 3. Website Setup

```bash
# Navigate to web app
cd apps/web

# Copy env file
cp .env.local.example .env.local

# Fill in your values in .env.local:
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
GEMINI_API_KEY=...  (from Google AI Studio — free)

# Install dependencies (from project root)
cd ../..
npm install

# Run the website
npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Mobile App Setup

```bash
cd apps/mobile

# Copy env file
cp .env.example .env.local

# Install Expo CLI globally (if not installed)
npm install -g expo-cli eas-cli

# Install dependencies
npm install

# For Google Sign-In on mobile, configure your Google OAuth credentials:
# 1. Add a native Android/iOS app in Firebase console
# 2. Download google-services.json (Android) / GoogleService-Info.plist (iOS)
# 3. Place in apps/mobile/ root

# Start development server
npm start
```

Then press:
- `a` — Open Android emulator
- `i` — Open iOS simulator
- `w` — Open in browser
- Scan QR with Expo Go app on your phone

---

## Running the Apps

```bash
# From project root:

# Run website only
npm run dev:web

# Run mobile app only
npm run dev:mobile

# Both simultaneously (use two terminal windows)
```

---

## Admin Panel

The admin panel is at `/admin` on the website.

**To access admin panel:**
1. Create an account normally via `/signup`
2. Go to Firebase Console → Firestore → `users` collection
3. Find your user document
4. Change `role` field from `"user"` to `"admin"`
5. Now go to `/admin` — you'll have full access

**Admin Features:**
- **Dashboard** — Revenue overview, recent bookings, top packages
- **Packages** — Create, edit, activate/deactivate, delete packages
- **Bookings** — View all bookings, change status (pending → confirmed → completed)
- **Users** — View all registered users, change roles

**To create a new package via admin:**
1. Go to `/admin/packages`
2. Click "New Package"
3. Fill in all fields (title, description, cover image URL, pricing tiers, etc.)
4. Click "Create Package" — it appears immediately on the website

---

## Deploying to Production

### Website (Vercel — Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Set root directory to `apps/web`
4. Add all environment variables from `.env.local`
5. Deploy — done! Vercel handles everything automatically

```bash
# Or via CLI:
npm i -g vercel
cd apps/web
vercel --prod
```

### Mobile App (EAS Build)

```bash
cd apps/mobile

# Configure EAS
eas build:configure

# Build for Android
eas build --platform android --profile production

# Build for iOS
eas build --platform ios --profile production

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

---

## Adding New Packages

**Via Admin Panel (Recommended):**
1. Log in as admin
2. Go to `/admin/packages/new`
3. Fill in all details
4. Set "Active" to true and "Featured" if it should appear on homepage
5. Save

**Via Code (for seed data):**
Edit `packages/shared/src/constants/sri-lanka.constants.ts` and add to `SEED_PACKAGES`.

**Package Pricing Tiers:**
```
1-2 people: $890/person  (higher price for small groups)
3-6 people: $750/person  (group discount)
7-15 people: $620/person (larger group discount)
```

---

## AI Chatbot Setup

The chatbot uses Google Gemini (free tier available).

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Create an API key
3. Add to website `.env.local`:
   ```
   GEMINI_API_KEY=your_key_here
   ```
4. The chatbot at the bottom-right of every page is now live

**Customizing chatbot behavior:**
Edit `apps/web/src/app/api/chatbot/route.ts` — modify the `SYSTEM_PROMPT` constant to change Seren's personality, add package details, or update FAQs.

For the mobile app, the chatbot calls your deployed website's `/api/chatbot` endpoint:
```
EXPO_PUBLIC_CHATBOT_API_URL=https://your-site.vercel.app/api/chatbot
```

---

## Making Someone an Admin

1. That person creates an account via `/signup` or the mobile app
2. You go to Firebase Console
3. Navigate to: Firestore → users → (find their document by email)
4. Edit the `role` field → change to `"admin"` or `"super_admin"`
5. They now have admin access on both website and mobile app

---

## Customization Guide

### Changing Colors
Edit `apps/web/tailwind.config.ts` — find the `colors` section:
```ts
primary: {
  700: '#0f5c5c',  // ← Change this (main brand color)
},
accent: {
  500: '#c9974c',  // ← Change this (gold accent)
}
```

### Changing the Agency Name
Search and replace `Serendib` across all files with your agency name.

### Adding New Destinations
Edit `packages/shared/src/constants/sri-lanka.constants.ts` → `DESTINATIONS` array.

### Changing Pricing Logic
Edit `packages/shared/src/utils/pricing.utils.ts` — the `calculatePrice` function. Changes apply to both web and mobile automatically.

### Customizing the Hero Slides
Edit `apps/web/src/components/home/HeroSection.tsx` → `HERO_SLIDES` array.

### Adding More Sri Lanka Content
The platform is designed to easily expand to other countries in the future. To add another country:
1. Add new constants file in `packages/shared/src/constants/`
2. Add packages via admin panel with the new destinations
3. Update navigation to include the new country section

---

## Environment Variables Reference

### Website (`apps/web/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase client SDK config |
| `FIREBASE_ADMIN_*` | Firebase Admin SDK (server-side) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Unsigned upload preset name |
| `GEMINI_API_KEY` | Google Gemini API key for chatbot |
| `NEXT_PUBLIC_APP_URL` | Your deployed website URL |

### Mobile (`apps/mobile/.env.local`)

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_FIREBASE_*` | Same Firebase config |
| `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `EXPO_PUBLIC_CHATBOT_API_URL` | URL of your deployed website's chatbot API |

---

## Key URLs

| Page | URL |
|------|-----|
| Home | `/` |
| All Packages | `/packages` |
| Package Detail | `/packages/[slug]` |
| Login | `/login` |
| Sign Up | `/signup` |
| Dashboard | `/dashboard` |
| Admin Panel | `/admin` |
| Admin Packages | `/admin/packages` |
| Admin Bookings | `/admin/bookings` |
| Create Package | `/admin/packages/new` |

---

## Support

For technical issues or questions about this codebase, refer to the documentation of each framework:
- [Next.js Docs](https://nextjs.org/docs)
- [Expo Docs](https://docs.expo.dev)
- [Firebase Docs](https://firebase.google.com/docs)
- [NativeWind Docs](https://www.nativewind.dev)
- [Framer Motion Docs](https://www.framer.com/motion/)
