# Convex Auth Best Practices

This document provides comprehensive best practices for implementing Convex Auth in Expo React Native applications, based on official Convex recommendations and production-tested patterns.

## Authentication Setup

### Environment Configuration

#### Required Environment Variables
```bash
# Convex Configuration
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_DEPLOYMENT=dev:your-deployment-name

# OAuth Provider Credentials
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret

# Email/SMS Providers
AUTH_RESEND_KEY=your_resend_api_key
AUTH_EMAIL=noreply@yourapp.com
AUTH_TWILIO_ACCOUNT_SID=your_twilio_account_sid
AUTH_TWILIO_AUTH_TOKEN=your_twilio_auth_token
AUTH_TWILIO_VERIFY_SID=your_twilio_verify_service_sid

# Redirect URL Configuration (Critical for OAuth)
SITE_URL=http://localhost:8081  # Web redirect for development
EXPO_URL=myapp://               # Mobile app scheme
```

#### Environment Variable Best Practices
- **SITE_URL**: Set to your web URL (development or production)
- **EXPO_URL**: Must match your app's scheme in `app.json`
- **Never commit**: Environment files to version control
- **Use Convex CLI**: Set production variables via `npx convex env set`

### Dual Web/Mobile Redirect Configuration

#### Server Configuration (convex/auth.ts)
```typescript
import { convexAuth } from "@convex-dev/auth/server";
import GitHub from "@auth/core/providers/github";
import Google from "@auth/core/providers/google";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    GitHub,
    Google,
    // ... other providers
  ],
  callbacks: {
    async redirect({ redirectTo }) {
      // ✅ CORRECT: Validate both web and mobile redirects
      if (
        !redirectTo.startsWith("myapp://") &&                    // Mobile scheme
        !redirectTo.startsWith("http://localhost:8081") &&       // Development web
        !redirectTo.startsWith("https://yourapp.com")            // Production web
      ) {
        throw new Error(`Invalid redirectTo URI ${redirectTo}`);
      }
      return redirectTo;
    },
  },
});
```

#### Client Configuration
```typescript
import { useAuthActions } from "@convex-dev/auth/react";
import { Platform } from "react-native";

// ✅ CORRECT: Platform-specific redirect URLs
export function LoginButton() {
  const { signIn } = useAuthActions();
  
  const handleGoogleLogin = () => {
    const redirectTo = Platform.OS === "web" 
      ? "http://localhost:8081" 
      : "myapp://auth";
      
    signIn("google", { redirectTo });
  };

  return <Button onPress={handleGoogleLogin}>Login with Google</Button>;
}
```

### OAuth Provider Setup

#### Google OAuth Configuration
1. **Google Cloud Console Setup**:
   ```
   Authorized Redirect URIs:
   - http://localhost:8081 (development web)
   - https://yourapp.com (production web)
   - myapp://auth/callback/google (mobile)
   ```

2. **Environment Variables**:
   ```bash
   AUTH_GOOGLE_ID=your_google_client_id.apps.googleusercontent.com
   AUTH_GOOGLE_SECRET=your_google_client_secret
   ```

#### GitHub OAuth Configuration
1. **GitHub App Settings**:
   ```
   Authorization callback URL:
   - http://localhost:8081 (development)
   - https://yourapp.com (production)
   ```

2. **Custom Scheme Handling**: GitHub doesn't support custom schemes directly in web OAuth apps. Use web redirects and handle deep linking separately.

## Authentication State Management

### User Queries Best Practices

#### ✅ CORRECT: Modern User Query Pattern
```typescript
// convex/users.ts
import { query } from "./_generated/server";
import { auth } from "./auth";
import type { Doc } from "./_generated/dataModel";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx): Promise<Doc<"users"> | null> => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    
    const user = await ctx.db.get(userId);
    return user || null;
  },
});
```

#### ❌ DEPRECATED: Avoid Legacy Patterns
```typescript
// DON'T: Using deprecated viewer pattern
export const viewer = query({
  handler: async (ctx) => {
    // Deprecated - use getCurrentUser instead
  },
});
```

### Client-Side Authentication Hooks

#### Authentication State Hook
```typescript
// hooks/auth/useAuth.ts
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import type { Doc } from "../../convex/_generated/dataModel";

export function useAuth() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const { signIn, signOut } = useAuthActions();
  
  return {
    user: currentUser,
    isAuthenticated: !!currentUser,
    isLoading: currentUser === undefined,
    signIn,
    signOut,
  };
}
```

#### Authentication Route Guard
```typescript
// app/index.tsx
import React from "react";
import { SignIn } from "./auth/SignIn";
import { api } from "@/convex/_generated/api";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";

export default function Index() {
  return (
    <>
      <Authenticated>
        <AuthenticatedContent />
      </Authenticated>
      <Unauthenticated>
        <SignIn />
      </Unauthenticated>
    </>
  );
}

function AuthenticatedContent() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const [isNavigating, setIsNavigating] = React.useState(false);
  
  React.useEffect(() => {
    if (currentUser && !isNavigating) {
      setIsNavigating(true);
      SplashScreen.hideAsync().then(() => {
        router.replace('/(tabs)/home' as any);
      });
    }
  }, [currentUser, isNavigating]);

  if (!currentUser || isNavigating) {
    return <LoadingScreen />;
  }

  return null; // Should navigate away immediately
}
```

## Schema and Type Safety

