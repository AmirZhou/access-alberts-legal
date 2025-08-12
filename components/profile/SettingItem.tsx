/**
 * SETTING ITEM COMPONENT
 * 
 * Reusable component for individual setting rows in profile sections.
 * Displays icon, title, subtitle, and chevron with press handling.
 */

import React from 'react';
import { XStack, YStack, Text, View } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';

export interface SettingItemProps {
  id: string;
  icon: string;
  iconColor: string;
  iconBackground: string;
  title: string;
  subtitle: string;
  onPress: (id: string) => void;
  disabled?: boolean;
}

export function SettingItem({
  id,
  icon,
  iconColor,
  iconBackground,
  title,
  subtitle,
  onPress,
  disabled = false
}: SettingItemProps) {
  return (
    <XStack 
      alignItems="center" 
      gap="$3" 
      padding="$4" 
      pressStyle={{ backgroundColor: "$gray2" }}
      onPress={() => !disabled && onPress(id)}
      opacity={disabled ? 0.5 : 1}
    >
      <View backgroundColor={iconBackground} padding="$2" borderRadius="$3">
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <YStack flex={1}>
        <Text fontSize="$4" fontWeight="500" color="$color">{title}</Text>
        <Text fontSize="$3" color="$gray10">{subtitle}</Text>
      </YStack>
      <Ionicons name="chevron-forward" size={16} color="gray" />
    </XStack>
  );
}

export default SettingItem;