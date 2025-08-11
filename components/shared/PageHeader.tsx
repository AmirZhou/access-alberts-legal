import React from 'react';
import { XStack, Text, Button, useMedia } from 'tamagui';
import { Menu } from '@tamagui/lucide-icons';
import { homeTheme, a11y } from '../home/theme';

export interface PageHeaderProps {
  title: string;
  onMenuPress: () => void;
}

/**
 * Reusable page header component with consistent styling across all pages
 * Uses the same theming and responsive typography as the home page header
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  onMenuPress,
}) => {
  const media = useMedia();
  
  // Responsive typography and spacing with consistent theming
  const getHeaderStyles = () => {
    if (media.gtSm) {
      return {
        titleSize: homeTheme.typography.hero.fontSize,
        titleWeight: homeTheme.typography.hero.fontWeight,
        paddingHorizontal: homeTheme.spacing.xxl,
        paddingTop: '$8',
        paddingBottom: homeTheme.spacing.xl,
        buttonSize: '$5' as const,
        iconSize: 28,
      };
    } else if (media.gtXs) {
      return {
        titleSize: homeTheme.typography.title.fontSize,
        titleWeight: homeTheme.typography.title.fontWeight,
        paddingHorizontal: homeTheme.spacing.xl,
        paddingTop: '$7',
        paddingBottom: homeTheme.spacing.lg,
        buttonSize: '$4' as const,
        iconSize: 24,
      };
    } else {
      return {
        titleSize: homeTheme.typography.heading.fontSize,
        titleWeight: homeTheme.typography.heading.fontWeight,
        paddingHorizontal: homeTheme.spacing.lg,
        paddingTop: '$6',
        paddingBottom: homeTheme.spacing.md,
        buttonSize: '$3' as const,
        iconSize: 20,
      };
    }
  };

  const {
    titleSize,
    titleWeight,
    paddingHorizontal,
    paddingTop,
    paddingBottom,
    buttonSize,
    iconSize,
  } = getHeaderStyles();

  return (
    <XStack
      justifyContent="space-between"
      alignItems="center"
      paddingHorizontal={paddingHorizontal}
      paddingTop={paddingTop}
      paddingBottom={paddingBottom}
      backgroundColor={homeTheme.colors.background}
    >
      <Text
        fontSize={titleSize}
        fontWeight={titleWeight}
        color={homeTheme.colors.text}
        lineHeight={titleSize}
        numberOfLines={2}
        flex={1}
        paddingRight={homeTheme.spacing.md}
      >
        {title}
      </Text>
      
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

export default PageHeader;