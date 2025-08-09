import React from 'react';
import { Card, Text, YStack, XStack } from 'tamagui';
import { Scale, Home, Users, Briefcase, Car, Heart } from '@tamagui/lucide-icons';
import { LegalResourceCardProps } from './types';

// Icon mapping for legal resource categories
const iconMap = {
  Scale,
  Home,
  Users,
  Briefcase,
  Car,
  Heart,
};

export const LegalResourceCard: React.FC<LegalResourceCardProps> = ({
  title,
  description,
  icon,
  onPress,
}) => {
  // Get the icon component from the map
  const IconComponent = iconMap[icon as keyof typeof iconMap];

  return (
    <Card
      elevate
      size="$4"
      bordered
      animation="bouncy"
      scale={0.9}
      hoverStyle={{ scale: 0.925 }}
      pressStyle={{ scale: 0.875 }}
      onPress={onPress}
      backgroundColor="$background"
      borderColor="$borderColor"
      borderRadius="$4"
      padding="$4"
      flex={1}
      minHeight={120}
    >
      <YStack space="$3" alignItems="flex-start">
        <XStack alignItems="center" space="$2">
          {IconComponent && (
            <IconComponent
              size={24}
              color="$blue10"
            />
          )}
        </XStack>
        
        <YStack space="$2" flex={1}>
          <Text
            fontSize="$5"
            fontWeight="600"
            color="$color"
            numberOfLines={1}
          >
            {title}
          </Text>
          
          <Text
            fontSize="$3"
            color="$color11"
            numberOfLines={2}
            lineHeight="$1"
          >
            {description}
          </Text>
        </YStack>
      </YStack>
    </Card>
  );
};