# Development Workflow

This document outlines the essential commands, setup requirements, testing procedures, and development best practices for this Expo React Native application with Convex backend.

## Essential Commands

### Initial Setup
```bash
# Clone the repository
git clone <repository-url>
cd expo-convex-auth

# Install dependencies
npm install

# Install Expo CLI globally (if not already installed)
npm install -g @expo/cli

# Install EAS CLI for builds (optional)
npm install -g @expo/eas-cli
```

### Development Server Setup

#### Required Startup Sequence
```bash
# 1. ALWAYS start Convex backend first (CRITICAL)
npx convex dev

# 2. Wait for type generation to complete
# Look for: "Generated API definition and types"

# 3. In a new terminal, start Expo development server
npx expo start

# Alternative: Start with specific platform
npx expo start --ios      # iOS simulator
npx expo start --android  # Android emulator
npx expo start --web      # Web browser
```

> **⚠️ CRITICAL**: Always start `npx convex dev` BEFORE `npx expo start`. The Convex dev server generates TypeScript types that the app depends on.

### Testing & Quality Assurance

```bash
# Run tests in watch mode
npm test

# Run tests once with coverage
npm run test:coverage

# Run linter
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Type checking
npm run type-check

# Build for production (to catch build errors)
npx expo build
```

### Convex-Specific Commands

```bash
# Initialize Convex in a new project
npx convex init

# Deploy to production
npx convex deploy

# View Convex dashboard
npx convex dashboard

# Reset database (development only)
npx convex reset

# Import data
npx convex import --table lawyers lawyers.json

# Export data
npx convex export --table lawyers

# View logs
npx convex logs
```

### Build and Deployment

```bash
# Create development build
eas build --profile development

# Create preview build
eas build --profile preview

# Create production build
eas build --profile production

# Submit to app stores
eas submit --platform ios
eas submit --platform android
```

## Environment Setup

### Prerequisites
- **Node.js** 18+ (LTS recommended)
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **iOS Simulator** (macOS only) or **Android Studio** (Android emulator)
- **Convex CLI** (included in project dependencies)

### Environment Variables

#### Required Environment Variables
Create a `.env` file in the project root:

```bash
# Convex Configuration
EXPO_PUBLIC_CONVEX_URL=https://your-convex-deployment.convex.cloud
CONVEX_SITE_URL=http://localhost:8081

# Authentication Providers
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

#### Environment Validation
```typescript
// lib/constants/Config.ts
const requiredEnvVars = {
  EXPO_PUBLIC_CONVEX_URL: process.env.EXPO_PUBLIC_CONVEX_URL,
  CONVEX_SITE_URL: process.env.CONVEX_SITE_URL,
} as const;

// Validate required environment variables
Object.entries(requiredEnvVars).forEach(([key, value]) => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});
```

### IDE Configuration

#### VS Code Settings
Create `.vscode/settings.json`:

```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true,
    "source.organizeImports": true
  },
  "editor.formatOnSave": true,
  "files.associations": {
    "*.tsx": "typescriptreact"
  },
  "emmet.includeLanguages": {
    "typescriptreact": "html"
  }
}
```

#### VS Code Extensions
Recommended extensions:
- **ES7+ React/Redux/React-Native snippets**
- **Expo Tools**
- **Tamagui IntelliSense**
- **TypeScript Importer**
- **ESLint**
- **Prettier**

## Development Best Practices

### Type Generation Workflow

#### Schema Change Process
1. **Update Schema**: Modify `convex/schema.ts`
2. **Wait for Generation**: `npx convex dev` regenerates types automatically
3. **Update Convex Functions**: Modify queries/mutations with new types
4. **Update Frontend**: Use new types in React components
5. **Test Integration**: Verify end-to-end functionality

```typescript
// Example workflow for adding a new field
// 1. Update schema
export default defineSchema({
  lawyers: defineTable({
    name: v.string(),
    email: v.string(),
    // New field
    yearsExperience: v.number(), 
  }),
});

// 2. Update Convex function
export const createLawyer = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    yearsExperience: v.number(), // Use new field
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("lawyers", {
      name: args.name,
      email: args.email,
      yearsExperience: args.yearsExperience, // Include in insert
    });
  },
});

// 3. Update frontend component
interface LawyerCardProps {
  lawyer: Doc<"lawyers">; // Type automatically includes new field
}

