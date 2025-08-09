import React from 'react';
import { Text } from 'tamagui';
import { SectionTitleProps } from './types';

/**
 * Reusable section title component with consistent typography and spacing
 * Uses Tamagui Text component with proper tokens for styling
 */
export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  marginTop = 24,
  marginBottom = 16,
}) => {
  return (
    <Text
      fontSize="$6"
      fontWeight="600"
      color="$color12"
      marginTop={marginTop}
      marginBottom={marginBottom}
      paddingHorizontal="$4"
    >
      {title}
    </Text>
  );
};

export default SectionTitle;