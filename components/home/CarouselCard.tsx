import React from 'react';
import { Card, Image, Text, YStack, useMedia } from 'tamagui';
import { CarouselCardProps } from './types';

export const CarouselCard: React.FC<CarouselCardProps> = ({
  title,
  imageUrl,
  onPress,
  width,
  height,
}) => {
  const media = useMedia();

  // Responsive styling for consistent theming
  const getCardStyles = () => {
    if (media.gtSm) {
      return {
        borderRadius: '$6',
        overlayPadding: '$4',
        titleSize: '$6',
        shadowRadius: 8,
        elevation: 4,
      };
    } else if (media.gtXs) {
      return {
        borderRadius: '$4',
        overlayPadding: '$3',
        titleSize: '$5',
        shadowRadius: 6,
        elevation: 3,
      };
    } else {
      return {
        borderRadius: '$3',
        overlayPadding: '$2',
        titleSize: '$4',
        shadowRadius: 4,
        elevation: 2,
      };
    }
  };

  const { borderRadius, overlayPadding, titleSize, shadowRadius, elevation } = getCardStyles();

  return (
    <Card
      width={width}
      height={height}
      borderRadius={borderRadius}
      overflow="hidden"
      animation="bouncy"
      pressStyle={{ 
        scale: 0.95,
        opacity: 0.9,
      }}
      hoverStyle={{
        scale: 1.02,
        shadowRadius: shadowRadius + 2,
      }}
      onPress={onPress}
      backgroundColor="$background"
      borderWidth={1}
      borderColor="$borderColor"
      shadowColor="$shadowColor"
      shadowOffset={{ width: 0, height: 4 }}
      shadowOpacity={0.15}
      shadowRadius={shadowRadius}
      elevation={elevation}
    >
      <YStack flex={1} position="relative">
        <Image
          source={typeof imageUrl === 'string' ? { uri: imageUrl } : imageUrl}
          width="100%"
          height="100%"
          resizeMode="cover"
          backgroundColor="$color3"
        />
        
        {/* Modern overlay with enhanced readability */}
        <YStack
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          backgroundColor="rgba(0,0,0,0.75)"
          padding={overlayPadding}
          borderBottomLeftRadius={borderRadius}
          borderBottomRightRadius={borderRadius}
        >
          <Text
            color="white"
            fontSize={titleSize}
            fontWeight="600"
            textAlign="center"
            numberOfLines={2}
            lineHeight={titleSize}
          >
            {title}
          </Text>
        </YStack>
      </YStack>
    </Card>
  );
};