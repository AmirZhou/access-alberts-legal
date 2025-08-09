import React from 'react';
import { Dimensions } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { XStack } from 'tamagui';
import { CarouselCard } from './CarouselCard';
import { QuickAccessCarouselProps, QuickAccessItem } from './types';

const { width: screenWidth } = Dimensions.get('window');

export const QuickAccessCarousel: React.FC<QuickAccessCarouselProps> = ({
  items,
  onItemPress,
}) => {
  // Calculate card dimensions
  const cardWidth = screenWidth * 0.75; // 75% of screen width
  const cardHeight = 160;
  const itemSpacing = 16;

  const renderCarouselItem = ({ item }: { item: QuickAccessItem }) => {
    return (
      <XStack paddingHorizontal={itemSpacing / 2}>
        <CarouselCard
          title={item.title}
          imageUrl={item.imageUrl}
          onPress={() => onItemPress(item)}
          width={cardWidth}
          height={cardHeight}
        />
      </XStack>
    );
  };

  return (
    <Carousel
      width={cardWidth + itemSpacing}
      height={cardHeight}
      data={items}
      renderItem={renderCarouselItem}
      mode="parallax"
      modeConfig={{
        parallaxScrollingScale: 0.9,
        parallaxScrollingOffset: 50,
      }}
      loop={false}
      autoPlay={false}
      scrollAnimationDuration={300}
      style={{
        width: screenWidth,
      }}
    />
  );
};