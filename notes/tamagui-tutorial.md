# Tamagui Tutorial: Building Beautiful React Native UIs

## What is Tamagui?

Tamagui is a modern UI system for React Native and Web that provides:
- **Universal components** that work on mobile, web, and desktop
- **Design tokens** for consistent theming
- **Type-safe styling** with TypeScript
- **Performance optimized** with compile-time optimizations
- **Animation support** with smooth interactions

## Core Concepts

### 1. Design Tokens
Tamagui uses a token system for consistent design values:

```typescript
// Instead of hardcoded values:
padding: 16

// Use tokens:
padding: "$4"  // Maps to 16px
```

Common token scales:
- `$1` = 4px, `$2` = 8px, `$3` = 12px, `$4` = 16px, `$5` = 20px, etc.
- Colors: `$red9`, `$blue10`, `$green6`, etc.
- Sizes: `$sm`, `$md`, `$lg`, `$xl`

### 2. Component Structure
All Tamagui components follow a consistent API:

```tsx
<Component 
  size="$4"           // Size tokens
  backgroundColor="$blue9"  // Color tokens
  padding="$3"        // Space tokens
  borderRadius="$2"   // Radius tokens
/>
```

## Essential Components

### Layout Components

#### View - The Building Block
```tsx
import { View } from 'tamagui'

<View 
  backgroundColor="$background"
  padding="$4"
  borderRadius="$3"
  borderWidth={1}
  borderColor="$borderColor"
>
  {/* Content */}
</View>
```

#### Stack Components for Layout
```tsx
import { YStack, XStack } from 'tamagui'

// Vertical stack (column)
<YStack gap="$4" padding="$3">
  <Text>Item 1</Text>
  <Text>Item 2</Text>
</YStack>

// Horizontal stack (row)
<XStack gap="$3" alignItems="center">
  <Text>Left</Text>
  <Text>Right</Text>
</XStack>
```

#### ScrollView
```tsx
import { ScrollView } from 'tamagui'

<ScrollView backgroundColor="$background" flex={1}>
  <YStack padding="$4">
    {/* Scrollable content */}
  </YStack>
</ScrollView>
```

### Typography Components

#### Text Components
```tsx
import { H1, H2, H3, H4, Paragraph, SizableText } from 'tamagui'

<H1>Main Title</H1>
<H2>Subtitle</H2>
<H3>Section Header</H3>
<Paragraph color="$color11">Body text</Paragraph>
<SizableText size="$3" color="$blue10">Custom sized text</SizableText>
```

### Interactive Components

#### Button
```tsx
import { Button } from 'tamagui'

// Basic button
<Button>Click me</Button>

// Styled button
<Button 
  size="$4"
  backgroundColor="$blue9"
  color="white"
  onPress={() => console.log('Pressed!')}
  pressStyle={{ backgroundColor: "$blue10" }}
>
  Submit
</Button>

// Button with icon
<Button 
  icon={<Icon name="heart" />}
  size="$3"
  variant="outlined"
>
  Like
</Button>
```

#### Input
```tsx
import { Input } from 'tamagui'

<Input 
  placeholder="Enter text..."
  size="$4"
  borderWidth={1}
  borderColor="$borderColor"
  value={text}
  onChangeText={setText}
/>
```

### Form Components

#### Form with Validation
```tsx
import { Form, Button, Input } from 'tamagui'

<Form onSubmit={() => console.log('Submit')}>
  <YStack gap="$4" padding="$4">
    <Input placeholder="Email" />
    <Input placeholder="Password" secureTextEntry />
    
    <Form.Trigger asChild>
      <Button>Submit</Button>
    </Form.Trigger>
  </YStack>
</Form>
```

## Styling Patterns

### 1. Using Props for Styling
```tsx
<View 
  backgroundColor="$blue2"     // Light blue background
  borderColor="$blue6"         // Medium blue border
  borderWidth={1}
  borderRadius="$4"
  padding="$4"
  margin="$3"
  shadowColor="$shadowColor"
  shadowRadius={4}
  shadowOpacity={0.1}
/>
```

