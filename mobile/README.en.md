<div align="right">
  <a href="./README.md">🇧🇷 Português</a> &nbsp;•&nbsp; 🇺🇸 <b>English</b>
</div>

<div align="center">

# 📱 Truth or Dare Async Network - Mobile

![Truth or Dare Mobile](../docs/assets/banner-mobile-animated-en.svg)

---
</div>

Mobile application for the Truth or Dare platform, built with React Native and Expo. An asynchronous social network where users create and join challenges flexibly, without needing everyone to be online at the same time.

## 📌 Table of Contents

- [Technical Project Analysis](#technical-project-analysis)
  - [Main Stack](#main-stack)
  - [Architecture Summary](#architecture-summary)
  - [External Dependencies & Connectivity](#external-dependencies--connectivity)
- [Technical Requirements](#technical-requirements)
  - [Local Environment](#local-environment)
  - [Recommended Tools](#recommended-tools)
- [Getting Started](#getting-started)
  - [Option 1: Expo Go (Recommended for fast development)](#option-1-expo-go-recommended-for-fast-development)
  - [Option 2: Emulator/Simulator (Full development setup)](#option-2-emulatorsimulator-full-development-setup)
- [Available Scripts](#available-scripts)
  - [Development](#development)
  - [Quality Assurance](#quality-assurance)
  - [Utilities](#utilities)
- [IP Update Script (update_mobile_env_ip.py)](#-ip-update-script-update_mobile_env_ippy)
- [Directory Structure](#directory-structure)
- [Main Screens](#main-screens)
  - [Authentication](#-authentication)
  - [Main Feed](#-main-feed)
  - [Actions](#-actions)
  - [Clubs](#-clubs)
  - [Profile](#-profile)
  - [Search](#-search)
  - [Notifications](#-notifications)
- [Development Setup](#development-setup)
  - [Mock API](#mock-api)
  - [Theme & Design System](#theme--design-system)
  - [AsyncStorage Caching](#asyncstorage-caching)
- [Tests](#tests)
- [Development Notes](#development-notes)
  - [Feature-based Organization](#feature-based-organization)
  - [File-based Routing (Expo Router)](#file-based-routing-expo-router)
  - [TypeScript Strict](#typescript-strict)
  - [Cache Strategy](#cache-strategy)
  - [Navigation](#navigation)
- [Troubleshooting](#troubleshooting)
  - [Error: "Cannot find module 'expo'"](#error-cannot-find-module-expo)
  - [Emulator/Simulator fails to connect](#emulatorsimulator-fails-to-connect)
  - [Expo dependency mismatch](#expo-dependency-mismatch)
  - [Corrupted cache](#corrupted-cache)
  - [AsyncStorage issues](#asyncstorage-issues)
- [Builds & Distribution](#builds--distribution)
  - [Preview (development)](#preview-development)
  - [Android Build](#android-build)
  - [iOS Build](#ios-build)
  - [Web Build](#web-build)
- [Recommended Documentation](#recommended-documentation)
- [Contributing](#contributing)
  - [Workflow](#workflow)
  - [Code Standards](#code-standards)
  - [Before Submitting PR](#before-submitting-pr)
- [License](#license)

## Technical Project Analysis

### Main Stack

- **React Native 0.81.5** with React 19.1.0
- **Expo ~54.0.33** for builds and distribution
- **Expo Router v6** for file-based navigation
- **React Navigation v7** for native tabs and stacks
- **TypeScript** in `strict` mode
- **Jest + React Native Testing Library** for automated testing
- **Expo Audio** for audio recording/playback
- **Expo Image Picker** for camera and media library access

### Architecture Summary

- `app/`: Expo Router routes and screens (file-based routing)
  - `app/(tabs)/`: Bottom tabs (`explore`, `index`, `profile`)
  - `app/clubs/`: Club screens and dynamic routes
  - `app/profile/`: Profile flows
  - `app/_layout.tsx`: Root layout managing fonts, themes, and auth state

- `components/`: Reusable feature-organized components
  - `auth-recovery/`: Password recovery UI components
  - `feed/`: Feed cards and timeline UI
  - `clubs/`: Club UI components
  - `profile/`: Profile components
  - `ui/`: Base design-system primitives (Button, Input, etc.)

- `services/`: Backend API integration and local storage
  - `api.ts`: HTTP client for backend endpoints
  - `cachedApi.ts`: AsyncStorage response caching layer
  - `clubsApi.ts`: Club-specific API endpoints
  - `mediaPicker.ts`: Camera and gallery integration
  - `uploads.ts`: Signed media file uploads

- `hooks/`: Feature-scoped custom hooks
  - `useActionScreen.ts`: Camera capture state and actions
  - `useFeedState.ts`: Feed pagination and interactions
  - `useClubDetailsScreen.ts`: Club detail screen logic
  - `useNotificationsScreen.ts`: Notifications management

- `context/`: Global React contexts
  - `ThemeContext.tsx`: Light/dark theme state
  - `RecoveryFlowContext.tsx`: Password recovery state

- `constants/`: Design system tokens and configurations
  - `theme.ts`: Base design tokens
  - `*Theme.ts`: Screen-specific themes

- `types/`: Shared TypeScript definitions
- `data/`: Local mock data and development fixtures

### External Dependencies & Connectivity

- **Backend API** running on `http://localhost:3333` (development)
- **AsyncStorage** for local persistence of:
  - Authentication tokens
  - Feed cache
  - Search history
  - User preferences
- **Camera and Media Library** permissions
- **Audio access** for audio challenges and responses

## Technical Requirements

### Local Environment

- **Node.js LTS** (recommended: 20+)
- **npm** (or yarn/pnpm)
- **Expo CLI**: `npm install -g expo-cli`
- **Android Studio** (for Android Emulator)
- **Xcode** (for iOS Simulator - macOS)
- **Git** to clone the repository

### Recommended Tools

- **Expo Go** mobile app (quick testing on physical devices)
- **VS Code** with extensions:
  - ES7+ React/Redux/React-Native snippets
  - Prettier
  - ESLint
- **Android Emulator** or **iOS Simulator**
- **React Developer Tools** (DevTools)

## Getting Started

### Option 1: Expo Go (Recommended for fast development)

**Expo Go** is the fastest way to preview the app during development without running native emulators.

**Step 1:** Install Expo Go on your device
- [Expo Go on Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- [Expo Go on the App Store](https://apps.apple.com/app/expo-go/id1054318258)

**Step 2:** Clone and install dependencies

```bash
git clone https://github.com/pedrolabre/truth-or-dare-async-network.git
cd truth-or-dare-async-network/mobile
npm install
```

**Step 3:** Configure `.env.local`

```bash
python scripts/update_mobile_env_ip.py  # (On macOS/Linux, use python3)
```

**Step 4:** Start the Expo server

```bash
npx expo start
```

**Step 5:** Scan the QR code
- Open the Expo Go app
- Tap "Scan QR Code"
- Point your camera at the QR code shown in your terminal
- The app will load in seconds!

### Option 2: Emulator/Simulator (Full development setup)

**Step 1:** Clone and install dependencies

```bash
git clone https://github.com/pedrolabre/truth-or-dare-async-network.git
cd truth-or-dare-async-network/mobile
npm install
```

**Step 2:** Configure `.env.local`

```bash
# For localhost (works with local emulators)
EXPO_PUBLIC_API_URL=http://10.0.2.2:3333  # Android Emulator
EXPO_PUBLIC_API_URL=http://localhost:3333  # iOS Simulator
EXPO_PUBLIC_API_TIMEOUT=10000
EXPO_PUBLIC_ENVIRONMENT=development
```

**Environment variables:**

| Variable | Description | Example | File |
|----------|-------------|---------|------|
| `EXPO_PUBLIC_API_URL` | Backend base URL | `http://10.0.2.2:3333` (Android emu) / `http://localhost:3333` (iOS) / `http://192.168.1.100:3333` (physical) | `.env.local` |
| `EXPO_PUBLIC_API_TIMEOUT` | HTTP timeout (ms) | `10000` | `.env.local` |
| `EXPO_PUBLIC_ENVIRONMENT` | Runtime environment | `development`, `staging`, `production` | `.env.local` |

**Step 3:** Launch on emulator/simulator

```bash
# Android (requires Android Studio)
npm run android

# iOS (macOS only, requires Xcode)
npm run ios

# Web
npm run web
```

**Option 3: Tunnel (Test across external networks)**

Useful for testing on a physical device when local network routing is blocked:

```bash
npm run start:tunnel

# Scan the QR code with Expo Go
```

**Troubleshooting:**

```bash
# Clear cache and restart
npm run start:clear

# Run Expo diagnostics
npm run doctor

# Fix dependency versions
npm run fix-deps
```

## Available Scripts

### Development

| Script | Description |
|--------|-------------|
| `npx expo start` | Starts Expo dev server (use this for Expo Go) |
| `npm start` | Alias for `expo start` |
| `npm run start:clear` | Clears Metro cache and restarts |
| `npm run start:tunnel` | Starts Expo with tunnel mode |
| `npm run android` | Opens on Android emulator |
| `npm run ios` | Opens on iOS simulator |
| `npm run web` | Opens in web browser |

### Quality Assurance

| Script | Description |
|--------|-------------|
| `npm run lint` | Runs ESLint |
| `npm test` | Runs Jest tests |
| `npm run doctor` | Runs Expo diagnostics |
| `npm run fix-deps` | Aligns Expo package versions |

### Utilities

| Script | Description |
|--------|-------------|
| `npm run reset-project` | Resets project folder scaffold |
| `python scripts/update_mobile_env_ip.py` | Updates local IP in `.env.local` |

## 🔄 IP Update Script (`update_mobile_env_ip.py`)

This script is **essential** when developing with emulators or physical devices, as it automates updating your machine's LAN IP.

### Why is it needed?

- Emulators and mobile phones **cannot reach your machine's `localhost`** directly
- They need your **local LAN IP** (e.g., `192.168.1.100`)
- Whenever you switch Wi-Fi networks, your IP changes — this script detects it and updates `.env.local` automatically

### How to run

**Windows:**
```bash
python scripts/update_mobile_env_ip.py
```

**macOS/Linux:**
```bash
python3 scripts/update_mobile_env_ip.py
```

### What it does

1. **Detects** your machine's active LAN IP
2. **Updates** `EXPO_PUBLIC_API_URL` in `.env.local`
3. **Preserves** all other variables untouched
4. **Example:**
   ```bash
   # Before
   EXPO_PUBLIC_API_URL=http://192.168.1.50:3333

   # After (if your IP changes to .100)
   EXPO_PUBLIC_API_URL=http://192.168.1.100:3333
   ```

### When to use

- 🔄 **Every time** you reconnect to a network
- 🔄 **Every time** you switch Wi-Fi networks
- 🔄 **First time** you clone the repository
- ✅ **Right after** running initial setup

### Expected output

```bash
$ python scripts/update_mobile_env_ip.py
✓ IP local detectado: 192.168.1.100
✓ .env.local atualizado com sucesso!
✓ EXPO_PUBLIC_API_URL = http://192.168.1.100:3333
```

## Directory Structure

```text
mobile/
├── .env.local                     # Local environment variables (backend IP, port, etc.)
├── .env.production                # Production build environment variables
├── README.md                      # Technical app documentation (PT-BR)
├── README.en.md                   # Technical app documentation (EN, this file)
├── app.json                       # Expo configuration (app name, icons, splash screen, etc.)
├── babel.config.js                # Babel compiler configuration
├── eslint.config.js               # ESLint code style and quality rules
├── metro.config.js                # Metro bundler configuration (asset resolution)
├── package.json                   # Runtime scripts and project dependencies
├── tsconfig.json                  # TypeScript compiler settings
├── app/                           # Main routes directory (file-based Expo Router)
│   ├── _layout.tsx                # Root layout (manages fonts, themes, and auth state)
│   ├── action-screen.tsx          # Built-in camera screen for capturing challenge proofs
│   ├── index.tsx                  # Entry route (redirects to login or feed)
│   ├── login.tsx                  # User login screen
│   ├── signup-screen.tsx          # New user signup screen
│   ├── feed.tsx                   # Main feed screen (posts and activities)
│   ├── create-challenge.tsx       # New Truth or Dare creation screen
│   ├── proof-detail.tsx           # Detailed challenge response viewer
│   ├── (tabs)/                    # Bottom tab navigation screens (explore, _layout, index)
│   ├── clubs/                     # Dynamic club routes (club details by ID)
│   └── profile/                   # Dynamic external profile routes (user profile by ID)
├── assets/                        # Static assets (images, icons, and fonts)
├── components/                    # Reusable feature-scoped UI components
│   ├── ui/                        # Core design system primitives (buttons, inputs, cards, etc.)
│   ├── feed/                      # Feed list, filters, and header components
│   ├── clubs/                     # Club cards, panels, member lists, and modals
│   ├── create-challenge/          # New challenge composer and type selectors
│   ├── auth-recovery/             # Password recovery flow UI components
│   ├── action/                    # Camera capture views and action buttons
│   ├── proof-detail/              # Media viewers and proof reaction bars
│   ├── search/                    # Search bars, filters, and search history
│   ├── settings/                  # Account settings and support modals
│   └── notifications/             # User notification cards and badges
├── constants/                     # Static visual tokens (color palettes and themes)
├── context/                       # Global React contexts (ThemeContext, RecoveryFlowContext)
├── data/                          # Static mock fixtures for local development
├── docs/                          # Architecture and product documentation
├── hooks/                         # Custom React hooks (useActionScreen, useFeedState, etc.)
├── scripts/                       # Automation helper scripts (update_mobile_env_ip.py)
├── services/                      # Backend API integration and local persistence (api, uploads, cache)
├── types/                         # Shared TypeScript definitions across the app
└── __tests__/                     # Automated unit and integration test suite
```

## Main Screens

### 🔐 Authentication

- **Login** - E-mail and password sign-in
- **Signup** - New user registration
- **Forgot Password** - Password recovery request
- **Verify Code** - E-mail verification code check
- **Reset Password** - Set new password
- **Password Success** - Confirmation screen

### 📰 Main Feed

- **Feed** - Challenges and truths timeline
- **Proof Detail** - Detailed proof response viewer
- **Feed Comments** - Challenge comments thread

### 🎯 Actions

- **Action Screen** - Camera UI to record/capture proof media
- **Create Challenge** - Publish a new dare or truth
- **Media Picker** - Image and video selector

### 👥 Clubs

- **Clubs Feed** - Club-scoped prompt feed
- **Club Details** - Club info and activity wall
- **Create Group** - Create a new club/group
- **Club Members** - Member list and role management

### 👤 Profile

- **My Profile** - Authenticated user profile
- **Public Profile** - Other user's profile
- **Settings** - App and account settings

### 🔍 Search

- **Search** - Users and clubs search
- **History** - Recent searches

### 🔔 Notifications

- **Notifications** - Activity notification list
- **Unread Counter** - Unread notifications badge count

## Development Setup

### Mock API

During local UI development, mock responses can come from `data/`:

```typescript
// services/api.ts
export const api = {
  async getUser(id: string) {
    // In development mode, optionally return mock data
    if (process.env.EXPO_PUBLIC_ENVIRONMENT === 'development') {
      return mockUser;
    }
    return fetch(`${API_URL}/users/${id}`);
  }
};
```

### Theme & Design System

The app supports automatic light and dark modes:

```typescript
// context/ThemeContext.tsx
const theme = useColorScheme(); // 'light' | 'dark' | null

// constants/theme.ts
export const Colors = {
  light: { background: '#FFFFFF', ... },
  dark: { background: '#000000', ... }
};
```

### AsyncStorage Caching

The app caches API data for offline resilience:

```typescript
// services/cachedApi.ts
export const getCachedUser = async (id: string) => {
  const cached = await AsyncStorage.getItem(`user_${id}`);
  if (cached) return JSON.parse(cached);

  const fresh = await api.getUser(id);
  await AsyncStorage.setItem(`user_${id}`, JSON.stringify(fresh));
  return fresh;
};
```

## Tests

```bash
# Run all tests
npm test

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

## Development Notes

### Feature-based Organization

Code follows a **feature-based** layout:

- Each feature (`auth`, `feed`, `clubs`) groups its:
  - Components under `components/feature-name/`
  - Hooks under `hooks/useFeatureName.ts`
  - Services under `services/featureApi.ts` (when needed)
  - Types under `types/feature.ts`

### File-based Routing (Expo Router)

File path → App route:

```
app/feed.tsx              → /feed
app/clubs/[id].tsx        → /clubs/123
app/(tabs)/profile.tsx    → /profile (inside tab bar)
app/login.tsx             → /login
```

### TypeScript Strict

- No implicit `any`
- Explicit prop and hook types
- Strongly typed React contexts

### Cache Strategy

- **AsyncStorage**: Auth tokens, preferences, history
- **Fetch cache**: HTTP response caching with TTL
- **Image cache**: Managed automatically by Expo Image

### Navigation

- **Stack navigation**: Sequential flows (auth, password recovery)
- **Tab navigation**: Primary sections (feed, clubs, search, profile)
- **Deep linking**: Handled with `expo-linking`

## Troubleshooting

### Error: "Cannot find module 'expo'"

```bash
npm install
npx expo install --fix
```

### Emulator/Simulator fails to connect

```bash
# Restart Expo clearing cache
npm run start:clear

# Or use tunnel mode
npm run start:tunnel
```

### Expo dependency mismatch

```bash
npx expo-doctor@latest
npm run fix-deps
```

### Corrupted cache

```bash
npm run reset-project
rm -rf node_modules
npm install
```

### AsyncStorage issues

```bash
# Clear local app data
adb shell pm clear com.pedrolabre.todan  # Android

# Or uninstall and reinstall in simulator/emulator
```

## Builds & Distribution

### Preview (development)

```bash
npx expo start
# Scan QR code in Expo Go
```

### Android Build

```bash
eas build --platform android

# Or local native build
npx react-native run-android
```

### iOS Build

```bash
eas build --platform ios

# Or local native build (macOS)
npx react-native run-ios
```

### Web Build

```bash
npm run web
# or
eas build --platform web
```

## Recommended Documentation

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Expo Router Guide](https://docs.expo.dev/router/introduction/)
- [React Navigation](https://reactnavigation.org/)
- [TypeScript React Native](https://reactnative.dev/docs/typescript)

## Contributing

To contribute new features or fixes:

### Workflow

1. **Create a descriptive branch:**
   ```bash
   git checkout -b feature/new-screen
   # or
   git checkout -b fix/bug-fix
   ```

2. **Implement the feature:**
   - Place components in `components/feature-name/`
   - Place custom hooks in `hooks/`
   - Place shared types in `types/`
   - Add tests under `__tests__/`

3. **Test across platforms:**
   ```bash
   npm run android
   npm run ios
   npm run web
   ```

4. **Run linting and tests:**
   ```bash
   npm run lint
   npm test
   ```

5. **Commit and Push:**
   ```bash
   git commit -m "feat: description of change"
   git push origin feature/new-screen
   ```

6. **Open a Pull Request**

### Code Standards

- **Functional components** with hooks
- **Explicit types** for component props
- **Centralized themes** in `constants/`
- **Services abstract the API** (avoid calling `fetch` directly in UI components)
- **Custom hooks** encapsulate complex state/effects

### Before Submitting PR

- ✅ Tested on Android
- ✅ Tested on iOS
- ✅ Tested on Web
- ✅ `npm run lint` passes
- ✅ `npm test` passes
- ✅ Zero console errors/warnings
- ✅ Valid TypeScript types

## License

This project is proprietary property.
