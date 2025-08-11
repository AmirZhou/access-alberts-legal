import React from 'react';
import { View, Text } from 'tamagui';
import ErrorBoundary from '@/components/ErrorBoundary';

function HelpScreenContent() {
  return (
    <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
      <Text fontSize="$6" fontWeight="bold">Help</Text>
      <Text fontSize="$4" color="$gray10" marginTop="$2">
        Help and support information will be displayed here
      </Text>
    </View>
  );
}

export default function HelpScreen() {
  const handleHelpError = (error: Error, errorInfo: any) => {
    console.error('Help Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleHelpError}>
      <HelpScreenContent />
    </ErrorBoundary>
  );
}