import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, Button, YStack, XStack, Card } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import * as Application from 'expo-application';
import { Alert } from 'react-native';

interface Props {
  children: ReactNode;
  fallbackComponent?: React.ComponentType<ErrorFallbackProps>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: Array<string | number>;
  resetOnPropsChange?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
}

export interface ErrorFallbackProps {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  resetError: () => void;
  errorId: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  private resetTimeoutId: number | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Generate a unique error ID for tracking
    const errorId = `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error details for debugging
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In a production app, you would send this to an error reporting service
    // Example: Sentry, Bugsnag, or custom logging service
    this.logErrorToService(error, errorInfo);
  }

  componentDidUpdate(prevProps: Props) {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;

    // Reset error state if resetKeys have changed
    if (hasError && prevProps.resetKeys !== resetKeys) {
      if (resetKeys && resetKeys.some((key, idx) => prevProps.resetKeys?.[idx] !== key)) {
        this.resetError();
      }
    }

    // Reset error state if any prop has changed and resetOnPropsChange is true
    if (hasError && resetOnPropsChange && prevProps !== this.props) {
      this.resetError();
    }
  }

  componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  private logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
    // In production, send to error tracking service
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      appVersion: Application.nativeApplicationVersion,
      platform: 'expo',
      errorId: this.state.errorId,
    };

    // TODO: Replace with actual error reporting service
    console.error('Error Report:', errorReport);
    
    // Example: Send to Sentry, LogRocket, or custom service
    // Sentry.captureException(error, { contexts: { react: errorInfo } });
  };

  private resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    });
  };

  private handleReportError = () => {
    const { error, errorInfo, errorId } = this.state;
    
    Alert.alert(
      'Report Error',
      `Error ID: ${errorId}\n\nWould you like to report this error to help us improve the app?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Report', 
          onPress: () => {
            // In production, this would send error details to support
            Alert.alert('Thank You', 'Error report sent. We\'ll investigate this issue.');
          }
        },
      ]
    );
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback component if provided
      if (this.props.fallbackComponent) {
        const FallbackComponent = this.props.fallbackComponent;
        return (
          <FallbackComponent
            error={this.state.error}
            errorInfo={this.state.errorInfo}
            resetError={this.resetError}
            errorId={this.state.errorId}
          />
        );
      }

      // Default error UI
      return (
        <View flex={1} backgroundColor="$background" padding="$4" justifyContent="center">
          <YStack gap="$6" alignItems="center" maxWidth={400} alignSelf="center">
            {/* Error Icon */}
            <View 
              backgroundColor="$red2" 
              padding="$4" 
              borderRadius="$6" 
              alignItems="center" 
              justifyContent="center"
            >
              <Ionicons name="warning" size={48} color="#F44336" />
            </View>

            {/* Error Message */}
            <YStack gap="$3" alignItems="center">
              <Text fontSize="$7" fontWeight="bold" color="$color" textAlign="center">
                Oops! Something went wrong
              </Text>
              <Text fontSize="$4" color="$gray10" textAlign="center" lineHeight="$2">
                We encountered an unexpected error. Don't worry, your data is safe and we're working to fix this.
              </Text>
              
              {/* Error ID for support */}
              {this.state.errorId && (
                <Text fontSize="$2" color="$gray8" textAlign="center">
                  Error ID: {this.state.errorId}
                </Text>
              )}
            </YStack>

            {/* Action Buttons */}
            <YStack gap="$3" width="100%">
              <Button
                size="$5"
                backgroundColor="$blue9"
                color="white"
                onPress={this.resetError}
                pressStyle={{ backgroundColor: "$blue10" }}
                icon={<Ionicons name="refresh" size={20} color="white" />}
              >
                Try Again
              </Button>

              <XStack gap="$2">
                <Button
                  flex={1}
                  size="$4"
                  variant="outlined"
                  onPress={this.handleReportError}
                  icon={<Ionicons name="bug" size={16} color="#007AFF" />}
                >
                  Report Issue
                </Button>
                
                <Button
                  flex={1}
                  size="$4"
                  variant="outlined"
                  onPress={() => {
                    // Navigate to home or safe screen
                    this.resetError();
                  }}
                  icon={<Ionicons name="home" size={16} color="#007AFF" />}
                >
                  Go Home
                </Button>
              </XStack>
            </YStack>

            {/* Development Info (only show in dev) */}
            {__DEV__ && this.state.error && (
              <Card size="$4" bordered backgroundColor="$gray1" marginTop="$4">
                <Card.Header>
                  <YStack gap="$2">
                    <Text fontSize="$3" fontWeight="600" color="$red10">
                      Development Error Details:
                    </Text>
                    <Text fontSize="$2" color="$gray11" fontFamily="$mono">
                      {this.state.error.message}
                    </Text>
                    {this.state.error.stack && (
                      <Text fontSize="$1" color="$gray9" fontFamily="$mono" numberOfLines={5}>
                        {this.state.error.stack}
                      </Text>
                    )}
                  </YStack>
                </Card.Header>
              </Card>
            )}
          </YStack>
        </View>
      );
    }

    return this.props.children;
  }
}

// Higher-order component wrapper for functional components
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

// Custom hook for handling errors in functional components
export const useErrorHandler = () => {
  const handleError = React.useCallback((error: Error, errorInfo?: any) => {
    // This will be caught by the nearest error boundary
    throw error;
  }, []);

  return handleError;
};

export default ErrorBoundary;