### Extended Users Table Pattern
```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

// ✅ CORRECT: Extend users table directly (recommended pattern)
const schema = defineSchema({
  ...authTables,
  users: defineTable({
    // Convex Auth fields (automatically managed)
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerified: v.optional(v.number()),
    image: v.optional(v.string()),
    
    // Custom application fields
    role: v.optional(v.union(v.literal("user"), v.literal("admin"), v.literal("lawyer"))),
    location: v.optional(v.string()),
    preferredLanguage: v.optional(v.union(v.literal("en"), v.literal("fr"))),
    phoneNumber: v.optional(v.string()),
    isPhoneVerified: v.optional(v.boolean()),
    profileCompleted: v.optional(v.boolean()),
    lastActiveAt: v.optional(v.number()),
    createdAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  })
    .index("by_email", ["email"])
    .index("by_location", ["location"])
    .index("by_role", ["role"]),
});

export default schema;
```

### Type-Safe User Mutations
```typescript
// convex/users.ts
import { mutation } from "./_generated/server";
import { auth } from "./auth";
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";

export const updateUserProfile = mutation({
  args: {
    location: v.optional(v.string()),
    preferredLanguage: v.optional(v.union(v.literal("en"), v.literal("fr"))),
    phoneNumber: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<Doc<"users"> | null> => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db.patch(userId, {
      ...args,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(userId);
  },
});
```

## Debugging and Error Handling

### Verbose Logging Configuration

#### Client-Side Debugging
```typescript
// app/_layout.tsx
import { ConvexReactClient } from "convex/react";

const client = new ConvexReactClient(
  process.env.EXPO_PUBLIC_CONVEX_URL!,
  {
    // ✅ Enable verbose logging for debugging
    verbose: __DEV__, // Only in development
  }
);
```

#### Server-Side Debugging
```bash
# Enable verbose auth logging (development only)
npx convex env set AUTH_LOG_LEVEL DEBUG

# Disable verbose logging (production)
npx convex env set AUTH_LOG_LEVEL INFO
```

### Common Error Patterns and Solutions

#### WebSocket Error "Code 1005 is reserved"
**Cause**: Authentication flow didn't complete, client lacks valid session token

**Solutions**:
1. Check redirect URI configuration
2. Verify environment variables are set
3. Ensure OAuth provider setup matches redirect URIs
4. Restart Convex dev server after environment changes

#### "Invalid redirectTo URI" Error
**Cause**: Redirect URL not allowed by auth callback validation

**Solutions**:
```typescript
// ✅ Fix: Update redirect callback to allow your URLs
callbacks: {
  async redirect({ redirectTo }) {
    const allowedOrigins = [
      "myapp://",                        // Mobile scheme
      "http://localhost:8081",           // Development web
      "https://yourapp.com",             // Production web
    ];
    
    if (!allowedOrigins.some(origin => redirectTo.startsWith(origin))) {
      throw new Error(`Invalid redirectTo URI ${redirectTo}`);
    }
    return redirectTo;
  },
}
```

#### OAuth Provider Configuration Mismatch
**Symptoms**: Login button works but redirect fails

**Solutions**:
1. Verify redirect URIs in OAuth provider match exactly
2. Check that custom scheme matches `app.json` scheme
3. Ensure environment variables match OAuth provider configuration

### Production Debugging Checklist
1. **Environment Variables**: All auth-related variables set in production
2. **OAuth Provider Config**: Production domains added to authorized redirect URIs
3. **HTTPS Requirements**: Production OAuth requires HTTPS (not localhost)
4. **App Store/Play Store**: Deep linking configured for production app schemes
5. **Convex Deployment**: Environment variables set on production deployment

## Security Best Practices

### Authentication Validation
```typescript
// ✅ CORRECT: Always validate authentication in mutations
export const sensitiveOperation = mutation({
  args: { /* ... */ },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }
    
    // Continue with authenticated operation
    const user = await ctx.db.get(userId);
    // ...
  },
});
```

### Role-Based Access Control
```typescript
export const adminOperation = mutation({
  args: { /* ... */ },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }
    
    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") {
      throw new Error("Admin access required");
    }
    
    // Admin-only operation
  },
});
```

### Data Isolation
```typescript
// ✅ CORRECT: Scope data to authenticated user
export const getUserData = query({
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    
    // Only return data for authenticated user
    return await ctx.db.get(userId);
  },
});
```

## Migration Guide

### From Legacy Auth Patterns
1. **Replace `api.users.viewer`** → `api.users.getCurrentUser`
2. **Update imports**: Use `@convex-dev/auth/react` for latest hooks
3. **Environment variables**: Ensure `SITE_URL` and `EXPO_URL` are set
4. **Redirect callbacks**: Implement custom validation for dual platform support

### Version Upgrade Checklist
1. Update Convex Auth to latest version
2. Check changelog for breaking changes
3. Test OAuth flows in both web and mobile
4. Verify environment variable compatibility
5. Update redirect URI configurations if needed

## Common Pitfalls to Avoid

### ❌ DON'T: Mix Platform Logic in Server Callbacks
```typescript
// BAD: Platform.OS is not available on server
callbacks: {
  async redirect({ redirectTo }) {
    if (Platform.OS === "web") { // ERROR: Server-side code
      return "http://localhost:8081";
    }
    return redirectTo;
  },
}
```

### ❌ DON'T: Set SITE_URL to Custom Scheme
```bash
# BAD: This breaks web authentication
SITE_URL=myapp://
```

### ❌ DON'T: Hardcode Redirect URLs
```typescript
// BAD: Not environment-aware
signIn("google", { redirectTo: "http://localhost:8081" });
```

### ✅ DO: Use Environment-Aware Configuration
```typescript
// GOOD: Adapts to environment and platform
const getRedirectUrl = () => {
  if (Platform.OS === "web") {
    return __DEV__ ? "http://localhost:8081" : "https://yourapp.com";
  }
  return "myapp://auth";
};

signIn("google", { redirectTo: getRedirectUrl() });
```

This comprehensive guide covers all aspects of implementing Convex Auth in production Expo React Native applications, based on official recommendations and community best practices.