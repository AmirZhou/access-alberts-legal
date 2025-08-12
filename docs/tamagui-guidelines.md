# Tamagui Guidelines

This document provides comprehensive guidelines for using Tamagui as the primary UI framework in this Expo React Native application, including component patterns, styling conventions, and migration strategies.

## Core Philosophy

### Tamagui-First Approach
- **Always use Tamagui components** instead of React Native base components
- **Avoid React Native StyleSheet objects** - use Tamagui's styling system
- **Leverage theme system** for consistent design patterns
- **Use responsive design** features built into Tamagui

## Component Usage Patterns

### Basic Components

#### ✅ CORRECT: Use Tamagui components
```typescript
import { View, Text, Button, XStack, YStack, Card, H2, Paragraph } from 'tamagui';

export function LawyerCard({ lawyer }: { lawyer: Doc<"lawyers"> }) {
  return (
    <Card elevate bordered padding="$4" margin="$2">
      <YStack gap="$3">
        <XStack justifyContent="space-between" alignItems="center">
          <H2 size="$6">{lawyer.name}</H2>
          <Button size="$3" theme="blue">Contact</Button>
        </XStack>
        <Paragraph theme="alt2">{lawyer.firm}</Paragraph>
        <Text fontSize="$3" color="$gray10">{lawyer.specialization}</Text>
      </YStack>
    </Card>
  );
}
```

#### ❌ DON'T: Use React Native base components
```typescript
// BAD: Avoid React Native components
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    padding: 16,
    margin: 8,
    backgroundColor: '#fff',
  },
});
```

### Layout Components

#### Stack Components for Layout
```typescript
import { YStack, XStack, ZStack } from 'tamagui';

// Vertical layout
<YStack gap="$4" padding="$4">
  <Text>Header</Text>
  <Text>Content</Text>
</YStack>

// Horizontal layout
<XStack gap="$3" alignItems="center" justifyContent="space-between">
  <Text>Left</Text>
  <Button>Right</Button>
</XStack>

// Layered layout
<ZStack>
  <Image />
  <View position="absolute" top="$2" right="$2">
    <Button circular icon={Heart} />
  </View>
</ZStack>
```

#### Responsive Layout
```typescript
import { YStack, useMedia } from 'tamagui';

export function ResponsiveGrid({ children }) {
  const media = useMedia();
  
  return (
    <YStack 
      flexDirection={media.gtSm ? 'row' : 'column'}
      flexWrap="wrap"
      gap="$4"
    >
      {children}
    </YStack>
  );
}
```

## Styling System

### Token-Based Spacing and Sizing
```typescript
// ✅ CORRECT: Use design tokens
<View 
  padding="$4"        // 16px
  margin="$2"         // 8px
  gap="$3"           // 12px
  borderRadius="$4"   // 8px
  width="$20"        // 320px
/>

// Available tokens: $0, $0.25, $0.5, $1, $2, $3, $4, $5, $6, $8, $10, $12, $16, $20
```

### Color System
```typescript
// ✅ CORRECT: Use theme colors
<Text color="$color">Primary text color</Text>
<Text color="$gray10">Secondary text</Text>
<Text color="$red10">Error text</Text>
<Text color="$blue10">Link text</Text>

// Background colors
<View backgroundColor="$background" />
<Card backgroundColor="$backgroundHover" />
<Button backgroundColor="$blue9" />
```

### Typography
```typescript
import { H1, H2, H3, H4, H5, H6, Paragraph, Text } from 'tamagui';

// ✅ CORRECT: Semantic typography
<H1>Main Title</H1>
<H2>Section Header</H2>
<H3>Subsection</H3>
<Paragraph>Body text with proper line height</Paragraph>
<Text fontSize="$3" fontWeight="$6">Custom text</Text>

// Font sizes: $1 (12px) through $10 (48px)
// Font weights: $1 (100) through $9 (900)
```

## Form Components

### Input Components
```typescript
import { Input, Label, Button, XStack, YStack } from 'tamagui';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  return (
    <YStack gap="$4" padding="$4">
      <YStack gap="$2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          size="$4"
        />
      </YStack>
      
      <YStack gap="$2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          size="$4"
        />
      </YStack>
      
      <Button size="$4" theme="blue" onPress={handleLogin}>
        Login
      </Button>
    </YStack>
  );
}
```

