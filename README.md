# Access Alberta Legal

A React Native application providing accessible legal resources and professional connections for Albertans. Built with [Expo](https://expo.dev) and [Convex](https://www.convex.dev), featuring comprehensive authentication via [Convex Auth](https://labs.convex.dev/auth).

## Prerequisites

- Node.js 18+ (LTS recommended)
- iOS Simulator (macOS) or Android Studio (Android emulator)
- EAS CLI for development builds: `npm install -g eas-cli`

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Convex environment variables

**⚠️ CRITICAL: Set these in your Convex dashboard** via `npx convex env set`:

```bash
# OAuth Providers (required for OAuth login)
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

# Email Provider - Resend (required for email auth)
AUTH_RESEND_KEY=your_resend_api_key
AUTH_EMAIL=noreply@yourapp.com

# SMS Provider - Twilio (required for phone auth)
AUTH_TWILIO_ACCOUNT_SID=your_twilio_account_sid
AUTH_TWILIO_AUTH_TOKEN=your_twilio_auth_token
AUTH_TWILIO_VERIFY_SID=your_twilio_verify_service_sid

# Redirect URLs (critical for OAuth)
SITE_URL=http://localhost:8081
```

### 3. Create local .env file

```bash
# Required for app to connect to Convex
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
```

### 4. Start development servers

**Important: Always start Convex first!**

```bash
# Terminal 1: Start Convex backend (REQUIRED FIRST)
npx convex dev

# Terminal 2: Start Expo development server
npx expo start
```

## Development Build Required

⚠️ **This app requires a development build** due to native dependencies (`expo-secure-store` for secure auth token storage).

### Create development build:
```bash
# Configure EAS (first time only)
eas build:configure

# Create development build for your platform
eas build --profile development --platform ios
# or
eas build --profile development --platform android
```

### Install the development build on your device/simulator, then:
```bash
npx expo start --dev-client
```

## Key Features

- 🔐 Multiple authentication methods (Google, GitHub, Email/Phone OTP, Magic Links)
- 👨‍⚖️ Legal professional directory with search and filtering
- 📚 Legal aid resources and services database
- ⭐ Favorites system for lawyers and resources
- 🎨 Tamagui UI framework for consistent design

## Project Structure

```
├── app/              # Expo Router navigation
├── components/       # Reusable UI components
├── convex/          # Backend functions and schema
├── hooks/           # Custom React hooks
├── lib/             # Utilities and constants
└── docs/            # Detailed documentation
```

## Common Commands

```bash
npm test              # Run tests
npm run lint          # Run linter
npx convex dashboard  # Open Convex dashboard
npx convex deploy     # Deploy to production
```

## Troubleshooting

- **Authentication not working**: Ensure all Convex environment variables are set via `npx convex env set`
- **Type errors**: Make sure `npx convex dev` is running to generate types
- **Build errors**: Requires development build for native dependencies
- **WebSocket errors**: Check that EXPO_PUBLIC_CONVEX_URL is set correctly

## Documentation

For detailed guidance:
- `docs/development-workflow.md` - Development setup and commands
- `docs/convex-auth-best-practices.md` - Authentication configuration
- `CLAUDE.md` - AI assistant guidelines

## Learn more

- [Convex Auth docs](https://labs.convex.dev/auth)
- [Convex Auth on GitHub](https://github.com/get-convex/convex-auth)
- [Convex Community Discord](https://convex.dev/community)
- [Convex Docs](https://docs.convex.dev)
