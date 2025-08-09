import React from 'react';
import { Card, Text, YStack, XStack, useMedia } from 'tamagui';
import { Scale, Home, Users, Briefcase, Car, Heart } from '@tamagui/lucide-icons';
import { LegalResourceCardProps } from './types';
import { homeTheme, componentThemes, a11y } from './theme';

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
  const media = useMedia();
  
  // Get the icon component from the map
  const IconComponent = iconMap[icon as keyof typeof iconMap];

  // Responsive styling with consistent theming
  const getCardStyles = () => {
    if (media.gtSm) {
      return {
        padding: homeTheme.spacing.xl,
        minHeight: 140,
        iconSize: 28,
        titleSize: homeTheme.typography.heading.fontSize,
        titleWeight: homeTheme.typography.heading.fontWeight,
        descriptionSize: homeTheme.typography.body.fontSize,
        borderRadius: homeTheme.radius.lg,
        space: homeTheme.spacing.lg,
        shadow: homeTheme.shadows.md,
      };
    } else if (media.gtXs) {
      return {
        padding: homeTheme.spacing.lg,
        minHeight: 120,
        iconSize: 24,
        titleSize: homeTheme.typography.subheading.fontSize,
        titleWeight: homeTheme.typography.subheading.fontWeight,
        descriptionSize: homeTheme.typography.bodySmall.fontSize,
        borderRadius: homeTheme.radius.md,
        space: homeTheme.spacing.md,
        shadow: homeTheme.shadows.md,
      };
    } else {
      return {
        padding: homeTheme.spacing.md,
        minHeight: Math.max(100, a11y.minTouchTarget),
        iconSize: 20,
        titleSize: homeTheme.typography.body.fontSize,
        titleWeight: homeTheme.typography.body.fontWeight,
        descriptionSize: homeTheme.typography.caption.fontSize,
        borderRadius: homeTheme.radius.sm,
        space: homeTheme.spacing.sm,
        shadow: homeTheme.shadows.sm,
      };
    }
  };

  const {
    padding,
    minHeight,
    iconSize,
    titleSize,
    titleWeight,
    descriptionSize,
    borderRadius,
    space,
    shadow,
  } = getCardStyles();

  return (
    <Card
      elevate
      bordered
      animation={homeTheme.animations.bouncy}
      scale={0.9}
      hoverStyle={{ 
        scale: homeTheme.interactions.hover.scale,
        borderColor: homeTheme.colors.borderHover,
        backgroundColor: homeTheme.colors.backgroundHover,
        ...homeTheme.shadows.lg,
      }}
      pressStyle={{ 
        scale: homeTheme.interactions.press.scale,
        backgroundColor: homeTheme.colors.backgroundPress,
        opacity: homeTheme.interactions.press.opacity,
      }}
      onPress={onPress}
      backgroundColor={componentThemes.card.backgroundColor}
      borderColor={componentThemes.card.borderColor}
      borderWidth={componentThemes.card.borderWidth}
      borderRadius={borderRadius}
      padding={padding}
      flex={1}
      minHeight={minHeight}
      {...shadow}
    >
      <YStack space={space} alignItems="flex-start" flex={1}>
        <XStack alignItems="center" space={homeTheme.spacing.sm}>
          {IconComponent && (
            <IconComponent
              size={iconSize}
              color={homeTheme.colors.primary}
            />
          )}
        </XStack>
        
        <YStack space={homeTheme.spacing.sm} flex={1} justifyContent="space-between">
          <Text
            fontSize={titleSize}
            fontWeight={titleWeight}
            color={homeTheme.colors.text}
            numberOfLines={media.gtXs ? 2 : 1}
            lineHeight={titleSize}
          >
            {title}
          </Text>
          
          <Text
            fontSize={descriptionSize}
            fontWeight={homeTheme.typography.body.fontWeight}
            color={homeTheme.colors.textSecondary}
            numberOfLines={media.gtSm ? 3 : 2}
            lineHeight={descriptionSize}
          >
            {description}
          </Text>
        </YStack>
      </YStack>
    </Card>
  );
};