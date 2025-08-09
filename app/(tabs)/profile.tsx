import React from 'react';
import { View, Text } from 'tamagui';

export default function ProfileScreen() {
  return (
    <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
      <Text fontSize="$6" fontWeight="bold">Profile</Text>
      <Text fontSize="$4" color="$gray10" marginTop="$2">
        User profile and settings will be displayed here
      </Text>
    </View>
  );
}