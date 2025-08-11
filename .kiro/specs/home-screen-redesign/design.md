# Design Document

## Overview

This design document outlines the redesign of the home screen (SignIn component) to create a cleaner, more focused authentication interface. The redesign will transform the current tabbed authentication interface into a streamlined single-screen experience with visual appeal through animation/imagery, centered email/password authentication, and Google OAuth as the primary alternative.

The design maintains all existing authentication logic and functionality while improving the visual hierarchy and user experience through better layout and the use of Tamagui components following the professional standards defined in CLAUDE.md.

## Architecture

### Current Structure Analysis

The current authentication flow consists of:
- `app/index.tsx` - Main entry point with Authenticated/Unauthenticated routing
- `app/(onBoarding)/SignIn.tsx` - Current sign-in component with simple vertical stack
- `app/auth/password/SignInWithReset.tsx` - Email/password authentication with reset functionality
- `app/auth/oauth/SignInWithGoogle.tsx` - Google OAuth authentication

### New Design Architecture

The redesigned SignIn component will maintain the same file structure but reorganize the visual layout:

```
┌─────────────────────────────────┐
│                                 │
│       Image Placeholder        │
│                                 │
│                                 │
├─────────────────────────────────┤
│                                 │
│     Email & Password Form       │
│        (Existing Logic)         │
│                                 │
├─────────────────────────────────┤
│                                 │
│          Divider                │
│                                 │
├─────────────────────────────────┤
│                                 │
│      Login with Google          │
│        (Existing Logic)         │
│                                 │
└─────────────────────────────────┘
```

## Components and Interfaces

### 1. SignIn Component Redesign (`app/(onBoarding)/SignIn.tsx`)

**Current Implementation:**
```typescript
<View height={dims.height} width={dims.width}>
  <YStack gap="$4" padding="$4">
    <SignInWithReset />
    <SignInWithGitHub />
    <SignInWithGoogle />
  </YStack>
</View>
```

**New Design Structure:**
```typescript
<View height={dims.height} width={dims.width}>
  <YStack flex={1} justifyContent="center" alignItems="center" padding="$4">
    {/* Top Section - Image Placeholder */}
    <ImageSection />
    
    {/* Middle Section - Email/Password */}
    <AuthenticationSection>
      <SignInWithReset />
    </AuthenticationSection>
    
    {/* Divider */}
    <DividerSection />
    
    {/* Bottom Section - Google OAuth */}
    <SocialAuthSection>
      <SignInWithGoogle />
    </SocialAuthSection>
  </YStack>
</View>
```

### 2. New Components to Create

#### ImageSection Component
- **Purpose**: Display image placeholder in the top portion of the screen
- **Implementation**: Tamagui View with Image component, proper sizing and positioning
- **Content**: Static image from assets folder (app logo or legal-themed illustration)
- **Responsive**: Adapts height based on screen size

#### AuthenticationSection Component
- **Purpose**: Container for the email/password form
- **Implementation**: Tamagui YStack with proper spacing and styling
- **Content**: Wraps existing `SignInWithReset` component
- **Styling**: Professional card-like appearance with subtle shadows/borders

#### DividerSection Component
- **Purpose**: Visual separator between authentication methods
- **Implementation**: Tamagui Separator or custom divider with "OR" text
- **Styling**: Subtle line with centered text, matching app theme

#### SocialAuthSection Component
- **Purpose**: Container for social authentication options
- **Implementation**: Tamagui YStack for future expandability
- **Content**: Currently contains only Google OAuth button
- **Styling**: Consistent spacing and alignment with main form

### 3. Preserved Components

The following components will remain unchanged in terms of logic:
- `SignInWithReset` - Email/password authentication with reset functionality
- `SignInWithGoogle` - Google OAuth authentication
- All underlying authentication flows and error handling

## Data Models

No changes to data models are required as this is purely a UI/UX redesign. All existing authentication data flows, validation, and state management remain intact.

## Error Handling

### Existing Error Handling (Preserved)
- Authentication errors from Convex Auth
- Form validation errors
- Network connectivity errors
- OAuth flow errors

### New Error Handling Considerations
- Image/animation loading errors with graceful fallbacks
- Layout rendering errors with error boundaries
- Responsive layout issues with proper media queries

### Error Boundary Integration
The redesigned component will maintain integration with the existing ErrorBoundary system:
```typescript
<ErrorBoundary onError={handleAuthError}>
  <SignIn />
</ErrorBoundary>
```

## Testing Strategy

### Unit Tests
- Component rendering tests for new layout components
- Responsive behavior tests for different screen sizes
- Image loading tests with mocked assets
- Accessibility tests for proper focus management

### Integration Tests
- Authentication flow tests (existing functionality preserved)
- Navigation tests between authentication states
- Error handling tests for various failure scenarios
- Cross-platform compatibility tests (iOS/Android)

### Visual Regression Tests
- Screenshot tests for different screen sizes
- Theme consistency tests (light/dark mode if applicable)
- Image placeholder rendering tests

### User Experience Tests
- Touch target accessibility tests
- Keyboard navigation tests
- Screen reader compatibility tests
- Performance tests for image rendering

## Implementation Approach

### Phase 1: Layout Restructuring
1. Modify `SignIn.tsx` to use new vertical layout structure
2. Remove GitHub OAuth button (as per requirements)
3. Implement responsive spacing and sizing
4. Add proper Tamagui styling following CLAUDE.md guidelines

### Phase 2: Visual Components
1. Create ImageSection with static image placeholder
2. Implement DividerSection with "OR" styling
3. Add proper container styling for AuthenticationSection
4. Implement SocialAuthSection container

### Phase 3: Polish and Testing
1. Add proper accessibility labels and hints
2. Implement responsive design for various screen sizes
3. Add smooth transitions and micro-interactions
4. Comprehensive testing across devices and orientations

## Design Decisions and Rationales

### 1. Vertical Layout Choice
- **Decision**: Use centered vertical layout instead of tabbed interface
- **Rationale**: Reduces cognitive load and focuses user attention on primary authentication method
- **Benefit**: Cleaner, more modern appearance aligned with current mobile app trends

### 2. Image Placement
- **Decision**: Place image placeholder at the top of the screen
- **Rationale**: Creates visual hierarchy and brand recognition opportunity
- **Benefit**: Adds personality to the app while maintaining professional appearance, with future potential for Rive animation upgrade

### 3. Email/Password as Primary Method
- **Decision**: Position email/password form prominently in the center
- **Rationale**: Most users prefer familiar email/password authentication
- **Benefit**: Reduces friction for users who don't want to use social authentication

### 4. Google OAuth as Secondary Option
- **Decision**: Place Google OAuth below a divider
- **Rationale**: Provides alternative without overwhelming the primary option
- **Benefit**: Maintains choice while establishing clear hierarchy

### 5. Tamagui Component Usage
- **Decision**: Use Tamagui components throughout instead of React Native StyleSheet
- **Rationale**: Follows professional standards defined in CLAUDE.md
- **Benefit**: Consistent theming, better performance, and maintainable code

### 6. Preserved Authentication Logic
- **Decision**: Keep all existing authentication flows intact
- **Rationale**: Reduces risk and maintains proven functionality
- **Benefit**: Focuses effort on UX improvements without introducing new bugs