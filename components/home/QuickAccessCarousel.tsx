import React from 'react';
import { Dimensions } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { XStack, useMedia } from 'tamagui';
import { CarouselCard } from './CarouselCard';
import { QuickAccessCarouselProps, QuickAccessItem } from './types';

const { width: screenWidth } = Dimensions.get('window');

export const QuickAccessCarousel: React.FC<QuickAccessCarouselProps> = ({
  items,
  onItemPress,
}) => {
  const media = useMedia();
  
  // Responsive card dimensions based on screen size
  const getCardDimensions = () => {
    if (media.gtSm) {
      // Larger screens (tablets): smaller cards, more visible
      return {
        cardWidth: screenWidth * 0.6,
        cardHeight: 180,
        itemSpacing: 20,
        parallaxScale: 0.92,
        parallaxOffset: 40,
      };
    } else if (media.gtXs) {
      // Medium screens: balanced size
      return {
        cardWidth: screenWidth * 0.75,
        cardHeight: 160,
        itemSpacing: 16,
        parallaxScale: 0.9,
        parallaxOffset: 50,
      };
    } else {
      // Small screens: larger cards for better touch targets
      return {
        cardWidth: screenWidth * 0.85,
        cardHeight: 140,
        itemSpacing: 12,
        parallaxScale: 0.88,
        parallaxOffset: 60,
      };
    }
  };

  const { cardWidth, cardHeight, itemSpacing, parallaxScale, parallaxOffset } = getCardDimensions();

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
        parallaxScrollingScale: parallaxScale,
        parallaxScrollingOffset: parallaxOffset,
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