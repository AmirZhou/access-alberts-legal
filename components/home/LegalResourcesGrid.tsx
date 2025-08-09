import React from 'react';
import { YStack, XStack, useMedia } from 'tamagui';
import { LegalResourceCard } from './LegalResourceCard';
import { LegalResourcesGridProps } from './types';

export const LegalResourcesGrid: React.FC<LegalResourcesGridProps> = ({
  resources,
  onResourcePress,
}) => {
  const media = useMedia();
  
  // Responsive column count based on screen size
  const getColumnsPerRow = () => {
    if (media.gtLg) {
      return 3; // Large screens: 3 columns
    } else if (media.gtSm) {
      return 2; // Medium screens: 2 columns
    } else {
      return 1; // Small screens: 1 column for better readability
    }
  };

  const columnsPerRow = getColumnsPerRow();
  
  // Group resources based on responsive column count
  const resourceGroups = [];
  for (let i = 0; i < resources.length; i += columnsPerRow) {
    resourceGroups.push(resources.slice(i, i + columnsPerRow));
  }

  // Responsive spacing and padding
  const getSpacing = () => {
    if (media.gtSm) {
      return {
        rowSpace: '$4',
        columnSpace: '$4',
        horizontalPadding: '$5',
      };
    } else {
      return {
        rowSpace: '$3',
        columnSpace: '$3',
        horizontalPadding: '$4',
      };
    }
  };

  const { rowSpace, columnSpace, horizontalPadding } = getSpacing();

  return (
    <YStack space={rowSpace} paddingHorizontal={horizontalPadding}>
      {resourceGroups.map((group, rowIndex) => (
        <XStack key={rowIndex} space={columnSpace} flex={1}>
          {group.map((resource) => (
            <LegalResourceCard
              key={resource.id}
              title={resource.title}
              description={resource.description}
              icon={resource.icon}
              onPress={() => onResourcePress(resource)}
            />
          ))}
          {/* Add empty spaces for incomplete rows */}
          {Array.from({ length: columnsPerRow - group.length }).map((_, index) => (
            <YStack key={`empty-${index}`} flex={1} />
          ))}
        </XStack>
      ))}
    </YStack>
  );
};