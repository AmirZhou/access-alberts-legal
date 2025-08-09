import React from 'react';
import { View, Text } from 'tamagui';

export default function HelpScreen() {
  return (
    <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
      <Text fontSize="$6" fontWeight="bold">Help</Text>
      <Text fontSize="$4" color="$gray10" marginTop="$2">
        Help and support information will be displayed here
      </Text>
    </View>
  );
}