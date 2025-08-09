import React from 'react';
import { XStack, YStack, Text, Button, useMedia } from 'tamagui';
import { Home, BookOpen, HelpCircle, User } from '@tamagui/lucide-icons';
import { BottomTabBarProps, TabItem } from './types';
import { homeTheme, a11y } from './theme';

/**
 * Bottom navigation tab bar component with consistent theming and responsive design
 * Uses Tamagui XStack for horizontal layout and Lucide Icons
 */
export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  tabs,
  onTabPress,
}) => {
  const media = useMedia();

  // Responsive styling with consistent theming
  const getTabBarStyles = () => {
    if (media.gtSm) {
      return {
        paddingVertical: homeTheme.spacing.lg,
        paddingHorizontal: homeTheme.spacing.lg,
        iconSize: 28,
        fontSize: homeTheme.typography.bodySmall.fontSize,
        fontWeight: homeTheme.typography.bodySmall.fontWeight,
        gap: homeTheme.spacing.sm,
        minHeight: Math.max(72, a11y.minTouchTarget + 28),
        shadow: homeTheme.shadows.xl,
      };
    } else if (media.gtXs) {
      return {
        paddingVertical: homeTheme.spacing.md,
        paddingHorizontal: homeTheme.spacing.md,
        iconSize: 24,
        fontSize: homeTheme.typography.caption.fontSize,
        fontWeight: homeTheme.typography.caption.fontWeight,
        gap: homeTheme.spacing.xs,
        minHeight: Math.max(64, a11y.minTouchTarget + 20),
        shadow: homeTheme.shadows.lg,
      };
    } else {
      return {
        paddingVertical: homeTheme.spacing.sm,
        paddingHorizontal: homeTheme.spacing.xs,
        iconSize: 20,
        fontSize: '$1',
        fontWeight: '400',
        gap: '$0.5',
        minHeight: Math.max(56, a11y.minTouchTarget + 12),
        shadow: homeTheme.shadows.md,
      };
    }
  };

  const { 
    paddingVertical, 
    paddingHorizontal, 
    iconSize, 
    fontSize, 
    fontWeight,
    gap, 
    minHeight,
    shadow 
  } = getTabBarStyles();

  // Icon mapping for tab items with consistent theming
  const getTabIcon = (iconName: string, isActive: boolean) => {
    const iconProps = {
      size: iconSize,
      color: isActive ? homeTheme.colors.primary : homeTheme.colors.textMuted,
    };

    switch (iconName) {
      case 'Home':
        return <Home {...iconProps} />;
      case 'BookOpen':
        return <BookOpen {...iconProps} />;
      case 'HelpCircle':
        return <HelpCircle {...iconProps} />;
      case 'User':
        return <User {...iconProps} />;
      default:
        return <Home {...iconProps} />;
    }
  };

  return (
    <XStack
      backgroundColor={homeTheme.colors.background}
      borderTopWidth={1}
      borderTopColor={homeTheme.colors.border}
      paddingVertical={paddingVertical}
      paddingHorizontal={paddingHorizontal}
      justifyContent="space-around"
      alignItems="center"
      minHeight={minHeight}
      {...shadow}
    >
      {tabs.map((tab: TabItem) => (
        <Button
          key={tab.id}
          unstyled
          onPress={() => onTabPress(tab)}
          flex={1}
          alignItems="center"
          justifyContent="center"
          paddingVertical={homeTheme.spacing.sm}
          paddingHorizontal={homeTheme.spacing.xs}
          minHeight={a11y.minTouchTarget}
          pressStyle={{
            opacity: homeTheme.interactions.press.opacity,
            scale: homeTheme.interactions.press.scale,
            backgroundColor: homeTheme.colors.backgroundPress,
          }}
          hoverStyle={{
            backgroundColor: homeTheme.colors.backgroundHover,
            scale: homeTheme.interactions.hover.scale,
          }}
          animation={homeTheme.animations.quick}
          borderRadius={homeTheme.radius.sm}
        >
          <YStack alignItems="center" gap={gap}>
            {getTabIcon(tab.icon, tab.isActive)}
            <Text
              fontSize={fontSize}
              fontWeight={tab.isActive ? '600' : fontWeight}
              color={tab.isActive ? homeTheme.colors.primary : homeTheme.colors.textMuted}
              textAlign="center"
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </YStack>
        </Button>
      ))}
    </XStack>
  );
};

export default BottomTabBar;