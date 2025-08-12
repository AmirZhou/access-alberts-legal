# Project Structure

This document outlines the folder organization, file naming conventions, and component structure patterns for this Expo React Native application with Convex backend.

## Directory Structure

```
expo-convex-auth/
├── app/                          # Expo Router app directory
│   ├── (auth)/                   # Auth-protected routes group
│   │   ├── (tabs)/              # Tab navigation routes
│   │   │   ├── index.tsx        # Home tab
│   │   │   ├── resources.tsx    # Resources tab
│   │   │   ├── help.tsx         # Help tab
│   │   │   └── _layout.tsx      # Tab layout configuration
│   │   ├── lawyer/              # Lawyer detail routes
│   │   │   └── [id].tsx         # Dynamic lawyer detail page
│   │   └── _layout.tsx          # Auth layout wrapper
│   ├── auth/                    # Authentication routes
│   │   ├── login.tsx           # Login screen
│   │   ├── register.tsx        # Registration screen
│   │   └── forgot-password.tsx # Password reset
│   ├── _layout.tsx             # Root layout with providers
│   └── index.tsx               # App entry point with auth routing
├── components/                  # Reusable UI components
│   ├── auth/                   # Authentication-specific components
│   │   ├── AuthButton.tsx
│   │   ├── LoginForm.tsx
│   │   └── SignUpForm.tsx
│   ├── lawyers/                # Lawyer-related components
│   │   ├── LawyerCard.tsx
│   │   ├── LawyerList.tsx
│   │   ├── LawyerDetailSheet.tsx
│   │   └── LawyerSearch.tsx
│   ├── legal/                  # Legal area components
│   │   ├── LegalAreaCard.tsx
│   │   ├── LegalAreaDetailSheet.tsx
│   │   └── LegalAreaGrid.tsx
│   ├── services/               # Legal aid service components
│   │   ├── ServiceCard.tsx
│   │   ├── ServiceList.tsx
│   │   └── ServiceDetailSheet.tsx
│   ├── ui/                     # Generic UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── SearchBar.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── EmptyState.tsx
│   └── shared/                 # Cross-feature shared components
│       ├── FavoriteButton.tsx
│       ├── ShareButton.tsx
│       └── ContactButtons.tsx
├── convex/                     # Convex backend
│   ├── _generated/            # Auto-generated types (DO NOT EDIT)
│   │   ├── api.d.ts
│   │   └── dataModel.d.ts
│   ├── auth.ts               # Authentication configuration
│   ├── schema.ts             # Database schema definition
│   ├── lawyers.ts            # Lawyer queries and mutations
│   ├── legalAidServices.ts   # Legal aid service functions
│   ├── legalAreaDetails.ts   # Legal area functions
│   ├── legalAreaFavorites.ts # Legal area favorites
│   ├── userFavorites.ts      # User favorites management
│   └── users.ts              # User management functions
├── hooks/                    # Custom React hooks
│   ├── auth/                # Authentication hooks
│   │   ├── useAuth.ts
│   │   └── useAuthActions.ts
│   ├── convex/              # Convex-specific hooks
│   │   ├── useLawyers.ts
│   │   ├── useServices.ts
│   │   └── useFavorites.ts
│   └── ui/                  # UI-related hooks
│       ├── useSearch.ts
│       └── useFilters.ts
├── lib/                     # Utility libraries
│   ├── auth/               # Auth utilities
│   │   └── secure-store.ts
│   ├── constants/          # App constants
│   │   ├── Colors.ts
│   │   ├── LegalAreas.ts
│   │   └── Config.ts
│   └── utils/              # General utilities
│       ├── formatting.ts
│       ├── validation.ts
│       └── helpers.ts
├── docs/                   # Documentation
│   ├── convex-best-practices.md
│   ├── tamagui-guidelines.md
│   ├── project-structure.md
│   ├── development-workflow.md
│   └── database-schema.md
└── assets/                 # Static assets
    ├── images/
    ├── icons/
    └── fonts/
```

## File Naming Conventions

### Component Files
```
PascalCase for React components:
✅ LawyerCard.tsx
✅ LegalAreaDetailSheet.tsx
✅ AuthButton.tsx

Include component type in name:
✅ LawyerList.tsx (list component)
✅ LawyerCard.tsx (card component)
✅ LawyerDetailSheet.tsx (sheet/modal component)
```

### Hook Files
```
camelCase with "use" prefix:
✅ useAuth.ts
✅ useLawyers.ts
✅ useSearchFilters.ts
```

### Utility Files
```
camelCase for utilities:
✅ formatting.ts
✅ validation.ts
✅ helpers.ts

kebab-case for configuration:
✅ secure-store.ts
✅ convex-provider.ts
```

### Convex Files
```
camelCase for Convex functions:
✅ lawyers.ts
✅ legalAidServices.ts
✅ userFavorites.ts
```

