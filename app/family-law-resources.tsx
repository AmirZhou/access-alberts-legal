import React from 'react';
import { View, Text, Button } from 'tamagui';
import { useRouter } from 'expo-router';

export default function FamilyLawResourcesScreen() {
  const router = useRouter();

  return (
    <View flex={1} padding="$4" backgroundColor="$background">
      <View marginBottom="$4">
        <Button onPress={() => router.back()}>← Back</Button>
      </View>
      
      <View flex={1} justifyContent="center" alignItems="center">
        <Text fontSize="$6" fontWeight="bold" marginBottom="$2">Family Law Resources</Text>
        <Text fontSize="$4" color="$gray10" textAlign="center">
          Divorce, custody, and support resources and information
        </Text>
      </View>
    </View>
  );
}