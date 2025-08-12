import React from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ResourcesTabScreen } from '@/components/tabs';

/**
 * Resources Screen - Clean wrapper around ResourcesTabScreen component
 */
function ResourcesScreenContent() {
  return <ResourcesTabScreen />;
}

export default function ResourcesScreen() {
  const handleResourcesError = (error: Error, errorInfo: any) => {
    console.error('Resources Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleResourcesError}>
      <ResourcesScreenContent />
    </ErrorBoundary>
  );
}