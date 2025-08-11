# Requirements Document

## Introduction

This feature involves redesigning the current home screen to create a cleaner, more focused login interface. The redesign will remove the top header, add visual appeal through animation or imagery, and streamline the authentication options to focus on email/password login and Google OAuth.

## Requirements

### Requirement 1

**User Story:** As a user visiting the app, I want to see a visually appealing login screen without distracting header elements, so that I can focus on signing in.

#### Acceptance Criteria

1. WHEN the home screen loads THEN the system SHALL hide the top header section
2. WHEN the home screen loads THEN the system SHALL display a Rive animation or image placeholder in the upper portion of the screen
3. WHEN the home screen loads THEN the system SHALL present a clean, uncluttered interface focused on authentication

### Requirement 2

**User Story:** As a user, I want to sign in using my email and password in a prominent, easy-to-use form, so that I can quickly access my account.

#### Acceptance Criteria

1. WHEN the home screen loads THEN the system SHALL display the existing email and password form in the middle section of the screen
2. WHEN implementing the redesign THEN the system SHALL preserve all existing authentication logic and functionality
3. WHEN repositioning the form THEN the system SHALL maintain all current validation, error handling, and authentication flows
4. WHEN styling the form THEN the system SHALL use Tamagui components while keeping the existing form behavior intact

### Requirement 3

**User Story:** As a user, I want to see a clear visual separation between different login methods, so that I can easily distinguish between email/password and social login options.

#### Acceptance Criteria

1. WHEN the email/password form is displayed THEN the system SHALL show a visual divider below it
2. WHEN the divider is displayed THEN the system SHALL use appropriate styling that matches the app's design system
3. WHEN the divider is present THEN the system SHALL clearly separate the primary login method from alternative options

### Requirement 4

**User Story:** As a user, I want to sign in using my Google account as an alternative to email/password, so that I can use my preferred authentication method.

#### Acceptance Criteria

1. WHEN the home screen loads THEN the system SHALL display the existing "Login with Google" button below the divider
2. WHEN implementing the redesign THEN the system SHALL preserve all existing Google OAuth authentication logic and flows
3. WHEN repositioning the Google login button THEN the system SHALL maintain all current functionality, error handling, and success redirects
4. WHEN styling the button THEN the system SHALL use Tamagui components while keeping the existing authentication behavior intact
5. WHEN the Google login button is displayed THEN the system SHALL maintain recognizable Google branding and styling



#### Acceptance Criteria

1. WHEN I access the app on mobile THEN the system SHALL display the redesigned login screen with mobile-optimized layout using Tamagui components
2. WHEN the screen orientation changes on mobile THEN the system SHALL maintain proper layout and usability
3. WHEN I use the app on different mobile screen sizes THEN the system SHALL ensure all elements remain accessible and properly sized
4. WHEN implementing the design THEN the system SHALL follow the professional criteria defined in CLAUDE.md including Tamagui usage and avoiding React Native StyleSheet objects