import React from 'react';
import { XStack, YStack, Text, Button, useMedia } from 'tamagui';
import { Menu } from '@tamagui/lucide-icons';
import { HeaderSectionProps } from './types';
import { homeTheme, a11y } from './theme';

/**
 * Header section component with app title and hamburger menu
 * Uses consistent theming and responsive typography
 */
export const HeaderSection: React.FC<HeaderSectionProps> = ({
  onMenuPress,
}) => {
  const media = useMedia();
  
  // Responsive typography and spacing with consistent theming
  const getHeaderStyles = () => {
    if (media.gtSm) {
      return {
        titleSize: homeTheme.typography.hero.fontSize,
        titleWeight: homeTheme.typography.hero.fontWeight,
        subtitleSize: homeTheme.typography.body.fontSize,
        paddingHorizontal: homeTheme.spacing.xxl,
        paddingTop: '$8',
        paddingBottom: homeTheme.spacing.xl,
        buttonSize: '$5' as const,
        iconSize: 28,
        titleSpacing: homeTheme.spacing.sm,
      };
    } else if (media.gtXs) {
      return {
        titleSize: homeTheme.typography.title.fontSize,
        titleWeight: homeTheme.typography.title.fontWeight,
        subtitleSize: homeTheme.typography.bodySmall.fontSize,
        paddingHorizontal: homeTheme.spacing.xl,
        paddingTop: '$7',
        paddingBottom: homeTheme.spacing.lg,
        buttonSize: '$4' as const,
        iconSize: 24,
        titleSpacing: homeTheme.spacing.sm,
      };
    } else {
      return {
        titleSize: homeTheme.typography.heading.fontSize,
        titleWeight: homeTheme.typography.heading.fontWeight,
        subtitleSize: homeTheme.typography.caption.fontSize,
        paddingHorizontal: homeTheme.spacing.lg,
        paddingTop: '$6',
        paddingBottom: homeTheme.spacing.md,
        buttonSize: '$3' as const,
        iconSize: 20,
        titleSpacing: homeTheme.spacing.xs,
      };
    }
  };

  const {
    titleSize,
    titleWeight,
    subtitleSize,
    paddingHorizontal,
    paddingTop,
    paddingBottom,
    buttonSize,
    iconSize,
    titleSpacing,
  } = getHeaderStyles();

  return (
    <XStack
      justifyContent="space-between"
      alignItems="flex-start"
      paddingHorizontal={paddingHorizontal}
      paddingTop={paddingTop}
      paddingBottom={paddingBottom}
      backgroundColor={homeTheme.colors.background}
    >
      <YStack flex={1} paddingRight={homeTheme.spacing.md}>
        <Text
          fontSize={titleSize}
          fontWeight={titleWeight}
          color={homeTheme.colors.text}
          lineHeight={titleSize}
          numberOfLines={2}
        >
          Access Alberta Legal
        </Text>
        <Text
          fontSize={subtitleSize}
          color={homeTheme.colors.textSecondary}
          marginTop={titleSpacing}
          lineHeight={subtitleSize}
          numberOfLines={1}
          fontWeight={homeTheme.typography.body.fontWeight}
        >
          Your guide to legal resources
        </Text>
      </YStack>
      
      <Button
        size={buttonSize}
        circular
        backgroundColor="transparent"
        borderWidth={0}
        onPress={onMenuPress}
        minWidth={a11y.minTouchTarget}
        minHeight={a11y.minTouchTarget}
        pressStyle={{
          backgroundColor: homeTheme.colors.backgroundPress,
          scale: homeTheme.interactions.press.scale,
        }}
        hoverStyle={{
          backgroundColor: homeTheme.colors.backgroundHover,
          scale: homeTheme.interactions.hover.scale,
        }}
        animation={homeTheme.animations.quick}
      >
        <Menu size={iconSize} color={homeTheme.colors.text} />
      </Button>
    </XStack>
  );
};

export default HeaderSection;