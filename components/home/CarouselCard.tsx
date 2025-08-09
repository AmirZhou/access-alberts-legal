import React from 'react';
import { Card, Image, Text, YStack } from 'tamagui';
import { CarouselCardProps } from './types';

export const CarouselCard: React.FC<CarouselCardProps> = ({
  title,
  imageUrl,
  onPress,
  width,
  height,
}) => {
  return (
    <Card
      width={width}
      height={height}
      borderRadius="$4"
      overflow="hidden"
      pressStyle={{ scale: 0.95 }}
      onPress={onPress}
      backgroundColor="$background"
      shadowColor="$shadowColor"
      shadowOffset={{ width: 0, height: 2 }}
      shadowOpacity={0.1}
      shadowRadius={4}
      elevation={3}
    >
      <YStack flex={1} position="relative">
        <Image
          source={{ uri: imageUrl }}
          width="100%"
          height="100%"
          resizeMode="cover"
          backgroundColor="$gray3"
        />
        
        {/* Title overlay */}
        <YStack
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          backgroundColor="rgba(0, 0, 0, 0.6)"
          padding="$3"
        >
          <Text
            color="white"
            fontSize="$5"
            fontWeight="600"
            textAlign="center"
            numberOfLines={2}
          >
            {title}
          </Text>
        </YStack>
      </YStack>
    </Card>
  );
};