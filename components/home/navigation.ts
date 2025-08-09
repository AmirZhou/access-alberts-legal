import { router } from 'expo-router';

/**
 * Navigation utility functions for home screen components
 * Handles navigation with error handling and fallbacks
 */

export interface NavigationOptions {
  fallbackRoute?: string;
  onError?: (error: Error) => void;
}

/**
 * Safe navigation function that handles errors gracefully
 */
export const navigateToRoute = (
  route: string, 
  options: NavigationOptions = {}
): void => {
  try {
    // Validate route format
    if (!route || typeof route !== 'string') {
      throw new Error(`Invalid route: ${route}`);
    }

    // Navigate to the route
    router.push(route as any);
  } catch (error) {
    console.error('Navigation error:', error);
    
    // Call custom error handler if provided
    if (options.onError) {
      options.onError(error as Error);
    }

    // Try fallback route if provided
    if (options.fallbackRoute) {
      try {
        router.push(options.fallbackRoute as any);
      } catch (fallbackError) {
        console.error('Fallback navigation error:', fallbackError);
      }
    }
  }
};

/**
 * Navigate back with error handling
 */
export const navigateBack = (options: NavigationOptions = {}): void => {
  try {
    if (router.canGoBack()) {
      router.back();
    } else {
      // If can't go back, navigate to home
      router.push('/(tabs)/home' as any);
    }
  } catch (error) {
    console.error('Back navigation error:', error);
    
    if (options.onError) {
      options.onError(error as Error);
    }

    // Fallback to home screen
    try {
      router.push('/(tabs)/home' as any);
    } catch (fallbackError) {
      console.error('Fallback to home error:', fallbackError);
    }
  }
};

/**
 * Navigate to tab with active state management
 */
export const navigateToTab = (
  tabRoute: string,
  options: NavigationOptions = {}
): void => {
  try {
    // Ensure tab route starts with /(tabs)/
    const formattedRoute = tabRoute.startsWith('/(tabs)/')
      ? tabRoute
      : `/(tabs)${tabRoute.startsWith('/') ? '' : '/'}${tabRoute}`;

    router.push(formattedRoute as any);
  } catch (error) {
    console.error('Tab navigation error:', error);
    
    if (options.onError) {
      options.onError(error as Error);
    }

    // Fallback to home tab
    if (options.fallbackRoute !== '/(tabs)/home') {
      try {
        router.push('/(tabs)/home' as any);
      } catch (fallbackError) {
        console.error('Fallback to home tab error:', fallbackError);
      }
    }
  }
};

/**
 * Validate if a route exists (basic validation)
 */
export const isValidRoute = (route: string): boolean => {
  if (!route || typeof route !== 'string') {
    return false;
  }

  // Basic route validation - should start with / and not contain invalid characters
  return route.startsWith('/') && !/[<>:"|?*]/.test(route);
};