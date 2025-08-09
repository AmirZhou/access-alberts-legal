import React from 'react';
import { YStack, XStack } from 'tamagui';
import { LegalResourceCard } from './LegalResourceCard';
import { LegalResourcesGridProps } from './types';

export const LegalResourcesGrid: React.FC<LegalResourcesGridProps> = ({
  resources,
  onResourcePress,
}) => {
  // Group resources into pairs for 2-column layout
  const resourcePairs = [];
  for (let i = 0; i < resources.length; i += 2) {
    resourcePairs.push(resources.slice(i, i + 2));
  }

  return (
    <YStack space="$3" paddingHorizontal="$4">
      {resourcePairs.map((pair, rowIndex) => (
        <XStack key={rowIndex} space="$3" flex={1}>
          {pair.map((resource) => (
            <LegalResourceCard
              key={resource.id}
              title={resource.title}
              description={resource.description}
              icon={resource.icon}
              onPress={() => onResourcePress(resource)}
            />
          ))}
          {/* Add empty space if odd number of items in last row */}
          {pair.length === 1 && <YStack flex={1} />}
        </XStack>
      ))}
    </YStack>
  );
};