### Select and Options
```typescript
import { Select, Adapt, Sheet } from 'tamagui';
import { ChevronDown, ChevronUp } from '@tamagui/lucide-icons';

export function SpecializationSelect({ value, onValueChange }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <Select.Trigger width={220} iconAfter={ChevronDown}>
        <Select.Value placeholder="Select specialization" />
      </Select.Trigger>

      <Adapt when="sm" platform="touch">
        <Sheet modal dismissOnSnapToBottom>
          <Sheet.Frame>
            <Adapt.Contents />
          </Sheet.Frame>
          <Sheet.Overlay />
        </Sheet>
      </Adapt>

      <Select.Content zIndex={200000}>
        <Select.ScrollUpButton
          alignItems="center"
          justifyContent="center"
          position="relative"
          width="100%"
          height="$3"
        >
          <ChevronUp size={20} />
        </Select.ScrollUpButton>

        <Select.Viewport minHeight={200}>
          <Select.Group>
            <Select.Label>Legal Areas</Select.Label>
            <Select.Item index={0} value="criminal">
              <Select.ItemText>Criminal Law</Select.ItemText>
              <Select.ItemIndicator marginLeft="auto">
                <Check size={16} />
              </Select.ItemIndicator>
            </Select.Item>
            <Select.Item index={1} value="family">
              <Select.ItemText>Family Law</Select.ItemText>
            </Select.Item>
            {/* More items */}
          </Select.Group>
        </Select.Viewport>

        <Select.ScrollDownButton>
          <ChevronDown size={20} />
        </Select.ScrollDownButton>
      </Select.Content>
    </Select>
  );
}
```

## Theme and Customization

### Using Theme Provider
```typescript
import { TamaguiProvider, createTamagui } from 'tamagui';
import { config } from '@tamagui/config/v3';

// In your root layout
export default function RootLayout() {
  return (
    <TamaguiProvider config={config}>
      <ConvexAuthProvider>
        {/* Your app content */}
      </ConvexAuthProvider>
    </TamaguiProvider>
  );
}
```

### Custom Theme Extension
```typescript
import { createTamagui } from 'tamagui';
import { config as defaultConfig } from '@tamagui/config/v3';

const customTokens = {
  color: {
    legalBlue: '#1e3a8a',
    legalGold: '#f59e0b',
    emergencyRed: '#dc2626',
  },
};

const config = createTamagui({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    color: {
      ...defaultConfig.tokens.color,
      ...customTokens.color,
    },
  },
});
```

## Animation Patterns

### Built-in Animations
```typescript
import { Button, AnimatePresence, YStack } from 'tamagui';
import { useState } from 'react';

export function AnimatedCard() {
  const [show, setShow] = useState(false);
  
  return (
    <YStack gap="$4">
      <Button onPress={() => setShow(!show)}>
        Toggle Card
      </Button>
      
      <AnimatePresence>
        {show && (
          <YStack
            key="animated-card"
            animation="bouncy"
            enterStyle={{ opacity: 0, scale: 0.5 }}
            exitStyle={{ opacity: 0, scale: 0.5 }}
            opacity={1}
            scale={1}
            padding="$4"
            backgroundColor="$blue2"
            borderRadius="$4"
          >
            <Text>Animated content!</Text>
          </YStack>
        )}
      </AnimatePresence>
    </YStack>
  );
}
```

### Hover and Press States
```typescript
<Button
  backgroundColor="$blue9"
  hoverStyle={{
    backgroundColor: '$blue10',
    scale: 1.05,
  }}
  pressStyle={{
    backgroundColor: '$blue8',
    scale: 0.98,
  }}
  animation="bouncy"
>
  Interactive Button
</Button>
```

## Migration Strategies

### From StyleSheet to Tamagui
```typescript
// BEFORE: React Native StyleSheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333333',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

// AFTER: Tamagui
<YStack flex={1} padding="$4" backgroundColor="$background">
  <H2 marginBottom="$4" color="$color">Title Text</H2>
  <Button size="$4" theme="blue">Button Text</Button>
</YStack>
```

### Component Conversion Checklist
1. **Replace base components**: `View` → `YStack/XStack/ZStack`, `Text` → `Text/Paragraph/H1-H6`
2. **Convert styles to props**: `style` → individual props with tokens
3. **Update flex layouts**: Use `gap` instead of margins for spacing
4. **Apply theme colors**: Replace hex colors with theme tokens
5. **Add responsive behavior**: Use media queries where appropriate

