import React, { useRef, useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { XStack, useMedia } from 'tamagui';
import { CarouselCard } from './CarouselCard';
import { QuickAccessCarouselProps, QuickAccessItem } from './types';

const { width: screenWidth } = Dimensions.get('window');

export const QuickAccessCarousel: React.FC<QuickAccessCarouselProps> = ({
  items,
  onItemPress,
}) => {
  const media = useMedia();
  const carouselRef = useRef<ICarouselInstance>(null);
  const [isPaused, setIsPaused] = useState(false);
  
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

  // Auto-play configuration
  const autoPlayConfig = {
    interval: 4000, // 4 seconds between slides
    pauseOnInteraction: true, // Pause when user interacts
    resumeDelay: 3000, // Resume after 3 seconds of no interaction
  };

  // Handle pause/resume on interaction
  useEffect(() => {
    if (isPaused) {
      const timer = setTimeout(() => {
        setIsPaused(false);
      }, autoPlayConfig.resumeDelay);
      
      return () => clearTimeout(timer);
    }
  }, [isPaused]);

  const handleItemPress = (item: QuickAccessItem) => {
    // Pause auto-play when user interacts
    if (autoPlayConfig.pauseOnInteraction) {
      setIsPaused(true);
    }
    onItemPress(item);
  };

  const renderCarouselItem = ({ item }: { item: QuickAccessItem }) => {
    return (
      <XStack paddingHorizontal={itemSpacing / 2}>
        <CarouselCard
          title={item.title}
          imageUrl={item.imageUrl}
          onPress={() => handleItemPress(item)}
          width={cardWidth}
          height={cardHeight}
        />
      </XStack>
    );
  };

  return (
    <Carousel
      ref={carouselRef}
      width={cardWidth + itemSpacing}
      height={cardHeight}
      data={items}
      renderItem={renderCarouselItem}
      mode="parallax"
      modeConfig={{
        parallaxScrollingScale: parallaxScale,
        parallaxScrollingOffset: parallaxOffset,
      }}
      loop={true}
      autoPlay={!isPaused}
      autoPlayInterval={autoPlayConfig.interval}
      autoPlayReverse={false}
      scrollAnimationDuration={800}
      onScrollStart={() => {
        // Pause auto-play when user starts scrolling
        if (autoPlayConfig.pauseOnInteraction) {
          setIsPaused(true);
        }
      }}
      style={{
        width: screenWidth,
      }}
    />
  );
};