export function LawyerCard({ lawyer }: LawyerCardProps) {
  return (
    <Card>
      <Text>{lawyer.name}</Text>
      <Text>{lawyer.yearsExperience} years experience</Text>
    </Card>
  );
}
```

### Code Quality Workflow

#### Pre-commit Checklist
1. **Type Check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm test`
4. **Build**: Verify `npx expo start` works without errors

#### Automated Quality Checks
```json
// package.json
{
  "scripts": {
    "pre-commit": "npm run type-check && npm run lint && npm test",
    "pre-push": "npm run pre-commit && npx expo build --no-publish"
  },
  "husky": {
    "hooks": {
      "pre-commit": "npm run pre-commit",
      "pre-push": "npm run pre-push"
    }
  }
}
```

### Development Server Management

#### Multiple Terminal Workflow
```bash
# Terminal 1: Convex backend
npx convex dev

# Terminal 2: Expo frontend
npx expo start

# Terminal 3: Available for commands
npm test
npm run lint
git status
```

#### Port Management
- **Convex Dev**: Usually runs on port 3001
- **Expo Metro**: Usually runs on port 8081
- **Expo Dev Server**: Usually runs on port 19000

If ports conflict:
```bash
# Specify Expo Metro port
npx expo start --port 8082

# Kill processes on specific ports (if needed)
lsof -ti:8081 | xargs kill -9
```

## Testing Strategy

### Test Types and Organization

#### Unit Tests
```typescript
// components/lawyers/__tests__/LawyerCard.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { LawyerCard } from '../LawyerCard';
import { mockLawyer } from '../../../__mocks__/data';

describe('LawyerCard', () => {
  it('renders lawyer information correctly', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <LawyerCard lawyer={mockLawyer} onPress={onPress} />
    );
    
    expect(getByText(mockLawyer.name)).toBeTruthy();
    expect(getByText(mockLawyer.firm)).toBeTruthy();
  });

  it('calls onPress when card is pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <LawyerCard lawyer={mockLawyer} onPress={onPress} />
    );
    
    fireEvent.press(getByTestId('lawyer-card'));
    expect(onPress).toHaveBeenCalledWith(mockLawyer._id);
  });
});
```

#### Integration Tests
```typescript
// hooks/__tests__/useLawyers.test.ts
import { renderHook, waitFor } from '@testing-library/react-native';
import { useLawyers } from '../useLawyers';
import { ConvexTestProvider } from '../../../__mocks__/ConvexTestProvider';

describe('useLawyers', () => {
  it('loads lawyers successfully', async () => {
    const { result } = renderHook(() => useLawyers(), {
      wrapper: ConvexTestProvider,
    });

    await waitFor(() => {
      expect(result.current.lawyers).toBeTruthy();
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.lawyers).toHaveLength(mockLawyers.length);
  });
});
```

### Mock Setup

#### Convex Mocks
```typescript
// __mocks__/convex.ts
export const useQuery = jest.fn();
export const useMutation = jest.fn();

// __mocks__/ConvexTestProvider.tsx
import { ConvexProvider } from 'convex/react';
import { ConvexClient } from 'convex/browser';

const mockClient = new ConvexClient('mock-url');

export function ConvexTestProvider({ children }) {
  return (
    <ConvexProvider client={mockClient}>
      {children}
    </ConvexProvider>
  );
}
```

#### Data Mocks
```typescript
// __mocks__/data.ts
import { Doc, Id } from '../convex/_generated/dataModel';

export const mockLawyer: Doc<"lawyers"> = {
  _id: 'lawyer123' as Id<"lawyers">,
  _creationTime: Date.now(),
  name: 'John Smith',
  email: 'john@lawfirm.com',
  firm: 'Smith & Associates',
  specialization: 'Criminal Law',
  location: 'Calgary',
  rating: 4.5,
  bio: 'Experienced criminal defense attorney',
};
```

## Debugging Techniques

### Convex Backend Debugging

#### Debug Logs
```typescript
// In Convex functions
export const debugQuery = query({
  handler: async (ctx) => {
    console.log('Query started'); // Shows in Convex logs
    
    const result = await ctx.db.query("lawyers").collect();
    console.log('Found lawyers:', result.length);
    
    return result;
  },
});
```

#### Convex Dashboard Usage
1. Open `npx convex dashboard`
2. **Data Tab**: View and edit database records
3. **Functions Tab**: Test queries and mutations
4. **Logs Tab**: View console.log output
5. **Auth Tab**: Manage authentication providers

### Frontend Debugging

#### React DevTools
```bash
# Install React DevTools for debugging
npm install -g react-devtools

# Start React DevTools
react-devtools
```