### 2. Responsive Design
```tsx
<View
  width="100%"
  $sm={{ width: "$20" }}      // Small screens
  $md={{ width: "$24" }}      // Medium screens
  $lg={{ width: "$32" }}      // Large screens
/>
```

### 3. State-based Styling
```tsx
<Button
  backgroundColor="$blue9"
  pressStyle={{ backgroundColor: "$blue10" }}    // When pressed
  hoverStyle={{ backgroundColor: "$blue8" }}     // When hovered
  focusStyle={{ borderColor: "$blue11" }}        // When focused
>
  Interactive Button
</Button>
```

## Common Patterns & Examples

### 1. Card Component
```tsx
function Card({ children, ...props }) {
  return (
    <View
      backgroundColor="$background"
      borderColor="$borderColor"
      borderWidth={1}
      borderRadius="$4"
      padding="$4"
      shadowColor="$shadowColor"
      shadowRadius={2}
      shadowOpacity={0.1}
      {...props}
    >
      {children}
    </View>
  )
}
```

### 2. List Item with Actions
```tsx
function ListItem({ title, subtitle, onEdit, onDelete }) {
  return (
    <XStack
      backgroundColor="$background"
      padding="$4"
      borderBottomWidth={1}
      borderBottomColor="$borderColor"
      justifyContent="space-between"
      alignItems="center"
    >
      <YStack flex={1} gap="$1">
        <H4>{title}</H4>
        <Paragraph color="$color11">{subtitle}</Paragraph>
      </YStack>
      
      <XStack gap="$2">
        <Button size="$3" variant="outlined" onPress={onEdit}>
          Edit
        </Button>
        <Button size="$3" backgroundColor="$red9" onPress={onDelete}>
          Delete
        </Button>
      </XStack>
    </XStack>
  )
}
```

### 3. Modal/Dialog Pattern
```tsx
import { Dialog, Adapt, Sheet } from 'tamagui'

function MyDialog({ open, onOpenChange, children }) {
  return (
    <Dialog modal open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content
          backgroundColor="$background"
          borderRadius="$6"
          padding="$6"
          maxWidth="90%"
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  )
}
```

## Color System

### Color Tokens Explained
```tsx
// Color scale: 1 (lightest) to 12 (darkest)
backgroundColor="$blue1"   // Very light blue
backgroundColor="$blue6"   // Medium blue  
backgroundColor="$blue9"   // Primary blue
backgroundColor="$blue12"  // Very dark blue

// Semantic colors
color="$color"           // Primary text color
color="$color11"         // Secondary text color
borderColor="$borderColor"  // Standard border
backgroundColor="$background"  // Page background
```

### Common Color Combinations
```tsx
// Success state
<View backgroundColor="$green2" borderColor="$green6">
  <Paragraph color="$green11">Success message</Paragraph>
</View>

// Error state  
<View backgroundColor="$red2" borderColor="$red6">
  <Paragraph color="$red11">Error message</Paragraph>
</View>

// Info state
<View backgroundColor="$blue2" borderColor="$blue6">
  <Paragraph color="$blue11">Info message</Paragraph>
</View>
```

## Animation & Interactions

### 1. Basic Animations
```tsx
<Button
  animation="bouncy"
  animateOnly={['transform', 'opacity']}
  pressStyle={{
    scale: 0.95,
  }}
  hoverStyle={{
    scale: 1.05,
  }}
>
  Animated Button
</Button>
```

### 2. Custom Animations
```tsx
import { useAnimated } from 'tamagui'

function AnimatedCard() {
  const [show, setShow] = useState(false)
  
  return (
    <View
      animation="quick"
      opacity={show ? 1 : 0}
      scale={show ? 1 : 0.9}
      y={show ? 0 : -10}
    >
      <Button onPress={() => setShow(!show)}>
        Toggle
      </Button>
    </View>
  )
}
```

## Best Practices

