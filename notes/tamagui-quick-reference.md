# Tamagui Quick Reference

## Core Components

### Layout
```tsx
import { View, YStack, XStack, ScrollView } from 'tamagui'

// Container
<View backgroundColor="$background" padding="$4" borderRadius="$3" />

// Vertical stack (column)
<YStack gap="$4" padding="$3" alignItems="center" />

// Horizontal stack (row)  
<XStack gap="$3" alignItems="center" justifyContent="space-between" />

// Scrollable container
<ScrollView backgroundColor="$background" flex={1}>
  <YStack padding="$4" gap="$6">
    {/* Content */}
  </YStack>
</ScrollView>
```

### Typography
```tsx
import { H1, H2, H3, H4, Paragraph, SizableText } from 'tamagui'

<H1>Main Title</H1>
<H3>Section Header</H3>
<Paragraph color="$color11">Body text</Paragraph>
<SizableText size="$3" color="$blue10">Custom text</SizableText>
```

### Interactive
```tsx
import { Button, Input } from 'tamagui'

// Basic button
<Button size="$4" onPress={handlePress}>Click Me</Button>

// Styled button
<Button 
  size="$4"
  backgroundColor="$blue9"
  color="white"
  pressStyle={{ backgroundColor: "$blue10" }}
  icon={<Icon />}
>
  Submit
</Button>

// Input field
<Input 
  placeholder="Enter text..."
  value={text}
  onChangeText={setText}
  size="$4"
/>
```

## Design Tokens

### Spacing
```tsx
// Padding/Margin tokens
padding="$4"        // 16px
margin="$3"         // 12px  
gap="$6"           // 24px

// Sizes: $1=4px, $2=8px, $3=12px, $4=16px, $5=20px, $6=24px, $8=32px
```

### Colors
```tsx
// Semantic colors
backgroundColor="$background"    // Page background
color="$color"                  // Primary text
color="$color11"                // Secondary text
borderColor="$borderColor"       // Standard border

// Color scales (1=lightest, 12=darkest)
backgroundColor="$blue2"         // Light blue background
backgroundColor="$blue9"         // Primary blue
borderColor="$blue6"            // Medium blue border
color="$blue11"                 // Blue text

// State colors
backgroundColor="$red9"          // Error/danger
backgroundColor="$green9"        // Success  
backgroundColor="$orange9"       // Warning
```

### Radius & Borders
```tsx
borderRadius="$4"      // 16px
borderRadius="$2"      // 8px
borderWidth={1}
borderColor="$borderColor"
```

## Common Patterns

### Card Component
```tsx
<View
  backgroundColor="$background"
  borderColor="$borderColor"
  borderWidth={1}
  borderRadius="$4"
  padding="$4"
  shadowColor="$shadowColor"
  shadowRadius={2}
  shadowOpacity={0.1}
>
  {/* Card content */}
</View>
```

### Status Messages
```tsx
// Success
<View backgroundColor="$green2" borderColor="$green6" borderWidth={1} padding="$4">
  <Paragraph color="$green11">Success message</Paragraph>
</View>

// Error
<View backgroundColor="$red2" borderColor="$red6" borderWidth={1} padding="$4">
  <Paragraph color="$red11">Error message</Paragraph>
</View>
```

### Button Variants
```tsx
// Primary
<Button backgroundColor="$blue9" color="white">Primary</Button>

// Secondary  
<Button variant="outlined">Secondary</Button>

// Danger
<Button backgroundColor="$red9" color="white">Delete</Button>

// Ghost
<Button chromeless>Ghost</Button>
```

### Icon Buttons
```tsx
<Button 
  size="$3"
  circular
  icon={<Ionicons name="heart" size={20} />}
  onPress={handleLike}
/>

// With text
<Button 
  icon={<Ionicons name="call" size={18} />}
  size="$4"
>
  Call Now
</Button>
```

## State & Animation

### Press States
```tsx
<Button
  backgroundColor="$blue9"
  pressStyle={{ backgroundColor: "$blue10" }}
  hoverStyle={{ backgroundColor: "$blue8" }}
>
  Interactive Button
</Button>
```

### Responsive Design
```tsx
<View
  width="100%"
  $sm={{ width: "$20" }}      // Small screens
  $md={{ width: "$24" }}      // Medium screens  
  $lg={{ width: "$32" }}      // Large screens
/>
```

## Import Pattern
```tsx
import { 
  View, YStack, XStack, ScrollView,
  H1, H2, H3, Paragraph,
  Button, Input,
  // ... other components
} from 'tamagui'
```

## Quick Tips

✅ **Do:**
- Use design tokens (`$4`, `$blue9`)
- Compose with YStack/XStack for layout
- Use semantic colors (`$background`, `$color`)
- Leverage press/hover states

❌ **Avoid:**
- Hardcoded pixel values (`padding={16}`)
- React Native StyleSheet
- Non-semantic colors (`#ffffff`)
- Missing `backgroundColor="$background"` on containers