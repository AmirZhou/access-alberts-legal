# Convex Auth Setup Issues & Solutions

## The JWT_PRIVATE_KEY Error

### What This Error Means

```
Uncaught Error: Missing environment variable `JWT_PRIVATE_KEY`
```

This error occurs during the **token generation phase** of OAuth authentication. Here's what's happening:

1. ✅ **OAuth redirect worked** - Google successfully authenticated you and redirected back to localhost
2. ✅ **Convex received the auth code** - Your backend got the authorization code from Google
3. ❌ **Token generation failed** - Convex Auth can't create JWT tokens for your session

### Why JWT_PRIVATE_KEY is Required

Convex Auth uses **JSON Web Tokens (JWTs)** to manage user sessions. The flow is:

```
Google OAuth Success
↓
Exchange code for Google tokens
↓
Create user in your database
↓ 
Generate JWT for your app session ← FAILS HERE
↓
Return JWT to frontend
```

The `JWT_PRIVATE_KEY` is used to **sign** JWTs so your app can verify they're authentic and haven't been tampered with.

## The Solution

Convex Auth needs to generate a JWT private key. You have two options:

### Option 1: Auto-generate Key (Recommended)

```bash
npx convex env set JWT_PRIVATE_KEY "$(openssl rand -base64 32)"
```

This generates a random 256-bit key and sets it as an environment variable.

### Option 2: Manual Key Generation

1. Generate a private key:
```bash
openssl rand -base64 32
```

2. Set it in Convex dashboard or CLI:
```bash
npx convex env set JWT_PRIVATE_KEY "your_generated_key_here"
```

## Understanding the Complete Auth Flow

### What Happened Before the Error

```
1. User clicks "Sign in with Google"
   ├─ Your app: signIn("google", { redirectTo: "http://localhost:8081" })
   ├─ Convex Auth: Generates OAuth URL
   └─ Browser: Redirects to Google

2. User authenticates with Google
   ├─ Google: User enters credentials
   ├─ Google: Redirects to https://kindred-coyote-107.convex.site/api/auth/callback/google?code=xyz
   └─ Convex: Receives authorization code

3. Convex exchanges code for Google tokens
   ├─ Convex → Google: "Here's the code, give me user info"
   ├─ Google → Convex: "Here's access token + user profile"
   └─ Convex: Creates/updates user in database ✅

4. Convex tries to generate session JWT
   ├─ Convex Auth: generateToken(userSession)
   ├─ Error: No JWT_PRIVATE_KEY found ❌
   └─ Auth flow stops here
```

### What Should Happen After Fix

```
4. Convex generates session JWT ✅
   ├─ Uses JWT_PRIVATE_KEY to sign token
   ├─ Token contains: { userId, sessionId, exp }
   └─ JWT created successfully

5. Convex redirects back to your app
   ├─ Redirect to: http://localhost:8081?token=jwt_here
   ├─ Or sets token in secure cookie
   └─ User is now authenticated ✅

6. Your app receives authentication
   ├─ ConvexAuthProvider detects new token
   ├─ Updates authentication state
   └─ User sees authenticated UI ✅
```

## Environment Variables Checklist

After setting up Google OAuth, you should have:

```bash
# Check your current Convex environment variables
npx convex env list
```

**Required for Google OAuth:**
- ✅ `AUTH_GOOGLE_ID` - Your Google OAuth client ID
- ✅ `AUTH_GOOGLE_SECRET` - Your Google OAuth client secret  
- ✅ `JWT_PRIVATE_KEY` - For signing session tokens (THE MISSING ONE)
- ✅ `SITE_URL` - Where to redirect after auth (`http://localhost:8081`)

**Optional but recommended:**
- `EXPO_URL` - For mobile deep links (`exp://localhost:8081`)
- `CONVEX_SITE_URL` - Your Convex deployment URL (auto-set)

## Security Notes

### Why JWT_PRIVATE_KEY is Critical

1. **Session Security**: Without it, no user sessions can be created
2. **Token Integrity**: Prevents token tampering
3. **Authentication State**: Your frontend can't verify user identity

### Key Management Best Practices

```bash
# ❌ DON'T: Use predictable keys
JWT_PRIVATE_KEY="secret123"

# ❌ DON'T: Reuse keys across environments  
JWT_PRIVATE_KEY="same_key_for_dev_and_prod"

# ✅ DO: Generate random keys
JWT_PRIVATE_KEY="$(openssl rand -base64 32)"

# ✅ DO: Different keys per environment
# Development: one key
# Production: different key
```

### Production Considerations

- **Rotate keys periodically** (invalidates all existing sessions)
- **Store keys securely** (use proper secret management)
- **Monitor token usage** (detect unusual patterns)

## Debugging JWT Issues

### Check if JWT_PRIVATE_KEY is Set
```bash
npx convex env get JWT_PRIVATE_KEY
```

### Test Token Generation
After setting the key, test the auth flow:
1. Clear browser storage: `localStorage.clear()`
2. Try OAuth again
3. Check browser network tab for successful redirects
4. Verify user appears in Convex dashboard

### Common JWT Errors
```javascript
// Missing key
"Missing environment variable JWT_PRIVATE_KEY"

// Invalid key format  
"Invalid JWT private key format"

// Token verification failed
"JWT verification failed"
```

## Next Steps After Fix

1. Set the JWT private key:
   ```bash
   npx convex env set JWT_PRIVATE_KEY "$(openssl rand -base64 32)"
   ```

2. Test the complete auth flow:
   - Click "Sign in with Google"
   - Complete Google authentication
   - Verify redirect back to localhost:8081
   - Check that user is authenticated in your app

3. Verify in Convex dashboard:
   - Users table should have your Google account
   - AuthSessions table should have an active session

The OAuth redirect working means your Google OAuth configuration is correct - you just need the JWT key to complete the session creation!