### 1. Component Composition
```tsx
// Good: Compose components
<YStack gap="$4" padding="$4">
  <H2>Settings</H2>
  <View backgroundColor="$background" padding="$4" borderRadius="$3">
    <Switch />
  </View>
</YStack>

// Avoid: Inline styles everywhere
<View style={{ flexDirection: 'column', gap: 16, padding: 16 }}>
  {/* ... */}
</View>
```

### 2. Consistent Spacing
```tsx
// Use consistent gap values
<YStack gap="$4">        // 16px everywhere
  <Section />
  <Section />
</YStack>

// Use padding tokens
padding="$4"             // 16px
paddingHorizontal="$4"   // Horizontal only
paddingTop="$2"          // Top only (8px)
```

### 3. Semantic Color Usage
```tsx
// Good: Use semantic colors
backgroundColor="$background"
color="$color"
borderColor="$borderColor"

// Avoid: Hardcoded colors unless specific need
backgroundColor="#ffffff"
color="#000000"
```

## Integration Examples

### Emergency Screen Example (From Our Migration)
```tsx
export default function Emergency() {
  return (
    <ScrollView backgroundColor="$background" flex={1}>
      <YStack padding="$4" gap="$6">
        {/* Header with back button */}
        <XStack alignItems="center" gap="$3">
          <Button
            size="$3"
            circular
            icon={<Ionicons name="arrow-back" size={20} />}
            onPress={() => router.back()}
            chromeless
          />
          <H1>Emergency Legal Help</H1>
        </XStack>

        {/* Emergency contact button */}
        <Button
          size="$5"
          backgroundColor="$red9"
          color="white"
          onPress={() => handleCallPress('911')}
          pressStyle={{ backgroundColor: "$red10" }}
        >
          <XStack alignItems="center" gap="$3">
            <Ionicons name="call" size={24} color="white" />
            <YStack alignItems="flex-start">
              <Paragraph color="white" fontWeight="600">Emergency - 911</Paragraph>
              <Paragraph color="white" fontSize="$3">Immediate danger</Paragraph>
            </YStack>
          </XStack>
        </Button>
      </YStack>
    </ScrollView>
  )
}
```

## Tips & Tricks

### 1. Debugging Styles
```tsx
// Add temporary borders to see layout
<View borderWidth={1} borderColor="red">
  {/* Your content */}
</View>
```

### 2. Conditional Styling
```tsx
<Button
  backgroundColor={isActive ? "$blue9" : "$gray6"}
  color={isActive ? "white" : "$color11"}
>
  {isActive ? 'Active' : 'Inactive'}
</Button>
```

### 3. Custom Variants
```tsx
// Define in your tamagui.config.ts
const config = createTamagui({
  // ... other config
  components: {
    Button: {
      variants: {
        danger: {
          true: {
            backgroundColor: '$red9',
            color: 'white',
            borderColor: '$red10',
          }
        }
      }
    }
  }
})

// Use custom variant
<Button variant="danger">Delete</Button>
```

## Common Gotchas

1. **Token vs Literal Values**: Always prefer tokens (`$4`) over literals (`16px`)
2. **Import Path**: Import from `'tamagui'`, not `'@tamagui/core'`
3. **Flex Layout**: Use `YStack`/`XStack` instead of `View` with `flexDirection`
4. **Color Scales**: Remember color numbers (1-12) represent lightness scale
5. **Animation Props**: Use `animation` prop, not `animate`

## Next Steps

1. **Explore Themes**: Learn about light/dark theme switching
2. **Custom Components**: Build your own component library
3. **Performance**: Understand compile-time optimizations
4. **Advanced Animations**: Explore Reanimated integration
5. **Forms**: Master complex form patterns with validation

## Resources

- [Official Tamagui Documentation](https://tamagui.dev)
- [Tamagui GitHub](https://github.com/tamagui/tamagui)
- [Component Examples](https://tamagui.dev/docs/components/stacks)
- [Design Tokens Guide](https://tamagui.dev/docs/intro/tokens)