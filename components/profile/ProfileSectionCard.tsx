/**
 * PROFILE SECTION CARD COMPONENT
 * 
 * Container component for grouping related settings in the profile screen.
 * Provides consistent styling and layout for profile sections.
 */

import React from 'react';
import { YStack, Text, Card, Separator } from 'tamagui';
import { SettingItem, SettingItemProps } from './SettingItem';

export interface ProfileSectionCardProps {
  title: string;
  items: SettingItemProps[];
  marginTop?: number;
}

export function ProfileSectionCard({ title, items, marginTop }: ProfileSectionCardProps) {
  return (
    <YStack gap="$3" marginTop={marginTop}>
      <Text fontSize="$4" fontWeight="600" color="$color" marginLeft="$2">
        {title}
      </Text>
      
      <Card bordered>
        <YStack>
          {items.map((item, index) => (
            <React.Fragment key={item.id}>
              <SettingItem {...item} />
              {index < items.length - 1 && <Separator />}
            </React.Fragment>
          ))}
        </YStack>
      </Card>
    </YStack>
  );
}

export default ProfileSectionCard;