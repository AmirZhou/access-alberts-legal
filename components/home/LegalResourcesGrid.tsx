import React from 'react';
import { YStack, XStack } from 'tamagui';
import { LegalResourceCard } from './LegalResourceCard';
import { LegalResourcesGridProps } from './types';

export const LegalResourcesGrid: React.FC<LegalResourcesGridProps> = ({
  resources,
  onResourcePress,
}) => {
  const columnsPerRow = 2; // Always 2 columns as requested
  
  // Group resources into pairs for 2-column layout
  const resourceGroups = [];
  for (let i = 0; i < resources.length; i += columnsPerRow) {
    resourceGroups.push(resources.slice(i, i + columnsPerRow));
  }

  return (
    <YStack gap="$4" paddingHorizontal="$4">
      {resourceGroups.map((group, rowIndex) => (
        <XStack key={rowIndex} gap="$4" flex={1}>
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