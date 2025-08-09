import React, { useState } from 'react';
import { Input, XStack } from 'tamagui';
import { Search } from '@tamagui/lucide-icons';
import { SearchInputProps } from './types';

/**
 * Reusable search input component with Tamagui styling
 * Includes focus/blur state handling and visual feedback
 */
export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder,
  onSearch,
  value,
  onChangeText,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    onSearch(value);
  };

  return (
    <XStack
      alignItems="center"
      backgroundColor="$background"
      borderRadius="$4"
      borderWidth={1}
      borderColor={isFocused ? "$borderColorFocus" : "$borderColor"}
      paddingHorizontal="$3"
      marginHorizontal="$4"
      marginVertical="$2"
    >
      <Search
        size={20}
        color="$color10"
        marginRight="$2"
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
        fontSize="$4"
        color="$color12"
        placeholderTextColor="$color10"
      />
    </XStack>
  );
};

export default SearchInput;