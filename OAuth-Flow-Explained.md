# OAuth Flow: JavaScript Origins vs Redirect URIs

## The Key Insight: Why "JavaScript" Origins?

The term **"JavaScript Origins"** (not "visitor origins") is crucial because it refers to **where JavaScript code can initiate OAuth requests**, not where users come from.

### The Security Model

```
User visits badsite.com
↓
badsite.com has JavaScript that tries to use YOUR Google OAuth credentials
↓ 
Google checks: "Is badsite.com in the allowed JavaScript Origins for this client ID?"
↓
NO → CORS error, OAuth blocked
YES → OAuth would proceed (security breach!)
```

This is **not** about where users navigate from - it's about **which websites can execute JavaScript OAuth requests** using your client credentials.

## JavaScript Origins vs Redirect URIs

| Aspect | JavaScript Origins | Redirect URIs |
|--------|-------------------|---------------|
| **Purpose** | Where OAuth can be **initiated** | Where users are **sent after auth** |
| **Security** | Prevents credential theft | Prevents redirect attacks |
| **Timing** | Beginning of OAuth flow | End of OAuth flow |
| **Browser Check** | CORS preflight request | HTTP redirect |
| **Example** | `http://localhost:8081` | `https://convex.site/callback/google` |

## Complete OAuth Flow

### Web Application Flow

```
1. USER CLICKS "Sign in with Google" on localhost:8081
   ├─ Browser: "Can localhost:8081 make OAuth requests?"
   ├─ Google: Checks JavaScript Origins list
   └─ ✅ localhost:8081 is allowed → Continue

2. JAVASCRIPT INITIATES OAUTH
   ├─ Your JS: fetch('https://accounts.google.com/oauth/authorize?...')
   ├─ Browser: Redirects to Google
   └─ User sees Google login page

3. USER AUTHENTICATES WITH GOOGLE
   ├─ User enters credentials
   ├─ Google: "Where should I send this user back?"
   └─ Google: Checks Redirect URIs list

4. GOOGLE REDIRECTS TO YOUR BACKEND
   ├─ URL: https://kindred-coyote-107.convex.site/api/auth/callback/google?code=xyz
   ├─ Your backend: Exchanges code for tokens
   └─ Your backend: Creates user session

5. BACKEND REDIRECTS TO FRONTEND
   ├─ Your backend: redirect(redirectTo)
   ├─ Security check: Is redirectTo in allowed list?
   └─ ✅ Redirect to http://localhost:8081
```

### Mobile Application Flow (Expo)

```
1. USER CLICKS "Sign in with Google" in mobile app
   ├─ No JavaScript Origins check (native app)
   ├─ Opens system browser or WebView
   └─ Same Google OAuth page

2. GOOGLE AUTHENTICATION
   ├─ User authenticates
   ├─ Google redirects to: https://convex.site/callback/google?code=xyz
   └─ Your backend processes the code

3. MOBILE APP HANDLES RESULT
   ├─ WebBrowser captures the final redirect
   ├─ Extracts code from URL
   ├─ Calls your backend directly: signIn("google", { code })
   └─ App receives session tokens
```

## Configuration Examples

### Your Expo App Configuration

**Google OAuth Console:**
```
JavaScript Origins:
├─ http://localhost:8081          (for web development)
├─ https://yourdomain.com         (for web production)
└─ [mobile apps don't need this]

Authorized Redirect URIs:
└─ https://kindred-coyote-107.convex.site/api/auth/callback/google
```

**Convex Environment Variables:**
```bash
# OAuth credentials
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

# Allowed redirect destinations (after successful auth)
EXPO_URL=exp://localhost:8081           # For mobile deep links
SITE_URL=http://localhost:8081          # For web
```

## Platform Differences

### Web (Browser)
- **JavaScript Origins**: Required (CORS protection)
- **Flow**: Direct browser redirects
- **Security**: Browser same-origin policy + OAuth origins
- **Session**: Stored in localStorage/cookies

### Mobile (Expo Go)
- **JavaScript Origins**: Not needed (native WebView)
- **Flow**: WebBrowser API captures redirects
- **Security**: App package signature + redirect validation
- **Session**: Stored in SecureStore

### Production Web
- **JavaScript Origins**: Your actual domain
- **Flow**: Same as development
- **Security**: HTTPS required for production
- **Session**: Secure cookies + CSRF protection

## Common Security Pitfalls

### 1. Overly Broad JavaScript Origins
```bash
# ❌ BAD - allows any subdomain
*.yourdomain.com

# ✅ GOOD - specific domains only
https://app.yourdomain.com
https://admin.yourdomain.com
```

### 2. HTTP in Production
```bash
# ❌ BAD - insecure in production
http://yourdomain.com

# ✅ GOOD - HTTPS required
https://yourdomain.com
```

### 3. Open Redirect Vulnerabilities
```javascript
// ❌ BAD - allows any redirect
if (redirectTo) {
  return redirectTo;
}

// ✅ GOOD - whitelist validation (like in your convex/auth.ts)
if (redirectTo !== process.env.SITE_URL && redirectTo !== process.env.EXPO_URL) {
  throw new Error(`Invalid redirectTo URI ${redirectTo}`);
}
```

## Debugging Tips

### Check JavaScript Origins Issues
```javascript
// Browser console error:
"Access to fetch at 'https://accounts.google.com/...' from origin 'http://localhost:3000' 
has been blocked by CORS policy"

// Solution: Add http://localhost:3000 to JavaScript Origins
```

### Check Redirect URI Issues
```javascript
// OAuth error page:
"redirect_uri_mismatch"

// Solution: Add exact callback URL to Redirect URIs
```

### Check Convex Redirect Issues
```javascript
// Convex error:
"Invalid redirectTo URI http://localhost:8081"

// Solution: Set SITE_URL environment variable
npx convex env set SITE_URL "http://localhost:8081"
```

## Summary

- **JavaScript Origins** = Security boundary for **initiating** OAuth (CORS protection)
- **Redirect URIs** = Security boundary for **completing** OAuth (redirect validation)  
- **Web** = Needs both JavaScript Origins + Redirect URIs
- **Mobile** = Only needs Redirect URIs (no CORS in native apps)
- **Your app** = Additional validation in `convex/auth.ts` for `redirectTo` parameter