## Component Organization Patterns

### Feature-Based Organization
Components are organized by feature/domain rather than by type:

```typescript
// ✅ CORRECT: Feature-based organization
components/
├── lawyers/              # All lawyer-related components
│   ├── LawyerCard.tsx
│   ├── LawyerList.tsx
│   └── LawyerDetailSheet.tsx
├── services/             # All service-related components
│   ├── ServiceCard.tsx
│   └── ServiceList.tsx
└── legal/               # Legal area components
    ├── LegalAreaCard.tsx
    └── LegalAreaGrid.tsx

// ❌ AVOID: Type-based organization
components/
├── cards/               # Mixed feature cards
│   ├── LawyerCard.tsx
│   ├── ServiceCard.tsx
│   └── LegalAreaCard.tsx
├── lists/               # Mixed feature lists
│   ├── LawyerList.tsx
│   └── ServiceList.tsx
└── modals/              # Mixed feature modals
    └── LawyerDetailSheet.tsx
```

### Component Structure Pattern

#### Standard Component File Structure
```typescript
// LawyerCard.tsx
import { memo } from 'react';
import { YStack, XStack, Text, Card, Button } from 'tamagui';
import { Doc, Id } from '../../convex/_generated/dataModel';
import { FavoriteButton } from '../shared/FavoriteButton';

// 1. Type definitions
interface LawyerCardProps {
  lawyer: Doc<"lawyers">;
  onPress: (lawyerId: Id<"lawyers">) => void;
  onFavorite: (lawyerId: Id<"lawyers">) => void;
  isFavorite?: boolean;
}

// 2. Main component (memoized for performance)
export const LawyerCard = memo(function LawyerCard({
  lawyer,
  onPress,
  onFavorite,
  isFavorite = false
}: LawyerCardProps) {
  // 3. Event handlers
  const handlePress = () => {
    onPress(lawyer._id);
  };

  const handleFavoritePress = () => {
    onFavorite(lawyer._id);
  };

  // 4. Render
  return (
    <Card
      elevate
      bordered
      padding="$4"
      margin="$2"
      pressStyle={{ scale: 0.98 }}
      onPress={handlePress}
    >
      <XStack justifyContent="space-between" alignItems="flex-start">
        <YStack flex={1} gap="$2">
          <Text fontSize="$5" fontWeight="$6">{lawyer.name}</Text>
          <Text fontSize="$3" color="$gray10">{lawyer.firm}</Text>
          <Text fontSize="$3" color="$blue10">{lawyer.specialization}</Text>
          {lawyer.rating && (
            <Text fontSize="$2" color="$yellow10">
              ⭐ {lawyer.rating}/5
            </Text>
          )}
        </YStack>
        
        <FavoriteButton
          isFavorite={isFavorite}
          onPress={handleFavoritePress}
        />
      </XStack>
    </Card>
  );
});

// 5. Default export
export default LawyerCard;
```

### Hook Organization Pattern

#### Custom Hook Structure
```typescript
// hooks/convex/useLawyers.ts
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Doc, Id } from '../../convex/_generated/dataModel';

// 1. Type definitions
interface LawyerFilters {
  searchTerm?: string;
  specialization?: string;
  location?: string;
}

interface UseLawyersReturn {
  lawyers: Doc<"lawyers">[] | undefined;
  isLoading: boolean;
  error: Error | null;
  searchLawyers: (filters: LawyerFilters) => void;
  toggleFavorite: (lawyerId: Id<"lawyers">) => Promise<boolean>;
}

// 2. Main hook
export function useLawyers(): UseLawyersReturn {
  // 3. Convex queries
  const lawyers = useQuery(api.lawyers.getAllLawyers);
  const toggleFavoriteMutation = useMutation(api.lawyers.toggleFavoriteLawyer);

  // 4. Derived state
  const isLoading = lawyers === undefined;
  const error = null; // Handle Convex errors appropriately

  // 5. Actions
  const searchLawyers = (filters: LawyerFilters) => {
    // Implement search logic
  };

  const toggleFavorite = async (lawyerId: Id<"lawyers">): Promise<boolean> => {
    try {
      return await toggleFavoriteMutation({ lawyerId });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      throw error;
    }
  };

  // 6. Return interface
  return {
    lawyers,
    isLoading,
    error,
    searchLawyers,
    toggleFavorite,
  };
}
```

## Route Organization

### Expo Router Structure
```typescript
// app/_layout.tsx - Root layout
export default function RootLayout() {
  return (
    <TamaguiProvider config={config}>
      <ConvexAuthProvider>
        <SafeAreaProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="auth" />
          </Stack>
        </SafeAreaProvider>
      </ConvexAuthProvider>
    </TamaguiProvider>
  );
}

// app/(auth)/_layout.tsx - Protected routes layout
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="lawyer" />
    </Stack>
  );
}

// app/(auth)/(tabs)/_layout.tsx - Tab navigation
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="resources"
        options={{
          title: 'Resources',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'library' : 'library-outline'} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

### Dynamic Route Patterns
```typescript
// app/(auth)/lawyer/[id].tsx - Dynamic lawyer detail
import { useLocalSearchParams } from 'expo-router';
import { Id } from '../../../convex/_generated/dataModel';