## Common Patterns

### List Items
```typescript
import { YStack, XStack, Text, Button, Card } from 'tamagui';

export function LawyerListItem({ lawyer, onPress, onFavorite }) {
  return (
    <Card
      elevate
      bordered
      padding="$4"
      marginVertical="$2"
      pressStyle={{ scale: 0.98 }}
      onPress={onPress}
    >
      <XStack justifyContent="space-between" alignItems="flex-start">
        <YStack flex={1} gap="$2">
          <Text fontSize="$5" fontWeight="$6">{lawyer.name}</Text>
          <Text fontSize="$3" color="$gray10">{lawyer.firm}</Text>
          <Text fontSize="$3" color="$blue10">{lawyer.specialization}</Text>
        </YStack>
        
        <Button
          circular
          icon={Heart}
          size="$3"
          onPress={onFavorite}
          theme={lawyer.isFavorite ? 'red' : 'gray'}
        />
      </XStack>
    </Card>
  );
}
```

### Modal/Sheet Components
```typescript
import { Sheet, Button, H2, Paragraph, XStack } from 'tamagui';

export function LawyerDetailSheet({ lawyer, open, onOpenChange }) {
  return (
    <Sheet
      forceRemoveScrollEnabled={open}
      modal={true}
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={[85, 50, 25]}
      dismissOnSnapToBottom
    >
      <Sheet.Overlay />
      <Sheet.Handle />
      <Sheet.Frame padding="$4" gap="$4">
        <H2>{lawyer.name}</H2>
        <Paragraph theme="alt2">{lawyer.firm}</Paragraph>
        <Paragraph>{lawyer.bio}</Paragraph>
        
        <XStack gap="$3" marginTop="$4">
          <Button flex={1} theme="blue">Call</Button>
          <Button flex={1} theme="green">Email</Button>
        </XStack>
      </Sheet.Frame>
    </Sheet>
  );
}
```

## Performance Optimization

### Efficient Re-rendering
```typescript
import { memo } from 'react';
import { YStack, Text } from 'tamagui';

// ✅ CORRECT: Memoize components that receive complex props
export const LawyerCard = memo(function LawyerCard({ 
  lawyer, 
  onPress, 
  onFavorite 
}: LawyerCardProps) {
  return (
    <YStack>
      {/* Component content */}
    </YStack>
  );
});
```

### Lazy Loading
```typescript
import { Suspense, lazy } from 'react';
import { Spinner, YStack } from 'tamagui';

const LawyerDetailSheet = lazy(() => import('./LawyerDetailSheet'));

export function LawyerList() {
  return (
    <YStack>
      <Suspense fallback={<Spinner />}>
        <LawyerDetailSheet />
      </Suspense>
    </YStack>
  );
}
```

## Common Pitfalls to Avoid

### ❌ DON'T: Mix styling systems
```typescript
// BAD: Mixing StyleSheet with Tamagui
<View style={styles.container}>  {/* React Native */}
  <Text fontSize="$4">Mixed styling</Text>  {/* Tamagui */}
</View>
```

### ❌ DON'T: Hardcode values
```typescript
// BAD: Hardcoded values
<View padding={16} margin={8} />

// GOOD: Use tokens
<View padding="$4" margin="$2" />
```

### ❌ DON'T: Ignore responsive design
```typescript
// BAD: Fixed sizing
<View width={300} />

// GOOD: Responsive sizing
<View width="100%" maxWidth="$20" />
```

## Integration with Expo

### Platform-Specific Styling
```typescript
import { Platform } from 'react-native';
import { YStack } from 'tamagui';

<YStack
  paddingTop={Platform.OS === 'ios' ? '$10' : '$6'}
  // Or use Tamagui's platform detection
  paddingTop="$6"
  $platform-ios={{ paddingTop: '$10' }}
/>
```

### Safe Area Handling
```typescript
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';

export function SafeView({ children }) {
  const insets = useSafeAreaInsets();
  
  return (
    <YStack 
      flex={1} 
      paddingTop={insets.top}
      paddingBottom={insets.bottom}
      paddingLeft={insets.left}
      paddingRight={insets.right}
    >
      {children}
    </YStack>
  );
}
```