# Authentication Guide

## Convex Auth Setup

### Providers Configured
- **OAuth**: GitHub, Google
- **Email**: Resend (magic links + OTP)
- **SMS**: Twilio OTP
- **Password**: With reset functionality

### Key Files
- `convex/auth.ts` - Main auth configuration
- `app/_layout.tsx` - ConvexAuthProvider wrapper
- `app/index.tsx` - Authenticated/Unauthenticated routing

## OAuth Flow

### Redirect Configuration
```typescript
// convex/auth.ts
callbacks: {
  async redirect({ redirectTo }) {
    // Validates EXPO_URL and SITE_URL
    if (redirectTo !== process.env.EXPO_URL! && redirectTo !== process.env.SITE_URL!) {
      throw new Error(`Invalid redirectTo URI ${redirectTo}`);
    }
    return redirectTo;
  }
}
```

### Environment Variables Required
```bash
# Convex Environment (set via: npx convex env set)
EXPO_URL=myapp://          # Mobile app scheme
SITE_URL=http://localhost:8081  # Web development
AUTH_GOOGLE_ID=your_id
AUTH_GOOGLE_SECRET=your_secret
```

## Usage Pattern

### Authentication State
```tsx
import { Authenticated, Unauthenticated } from "convex/react";

<Unauthenticated>
  <SignIn />
</Unauthenticated>
<Authenticated>
  <MainApp />
</Authenticated>
```

### User Data
```tsx
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const viewer = useQuery(api.users.viewer);
// Returns: { email, name, etc. }
```

### Sign Out
```tsx
import { useAuthActions } from "@convex-dev/auth/react";

const { signOut } = useAuthActions();
// Usage: <Button onPress={() => signOut()}>Sign Out</Button>
```

## Security

- **SecureStore**: Tokens stored securely on mobile
- **localStorage**: Fallback for web
- **HTTPS required**: For production OAuth
- **Scheme validation**: Prevents redirect attacks