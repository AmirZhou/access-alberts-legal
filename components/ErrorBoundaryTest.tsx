import React, { useState } from 'react';
import { Button, YStack, Text, Card } from 'tamagui';

interface ErrorBoundaryTestProps {
  onTestError: (error: Error) => void;
}

/**
 * Test component for verifying error boundaries work correctly
 * Only included in development builds
 */
export const ErrorBoundaryTest: React.FC<ErrorBoundaryTestProps> = ({ onTestError }) => {
  const [shouldThrowError, setShouldThrowError] = useState(false);

  // This will trigger an error that should be caught by error boundary
  if (shouldThrowError) {
    throw new Error('Test error: Error boundary verification');
  }

  const triggerAsyncError = () => {
    // Simulate an async error
    setTimeout(() => {
      try {
        throw new Error('Test async error: Error boundary async verification');
      } catch (error) {
        onTestError(error as Error);
      }
    }, 100);
  };

  // Only show in development
  if (!__DEV__) {
    return null;
  }

  return (
    <Card size="$4" bordered backgroundColor="$yellow1" marginBottom="$4">
      <Card.Header>
        <YStack gap="$3">
          <Text fontSize="$3" fontWeight="600" color="$orange11">
            🧪 Development Error Boundary Tests
          </Text>
          <Text fontSize="$2" color="$gray11">
            Test error handling in development mode
          </Text>
          
          <YStack gap="$2">
            <Button
              size="$3"
              backgroundColor="$red9"
              color="white"
              onPress={() => setShouldThrowError(true)}
              pressStyle={{ backgroundColor: "$red10" }}
            >
              Trigger Render Error
            </Button>
            
            <Button
              size="$3"
              backgroundColor="$orange9"
              color="white"
              onPress={triggerAsyncError}
              pressStyle={{ backgroundColor: "$orange10" }}
            >
              Trigger Async Error
            </Button>
          </YStack>
        </YStack>
      </Card.Header>
    </Card>
  );
};

export default ErrorBoundaryTest;