#### Flipper Integration
```bash
# Install Flipper for advanced debugging
# Download from https://fbflipper.com

# Expo doesn't support Flipper directly, but you can use:
npx expo install expo-dev-menu
```

#### Console Debugging
```typescript
// Use structured logging
console.group('LawyerCard Debug');
console.log('Lawyer data:', lawyer);
console.log('Is favorite:', isFavorite);
console.groupEnd();

// Use debug flags
const DEBUG = __DEV__ && true; // Enable/disable debug logs

if (DEBUG) {
  console.log('Debug info:', { lawyer, isFavorite });
}
```

### Performance Monitoring

#### Expo Performance Monitoring
```typescript
import { Performance } from 'expo-performance';

// Measure component render time
export function LawyerList({ lawyers }: LawyerListProps) {
  const renderStart = Performance.now();
  
  useEffect(() => {
    const renderTime = Performance.now() - renderStart;
    console.log('LawyerList render time:', renderTime);
  }, [lawyers]);

  // Component implementation
}
```

#### Bundle Analysis
```bash
# Analyze bundle size
npx expo export --dev
npx @expo/bundle-analyzer dist

# Check for duplicate dependencies
npm ls --depth=0
```

## Error Handling Patterns

### Convex Error Handling
```typescript
// In mutations and actions
export const createLawyer = mutation({
  handler: async (ctx, args) => {
    try {
      // Validate authentication
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) {
        throw new ConvexError("Authentication required");
      }

      // Validate input
      if (!args.name || args.name.length < 2) {
        throw new ConvexError("Name must be at least 2 characters");
      }

      // Perform operation
      return await ctx.db.insert("lawyers", args);
    } catch (error) {
      console.error('createLawyer error:', error);
      throw error;
    }
  },
});
```

### Frontend Error Handling
```typescript
// In components
export function LawyerList() {
  const [error, setError] = useState<string | null>(null);
  
  const handleToggleFavorite = async (lawyerId: Id<"lawyers">) => {
    try {
      setError(null);
      await toggleFavorite(lawyerId);
    } catch (err) {
      console.error('Toggle favorite error:', err);
      setError('Failed to update favorite. Please try again.');
    }
  };

  if (error) {
    return (
      <YStack padding="$4">
        <Text color="$red10">{error}</Text>
        <Button onPress={() => setError(null)}>Dismiss</Button>
      </YStack>
    );
  }

  // Normal render
}
```

## Common Issues and Solutions

### Issue: "Module not found" errors
```bash
# Clear Metro cache
npx expo start --clear

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: TypeScript errors for Convex types
```bash
# Ensure Convex dev is running
npx convex dev

# Check generated types exist
ls convex/_generated/

# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P > "TypeScript: Restart TS Server"
```

### Issue: Authentication not working
```bash
# Check environment variables
echo $EXPO_PUBLIC_CONVEX_URL

# Verify Convex auth setup
npx convex dashboard
# Go to Auth tab and verify providers
```

### Issue: App crashes on device but works in simulator
```bash
# Check native dependencies
expo doctor

# Create development build
eas build --profile development

# Check device logs
# iOS: Xcode > Window > Devices and Simulators
# Android: adb logcat
```

## Version Control Workflow

### Git Best Practices

#### Commit Message Convention
```bash
# Use conventional commits
git commit -m "feat: add lawyer search functionality"
git commit -m "fix: resolve favorite button state sync"
git commit -m "docs: update API documentation"
git commit -m "chore: update dependencies"
```

#### Pre-commit Hooks
```json
// .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npm run type-check
npm run lint
npm run test
```

#### Branching Strategy
```bash
# Feature branches
git checkout -b feat/lawyer-search
git checkout -b fix/favorite-sync-issue
git checkout -b chore/dependency-updates

# Release branches
git checkout -b release/v1.2.0

# Hotfix branches
git checkout -b hotfix/critical-auth-fix
```

### Deployment Checklist

#### Pre-deployment Verification
1. **All tests passing**: `npm test`
2. **No TypeScript errors**: `npm run type-check`
3. **No linting errors**: `npm run lint`
4. **Build succeeds**: `npx expo build`
5. **Environment variables updated**: Check production `.env`
6. **Convex deployed**: `npx convex deploy`

#### Deployment Commands
```bash
# Deploy Convex backend
npx convex deploy --prod

# Build and submit app
eas build --platform all --profile production
eas submit --platform ios
eas submit --platform android
```