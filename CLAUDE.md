# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Expo React Native application that demonstrates comprehensive authentication using Convex Auth. It showcases multiple authentication providers including OAuth (GitHub, Google), email/phone OTP, magic links, and password-based authentication.

## Essential Commands

### Development
```bash
# Install dependencies
npm install

# Start Convex backend development server (required before starting app)
npx convex dev

# Start Expo development server
npx expo start

# Start on specific platforms
npx expo start --ios
npx expo start --android  
npx expo start --web
```

### Testing & Quality
```bash
# Run tests in watch mode
npm test

# Run linter
npm run lint

# Build for different platforms
npx expo run:android
npx expo run:ios
npx expo start --web
```

## Architecture

### Authentication Flow
- **Backend**: Convex Auth handles all authentication logic in `convex/auth.ts`
- **Frontend**: ConvexAuthProvider wraps the app in `app/_layout.tsx` with secure storage integration
- **UI**: Tab-based authentication showcase in `app/SignIn.tsx` with separate components for each auth method

### Key Files
- `convex/auth.ts` - Main authentication configuration with all providers
- `convex/schema.ts` - Database schema extending Convex Auth tables  
- `convex/http.ts` - HTTP routes for auth endpoints
- `app/_layout.tsx` - Root layout with ConvexAuthProvider and secure storage setup
- `app/index.tsx` - Main app entry with authenticated/unauthenticated routing
- `app/SignIn.tsx` - Authentication UI with tabbed interface

### Authentication Providers Structure
- `app/auth/oauth/` - OAuth providers (GitHub, Google)
- `app/auth/otp/` - OTP authentication (email and SMS)
- `app/auth/password/` - Password-based authentication with reset
- `app/auth/SignInFormEmailLink.tsx` - Magic link authentication

### Tech Stack
- **Frontend**: Expo, React Native, Tamagui (UI library)
- **Backend**: Convex (serverless backend)
- **Auth**: Convex Auth with Auth.js providers
- **Storage**: Expo SecureStore for tokens
- **Email**: Resend for OTP/magic links
- **SMS**: Twilio for phone OTP

### Environment Variables Required
- `EXPO_PUBLIC_CONVEX_URL` - Convex deployment URL
- `CONVEX_SITE_URL` - Site URL for auth redirects
- `EXPO_URL` - Mobile app URL for redirects
- `SITE_URL` - Web URL for redirects
- OAuth: `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- Email: `AUTH_RESEND_KEY`, `AUTH_EMAIL`
- SMS: `AUTH_TWILIO_ACCOUNT_SID`, `AUTH_TWILIO_AUTH_TOKEN`, `AUTH_TWILIO_FROM_NUMBER`, `AUTH_TWILIO_SERVICE_SID`

## Project Migration Context

This project is the **target destination** for migrating from the **Access Alberta Legal (AAL)** project:

- **Source Project**: `~/projs/mobile-class/aal` - Original legal help app with broken auth flow and basic React Native styling
- **Target Project**: `~/projs/expo-convex-auth` - This project with working Convex Auth and Tamagui UI library
- **Migration Goal**: Gradually migrate features from the AAL project to this project while:
  - Maintaining the working authentication system
  - Converting all styling from React Native StyleSheet to Tamagui components
  - Preserving the legal help app functionality and content
  - Improving UI consistency and maintainability with Tamagui

### Migration Status
- ✅ Authentication system working (Google OAuth functional)
- ✅ Basic Home component with carousel implemented using Tamagui
- 🔄 Ongoing: Migrating remaining AAL features to this codebase

## Development Notes

- Always start `npx convex dev` before starting the Expo development server
- The app uses conditional rendering based on authentication state via `<Authenticated>` and `<Unauthenticated>` components
- Authentication state is managed by Convex Auth and persisted via SecureStore on mobile/localStorage on web
- All auth providers are configured in `convex/auth.ts` and can be easily enabled/disabled
- **UI Framework**: Use Tamagui components and styling throughout - avoid React Native StyleSheet objects
- When migrating features from AAL project, always convert styling to Tamagui patterns
- Tests use Jest with jest-expo preset
- Project uses TypeScript with strict type checking enabled
- Convex functions are located in `convex/` directory with their own TypeScript configuration
- todo 1: I want the user to login everytime to test my convex auth.
- todo 2: I want to add according component to the help session, it must be clear design, and uses third party library.
- todo 3: the help page should have a AI chatbot ICON that when click, opens a sheet which will be the placeholder for future AI communication feature
- todo 4: the app should use a proper splash screen, and should stay on the login/signup page before going to the home page
- todo 5: update the profile tab include the signout component that is already implmeted so that the user can logout