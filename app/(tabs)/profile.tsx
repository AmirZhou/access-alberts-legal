import React from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ProfileTabScreen } from '@/components/tabs';

/**
 * Profile Screen - Clean wrapper around ProfileTabScreen component
 */
function ProfileScreenContent() {
  return <ProfileTabScreen />;
}

export default function ProfileScreen() {
  const handleProfileError = (error: Error, errorInfo: any) => {
    console.error('Profile Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleProfileError}>
      <ProfileScreenContent />
    </ErrorBoundary>
  );
}