export default function LawyerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lawyerId = id as Id<"lawyers">;
  
  // Component implementation
}
```

## Asset Organization

### Image Assets
```
assets/
├── images/
│   ├── onboarding/          # Onboarding screens
│   │   ├── welcome.png
│   │   └── features.png
│   ├── legal-areas/         # Legal area illustrations
│   │   ├── criminal-law.png
│   │   ├── family-law.png
│   │   └── immigration.png
│   └── branding/            # Logo and branding
│       ├── logo.png
│       ├── logo-dark.png
│       └── splash.png
├── icons/                   # Custom icons
│   ├── legal-scales.svg
│   ├── gavel.svg
│   └── law-book.svg
└── fonts/                   # Custom fonts
    ├── Inter-Regular.ttf
    └── Inter-Bold.ttf
```

### Icon Usage Pattern
```typescript
// Use Tamagui Lucide icons primarily
import { Heart, Phone, Mail, MapPin } from '@tamagui/lucide-icons';

// For custom icons, create components
import { SvgXml } from 'react-native-svg';

const LegalScalesIcon = ({ size = 24, color = '#000' }) => (
  <SvgXml xml={legalScalesSvg} width={size} height={size} fill={color} />
);
```

## Import Organization

### Import Order Convention
```typescript
// 1. React and React Native imports
import React, { memo, useState, useCallback } from 'react';
import { Platform } from 'react-native';

// 2. Third-party libraries
import { useRouter } from 'expo-router';
import { YStack, XStack, Text, Button } from 'tamagui';

// 3. Convex imports
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import { Doc, Id } from '../convex/_generated/dataModel';

// 4. Local components
import { LawyerCard } from '../components/lawyers/LawyerCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

// 5. Hooks
import { useLawyers } from '../hooks/convex/useLawyers';

// 6. Utils and constants
import { formatPhoneNumber } from '../lib/utils/formatting';
import { LEGAL_AREAS } from '../lib/constants/LegalAreas';
```

## Type Organization

### Type Definition Patterns
```typescript
// types/lawyers.ts - Feature-specific types
export interface LawyerFilters {
  searchTerm?: string;
  specialization?: string;
  location?: string;
  rating?: number;
}

export interface LawyerCardProps {
  lawyer: Doc<"lawyers">;
  onPress: (lawyerId: Id<"lawyers">) => void;
  isFavorite?: boolean;
}

// types/api.ts - API-related types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginationParams {
  limit?: number;
  cursor?: string;
}

// types/navigation.ts - Navigation types
export type RootStackParamList = {
  index: undefined;
  '(auth)': undefined;
  auth: undefined;
};

export type AuthStackParamList = {
  '(tabs)': undefined;
  lawyer: { id: string };
};
```

## Environment Configuration

### Environment-Specific Patterns
```typescript
// lib/constants/Config.ts
const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';

export const Config = {
  CONVEX_URL: process.env.EXPO_PUBLIC_CONVEX_URL!,
  API_BASE_URL: isDev 
    ? 'http://localhost:3000' 
    : 'https://api.yourapp.com',
  FEATURES: {
    enableAnalytics: isProd,
    enableDebugMode: isDev,
    enableDevTools: isDev,
  },
} as const;

// Validation
if (!Config.CONVEX_URL) {
  throw new Error('EXPO_PUBLIC_CONVEX_URL is required');
}
```

## Testing Organization

### Test File Patterns
```
__tests__/
├── components/
│   ├── lawyers/
│   │   ├── LawyerCard.test.tsx
│   │   └── LawyerList.test.tsx
│   └── ui/
│       └── Button.test.tsx
├── hooks/
│   └── useLawyers.test.ts
├── utils/
│   └── formatting.test.ts
└── __mocks__/
    ├── convex.ts
    └── expo-router.ts
```

## Best Practices Summary

### ✅ DO:
- **Feature-based organization** - Group by domain/feature, not by file type
- **Consistent naming** - Use PascalCase for components, camelCase for utilities
- **Proper imports** - Follow import order convention
- **Type safety** - Use generated Convex types throughout
- **Component memoization** - Use `memo()` for performance-critical components

### ❌ DON'T:
- **Deep nesting** - Keep directory structure shallow and intuitive
- **Mixed concerns** - Don't mix different features in the same directory
- **Hardcoded paths** - Use relative imports appropriately
- **Type pollution** - Keep types close to their usage context
- **Circular dependencies** - Structure imports to avoid circular references