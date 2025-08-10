# Expo Convex Auth - UI Architecture Guide

## Table of Contents
1. [Overview](#overview)
2. [Core UI Framework Stack](#core-ui-framework-stack)
3. [Root Layout Architecture](#root-layout-architecture)
4. [Navigation Structure](#navigation-structure)
5. [Component Architecture Patterns](#component-architecture-patterns)
6. [Styling System](#styling-system)
7. [Key UI Components](#key-ui-components)
8. [Theme System](#theme-system)
9. [Toast System](#toast-system)
10. [Migration Strategy](#migration-strategy)
11. [Best Practices](#best-practices)
12. [File Structure Reference](#file-structure-reference)

## Overview

The Expo Convex Auth project uses a modern, Tamagui-based UI architecture designed for cross-platform React Native applications. The system prioritizes:

- **Responsive Design**: Breakpoint-based adaptive layouts
- **Type Safety**: Full TypeScript integration with component interfaces
- **Theme Consistency**: Centralized design tokens and component themes
- **Accessibility**: WCAG-compliant components with proper touch targets
- **Performance**: Optimized animations and responsive media queries
- **Developer Experience**: No React Native StyleSheets - pure Tamagui approach

## Core UI Framework Stack

### Dependencies (`package.json:23-51`)
```json
{
  "tamagui": "^1.110.1",
  "@tamagui/config": "^1.110.1", 
  "@tamagui/lucide-icons": "^1.110.1",
  "@tamagui/toast": "^1.110.1",
  "react-native-reanimated-carousel": "^4.0.3"
}
```

### Key Libraries
- **Tamagui v1.110.1**: Primary UI framework with responsive design system
- **@tamagui/config/v3**: Default configuration providing themes, tokens, and components
- **@tamagui/toast**: Toast notification system with safe area integration
- **@tamagui/lucide-icons**: Comprehensive icon system
- **react-native-reanimated-carousel**: High-performance carousel component

## Root Layout Architecture

### Provider Hierarchy (`app/_layout.tsx:27-56`)
```tsx
export default function RootLayout() {
  return (
    <TamaguiProvider config={tamaguiConfig}>
      <Toasts>
        <ConvexAuthProvider
          client={convex}
          storage={secureStorage}
        >
          <Stack>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            {/* Legal help screens */}
          </Stack>
        </ConvexAuthProvider>
      </Toasts>
    </TamaguiProvider>
  );
}
```

### Configuration (`tamagui.config.ts:1-6`)
```tsx
import { createTamagui } from "tamagui";
import { config } from "@tamagui/config/v3";

const tamaguiConfig = createTamagui(config);
export default tamaguiConfig;
```

### Storage Integration (`app/_layout.tsx:13-23`)
```tsx
const secureStorage = {
  getItem: async (key: string) => SecureStore.getItemAsync(key),
  setItem: async (key: string, value: any) => SecureStore.setItemAsync(key, value),
  removeItem: async (key: string) => SecureStore.deleteItemAsync(key),
};
```

## Navigation Structure

### Route Organization
- **Stack Navigation**: Expo Router with Stack for main routing
- **Tab Navigation**: Authenticated user flow using `(tabs)` directory
- **Conditional Rendering**: Auth state-based UI using Convex Auth components

### Main Routes (`app/_layout.tsx:40-51`)
```tsx
<Stack>
  <Stack.Screen name="index" />
  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
  <Stack.Screen name="legal-aid" options={{ title: 'Legal Aid' }} />
  <Stack.Screen name="family-law" options={{ title: 'Family Law' }} />
  <Stack.Screen name="immigration" options={{ title: 'Immigration' }} />
  {/* More legal help screens */}
</Stack>
```

### Tab Layout (`app/(tabs)/_layout.tsx:4-48`)
```tsx
<Tabs screenOptions={{
  tabBarActiveTintColor: '#007AFF',
  headerShown: false,
}}>
  <Tabs.Screen name="home" options={{
    title: 'Home',
    tabBarIcon: ({ color, focused }) => (
      <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} />
    ),
  }} />
  {/* Additional tabs: resources, help, profile */}
</Tabs>
```

## Component Architecture Patterns

### Responsive Design System
All components use the `useMedia()` hook for breakpoint-based styling:

```tsx
const media = useMedia();
const getStyles = () => {
  if (media.gtSm) {
    return { fontSize: '$9', padding: '$6' }; // Large screens
  } else if (media.gtXs) {
    return { fontSize: '$7', padding: '$4' }; // Medium screens  
  } else {
    return { fontSize: '$6', padding: '$3' }; // Small screens
  }
};
```

### Component Composition Pattern (`app/(tabs)/home.tsx:109-158`)
```tsx
<View flex={1} backgroundColor="$background">
  <ScrollView flex={1} showsVerticalScrollIndicator={false}>
    <YStack>
      <HeaderSection onMenuPress={handleMenuPress} />
      <SearchInput onSearch={handleSearch} />
      <QuickAccessCarousel items={quickAccessData} />
      <LegalResourcesGrid resources={legalResourcesData} />
    </YStack>
  </ScrollView>
  <BottomTabBar tabs={tabsData} />
</View>
```

### TypeScript Interface System (`components/home/types.ts:1-78`)
```tsx
export interface QuickAccessItem {
  id: string;
  title: string;
  imageUrl: string;
  route: string;
}

export interface CarouselCardProps {
  title: string;
  imageUrl: string;
  onPress: () => void;
  width: number;
  height: number;
}
```

## Styling System

### Tamagui Component Usage
- **Layout Components**: `View`, `YStack`, `XStack`, `ScrollView`
- **Typography**: `Text`, `H1-H6`, `SizableText` 
- **Interactive**: `Button`, `Input`, `Card`, `Tabs`
- **Navigation**: `Stack`, `Tabs` from Expo Router

### Design Token System
All styling uses Tamagui's design tokens:
```tsx
<Button
  backgroundColor="$blue10"      // Primary color
  color="$color12"               // High contrast text
  padding="$4"                   // Consistent spacing
  borderRadius="$3"              // Rounded corners
  pressStyle={{ 
    backgroundColor: "$blue9",    // Darker on press
    scale: 0.98 
  }}
/>
```

### Animation System
Built-in animations with consistent presets:
```tsx
<Card
  animation="bouncy"
  pressStyle={{ scale: 0.95, opacity: 0.9 }}
  hoverStyle={{ scale: 1.02 }}
/>
```

## Key UI Components

### Authentication Flow (`app/(onBoarding)/SignIn.tsx:12-24`)
```tsx
export function SignIn() {
  return (
    <View height={dims.height} width={dims.width}>
      <YStack gap="$4" padding="$4">
        <SignInWithReset />      {/* Password auth */}
        <SignInWithGitHub />     {/* OAuth GitHub */}
        <SignInWithGoogle />     {/* OAuth Google */}
      </YStack>
    </View>
  );
}
```

### Home Screen Layout (`app/(tabs)/home.tsx:25-158`)
- **Responsive spacing system** with breakpoint-specific margins
- **Component composition** with reusable UI elements
- **Navigation handlers** for routing between screens
- **Search functionality** with state management

### Carousel Card Component (`components/home/CarouselCard.tsx:45-104`)
```tsx
<Card
  width={width}
  height={height}
  borderRadius={borderRadius}
  animation="bouncy"
  pressStyle={{ scale: 0.95, opacity: 0.9 }}
  shadowColor="$shadowColor"
  shadowRadius={shadowRadius}
>
  <YStack flex={1} position="relative">
    <Image source={{ uri: imageUrl }} />
    <YStack
      position="absolute"
      bottom={0}
      backgroundColor="$backgroundStrong"
      opacity={0.9}
    >
      <Text fontSize={titleSize} fontWeight="700">
        {title}
      </Text>
    </YStack>
  </YStack>
</Card>
```

### Header Section (`components/home/HeaderSection.tsx:69-122`)
```tsx
<XStack justifyContent="space-between" alignItems="flex-start">
  <YStack flex={1}>
    <Text fontSize={titleSize} fontWeight={titleWeight}>
      Access Alberta Legal
    </Text>
    <Text fontSize={subtitleSize} color={homeTheme.colors.textSecondary}>
      Your guide to legal resources
    </Text>
  </YStack>
  
  <Button
    circular
    backgroundColor="transparent"
    pressStyle={{ backgroundColor: homeTheme.colors.backgroundPress }}
    animation={homeTheme.animations.quick}
  >
    <Menu size={iconSize} color={homeTheme.colors.text} />
  </Button>
</XStack>
```

## Theme System

### Custom Theme Configuration (`components/home/theme.ts:6-166`)
```tsx
export const homeTheme = {
  colors: {
    primary: '$blue10',
    primaryHover: '$blue11',
    background: '$background',
    text: '$color12',
    textSecondary: '$color11',
    border: '$borderColor',
  },
  
  typography: {
    hero: { fontSize: '$9', fontWeight: '800' },
    title: { fontSize: '$7', fontWeight: '700' },
    body: { fontSize: '$4', fontWeight: '400' },
  },
  
  spacing: {
    xs: '$1', sm: '$2', md: '$3', 
    lg: '$4', xl: '$5', xxl: '$6'
  },
  
  animations: {
    quick: 'quick',
    bouncy: 'bouncy',
    lazy: 'lazy',
  },
};
```

### Accessibility Configuration (`components/home/theme.ts:169-185`)
```tsx
export const a11y = {
  minTouchTarget: 44,           // 44px minimum touch target
  contrastRatios: {
    normal: 4.5,                // WCAG AA compliance
    large: 3.0,
  },
  focusRing: {
    borderWidth: 2,
    borderColor: '$blue8',
    borderRadius: '$2',
  },
};
```

### Component-Specific Themes (`components/home/theme.ts:188-241`)
```tsx
export const componentThemes = {
  card: {
    backgroundColor: '$background',
    borderColor: '$borderColor',
    borderRadius: '$4',
    ...homeTheme.shadows.md,
  },
  
  button: {
    primary: {
      backgroundColor: '$blue10',
      hoverStyle: { backgroundColor: '$blue11' },
      pressStyle: { backgroundColor: '$blue9' },
    },
  },
};
```

## Toast System

### Global Toast Provider (`app/Toasts.tsx:9-17`)
```tsx
export function Toasts({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <SafeToastViewport />
      <CurrentToast />
    </ToastProvider>
  );
}
```

### Safe Area Integration (`app/Toasts.tsx:19-29`)
```tsx
const SafeToastViewport = () => {
  const { left, top, right } = useSafeAreaInsets();
  return (
    <ToastViewport
      flexDirection="column-reverse"
      top={top + 40}
      left={left}
      right={right}
    />
  );
};
```

### Animated Toast Component (`app/Toasts.tsx:31-51`)
```tsx
<Toast
  themeInverse
  duration={currentToast.duration}
  enterStyle={{ opacity: 0, scale: 0.5, y: -25 }}
  exitStyle={{ opacity: 0, scale: 1, y: -20 }}
  animation="100ms"
>
  <Toast.Title>{currentToast.title}</Toast.Title>
</Toast>
```

## Migration Strategy

### Project Context
This project serves as the **target destination** for migrating from the Access Alberta Legal (AAL) project located at `~/projs/mobile-class/aal`.

### Migration Goals
- **Authentication**: Maintain working Convex Auth system (✅ Complete)
- **UI Framework**: Convert all React Native StyleSheets to Tamagui components
- **Functionality**: Preserve legal help app features while improving consistency
- **Performance**: Leverage Tamagui's optimizations for better app performance

### Migration Status
- ✅ **Authentication system** - Google OAuth functional
- ✅ **Basic Home component** - Carousel and grid implemented with Tamagui
- 🔄 **Ongoing**: Migrating remaining AAL features to this codebase

## Best Practices

### 1. Component Development
```tsx
// ✅ Good: Use Tamagui components and tokens
<Button
  backgroundColor="$blue10"
  color="white"
  padding="$4"
  pressStyle={{ backgroundColor: "$blue9" }}
>
  Submit
</Button>

// ❌ Bad: Don't use React Native StyleSheet
const styles = StyleSheet.create({
  button: { backgroundColor: '#007AFF' }
});
```

### 2. Responsive Design
```tsx
// ✅ Good: Use useMedia hook for breakpoints
const media = useMedia();
const fontSize = media.gtSm ? '$6' : media.gtXs ? '$5' : '$4';

// ❌ Bad: Hardcoded dimensions
const fontSize = Dimensions.get('window').width > 768 ? 24 : 16;
```

### 3. Type Safety
```tsx
// ✅ Good: Define interfaces for component props
interface CardProps {
  title: string;
  onPress: () => void;
}

// ❌ Bad: Using any or no types
const Card = (props: any) => { ... }
```

### 4. Animation Usage
```tsx
// ✅ Good: Use Tamagui's built-in animations
<View
  animation="bouncy"
  pressStyle={{ scale: 0.95 }}
  hoverStyle={{ scale: 1.05 }}
/>

// ❌ Bad: Custom animation implementations without need
```

## File Structure Reference

### Core UI Files
```
app/
├── _layout.tsx                 # Root layout with providers
├── index.tsx                   # Main app entry with auth routing
├── (onBoarding)/
│   └── SignIn.tsx             # Authentication interface
├── (tabs)/
│   ├── _layout.tsx            # Tab navigation setup
│   ├── home.tsx               # Main home screen
│   ├── resources.tsx          # Resources tab
│   ├── help.tsx               # Help tab
│   └── profile.tsx            # Profile tab
└── Toasts.tsx                 # Global toast system

components/
├── home/
│   ├── types.ts               # TypeScript interfaces
│   ├── theme.ts               # Custom theme configuration
│   ├── HeaderSection.tsx      # App header component
│   ├── SearchInput.tsx        # Search functionality
│   ├── QuickAccessCarousel.tsx # Horizontal scroll carousel
│   ├── CarouselCard.tsx       # Individual carousel items
│   ├── LegalResourcesGrid.tsx  # Resource grid layout
│   ├── LegalResourceCard.tsx   # Individual resource cards
│   └── BottomTabBar.tsx       # Custom tab bar
└── navigation/
    └── TabBarIcon.tsx         # Icon component for tabs

tamagui.config.ts              # Tamagui configuration
```

### Authentication Components
```
app/auth/
├── oauth/
│   ├── SignInWithGithub.tsx   # GitHub OAuth integration
│   └── SignInWithGoogle.tsx   # Google OAuth integration
├── otp/
│   ├── email/
│   │   └── SignInFormEmailCode.tsx # Email OTP
│   └── sms/
│       └── SignInFormPhoneCode.tsx # SMS OTP
└── password/
    ├── Password.tsx           # Password authentication
    ├── SignInWithPassword.tsx # Password sign-in form
    └── SignInWithReset.tsx    # Password reset flow
```

This UI architecture provides a solid foundation for building modern, accessible, and performant React Native applications with Expo and Convex Auth integration.