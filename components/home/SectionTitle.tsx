import React from 'react';
import { Text, useMedia } from 'tamagui';
import { SectionTitleProps } from './types';
import { homeTheme } from './theme';

/**
 * Reusable section title component with consistent theming and responsive typography
 * Uses Tamagui Text component with proper tokens for styling
 */
export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  marginTop = 24,
  marginBottom = 16,
}) => {
  const media = useMedia();
  
  // Responsive typography and spacing with consistent theming
  const getTitleStyles = () => {
    if (media.gtSm) {
      return {
        fontSize: homeTheme.typography.title.fontSize,
        fontWeight: homeTheme.typography.title.fontWeight,
        paddingHorizontal: homeTheme.spacing.xxl,
        marginTop: marginTop * 1.2,
        marginBottom: marginBottom * 1.2,
      };
    } else if (media.gtXs) {
      return {
        fontSize: homeTheme.typography.heading.fontSize,
        fontWeight: homeTheme.typography.heading.fontWeight,
        paddingHorizontal: homeTheme.spacing.xl,
        marginTop: marginTop,
        marginBottom: marginBottom,
      };
    } else {
      return {
        fontSize: homeTheme.typography.subheading.fontSize,
        fontWeight: homeTheme.typography.subheading.fontWeight,
        paddingHorizontal: homeTheme.spacing.lg,
        marginTop: marginTop * 0.8,
        marginBottom: marginBottom * 0.8,
      };
    }
  };

  const { 
    fontSize, 
    fontWeight,
    paddingHorizontal, 
    marginTop: responsiveMarginTop, 
    marginBottom: responsiveMarginBottom 
  } = getTitleStyles();

  return (
    <Text
      fontSize={fontSize}
      fontWeight={fontWeight}
      color={homeTheme.colors.text}
      marginTop={responsiveMarginTop}
      marginBottom={responsiveMarginBottom}
      paddingHorizontal={paddingHorizontal}
      lineHeight={fontSize}
    >
      {title}
    </Text>
  );
};

export default SectionTitle;