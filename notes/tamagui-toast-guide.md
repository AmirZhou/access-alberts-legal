# Tamagui Toast Guide: Current Usage & Best Practices

## Overview

This guide covers how Tamagui Toast is currently implemented in our Expo Convex Auth project and provides recommendations for better usage patterns.

## Current Implementation

### Setup & Architecture

The toast system is implemented with a clean, centralized approach:

#### Root Configuration (`app/_layout.tsx`)
```tsx
<TamaguiProvider config={tamaguiConfig}>
  <Toasts>
    <ConvexAuthProvider client={convex} storage={storage}>
      <Stack>
        <Stack.Screen name="index" />
      </Stack>
    </ConvexAuthProvider>
  </Toasts>
</TamaguiProvider>
```

#### Toast Provider Component (`app/Toasts.tsx`)
```tsx
import { Toast, ToastProvider, ToastViewport, useToastState } from "@tamagui/toast";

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

**Key Features:**
- **Safe Area Integration**: Automatically adjusts for device notches and status bars
- **Responsive Positioning**: `top={top + 40}` with safe area insets
- **Theme Integration**: Uses `themeInverse` for consistent styling
- **Smooth Animations**: 100ms animation with opacity, scale, and y transforms

### Current Usage Patterns

The project primarily uses toasts for **error messaging** in authentication flows:

#### Basic Usage Pattern
```tsx
import { useToastController } from "@tamagui/toast";

const toast = useToastController();
toast.show("Error message");
```

#### Real Examples from Codebase

**Password Reset Flow:**
```tsx
// Validation error
toast.show("Unexpected new password submission before submitting email.");

// Authentication error
toast.show("Code could not be verified or new password is too short, try again");
```

**Email OTP Flow:**
```tsx
// Flow validation
toast.show("Unexpected code submission before submitting email.");

// Verification error
toast.show("Code could not be verified. Please try again.");
```

**SMS OTP Flow:**
```tsx
// Send error
toast.show("Could not send code. Please try again.");

// Verification error  
toast.show("Code could not be verified. Please try again.");
```

## Enhanced Usage Recommendations

### 1. Toast Types & Semantic Messaging

**Current:** Only error messages
**Recommendation:** Implement different toast types for better UX

```tsx
// Success toasts
toast.show("✅ Password reset successfully!");
toast.show("🎉 Welcome back! Sign in successful.");

// Warning toasts  
toast.show("⚠️ Session expires in 5 minutes");

// Info toasts
toast.show("ℹ️ Check your email for the verification code");

// Error toasts (current usage)
toast.show("❌ Code could not be verified. Please try again.");
```

### 2. Advanced Toast Configuration

Enhance the `CurrentToast` component with more options:

```tsx
const CurrentToast = () => {
  const currentToast = useToastState();

  if (!currentToast || currentToast.isHandledNatively) return null;
  
  return (
    <Toast
      themeInverse
      key={currentToast.id}
      duration={currentToast.duration || 5000} // Configurable duration
      enterStyle={{ opacity: 0, scale: 0.5, y: -25 }}
      exitStyle={{ opacity: 0, scale: 1, y: -20 }}
      y={0}
      opacity={1}
      scale={1}
      animation="100ms"
      viewportName={currentToast.viewportName}
      // Enhanced features
      swipeDirection="up"
      swipeThreshold={20}
    >
      <Toast.Title>{currentToast.title}</Toast.Title>
      {currentToast.description && (
        <Toast.Description>{currentToast.description}</Toast.Description>
      )}
      {currentToast.action && (
        <Toast.Action asChild altText="Action">
          {currentToast.action}
        </Toast.Action>
      )}
      <Toast.Close />
    </Toast>
  );
};
```

### 3. Custom Toast Hook

Create a utility hook for enhanced toast functionality:

```tsx
// hooks/useEnhancedToast.ts
import { useToastController } from "@tamagui/toast";

export const useEnhancedToast = () => {
  const toast = useToastController();

  return {
    success: (message: string, duration?: number) => {
      toast.show(`✅ ${message}`, { duration });
    },
    error: (message: string, duration?: number) => {
      toast.show(`❌ ${message}`, { duration });
    },
    warning: (message: string, duration?: number) => {
      toast.show(`⚠️ ${message}`, { duration });
    },
    info: (message: string, duration?: number) => {
      toast.show(`ℹ️ ${message}`, { duration });
    },
    loading: (message: string) => {
      toast.show(`⏳ ${message}`, { duration: 0 }); // Persistent until manually dismissed
    },
  };
};
```

Usage:
```tsx
const toast = useEnhancedToast();

// In your authentication flows
toast.success("Sign in successful!");
toast.error("Invalid credentials");
toast.loading("Sending verification code...");
toast.info("Check your email for the code");
```

### 4. Toast with Actions

For more interactive toasts:

```tsx
// In authentication error scenarios
toast.show("Session expired", {
  action: <Button size="$2" onPress={() => signOut()}>Sign Out</Button>,
  description: "Please sign in again to continue"
});

// For retry scenarios
toast.show("Network error", {
  action: <Button size="$2" onPress={() => retryAction()}>Retry</Button>,
  description: "Check your connection and try again"
});
```

### 5. Toast Queue Management

For handling multiple toasts:

```tsx
// Custom hook for managing toast queue
export const useToastQueue = () => {
  const toast = useToastController();
  
  const showSequential = (messages: string[], delay = 1000) => {
    messages.forEach((message, index) => {
      setTimeout(() => toast.show(message), index * delay);
    });
  };
  
  return { showSequential, ...toast };
};
```

### 6. Accessibility Improvements

```tsx
<Toast
  // ... existing props
  role="alert"
  aria-live="polite"
  aria-atomic="true"
>
  <Toast.Title id="toast-title">{currentToast.title}</Toast.Title>
  <Toast.Description id="toast-desc">{currentToast.description}</Toast.Description>
</Toast>
```

## Best Practices Summary

### ✅ Do's
- **Use semantic messaging**: Success, error, warning, info
- **Keep messages concise**: One clear action or status
- **Provide contextual actions**: Retry, dismiss, or navigate options
- **Consider duration**: Longer for complex messages, shorter for simple confirmations
- **Use consistent positioning**: Leverage safe area insets
- **Implement proper accessibility**: ARIA labels and roles

### ❌ Don'ts
- **Don't overuse toasts**: Not for every user action
- **Don't use for critical errors**: Use modals for important confirmations
- **Don't make them too persistent**: Users should be able to dismiss easily
- **Don't stack too many**: Can overwhelm the user experience

## Integration Examples

### Enhanced Authentication Flow
```tsx
const handlePasswordReset = async (email: string, code: string, newPassword: string) => {
  const toast = useEnhancedToast();
  
  try {
    toast.loading("Resetting password...");
    await signIn(provider, { email, code, newPassword, flow: "reset-verification" });
    toast.success("Password reset successfully!");
  } catch (error) {
    toast.error("Password reset failed. Please try again.");
  }
};
```

### Network Status Integration
```tsx
useEffect(() => {
  const toast = useEnhancedToast();
  
  const handleOnline = () => toast.success("Connection restored");
  const handleOffline = () => toast.warning("You're offline");
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}, []);
```

## Conclusion

The current toast implementation provides a solid foundation with proper setup and basic error messaging. By implementing these enhanced patterns, you can create a more comprehensive user feedback system that improves the overall user experience across your authentication flows and beyond.