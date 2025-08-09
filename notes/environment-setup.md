# Environment & Configuration

## Environment Files

### Local Development (.env.local)
```bash
# Convex
CONVEX_DEPLOYMENT=dev:your-deployment
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# OAuth URLs (for development)
SITE_URL=http://localhost:8081
EXPO_URL=myapp://
CONVEX_SITE_URL=http://localhost:8081
```

### Convex Environment Variables
Set via: `npx convex env set KEY value`

```bash
# OAuth Providers
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret

# URL Configuration
EXPO_URL=myapp://                    # Mobile app scheme
SITE_URL=http://localhost:8081       # Web development URL

# Email Provider (optional)
AUTH_RESEND_KEY=your_resend_api_key
AUTH_EMAIL=noreply@yourdomain.com

# SMS Provider (optional)
AUTH_TWILIO_ACCOUNT_SID=your_sid
AUTH_TWILIO_AUTH_TOKEN=your_token
AUTH_TWILIO_FROM_NUMBER=+1234567890
```

## App Configuration

### App Scheme (app.json)
```json
{
  "expo": {
    "scheme": "myapp",
    "plugins": [
      "expo-router",
      "expo-secure-store"
    ]
  }
}
```

### OAuth Provider Setup

#### Google OAuth
1. **Google Cloud Console** → Create OAuth 2.0 Client
2. **Authorized redirect URIs**:
   - `https://your-deployment.convex.cloud/api/auth/callback/google`
   - `http://localhost:8081/api/auth/callback/google` (dev)
3. **Set environment**:
   ```bash
   npx convex env set AUTH_GOOGLE_ID your_client_id
   npx convex env set AUTH_GOOGLE_SECRET your_client_secret
   ```

#### GitHub OAuth
1. **GitHub Settings** → Developer settings → OAuth Apps
2. **Authorization callback URL**:
   - `https://your-deployment.convex.cloud/api/auth/callback/github`
3. **Set environment**:
   ```bash
   npx convex env set AUTH_GITHUB_ID your_client_id
   npx convex env set AUTH_GITHUB_SECRET your_client_secret
   ```

## URL Configuration Explained

### Development vs Production

| Environment | SITE_URL | EXPO_URL | Purpose |
|-------------|----------|----------|---------|
| **Development** | `http://localhost:8081` | `myapp://` | Local web + mobile |
| **Production** | `https://yourdomain.com` | `myapp://` | Deployed web + mobile |

### Redirect Flow
1. User clicks OAuth button
2. Redirected to provider (Google/GitHub)
3. Provider redirects back to: `CONVEX_URL/api/auth/callback/provider`
4. Convex validates against `EXPO_URL` or `SITE_URL`
5. Final redirect to app with auth tokens

## Common Issues

### OAuth Redirect Mismatch
```bash
# Check current values
npx convex env list

# Fix mobile redirect
npx convex env set EXPO_URL myapp://

# Fix web redirect
npx convex env set SITE_URL http://localhost:8081
```

### Development vs Build URLs
- **Development**: Uses `exp://` scheme (Metro bundler)
- **Build**: Uses custom scheme from `app.json`
- **Always set**: `EXPO_URL=myapp://` (not the exp:// URL)

## Verification Commands

```bash
# List all environment variables
npx convex env list

# Check specific variable
npx convex env get EXPO_URL

# Update variable
npx convex env set EXPO_URL myapp://

# Push schema changes
npx convex dev --once
```