import React from 'react';
import { XStack, YStack, Text, Button } from 'tamagui';
import { Menu } from '@tamagui/lucide-icons';
import { HeaderSectionProps } from './types';

/**
 * Header section component with app title and hamburger menu
 * Uses Tamagui XStack for horizontal layout and proper typography
 */
export const HeaderSection: React.FC<HeaderSectionProps> = ({
  onMenuPress,
}) => {
  return (
    <XStack
      justifyContent="space-between"
      alignItems="flex-start"
      paddingHorizontal="$4"
      paddingTop="$6"
      paddingBottom="$4"
      backgroundColor="$background"
    >
      <YStack flex={1}>
        <Text
          fontSize="$8"
          fontWeight="700"
          color="$color12"
          lineHeight="$8"
        >
          Access Alberta Legal
        </Text>
        <Text
          fontSize="$4"
          color="$color10"
          marginTop="$1"
          lineHeight="$4"
        >
          Your guide to legal resources
        </Text>
      </YStack>
      
      <Button
        size="$4"
        circular
        backgroundColor="transparent"
        borderWidth={0}
        onPress={onMenuPress}
        pressStyle={{
          backgroundColor: '$color4',
          scale: 0.95,
        }}
        hoverStyle={{
          backgroundColor: '$color3',
        }}
      >
        <Menu size={24} color="$color12" />
      </Button>
    </XStack>
  );
};

export default HeaderSection;