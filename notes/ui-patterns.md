# UI Patterns & Best Practices

## Layout Patterns

### Screen Structure
```tsx
<ScrollView backgroundColor="$background" flex={1}>
  <YStack padding="$4" gap="$6">
    {/* Header with back button */}
    <XStack alignItems="center" gap="$3">
      <Button circular chromeless icon={<BackIcon />} onPress={goBack} />
      <H1>Screen Title</H1>
    </XStack>
    
    {/* Content sections */}
    <YStack gap="$4">
      <H3>Section Title</H3>
      {/* Section content */}
    </YStack>
  </YStack>
</ScrollView>
```

### Card Components
```tsx
<View
  backgroundColor="$background"
  borderColor="$borderColor"
  borderWidth={1}
  borderRadius="$4"
  padding="$4"
  gap="$3"
>
  {/* Card content */}
</View>
```

## Interactive Elements

### Button States
```tsx
<Button
  size="$4"
  backgroundColor="$blue9"
  color="white"
  pressStyle={{ backgroundColor: "$blue10" }}
  onPress={handleAction}
>
  Action Button
</Button>
```

### Emergency/Alert Buttons
```tsx
<Button
  size="$5"
  backgroundColor="$red9"
  color="white"
  pressStyle={{ backgroundColor: "$red10" }}
>
  <XStack alignItems="center" gap="$3">
    <Icon name="warning" size={24} color="white" />
    <YStack alignItems="flex-start">
      <Paragraph color="white" fontWeight="600">Primary Text</Paragraph>
      <Paragraph color="white" fontSize="$3">Secondary Text</Paragraph>
    </YStack>
  </XStack>
</Button>
```

## Information Display

### Status Cards
```tsx
{/* Success */}
<View backgroundColor="$green2" borderColor="$green6" borderWidth={1}>
  <XStack gap="$3" alignItems="center">
    <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
    <Paragraph color="$green11">Success message</Paragraph>
  </XStack>
</View>

{/* Warning */}
<View backgroundColor="$orange2" borderColor="$orange6" borderWidth={1}>
  <XStack gap="$3" alignItems="center">
    <Ionicons name="warning" size={24} color="#f97316" />
    <Paragraph color="$orange11">Warning message</Paragraph>
  </XStack>
</View>
```

### Action Lists
```tsx
<XStack gap="$3" flexWrap="wrap">
  <Button size="$3" variant="outlined" icon={<PhoneIcon />}>
    Call
  </Button>
  <Button size="$3" variant="outlined" icon={<MailIcon />}>
    Email
  </Button>
  <Button size="$3" variant="outlined" icon={<WebIcon />}>
    Website
  </Button>
</XStack>
```

## Navigation

### Header with Back Button
```tsx
import { router } from "expo-router";

<XStack alignItems="center" gap="$3">
  <Button
    size="$3"
    circular
    chromeless
    icon={<Ionicons name="arrow-back" size={20} />}
    onPress={() => router.back()}
  />
  <H1>Page Title</H1>
</XStack>
```

### Navigation Actions
```tsx
// Push to screen
<Button onPress={() => router.push('/emergency' as any)}>
  Go to Emergency
</Button>

// Replace current screen
<Button onPress={() => router.replace('/home' as any)}>
  Go Home
</Button>
```

## Common Mistakes to Avoid

- ❌ Using hardcoded pixel values instead of tokens
- ❌ Forgetting `backgroundColor="$background"` on containers
- ❌ Not using semantic colors (`$color`, `$color11`)
- ❌ Missing `flex={1}` on ScrollView containers
- ❌ Using React Native StyleSheet instead of Tamagui props