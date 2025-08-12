# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Expo React Native application that demonstrates comprehensive authentication using Convex Auth. It showcases multiple authentication providers including OAuth (GitHub, Google), email/phone OTP, magic links, and password-based authentication.

## Documentation Structure

For detailed guidance on specific aspects of this project, refer to these specialized documentation files:

- **@docs/development-workflow.md** - Essential commands, setup requirements, testing procedures, and debugging techniques
- **@docs/convex-best-practices.md** - Convex-specific patterns, type safety, indexing strategies, and performance optimization
- **@docs/convex-auth-best-practices.md** - Complete Convex Auth setup, OAuth configuration, debugging, and security patterns
- **@docs/tamagui-guidelines.md** - UI framework usage, component patterns, styling conventions, and migration from StyleSheet
- **@docs/project-structure.md** - Folder organization, file naming conventions, component architecture, and import patterns
- **@docs/database-schema.md** - Complete schema overview, table relationships, indexing strategies, and data modeling

## Quick Start

### Essential Commands
```bash
# Install dependencies
npm install

# Start Convex backend development server (REQUIRED FIRST)
npx convex dev

# Start Expo development server (in new terminal)
npx expo start

# Run tests
npm test

# Run linter
npm run lint
```

### Architecture Overview
- **Frontend**: Expo, React Native, Tamagui (UI library)
- **Backend**: Convex (serverless backend with full TypeScript support)
- **Auth**: Convex Auth with Auth.js providers
- **Type Safety**: End-to-end TypeScript with generated Convex types

### Key Files
- `convex/schema.ts` - Database schema with comprehensive TypeScript validators
- `convex/_generated/dataModel.d.ts` - Auto-generated types (DO NOT EDIT)
- `convex/auth.ts` - Main authentication configuration with all providers
- `app/_layout.tsx` - Root layout with ConvexAuthProvider and secure storage setup

## Current Project Status

### ✅ COMPLETED FEATURES
- **Authentication System**: Multi-provider auth with Convex Auth working perfectly
- **Resources Screen**: Full-featured legal aid services with search, filtering, and working favorites
- **Favorites System**: Complete implementation with toggle mutations and UI state management
- **Backend Excellence**: All TypeScript compilation errors resolved, Convex best practices implemented
- **Type Safety**: End-to-end TypeScript with generated Convex types
- **Home Screen Legal Areas**: LegalAreaDetailSheet integration with proper navigation

### 🔄 ACTIVE DEVELOPMENT
- **Legal Area Favorites**: Add favorite functionality to LegalAreaDetailSheet component

### 🎯 NEXT PRIORITIES
- **Help Tab Implementation**: FAQ and contact information
- **Profile/Settings Tab**: User preferences and account management

## Critical Development Guidelines

### **Essential Workflow (see @docs/development-workflow.md for details):**
1. **Always start `npx convex dev` FIRST** - Generates types and watches for schema changes
2. **Wait for type generation** - Ensure `_generated/` files exist before starting app
3. **Use generated types everywhere** - Import `Doc`, `Id`, and API types from `convex/_generated`

### **UI Framework (see @docs/tamagui-guidelines.md for details):**
- **Always use Tamagui components** instead of React Native base components
- **Avoid React Native StyleSheet objects** - use Tamagui's styling system
- **Use design tokens** for consistent spacing, colors, and typography

### **Performance (see @docs/convex-best-practices.md for details):**
- **Strategic index usage**: Use `.withIndex()` before `.filter()` for optimal performance
- **Validated patterns**: The `lawyers.ts` file follows officially validated Convex best practices
- **Type safety**: Leverage generated types for compile-time error prevention

## Environment Variables Required
```bash
# Convex Configuration
EXPO_PUBLIC_CONVEX_URL=https://your-convex-deployment.convex.cloud
CONVEX_SITE_URL=http://localhost:8081

# OAuth Providers
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

# Email Provider (Resend)
AUTH_RESEND_KEY=your_resend_api_key
AUTH_EMAIL=noreply@yourapp.com

# SMS Provider (Twilio)
AUTH_TWILIO_ACCOUNT_SID=your_twilio_account_sid
AUTH_TWILIO_AUTH_TOKEN=your_twilio_auth_token
AUTH_TWILIO_VERIFY_SID=your_twilio_verify_service_sid
```

For comprehensive guidance on any aspect of this project, refer to the appropriate documentation file linked above using the `@docs/` directive.