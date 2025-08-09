import React from 'react';
import { View, Text } from 'tamagui';

export default function ResourcesScreen() {
  return (
    <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
      <Text fontSize="$6" fontWeight="bold">Resources</Text>
      <Text fontSize="$4" color="$gray10" marginTop="$2">
        Legal resources and documents will be displayed here
      </Text>
    </View>
  );
}