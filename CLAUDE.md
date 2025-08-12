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
```

### Testing & Quality
```bash
# Run tests in watch mode
npm test

# Run linter
npm run lint
```

## Architecture

### Full-Stack Type Safety with Convex
This project implements end-to-end type safety using Convex's generated types system:

1. **Schema Definition**: All data structures defined in `convex/schema.ts` with TypeScript validators
2. **Generated Types**: `npx convex dev` automatically generates `convex/_generated/dataModel.d.ts`
3. **Frontend Integration**: Import and use `Doc<"tablename">` and `Id<"tablename">` types throughout React Native components
4. **Backend Functions**: Use generated types in queries, mutations, and actions for complete type safety

### Key Files
- `convex/schema.ts` - Database schema with comprehensive TypeScript validators
- `convex/_generated/dataModel.d.ts` - Auto-generated types (DO NOT EDIT)
- `convex/auth.ts` - Main authentication configuration with all providers
- `app/_layout.tsx` - Root layout with ConvexAuthProvider and secure storage setup
- `app/index.tsx` - Main app entry with authenticated/unauthenticated routing

### Tech Stack
- **Frontend**: Expo, React Native, Tamagui (UI library)
- **Backend**: Convex (serverless backend with full TypeScript support)
- **Auth**: Convex Auth with Auth.js providers

## Current Project Status

### ✅ COMPLETED FEATURES
- **✅ Authentication System**: Multi-provider auth with Convex Auth working perfectly
- **✅ Resources Screen**: Full-featured legal aid services with search, filtering, and working favorites
- **✅ Favorites System**: Complete implementation with toggle mutations and UI state management
- **✅ Backend Excellence**: All TypeScript compilation errors resolved, Convex best practices implemented
- **✅ Type Safety**: End-to-end TypeScript with generated Convex types
- **✅ Convex Optimization**: `lawyers.ts` officially validated by Convex experts as following best practices
- **✅ Home Screen Legal Areas**: LegalAreaDetailSheet integration with proper navigation

### 🔄 ACTIVE DEVELOPMENT
- **Legal Area Favorites**: Add favorite functionality to LegalAreaDetailSheet component

### 🎯 NEXT PRIORITIES
- **Help Tab Implementation**: FAQ and contact information
- **Profile/Settings Tab**: User preferences and account management

## Development Notes

### **Essential Development Workflow:**
1. **Always start `npx convex dev` first** - This generates types and watches for schema changes
2. **Use generated types everywhere** - Import `Doc`, `Id`, and API types from `convex/_generated`
3. **UI Framework**: Use Tamagui components and styling throughout - avoid React Native StyleSheet objects

### **Convex Best Practices (Officially Validated):**
The `lawyers.ts` file demonstrates production-ready Convex optimization patterns:
- **Strategic index usage**: Compound indexes with selective filtering
- **Performance optimization**: `.withIndex()` prioritized over `.filter()`
- **Scalable architecture**: Production-ready for 1000+ datasets
- **Official validation**: Convex experts confirmed "follows best practices perfectly"

### **Favorites System Implementation:**
Complete favorites functionality implemented across all resource types:
- **Backend**: Toggle mutations and favorite queries in `lawyers.ts`, `legalAidServices.ts`, and `legalAreaFavorites.ts`
- **Database**: Separate favorite tables (`userFavoriteLawyers`, `userFavoriteServices`, `userFavoriteAreas`) with compound indexes
- **Frontend**: Efficient UI state management using batch favorite ID queries
- **Authentication**: Proper user validation and security in all favorite operations

### **Project Migration Context:**
This project is the **target destination** for migrating from the **Access Alberta Legal (AAL)** project (`~/projs/mobile-class/aal`) while:
- Maintaining the working authentication system
- Converting all styling from React Native StyleSheet to Tamagui components
- Preserving the legal help app functionality and content

## Database Schema Overview

### **Core Tables:**
- **`users`** - Extended Convex Auth users table with custom fields (role, location, preferences)
- **`legalAreaDetails`** - Main legal information with urgency levels and complexity
- **`lawyers`** - Legal professionals with specializations, ratings, and contact info
- **`legalAidServices`** - Service providers with location and availability data

### **User Management Tables:**
- **`userFavoriteAreas`**, **`userFavoriteLawyers`**, **`userFavoriteServices`** - Separate favorite tables for type safety
- **`userSearchHistory`** - Search analytics and recommendations
- **`userRecommendation*`** - AI-driven recommendations for different content types

## Environment Variables Required
- `EXPO_PUBLIC_CONVEX_URL` - Convex deployment URL
- `CONVEX_SITE_URL` - Site URL for auth redirects
- OAuth: `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- Email: `AUTH_RESEND_KEY`, `AUTH_EMAIL`
- SMS: `AUTH_TWILIO_*` variables for phone OTP