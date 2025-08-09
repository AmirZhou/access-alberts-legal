import React from 'react';
import { View, Text, Button } from 'tamagui';
import { useRouter } from 'expo-router';

export default function CriminalLawScreen() {
  const router = useRouter();

  return (
    <View flex={1} padding="$4" backgroundColor="$background">
      <View marginBottom="$4">
        <Button onPress={() => router.back()}>← Back</Button>
      </View>
      
      <View flex={1} justifyContent="center" alignItems="center">
        <Text fontSize="$6" fontWeight="bold" marginBottom="$2">Criminal Law</Text>
        <Text fontSize="$4" color="$gray10" textAlign="center">
          Defense, rights, and procedures for criminal law matters
        </Text>
      </View>
    </View>
  );
}