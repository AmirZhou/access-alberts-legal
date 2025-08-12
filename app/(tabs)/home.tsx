import React from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { HomeTabScreen } from '@/components/tabs';

/**
 * Home Screen - Clean wrapper around HomeTabScreen component
 */
function HomeScreenContent() {
  return <HomeTabScreen />;
}

export default function HomeScreen() {
  const handleHomeError = (error: Error, errorInfo: any) => {
    console.error('Home Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleHomeError}>
      <HomeScreenContent />
    </ErrorBoundary>
  );
}