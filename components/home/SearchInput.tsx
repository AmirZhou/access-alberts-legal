import React, { useState } from 'react';
import { Input, XStack, useMedia } from 'tamagui';
import { Search } from '@tamagui/lucide-icons';
import { SearchInputProps } from './types';
import { homeTheme, componentThemes, a11y } from './theme';

/**
 * Reusable search input component with consistent theming and responsive styling
 * Includes focus/blur state handling and visual feedback
 */
export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder,
  onSearch,
  value,
  onChangeText,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const media = useMedia();

  const handleSubmit = () => {
    onSearch(value);
  };

  // Responsive styling with consistent theming
  const getSearchStyles = () => {
    if (media.gtSm) {
      return {
        marginHorizontal: homeTheme.spacing.xxl,
        marginVertical: homeTheme.spacing.lg,
        paddingHorizontal: homeTheme.spacing.xl,
        fontSize: homeTheme.typography.body.fontSize,
        iconSize: 24,
        borderRadius: homeTheme.radius.lg,
        minHeight: Math.max(56, a11y.minTouchTarget),
      };
    } else if (media.gtXs) {
      return {
        marginHorizontal: homeTheme.spacing.xl,
        marginVertical: homeTheme.spacing.md,
        paddingHorizontal: homeTheme.spacing.lg,
        fontSize: homeTheme.typography.body.fontSize,
        iconSize: 20,
        borderRadius: homeTheme.radius.md,
        minHeight: Math.max(48, a11y.minTouchTarget),
      };
    } else {
      return {
        marginHorizontal: homeTheme.spacing.lg,
        marginVertical: homeTheme.spacing.md,
        paddingHorizontal: homeTheme.spacing.lg,
        fontSize: homeTheme.typography.bodySmall.fontSize,
        iconSize: 18,
        borderRadius: homeTheme.radius.sm,
        minHeight: a11y.minTouchTarget,
      };
    }
  };

  const {
    marginHorizontal,
    marginVertical,
    paddingHorizontal,
    fontSize,
    iconSize,
    borderRadius,
    minHeight,
  } = getSearchStyles();

  return (
    <XStack
      alignItems="center"
      backgroundColor={componentThemes.input.backgroundColor}
      borderRadius={borderRadius}
      borderWidth={componentThemes.input.borderWidth}
      borderColor={isFocused ? homeTheme.colors.borderFocus : homeTheme.colors.border}
      paddingHorizontal={paddingHorizontal}
      marginHorizontal={marginHorizontal}
      marginVertical={marginVertical}
      minHeight={minHeight}
      animation={homeTheme.animations.quick}
      pressStyle={{
        borderColor: homeTheme.colors.borderFocus,
        ...homeTheme.shadows.sm,
      }}
      hoverStyle={{
        borderColor: homeTheme.colors.borderHover,
        backgroundColor: homeTheme.colors.backgroundHover,
      }}
      {...(isFocused && homeTheme.shadows.sm)}
    >
      <Search
        size={iconSize}
        color={homeTheme.colors.textMuted}
        marginRight={homeTheme.spacing.sm}
      />
      <Input
        flex={1}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
        backgroundColor="transparent"
        borderWidth={0}
        fontSize={fontSize}
        color={homeTheme.colors.text}
        placeholderTextColor={homeTheme.colors.textMuted}
        paddingVertical="$0"
        fontWeight={homeTheme.typography.body.fontWeight}
      />
    </XStack>
  );
};

export default SearchInput;